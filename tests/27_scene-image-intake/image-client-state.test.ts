import { describe, expect, it, vi } from "vitest";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import * as contracts from "../../src/shared/scene-image-contracts.js";
import * as state from "../../src/frontend/scene-image-state.js";

const hash = `sha256:${"a".repeat(64)}`;
const storyboard = { artifactId: "storyboard-1", artifactVersion: 1, artifactHash: hash, approvalId: "approval-1", approvedAt: "2026-10-17T12:00:00Z" };
const expected = { storyboard, registryHash: hash, materializationHash: hash, previousFulfillmentHash: hash };
const metadata = { sceneId: "scene-1", requirementId: "visual-1", expected, presentation: { fit: "cover" as const }, asset: { type: "uploaded-asset" as const, rightsStatus: "user-provided" as const } };
function visuals() {
  return { status: "ready", projectId: "project/1", approvalCurrent: true, reviewRequired: false,
    limits: { maxEncodedBytes: 20971520, maxPixels: 40000000, maxDimension: 16384, maxFrames: 1 }, issues: [],
    scenes: [{ ...structuredClone(metadata), kind: "supplied-image", brief: "An image", readiness: "ready", canAttach: true, canChangePresentation: true, issues: [],
      assignment: { assetId: "image/1", contentHash: hash, presentation: { fit: "contain" }, width: 240, height: 480,
        previewUrl: "/api/projects/project%2F1/visuals/images/image%2F1", rightsStatus: "user-provided", warnings: [{ code: "unapproved", assetId: "image/1", message: "Review rights", severity: "warning" }] } }] };
}
function review() { return { status: "review", historyAvailable: true, expected: { storyboard, registryHash: hash, materializationHash: hash }, entries: [{ sceneId: "scene-1", requirementId: "visual-1", canCarryForward: true, reason: "unchanged-verified", issues: [] }] }; }
function validVisuals() {
  const value = visuals();
  if (!contracts.isSceneVisualStateResponse(value, "project/1")) throw new Error("Invalid test visual state");
  return value;
}
const mutation = { status: "unchanged", materialization: { version: 1, hash }, refreshRequired: true };
const response = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status, headers: { "content-type": "application/json" } });

describe("scene image client contracts", () => {
  it("uploads the original binary with bounded metadata and browser-owned multipart headers", async () => {
    const fetch = vi.fn(async () => response(mutation));
    const client = createShellApiClient({ fetch, baseUrl: "http://local" });
    const bytes = new Blob([new Uint8Array([0, 255, 10, 123])], { type: "image/png" });
    const controller = new AbortController();
    expect(await client.attachSceneImage!("project/1", metadata, bytes, { signal: controller.signal })).toEqual(mutation);
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("http://local/api/projects/project%2F1/visuals/images");
    expect(init.signal).toBe(controller.signal);
    expect(init.headers).toBeUndefined();
    const body = init.body as FormData;
    expect([...body.keys()]).toEqual(["metadata", "image"]);
    expect(JSON.parse(body.get("metadata") as string)).toEqual(metadata);
    expect(new Uint8Array(await (body.get("image") as Blob).arrayBuffer())).toEqual(new Uint8Array(await bytes.arrayBuffer()));
  });
  it("reads validated project state and review, and sends guarded framing/reconciliation bodies", async () => {
    const payloads = [visuals(), review(), mutation, mutation];
    const fetch = vi.fn(async () => response(payloads.shift()));
    const client = createShellApiClient({ fetch });
    expect(await client.readSceneVisuals!("project/1")).toEqual(visuals());
    expect(await client.reviewSceneImages!("project/1")).toEqual(review());
    const { asset: _, ...presentation } = metadata;
    await client.changeSceneImagePresentation!("project/1", presentation);
    const reconcile = { expected: review().expected, mode: "carry-forward" as const, reviewed: [{ sceneId: "scene-1", requirementId: "visual-1" }] };
    await client.reconcileSceneImages!("project/1", reconcile);
    expect(fetch.mock.calls.map(call => (call as unknown as [string])[0])).toEqual([
      "/api/projects/project%2F1/visuals", "/api/projects/project%2F1/visuals/reconciliation",
      "/api/projects/project%2F1/visuals/presentation", "/api/projects/project%2F1/visuals/reconciliation"]);
    expect(JSON.parse((fetch.mock.calls[2] as unknown as [string, RequestInit])[1].body as string)).toEqual(presentation);
    expect(JSON.parse((fetch.mock.calls[3] as unknown as [string, RequestInit])[1].body as string)).toEqual(reconcile);
  });
  it("rejects malformed requests without fetching", async () => {
    const fetch = vi.fn(async () => response(mutation));
    const client = createShellApiClient({ fetch });
    await expect(client.attachSceneImage!("project/1", { ...metadata, candidate: { path: "/private" } } as never, new Blob())).rejects.toThrow(/invalid/i);
    await expect(client.changeSceneImagePresentation!("project/1", { ...metadata, presentation: { fit: "stretch" } } as never)).rejects.toThrow(/invalid/i);
    await expect(client.reconcileSceneImages!("project/1", { mode: "reset" } as never)).rejects.toThrow(/invalid/i);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("preserves typed conflict recovery and rejects a malformed successful mutation", async () => {
    const conflict = { status: "blocked", issues: [{ code: "materialization-conflict", message: "Refresh, review and retry" }] };
    const client = createShellApiClient({ fetch: async () => response(conflict, 409) });
    await expect(client.attachSceneImage!("project/1", metadata, new Blob())).rejects.toMatchObject({ statusCode: 409, payload: conflict });
    const invalid = createShellApiClient({ fetch: async () => response({ status: "materialized", refreshRequired: false }) });
    await expect(invalid.attachSceneImage!("project/1", metadata, new Blob())).rejects.toThrow(/invalid/i);
  });
  it.each(["project", "fit", "guard", "warnings", "dimensions", "preview", "readiness", "duplicate", "limits"])("rejects invalid %s evidence", async field => {
    const value = visuals();
    if (field === "project") value.projectId = "another-project";
    if (field === "fit") value.scenes[0].assignment.presentation.fit = "stretch";
    if (field === "guard") value.scenes[0].expected.registryHash = "invented";
    if (field === "warnings") value.scenes[0].assignment.warnings = [{}] as never;
    if (field === "dimensions") value.scenes[0].assignment.width = -1;
    if (field === "preview") value.scenes[0].assignment.previewUrl = "https://foreign/image";
    if (field === "readiness") value.scenes[0].readiness = "maybe";
    if (field === "duplicate") value.scenes.push(value.scenes[0]);
    if (field === "limits") value.limits.maxEncodedBytes = 0;
    const client = createShellApiClient({ fetch: async () => response(value) });
    await expect(client.readSceneVisuals!("project/1")).rejects.toThrow(/invalid/i);
  });
  it("validates review eligibility and blocked state without manufacturing assignments", () => {
    expect(contracts.isSceneVisualStateResponse(visuals(), "project/1")).toBe(true);
    expect(contracts.isSceneImageReviewResponse(review())).toBe(true);
    expect(contracts.isSceneImageReviewResponse({ ...review(), entries: [{ ...review().entries[0], reason: "requirement-changed" }] })).toBe(false);
    expect(contracts.isSceneImageReviewResponse({ status: "blocked", issues: [{ code: "history-unavailable", message: "Restore history" }] })).toBe(true);
    const blocked = { ...visuals(), status: "blocked", approvalCurrent: false, scenes: [], issues: [{ code: "approval-required", message: "Approve storyboard" }] };
    expect(contracts.isSceneVisualStateResponse(blocked, "project/1")).toBe(true);
  });
});

describe("image resource and selection ownership", () => {
  it("preserves editorial data when image state is unavailable and preserves images when editorial reads fail", async () => {
    const editorial = { artifacts: ["storyboard"], approvals: [] };
    const client = createShellApiClient({ fetch: async url => url.endsWith("/visuals") ? response({ issues: [] }, 503) : response(editorial) });
    const data = await state.loadStoryboardImageResources(client, "project/1");
    expect(data).toMatchObject({ ...editorial, sceneVisuals: { state: "unavailable" } });
    const reverse = createShellApiClient({ fetch: async url => url.endsWith("/visuals") ? response(visuals()) : response({}, 503) });
    expect(await state.loadStoryboardImageResources(reverse, "project/1")).toMatchObject({ sceneVisuals: { state: "available", value: visuals() }, editorialResource: { state: "unavailable" } });
  });
  it("keeps persisted state during failed refreshes and ignores late project/scene reads and mutation completion", () => {
    const selected = state.sceneImageReducer(state.initialSceneImageState, { type: "select", projectId: "project/1", sceneId: "scene-1" });
    const loading = state.sceneImageReducer(selected, { type: "read-start", token: "read-1" });
    const loaded = state.sceneImageReducer(loading, { type: "read-success", token: "read-1", value: validVisuals() });
    const busy = state.sceneImageReducer(loaded, { type: "mutation-start", token: "upload-1" });
    const refreshing = state.sceneImageReducer(busy, { type: "read-start", token: "read-2" });
    const failed = state.sceneImageReducer(refreshing, { type: "read-failure", token: "read-2", message: "Unavailable" });
    expect(failed.value).toEqual(visuals());
    expect(failed.mutationToken).toBe("upload-1");
    const changed = state.sceneImageReducer(failed, { type: "select", projectId: "project/1", sceneId: "scene-2" });
    const newBusy = state.sceneImageReducer(changed, { type: "mutation-start", token: "upload-2" });
    expect(state.sceneImageReducer(newBusy, { type: "mutation-complete", token: "upload-1", message: "Attached" })).toBe(newBusy);
    expect(state.sceneImageReducer(newBusy, { type: "read-success", token: "read-1", value: validVisuals() })).toBe(newBusy);
    const another = state.sceneImageReducer(newBusy, { type: "select", projectId: "project/2", sceneId: "scene-1" });
    expect(another.value).toBeUndefined();
    expect(state.sceneImageReducer(another, { type: "read-success", token: "read-2", value: validVisuals() })).toBe(another);
    expect(state.sceneImageReducer(newBusy, { type: "mutation-complete", token: "upload-2", message: "Refresh, review and retry" })).toMatchObject({ mutationToken: undefined, message: "Refresh, review and retry" });
  });
});
