/** Keeps generated review choices local and renders only authoritative scene assignments. */
import { useEffect, useRef, useState, type ReactElement } from "react";
import type { ApproveStageRequestBody } from "../shared/shell-contracts.js";
import { isGeneratedAttachmentResponse, type GeneratedAttachmentResponseDto } from "../shared/generated-result-contracts.js";
import { isSceneVisualStateResponse } from "../shared/scene-image-contracts.js";
import type { ShellApiClient } from "./api-client.js";
import { generatedOperationMessage, type GeneratedStoryboardReview, type SceneImageResource } from "./scene-image-state.js";
import type { useWorkflowAction } from "./use-workflow-action.js";

type Props = {
  readonly apiClient: ShellApiClient;
  readonly projectId: string;
  readonly stageId: ApproveStageRequestBody["stage"];
  readonly stageData: unknown;
  readonly approvalId?: string;
  readonly disabled: boolean;
  readonly onWorkflowMutation: ReturnType<typeof useWorkflowAction>["run"];
  readonly onRefresh: () => Promise<unknown>;
};
type Feedback = {
  readonly scope: string;
  readonly resultId?: string;
  readonly message?: string;
  readonly attachment?: GeneratedAttachmentResponseDto;
};

/** Result reads follow the shell's refresh lifecycle. The mutation owner prevents late UI feedback crossing a result or project boundary. */
export function useGeneratedStoryboardReview({ apiClient, projectId, stageId, stageData, approvalId, disabled, onWorkflowMutation, onRefresh }: Props) {
  const scope = JSON.stringify([projectId, stageId]);
  const data = record(stageData) ? stageData : {};
  const resource = data.generatedReview as SceneImageResource<GeneratedStoryboardReview | undefined> | undefined;
  const identity = record(data.artifactSetVersion) ? data.artifactSetVersion : undefined;
  const candidateReview = resource?.state === "available" ? resource.value : undefined;
  const review = candidateReview?.result.projectId === projectId && identity?.version === candidateReview.result.artifactVersion.version &&
    identity?.hash === candidateReview.result.artifactVersion.hash ? candidateReview : undefined;
  const result = review?.result;
  const confirmation = review?.confirmation?.approval.approvalId === approvalId ? review?.confirmation : undefined;
  const [excluded, setExcluded] = useState<{ readonly resultId: string; readonly ids: readonly string[] }>();
  const [feedback, setFeedback] = useState<Feedback>();
  const [pendingScope, setPendingScope] = useState<string>();
  const operation = useRef<symbol | undefined>(undefined);
  const current = useRef({ scope, resultId: result?.resultId });
  current.current = { scope, resultId: result?.resultId };
  useEffect(() => () => { operation.current = undefined; }, [scope]);
  const busy = pendingScope === scope && operation.current !== undefined;
  const activeFeedback = feedback?.scope === scope &&
    (feedback.resultId === undefined || feedback.resultId === result?.resultId) ? feedback : undefined;
  const attachment = activeFeedback?.attachment?.resultId === result?.resultId ? activeFeedback?.attachment : undefined;
  const selected = confirmation?.candidateIds ??
    result?.candidates.filter(candidate => excluded?.resultId !== result.resultId || !excluded.ids.includes(candidate.candidateId))
      .map(candidate => candidate.candidateId) ?? [];
  const visualResource = record(data.sceneVisuals) && data.sceneVisuals.state === "available" ? data.sceneVisuals.value : undefined;
  const visuals = isSceneVisualStateResponse(visualResource, projectId) ? visualResource : undefined;

  async function run(action: () => Promise<Omit<Feedback, "scope" | "resultId">>, resultId?: string): Promise<void> {
    if (busy || disabled) return;
    const token = Symbol();
    operation.current = token;
    const ownsResult = () => operation.current === token && current.current.scope === scope &&
      (resultId === undefined || resultId === current.current.resultId);
    setPendingScope(scope);
    setFeedback(undefined);
    try {
      const next = await action();
      if (!ownsResult()) return;
      setFeedback({ scope, resultId, ...next });
      await onRefresh();
    } catch (error) {
      if (ownsResult()) setFeedback({ scope, resultId, message: generatedOperationMessage(error) });
    } finally {
      if (operation.current === token) {
        operation.current = undefined;
        setPendingScope(undefined);
      }
    }
  }

  const canApproveSelection = result !== undefined && result.candidates.length > 0 && apiClient.approveGeneratedStoryboard !== undefined;
  async function approveSelection(body: ApproveStageRequestBody): Promise<void> {
    if (body.stage !== "storyboard" || !result || !apiClient.approveGeneratedStoryboard || operation.current !== undefined || disabled) return;
    const generatedSelection = { resultId: result.resultId, candidateIds: selected, ...(approvalId === undefined ? {} : { approvalId }) };
    const action = await onWorkflowMutation({ kind: "approval", projectId, stage: body.stage,
      artifactVersion: body.artifactVersion, artifactHash: body.artifactHash, generatedSelection },
      () => apiClient.approveGeneratedStoryboard!(projectId, { ...body, generatedSelection }));
    if (action?.status !== "confirmed" || current.current.scope !== scope || current.current.resultId !== result.resultId) return;
    const attachment = action.result.generatedAttachment;
    setFeedback({ scope, resultId: result.resultId,
      attachment: isGeneratedAttachmentResponse(attachment, projectId, result.resultId) ? attachment : undefined });
  }

  return {
    result, confirmation, selected, visuals, busy, attachment, canApproveSelection, approveSelection,
    importMessage: activeFeedback?.resultId === undefined ? activeFeedback?.message : undefined,
    issue: resource?.state === "unavailable" ? resource.message : review?.confirmationIssue,
    reviewMessage: activeFeedback?.resultId === undefined ? undefined : activeFeedback.message,
    importResult: apiClient.importGeneratedResult === undefined ? undefined : () => run(async () => {
      const imported = await apiClient.importGeneratedResult!(projectId);
      return { message: imported.candidates.length === 0 ? "Editorial results imported. No generated images were included."
        : "Generated results imported. Review the proposed images in Storyboard → Scene images." };
    }),
    retry: !result || !apiClient.retryGeneratedImages ? undefined :
      () => run(async () => ({ attachment: await apiClient.retryGeneratedImages!(projectId, result.resultId) }), result.resultId),
    toggle(candidateId: string, include: boolean) {
      if (result === undefined || confirmation !== undefined || busy || disabled) return;
      const ids = excluded?.resultId === result.resultId ? excluded.ids : [];
      setExcluded({ resultId: result.resultId, ids: include ? ids.filter(id => id !== candidateId) : [...ids, candidateId] });
    },
    recordAttachment(outcome: GeneratedAttachmentResponseDto) {
      if (outcome.projectId === projectId && current.current.scope === scope && outcome.resultId === current.current.resultId) {
        setFeedback({ scope, resultId: outcome.resultId, attachment: outcome });
      }
    }
  };
}

type ReviewPanelProps = {
  readonly review: ReturnType<typeof useGeneratedStoryboardReview>;
  readonly approvalId?: string;
  readonly disabled: boolean;
  readonly onConfirm: () => void;
};

export function GeneratedStoryboardReviewPanel({ review, approvalId, disabled, onConfirm }: ReviewPanelProps): ReactElement | null {
  const [unavailable, setUnavailable] = useState<readonly string[]>([]);
  const { result, confirmation, visuals, busy, selected, attachment, retry, issue, reviewMessage } = review;
  if (!result || result.candidates.length === 0) return issue ? <p role="status">{issue}</p> : null;
  const sceneFor = ({ sceneId, requirementId }: { sceneId: string; requirementId: string }) =>
    visuals?.scenes.find(scene => scene.sceneId === sceneId && scene.requirementId === requirementId);
  const canRetry = confirmation !== undefined && visuals?.approvalCurrent === true && !visuals.reviewRequired &&
    result.candidates.some(candidate => selected.includes(candidate.candidateId) &&
      sceneFor(candidate)?.assignment === undefined);
  const failures = confirmation === undefined ? [] : attachment?.outcomes.filter(outcome => outcome.status === "failed")
    .filter(outcome => selected.includes(outcome.candidateId) && result.candidates.some(candidate => candidate.candidateId === outcome.candidateId &&
      candidate.sceneId === outcome.sceneId && candidate.requirementId === outcome.requirementId) &&
      sceneFor(outcome)?.assignment === undefined) ?? [];
  return <section className="vc-generated-scene-images" aria-label="Generated scene images" aria-busy={busy}>
    <h4>Generated scene images</h4>
    {approvalId === undefined ? null : <p>Storyboard approval is saved.</p>}
    {confirmation === undefined ? <p>{selected.length} selected. Uncheck an image to skip it before confirming.</p> : null}
    {issue === undefined ? null : <p role="status">{issue}</p>}
    {reviewMessage === undefined ? null : <p role="status">{reviewMessage}</p>}
    {busy ? <p role="status">Saving generated image review…</p> : null}
    {attachment && "issues" in attachment ? attachment.issues.map(item => <p role="status" key={item.code}>{item.message}</p>) : null}
    {visuals?.reviewRequired && confirmation !== undefined ? <p>Review visual assignments below to resume confirmed images.</p> : null}
    {confirmation === undefined && approvalId !== undefined && review.canApproveSelection
      ? <button type="button" disabled={disabled || busy} onClick={onConfirm}>Confirm selected images</button> : null}
    {failures.map(outcome => <div key={outcome.candidateId} className="vc-generated-scene-images__failure">
      <strong>{outcome.sceneId} needs recovery</strong>
      {outcome.issues.map(item => <p role="status" key={item.code}>{item.message}</p>)}
    </div>)}
    {canRetry && retry !== undefined ? <button type="button" disabled={disabled || busy} onClick={() => void retry()}>Retry confirmed images</button> : null}
    <div className="vc-generated-scene-images__grid">{result.candidates.map(candidate => {
      const outcome = attachment?.outcomes.find(item => item.candidateId === candidate.candidateId &&
        item.sceneId === candidate.sceneId && item.requirementId === candidate.requirementId);
      const scene = sceneFor(candidate);
      const include = selected.includes(candidate.candidateId);
      const provenance = candidate.provenance;
      return <article className="vc-generated-scene-images__candidate" key={candidate.candidateId}>
        <h5>{candidate.sceneId}</h5>
        {provenance.kind === "archival" ? <>
          <p>Archival image · <a href={provenance.sourceUrl} target="_blank" rel="noreferrer">{provenance.credit}</a></p>
          <p>Rights status · {provenance.rightsStatus}</p>
          {provenance.rightsNotes ? <p>{provenance.rightsNotes}</p> : null}
        </> : <p>AI-generated image</p>}
        <figure>
          <div className="vc-scene-image-media__frame">
            <img src={candidate.previewUrl} alt={`Generated preview for ${candidate.sceneId}`} loading="lazy"
              width={candidate.width} height={candidate.height} style={{ objectFit: candidate.fit }}
              onError={() => setUnavailable(ids => ids.includes(candidate.candidateId) ? ids : [...ids, candidate.candidateId])} />
          </div>
          <figcaption>{candidate.fit === "cover" ? "Fill" : "Fit"}</figcaption>
        </figure>
        {unavailable.includes(candidate.candidateId) ? <p>Preview unavailable. Reimport the generated result to restore its image.</p> : null}
        <label><input type="checkbox" value={candidate.candidateId} checked={include}
          disabled={disabled || busy || confirmation !== undefined} onChange={event => review.toggle(candidate.candidateId, event.currentTarget.checked)} />
          Include image for {candidate.sceneId}</label>
        <p>{scene?.readiness === "ready" && scene.assignment !== undefined ? "Current image assignment" : !include ? "Skipped"
          : outcome?.status === "failed" ? "Image needs recovery"
            : confirmation === undefined ? "Pending review" : "Confirmed, awaiting attachment"}</p>
      </article>;
    })}</div>
  </section>;
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
