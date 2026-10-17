// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { SceneImageIntentPanel } from "../../src/frontend/scene-image-intent-panel.js";
import { initialShellAppState, shellAppReducer } from "../../src/frontend/app-state.js";

afterEach(cleanup);
it("keeps current review evidence when guidance selects the stage already being inspected", () => {
  const current = { ...initialShellAppState, selectedStage: "storyboard" as const, stageData: { artifacts: ["Current reviewed Storyboard"] } };
  expect(shellAppReducer(current, { type: "select-stage", stageId: "storyboard" })).toBe(current);
});
const hash = `sha256:${"a".repeat(64)}`;
const bundle = { version: 1, hash };
function data(kind = "generated-graphic", approvalCurrent = true, reviewRequired = false) {
  return { artifactSetVersion: bundle, approvals: ["research_brief", "script", "storyboard"].map(stage => ({ stage, status: approvalCurrent ? "approved" : "stale" })),
    sceneVisuals: { state: "available", value: { status: "ready", projectId: "p", approvalCurrent, reviewRequired,
      limits: { maxEncodedBytes: 20971520, maxPixels: 40000000, maxDimension: 16384, maxFrames: 1 }, issues: [],
      scenes: [1, 2].map(index => ({ sceneId: `scene-${index}`, requirementId: `visual-${index}`, kind, brief: `Existing visual ${index}`,
        readiness: "unresolved", canAttach: kind === "supplied-image" && approvalCurrent && !reviewRequired, canChangePresentation: false, issues: [],
        expected: { storyboard: { artifactId: "storyboard", artifactVersion: 1, artifactHash: hash, approvalId: "approval", approvedAt: "2026-10-17" }, registryHash: "absent", materializationHash: "absent", previousFulfillmentHash: "absent" } })) } } };
}
function setup(stageData = data(), fetch = vi.fn(async () => new Response(JSON.stringify({ status: "edited", approvalChanges: [{ stage: "storyboard" }] })))) {
  const apiClient = createShellApiClient({ fetch });
  const onRefresh = vi.fn(async () => undefined);
  const onNavigate = vi.fn();
  const props = { apiClient, projectId: "p", stageData, onRefresh, onNavigate, disabled: false };
  return { ...render(<SceneImageIntentPanel {...props} />), props, fetch, onRefresh, onNavigate };
}
it("reviews a brief, explicitly saves exact identities, explains all approval effects and refreshes without autoapproval", async () => {
  const h = setup();
  fireEvent.click(screen.getByRole("button", { name: "Change visual to image" }));
  expect(screen.getByText(/Research Brief and Script approvals become stale/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Image brief"), { target: { value: "A map of the new bus routes" } });
  expect((screen.getByRole("button", { name: "Save image intent" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Review image intent" }));
  fireEvent.click(screen.getByRole("button", { name: "Save image intent" }));
  await waitFor(() => expect(h.onRefresh).toHaveBeenCalledOnce());
  expect(h.fetch).toHaveBeenCalledOnce();
  const [url, init] = h.fetch.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toBe("/api/projects/p/artifacts/edit");
  expect(JSON.parse(init.body as string)).toEqual({ stageId: "storyboard", path: "scene-1", kind: "storyboard_scene_visual_requirement", expectedVersion: bundle,
    value: { requirementId: "visual-1", kind: "supplied-image", brief: "A map of the new bus routes" } });
  expect(screen.getByRole("status").textContent).toMatch(/saved/i);
});
it("cancels without mutation, rejects blank review and invalidates reviewed text when edited", () => {
  const h = setup();
  fireEvent.click(screen.getByRole("button", { name: "Change visual to image" }));
  fireEvent.change(screen.getByLabelText("Image brief"), { target: { value: " " } });
  expect((screen.getByRole("button", { name: "Review image intent" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.change(screen.getByLabelText("Image brief"), { target: { value: "Reviewed brief" } });
  fireEvent.click(screen.getByRole("button", { name: "Review image intent" }));
  fireEvent.change(screen.getByLabelText("Image brief"), { target: { value: "Changed brief" } });
  expect((screen.getByRole("button", { name: "Save image intent" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(h.fetch).not.toHaveBeenCalled();
  expect(screen.queryByLabelText("Image brief")).toBeNull();
});
it("preserves the draft and typed conflict guidance after a rejected save", async () => {
  const fetch = vi.fn(async () => new Response(JSON.stringify({ status: "invalid", issues: [{ code: "artifact-edit-conflict", message: "Refresh the storyboard and review the edit again; newer content was preserved." }] }), { status: 409 }));
  const h = setup(data(), fetch);
  fireEvent.click(screen.getByRole("button", { name: "Change visual to image" }));
  fireEvent.change(screen.getByLabelText("Image brief"), { target: { value: "My unsaved brief" } });
  fireEvent.click(screen.getByRole("button", { name: "Review image intent" }));
  fireEvent.click(screen.getByRole("button", { name: "Save image intent" }));
  await screen.findByText(/Refresh the storyboard and review the edit again/);
  expect((screen.getByLabelText("Image brief") as HTMLTextAreaElement).value).toBe("My unsaved brief");
  expect(h.onRefresh).not.toHaveBeenCalled();
});
it("gates the native picker on current approval and current visual review and provides review navigation", () => {
  const h = setup(data("supplied-image", false));
  expect((screen.getByLabelText("Choose a static image") as HTMLInputElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Review Research Brief" }));
  expect(h.onNavigate).toHaveBeenCalledWith("research_brief");
  h.rerender(<SceneImageIntentPanel {...h.props} stageData={data("supplied-image", true, true)} />);
  expect((screen.getByLabelText("Choose a static image") as HTMLInputElement).disabled).toBe(true);
  expect(screen.getByText(/Review visual assignments/)).toBeTruthy();
  h.rerender(<SceneImageIntentPanel {...h.props} stageData={data("supplied-image")} />);
  const picker = screen.getByLabelText("Choose a static image") as HTMLInputElement;
  expect(picker.disabled).toBe(false);
  expect(picker.accept).toBe("image/png,image/jpeg,image/webp");
  expect(h.fetch).not.toHaveBeenCalled();
});
it("ignores a save response after scene selection changes", async () => {
  let resolve!: (value: Response) => void;
  const pending = new Promise<Response>(r => { resolve = r; });
  const h = setup(data(), vi.fn(() => pending));
  fireEvent.click(screen.getByRole("button", { name: "Change visual to image" }));
  fireEvent.click(screen.getByRole("button", { name: "Review image intent" }));
  fireEvent.click(screen.getByRole("button", { name: "Save image intent" }));
  fireEvent.change(screen.getByLabelText("Scene for image intent"), { target: { value: "scene-2" } });
  resolve(new Response(JSON.stringify({ status: "edited", approvalChanges: [] })));
  await waitFor(() => expect((screen.getByLabelText("Scene for image intent") as HTMLSelectElement).value).toBe("scene-2"));
  expect(h.onRefresh).not.toHaveBeenCalled();
  expect(screen.queryByText(/Image intent saved/)).toBeNull();
});
it("keeps editorial work inspectable when visual reads are unavailable", () => {
  const h = setup({ ...data(), sceneVisuals: { state: "unavailable", message: "Image storage unavailable. Restore storage and refresh." } } as never);
  expect(screen.getByText(/Image storage unavailable/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Change visual to image" })).toBeNull();
  h.unmount();
});
