// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SceneImageIntentPanel } from "../../src/frontend/scene-image-intent-panel.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
afterEach(cleanup);
const hash = `sha256:${"a".repeat(64)}`;
const expected = {
  storyboard: {
    artifactId: "sb",
    artifactVersion: 2,
    artifactHash: hash,
    approvalId: "approval",
    approvedAt: "2026-10-18",
  },
  registryHash: hash,
  materializationHash: hash,
};
const review = (historyAvailable = true, extraEligible = false) => ({
  status: "review",
  expected,
  historyAvailable,
  entries: [
    {
      sceneId: "scene-1",
      requirementId: "visual-1",
      canCarryForward: historyAvailable,
      reason: historyAvailable ? "unchanged-verified" : "history-unavailable",
      issues: [],
    },
    {
      sceneId: "scene-2",
      requirementId: "visual-2",
      canCarryForward: false,
      reason: "requirement-changed",
      issues: [],
    },
    ...(extraEligible ? [{
      sceneId: "scene-3",
      requirementId: "visual-3",
      canCarryForward: true,
      reason: "unchanged-verified",
      issues: [],
    }] : []),
  ],
});
function data() {
  return {
    sceneVisuals: {
      state: "available",
      value: {
        status: "blocked",
        projectId: "p",
        approvalCurrent: true,
        reviewRequired: true,
        limits: {
          maxEncodedBytes: 20,
          maxPixels: 40000000,
          maxDimension: 16384,
          maxFrames: 1,
        },
        issues: [],
        scenes: [1, 2].map((n) => ({
          sceneId: `scene-${n}`,
          requirementId: `visual-${n}`,
          kind: "supplied-image",
          brief: "Image",
          readiness: "stale",
          canAttach: false,
          canChangePresentation: false,
          issues: [],
        })),
      },
    },
  };
}
function setup(history = true, conflict = false, extraEligible = false) {
  const fetch = vi.fn(
    async (_url: string, init?: RequestInit) =>
      new Response(
        JSON.stringify(
          init?.method === "POST"
            ? conflict
              ? {
                  issues: [
                    {
                      code: "materialization-conflict",
                      message: "Review is obsolete. Refresh and review again.",
                    },
                  ],
                }
              : {
                  status: "saved",
                  materialization: { version: 2, hash },
                  refreshRequired: true,
                }
            : review(history, extraEligible),
        ),
        { status: init?.method === "POST" && conflict ? 409 : 200 },
      ),
  );
  const props = {
    projectId: "p",
    stageData: data(),
    apiClient: createShellApiClient({ fetch }),
    disabled: false,
    onRefresh: vi.fn(async () => undefined),
    onNavigate: vi.fn(),
  };
  return { ...render(<SceneImageIntentPanel {...props} />), props, fetch };
}
it("starts with unchecked verified choices and carries only the explicitly selected unchanged scene with exact guards", async () => {
  const h = setup();
  fireEvent.click(
    screen.getByRole("button", { name: "Review visual assignments" }),
  );
  const first = await screen.findByLabelText("Carry forward scene-1");
  expect((first as HTMLInputElement).checked).toBe(false);
  expect(screen.queryByLabelText("Carry forward scene-2")).toBeNull();
  const unavailable = screen.getByText("Scenes that can’t be carried forward (1)");
  expect(unavailable.closest("details")?.open).toBe(false);
  expect(screen.getByText("scene-2 · Visual requirement changed")).toBeDefined();
  fireEvent.click(first);
  fireEvent.click(
    screen.getByRole("button", { name: "Confirm reviewed assignments" }),
  );
  await waitFor(() => expect(h.props.onRefresh).toHaveBeenCalledOnce());
  expect(JSON.parse(h.fetch.mock.calls[1][1]!.body as string)).toEqual({
    expected,
    mode: "carry-forward",
    reviewed: [{ sceneId: "scene-1", requirementId: "visual-1" }],
  });
  expect(
    h.fetch.mock.calls.every(([url]) =>
      url.endsWith("/visuals/reconciliation"),
    ),
  ).toBe(true);
});
it("selects all eligible scenes without saving and lets the operator deselect before confirming", async () => {
  const h = setup(true, false, true);
  fireEvent.click(screen.getByRole("button", { name: "Review visual assignments" }));
  const selectAll = await screen.findByRole<HTMLButtonElement>("button", { name: "Select all eligible scenes" });
  const first = screen.getByLabelText<HTMLInputElement>("Carry forward scene-1");
  const third = screen.getByLabelText<HTMLInputElement>("Carry forward scene-3");

  fireEvent.click(selectAll);
  expect(first.checked).toBe(true);
  expect(third.checked).toBe(true);
  expect(selectAll.disabled).toBe(true);
  expect(h.fetch).toHaveBeenCalledOnce();

  fireEvent.click(first);
  expect(selectAll.disabled).toBe(false);
  fireEvent.click(screen.getByRole("button", { name: "Confirm reviewed assignments" }));
  await waitFor(() => expect(h.props.onRefresh).toHaveBeenCalledOnce());
  expect(JSON.parse(h.fetch.mock.calls[1][1]!.body as string)).toEqual({
    expected,
    mode: "carry-forward",
    reviewed: [{ sceneId: "scene-3", requirementId: "visual-3" }],
  });
});
it("blocks missing-history carry-forward and requires separate explicit reset confirmation", async () => {
  const h = setup(false);
  fireEvent.click(
    screen.getByRole("button", { name: "Review visual assignments" }),
  );
  await screen.findByText("No scenes are eligible to carry forward.");
  expect(screen.queryByLabelText("Carry forward scene-1")).toBeNull();
  expect(screen.queryByRole("button", { name: "Select all eligible scenes" })).toBeNull();
  expect(
    (
      screen.getByRole("button", {
        name: "Confirm reviewed assignments",
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
  expect(
    (
      screen.getByRole("button", {
        name: "Reset current assignments",
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
  fireEvent.click(
    screen.getByLabelText(
      "I reviewed the reset: current assignments become unresolved; historical records and image bytes remain.",
    ),
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Reset current assignments" }),
  );
  await waitFor(() => expect(h.props.onRefresh).toHaveBeenCalledOnce());
  expect(JSON.parse(h.fetch.mock.calls[1][1]!.body as string)).toEqual({
    expected,
    mode: "reset",
    reviewed: [],
  });
});
it("invalidates a review after refreshed authority and preserves exact conflict recovery without auto retry", async () => {
  const h = setup(true, true);
  fireEvent.click(
    screen.getByRole("button", { name: "Review visual assignments" }),
  );
  fireEvent.click(await screen.findByLabelText("Carry forward scene-1"));
  fireEvent.click(
    screen.getByRole("button", { name: "Confirm reviewed assignments" }),
  );
  await screen.findByText(/Review is obsolete/);
  expect(h.props.onRefresh).not.toHaveBeenCalled();
  expect(h.fetch).toHaveBeenCalledTimes(2);
  const changed = data();
  changed.sceneVisuals.value.scenes[0].brief = "Changed authority";
  h.rerender(<SceneImageIntentPanel {...h.props} stageData={changed} />);
  expect(
    (
      screen.getByRole("button", {
        name: "Confirm reviewed assignments",
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
});
it("cancels review without changing assignments", async () => {
  const h = setup();
  fireEvent.click(
    screen.getByRole("button", { name: "Review visual assignments" }),
  );
  await screen.findByLabelText("Carry forward scene-1");
  fireEvent.click(
    screen.getByRole("button", { name: "Cancel assignment review" }),
  );
  expect(screen.queryByLabelText("Carry forward scene-1")).toBeNull();
  expect(h.fetch).toHaveBeenCalledOnce();
});
it("keeps a reviewed set usable when an identical authority read returns a new object", async () => {
  const h = setup();
  fireEvent.click(
    screen.getByRole("button", { name: "Review visual assignments" }),
  );
  await screen.findByLabelText("Carry forward scene-1");
  h.rerender(
    <SceneImageIntentPanel {...h.props} stageData={structuredClone(data())} />,
  );
  expect(
    (
      screen.getByRole("button", {
        name: "Confirm reviewed assignments",
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(false);
});
