import { withWorkflowRenderFixture } from "../34_render-readiness-timeout/fixtures/workflow-client.js";
// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";

/** Public React specifications for quality assessment and publish review. */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { describe, expect, it, vi } from "vitest";

import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import {
  createPublishReviewDecisionFixture,
  createQualityBaselineFixture,
  createQualityReportFixture,
  createTechnicalOutputIdentityFixture
} from "../18_surface-production-workflow-and-quality/fixtures/quality-fixtures.js";

export const projectId = "project-quality-frontend";
const report = createQualityReportFixture();
const reportFrames = report.representativeFrames as readonly Record<string, unknown>[];
const output = createTechnicalOutputIdentityFixture();

export async function openRender(): Promise<void> {
  fireEvent.click(await findProjectResumeButton("Quality Project"));
  expect(await screen.findByRole("heading", { name: "Quality Project" })).toBeTruthy();
}

export function qualityClient(overrides: Partial<ShellApiClient>): ShellApiClient {
  return withWorkflowRenderFixture({
    async discoverProjects() {
      return asProjectDiscovery({
        projects: [{
          projectId,
          folderName: "quality-project",
          title: "Quality Project",
          source: { kind: "topic", value: "Path of Exile" },
          updatedAt: "2026-07-18T08:00:00.000Z",
          lastValidStage: "render",
          stages: [{ stageId: "render", status: "ready" }, { stageId: "outputs", status: "ready" }]
        }],
        invalidProjects: []
      });
    },
    async openProject() {
      return {
        project: {
          projectId,
          folderName: "quality-project",
          title: "Quality Project",
          source: { kind: "topic", value: "Path of Exile" },
          updatedAt: "2026-07-18T08:00:00.000Z",
          lastValidStage: "render",
          stages: [{ stageId: "render", status: "ready" }, { stageId: "outputs", status: "ready" }]
        },
        selectedStage: "render" as const,
        providers: { selections: {}, providers: [] },
        readiness: []
      };
    },
    async readRenderStage() {
      return {
        preflight: { state: "available", data: { status: "ready", blockingIssues: [], warnings: [], tools: [] } },
        attempt: { state: "empty", data: { status: "none", blockingIssues: [], warnings: [], outputs: [] } },
        logs: { state: "empty", data: { status: "no-render-attempt", entries: [] } },
        outputs: { state: "available", data: { status: "available", outputs: [technicalOutput()] } }
      };
    },
    async readProductionFrame() {
      return { status: "unavailable", code: "frame-unavailable", message: "Representative frame bytes are unavailable." };
    },
    ...overrides
  } as unknown as ShellApiClient);
}

export function qualityWorkflow(overrides: Record<string, unknown> = {}) {
  return {
    projectId,
    packageRequest: { state: "blocked", issues: [{ code: "already-imported", message: "A current package is already imported." }] },
    packageHandoff: { state: "empty", message: "No package task selected." },
    packagePreview: { state: "empty", message: "No package preview in this fixture." },
    packageReadiness: { state: "blocked", issues: [] },
    packageApproval: { state: "empty", message: "No package approval in this fixture." },
    technicalRender: { state: "available", value: { status: "available", outputs: [technicalOutput()] } },
    qualityReport: { state: "empty", message: "No quality report exists for this technical output." },
    frames: { state: "empty", message: "No representative frames exist for this technical output." },
    review: {
      state: "available",
      value: {
        classification: { status: "current", candidateClassification: "technical-render", outputHash: output.outputHash },
        decisions: []
      }
    },
    ...overrides
  } as unknown as import("../../src/shared/index.js").ShellProductionWorkflowDto;
}

function technicalOutput() {
  return {
    artifactId: output.artifactId,
    artifactRef: "outputs/current.mp4",
    outputHash: output.outputHash,
    attemptId: output.attemptId,
    renderedAt: output.renderedAt,
    sourceStoryboardVersion: 3,
    subtitleArtifactRefs: []
  };
}

function workflowWithReport(assessmentId: string) {
  const publishedReport: Record<string, unknown> = { ...report, assessmentId };
  return workflowWithCustomReport(publishedReport);
}

export function workflowWithCustomReport(publishedReport: Record<string, unknown>) {
  return qualityWorkflow({
    qualityReport: { state: "available", value: publishedReport },
    frames: { state: "available", value: publishedReport["representativeFrames"] },
    review: {
      state: "available",
      value: {
        classification: {
          status: "current",
          candidateClassification: "review-candidate",
          outputHash: output.outputHash,
          reportId: publishedReport["reportId"],
          reportHash: publishedReport["reportHash"]
        },
        decisions: []
      }
    }
  });
}

function frameResponse(frame: Record<string, unknown>) {
  return {
    status: "found",
    value: { frame, evidenceMember: { memberId: frame["frameId"], mediaType: "image/png" }, pngBytes: [137, 80, 78, 71] }
  };
}

function deferred<T>(): { readonly promise: Promise<T>; readonly resolve: (value: T) => void } {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

function installObjectUrlMocks(urlFor: (blob: Blob, callIndex: number) => string) {
  const createObjectURL = vi.fn((blob: Blob) => urlFor(blob, createObjectURL.mock.calls.length));
  const revokeObjectURL = vi.fn((_url: string) => undefined);
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectURL });
  Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revokeObjectURL });
  return { createObjectURL, revokeObjectURL };
}
