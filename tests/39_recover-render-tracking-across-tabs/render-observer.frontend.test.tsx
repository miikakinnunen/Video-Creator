// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import type { ShellApiClient } from "../../src/frontend/api-client.js";
import type { ShellRenderAttemptObservationDto } from "../../src/shared/index.js";
import { deferred, projectId } from "../24_repair-quality-assessment-tracking/fixtures.js";
import { initialAttempt, mountRender, observation, renderWorkflow, tick } from "./render-observation-fixture.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("observes one attempt at a time without reloading aggregate Render data", async () => {
  const pending = deferred<ShellRenderAttemptObservationDto>();
  const readProductionWorkflow = vi.fn(async () => renderWorkflow(initialAttempt));
  const readRenderAttemptObservation = vi.fn(() => pending.promise)
    .mockResolvedValueOnce(observation({ ...initialAttempt, status: "inspecting", stage: "inspecting" }));
  await mountRender({ readProductionWorkflow, readRenderAttemptObservation });

  await tick(1_000);
  expect(readRenderAttemptObservation).toHaveBeenCalledExactlyOnceWith(projectId, { signal: expect.any(AbortSignal) });
  expect(screen.getByText("Current stage: Inspecting")).toBeTruthy();
  await tick(3_000);
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(2);
  expect(readProductionWorkflow).toHaveBeenCalledTimes(1);

  pending.resolve(observation({ ...initialAttempt, status: "succeeded", completedAt: "2026-12-11T13:00:00Z" }));
  await tick(0);
  expect(screen.getByText("Status: Render complete")).toBeTruthy();
  await tick(3_000);
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(2);
});

it.each(["started", "active-attempt"] as const)("seeds tracking from a %s response while the aggregate refresh is pending", async (status) => {
  const readProductionWorkflow = vi.fn(() => new Promise<never>(() => {})).mockResolvedValueOnce(renderWorkflow(undefined, true));
  const startProductionRender = vi.fn(async () => ({ status, attempt: { ...initialAttempt, status: "queued" } }));
  const readRenderAttemptObservation = vi.fn(async () => observation(initialAttempt));
  await mountRender({ readProductionWorkflow, startProductionRender, readRenderAttemptObservation });
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Start render" })); });
  expect(screen.getByText("Attempt: attempt-1")).toBeTruthy();
  await tick(1_000);
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(1);
  expect(startProductionRender).toHaveBeenCalledTimes(1);
});

it("ignores terminal evidence from a mismatched project", async () => {
  const readProductionWorkflow = vi.fn(async () => renderWorkflow(initialAttempt));
  const readRenderAttemptObservation = vi.fn(async () => observation({ ...initialAttempt, attemptId: "attempt-2" }))
    .mockResolvedValueOnce(observation({ ...initialAttempt, status: "succeeded" }, "wrong-project"));
  await mountRender({ readProductionWorkflow, readRenderAttemptObservation });
  await tick(1_000);
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Last observed status: Render in progress")).toBeTruthy();
  expect(screen.getByText("Attempt: attempt-1")).toBeTruthy();
});

it("supersedes an unfinished read when Render discovers a different active attempt", async () => {
  const pending = deferred<ShellRenderAttemptObservationDto>();
  const next = { ...initialAttempt, attemptId: "attempt-new" };
  const readProductionWorkflow = vi.fn(async () => renderWorkflow(next)).mockResolvedValueOnce(renderWorkflow(initialAttempt));
  const readRenderAttemptObservation = vi.fn<ShellApiClient["readRenderAttemptObservation"]>(() => pending.promise)
    .mockResolvedValueOnce(observation({ ...initialAttempt, attemptId: "attempt-other" }));
  await mountRender({ readProductionWorkflow, readRenderAttemptObservation });
  await tick(1_000);
  expect(screen.getByText("Attempt: attempt-other")).toBeTruthy();
  await tick(1_000);
  const signal = readRenderAttemptObservation.mock.calls[1]?.[1]?.signal;
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); });
  expect(signal?.aborted).toBe(true);
  expect(screen.getByText("Attempt: attempt-new")).toBeTruthy();
  pending.resolve(observation({ ...initialAttempt, attemptId: "attempt-other", status: "succeeded" }));
  await tick(0);
  expect(screen.getByText("Attempt: attempt-new")).toBeTruthy();
  expect(screen.queryByText("Status: Render complete")).toBeNull();
});
