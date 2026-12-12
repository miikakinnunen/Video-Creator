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

it("labels retained evidence during retries and pauses, and resumes without another Start", async () => {
  const readProductionWorkflow = vi.fn(async () => renderWorkflow(initialAttempt, true));
  const readRenderAttemptObservation = vi.fn<ShellApiClient["readRenderAttemptObservation"]>()
    .mockRejectedValue(new Error("Temporary observation failure."));
  const startProductionRender = vi.fn();
  await mountRender({ readProductionWorkflow, readRenderAttemptObservation, startProductionRender });
  const status = screen.getByRole("region", { name: "Render status" });
  expect(screen.getByText("Render tracking live")).toBeTruthy();
  const originalCheck = status.querySelector("time")?.dateTime;
  expect(originalCheck).toBeTruthy();

  await tick(1_000);
  expect(screen.getByText("Retrying render tracking")).toBeTruthy();
  expect(screen.getByText("Last observed status: Render in progress")).toBeTruthy();
  expect(screen.getByText("Last observed stage: Rendering")).toBeTruthy();
  expect(status.querySelector("time")?.dateTime).toBe(originalCheck);
  await tick(3_000);
  expect(screen.getByText("Render tracking paused")).toBeTruthy();
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(3);
  expect(readProductionWorkflow).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Start render" })).toHaveProperty("disabled", true);

  readRenderAttemptObservation.mockResolvedValue(observation({ ...initialAttempt, status: "failed" }));
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Resume render tracking" })); });
  await tick(0);
  expect(screen.getByText("Status: Render failed")).toBeTruthy();
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(4);
  expect(readProductionWorkflow).toHaveBeenCalledTimes(2);
  expect(startProductionRender).not.toHaveBeenCalled();
});

it("aborts a stalled read at its five-second deadline and exposes recovery feedback", async () => {
  const readProductionWorkflow = vi.fn(async () => renderWorkflow(initialAttempt));
  const readRenderAttemptObservation = vi.fn<ShellApiClient["readRenderAttemptObservation"]>(() => new Promise(() => {}));
  await mountRender({ readProductionWorkflow, readRenderAttemptObservation });
  await tick(5_999);
  const signal = readRenderAttemptObservation.mock.calls[0]?.[1]?.signal;
  expect(signal?.aborted).toBe(false);
  await tick(1);
  expect(signal?.aborted).toBe(true);
  expect(screen.getByText("Retrying render tracking")).toBeTruthy();
});

it("requires fresh matching attempt and package evidence before allowing another Start", async () => {
  const terminal = { ...initialAttempt, status: "succeeded", stage: undefined } as const;
  const readProductionWorkflow = vi.fn(async () => renderWorkflow(undefined, true));
  const readRenderAttemptObservation = vi.fn(async () => observation(terminal));
  const startProductionRender = vi.fn(async () => ({ status: "started", attempt: initialAttempt }));
  await mountRender({ readProductionWorkflow, readRenderAttemptObservation, startProductionRender });
  const start = screen.getByRole("button", { name: "Start render" });
  expect(start).toHaveProperty("disabled", false);
  await act(async () => { fireEvent.click(start); });
  await tick(1_000);
  expect(screen.getByText("Status: Render complete")).toBeTruthy();
  expect(start).toHaveProperty("disabled", true);

  readProductionWorkflow.mockResolvedValue(renderWorkflow(terminal));
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); });
  expect(start).toHaveProperty("disabled", true);

  readProductionWorkflow.mockResolvedValue(renderWorkflow(terminal, true));
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); });
  expect(start).toHaveProperty("disabled", false);
  expect(startProductionRender).toHaveBeenCalledTimes(1);
});

it("replaces a previous terminal observation when a manual refresh finds the newer current attempt", async () => {
  const first = { ...initialAttempt, status: "succeeded", stage: undefined } as const;
  const next = { ...initialAttempt, attemptId: "attempt-new", status: "failed" } as const;
  const readProductionWorkflow = vi.fn(async () => renderWorkflow(next, true))
    .mockResolvedValueOnce(renderWorkflow(initialAttempt, true))
    .mockResolvedValueOnce(renderWorkflow(first, true));
  const readRenderAttemptObservation = vi.fn(async () => observation(first));
  await mountRender({ readProductionWorkflow, readRenderAttemptObservation });
  await tick(1_000);
  expect(screen.getByText("Status: Render complete")).toBeTruthy();

  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); });
  expect(screen.getByText("Attempt: attempt-new")).toBeTruthy();
  expect(screen.getByText("Status: Render failed")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Start render" })).toHaveProperty("disabled", false);
  await tick(3_000);
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(1);
});

it("cancels the older in-flight request if a manual refresh confirms the attempt has finished", async () => {
  const pending = deferred<ShellRenderAttemptObservationDto>();
  const terminal = { ...initialAttempt, status: "failed" } as const;
  const readProductionWorkflow = vi.fn(async () => renderWorkflow(terminal, true))
    .mockResolvedValueOnce(renderWorkflow(initialAttempt, true));
  const readRenderAttemptObservation = vi.fn<ShellApiClient["readRenderAttemptObservation"]>(() => pending.promise);
  await mountRender({ readProductionWorkflow, readRenderAttemptObservation });
  await tick(1_000);
  const signal = readRenderAttemptObservation.mock.calls[0]?.[1]?.signal;
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); });
  expect(signal?.aborted).toBe(true);
  expect(screen.getByText("Status: Render failed")).toBeTruthy();
  pending.resolve(observation(initialAttempt));
  await tick(0);
  expect(screen.getByText("Status: Render failed")).toBeTruthy();
});

it("uses one- and two-second backoff and resets consecutive failures after a valid check", async () => {
  const readRenderAttemptObservation = vi.fn<ShellApiClient["readRenderAttemptObservation"]>()
    .mockRejectedValueOnce(new Error("first failure"))
    .mockRejectedValueOnce(new Error("second failure"))
    .mockResolvedValueOnce(observation({ ...initialAttempt, status: "inspecting", stage: "inspecting" }))
    .mockRejectedValueOnce(new Error("first failure after a valid read"))
    .mockResolvedValueOnce(observation({ ...initialAttempt, status: "cancelled" }));
  await mountRender({ readProductionWorkflow: async () => renderWorkflow(initialAttempt), readRenderAttemptObservation });
  const status = screen.getByRole("region", { name: "Render status" });
  const originalCheck = status.querySelector("time")?.dateTime;

  await tick(1_999);
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(1);
  await tick(2_000);
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(2);
  await tick(1);
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(3);
  expect(screen.getByText("Render tracking live")).toBeTruthy();
  expect(screen.getByText("Current stage: Inspecting")).toBeTruthy();
  expect(status.querySelector("time")?.dateTime).not.toBe(originalCheck);
  await tick(1_999);
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(4);
  expect(screen.getByText("Retrying render tracking")).toBeTruthy();
  await tick(1);
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(5);
  expect(screen.getByText("Status: Render interrupted")).toBeTruthy();
});

it("ignores a timed-out response that the transport resolves after a newer valid observation", async () => {
  const expired = deferred<ShellRenderAttemptObservationDto>();
  const readRenderAttemptObservation = vi.fn<ShellApiClient["readRenderAttemptObservation"]>()
    .mockReturnValueOnce(expired.promise)
    .mockResolvedValue(observation({ ...initialAttempt, status: "inspecting", stage: "inspecting" }));
  await mountRender({ readProductionWorkflow: async () => renderWorkflow(initialAttempt), readRenderAttemptObservation });
  await tick(6_000);
  expect(readRenderAttemptObservation.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  await tick(999);
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(1);
  await tick(1);
  expect(screen.getByText("Current stage: Inspecting")).toBeTruthy();
  const check = screen.getByRole("region", { name: "Render status" }).querySelector("time")?.dateTime;
  expired.resolve(observation({ ...initialAttempt, status: "succeeded" }));
  await tick(0);
  expect(screen.queryByText("Status: Render complete")).toBeNull();
  expect(screen.getByText("Current stage: Inspecting")).toBeTruthy();
  expect(screen.getByRole("region", { name: "Render status" }).querySelector("time")?.dateTime).toBe(check);
});

const invalidEvidence: [string, unknown][] = [
  ["typed unavailable", { projectId, status: "unavailable", code: "renderer-unavailable", message: "Renderer unavailable." }],
  ["blocked", { projectId, status: "blocked", issue: { code: "corrupt-render-attempt", message: "Read blocked." } }],
  ["absent", { projectId, status: "none" }],
  ["missing attempt", { projectId, status: "available" }],
  ["mismatched project", observation({ ...initialAttempt, status: "succeeded" }, "other-project")],
  ["malformed terminal evidence", { ...observation(initialAttempt), attempt: { ...initialAttempt, status: "succeeded", completedAt: 123 } }]
];

it.each(invalidEvidence)("pauses on %s and resumes with a fresh budget and no Start", async (_label, response) => {
  const readRenderAttemptObservation = vi.fn<ShellApiClient["readRenderAttemptObservation"]>()
    .mockResolvedValue(response as ShellRenderAttemptObservationDto);
  const startProductionRender = vi.fn();
  await mountRender({
    readProductionWorkflow: async () => renderWorkflow(initialAttempt, true), readRenderAttemptObservation, startProductionRender
  });
  await tick(4_000);
  expect(screen.getByText("Last observed status: Render in progress")).toBeTruthy();
  expect(screen.getByText("Render tracking paused")).toBeTruthy();
  await tick(10_000);
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(3);

  readRenderAttemptObservation.mockResolvedValueOnce({ projectId, status: "none" })
    .mockResolvedValue(observation({ ...initialAttempt, status: "succeeded" }));
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Resume render tracking" })); });
  await tick(0);
  expect(screen.getByText("Retrying render tracking")).toBeTruthy();
  expect(readRenderAttemptObservation).toHaveBeenCalledTimes(4);
  await tick(1_000);
  expect(screen.getByText("Status: Render complete")).toBeTruthy();
  expect(screen.getByText(`Attempt: ${initialAttempt.attemptId}`)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Start render" })).toHaveProperty("disabled", true);
  expect(startProductionRender).not.toHaveBeenCalled();
});
