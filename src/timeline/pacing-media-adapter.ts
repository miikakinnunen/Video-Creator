import { containedProjectFile } from "../filesystem/contained-project-files.js";
/** Byte-preserving PCM WAV access and immutable chunk storage. No registration or activation. */
import { hashPcmFile as digest, readPcmBytes as exact, inspectPcmWave as inspectWave,
  pcmWaveHeader as header, PcmWaveError, type PcmWave as Wave } from "../filesystem/pcm-wave.js";
import { execFile } from "node:child_process";
import { open, realpath, mkdtemp, rm, link } from "node:fs/promises";
import type { FileHandle } from "node:fs/promises";
import { join, resolve, relative, isAbsolute } from "node:path";
import {
  createFfprobeMediaProbe,
  type MediaProbe,
} from "../narration/media-inspector.js";
import type { PacingPcmReader } from "./scene-silence-planner.js";
import type {
  ScenePacingPlan,
  PacingSourceRange,
} from "./scene-pacing-plan.js";
import type {
  ProductionTimelineIssue,
  ProductionTimelineIssueCode,
} from "./index.js";

export interface PacingMediaAdapterOptions {
  readonly projectPath: string;
  readonly ffprobeExecutable?: string;
  readonly probe?: MediaProbe;
}
export type MaterializePacingMediaResult =
  | { readonly status: "materialized"; readonly plan: ScenePacingPlan }
  | {
      readonly status: "blocked";
      readonly issues: readonly ProductionTimelineIssue[];
    };
export interface PacingMediaAdapter extends PacingPcmReader {
  /** Resolve decimal probe metadata against actual immutable PCM frame count. */
  inspectSource(input: { readonly segmentId: string; readonly audioArtifactRef: string; readonly inputAudioHash: string; readonly sampleRate: number; readonly channels: number; readonly durationSeconds: number }): Promise<
    { readonly status: "inspected"; readonly durationSeconds: number; readonly frameCount: number } |
    { readonly status: "blocked"; readonly issues: readonly ProductionTimelineIssue[] }>;

  materialize(input: {
    readonly plan: ScenePacingPlan;
  }): Promise<MaterializePacingMediaResult>;
}
class MediaFailure extends Error {
  constructor(
    readonly code: ProductionTimelineIssueCode,
    message: string,
  ) {
    super(message);
  }
}
const invalid = (message: string): never => {
  throw new MediaFailure(
    "pacing-media-invalid",
    `${message} Restore original verified PCM WAV media or regenerate source narration/alignment, then regenerate the timeline.`,
  );
};
const contained = (root: string, path: string) => {
  const r = relative(root, path);
  return r !== "" && !r.startsWith("..") && !isAbsolute(r);
};
async function containedPath(root: string, ref: string) {
  if (!contained(root, resolve(root, ref)))
    invalid("Media path leaves the project.");
  const path = await realpath(resolve(root, ref));
  if (!contained(root, path)) invalid("Media symlink leaves the project.");
  return path;
}
async function source(
  root: string,
  input: Parameters<PacingPcmReader["readFrames"]>[0],
) {
  let file: FileHandle | undefined;
  try {
    file = await open(await containedPath(root, input.audioArtifactRef), "r");
    if ((await digest(file)) !== input.inputAudioHash)
      invalid("Original audio hash changed.");
    const wave = await inspectWave(file);
    if (
      wave.sampleRate !== input.sampleRate ||
      wave.channels !== input.channels
    )
      invalid("Source sample format differs from verified metadata.");
    if (
      !Number.isSafeInteger(input.startFrame) ||
      !Number.isSafeInteger(input.endFrame) ||
      input.startFrame < 0 ||
      input.endFrame <= input.startFrame ||
      input.endFrame > wave.frames
    )
      invalid("Source frame range is invalid.");
    return { file, wave };
  } catch (error) {
    await file?.close();
    if (error instanceof MediaFailure) throw error;
    if (error instanceof PcmWaveError) invalid(error.message);
    return invalid("Original audio is missing or unreadable.");
  }
}
async function verifyProbe(
  probe: MediaProbe,
  path: string,
  wave: Wave,
  bytes: number,
) {
  const measured = await probe(path);
  if (
    measured.status !== "probed" ||
    measured.container !== "wav" ||
    measured.codec !== "pcm_s16le" ||
    measured.sampleRate !== wave.sampleRate ||
    measured.channels !== wave.channels ||
    measured.byteSize !== bytes ||
    Math.abs(measured.durationSeconds - wave.frames / wave.sampleRate) > 1e-6
  )
    invalid(
      "Independent FFprobe inspection disagrees with chunk samples/format/duration.",
    );
}
/** Native sample copies avoid codec conversions entirely. FFprobe independently inspects every chunk. */
export function createPacingMediaAdapter(
  options: PacingMediaAdapterOptions,
): PacingMediaAdapter {
  const probe =
    options.probe ??
    createFfprobeMediaProbe({ executable: options.ffprobeExecutable });
  return {
    async inspectSource(input) {
      let file: FileHandle | undefined;
      try {
        const inspected = await source(await realpath(options.projectPath), { ...input, startFrame: 0, endFrame: 1 });
        file = inspected.file;
        const durationSeconds = inspected.wave.frames / inspected.wave.sampleRate;
        // FFprobe serializes seconds to six decimal places. Derive the clock from
        // parsed native frames, never from a widened planning/sample tolerance.
        if (Math.abs(input.durationSeconds - durationSeconds) > 0.0000005 + 1e-12)
          invalid("Source duration differs from actual PCM frames beyond decimal probe precision.");
        return { status: "inspected", durationSeconds, frameCount: inspected.wave.frames };
      } catch (error) {
        return { status: "blocked", issues: [{ code: "pacing-media-invalid", message: error instanceof Error ? error.message : "Restore readable original PCM WAV media, then regenerate the timeline." }] };
      } finally { await file?.close(); }
    },
    async readFrames(input) {
      try {
        const root = await realpath(options.projectPath);
        const { file, wave } = await source(root, input);
        try {
          // Quiet planning is bounded; refuse unbounded whole-file inspection requests.
          if (input.endFrame - input.startFrame > 4096)
            invalid("PCM reads must be bounded to 4096 frames.");
          const bytes = await exact(
            file,
            (input.endFrame - input.startFrame) * wave.channels * 2,
            wave.dataOffset + input.startFrame * wave.channels * 2,
          );
          if ((await digest(file)) !== input.inputAudioHash)
            invalid("Source changed during PCM reading.");
          const samples = new Float32Array(bytes.length / 2);
          for (let i = 0; i < samples.length; i++)
            samples[i] = bytes.readInt16LE(i * 2) / 32768;
          return { status: "read", samples };
        } finally {
          await file.close();
        }
      } catch (error) {
        return {
          status: "unavailable",
          message:
            error instanceof MediaFailure
              ? error.message
              : "Source PCM is unavailable. Restore readable original WAV media and regenerate the timeline.",
        };
      }
    },
    async materialize({ plan }) {
      let temporary: string | undefined;
      let activeRange: PacingSourceRange | undefined;
      try {
        if (!options.probe) {
          await new Promise<void>((yes, no) =>
            execFile(
              options.ffprobeExecutable ?? "ffprobe",
              ["-version"],
              { timeout: 10000 },
              (error) =>
                error
                  ? no(
                      new MediaFailure(
                        "pacing-tool-unavailable",
                        "FFprobe is unavailable. Install FFmpeg (including FFprobe), ensure the executable is on PATH, then regenerate the timeline.",
                      ),
                    )
                  : yes(),
            ),
          );
        }
        const root = await realpath(options.projectPath);
        const mediaDirectory = join(
          root,
          "artifacts/production-timeline/media",
        );
        await containedProjectFile(
          root,
          "artifacts/production-timeline/media/entry",
          true,
        );
        if (!contained(root, await realpath(mediaDirectory)))
          invalid("Derived media directory leaves the project.");
        temporary = await mkdtemp(join(mediaDirectory, ".staging-"));
        const ranges: PacingSourceRange[] = [];
        for (const range of plan.sourceRanges) {
          activeRange = range;
          const { file, wave } = await source(root, {
            segmentId: range.segmentId,
            audioArtifactRef: range.sourceAudioArtifactRef,
            inputAudioHash: range.sourceAudioHash,
            sampleRate: range.sampleRate,
            channels: range.channels,
            startFrame: range.sourceStartFrame,
            endFrame: range.sourceEndFrame,
          });
          const frameCount = range.sourceEndFrame - range.sourceStartFrame;
          const bytes = frameCount * wave.channels * 2;
          const staged = join(temporary, "chunk.wav");
          try {
            const output = await open(staged, "wx");
            try {
              await output.writeFile(
                header(bytes, wave.sampleRate, wave.channels),
              );
              for (let offset = 0; offset < bytes;) {
                const chunk = await exact(
                  file,
                  Math.min(65536, bytes - offset),
                  wave.dataOffset +
                    range.sourceStartFrame * wave.channels * 2 +
                    offset,
                );
                await output.writeFile(chunk);
                offset += chunk.length;
              }
              await output.sync();
            } finally {
              await output.close();
            }
            if ((await digest(file)) !== range.sourceAudioHash)
              invalid("Source changed during chunk materialization.");
          } finally {
            await file.close();
          }
          const output = await open(staged, "r");
          let hash: string;
          try {
            hash = await digest(output);
          } finally {
            await output.close();
          }
          await verifyProbe(
            probe,
            staged,
            { ...wave, frames: frameCount },
            bytes + 44,
          );
          const artifactRef = `artifacts/production-timeline/media/${hash.slice(7)}.wav`;
          const destination = await containedProjectFile(
            root,
            artifactRef,
            true,
          );
          try {
            await link(staged, destination);
          } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
            const existing = await open(
              await containedPath(root, artifactRef),
              "r",
            );
            try {
              if ((await digest(existing)) !== hash)
                invalid("Stored immutable chunk was altered.");
            } finally {
              await existing.close();
            }
          }
          await rm(staged);
          ranges.push({
            ...range,
            derivedMedia: { artifactRef, hash, frameCount },
          });
        }
        return {
          status: "materialized",
          plan: { ...plan, sourceRanges: ranges },
        };
      } catch (error) {
        return {
          status: "blocked",
          issues: [
            {
              code:
                error instanceof MediaFailure
                  ? error.code
                  : "pacing-storage-failed",
              segmentId: activeRange?.segmentId,
              message:
                error instanceof MediaFailure
                  ? error.message
                  : "Pacing media storage failed. Ensure project storage is writable and has free space, then regenerate the timeline. Previous active outputs were preserved.",
            },
          ],
        };
      } finally {
        if (temporary) await rm(temporary, { recursive: true, force: true });
      }
    },
  };
}
