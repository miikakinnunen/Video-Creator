/** Production representative-frame extraction behind process and temp-file boundaries. */
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { RenderPackageQualityReviewPoint } from "../render-package/index.js";
import type {
  QualityAnalyzer,
  QualityAnalyzerInput,
  QualityContractIssue,
  QualityRepresentativeFrameEvidence,
  QualityToolEvidence
} from "./index.js";
import type { QualityMediaProcessExecutor } from "./production-media-quality-analyzer.js";
import {
  inspectRepresentativeFrameEvidence,
  planRepresentativeFrames,
  type QualityRepresentativeFramePlan
} from "./representative-frame-evidence.js";

export interface QualityRepresentativeFrameInput {
  readonly outputPath: string;
  readonly workingDirectory: string;
  readonly expectedWidth: number;
  readonly expectedHeight: number;
  readonly reviewPoints: readonly RenderPackageQualityReviewPoint[];
}

export type QualityRepresentativeFrameInputReadResult =
  | { readonly status: "available"; readonly value: QualityRepresentativeFrameInput }
  | { readonly status: "blocked"; readonly issues: readonly QualityContractIssue[] };

export interface QualityRepresentativeFrameInputReader {
  read(input: { readonly assessment: QualityAnalyzerInput["assessment"] }): Promise<QualityRepresentativeFrameInputReadResult>;
}

export type QualityRepresentativeFrameCaptureResult =
  | {
      readonly status: "captured";
      readonly pngBytes?: Uint8Array;
      readonly blackFrame: boolean;
      readonly tool: QualityToolEvidence;
    }
  | { readonly status: "failed"; readonly issues: readonly QualityContractIssue[] };

export interface QualityRepresentativeFrameCaptureBoundary {
  capture(input: {
    readonly outputPath: string;
    readonly workingDirectory: string;
    readonly plan: QualityRepresentativeFramePlan;
    readonly signal?: AbortSignal;
  }): Promise<QualityRepresentativeFrameCaptureResult>;
}

export interface ProductionRepresentativeFrameCaptureDependencies {
  readonly executor: QualityMediaProcessExecutor;
  readonly timeoutMs: number;
  readonly temporaryRoot?: string;
  readonly ffmpegExecutable?: string;
}

/** Captures into an owned unique directory and removes it on every outcome. */
export function createProductionRepresentativeFrameCaptureBoundary(
  dependencies: ProductionRepresentativeFrameCaptureDependencies
): QualityRepresentativeFrameCaptureBoundary {
  const executable = dependencies.ffmpegExecutable ?? "ffmpeg";
  return {
    async capture(input) {
      const root = dependencies.temporaryRoot ?? tmpdir();
      await mkdir(root, { recursive: true });
      const directory = await mkdtemp(join(root, "video-creator-quality-frame-"));
      const capturePath = join(directory, "frame.png");
      const common = { cwd: input.workingDirectory, timeoutMs: dependencies.timeoutMs, ...(input.signal === undefined ? {} : { signal: input.signal }) };
      try {
        const extracted = await dependencies.executor.execute({
          ...common,
          executable,
          args: ["-v", "error", "-ss", seconds(input.plan.timestampMs), "-i", input.outputPath, "-frames:v", "1", "-f", "image2", "-n", capturePath]
        });
        const extractionFailure = processFailure(extracted, "ffmpeg.frame-extraction", "FFmpeg could not extract the declared representative frame.");
        if (extractionFailure !== undefined) return extractionFailure;

        const pngBytes = await readOptional(capturePath);
        if (pngBytes === undefined) {
          return { status: "captured", blackFrame: false, tool: { name: "ffmpeg", version: "unknown", filter: "frame-extraction" } };
        }
        const version = await dependencies.executor.execute({ ...common, executable, args: ["-version"] });
        const versionFailure = processFailure(version, "ffmpeg", "FFmpeg version detection failed during frame extraction.");
        if (versionFailure !== undefined) return versionFailure;
        const black = await dependencies.executor.execute({
          ...common,
          executable,
          args: ["-v", "info", "-i", capturePath, "-vf", "blackdetect=d=0.001:pix_th=0.10:pic_th=0.98", "-f", "null", "-"]
        });
        const blackFailure = processFailure(black, "ffmpeg.filter.blackdetect", "FFmpeg black-frame validation failed.");
        if (blackFailure !== undefined) return blackFailure;
        return {
          status: "captured",
          pngBytes,
          blackFrame: /black_start\s*:/u.test(processLogs(black)),
          tool: { name: "ffmpeg", version: detectedVersion(processLogs(version)), filter: "frame-extraction+blackdetect" }
        };
      } finally {
        await rm(directory, { recursive: true, force: true });
      }
    }
  };
}

export function createProductionRepresentativeFrameAnalyzer(dependencies: {
  readonly inputReader: QualityRepresentativeFrameInputReader;
  readonly captureBoundary: QualityRepresentativeFrameCaptureBoundary;
}): QualityAnalyzer {
  return {
    analyzerId: "production-representative-frames",
    async analyze(input) {
      const resolved = await dependencies.inputReader.read({ assessment: input.assessment });
      if (resolved.status === "blocked") return { status: "failed", issues: resolved.issues };
      const evidence: QualityRepresentativeFrameEvidence[] = [];
      const findings = [];
      let tool: QualityToolEvidence = { name: "ffmpeg", version: "unknown", filter: "frame-extraction+blackdetect" };
      const plans = planRepresentativeFrames(resolved.value.reviewPoints);
      for (const plan of plans) {
        const captured = await dependencies.captureBoundary.capture({
          outputPath: resolved.value.outputPath,
          workingDirectory: resolved.value.workingDirectory,
          plan,
          ...(input.signal === undefined ? {} : { signal: input.signal })
        });
        if (captured.status === "failed") return captured;
        tool = captured.tool;
        const inspected = inspectRepresentativeFrameEvidence({
          plan,
          pngBytes: captured.pngBytes,
          expectedWidth: resolved.value.expectedWidth,
          expectedHeight: resolved.value.expectedHeight,
          blackFrame: captured.blackFrame
        });
        if (inspected.status === "blocked") findings.push(...inspected.findings);
        else evidence.push({ frame: inspected.frame, evidenceMember: inspected.evidenceMember, pngBytes: captured.pngBytes! });
      }
      return {
        status: "completed",
        measurements: [{
          checkId: "representative-frames",
          status: findings.length === 0 && evidence.length === plans.length ? "passed" : "failed",
          value: { required: plans.length, reviewable: evidence.length, frameIds: evidence.map((entry) => entry.frame.frameId) },
          tool
        }],
        findings,
        representativeFrameEvidence: evidence
      };
    }
  };
}

function seconds(timestampMs: number): string {
  return Number((timestampMs / 1000).toFixed(3)).toString();
}

function detectedVersion(logs: string): string {
  return /version\s+([^\s]+)/u.exec(logs)?.[1] ?? "unknown";
}

function processLogs(result: Awaited<ReturnType<QualityMediaProcessExecutor["execute"]>>): string {
  return result.status === "exited" ? `${result.stdout}\n${result.stderr}` : "";
}

function processFailure(
  result: Awaited<ReturnType<QualityMediaProcessExecutor["execute"]>>,
  field: string,
  message: string
): QualityRepresentativeFrameCaptureResult | undefined {
  if (result.status === "exited" && result.exitCode === 0) return undefined;
  const suffix = result.status === "unavailable" ? " Install FFmpeg and ensure it is available on PATH."
    : result.status === "timed-out" ? " The bounded operation timed out."
      : result.status === "cancelled" ? " The operation was cancelled."
        : " Verify the local FFmpeg frame-extraction capability.";
  return { status: "failed", issues: [{ code: "unavailable-input", field, message: `${message}${suffix}` }] };
}

async function readOptional(path: string): Promise<Uint8Array | undefined> {
  try {
    return await readFile(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}
