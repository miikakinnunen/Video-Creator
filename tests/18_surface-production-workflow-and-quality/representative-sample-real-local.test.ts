import { execFile } from "node:child_process";
import { access, cp, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { runRepresentativeSampleCommand, type ProductionWorkflowService } from "../../src/index.js";

const projectId = "8e3a31e8-3a7d-4ffc-b736-84b1e51b2957";
const realLocalGate = process.env.VIDEO_CREATOR_REPRESENTATIVE_SAMPLE_REAL_GATE === "1" ? it : it.skip;

describe("representative sample real local production gate", () => {
  realLocalGate("renders and assesses the pinned sample through default production startup", async () => {
    const repositoryRoot = process.cwd();
    const sourceProject = join(repositoryRoot, "Projects/path-of-exile-2-representative-sample");
    const workspaceRoot = await mkdtemp(join(tmpdir(), "video-creator-representative-sample-"));
    const projectRoot = join(workspaceRoot, basename(sourceProject));
    onTestFinished(() => rm(workspaceRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
    await cp(sourceProject, projectRoot, { recursive: true });

    const dependencies = createLocalShellServerDependencies({
      workspaceRoot,
      repositoryRoot,
      environment: process.env
    });
    const workflow = dependencies.productionWorkflow;
    expect(workflow, "Default startup must construct the production workflow.").toBeDefined();
    const productionWorkflow = workflow as ProductionWorkflowService;

    const result = await runRepresentativeSampleCommand({
      workflow: productionWorkflow,
      projectId,
      maximumPolls: 1_200,
      wait: () => new Promise((resolve) => setTimeout(resolve, 500))
    });
    const renderDiagnostics = result.ok ? undefined : await Promise.all([
      dependencies.renderer?.readStatus?.({ projectId }),
      dependencies.renderer?.readLogs?.({ projectId })
    ]);
    expect(result, renderDiagnostics === undefined ? undefined : JSON.stringify(renderDiagnostics, null, 2)).toMatchObject({
      ok: true,
      code: "representative-sample-assessed",
      data: { projectId, assessmentStatus: "succeeded" }
    });

    const state = await productionWorkflow.read({ projectId });
    expect(state, JSON.stringify({
      qualityReport: state.qualityReport,
      frames: state.frames,
      review: state.review
    }, null, 2)).toMatchObject({
      technicalRender: { state: "available" },
      qualityReport: { state: "available", value: { candidateClassification: "review-candidate" } },
      frames: { state: "available" },
      review: {
        state: "available",
        value: { classification: { status: "current", candidateClassification: "review-candidate" } }
      }
    });
    if (state.technicalRender.state !== "available" || state.qualityReport.state !== "available" || state.frames.state !== "available") {
      throw new Error("Expected current technical output, report, and representative frames.");
    }

    const output = state.technicalRender.value.outputs.find((candidate) => candidate.outputHash === resultData(result).outputHash);
    expect(output).toBeDefined();
    const outputPath = join(projectRoot, output!.artifactRef);
    await access(outputPath);
    const probe = await runFile("ffprobe", [
      "-v", "error",
      "-show_entries", "format=duration:stream=codec_type,width,height,r_frame_rate",
      "-of", "json",
      outputPath
    ]);
    expect(probe.exitCode, probe.stderr || probe.stdout).toBe(0);
    const media = JSON.parse(probe.stdout) as {
      readonly streams: readonly { readonly codec_type: string; readonly width?: number; readonly height?: number; readonly r_frame_rate?: string }[];
      readonly format: { readonly duration: string };
    };
    expect(Number(media.format.duration)).toBeCloseTo(24.8, 1);
    expect(media.streams).toEqual(expect.arrayContaining([
      expect.objectContaining({ codec_type: "video", width: 1920, height: 1080, r_frame_rate: "30/1" }),
      expect.objectContaining({ codec_type: "audio" })
    ]));

    const report = state.qualityReport.value;
    expect(report.findings.filter((finding) => finding.severity === "blocking")).toEqual([]);
    expect(report.measurements.map((measurement) => measurement.checkId)).toEqual([
      "duration", "video-stream", "audio-stream", "render-profile", "black-span", "frozen-span",
      "caption-coverage", "caption-safe-area", "caption-reading-speed", "integrated-loudness", "true-peak",
      "asset-traceability", "representative-frames"
    ]);
    expect(report.measurements.every((measurement) => measurement.status === "passed")).toBe(true);
    expect(report.representativeFrames).toHaveLength(3);
    expect(report.representativeFrames).toEqual(expect.arrayContaining([
      expect.objectContaining({ sceneId: "sample-title", width: 1920, height: 1080 }),
      expect.objectContaining({ sceneId: "sample-timeline", width: 1920, height: 1080 }),
      expect.objectContaining({ sceneId: "sample-map", width: 1920, height: 1080 })
    ]));
    expect(report.attribution).toEqual(expect.arrayContaining([
      expect.objectContaining({
        assetId: "asset-sample-map",
        memberPath: "render-package/media/representative-sample-map.svg",
        rightsStatus: "approved"
      })
    ]));

    for (const frame of report.representativeFrames) {
      const evidence = await productionWorkflow.readRepresentativeFrame({
        projectId,
        assessmentId: report.assessmentId,
        frameId: frame.frameId
      });
      expect(evidence).toMatchObject({ status: "found", value: { frame: { contentHash: frame.contentHash } } });
      if ("status" in evidence && evidence.status === "found") {
        expect(Buffer.from(evidence.value.pngBytes).subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
      }
    }

    const [captions, packageReport] = await Promise.all([
      readFile(join(projectRoot, "render-package/captions/en.vtt"), "utf8"),
      readFile(join(projectRoot, "render-package/report.md"), "utf8")
    ]);
    expect(captions).toContain("00:00.000 --> 00:08.000");
    expect(captions).toContain("00:16.000 --> 00:24.800");
    expect(packageReport).toContain("Narration intelligibility — human review required");
    expect(packageReport).toContain("Caption readability — human review required");
  }, 1_200_000);
});

function resultData(result: Awaited<ReturnType<typeof runRepresentativeSampleCommand>>): { readonly outputHash: string } {
  if (!result.ok || typeof result.data !== "object" || result.data === null || !("outputHash" in result.data) || typeof result.data.outputHash !== "string") {
    throw new Error(`Representative sample command did not return an output hash: ${JSON.stringify(result)}`);
  }
  return { outputHash: result.data.outputHash };
}

function runFile(command: string, args: readonly string[]): Promise<{ readonly exitCode: number; readonly stdout: string; readonly stderr: string }> {
  return new Promise((resolveResult) => {
    execFile(command, [...args], { encoding: "utf8", maxBuffer: 10_000_000 }, (error, stdout, stderr) => {
      resolveResult({ exitCode: error === null ? 0 : typeof error.code === "number" ? error.code : 1, stdout, stderr });
    });
  });
}
