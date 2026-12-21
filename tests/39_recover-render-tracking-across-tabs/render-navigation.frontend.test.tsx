// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import type { ShellApiClient } from "../../src/frontend/api-client.js";
import type { ShellRenderAttemptObservationDto } from "../../src/shared/index.js";
import { deferred, projectId, qualityClient } from "../24_repair-quality-assessment-tracking/fixtures.js";
import { initialAttempt, mountRender, observation, renderWorkflow, tick } from "./render-observation-fixture.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it.each([true, false])("continues tracking across tabs and exposes navigator recovery (wide: %s)", async (wide) => {
  vi.stubGlobal("matchMedia", () => ({ matches: wide }));
  const pending = deferred<ShellRenderAttemptObservationDto>();
  const readRenderAttemptObservation = vi.fn<ShellApiClient["readRenderAttemptObservation"]>()
    .mockReturnValueOnce(pending.promise)
    .mockRejectedValue(new Error("Temporary observation failure."));
  const startProductionRender = vi.fn();
  await mountRender({
    readProductionWorkflow: async () => renderWorkflow(initialAttempt),
    readRenderAttemptObservation,
    startProductionRender
  });
  const navigator = within(screen.getByRole("navigation", { name: "Production workflow" }));
  const disclosure = navigator.getByText(/^Choose production step:/).closest("details")!;
  expect(disclosure.open).toBe(wide);
  if (!wide) {
    disclosure.open = true;
    await act(async () => { fireEvent(disclosure, new Event("toggle")); });
  }
  await tick(1_000);
  const signal = readRenderAttemptObservation.mock.calls[0]?.[1]?.signal;
  await act(async () => { fireEvent.click(navigator.getByRole("tab", { name: /Review & Publish/ })); });
  expect(signal?.aborted).toBe(false);
  expect(navigator.getByRole("tab", { name: /Review & Publish/ }).getAttribute("aria-selected")).toBe("true");

  const renderTab = navigator.getByRole("tab", { name: /Render/ });
  expect(renderTab.textContent).toContain("Recommended step");
  expect(renderTab.textContent).toContain("Render in progress");
  pending.resolve(observation({ ...initialAttempt, status: "inspecting", stage: "inspecting" }));
  await tick(0);
  const lastChecked = renderTab.querySelector("time")?.dateTime;
  expect(lastChecked).toBeTruthy();
  await tick(1_000);
  expect(renderTab.textContent).toContain("Retrying render tracking");
  expect(renderTab.textContent).toContain("Last observed");
  expect(renderTab.querySelector("time")?.dateTime).toBe(lastChecked);
  await tick(3_000);
  expect(renderTab.textContent).toContain("Render tracking paused");
  const resume = navigator.getByRole("button", { name: "Resume render tracking" });
  resume.focus();
  expect(document.activeElement).toBe(resume);
  readRenderAttemptObservation.mockResolvedValue(observation({ ...initialAttempt, status: "failed" }));
  await act(async () => { fireEvent.click(resume); });
  await tick(0);
  expect(renderTab.textContent).toContain("Render failed");
  expect(navigator.getByRole("tab", { name: /Review & Publish/ }).getAttribute("aria-selected")).toBe("true");
  expect(startProductionRender).not.toHaveBeenCalled();
});

it("labels a recommended Render step without implying an active attempt", async () => {
  const readRenderAttemptObservation = vi.fn();
  await mountRender({ readProductionWorkflow: async () => renderWorkflow(), readRenderAttemptObservation });
  const renderTab = screen.getByRole("tab", { name: /Render/ });
  expect(renderTab.textContent).toContain("Recommended step");
  expect(renderTab.textContent).not.toContain("Render in progress");
  await tick(10_000);
  expect(readRenderAttemptObservation).not.toHaveBeenCalled();
});

it("cancels the off-tab request on exit and ignores it after opening a different project", async () => {
  const pending = deferred<ShellRenderAttemptObservationDto>();
  const readRenderAttemptObservation = vi.fn<ShellApiClient["readRenderAttemptObservation"]>(() => pending.promise);
  const fixture = qualityClient({});
  const secondId = "second-project";
  await mountRender({
    async discoverProjects() {
      const listing = await fixture.discoverProjects();
      return { ...listing, projects: [...listing.projects,
        { ...listing.projects[0]!, projectId: secondId, title: "Second Project" }] };
    },
    async openProject(id) {
      const dashboard = await fixture.openProject(projectId);
      return id === projectId ? dashboard : { ...dashboard, selectedStage: "outputs",
        project: { ...dashboard.project, projectId: id, title: "Second Project" } };
    },
    readProductionWorkflow: async () => renderWorkflow(initialAttempt),
    readRenderAttemptObservation
  });
  await tick(1_000);
  const signal = readRenderAttemptObservation.mock.calls[0]?.[1]?.signal;
  await act(async () => { fireEvent.click(screen.getByRole("tab", { name: /Review & Publish/ })); });
  expect(signal?.aborted).toBe(false);
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Projects" })); });
  expect(signal?.aborted).toBe(true);
  const second = within(screen.getByRole("article", { name: "Second Project" }));
  await act(async () => { fireEvent.click(second.getByRole("button", { name: "Open project" })); });
  pending.resolve(observation({ ...initialAttempt, status: "succeeded" }));
  await tick(10_000);
  expect(screen.getByRole("heading", { name: "Second Project" })).toBeTruthy();
  expect(screen.getByRole("tab", { name: /Render/ }).textContent).not.toContain("Render complete");
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(1);
});
