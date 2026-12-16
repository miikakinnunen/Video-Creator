import { readSourceAudioIdentity, withSourceAudioReadPolicy } from "../filesystem/source-audio-read.js";
/** Reads approved display and original measured support independently of caption,
 * numeric-choice and timeline readiness, so unresolved audio remains reviewable. */
import type { WorkspaceService } from "../workspace/workspace-service.js";
import type { ResearchScriptStoryboardArtifactSet } from "../artifacts/index.js";
import { hashApprovalStageArtifact, type ResearchScriptStoryboardArtifactService } from "../artifacts/research-script-storyboard-artifact-service.js";
import type { ApprovalWorkflowService } from "../approvals/approval-workflow-service.js";
import { readContainedProjectFile } from "../filesystem/contained-project-files.js";
import { readCommittedNarrationDocument, narrationActivationStamp } from "./narration-activation.js";
import { validateNarrationState } from "./narration-state.js";
import { validateReusableRawSpeechTiming } from "./speech-timing.js";
import { validateNumericAudioSpeechPlan } from "./numeric-speech-current.js";
import { reconcileScriptSpeechTimingV3 } from "./script-word-reconciliation-v3.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech } from "../shared/numeric-speech.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { prepareTimelineAcousticReferenceInputs } from "../timeline/timeline-acoustic-reference-groups.js";
import { prepareOriginalSpeechEvidence } from "../timeline/original-speech-evidence.js";
import { createNumericSpeechService, numericSpeechDocumentPath, type NumericSpeechSource, type NumericSpeechSourceReader } from "./numeric-speech-service.js";
import { createNumericPronunciationPreviewAdapter, numericPronunciationPreviewLimits, type NumericPreviewRegisteredAudioReader } from "./numeric-pronunciation-preview.js";
async function audioIdentities(projectPath: string, artifactRef: string, signal?: AbortSignal) {
  const read = () => readSourceAudioIdentity(projectPath, artifactRef, numericPronunciationPreviewLimits.maximumSourceBytes);
  return signal ? withSourceAudioReadPolicy({ maximumBytes: numericPronunciationPreviewLimits.maximumSourceBytes, signal }, read) : read();
}

const scriptSegmentId = (kind: string) => `script-${kind.replaceAll("_", "-")}`;

function scriptSections(artifactSet: ResearchScriptStoryboardArtifactSet): NumericSpeechSource["segments"][number][] {
  return artifactSet.script.sections.map(section => ({
    segmentId: scriptSegmentId(section.kind),
    text: section.text.length ? section.text : section.absenceReason ?? "",
  }));
}

export function createNumericSpeechRuntime(dependencies: {
  readonly workspace: Pick<WorkspaceService, "loadProject">;
  readonly artifacts: Pick<ResearchScriptStoryboardArtifactService, "loadActiveArtifactSet" | "readApprovalMetadata">;
  readonly approvals: Pick<ApprovalWorkflowService, "readApproval">;
  readonly preparationApprovals?: Pick<ApprovalWorkflowService, "readApproval">;
  readonly now: () => string; readonly createId: () => string;
}) {
  const readPreparation: NonNullable<NumericSpeechSourceReader["readPreparation"]> = async input => {
    const project = await dependencies.workspace.loadProject(input);
    if (project.status !== "loaded") return undefined;
    const active = await dependencies.artifacts.loadActiveArtifactSet(input);
    if (active.status === "not-found") return undefined;
    if (active.status !== "loaded") throw new Error("Active readable Script required.");
    const { artifactSet } = active;
    const { version } = artifactSet;
    if (!version?.active) throw new Error("Active readable Script required.");
    const artifactId = artifactSet.script.metadata.artifactId;
    const artifactVersion = version.version;
    const artifactHash = hashApprovalStageArtifact(artifactSet, "script");
    const approval = await (dependencies.preparationApprovals ?? dependencies.approvals).readApproval({ ...input, stage: "script" });
    const record = approval.status === "current" ? approval.approval : undefined;
    if (record && (record.artifactId !== artifactId || record.artifactVersion !== artifactVersion || record.artifactHash !== artifactHash))
      throw new Error("Active Script changed during the preparation read.");
    const scriptApproval = record ? { stage: "script" as const, artifactId, artifactVersion, artifactHash,
      approvalId: record.approvalId, approvedAt: record.approvedAt } : undefined;
    const editorialScenes = artifactSet.storyboard.scenes.map(({ sceneId, scriptSectionIds, narration }) =>
      ({ sceneId, segmentIds: scriptSectionIds.map(scriptSegmentId), narration }));
    return { ...input, projectPath: project.snapshot.projectPath, artifactId, artifactVersion, artifactHash,
      artifactSetHash: version.hash, ...(scriptApproval ? { scriptApproval } : {}), segments: scriptSections(artifactSet), editorialScenes };
  };
  const sourceReader: NumericSpeechSourceReader = { readPreparation, async readCurrent(input) {
    const project = await dependencies.workspace.loadProject(input);
    if (project.status !== "loaded") return undefined;
    const projectPath = project.snapshot.projectPath;
    const stamp = await narrationActivationStamp({ ...input, projectPath });
    if (stamp.status !== "ready") throw new Error("Narration activation requires recovery.");
    const [script, metadataResult, approval] = await Promise.all([
      dependencies.artifacts.loadActiveArtifactSet(input), dependencies.artifacts.readApprovalMetadata({ ...input, stage: "script" }),
      dependencies.approvals.readApproval({ ...input, stage: "script" })]);
    if (script.status !== "loaded" || metadataResult.status !== "available" || approval.status !== "current") throw new Error("Current approved script required.");
    const metadata = metadataResult.metadata;
    if (approval.approval.artifactHash !== metadata.artifactHash || approval.approval.artifactVersion !== metadata.artifactVersion)
      throw new Error("Script approval changed.");
    const scriptApproval = { stage: "script" as const, artifactId: metadata.artifactId, artifactVersion: metadata.artifactVersion,
      artifactHash: metadata.artifactHash, approvalId: approval.approval.approvalId, approvedAt: approval.approval.approvedAt };
    const segments = scriptSections(script.artifactSet);
    const bytes = await readCommittedNarrationDocument({ ...input, projectPath });
    const state = bytes ? validateNarrationState(JSON.parse(bytes.toString())) : undefined;
    const rawBytes = await readContainedProjectFile(projectPath, "artifacts/narration/speech-alignment-raw.json");
    const raw = rawBytes ? validateReusableRawSpeechTiming(JSON.parse(rawBytes.toString())) : undefined;
    if (state?.valid && raw?.valid && raw.timing.projectId === input.projectId
      && canonicalIdentity(state.state.scriptApproval) === canonicalIdentity(scriptApproval)) {
      for (const [index, display] of segments.entries()) {
        if (!parseNumericSpeech(display.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: display.segmentId }).expressions.length) continue;
        const segment = state.state.segments.find(s => s.segmentId === display.segmentId && s.text === display.text);
        const timing = raw.timing.segments.find(s => s.segmentId === display.segmentId);
        if (!segment || segment.media?.kind !== "verified-audio" || !timing || timing.audioArtifactRef !== segment.media.artifactRef) continue;
        const registered = project.snapshot.manifest.artifacts[`narration-audio-${display.segmentId}`];
        if (!registered || registered.type !== "narration-audio" || registered.stageId !== "narration_subtitles"
          || registered.path !== segment.media.artifactRef) continue;
        const current = await audioIdentities(projectPath, segment.media.artifactRef).catch(() => undefined);
        if (!current || current.inputAudioHash !== timing.inputAudioHash || registered.hash !== current.registrationHash || timing.durationSeconds !== segment.media.durationSeconds) continue;
        // This is the original-support engine, without saved choices or numeric
        // reference resolution. Its groups match later correction/reference replay.
        const support = reconcileScriptSpeechTimingV3({ timing: { ...raw.timing, segments: [timing] }, approvedSegments: [display] },
          { numericPolicy: NUMERIC_SPEECH_POLICY, windowed: true });
        if (support.status !== "resolved" || !support.effectiveSegments) continue;
        const source = { segmentId: display.segmentId, text: display.text, inputAudioHash: timing.inputAudioHash,
          durationSeconds: timing.durationSeconds,
          ...(segment.speechPlan && validateNumericAudioSpeechPlan(segment.speechPlan, state.state, segment, timing.inputAudioHash) ? { speechPlan: segment.speechPlan } : {}) };
        const original = prepareOriginalSpeechEvidence({ projectId: input.projectId, timing: support.timing, segments: [source] });
        if (original.status !== "ready") continue;
        const prepared = prepareTimelineAcousticReferenceInputs({ narration: { segments: [source] }, speechTiming: {
          originalEvidence: original.evidence, segments: [timing], reconciliation: support.timing.reconciliation, effectiveCaptionSegments: support.effectiveSegments } });
        if (!prepared.issues.length && prepared.sources.length === 1) segments[index] = { ...display, audio: prepared.sources[0] };
      }
    }
    const after = await narrationActivationStamp({ ...input, projectPath });
    if (after.status !== "ready" || after.identity !== stamp.identity) throw new Error("Narration changed during source read.");
    return { ...input, projectPath, scriptApproval, segments };
  } };
  const registeredAudioReader: NumericPreviewRegisteredAudioReader = { async readCurrent(input) {
    input.signal?.throwIfAborted();
    const project = await dependencies.workspace.loadProject(input);
    if (project.status !== "loaded") return undefined;
    const bytes = await readCommittedNarrationDocument({ projectId: input.projectId, projectPath: project.snapshot.projectPath });
    const state = bytes && validateNarrationState(JSON.parse(bytes.toString()));
    if (!state || !state.valid) return undefined;
    const segment = state.state.segments.find(s => s.segmentId === input.segmentId);
    if (segment?.media?.kind !== "verified-audio") return undefined;
    const registered = project.snapshot.manifest.artifacts[`narration-audio-${input.segmentId}`];
    if (!registered || registered.type !== "narration-audio" || registered.stageId !== "narration_subtitles" || registered.path !== segment.media.artifactRef) return undefined;
    const identities = await audioIdentities(project.snapshot.projectPath, segment.media.artifactRef, input.signal);
    input.signal?.throwIfAborted();
    if (registered.hash !== identities.registrationHash) return undefined;
    return { audioArtifactRef: segment.media.artifactRef, inputAudioHash: identities.inputAudioHash };
  } };
  const previewAvailability = createNumericPronunciationPreviewAdapter({ sourceReader, registeredAudioReader });
  const service = createNumericSpeechService({ sourceReader, previewAvailability, now: dependencies.now, createId: dependencies.createId });
  return { ...service, async readCurrent(input: { readonly projectId: string }) {
    // With no decision document there is no extra authority. Consumers already
    // validate their script/audio; avoid reconstructing all measured support on
    // every nonnumeric readiness read. Bracket absence just like a source read.
    const project = await dependencies.workspace.loadProject(input);
    if (project.status === "loaded") {
      const location = { ...input, projectPath: project.snapshot.projectPath };
      const before = await narrationActivationStamp(location);
      if (before.status === "ready" && !await readContainedProjectFile(location.projectPath, numericSpeechDocumentPath)) {
        const after = await narrationActivationStamp(location);
        if (after.status === "ready" && after.identity === before.identity
          && !await readContainedProjectFile(location.projectPath, numericSpeechDocumentPath))
          return { status: "ready" as const, snapshot: { policy: NUMERIC_SPEECH_POLICY, documentRevision: 0, newSynthesisChoices: {}, authorities: {} } };
      }
    }
    return service.readCurrent(input);
  } };

}
