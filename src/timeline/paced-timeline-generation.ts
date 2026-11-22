/** Deep production orchestration boundary: immutable source -> verified coordinated successor. */
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import {
  createPacingMediaAdapter,
  type PacingMediaAdapterOptions,
} from "./pacing-media-adapter.js";
import {
  planScenePacing,
  mapPacingSourceTime,
} from "./scene-pacing-planner.js";
import { formatPacedCaptions } from "./pacing-captions.js";
import {
  pacingCaptionIdentity,
  type PacingSuccessorPublication,
} from "./pacing-successor-publication.js";
import { resolveScenePacingPolicy } from "./scene-pacing-policy.js";
import type { ScenePacingPolicy } from "./scene-pacing-policy.js";
import type { SceneSpeechEdgeProvider } from "./scene-acoustic-boundaries.js";
import type { BoundaryReviewReader } from "./boundary-review-reader.js";
import type { BoundaryReviewBlocked } from "../shared/boundary-review-contracts.js";
import { createBoundaryPreviewReader } from "./boundary-preview-reader.js";
import type { BoundaryPreviewReaderDependencies } from "./boundary-preview-reader.js";
import { verifyRecoveryPacingPlan } from "./recovery-pacing-reader.js";
import { currentInspection } from "../render/render-inspection.js";
import { shareInspectionRead, retainInspectionBarrier } from "../diagnostics/read-inspection-operation.js";
import type {
  ProductionTimelineCurrentInputs,
  ProductionTimelineInputReader,
  ProductionTimelineProjectInput,
} from "./timeline-input-reader.js";
import type {
  GenerateProductionTimelineInput,
  GenerateProductionTimelineResult,
} from "./production-timeline-service.js";
import { validateProductionTimelineCoverage } from "./timeline-coverage.js";
import type {
  ProductionTimelineFile,
  ProductionTimelineIssue,
  ProductionTimelineSpan,
} from "./index.js";

export interface PacedTimelineGeneration {
  generate(
    input: GenerateProductionTimelineInput,
  ): Promise<GenerateProductionTimelineResult>;
  verify(
    input: ProductionTimelineProjectInput,
    currentInputs?: ProductionTimelineCurrentInputs,
  ): Promise<readonly ProductionTimelineIssue[]>;
}
export interface PacedTimelineGenerationDependencies {
  readonly boundaryReviewDocuments?: BoundaryReviewReader;
  readonly boundarySources?: Pick<BoundaryPreviewReaderDependencies, "readCurrent">;
  readonly inputReader: ProductionTimelineInputReader;
  readonly locateProject: (projectId: string) => Promise<string | undefined>;
  readonly publication: PacingSuccessorPublication;
  readonly policy: ScenePacingPolicy;
  readonly now: () => string;
  readonly mediaOptions?: Omit<PacingMediaAdapterOptions, "projectPath">;
  readonly createSpeechEdgeProvider?: (input: { readonly projectId: string; readonly projectPath: string }) => SceneSpeechEdgeProvider;
}
export function createPacedTimelineGeneration(
  dependencies: PacedTimelineGenerationDependencies,
): PacedTimelineGeneration {
  const readKey = {}, barrierKey = {};
  const reviewIssue = (message: string) => [{ code: "pacing-regeneration-required" as const, field: "pacing.reviewAuthority", message }];
  const reviewReadIssues = (failure: BoundaryReviewBlocked): ProductionTimelineIssue[] => {
    const code = failure.reason === "conflict" ? "pacing-regeneration-required"
      : failure.reason === "cancelled" ? "pacing-tool-unavailable" : "pacing-storage-failed";
    return failure.issues.map(diagnostic => ({ code, field: "pacing.reviewAuthority",
      message: `${diagnostic.message} ${diagnostic.remediation}`, boundaryDiagnostic: diagnostic }));
  };
  const readReviews = (projectId: string, signal?: AbortSignal) => dependencies.boundaryReviewDocuments!.read(projectId, signal);
  return {
    async verify(input, currentInputs) { return shareInspectionRead(input.projectId, readKey, async () => {
      const projectPath = await dependencies.locateProject(input.projectId);
      if (!projectPath)
        return [
          {
            code: "persistence-failed",
            message:
              "Project is unavailable. Restore the project before pacing.",
          },
        ];
      const inspected = await dependencies.publication.inspect({
        ...input,
        projectPath,
      });
      if (inspected.status === "ready" && inspected.timeline.pacing?.schemaVersion === 5) {
        if (!dependencies.boundaryReviewDocuments || !dependencies.boundarySources) return reviewIssue("Current review/source readers are unavailable. Restore production startup before rendering.");
        const signal = currentInspection()?.signal;
        const snapshot = await readReviews(input.projectId, signal);
        if (snapshot.status !== "read") return reviewReadIssues(snapshot);
        // Currentness callers have already validated the source inputs in this
        // pass. The independent registered-source read after native validation
        // remains mandatory, including when this initial snapshot is reused.
        const initial = currentInputs === undefined ? await dependencies.boundarySources.readCurrent({ ...input, signal })
          : { status: "ready" as const, source: { projectId: input.projectId, projectPath, inputs: currentInputs } };
        if (initial.status !== "ready") return reviewIssue(initial.issues.map(i => i.message).join(" "));
        const issues = await verifyRecoveryPacingPlan({ source: initial.source, plan: inspected.timeline.pacing, review: snapshot, signal });
        if (issues.length) return issues;
        const recheck = async () => {
          const latest = await readReviews(input.projectId, signal);
          const currentSource = await dependencies.boundarySources!.readCurrent({ ...input, signal });
          return latest.status === "read" && latest.documentBytesHash === snapshot.documentBytesHash
            && currentSource.status === "ready" && canonicalIdentity(currentSource.source) === canonicalIdentity(initial.source);
        };
        if (!await recheck()) return reviewIssue("Actual saved review bytes changed during currentness validation. Explicitly regenerate the timeline.");
        await retainInspectionBarrier(input.projectId, barrierKey, async () => recheck);
      }
      return inspected.status === "ready"
        ? []
        : inspected.status === "blocked"
          ? inspected.issues
          : [
              {
                code: "missing-timeline",
                message:
                  "Generate a complete paced timeline before production.",
              },
            ];
    }); },
    async generate(input) {
      const cancelled = () => ({ status: "blocked" as const, issues: [{ code: "pacing-tool-unavailable" as const,
        message: "Timeline generation was cancelled. Retry Generate timeline when ready." }] });
      if (input.signal?.aborted) return cancelled();
      const effective = resolveScenePacingPolicy({
        ...dependencies.policy,
        ...input.pacingPolicyOverride,
      }, dependencies.policy.algorithmVersion);
      if (effective.status === "blocked") return effective;
      const projectPath = await dependencies.locateProject(input.projectId);
      if (!projectPath)
        return {
          status: "blocked",
          issues: [
            {
              code: "persistence-failed",
              message:
                "Project is unavailable. Restore project storage before pacing.",
            },
          ],
        };
      const recovered = await dependencies.publication.recover({ projectPath });
      if (recovered.status === "blocked") return recovered;
      const current = await dependencies.inputReader.read(input);
      if (current.status === "blocked") return current;
      if (dependencies.boundaryReviewDocuments && (!current.value.speechTiming.reconciliation || !current.value.speechTiming.originalEvidence))
        return { status: "blocked", issues: [{ code: "stale-speech-timing", field: "speechTiming.reconciliation",
          message: "Current timing provenance is required. Refresh captions from existing alignment, export subtitles, then generate the production timeline. Valid cached alignment needs no new narration or speech recognition." }] };
      const media = createPacingMediaAdapter({
        projectPath,
        ...dependencies.mediaOptions,
      });
      const review = dependencies.boundaryReviewDocuments ? await readReviews(input.projectId, input.signal) : undefined;
      if (review?.status === "blocked") return { status: "blocked", issues: reviewReadIssues(review) };
      const executor = dependencies.createSpeechEdgeProvider?.({ projectPath, projectId: input.projectId });
      // Detached measurement reuse belongs to this one explicit generation.
      // Commit guards still reread source and saved review authority afresh.
      const observations = new Map<string, Promise<Awaited<ReturnType<SceneSpeechEdgeProvider["verify"]>>>>();
      const provider: SceneSpeechEdgeProvider | undefined = executor && { async verify(request) {
        request.signal?.throwIfAborted();
        const key = canonicalIdentity({ inputs: request.inputs, boundaries: request.boundaries, bindingHash: request.bindingHash });
        let pending = observations.get(key);
        if (!pending) { pending = executor.verify(request); observations.set(key, pending); }
        const result = await pending;
        request.signal?.throwIfAborted();
        return structuredClone(result);
      } };
      const candidateReader = dependencies.boundarySources && provider ? createBoundaryPreviewReader({
        ...dependencies.boundarySources, speechEdgeProvider: provider, policy: effective.policy,
      }) : undefined;
      const planned = await planScenePacing({
        inputs: current.value,
        pcmReader: media,
        policy: effective.policy,
        nonSpeech: input.nonSpeech,
        speechEdgeProvider: provider,
        ...(review?.status === "read" && candidateReader ? { recovery: { projectId: input.projectId, review,
          readBoundaryCandidates: (boundaryId: string) => candidateReader.readBoundaryCandidates({ boundaryId,
            projectId: input.projectId, signal: input.signal }) } } : {}),
        signal: input.signal,
      });
      if (planned.status === "blocked") return planned;
      const materialized = await media.materialize({ plan: planned.plan });
      if (materialized.status === "blocked") return materialized;
      const formatted = formatPacedCaptions({
        inputs: current.value,
        plan: materialized.plan,
      });
      if (formatted.status === "blocked") return formatted;
      const captions = pacingCaptionIdentity(formatted.exports);
      const plan = { ...formatted.plan, productionCaptions: captions };
      const spans: ProductionTimelineSpan[] = plan.sourceRanges.map((range) => {
        const segment = current.value.narration.segments.find(
          (s) => s.segmentId === range.segmentId,
        )!;
        const candidates = plan.sceneVisibility.filter((s) =>
          current.value.editorial.storyboardScenes
            .find((scene) => scene.sceneId === s.sceneId)!
            .scriptSectionIds.includes(segment.scriptSectionId),
        );
        const middle =
          (range.productionStartSeconds + range.productionEndSeconds) / 2;
        const derivedWords = plan.captionMappings
          .filter(cue => cue.segmentId === range.segmentId)
          .flatMap(cue => cue.wordTiming ?? [])
          .map(word => ({ startSeconds: word.derivedStartSeconds }));
        const rawWords = (
          current.value.speechTiming.segments.find(
            (s) => s.segmentId === range.segmentId,
          )?.phrases ?? []
        )
          .flatMap((p) => p.words ?? []);
        // A raw edge may still be inside the verified quiet interval. Caption
        // provenance supplies the same derived source clock used for visibility.
        const firstWord = (derivedWords.length ? derivedWords : rawWords).find(
            (word) =>
              word.startSeconds * range.sampleRate >=
                range.sourceStartFrame - 1e-7 &&
              word.startSeconds * range.sampleRate <
                range.sourceEndFrame - 1e-7,
          );
        const anchor = firstWord
          ? mapPacingSourceTime(plan, {
              segmentId: range.segmentId,
              sourceSeconds: firstWord.startSeconds,
              edge: "start",
            })!
          : middle;
        const scene =
          candidates.find(
            (s) => anchor >= s.startSeconds && anchor < s.endSeconds,
          ) ?? candidates.at(-1)!;
        const cueIds = plan.captionMappings
          .filter(
            (c) =>
              c.segmentId === range.segmentId &&
              c.startSeconds >= range.productionStartSeconds - 1e-7 &&
              c.startSeconds < range.productionEndSeconds - 1e-7,
          )
          .map((c) => c.cueId);
        return {
          kind: "spoken",
          spanId: range.rangeId,
          sceneId: scene.sceneId,
          scriptSectionId: segment.scriptSectionId,
          segmentId: range.segmentId,
          audioArtifactRef: range.sourceAudioArtifactRef,
          inputAudioHash: range.sourceAudioHash,
          startSeconds: range.productionStartSeconds,
          endSeconds: range.productionEndSeconds,
          cueIds,
        };
      });
      for (const silence of plan.insertedSilences) {
        const boundary = plan.boundaries.find(
          (b) => b.insertedSilenceId === silence.silenceId,
        )!;
        spans.push({
          kind: "pause",
          spanId: silence.silenceId,
          startSeconds: silence.startSeconds,
          endSeconds: silence.endSeconds,
          reason: "scene pacing",
          afterSceneId: boundary.outgoingSceneId,
          beforeSceneId: boundary.incomingSceneId,
        });
      }
      for (const interval of plan.editorialIntervals ?? []) {
        const {
          durationSeconds: _duration,
          afterRangeId: _range,
          afterSceneId: _after,
          ...span
        } = interval;
        spans.push(span);
      }
      spans.sort((a, b) => a.startSeconds - b.startSeconds);
      const source = current.value;
      const timestamp = dependencies.now();
      const spokenDurationSeconds = source.narration.segments.reduce(
        (s, x) => s + x.durationSeconds,
        0,
      );
      const timeline: ProductionTimelineFile = {
        schemaVersion: 1,
        projectId: input.projectId,
        inputs: { ...plan.sourceInputs, captions },
        pacing: plan,
        spans,
        coverage: {
          sceneCount: source.editorial.storyboardScenes.length,
          scriptSectionCount: source.editorial.scriptSections.filter((s) =>
            s.text.trim(),
          ).length,
          narrationSegmentCount: source.narration.segments.length,
          audioArtifactCount: new Set(
            source.narration.segments.map((s) => s.audioArtifactRef),
          ).size,
          captionCueCount: plan.captionMappings.length,
          spokenDurationSeconds,
          nonSpeechDurationSeconds:
            plan.insertedSilences.reduce(
              (s, g) => s + g.frameCount / g.sampleRate,
              0,
            ) +
            (plan.editorialIntervals ?? []).reduce(
              (sum, span) => sum + span.durationSeconds,
              0,
            ),
          totalDurationSeconds: planned.totalDurationSeconds,
          toleranceSeconds: 0.001,
        },
        versionHistory: [],
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      const validation = validateProductionTimelineCoverage(timeline, source, {
        pacingPolicy: plan.schemaVersion === 5 ? { ...effective.policy, algorithmVersion: 5 } : effective.policy,
      });
      if (!validation.valid)
        return { status: "blocked", issues: validation.issues };
      if (input.signal?.aborted) return cancelled();
      if (plan.schemaVersion === 5) {
        const issues = await verifyRecoveryPacingPlan({ source: { projectId: input.projectId, projectPath, inputs: source }, plan, review: review!, signal: input.signal });
        if (issues.length) return { status: "blocked", issues };
      }
      const result = await dependencies.publication.publish({
        projectId: input.projectId,
        projectPath,
        timeline,
        exports: formatted.exports,
        verifyCurrent: async () => {
          const currentReview = review && await readReviews(input.projectId, input.signal);
          if (input.signal?.aborted || review && (currentReview?.status !== "read" || currentReview.documentBytesHash !== review.documentBytesHash)) return false;
          if (dependencies.boundarySources) {
            // This adapter includes a full current-input read plus native
            // registration checks. Repeating the inner read adds no authority.
            const latest = await dependencies.boundarySources.readCurrent({ projectId: input.projectId, signal: input.signal });
            return !input.signal?.aborted && latest.status === "ready" && latest.source.projectPath === projectPath
              && canonicalIdentity(latest.source.inputs) === canonicalIdentity(source);
          }
          const latest = await dependencies.inputReader.read(input);
          return !input.signal?.aborted && latest.status === "ready" && canonicalIdentity(latest.value) === canonicalIdentity(source);
        },
      });
      return result.status === "published"
        ? { status: "generated", timeline: result.timeline }
        : result;
    },
  };
}
