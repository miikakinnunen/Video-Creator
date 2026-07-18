import { describe, expect, it } from "vitest";
import {
  createProductionQualityAnalyzer,
  defaultPublishCandidateQualityPolicy,
  type QualityAssessment,
  type QualityMediaProcessExecutor,
  type QualityPackageEvidence,
  type RenderToolChecker
} from "../../src/index.js";
import { createCurrentQualityPackageEvidenceFixture } from "./fixtures/quality-fixtures.js";
import {
  blackdetectCapturedOutputs,
  ebur128CapturedOutputs,
  ffprobeCapturedOutputs,
  freezedetectCapturedOutputs
} from "./fixtures/quality-media-parser-fixtures.js";

describe("production quality analyzer composition", () => {
  it("composes local media, caption, traceability, and policy analyzers behind tool diagnostics", async () => {
    const analyzer = createProductionQualityAnalyzer({
      tools: { ffmpeg: availableTool("ffmpeg"), ffprobe: availableTool("ffprobe") },
      executor: mediaExecutor(),
      mediaInputReader: { read: async () => ({ status: "available", value: { outputPath: "/project/output.mp4", workingDirectory: "/project" } }) },
      captionInputReader: { read: async () => ({ status: "available", value: {
        cues: [{ cueId: "cue-1", captionId: "captions-en", sceneId: "scene-1", startSeconds: 0, endSeconds: 2, text: "Readable caption" }],
        captionRegions: [{ regionId: "region-1", captionId: "captions-en", bounds: { x: 0.1, y: 0.75, width: 0.8, height: 0.15 } }]
      } }) },
      traceabilityInputReader: { read: async () => ({ status: "available", value: {
        requiredMembers: [{ memberPath: "media/map.png", assetId: "asset-map", contentHash: hash("a") }],
        materializations: [{ memberPath: "media/map.png", assetId: "asset-map", contentHash: hash("a") }],
        assets: [{ assetId: "asset-map", sourceLabel: "Map", rightsStatus: "approved", attributionHash: hash("b") }]
      } }) },
      representativeFrameAnalyzer: {
        analyzerId: "representative-frame-fixture",
        analyze: async () => ({
          status: "completed",
          measurements: [{
            checkId: "representative-frames",
            status: "passed",
            value: { required: 3, reviewable: 3 },
            tool: { name: "ffmpeg", version: "7.1.1", filter: "frame-extraction" }
          }],
          findings: []
        })
      },
      expectedReader: { read: async () => ({ status: "available", value: { durationSeconds: 24.8, width: 1920, height: 1080, fps: 30 } }) },
      timeoutMs: 30_000
    });
    const result = await analyzer.analyze({ assessment: assessment(), policy: defaultPublishCandidateQualityPolicy });
    expect(result).toMatchObject({ status: "completed", findings: [], attribution: [expect.objectContaining({ assetId: "asset-map" })] });
    if (result.status !== "completed") throw new Error("expected completed analysis");
    expect(result.measurements).toHaveLength(13);
    expect(result.measurements.at(-1)).toMatchObject({ checkId: "representative-frames", status: "passed" });
  });

  it.each([
    ["ffmpeg", "FFmpeg is unavailable. Install FFmpeg and ensure ffmpeg is on PATH."],
    ["ffprobe", "FFprobe is unavailable. Install FFprobe and ensure ffprobe is on PATH."]
  ] as const)("returns clean-machine setup guidance when %s diagnostics fail", async (missing, message) => {
    let executions = 0;
    const unavailable: RenderToolChecker = {
      check: async () => ({
        status: "unavailable",
        availability: { tool: missing, status: "unavailable", message },
        issue: { code: missing === "ffmpeg" ? "ffmpeg-unavailable" : "ffprobe-unavailable", severity: "blocking", tool: missing, message }
      })
    };
    const analyzer = createProductionQualityAnalyzer({
      tools: {
        ffmpeg: missing === "ffmpeg" ? unavailable : availableTool("ffmpeg"),
        ffprobe: missing === "ffprobe" ? unavailable : availableTool("ffprobe")
      },
      executor: { execute: async () => { executions += 1; throw new Error("must not execute"); } },
      mediaInputReader: { read: async () => { throw new Error("must not read"); } },
      captionInputReader: { read: async () => { throw new Error("must not read"); } },
      traceabilityInputReader: { read: async () => { throw new Error("must not read"); } },
      expectedReader: { read: async () => { throw new Error("must not read"); } },
      timeoutMs: 30_000
    });
    await expect(analyzer.analyze({ assessment: assessment(), policy: defaultPublishCandidateQualityPolicy })).resolves.toEqual({
      status: "failed",
      issues: [{ code: "unavailable-input", field: missing, message }]
    });
    expect(executions).toBe(0);
  });
});

function mediaExecutor(): QualityMediaProcessExecutor {
  return {
    async execute(input) {
      if (input.args[0] === "-version") return { status: "exited", exitCode: 0, stdout: `${input.executable} version 7.1.1`, stderr: "", output: [] };
      if (input.executable === "ffprobe") return { status: "exited", exitCode: 0, stdout: ffprobeCapturedOutputs[0], stderr: "", output: [] };
      const filter = input.args[input.args.indexOf("-af") + 1] ?? input.args[input.args.indexOf("-vf") + 1];
      const stderr = filter === "blackdetect" ? blackdetectCapturedOutputs[0]
        : filter === "freezedetect" ? freezedetectCapturedOutputs[0]
          : ebur128CapturedOutputs[0];
      return { status: "exited", exitCode: 0, stdout: "", stderr, output: [] };
    }
  };
}

function availableTool(tool: "ffmpeg" | "ffprobe"): RenderToolChecker {
  return { check: async () => ({ status: "available", availability: { tool, status: "available", resolvedPath: tool, version: "7.1.1" } }) };
}

function assessment(): QualityAssessment {
  return {
    schemaVersion: 1,
    projectId: "project-quality-test",
    assessmentId: "assessment-production",
    status: "running",
    input: createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence,
    policyId: "publish-candidate-quality-policy.v1",
    queuedAt: "2026-07-17T12:00:00.000Z",
    issues: []
  };
}

function hash(character: string): string {
  return `sha256:${character.repeat(64)}`;
}
