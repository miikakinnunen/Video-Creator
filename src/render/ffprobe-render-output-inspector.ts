/**
 * Owns FFprobe-backed minimum integrity checks for temporary render output.
 * It records technical stream/duration evidence but does not claim perceptual
 * or publish-candidate quality.
 */
import { access, stat } from "node:fs/promises";
import { constants } from "node:fs";
import { isAbsolute, relative, resolve } from "node:path";

import type { RenderIssue, RenderOutputStreamMetadata } from "./index.js";
import type { RenderOutputInspector } from "./storyboard-renderer-service.js";

export interface FfprobeRenderOutputCommandResult {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

export interface FfprobeRenderOutputInspectorDependencies {
  readonly executable: string;
  readonly resolveProjectPath: (projectId: string) => Promise<string | undefined>;
  readonly run: (input: {
    readonly command: string;
    readonly args: readonly string[];
  }) => Promise<FfprobeRenderOutputCommandResult>;
}

/** Creates an inspector requiring readable nonempty video+audio within duration tolerance. */
export function createFfprobeRenderOutputInspector(
  dependencies: FfprobeRenderOutputInspectorDependencies
): RenderOutputInspector {
  return {
    async inspect(input) {
      const projectPath = await dependencies.resolveProjectPath(input.projectId);
      if (projectPath === undefined || !isContained(projectPath, input.temporaryVideoPath)) {
        return failed("Temporary render output is outside the resolved project.");
      }

      let sizeBytes: number;
      try {
        await access(input.temporaryVideoPath, constants.R_OK);
        const details = await stat(input.temporaryVideoPath);
        if (!details.isFile()) return failed("Temporary render output is not a readable file.");
        sizeBytes = details.size;
      } catch {
        return failed("Temporary render output is missing or unreadable.");
      }
      if (sizeBytes <= 0) return failed("Temporary render output is empty.");

      const executed = await dependencies.run({
        command: dependencies.executable,
        args: [
          "-v", "error",
          "-show_entries", "stream=index,codec_type,codec_name,duration:format=duration,size",
          "-of", "json",
          input.temporaryVideoPath
        ]
      });
      if (executed.exitCode !== 0) return failed("FFprobe could not read temporary render output.");

      let parsed: {
        streams?: Array<{ index?: unknown; codec_type?: unknown; codec_name?: unknown; duration?: unknown }>;
        format?: { duration?: unknown; size?: unknown };
      };
      try {
        parsed = JSON.parse(executed.stdout) as typeof parsed;
      } catch {
        return failed("FFprobe returned malformed render metadata.");
      }
      if (!Array.isArray(parsed.streams) || parsed.format === undefined) {
        return failed("FFprobe returned incomplete render metadata.");
      }

      const streams = parsed.streams.map(mapStream);
      if (!streams.some((stream) => stream.type === "video")) {
        return failed("Temporary render output has no video stream.");
      }
      if (!streams.some((stream) => stream.type === "audio")) {
        return failed("Temporary render output has no audio stream.");
      }
      const measuredDurationSeconds = Number(parsed.format.duration);
      if (!Number.isFinite(measuredDurationSeconds) || measuredDurationSeconds <= 0) {
        return failed("Temporary render output has no valid measured duration.");
      }
      if (Math.abs(measuredDurationSeconds - input.expectedDurationSeconds) > input.toleranceSeconds) {
        return failed("Temporary render output duration is outside the approved tolerance.", {
          expectedDurationSeconds: input.expectedDurationSeconds,
          actualDurationSeconds: measuredDurationSeconds,
          toleranceSeconds: input.toleranceSeconds
        });
      }

      const inspection = {
        sizeBytes,
        measuredDurationSeconds,
        expectedDurationSeconds: input.expectedDurationSeconds,
        toleranceSeconds: input.toleranceSeconds,
        streams
      };
      return {
        status: "passed",
        sizeBytes,
        durationSeconds: measuredDurationSeconds,
        inspection
      };
    }
  };
}

function mapStream(
  stream: { index?: unknown; codec_type?: unknown; codec_name?: unknown; duration?: unknown },
  fallbackIndex: number
): RenderOutputStreamMetadata {
  const type = stream.codec_type === "video" || stream.codec_type === "audio" ||
    stream.codec_type === "subtitle" || stream.codec_type === "data"
    ? stream.codec_type
    : "unknown";
  const durationSeconds = Number(stream.duration);
  return {
    index: Number.isInteger(Number(stream.index)) ? Number(stream.index) : fallbackIndex,
    type,
    ...(typeof stream.codec_name === "string" ? { codecName: stream.codec_name } : {}),
    ...(Number.isFinite(durationSeconds) && durationSeconds > 0 ? { durationSeconds } : {})
  };
}

function isContained(projectPath: string, candidatePath: string): boolean {
  const relativePath = relative(resolve(projectPath), resolve(candidatePath));
  return relativePath.length > 0 && !relativePath.startsWith("..") && !isAbsolute(relativePath);
}

function failed(message: string, evidence: Partial<RenderIssue> = {}) {
  return {
    status: "failed" as const,
    issues: [{
      code: "output-integrity-failed" as const,
      severity: "blocking" as const,
      message,
      ...evidence
    }]
  };
}
