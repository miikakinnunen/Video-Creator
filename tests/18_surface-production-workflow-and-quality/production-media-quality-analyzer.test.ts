import { describe, expect, it } from "vitest";
import {
  createNodeQualityMediaProcessExecutor,
  createProductionMediaQualityAnalyzer,
  defaultPublishCandidateQualityPolicy,
  type QualityAssessment,
  type QualityMediaProcessExecutor,
  type QualityMediaProcessExecutionResult,
  type QualityPackageEvidence
} from "../../src/index.js";
import { createCurrentQualityPackageEvidenceFixture } from "./fixtures/quality-fixtures.js";
import {
  blackdetectCapturedOutputs,
  ebur128CapturedOutputs,
  ffprobeCapturedOutputs,
  freezedetectCapturedOutputs
} from "./fixtures/quality-media-parser-fixtures.js";

describe("production media quality analyzer", () => {
  it("returns complete measurements with detected tool and filter metadata", async () => {
    const calls: string[][] = [];
    const analyzer = createProductionMediaQualityAnalyzer({
      executor: fixtureExecutor((input) => {
        calls.push([input.executable, ...input.args]);
        if (input.args[0] === "-version") return exited(`${input.executable} version 7.1.1`);
        if (input.executable === "ffprobe") return exited(ffprobeCapturedOutputs[0]);
        const filter = input.args[input.args.indexOf("-af") + 1] ?? input.args[input.args.indexOf("-vf") + 1];
        if (filter?.startsWith("blackdetect")) return exited("", blackdetectCapturedOutputs[0]);
        if (filter?.startsWith("freezedetect")) return exited("", freezedetectCapturedOutputs[0]);
        return exited("", ebur128CapturedOutputs[0]);
      }),
      inputReader: availableInputReader(),
      timeoutMs: 30_000
    });

    await expect(analyzer.analyze({ assessment: assessment(), policy: defaultPublishCandidateQualityPolicy })).resolves.toMatchObject({
      status: "completed",
      measurements: [
        { checkId: "stream-properties", status: "passed", value: { durationSeconds: 24.8, width: 1920, height: 1080, fps: 30 }, tool: { name: "ffprobe", version: "7.1.1" } },
        { checkId: "black-spans", value: { spans: expect.any(Array) }, tool: { name: "ffmpeg", version: "7.1.1", filter: "blackdetect" } },
        { checkId: "frozen-spans", value: { spans: expect.any(Array) }, tool: { name: "ffmpeg", version: "7.1.1", filter: "freezedetect" } },
        { checkId: "audio-levels", value: { integratedLoudnessLufs: -16.2, truePeakDbtp: -1.4 }, tool: { name: "ffmpeg", version: "7.1.1", filter: "ebur128" } }
      ],
      findings: []
    });
    expect(calls).toHaveLength(6);
    expect(calls.every((call) => !call.includes("-y"))).toBe(true);
    expect(calls).toContainEqual(expect.arrayContaining(["-af", "ebur128=peak=true"]));
  });

  it.each([
    ["unavailable", { status: "unavailable", message: "spawn ffprobe ENOENT" }],
    ["timed out", { status: "timed-out", stderr: "partial diagnostic" }],
    ["cancelled", { status: "cancelled", stderr: "cancelled diagnostic" }]
  ] as const)("returns actionable typed failure when execution is %s", async (_name, failure) => {
    const analyzer = createProductionMediaQualityAnalyzer({
      executor: fixtureExecutor(() => failure),
      inputReader: availableInputReader(),
      timeoutMs: 10
    });
    await expect(analyzer.analyze({ assessment: assessment(), policy: defaultPublishCandidateQualityPolicy })).resolves.toMatchObject({
      status: "failed",
      issues: [{ code: "unavailable-input", field: expect.stringMatching(/^ffprobe/), message: expect.stringContaining("FFprobe") }]
    });
  });

  it("maps missing filters and unsupported output without exposing raw process logs", async () => {
    let call = 0;
    const analyzer = createProductionMediaQualityAnalyzer({
      executor: fixtureExecutor((input) => {
        call += 1;
        if (call <= 2) return exited(`${input.executable} version 7.1.1`);
        if (call === 3) return exited(ffprobeCapturedOutputs[0]);
        return exited("", "No such filter: 'blackdetect'\n/private/project/output.mp4");
      }),
      inputReader: availableInputReader(),
      timeoutMs: 30_000
    });
    const result = await analyzer.analyze({ assessment: assessment(), policy: defaultPublishCandidateQualityPolicy });
    expect(result).toMatchObject({
      status: "failed",
      issues: [{ code: "unavailable-input", field: "ffmpeg.filter.blackdetect", message: expect.stringContaining("blackdetect") }]
    });
    expect(JSON.stringify(result)).not.toContain("/private/project");
  });
});

describe("node quality media process boundary", () => {
  it("captures ordered logs without a shell and enforces timeout and cancellation", async () => {
    const executor = createNodeQualityMediaProcessExecutor({ now: () => "2026-07-17T12:00:00.000Z" });
    await expect(executor.execute({
      executable: process.execPath,
      args: ["-e", "process.stdout.write('out'); process.stderr.write('err')"],
      cwd: process.cwd(),
      timeoutMs: 1_000
    })).resolves.toMatchObject({ status: "exited", exitCode: 0, stdout: "out", stderr: "err", output: expect.any(Array) });

    await expect(executor.execute({
      executable: process.execPath,
      args: ["-e", "setTimeout(() => {}, 1000)"],
      cwd: process.cwd(),
      timeoutMs: 5
    })).resolves.toMatchObject({ status: "timed-out" });

    const controller = new AbortController();
    controller.abort();
    await expect(executor.execute({
      executable: process.execPath,
      args: ["-e", "setTimeout(() => {}, 1000)"],
      cwd: process.cwd(),
      timeoutMs: 1_000,
      signal: controller.signal
    })).resolves.toMatchObject({ status: "cancelled" });
  });
});

function assessment(): QualityAssessment {
  return {
    schemaVersion: 1,
    projectId: "project-quality-test",
    assessmentId: "assessment-media",
    status: "running",
    input: createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence,
    policyId: "publish-candidate-quality-policy.v1",
    queuedAt: "2026-07-17T12:00:00.000Z",
    startedAt: "2026-07-17T12:00:01.000Z",
    issues: []
  };
}

function availableInputReader() {
  return { read: async () => ({ status: "available" as const, value: { outputPath: "/project/output.mp4", workingDirectory: "/project" } }) };
}

function fixtureExecutor(run: (input: Parameters<QualityMediaProcessExecutor["execute"]>[0]) => QualityMediaProcessExecutionResult): QualityMediaProcessExecutor {
  return { execute: async (input) => run(input) };
}

function exited(stdout: string, stderr = ""): QualityMediaProcessExecutionResult {
  return { status: "exited", exitCode: 0, stdout, stderr, output: [] };
}
