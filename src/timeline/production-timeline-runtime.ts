import { readSourceAudioIdentity } from "../filesystem/source-audio-read.js";
import { createBoundaryReviewSourceReader } from "./boundary-review-source-reader.js";
import { createBoundaryPreviewReader } from "./boundary-preview-reader.js";
import { createBoundaryReviewStorage } from "./boundary-review-storage.js";
import { createBoundaryReviewReader, type BoundaryReviewReader } from "./boundary-review-reader.js";
import { createBoundaryReviewService } from "./boundary-review-service.js";
import type { ReviewAwareProductionTimelineService } from "./boundary-review-service-contract.js";
import { prepareBoundarySourceBinding } from "./boundary-preview-reader.js";
import { replayBoundaryMeasurements } from "./recovery-pacing.js";
import { withReadPreparation } from "../diagnostics/read-inspection-operation.js";
import { isNumericSpeechIssueCode, numericSpeechRecovery } from "../shared/numeric-speech-issues.js";
import { narrationActivationStamp } from "../narration/narration-activation.js";
import { createPacedTimelineGeneration } from "./paced-timeline-generation.js";
import { createSceneSpeechEdgeProvider, type SceneSpeechEdgeProcessOptions } from "./scene-speech-edge-provider.js";
import { createPacingSuccessorPublication } from "./pacing-successor-publication.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import {
  readPacingBlocker,
  writePacingBlocker,
  clearPacingBlocker,
} from "./pacing-blockers.js";
import {
  defaultScenePacingPolicy,
  resolveScenePacingPolicy,
  productionScenePacingPolicy,
} from "./scene-pacing-policy.js";
import type { ScenePacingPolicy } from "./scene-pacing-policy.js";
import { createPacingMediaAdapter, type PacingMediaAdapterOptions } from "./pacing-media-adapter.js";
/** Shared production timeline construction, usable without narration generators or a server. */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import type { ApprovalRecord } from "../approvals/index.js";
import type { ApprovalWorkflowService } from "../approvals/approval-workflow-service.js";
import type { ResearchScriptStoryboardArtifactService } from "../artifacts/research-script-storyboard-artifact-service.js";
import type { ScriptSectionKind } from "../artifacts/index.js";
import type {
  FormattedCaptionCue,
  NarrationStateFile,
} from "../narration/index.js";
import { validateNarrationState } from "../narration/narration-state.js";
import { hashSpeechTiming } from "../narration/speech-timing.js";
import {
  narrationActivePath,
  narrationRichCaptionPath,
  narrationSpeechTimingPath,
  narrationSrtExportPath,
  narrationVttExportPath,
} from "../narration/narration-subtitle-service.js";
import type { ProductionSpeechTimingService } from "../narration/production-speech-timing-service.js";
import { createProductionTimelineInputReader } from "./timeline-input-reader.js";
import { prepareOriginalSpeechEvidence } from "./original-speech-evidence.js";
import { createProductionTimelinePersistence } from "./timeline-persistence.js";
import { createProductionTimelineService } from "./production-timeline-service.js";
import type { ProductionTimelineIssueCode } from "./index.js";

export interface ProductionTimelineRuntimeDependencies {
  readonly boundaryReviewDocuments?: BoundaryReviewReader;
  readonly numericSpeechReader?: import("../narration/numeric-speech-current.js").NumericSpeechCurrentReader;
  readonly pacingPolicy?: ScenePacingPolicy;
  readonly pacingMediaOptions?: Omit<PacingMediaAdapterOptions, "projectPath">;
  readonly speechEdgeOptions?: SceneSpeechEdgeProcessOptions;
  readonly workspace: Pick<
    WorkspaceService,
    "loadProject" | "registerArtifact" | "unregisterArtifacts"
  >;
  readonly artifacts: Pick<
    ResearchScriptStoryboardArtifactService,
    "loadActiveArtifactSet"
  >;
  readonly approvals: Pick<ApprovalWorkflowService, "readApproval">;
  readonly productionTiming: Pick<ProductionSpeechTimingService, "readiness">;
  readonly now: () => string;
  readonly createId: () => string;
}

export function createProductionTimelineRuntime(
  provided: ProductionTimelineRuntimeDependencies,
) {
  const dependencies = {
    ...provided,
    pacingPolicy: productionScenePacingPolicy(provided.pacingPolicy),
  };
  const { workspace, now, createId } = dependencies;
  const locateProject = async (projectId: string) => {
    const loaded = await workspace.loadProject({ projectId });
    return loaded.status === "loaded" ? loaded.snapshot.projectPath : undefined;
  };
  const timelineInputReader =
    createProductionTimelineRuntimeInputReader(dependencies);
  const timelinePersistence = createProductionTimelinePersistence({
    now,
    createAttemptId: createId,
    projectLocator: {
      async resolve(input) {
        const projectPath = await locateProject(input.projectId);
        return projectPath === undefined
          ? { status: "not-found" as const }
          : { status: "ready" as const, projectPath };
      },
    },
    registry: {
      async registerActive(input) {
        const result = await workspace.registerArtifact({
          projectId: input.projectId,
          stageId: "narration_subtitles",
          artifactId: input.artifactId,
          path: input.path,
          type: input.type,
        });
        if (result.status !== "registered")
          throw new Error("Timeline registration failed.");
      },
      async unregisterActive(input) {
        const result = await workspace.unregisterArtifacts(input);
        if (result.status !== "unregistered")
          throw new Error("Timeline unregistration failed.");
      },
    },
  });
  const createSpeechEdgeProvider = ({ projectPath, projectId }: { projectPath: string; projectId: string }) => ({ verify: (request: Parameters<import("./scene-acoustic-boundaries.js").SceneSpeechEdgeProvider["verify"]>[0]) => createSceneSpeechEdgeProvider({
    ...dependencies.speechEdgeOptions, projectPath,
    readCachedEvidence: async () => {
      const cached = await timelinePersistence.read({ projectId });
      if (cached.status !== "current" && cached.status !== "stale") return undefined;
      const plan = cached.timeline.pacing;
      if (plan?.schemaVersion !== 5) return plan?.acousticEvidence;
      if (request.boundaries.length !== 1) return undefined;
      const boundary = request.boundaries[0], saved = plan.boundaries.find(b => b.outgoingSceneId === boundary.outgoingSceneId && b.incomingSceneId === boundary.incomingSceneId)?.recovery;
      if (!saved || saved.outcome === "pause-omitted" || !saved.evidence.crops.length
        || canonicalIdentity(saved.binding) !== canonicalIdentity(prepareBoundarySourceBinding(projectId, request.inputs, boundary).binding)) return undefined;
      return replayBoundaryMeasurements(request.inputs, boundary, saved.evidence.crops);
    },
  }).verify(request) });
  const sourceReader = createBoundaryReviewSourceReader({ workspace, inputReader: timelineInputReader });
  const productionSourceReader = createBoundaryReviewSourceReader({ workspace, inputReader: timelineInputReader, maximumSourceBytes: Number.MAX_SAFE_INTEGER });
  const reviewStorage = createBoundaryReviewStorage({ resolveProject: locateProject });
  const boundaryReviewDocuments = provided.boundaryReviewDocuments ?? createBoundaryReviewReader({ resolveProject: locateProject });
  // Construction has no I/O or inference. Each explicit operation gets its own
  // project-bound executor; inspection calls only the ordinary timeline reads.
  const reviewsFor = (projectId: string) => createBoundaryReviewService({
    now, createId, storage: reviewStorage,
    previewReader: createBoundaryPreviewReader({ ...sourceReader, policy: dependencies.pacingPolicy,
      speechEdgeProvider: { async verify(request) {
        const projectPath = await locateProject(projectId);
        if (!projectPath) return { status: "blocked", issues: [{ code: "pacing-media-invalid", message: "Current review project was not found. Reload the project before review." }] };
        return createSpeechEdgeProvider({ projectPath, projectId }).verify(request);
      } },
    }),
  });
  const pacingGeneration = createPacedTimelineGeneration({
    boundaryReviewDocuments, boundarySources: productionSourceReader,
    inputReader: timelineInputReader,
    locateProject,
    now,
    policy: dependencies.pacingPolicy,
    publication: createPacingSuccessorPublication({ workspace, now, createId }),
    mediaOptions: dependencies.pacingMediaOptions,
    createSpeechEdgeProvider,
  });
  const timeline = createProductionTimelineService({
    pacingPolicy: { ...dependencies.pacingPolicy, algorithmVersion: 5 },
    pacingGeneration,
    now,
    precision: 3,
    toleranceSeconds: 0.01,
    inputReader: timelineInputReader,
    persistence: timelinePersistence,
  });
  const storageIssue = {
    code: "pacing-storage-failed" as const,
    message:
      "Pacing recovery state could not be read or saved. Restore writable project storage and valid pacing-blocker.json, then regenerate the timeline.",
  };
  const runtime: ReviewAwareProductionTimelineService = {
    ...timeline,
    readBoundaryReview: input => reviewsFor(input?.projectId).readBoundaryReview(input),
    confirmBoundaryReview: input => reviewsFor(input?.projectId).confirmBoundaryReview(input),
    revokeBoundaryReview: input => reviewsFor(input?.projectId).revokeBoundaryReview(input),
    readBoundaryAudio: input => reviewsFor(input?.projectId).readBoundaryAudio(input),
    async generate(input) { return withReadPreparation(async () => {
      const policy = resolveScenePacingPolicy({
        ...dependencies.pacingPolicy,
        ...input.pacingPolicyOverride,
      }, dependencies.pacingPolicy.algorithmVersion);
      if (policy.status === "blocked") return policy;
      const source = await timelineInputReader.read(input);
      const result = await timeline.generate(input);
      const projectPath = await locateProject(input.projectId);
      if (!projectPath) return result;
      try {
        if (result.status === "generated")
          await clearPacingBlocker(projectPath);
        else if (
          source.status === "ready" &&
          result.issues.some(
            (i) =>
              isNumericSpeechIssueCode(i.code) ||
              i.code === "unsafe-scene-boundary" ||
              i.code === "pacing-caption-formatting-failed" ||
              i.code === "pacing-tool-unavailable" ||
              i.code === "pacing-media-invalid" ||
              i.code === "pacing-storage-failed",
          )
        ) {
          const latest = await timelineInputReader.read(input);
          if (
            latest.status === "ready" &&
            canonicalIdentity(latest.value) === canonicalIdentity(source.value)
          )
            await writePacingBlocker(
              projectPath,
              source.value,
              policy.hash,
              result.issues,
            );
        }
      } catch {
        return { status: "blocked", issues: [storageIssue] };
      }
      return result;
    }); },
    async readiness(input) { return withReadPreparation(async () => {
      const policy = resolveScenePacingPolicy(dependencies.pacingPolicy, dependencies.pacingPolicy.algorithmVersion);
      if (policy.status === "blocked")
        return { status: "blocked", issues: policy.issues };
      const source = await timelineInputReader.read(input);
      const projectPath = await locateProject(input.projectId);
      if (source.status === "ready" && projectPath) {
        try {
          const issues = await readPacingBlocker(
            projectPath,
            source.value,
            policy.hash,
          );
          if (issues.length) return { status: "blocked", issues };
        } catch {
          return { status: "blocked", issues: [storageIssue] };
        }
      }
      return timeline.readiness(input);
    }); },
  };
  return runtime;
}

/** Reads full source evidence for planning; owns no media mutation, generation or registration. */
export function createProductionTimelineRuntimeInputReader(
  dependencies: ProductionTimelineRuntimeDependencies,
) {
  const { workspace, artifacts, approvals, productionTiming } = dependencies;
  const locateProject = async (projectId: string) => {
    const loaded = await workspace.loadProject({ projectId });
    return loaded.status === "loaded" ? loaded.snapshot.projectPath : undefined;
  };
  const reader = createProductionTimelineInputReader({
    numericSpeechReader: dependencies.numericSpeechReader,
    editorial: {
      async readCurrent(input) {
        const projectPath = await locateProject(input.projectId);
        if (projectPath === undefined)
          return timelineBlocked(
            "missing-script-approval",
            "Current editorial artifacts are unavailable.",
          );
        const [loaded, script, storyboard] = await Promise.all([
          artifacts.loadActiveArtifactSet(input),
          approvals.readApproval({ ...input, stage: "script" }),
          approvals.readApproval({ ...input, stage: "storyboard" }),
        ]);
        if (
          loaded.status !== "loaded" ||
          script.status !== "current" ||
          storyboard.status !== "current"
        )
          return timelineBlocked(
            "stale-storyboard-approval",
            "Current approved script and storyboard artifacts are required.",
          );
        const scriptApproval = script.approval;
        const storyboardApproval = storyboard.approval;
        return {
          status: "current" as const,
          value: {
            scriptApproval: approvalIdentity(scriptApproval, "script"),
            storyboardApproval: approvalIdentity(
              storyboardApproval,
              "storyboard",
            ),
            scriptSections: loaded.artifactSet.script.sections,
            storyboardScenes: loaded.artifactSet.storyboard.scenes,
          },
        };
      },
    },
    narration: {
      async readCurrent(input) {
        const projectPath = await locateProject(input.projectId);
        if (projectPath === undefined)
          return timelineBlocked(
            "missing-narration",
            "Current narration is unavailable.",
          );
        const value = await readJsonOptional(
          join(projectPath, narrationActivePath),
        );
        const validation = validateNarrationState(value);
        if (!validation.valid || validation.state.version === undefined)
          return timelineBlocked(
            "missing-narration",
            "Current narration is unavailable.",
          );
        const segments = [];
        for (const segment of validation.state.segments) {
          if (segment.media?.kind !== "verified-audio")
            return timelineBlocked(
              "non-renderable-audio",
              "Every narration segment must have verified audio.",
            );
          const audioIdentity = await readSourceAudioIdentity(projectPath, segment.media.artifactRef).catch(() => undefined);
          if (audioIdentity === undefined)
            return timelineBlocked(
              "pacing-media-invalid",
              "Original source WAV is missing, unreadable or outside the project. Restore verified source media, then regenerate the timeline.",
            );
          let durationSeconds = segment.media.durationSeconds;
          const rate = segment.media.sampleRate;
          if (Math.abs(Math.round(durationSeconds * rate) / rate - durationSeconds) > 1e-7) {
            const exact = await createPacingMediaAdapter({ projectPath }).inspectSource({ segmentId: segment.segmentId, audioArtifactRef: segment.media.artifactRef,
              inputAudioHash: audioIdentity.inputAudioHash, sampleRate: rate, channels: segment.media.channels, durationSeconds });
            if (exact.status === "blocked") return exact;
            durationSeconds = exact.durationSeconds;
          }
          segments.push({
            segmentId: segment.segmentId,
            scriptSectionId: segment.sourceKind as ScriptSectionKind,
            text: segment.text,
            audioArtifactRef: segment.media.artifactRef,
            inputAudioHash: audioIdentity.inputAudioHash,
            ...(segment.speechPlan ? { speechPlan: segment.speechPlan } : {}),
            durationSeconds,
            sampleRate: segment.media.sampleRate,
            channels: segment.media.channels,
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
              hash: validation.state.version.hash,
            },
            segments,
          },
        };
      },
    },
    speechTiming: {
      async readCurrent(input) {
        const readiness = await productionTiming
          .readiness(input)
          .catch(() => undefined);
        if (readiness === undefined)
          return timelineBlocked(
            "pacing-media-invalid",
            "Source audio/timing could not be read. Restore readable original source media and current alignment, then regenerate the timeline.",
          );
        if (readiness.status !== "ready")
          return {
            status: "blocked" as const,
            issues: readiness.issues.length
              ? readiness.issues.map((issue) => isNumericSpeechIssueCode(issue.code) ? ({ ...issue, code: issue.code, remediation: issue.remediation ?? numericSpeechRecovery(issue.code) }) : ({
                  code:
                    readiness.status === "stale"
                      ? ("stale-speech-timing" as const)
                      : ("missing-speech-timing" as const),
                  segmentId: issue.segmentId,
                  message: `${issue.message} Generate current source alignment for the affected segment, then regenerate the paced timeline.`,
                }))
              : [
                  {
                    code: "missing-speech-timing" as const,
                    message: "Current production speech timing is required.",
                  },
                ],
          };
        const projectPath = await locateProject(input.projectId);
        const rawState = projectPath ? await readJsonOptional(join(projectPath, narrationActivePath)) : undefined;
        const state = validateNarrationState(rawState);
        if (!state.valid) return timelineBlocked("missing-narration", "Current source narration is required to bind original measured evidence.");
        if (dependencies.numericSpeechReader) {
          const [approved, script] = await Promise.all([artifacts.loadActiveArtifactSet(input), approvals.readApproval({ ...input, stage: "script" })]);
          if (approved.status !== "loaded" || script.status !== "current"
            || canonicalIdentity(state.state.scriptApproval) !== canonicalIdentity(approvalIdentity(script.approval, "script"))
            || state.state.segments.some(s => {
              const section = approved.artifactSet.script.sections.find(a => a.kind === s.sourceKind);
              return !section || s.text !== (section.text.length ? section.text : section.absenceReason ?? "");
            })) return timelineBlocked("stale-speech-timing", "Original measured evidence does not own the current approved script. Refresh current narration/captions before generating the timeline.");
        }
        const originals = prepareOriginalSpeechEvidence({ projectId: input.projectId, timing: readiness.timing,
          segments: await Promise.all(state.state.segments.map(async segment => ({ segmentId: segment.segmentId, text: segment.text,
            durationSeconds: segment.media?.durationSeconds ?? segment.durationSeconds ?? 0,
            inputAudioHash: segment.media?.kind === "verified-audio" && projectPath
              ? (await readSourceAudioIdentity(projectPath, segment.media.artifactRef)).inputAudioHash : "" }))) });
        if (originals.status !== "ready") return timelineBlocked("stale-speech-timing", originals.message);
        return {
          status: "current" as const,
          value: {
            originalEvidence: originals.evidence,
            identity: {
              artifactId: "speech-timing",
              artifactRef: narrationSpeechTimingPath,
              schemaVersion: readiness.timing.schemaVersion,
              version: 1,
              hash: hashSpeechTiming(readiness.timing),
            },
            ...(readiness.timing.reconciliation ? { reconciliation: readiness.timing.reconciliation } : {}),
            ...(readiness.effectiveCaptionSegments ? { effectiveCaptionSegments: readiness.effectiveCaptionSegments } : {}),
            segments: (readiness.effectiveSegments ?? readiness.timing.segments).map((segment) => ({
              segmentId: segment.segmentId,
              durationSeconds: sampleClockDuration(segment.durationSeconds, state.valid ? state.state.segments.find(s => s.segmentId === segment.segmentId)?.media : undefined),
              inputAudioHash: segment.inputAudioHash,
              phrases: segment.phrases,
            })),
          },
        };
      },
    },
    captions: {
      async readCurrent(input) {
        const projectPath = await locateProject(input.projectId);
        if (projectPath === undefined)
          return timelineBlocked(
            "missing-caption-cues",
            "Current formatted captions are required.",
          );
        const [rich, state] = await Promise.all([
          readJsonOptional(join(projectPath, narrationRichCaptionPath)),
          readJsonOptional(join(projectPath, narrationActivePath)),
        ]);
        const validation = validateNarrationState(state);
        if (
          !isRichCaptionFile(rich) ||
          !validation.valid ||
          validation.state.exports.length < 2
        ) {
          return timelineBlocked(
            "missing-caption-cues",
            "Current formatted caption exports are required.",
          );
        }
        const timing = await productionTiming.readiness(input).catch(() => undefined);
        if (timing?.status === "ready" && timing.timing.reconciliation !== undefined
          && hashSpeechTiming({ ...timing.timing, reconciliation: (rich as unknown as { reconciliation?: import("../narration/index.js").SpeechTimingReconciliation }).reconciliation }) !== hashSpeechTiming(timing.timing))
          return timelineBlocked("stale-caption-cues", "Source captions do not bind current script-word reconciliation. Refresh source captions with alignmentMode reuse-current, export subtitles, then regenerate the paced timeline.");
        let sourceExportHash: string | undefined;
        if (dependencies.pacingPolicy !== undefined) {
          try {
            const files = await Promise.all(
              [
                narrationRichCaptionPath,
                narrationSrtExportPath,
                narrationVttExportPath,
              ].map((path) => readFile(join(projectPath, path))),
            );
            sourceExportHash = hashBuffer(
              Buffer.from(
                JSON.stringify(files.map((file) => file.toString("base64"))),
              ),
            );
          } catch {
            return timelineBlocked(
              "missing-caption-cues",
              "Source caption JSON/SRT/VTT exports are required. Export current source captions, then generate the paced timeline.",
            );
          }
        }
        const offsets = narrationSegmentOffsets(validation.state);
        return {
          status: "current" as const,
          value: {
            identity: {
              richJsonArtifactRef: narrationRichCaptionPath,
              srtArtifactRef: narrationSrtExportPath,
              vttArtifactRef: narrationVttExportPath,
              cueSetHash: hashBuffer(Buffer.from(JSON.stringify(rich.cues))),
              ...(sourceExportHash === undefined ? {} : { sourceExportHash }),
            },
            cues: rich.cues.map((cue) => ({
              cueId: cue.cueId,
              segmentId: cue.segmentId,
              startSeconds: Number(
                (cue.startSeconds - (offsets.get(cue.segmentId) ?? 0)).toFixed(
                  3,
                ),
              ),
              endSeconds: Number(
                (cue.endSeconds - (offsets.get(cue.segmentId) ?? 0)).toFixed(3),
              ),
            })),
          },
        };
      },
    },
  });
  return { async read(input: { readonly projectId: string }) {
    const projectPath = await locateProject(input.projectId);
    const check = async () => projectPath ? narrationActivationStamp({ projectPath, projectId: input.projectId }) : undefined;
    const before = await check();
    if (before?.status === "blocked") return timelineBlocked("missing-narration", before.issues[0].message);
    const result = await reader.read(input);
    const after = await check();
    if (after?.status === "blocked") return timelineBlocked("missing-narration", after.issues[0].message);
    if (before?.identity !== after?.identity) return timelineBlocked("missing-narration", "Narration activation changed while reading the production snapshot. Refresh current inputs and retry.");
    return result;
  } };
}

function approvalIdentity<TStage extends "script" | "storyboard">(
  approval: ApprovalRecord,
  stage: TStage,
) {
  return {
    stage,
    artifactId: approval.artifactId,
    artifactVersion: approval.artifactVersion,
    artifactHash: approval.artifactHash,
    approvalId: approval.approvalId,
    approvedAt: approval.approvedAt,
  };
}

function timelineBlocked(code: ProductionTimelineIssueCode, message: string) {
  return { status: "blocked" as const, issues: [{ code, message }] };
}

function isRichCaptionFile(
  value: unknown,
): value is {
  readonly schemaVersion: 1;
  readonly cues: readonly FormattedCaptionCue[];
} {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as { schemaVersion?: unknown }).schemaVersion === 1 &&
    Array.isArray((value as { cues?: unknown }).cues)
  );
}

function narrationSegmentOffsets(
  state: NarrationStateFile,
): ReadonlyMap<string, number> {
  const offsets = new Map<string, number>();
  let cursor = 0;
  for (const segment of state.segments) {
    offsets.set(segment.segmentId, cursor);
    cursor += segment.durationSeconds ?? 0;
  }
  return offsets;
}

function hashBuffer(bytes: Uint8Array) {
  return `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
}
async function readJsonOptional(path: string): Promise<unknown> {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    return undefined;
  }
}

function sampleClockDuration(duration: number, media: import("../narration/index.js").NarrationSegmentState["media"]): number {
  if (media?.kind !== "verified-audio") return duration;
  const exact = Math.round(duration * media.sampleRate) / media.sampleRate;
  return Math.abs(exact - duration) <= 0.0000005 + 1e-12 ? exact : duration;
}
