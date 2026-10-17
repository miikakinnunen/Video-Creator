/** Guided editorial image intent; upload activation and presentation belong to scene media controls. */
import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";
import { isSceneVisualStateResponse } from "../shared/scene-image-contracts.js";
import type { ShellStageId } from "../shared/index.js";
import { ShellApiError, type ShellApiClient } from "./api-client.js";

export interface SceneImageIntentPanelProps {
  readonly apiClient: ShellApiClient;
  readonly projectId: string;
  readonly stageData: unknown;
  readonly disabled: boolean;
  readonly onRefresh: () => Promise<unknown>;
  readonly onNavigate: (stageId: ShellStageId) => void;
}
type BundleIdentity = { readonly version: number; readonly hash: string };
type Draft = { readonly brief: string; readonly reviewedBrief?: string; readonly expected: BundleIdentity };

/** Local drafts survive save rejection, never become durable until an explicit guarded save. */
export function SceneImageIntentPanel({ apiClient, projectId, stageData, disabled, onRefresh, onNavigate }: SceneImageIntentPanelProps): ReactElement | null {
  const [selected, setSelected] = useState<string>();
  const [draft, setDraft] = useState<Draft>();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string>();
  const sequence = useRef(0);
  useEffect(() => () => { sequence.current++; }, [projectId]);
  const data = record(stageData) ? stageData : {};
  const resource = record(data.sceneVisuals) ? data.sceneVisuals : undefined;
  if (resource === undefined) return null;
  if (resource.state !== "available" || !isSceneVisualStateResponse(resource.value, projectId)) {
    return <section className="vc-scene-image-intent" aria-label="Scene image intent"><h3>Scene images</h3>
      <p>{typeof resource.message === "string" ? resource.message : "Scene images are unavailable. Refresh Storyboard to retry; editorial evidence remains available."}</p></section>;
  }
  const visuals = resource.value;
  const scene = visuals.scenes.find(item => item.sceneId === selected) ?? visuals.scenes[0];
  if (!scene) return <section className="vc-scene-image-intent" aria-label="Scene image intent"><h3>Scene images</h3><p>Review the Storyboard to establish scene visual intent.</p></section>;
  const currentScene = scene;
  const expected = bundleIdentity(data.artifactSetVersion);
  const blocked = disabled || saving;
  const approvals = Array.isArray(data.approvals) ? data.approvals.filter(record) : [];
  const requiresApproval = !visuals.approvalCurrent || approvals.some(item => item.status === "stale");

  return <section className="vc-scene-image-intent" aria-label="Scene image intent">
    <h3>Scene images</h3>
    <p>These images are final-video visuals. Source evidence is managed separately on Sources.</p>
    <label>Scene for image intent<select value={scene.sceneId} onChange={event => {
      sequence.current++; setSelected(event.currentTarget.value); setDraft(undefined); setSaving(false);
      setMessage(saving ? "The previous scene save may still complete. Refresh before editing that scene again." : undefined);
    }}>{visuals.scenes.map(item => <option key={item.sceneId} value={item.sceneId}>{item.sceneId}</option>)}</select></label>
    <p><strong>Visual intent:</strong> {scene.kind.replaceAll("-", " ")}</p>
    <p>{scene.brief}</p>
    {scene.issues.map(issue => <p key={`${issue.code}-${issue.message}`}>{issue.message}</p>)}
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
    {requiresApproval ? <div>
      <p>Review Research Brief, Script, and the complete Storyboard, then explicitly approve their current versions. Opening review does not approve them.</p>
      <div className="vc-scene-image-intent__actions">{(["research_brief", "script", "storyboard"] as const).map((stage, index) => <button type="button" key={stage} onClick={() => onNavigate(stage)}>Review {(["Research Brief", "Script", "Storyboard"] as const)[index]}</button>)}</div>
    </div> : null}
    {visuals.reviewRequired ? <p>Review visual assignments before attaching an image. Reapproval does not silently carry previous assignments forward.</p> : null}
    {scene.kind !== "supplied-image" ? <p>Save image intent and complete editorial review before choosing an image for this scene.</p> : <div>
      <label>Choose a static image<input key={scene.sceneId} type="file" accept="image/png,image/jpeg,image/webp" disabled={blocked || !scene.canAttach || !visuals.approvalCurrent || visuals.reviewRequired} aria-describedby="scene-image-picker-guidance" /></label>
      <p id="scene-image-picker-guidance">Static PNG, JPEG or WebP only. Choosing a file is local and does not attach it. Saved image intent remains if you cancel selection or attachment fails.</p>
    </div>}
    <p>Visual changes can stale narration, timing and existing package requests. Preserve prior outputs; review current readiness, then create a fresh request → external authoring → import → review and approval → render. This action does not launch authoring.</p>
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
