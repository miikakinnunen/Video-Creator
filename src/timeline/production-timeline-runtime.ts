/** Shared production timeline construction, usable without narration generators or a server. */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import type { ApprovalRecord } from "../approvals/index.js";
import type { ApprovalWorkflowService } from "../approvals/approval-workflow-service.js";
import type { ResearchScriptStoryboardArtifactService } from "../artifacts/research-script-storyboard-artifact-service.js";
import type { ScriptSectionKind } from "../artifacts/index.js";
import type { FormattedCaptionCue, NarrationStateFile } from "../narration/index.js";
import { validateNarrationState } from "../narration/narration-state.js";
import { hashSpeechTiming } from "../narration/speech-timing.js";
import { narrationActivePath, narrationRichCaptionPath, narrationSpeechTimingPath, narrationSrtExportPath, narrationVttExportPath } from "../narration/narration-subtitle-service.js";
import type { ProductionSpeechTimingService } from "../narration/production-speech-timing-service.js";
import { createProductionTimelineInputReader } from "./timeline-input-reader.js";
import { createProductionTimelinePersistence } from "./timeline-persistence.js";
import { createProductionTimelineService } from "./production-timeline-service.js";
import type { ProductionTimelineIssueCode } from "./index.js";

export interface ProductionTimelineRuntimeDependencies {
  readonly workspace: Pick<WorkspaceService, "loadProject" | "registerArtifact" | "unregisterArtifacts">;
  readonly artifacts: Pick<ResearchScriptStoryboardArtifactService, "loadActiveArtifactSet">;
  readonly approvals: Pick<ApprovalWorkflowService, "readApproval">;
  readonly productionTiming: Pick<ProductionSpeechTimingService, "readiness">;
  readonly now: () => string;
  readonly createId: () => string;
}

export function createProductionTimelineRuntime(dependencies: ProductionTimelineRuntimeDependencies) {
  const { workspace, now, createId } = dependencies;
  const locateProject = async (projectId: string) => { const loaded = await workspace.loadProject({ projectId }); return loaded.status === "loaded" ? loaded.snapshot.projectPath : undefined; };
  const timelineInputReader = createProductionTimelineRuntimeInputReader(dependencies);
  const timelinePersistence = createProductionTimelinePersistence({
    now,
    createAttemptId: createId,
    projectLocator: {
      async resolve(input) {
        const projectPath = await locateProject(input.projectId);
        return projectPath === undefined ? { status: "not-found" as const } : { status: "ready" as const, projectPath };
      }
    },
    registry: {
      async registerActive(input) {
        const result = await workspace.registerArtifact({
          projectId: input.projectId,
          stageId: "narration_subtitles",
          artifactId: input.artifactId,
          path: input.path,
          type: input.type
        });
        if (result.status !== "registered") throw new Error("Timeline registration failed.");
      },
      async unregisterActive(input) {
        const result = await workspace.unregisterArtifacts(input);
        if (result.status !== "unregistered") throw new Error("Timeline unregistration failed.");
      }
    }
  });
  const timeline = createProductionTimelineService({
    now,
    precision: 3,
    toleranceSeconds: 0.01,
    inputReader: timelineInputReader,
    persistence: timelinePersistence
  });
  return timeline;
}

/** Reads full source evidence for planning; owns no media mutation, generation or registration. */
export function createProductionTimelineRuntimeInputReader(dependencies: ProductionTimelineRuntimeDependencies) {
  const { workspace, artifacts, approvals, productionTiming } = dependencies;
  const locateProject = async (projectId: string) => { const loaded = await workspace.loadProject({ projectId }); return loaded.status === "loaded" ? loaded.snapshot.projectPath : undefined; };
  return createProductionTimelineInputReader({
    editorial: {
      async readCurrent(input) {
        const projectPath = await locateProject(input.projectId);
        if (projectPath === undefined) return timelineBlocked("missing-script-approval", "Current editorial artifacts are unavailable.");
        const [loaded, script, storyboard] = await Promise.all([
          artifacts.loadActiveArtifactSet(input), approvals.readApproval({ ...input, stage: "script" }), approvals.readApproval({ ...input, stage: "storyboard" })
        ]);
        if (loaded.status !== "loaded" || script.status !== "current" || storyboard.status !== "current") return timelineBlocked("stale-storyboard-approval", "Current approved script and storyboard artifacts are required.");
        const scriptApproval = script.approval;
        const storyboardApproval = storyboard.approval;
        return {
          status: "current" as const,
          value: {
            scriptApproval: approvalIdentity(scriptApproval, "script"),
            storyboardApproval: approvalIdentity(storyboardApproval, "storyboard"),
            scriptSections: loaded.artifactSet.script.sections,
            storyboardScenes: loaded.artifactSet.storyboard.scenes
          }
        };
      }
    },
    narration: {
      async readCurrent(input) {
        const projectPath = await locateProject(input.projectId);
        if (projectPath === undefined) return timelineBlocked("missing-narration", "Current narration is unavailable.");
        const value = await readJsonOptional(join(projectPath, narrationActivePath));
        const validation = validateNarrationState(value);
        if (!validation.valid || validation.state.version === undefined) return timelineBlocked("missing-narration", "Current narration is unavailable.");
        const segments = [];
        for (const segment of validation.state.segments) {
          if (segment.media?.kind !== "verified-audio") return timelineBlocked("non-renderable-audio", "Every narration segment must have verified audio.");
          segments.push({
            segmentId: segment.segmentId,
            scriptSectionId: segment.sourceKind as ScriptSectionKind,
            text: segment.text,
            audioArtifactRef: segment.media.artifactRef,
            inputAudioHash: hashBuffer(await readFile(resolve(projectPath, segment.media.artifactRef))),
            durationSeconds: segment.media.durationSeconds,
            sampleRate: segment.media.sampleRate,
            channels: segment.media.channels
          });
        }
        return {
          status: "current" as const,
          value: {
            identity: {
              artifactId: "narration-state",
              artifactRef: narrationActivePath,
              schemaVersion: validation.state.schemaVersion,
              version: validation.state.version.version,
              hash: validation.state.version.hash
            },
            segments
          }
        };
      }
    },
    speechTiming: {
      async readCurrent(input) {
        const readiness = await productionTiming.readiness(input);
        if (readiness.status !== "ready") return timelineBlocked("missing-speech-timing", "Current production speech timing is required.");
        return {
          status: "current" as const,
          value: {
            identity: {
              artifactId: "speech-timing",
              artifactRef: narrationSpeechTimingPath,
              schemaVersion: readiness.timing.schemaVersion,
              version: 1,
              hash: hashSpeechTiming(readiness.timing)
            },
            segments: readiness.timing.segments.map((segment) => ({
              segmentId: segment.segmentId,
              durationSeconds: segment.durationSeconds,
              inputAudioHash: segment.inputAudioHash,
              phrases: segment.phrases
            }))
          }
        };
      }
    },
    captions: {
      async readCurrent(input) {
        const projectPath = await locateProject(input.projectId);
        if (projectPath === undefined) return timelineBlocked("missing-caption-cues", "Current formatted captions are required.");
        const [rich, state] = await Promise.all([
          readJsonOptional(join(projectPath, narrationRichCaptionPath)),
          readJsonOptional(join(projectPath, narrationActivePath))
        ]);
        const validation = validateNarrationState(state);
        if (!isRichCaptionFile(rich) || !validation.valid || validation.state.exports.length < 2) {
          return timelineBlocked("missing-caption-cues", "Current formatted caption exports are required.");
        }
        const offsets = narrationSegmentOffsets(validation.state);
        return {
          status: "current" as const,
          value: {
            identity: {
              richJsonArtifactRef: narrationRichCaptionPath,
              srtArtifactRef: narrationSrtExportPath,
              vttArtifactRef: narrationVttExportPath,
              cueSetHash: hashBuffer(Buffer.from(JSON.stringify(rich.cues)))
            },
            cues: rich.cues.map((cue) => ({
              cueId: cue.cueId,
              segmentId: cue.segmentId,
              startSeconds: Number((cue.startSeconds - (offsets.get(cue.segmentId) ?? 0)).toFixed(3)),
              endSeconds: Number((cue.endSeconds - (offsets.get(cue.segmentId) ?? 0)).toFixed(3))
            }))
          }
        };
      }
    }
  });
}

function approvalIdentity<TStage extends "script" | "storyboard">(approval: ApprovalRecord, stage: TStage) {
  return {
    stage,
    artifactId: approval.artifactId,
    artifactVersion: approval.artifactVersion,
    artifactHash: approval.artifactHash,
    approvalId: approval.approvalId,
    approvedAt: approval.approvedAt
  };
}

function timelineBlocked(code: ProductionTimelineIssueCode, message: string) {
  return { status: "blocked" as const, issues: [{ code, message }] };
}

function isRichCaptionFile(value: unknown): value is { readonly schemaVersion: 1; readonly cues: readonly FormattedCaptionCue[] } {
  return typeof value === "object" && value !== null &&
    (value as { schemaVersion?: unknown }).schemaVersion === 1 &&
    Array.isArray((value as { cues?: unknown }).cues);
}

function narrationSegmentOffsets(state: NarrationStateFile): ReadonlyMap<string, number> {
  const offsets = new Map<string, number>();
  let cursor = 0;
  for (const segment of state.segments) {
    offsets.set(segment.segmentId, cursor);
    cursor += segment.durationSeconds ?? 0;
  }
  return offsets;
}


function hashBuffer(bytes: Uint8Array) { return `sha256:${createHash("sha256").update(bytes).digest("hex")}`; }
async function readJsonOptional(path: string): Promise<unknown> { try { return JSON.parse(await readFile(path, "utf8")); } catch { return undefined; } }
