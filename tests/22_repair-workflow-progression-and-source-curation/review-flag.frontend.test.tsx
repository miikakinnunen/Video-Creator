// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";

it("failed resolution keeps the unresolved concern visible and preserves notes for retry", async () => {
  const project = { projectId: "flags", folderName: "flags", title: "Flags", source: { kind: "topic" as const, value: "Flags" }, updatedAt: "2026-10-11T10:00:00Z", lastValidStage: "script" as const, stages: [] };
  const client = {
    discoverProjects: async () => asProjectDiscovery(({ projects: [project], invalidProjects: [] })),
    openProject: async () => ({ project, selectedStage: "script", readiness: [], providers: { selections: {}, providers: [] } }),
    readActiveArtifacts: async () => ({ artifacts: [{ stageId: "script", readiness: "blocked", editableFields: [], validationIssues: [], reviewFlags: [{ flagId: "retry", kind: "tone_concern", artifactKind: "script", path: "text", message: "Still needs review", blocking: true, resolution: { status: "unresolved" } }] }], approvals: [], handoffs: [] }),
    resolveReviewFlag: async () => { throw new Error("Resolution unavailable; retry."); }
  } as unknown as ShellApiClient;
  render(<App apiClient={client} />);
  fireEvent.click(await findProjectResumeButton("Flags"));
  const flag = within(await screen.findByRole("region", { name: "Review flag retry" }));
  fireEvent.change(flag.getByRole("textbox", { name: "Resolution notes" }), { target: { value: "Checked" } });
  fireEvent.click(flag.getByRole("button", { name: "Resolve review flag" }));
  await screen.findByText("Resolution unavailable; retry.");
  expect(flag.getByText("Still needs review")).toBeTruthy();
  expect((flag.getByRole("textbox", { name: "Resolution notes" }) as HTMLTextAreaElement).value).toBe("Checked");
  expect((flag.getByRole("button", { name: "Resolve review flag" }) as HTMLButtonElement).disabled).toBe(false);
});

it.each(["research_brief", "script", "storyboard"] as const)("resolving one flag on %s preserves the other blocker and disables controls during resolution", async (stageId) => {
  const project = { projectId: "flags", folderName: "flags", title: "Flags", source: { kind: "topic" as const, value: "Flags" }, updatedAt: "2026-10-11T10:00:00Z", lastValidStage: stageId, stages: [] };
  let resolved = false;
  let finish!: () => void;
  const client = {
    discoverProjects: async () => asProjectDiscovery(({ projects: [project], invalidProjects: [] })),
    openProject: async () => ({ project, selectedStage: stageId, readiness: [], providers: { selections: {}, providers: [] } }),
    readActiveArtifacts: async () => ({ artifacts: [{ stageId, readiness: "blocked", artifactVersion: resolved ? 2 : 1, editableFields: [], validationIssues: [], reviewFlags: [1, 2].map((id) => ({ flagId: `flag-${id}`, kind: "tone_concern", artifactKind: stageId, path: "text", message: `Concern ${id}`, blocking: true, resolution: { status: resolved && id === 1 ? "resolved" : "unresolved" } })) }], approvals: [{ stage: stageId, canApprove: false, canRequestRegeneration: true }], handoffs: [] }),
    resolveReviewFlag: async () => { await new Promise<void>((resolve) => { finish = resolve; }); resolved = true; return { status: "resolved" }; }
  } as unknown as ShellApiClient;
  render(<App apiClient={client} />);
  fireEvent.click(await findProjectResumeButton("Flags"));
  const firstFlag = within(await screen.findByRole("region", { name: "Review flag flag-1" }));
  const secondFlag = within(screen.getByRole("region", { name: "Review flag flag-2" }));
  fireEvent.change(firstFlag.getByRole("textbox", { name: /^Resolution notes\b/ }), { target: { value: "Checked" } });
  fireEvent.click(firstFlag.getByRole("button", { name: "Resolve review flag" }));
  expect(screen.getAllByRole("button", { name: "Resolve review flag" }).every((button) => (button as HTMLButtonElement).disabled)).toBe(true);
  finish();
  await waitFor(() => expect(firstFlag.queryByRole("textbox", { name: /^Resolution notes\b/ })).toBeNull());
  expect(secondFlag.getByText("Concern 2")).toBeTruthy();
  expect(secondFlag.getByRole("textbox", { name: /^Resolution notes\b/ })).toBeTruthy();
  expect((screen.getByRole("button", { name: /^Approve / }) as HTMLButtonElement).disabled).toBe(true);
});

it("shows flag identity and grounding guidance, requires notes, and retains resolved audit history after refresh", async () => {
  const project = { projectId: "flags", folderName: "flags", title: "Flags", source: { kind: "topic" as const, value: "Flags" }, updatedAt: "2026-10-11T10:00:00Z", lastValidStage: "research_brief" as const, stages: [] };
  const dashboard = { project, selectedStage: "research_brief" as const, readiness: [], providers: { selections: {}, providers: [] } };
  let resolved = false;
  const readActiveArtifacts = vi.fn(async () => ({ artifacts: [{ stageId: "research_brief", readiness: resolved ? "ready" : "blocked", artifactVersion: resolved ? 2 : 1, artifactHash: resolved ? "hash-2" : "hash-1", editableFields: [], validationIssues: [], reviewFlags: [{ flagId: "grounding", kind: "ungrounded_claim", artifactKind: "source_claims_map", path: "claim-1", message: "Evidence needs review", blocking: true, resolution: resolved ? { status: "resolved", notes: "Sources checked", resolvedAt: "2026-10-11T11:00:00Z" } : { status: "unresolved" } }] }], approvals: [{ stage: "research_brief", canApprove: resolved, canRequestRegeneration: true }], handoffs: [] }));
  const resolveReviewFlag = vi.fn(async () => { resolved = true; return { status: "resolved" }; });
  const approveStage = vi.fn(async () => ({ status: "approved" }));
  const client = { discoverProjects: async () => asProjectDiscovery(({ projects: [project], invalidProjects: [] })), openProject: async () => dashboard, readActiveArtifacts, resolveReviewFlag, approveStage } as unknown as ShellApiClient;
  render(<App apiClient={client} />);
  fireEvent.click(await findProjectResumeButton("Flags"));
  expect(await screen.findByText("Evidence needs review")).toBeTruthy();
  expect(screen.getByText(/grounding.*ungrounded_claim/)).toBeTruthy();
  expect(screen.getByText(/Update sources, reapprove sources, and regenerate/)).toBeTruthy();
  expect((screen.getByRole("button", { name: "Resolve review flag" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.change(screen.getByLabelText("Resolution notes for grounding"), { target: { value: "   " } });
  expect((screen.getByRole("button", { name: "Resolve review flag" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.change(screen.getByLabelText("Resolution notes for grounding"), { target: { value: "Sources checked" } });
  fireEvent.click(screen.getByRole("button", { name: "Resolve review flag" }));
  await waitFor(() => expect(resolveReviewFlag).toHaveBeenCalledWith("flags", "grounding", { notes: "Sources checked" }));
  expect(await screen.findByText("Sources checked")).toBeTruthy();
  expect(screen.getByText(/2026-10-11T11:00:00Z/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Resolve review flag" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Approve Research Brief" }));
  await waitFor(() => expect(approveStage).toHaveBeenCalledWith("flags", { stage: "research_brief", artifactVersion: 2, artifactHash: "hash-2", approver: "local-operator" }));
});
