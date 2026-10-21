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
      let toleranceSeconds = input.toleranceSeconds;
      const driftSeconds = measuredDurationSeconds - input.expectedDurationSeconds;
      const videoStreams = streams.filter((stream) => stream.type === "video");
      // Only extend the upper bound when the video itself is on time. Audio
      // packet padding must never excuse missing content or extra video frames.
      if (driftSeconds > toleranceSeconds && input.fps !== undefined &&
          Number.isFinite(input.fps) && input.fps > 0 &&
          videoStreams.every((stream) => stream.durationSeconds !== undefined &&
            Math.abs(stream.durationSeconds - input.expectedDurationSeconds) <= input.toleranceSeconds) &&
          streams.filter((stream) => stream.type === "audio").length === 1 &&
          streams.some((stream) => stream.type === "audio" && stream.codecName === "aac")) {
        const packet = await dependencies.run({
          command: dependencies.executable,
          args: [
            "-v", "error", "-select_streams", "a:0",
            "-read_intervals", "%+#1",
            "-show_entries", "packet=duration_time", "-of", "json",
            input.temporaryVideoPath
          ]
        });
        if (packet.exitCode === 0) {
          try {
            const metadata = JSON.parse(packet.stdout) as { packets?: Array<{ duration_time?: unknown }> };
            const packetSeconds = Number(metadata.packets?.[0]?.duration_time);
            // Bound this exception to a small encoding tail even if packet
            // metadata is corrupt or describes an unusually large packet.
            if (Number.isFinite(packetSeconds) && packetSeconds > 0 && packetSeconds <= 0.05) {
              toleranceSeconds = Math.max(toleranceSeconds, 1 / input.fps + packetSeconds + 0.001);
            }
          } catch {
            // Missing or malformed packet evidence retains the strict bound.
          }
        }
      }
      if (Math.abs(driftSeconds) > toleranceSeconds) {
        return failed("Temporary render output duration is outside the approved tolerance.", {
          expectedDurationSeconds: input.expectedDurationSeconds,
          actualDurationSeconds: measuredDurationSeconds,
          toleranceSeconds
        });
      }

      const inspection = {
        sizeBytes,
        measuredDurationSeconds,
        expectedDurationSeconds: input.expectedDurationSeconds,
        toleranceSeconds,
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
