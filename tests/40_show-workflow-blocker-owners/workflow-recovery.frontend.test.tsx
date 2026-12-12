// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { ShellDashboardDto, ShellRecoveryDestinationDto, ShellStageId } from "../../src/shared/index.js";
import { deferred, projectId, qualityClient } from "../24_repair-quality-assessment-tracking/fixtures.js";
import { initialAttempt, mountRender, observation, renderWorkflow } from "../39_recover-render-tracking-across-tabs/render-observation-fixture.js";

const scriptFlags = { ownerStageId: "script", section: "review-flags" } as const;
const storyboardApproval = { ownerStageId: "storyboard", section: "editorial-approval" } as const;

async function dashboard(selectedStage: ShellStageId, destinations: readonly ShellRecoveryDestinationDto[]): Promise<ShellDashboardDto> {
  const base = await qualityClient({}).openProject(projectId);
  return {
    ...base, selectedStage,
    readiness: [{
      stageId: "storyboard", status: "blocked", actionable: false, summary: "Review blockers before approving the bundle.",
      issues: [{ code: "blocked-artifact-readiness", message: "Approval requires the whole bundle." }],
      recoveryDestinations: destinations
    }]
  };
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("shows the selected stage, a single blocker owner and the active render in the collapsed selector", async () => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  await mountRender({
    openProject: () => dashboard("render", [scriptFlags, scriptFlags]),
    readProductionWorkflow: async () => renderWorkflow(initialAttempt),
    readRenderAttemptObservation: async () => observation(initialAttempt),
    readActiveArtifacts: async () => ({ artifacts: [], approvals: [], handoffs: [] })
  });
  const navigator = within(screen.getByRole("navigation", { name: "Production workflow" }));
  const disclosure = navigator.getByText(/^Choose production step:/).closest("details")!;
  const summary = disclosure.querySelector("summary")!;
  expect(disclosure.open).toBe(false);
  expect(summary.textContent).toContain("Choose production step: Render");
  expect(summary.textContent).toContain("Render in progress");
  expect(summary.textContent).toContain("Review required in Script");

  disclosure.open = true;
  await act(async () => { fireEvent(disclosure, new Event("toggle")); });
  const scriptTab = navigator.getByRole("tab", { name: /Script.*Review required/ });
  expect(scriptTab.textContent).toContain("Review required");
  const storyboardTab = navigator.getByRole("tab", { name: /Storyboard.*Waiting for Script/ });
  await act(async () => { fireEvent.click(storyboardTab); });
  expect(storyboardTab.getAttribute("aria-selected")).toBe("true");
  const guidance = within(screen.getByRole("region", { name: "Recommended next action" }));
  expect(guidance.getAllByRole("button", { name: "Review Script flags" })).toHaveLength(1);
});

it("exposes local review and external waiting together, with one action per destination", async () => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  await mountRender({
    openProject: () => dashboard("storyboard", [scriptFlags, storyboardApproval, storyboardApproval]),
    readActiveArtifacts: async () => ({ artifacts: [], approvals: [], handoffs: [] })
  });
  const selector = screen.getByText(/^Choose production step:/).closest("details")!;
  expect(selector.querySelector("summary")?.textContent).toContain("Review required in 2 tabs");
  selector.open = true;
  await act(async () => { fireEvent(selector, new Event("toggle")); });
  const tab = screen.getByRole("tab", { name: /Storyboard.*Review required.*Waiting for Script/ });
  expect(tab.textContent).toContain("Review required");
  expect(tab.textContent).toContain("Waiting for Script");
  const guidance = within(screen.getByRole("region", { name: "Recommended next action" }));
  expect(guidance.getAllByRole("button", { name: "Review Script flags" })).toHaveLength(1);
  expect(guidance.getAllByRole("button", { name: "Review Storyboard approval" })).toHaveLength(1);
});

const sourceApproval = { ownerStageId: "sources", section: "source-approval" } as const;
const editorialEvidence = {
  artifacts: [
    { stageId: "script", readiness: "blocked", editableFields: [], validationIssues: [],
      reviewFlags: [{ flagId: "wording", artifactKind: "script", kind: "tone_concern", path: "title", message: "Review wording.",
        blocking: true, resolution: { status: "unresolved" } }] },
    { stageId: "storyboard", readiness: "blocked", editableFields: [], validationIssues: [] }
  ],
  approvals: [{ stage: "storyboard", canApprove: false, canRequestRegeneration: false }], handoffs: []
};

async function click(element: HTMLElement) {
  await act(async () => { fireEvent.click(element); });
}

it("focuses Script review flags once the owner read has finished", async () => {
  const pending = deferred<typeof editorialEvidence>();
  const readActiveArtifacts = vi.fn()
    .mockResolvedValueOnce(editorialEvidence)
    .mockReturnValueOnce(pending.promise);
  const resolveReviewFlag = vi.fn();
  await mountRender({ openProject: () => dashboard("storyboard", [scriptFlags]), readActiveArtifacts, resolveReviewFlag });
  await click(screen.getByRole("button", { name: "Review Script flags" }));
  expect(screen.getByRole("tab", { name: /Script.*Review required/ }).getAttribute("aria-selected")).toBe("true");
  expect(screen.queryByRole("heading", { name: "Review flags" })).toBeNull();
  await act(async () => { pending.resolve(editorialEvidence); });
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Review flags" }));
  expect(resolveReviewFlag).not.toHaveBeenCalled();
});

it("focuses the same-stage approval section even with its button disabled", async () => {
  const readActiveArtifacts = vi.fn(async () => editorialEvidence);
  await mountRender({ openProject: () => dashboard("storyboard", [storyboardApproval]), readActiveArtifacts });
  const approval = screen.getByRole("region", { name: "Approval controls" });
  expect((within(approval).getByRole("button", { name: "Approve Storyboard" }) as HTMLButtonElement).disabled).toBe(true);
  await click(screen.getByRole("button", { name: "Review Storyboard approval" }));
  expect(document.activeElement).toBe(approval);
  expect(readActiveArtifacts).toHaveBeenCalledTimes(1);
});

it("focuses source approval through the existing Sources tab", async () => {
  const approveSourceReadiness = vi.fn();
  await mountRender({
    async openProject() {
      const current = await dashboard("storyboard", [sourceApproval]);
      return { ...current, readiness: [
        { stageId: "sources", status: "stale", actionable: true, summary: "Approve current source evidence.", issues: [],
          recoveryDestinations: [sourceApproval] },
        ...current.readiness
      ] };
    },
    readActiveArtifacts: async () => editorialEvidence,
    readSourceIssues: async () => ({ status: "ready", sources: [], approval: { status: "stale" }, issues: [] }),
    approveSourceReadiness
  });
  expect(screen.getByRole("tab", { name: /Sources.*Stale.*Review required/ })).toBeTruthy();
  expect(screen.getByRole("tab", { name: /Storyboard.*Waiting for Sources/ })).toBeTruthy();
  await click(screen.getByRole("button", { name: "Review source approval" }));
  expect(document.activeElement).toBe(screen.getByRole("group", { name: "Source capture and approval" }));
  expect(approveSourceReadiness).not.toHaveBeenCalled();
});

it.each(["storyboard", "narration_subtitles"] as const)("falls back to the owner panel when the %s recovery section is missing", async (initial) => {
  const destination = initial === "storyboard" ? scriptFlags : { ownerStageId: "script", section: "editorial-approval" } as const;
  const issues = [{ code: "missing-script-approval", message: "Current Script approval is required." }];
  await mountRender({
    async openProject() {
      const current = await dashboard(initial, [destination]);
      return { ...current, readiness: current.readiness.map((card) => ({ ...card, stageId: initial })) };
    },
    readActiveArtifacts: async () => ({ artifacts: [], approvals: [], handoffs: [] }),
    readNarrationPreview: async () => ({ status: "blocked", issues, stage: {
      projectId, recommendedNextAction: "generate-audio", issues, warnings: [], segments: [], timing: { status: "missing", cueCount: 0 },
      artifacts: [], invalidations: [], totalMeasuredDurationSeconds: 0,
      readiness: { status: "blocked", issues, warnings: [], audioArtifactRefs: [], subtitleExportRefs: [] }
    } })
  });
  expect(screen.getByRole("tab", { name: /Waiting for Script/ }).getAttribute("aria-selected")).toBe("true");
  await click(screen.getByRole("button", { name: initial === "storyboard" ? "Review Script flags" : "Review Script approval" }));
  expect(document.activeElement).toBe(screen.getByRole("tabpanel", { name: /Script.*Review required/ }));
});

it.each(["tab", "project"] as const)("discards pending recovery when the operator changes %s", async (destination) => {
  const pending = deferred<typeof editorialEvidence>();
  const readActiveArtifacts = vi.fn()
    .mockResolvedValueOnce(editorialEvidence)
    .mockReturnValueOnce(pending.promise)
    .mockResolvedValue(editorialEvidence);
  const fixture = qualityClient({});
  const secondId = "second-project";
  await mountRender({
    async discoverProjects() {
      const listing = await fixture.discoverProjects();
      return { ...listing, projects: [...listing.projects,
        { ...listing.projects[0], projectId: secondId, title: "Second Project" }] };
    },
    async openProject(id) {
      const initial = await dashboard("storyboard", [scriptFlags]);
      return id === projectId ? initial : {
        ...initial, selectedStage: "script", project: { ...initial.project, projectId: secondId, title: "Second Project" }
      };
    },
    readActiveArtifacts,
    readSourceIssues: async () => ({ status: "ready", sources: [], issues: [] })
  });
  await click(screen.getByRole("button", { name: "Review Script flags" }));
  if (destination === "project") {
    await click(screen.getByRole("button", { name: "Projects" }));
    await click(within(screen.getByRole("article", { name: "Second Project" })).getByRole("button", { name: "Open project" }));
    expect(screen.getByRole("heading", { name: "Second Project" })).toBeTruthy();
  } else {
    await click(screen.getByRole("tab", { name: /Sources/ }));
    const scriptTab = screen.getByRole("tab", { name: /Script.*Review required/ });
    scriptTab.focus();
    await click(scriptTab);
  }
  const uninterruptedFocus = document.activeElement;
  await act(async () => { pending.resolve(editorialEvidence); });
  const review = screen.getByRole("heading", { name: "Review flags" });
  expect(document.activeElement).toBe(uninterruptedFocus);
  expect(document.activeElement).not.toBe(review);
});
