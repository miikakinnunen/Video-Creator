/** Guided editorial image intent; upload activation and presentation belong to scene media controls. */
import { useEffect, useRef, useState } from "react";
import type { ReactElement, ReactNode } from "react";
import type { GeneratedAttachmentResponseDto } from "../shared/generated-result-contracts.js";
import { isSceneVisualStateResponse } from "../shared/scene-image-contracts.js";
import type { SceneVisualStateResponseDto } from "../shared/scene-image-contracts.js";
import type { ShellStageId } from "../shared/index.js";
import { ShellApiError, type ShellApiClient } from "./api-client.js";
import { SceneImageMediaPanel } from "./scene-image-media-panel.js";
import { SceneImageReconciliationPanel } from "./scene-image-reconciliation-panel.js";

export interface SceneImageIntentPanelProps {
  readonly apiClient: ShellApiClient;
  readonly projectId: string;
  readonly stageData: unknown;
  readonly disabled: boolean;
  readonly initialSceneId?: string;
  readonly onRefresh: () => Promise<unknown>;
  readonly onNavigate: (stageId: ShellStageId) => void;
  readonly generatedReview?: ReactNode;
  readonly onGeneratedAttachment?: (attachment: GeneratedAttachmentResponseDto) => void;
}
type BundleIdentity = { readonly version: number; readonly hash: string };
type Draft = { readonly brief: string; readonly reviewedBrief?: string; readonly expected: BundleIdentity };

/** Local drafts survive save rejection, never become durable until an explicit guarded save. */
export function SceneImageIntentPanel({ apiClient, projectId, stageData, disabled, initialSceneId, onRefresh, onNavigate,
  generatedReview, onGeneratedAttachment }: SceneImageIntentPanelProps): ReactElement | null {
  const [selected, setSelected] = useState<string | undefined>(initialSceneId);
  const [draft, setDraft] = useState<Draft>();
  const [saving, setSaving] = useState(false);
  const [mediaBusy, setMediaBusy] = useState(false);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [message, setMessage] = useState<string>();
  const sequence = useRef(0);
  const lastVisuals = useRef<{ projectId: string; value: SceneVisualStateResponseDto } | undefined>(undefined);
  useEffect(() => () => { sequence.current++; }, [projectId]);
  const data = record(stageData) ? stageData : {};
  const resource = record(data.sceneVisuals) ? data.sceneVisuals : undefined;
  const incoming = resource?.state === "available" && isSceneVisualStateResponse(resource.value, projectId) ? resource.value : undefined;
  useEffect(() => { if (incoming) lastVisuals.current = { projectId, value: incoming }; }, [incoming, projectId]);
  const visuals = incoming ?? (lastVisuals.current?.projectId === projectId ? lastVisuals.current.value : undefined);
  if (resource === undefined) return null;
  if (visuals === undefined) {
    return <section className="vc-scene-image-intent" aria-label="Scene image intent"><h3>Scene images</h3>{generatedReview}
      <p className="vc-scene-image-intent__body">{typeof resource.message === "string" ? resource.message : "Scene images are unavailable. Refresh Storyboard to retry; editorial evidence remains available."}</p></section>;
  }
  const scene = visuals.scenes.find(item => item.sceneId === selected) ?? visuals.scenes[0];
  if (!scene) return <section className="vc-scene-image-intent" aria-label="Scene image intent"><h3>Scene images</h3>
    {generatedReview}
    <p className="vc-scene-image-intent__body">Review the Storyboard to establish scene visual intent.</p></section>;
  const currentScene = scene;
  const expected = bundleIdentity(data.artifactSetVersion);
  const blocked = disabled || saving || mediaBusy || reviewBusy || !incoming;
  const approvals = Array.isArray(data.approvals) ? data.approvals.filter(record) : [];
  const requiresApproval = !visuals.approvalCurrent || approvals.some(item => item.status === "stale");

  return <section id={`scene-image-${scene.sceneId}`} tabIndex={-1} className="vc-scene-image-intent" aria-label="Scene image intent">
    <h3>Scene images</h3>
    <div className="vc-scene-image-intent__body">
      {generatedReview}
      <p>These images are final-video visuals. Source evidence is managed separately on Sources.</p>
      {!incoming ? <p role="alert">{typeof resource.message === "string" ? resource.message : "Image state unavailable. Refresh before continuing."} Previous saved evidence is retained.</p> : null}
      <label>Scene for image intent<select value={scene.sceneId} onChange={event => {
        sequence.current++; setSelected(event.currentTarget.value); setDraft(undefined); setSaving(false);
        setMessage(saving ? "The previous scene save may still complete. Refresh before editing that scene again." : undefined);
      }}>{visuals.scenes.map(item => <option key={item.sceneId} value={item.sceneId}>{item.sceneId}</option>)}</select></label>
      <p><strong>Visual intent:</strong> {scene.kind.replaceAll("-", " ")}</p>
      <p>{scene.brief}</p>
      {visuals.issues.map(issue => <p key={`${issue.code}-${issue.message}`}>{issue.message} {issue.recovery}</p>)}
      {scene.issues.filter(issue => !visuals.issues.some(global => global.code === issue.code && global.message === issue.message)).map(issue => <p key={`${issue.code}-${issue.message}`}>{issue.message} {issue.recovery}</p>)}
      {message === undefined ? null : <p role="status">{message}</p>}
      {draft === undefined ? <button type="button" disabled={blocked || expected === undefined} onClick={() => {
        if (expected) { setDraft({ brief: scene.brief, expected }); setMessage(undefined); }
      }}>{scene.kind === "supplied-image" ? "Edit image brief" : "Change visual to image"}</button> : <div className="vc-scene-image-intent__draft">
        <h4>Review image intent before saving</h4>
        <label>Image brief<textarea value={draft.brief} disabled={blocked} onChange={event => setDraft({ ...draft, brief: event.currentTarget.value, reviewedBrief: undefined })} /></label>
        <p>Saving advances the shared artifact version. Existing Research Brief and Script approvals become stale even when their content is unchanged. The complete Storyboard must be reviewed and approved again.</p>
        <p>Scene identity, script linkage and timing stay the same. No image is attached by this save. Cancel before saving leaves the current intent unchanged.</p>
        {draft.reviewedBrief === undefined ? null : <p><strong>Reviewed image brief:</strong> {draft.reviewedBrief}</p>}
        <div className="vc-scene-image-intent__actions">
          <button type="button" disabled={blocked || draft.brief.trim().length === 0} onClick={() => setDraft({ ...draft, reviewedBrief: draft.brief.trim() })}>Review image intent</button>
          <button type="button" className="vc-scene-image-intent__save" disabled={blocked || draft.reviewedBrief === undefined || draft.brief.trim() !== draft.reviewedBrief} onClick={() => void saveIntent()}>Save image intent</button>
          <button type="button" disabled={saving} onClick={() => setDraft(undefined)}>Cancel</button>
        </div>
      </div>}
      {expected === undefined ? <p>Refresh Storyboard to load its current bundle identity before editing image intent.</p> : null}
      {requiresApproval ? <div className="vc-scene-image-intent__approval">
        <p>Review Research Brief, Script, and the complete Storyboard, then explicitly approve their current versions. Opening review does not approve them.</p>
        <div className="vc-scene-image-intent__actions">{(["research_brief", "script", "storyboard"] as const).map((stage, index) => <button type="button" key={stage} onClick={() => onNavigate(stage)}>Review {(["Research Brief", "Script", "Storyboard"] as const)[index]}</button>)}</div>
      </div> : null}
      <SceneImageReconciliationPanel key={projectId} apiClient={apiClient} projectId={projectId} visuals={visuals}
        disabled={disabled || saving || mediaBusy || draft !== undefined || !incoming} onRefresh={onRefresh} onBusyChange={setReviewBusy}
        onGeneratedAttachment={onGeneratedAttachment} />
      {scene.kind !== "supplied-image" ? <p>Save image intent and complete editorial review before choosing an image for this scene.</p> : null}
      <SceneImageMediaPanel key={`${projectId}/${scene.sceneId}`} apiClient={apiClient} projectId={projectId} scene={scene} visuals={visuals}
        disabled={disabled || saving || reviewBusy || draft !== undefined || !incoming} onRefresh={onRefresh} onBusyChange={setMediaBusy} />
    </div>
    <p className="vc-scene-image-intent__footer">Visual changes can stale narration, timing and existing package requests. Preserve prior outputs; review current readiness, then create a fresh request → external authoring → import → review and approval → render. This action does not launch authoring.</p>
  </section>;

  async function saveIntent(): Promise<void> {
    if (draft?.reviewedBrief === undefined || draft.brief.trim() !== draft.reviewedBrief || disabled || saving) return;
    const owner = ++sequence.current;
    setSaving(true); setMessage(undefined);
    let saved = false;
    try {
      const response = await apiClient.editArtifact(projectId, { stageId: "storyboard", kind: "storyboard_scene_visual_requirement", path: currentScene.sceneId,
        expectedVersion: draft.expected, value: { kind: "supplied-image", requirementId: currentScene.requirementId, brief: draft.reviewedBrief } });
      if (owner !== sequence.current) return;
      if (!record(response) || response.status !== "edited") throw new Error(issueMessage(response));
      saved = true; setDraft(undefined);
      const changes = Array.isArray(response.approvalChanges) ? response.approvalChanges.filter(record).map(item => item.stage).filter(stage => typeof stage === "string") : [];
      setMessage(`Image intent saved. Content changed: ${changes.length === 0 ? "unchanged" : changes.join(", ")}. Review current editorial approvals before selecting an image. No image was attached.`);
      await onRefresh();
    } catch (error) {
      if (owner !== sequence.current) return;
      setMessage(saved ? "Image intent was saved, but current state could not be refreshed. Refresh Storyboard and review approvals before continuing." :
        error instanceof ShellApiError ? issueMessage(error.payload) : error instanceof Error ? error.message : "Save failed. Refresh and review the scene before retrying.");
    } finally {
      if (owner === sequence.current) setSaving(false);
    }
  }
}
function record(value: unknown): value is Record<string, unknown> { return value !== null && typeof value === "object" && !Array.isArray(value); }
function bundleIdentity(value: unknown): BundleIdentity | undefined {
  return record(value) && Number.isSafeInteger(value.version) && (value.version as number) > 0 && typeof value.hash === "string" && /^sha256:[a-f0-9]{64}$/.test(value.hash) ?
    { version: value.version as number, hash: value.hash } : undefined;
}
function issueMessage(value: unknown): string {
  const messages = record(value) && Array.isArray(value.issues) ? value.issues.filter(record).map(issue => issue.message).filter((message): message is string => typeof message === "string") : [];
  return messages.join(" ") || "Image intent could not be saved. Refresh Storyboard, review the scene and retry; no image was attached.";
}
