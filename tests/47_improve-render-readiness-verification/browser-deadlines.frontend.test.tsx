// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import type { ShellProductionWorkflowDto } from "../../src/shared/index.js";
import { deferred } from "../24_repair-quality-assessment-tracking/fixtures.js";
import { mountRender, renderWorkflow, tick } from "../39_recover-render-tracking-across-tabs/render-observation-fixture.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
});

it("keeps the active Render stage checking past the old deadline and applies current readiness", async () => {
  const pending = deferred<ShellProductionWorkflowDto>();
  const readProductionWorkflow = vi.fn<ShellApiClient["readProductionWorkflow"]>().mockReturnValue(pending.promise);
  const startProductionRender = vi.fn();
  await mountRender({ readProductionWorkflow, startProductionRender });
  await tick(315_001);
  expect(readProductionWorkflow.mock.calls[0]?.[2]?.signal?.aborted).toBe(false);
  expect(screen.getByText(/still checking Render evidence/i)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Start render" })).toHaveProperty("disabled", true);

  await act(async () => { pending.resolve(renderWorkflow(undefined, true)); });
  expect(screen.queryByText(/still checking Render evidence/i)).toBeNull();
  expect(screen.getByRole("button", { name: "Start render" })).toHaveProperty("disabled", false);
  expect(startProductionRender).not.toHaveBeenCalled();
});

it("reports a typed backend expiry at 30 minutes while preserving readable Review & Publish evidence", async () => {
  const pending = deferred<ShellProductionWorkflowDto>();
  const ready = renderWorkflow(undefined, true) as ShellProductionWorkflowDto;
  const output = {
    artifactId: "current", artifactRef: "outputs/current.mp4", attemptId: "prior", outputHash: "current-hash",
    renderedAt: "2026-12-19T10:00:00Z", sourceStoryboardVersion: 1, sourceStoryboardHash: "storyboard-hash", subtitleArtifactRefs: []
  };
  const readProductionWorkflow = vi.fn<ShellApiClient["readProductionWorkflow"]>().mockResolvedValueOnce(ready)
    .mockReturnValueOnce(pending.promise).mockResolvedValueOnce(ready);
  await mountRender({ readProductionWorkflow });
  await act(async () => { fireEvent.click(screen.getByRole("tab", { name: /Review & Publish/ })); });
  await tick(1_800_000);
  expect(readProductionWorkflow.mock.calls[1]?.[2]?.signal?.aborted).toBe(false);
  const message = "pacing-evidence: inspection deadline exceeded. Retry the readiness check.";
  await act(async () => {
    pending.resolve({ ...ready, packageReadiness: {
      state: "unavailable", code: "inspection-timeout", check: "pacing-evidence", message, budgetMs: 1_800_000
    }, render: { ...ready.render!, outputs: { state: "available", data: { status: "available", outputs: [output] } } } });
  });
  expect(screen.getByText("Selected path: outputs/current.mp4")).toBeTruthy();
  expect(screen.getByText(/pacing-evidence: inspection deadline exceeded/i)).toBeTruthy();
  expect(screen.queryByText(/browser stopped waiting/i)).toBeNull();
  expect(screen.getByRole("tab", { name: /Review & Publish/, selected: true })).toBeTruthy();
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Retry Review & Publish evidence" })); });
  expect(readProductionWorkflow).toHaveBeenCalledTimes(3);
});
