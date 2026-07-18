import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";
import {
  createProductionRepresentativeFrameAnalyzer,
  createProductionRepresentativeFrameCaptureBoundary,
  createProjectLocalQualityEvidenceRepository,
  createPublishCandidateQualityService,
  createRevalidatingQualityEvidenceRepository,
  defaultPublishCandidateQualityPolicy,
  type QualityAssessmentScheduler,
  type QualityCurrentInputReader,
  type QualityMediaProcessExecutor,
  type QualityPackageEvidence,
  type QualityRepresentativeFrameInputReader
} from "../../src/index.js";
import {
  createCurrentQualityPackageEvidenceFixture,
  qualityFixtureProjectId
} from "./fixtures/quality-fixtures.js";

describe("production representative frame analyzer", () => {
  it("extracts immutable PNG evidence into report membership without mutating render or package inputs", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-frame-project-"));
    const temporaryRoot = await mkdtemp(join(tmpdir(), "video-creator-frame-work-"));
    const outputPath = join(projectPath, "artifacts/render/video.mp4");
    const packagePath = join(projectPath, "artifacts/render-package/manifest.json");
    const outputBytes = Buffer.from("immutable technical output");
    const packageBytes = Buffer.from("immutable render package");
    await mkdir(join(projectPath, "artifacts/render"), { recursive: true });
    await mkdir(join(projectPath, "artifacts/render-package"), { recursive: true });
    await writeFile(outputPath, outputBytes);
    await writeFile(packagePath, packageBytes);

    try {
      const calls: readonly string[][] = [];
      const mutableCalls = calls as string[][];
      const executor: QualityMediaProcessExecutor = {
        async execute(input) {
          mutableCalls.push([input.executable, ...input.args]);
          if (input.args[0] === "-version") return exited("ffmpeg version 7.1.1");
          if (input.args.includes("-frames:v")) {
            await writeFile(input.args.at(-1)!, pngHeader(1920, 1080));
            return exited("");
          }
          return exited("", "");
        }
      };
      const inputReader: QualityRepresentativeFrameInputReader = {
        read: async () => ({
          status: "available",
          value: {
            outputPath,
            workingDirectory: projectPath,
            expectedWidth: 1920,
            expectedHeight: 1080,
            reviewPoints: [{
              reviewPointId: "review-intro",
              timestampMs: 4_000,
              sceneId: "scene-intro",
              visualRequirementId: "visual-kinetic-title",
              role: "kinetic-typography",
              expectedEvidenceMemberPaths: [],
              attributionIds: []
            }]
          }
        })
      };
      const analyzer = createProductionRepresentativeFrameAnalyzer({
        inputReader,
        captureBoundary: createProductionRepresentativeFrameCaptureBoundary({
          executor,
          temporaryRoot,
          timeoutMs: 30_000
        })
      });
      const base = createProjectLocalQualityEvidenceRepository({
        projectLocator: { resolveProjectPath: async () => projectPath }
      });
      const currentInputReader: QualityCurrentInputReader = { readCurrent: async () => currentInput() };
      const repository = createRevalidatingQualityEvidenceRepository({ repository: base, currentInputReader });
      const scheduler = manualScheduler();
      const service = createPublishCandidateQualityService({
        repository,
        currentInputReader,
        scheduler,
        analyzers: [analyzer],
        policy: defaultPublishCandidateQualityPolicy,
        now: monotonicClock(),
        createAssessmentId: () => "assessment-frames",
        createReportId: () => "report-frames"
      });

      const outputHash = currentInput().identity.input.output.outputHash;
      await service.startAssessment({ projectId: qualityFixtureProjectId, outputHash });
      await scheduler.drain();

      await expect(service.readCurrentReport({ projectId: qualityFixtureProjectId, outputHash })).resolves.toMatchObject({
        status: "found",
        value: {
          reportId: "report-frames",
          representativeFrames: [{
            frameId: "frame:review-intro",
            timestampMs: 4_000,
            sceneId: "scene-intro",
            visualRequirementId: "visual-kinetic-title",
            mediaType: "image/png",
            width: 1920,
            height: 1080,
            contentHash: expect.stringMatching(/^sha256:[a-f0-9]{64}$/)
          }]
        }
      });
      await expect(repository.readRepresentativeFrame({
        projectId: qualityFixtureProjectId,
        assessmentId: "assessment-frames",
        frameId: "frame:review-intro"
      })).resolves.toMatchObject({
        status: "found",
        value: {
          frame: { frameId: "frame:review-intro" },
          evidenceMember: { kind: "representative-frame" },
          pngBytes: expect.any(Uint8Array)
        }
      });

      expect(calls).toEqual([
        expect.arrayContaining(["ffmpeg", "-ss", "4", "-i", outputPath, "-frames:v", "1"]),
        expect.arrayContaining(["ffmpeg", "-version"]),
        expect.arrayContaining(["ffmpeg", "-vf", expect.stringContaining("blackdetect")])
      ]);
      expect(calls[2]).toContain("blackdetect=d=0.001:pix_th=0.10:pic_th=0.98");
      expect(await readFile(outputPath)).toEqual(outputBytes);
      expect(await readFile(packagePath)).toEqual(packageBytes);
      expect(await readdir(temporaryRoot)).toEqual([]);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
      await rm(temporaryRoot, { recursive: true, force: true });
    }
  });
});

function currentInput() {
  return {
    status: "current" as const,
    identity: {
      input: createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence,
      policyId: "publish-candidate-quality-policy.v1"
    }
  };
}

function manualScheduler(): QualityAssessmentScheduler & { pending(): number; drain(): Promise<void> } {
  const jobs: (() => Promise<void>)[] = [];
  return {
    schedule(_input, run) { jobs.push(run); },
    pending: () => jobs.length,
    async drain() {
      while (jobs.length > 0) await jobs.shift()!();
    }
  };
}

function monotonicClock(): () => string {
  let tick = 0;
  return () => new Date(Date.UTC(2026, 6, 17, 12, 0, tick++)).toISOString();
}

function exited(stdout: string, stderr = "") {
  return { status: "exited" as const, exitCode: 0, stdout, stderr, output: [] };
}

function pngHeader(width: number, height: number): Buffer {
  const bytes = Buffer.alloc(33);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(bytes, 0);
  bytes.writeUInt32BE(13, 8);
  bytes.write("IHDR", 12, "ascii");
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  bytes[24] = 8;
  bytes[25] = 6;
  return bytes;
}
