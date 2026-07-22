import { describe, expect, it } from "vitest";

import {
  presentPackageLifecycle,
  presentRenderAttempt
} from "../../src/frontend/production-workflow-presentation.js";

describe("render attempt presentation", () => {
  it.each([
    {
      name: "queued",
      input: { status: "queued", attemptId: "attempt-1", stage: "preparing" },
      expected: { label: "Render queued", active: true, currentStage: "Queued" }
    },
    {
      name: "rendering",
      input: { status: "rendering", attemptId: "attempt-2", stage: "rendering" },
      expected: { label: "Render in progress", active: true, currentStage: "Rendering" }
    },
    {
      name: "promoting",
      input: { status: "promoting", attemptId: "attempt-3", stage: "promoting" },
      expected: { label: "Render in progress", active: true, currentStage: "Promoting" }
    },
    {
      name: "succeeded",
      input: {
        status: "succeeded",
        attemptId: "attempt-4",
        stage: "promoting",
        lastStage: "promoting",
        completedAt: "2026-07-21T07:03:04.889Z",
        outputRef: "artifacts/render/outputs/attempt-4.mp4"
      },
      expected: {
        label: "Render complete",
        active: false,
        diagnosticLastStage: "Promoting",
        completedAt: "2026-07-21T07:03:04.889Z",
        outputRef: "artifacts/render/outputs/attempt-4.mp4"
      }
    },
    {
      name: "failed",
      input: {
        status: "failed",
        attemptId: "attempt-5",
        lastStage: "rendering",
        recoveryMessage: "Review logs and retry the exact package."
      },
      expected: {
        label: "Render failed",
        active: false,
        diagnosticLastStage: "Rendering",
        recoveryMessage: "Review logs and retry the exact package."
      }
    },
    {
      name: "interrupted",
      input: {
        status: "failed",
        attemptId: "attempt-6",
        lastStage: "preparing",
        blockingIssueCodes: ["render-attempt-interrupted"],
        recoveryMessage: "Retry the exact package."
      },
      expected: {
        label: "Render interrupted",
        active: false,
        diagnosticLastStage: "Preparing",
        recoveryMessage: "Retry the exact package."
      }
    },
    {
      name: "recovered by a succeeding retry",
      input: {
        status: "succeeded",
        attemptId: "attempt-7",
        lastStage: "promoting",
        completedAt: "2026-07-21T07:05:00.000Z",
        outputRef: "artifacts/render/outputs/attempt-7.mp4"
      },
      expected: {
        label: "Render complete",
        active: false,
        diagnosticLastStage: "Promoting",
        completedAt: "2026-07-21T07:05:00.000Z",
        outputRef: "artifacts/render/outputs/attempt-7.mp4"
      }
    }
  ])("presents $name without treating terminal stages as live", ({ input, expected }) => {
    expect(presentRenderAttempt(input)).toMatchObject(expected);
    if (!expected.active) expect(presentRenderAttempt(input).currentStage).toBeUndefined();
  });
});

describe("render package lifecycle presentation", () => {
  it.each([
    {
      name: "prepares the first request",
      input: { preparedRequestAvailable: true },
      primaryAction: "request",
      currentStep: "Prepare render package request"
    },
    {
      name: "guides a pending external task",
      input: { preparedRequestAvailable: true, taskId: "task-1", taskStatus: "pending" },
      primaryAction: "instructions",
      currentStep: "Author render package externally"
    },
    {
      name: "recovers the exact failed task",
      input: { preparedRequestAvailable: true, taskId: "task-2", taskStatus: "recovery-required" },
      primaryAction: "instructions",
      currentStep: "Recover render package authoring"
    },
    {
      name: "imports a completed external task",
      input: { preparedRequestAvailable: true, taskId: "task-3", taskStatus: "running" },
      primaryAction: "import",
      currentStep: "Import authored render package"
    },
    {
      name: "approves an imported ready package",
      input: {
        preparedRequestAvailable: true,
        taskId: "task-4",
        taskStatus: "imported",
        packageReady: true
      },
      primaryAction: "approve",
      currentStep: "Approve current render package"
    },
    {
      name: "completes the package steps after approval",
      input: {
        preparedRequestAvailable: true,
        taskId: "task-5",
        taskStatus: "imported",
        packageReady: true,
        packageApproved: true
      },
      primaryAction: undefined,
      currentStep: "Render package approved"
    }
  ])("$name", ({ input, primaryAction, currentStep }) => {
    const presentation = presentPackageLifecycle(input);
    expect(presentation.currentStep).toBe(currentStep);
    expect(presentation.actions.filter((action) => action.primary).map((action) => action.id)).toEqual(
      primaryAction === undefined ? [] : [primaryAction]
    );
  });

  it("explains every unmet prerequisite on visible secondary actions", () => {
    const presentation = presentPackageLifecycle({ preparedRequestAvailable: false });

    expect(presentation.actions).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: "request", enabled: false, unmetPrerequisites: ["Prepare the backend render package request."] }),
      expect.objectContaining({ id: "import", enabled: false, unmetPrerequisites: ["Select a render package handoff.", "Prepare the backend render package request."] }),
      expect.objectContaining({ id: "approve", enabled: false, unmetPrerequisites: ["Import a current render package.", "Resolve render package readiness issues."] })
    ]));
  });

  it("uses one instruction action with recovery-specific wording", () => {
    const presentation = presentPackageLifecycle({
      preparedRequestAvailable: true,
      taskId: "task-recovery",
      taskStatus: "recovery-required"
    });

    expect(presentation.actions.filter((action) => action.id === "instructions")).toEqual([
      expect.objectContaining({ label: "Generate rerun instructions", primary: true })
    ]);
  });
});
