import { act, fireEvent, render } from "@testing-library/react";
import { vi } from "vitest";

import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import type { RenderAttemptObservation } from "../../src/render/index.js";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { projectId, qualityClient, qualityWorkflow } from "../24_repair-quality-assessment-tracking/fixtures.js";

const identity = { projectId, packageId: "approved-package", packageVersion: 1, packageHash: "package-hash" };
const approval = { approvalId: "package-approval", artifactVersion: identity.packageVersion, artifactHash: identity.packageHash };
export const initialAttempt = { attemptId: "attempt-1", status: "rendering", stage: "rendering" } as const;

export function renderWorkflow(attempt?: RenderAttemptObservation, ready = false) {
  const status = attempt?.status ?? "none";
  return qualityWorkflow({
    ...(ready ? {
      packageApproval: { state: "available", value: approval },
      packagePreview: { state: "available", value: { status: "active", identity } },
      packageReadiness: { state: "available", value: { status: "ready", identity } }
    } : {}),
    render: {
      preflight: ready ? {
        state: "available", data: {
          status: "ready", blockingIssues: [], warnings: [], renderPackage: { ...identity, approvalId: approval.approvalId }
        }
      } : { state: "empty" },
      attempt: {
        state: attempt ? "available" : "empty",
        data: { status, attempt, blockingIssues: [], warnings: [], outputs: [] }
      },
      logs: { state: "empty" },
      outputs: { state: "empty" }
    }
  });
}

export async function mountRender(overrides: Partial<ShellApiClient>) {
  const view = render(<App apiClient={qualityClient(overrides)} />);
  const resume = await findProjectResumeButton("Quality Project");
  vi.useFakeTimers();
  await act(async () => { fireEvent.click(resume); });
  return view;
}

export async function tick(ms: number) {
  await act(async () => { await vi.advanceTimersByTimeAsync(ms); });
}

export function observation(attempt: RenderAttemptObservation, id = projectId) {
  return { status: "available" as const, projectId: id, attempt };
}
