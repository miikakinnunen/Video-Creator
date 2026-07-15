/** Verifies package approval freshness through renderer preflight. */
import { describe, expect, it } from "vitest";

import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import type { ReadApprovalResult } from "../../src/approvals/approval-workflow-service.js";
import {
  createRendererPackageApprovalFixture,
  createStoryboardRendererDependenciesFixture,
  renderFixtureProjectId
} from "./fixtures/render-fixtures.js";

describe("renderer approval preflight", () => {
  it.each(["missing", "stale", "invalidated", "superseded"] as const)(
    "blocks when render-package approval is %s",
    async (status) => {
      const approval = createRendererPackageApprovalFixture();
      const result: ReadApprovalResult = status === "missing"
        ? { status, stage: "render_package" }
        : status === "stale"
          ? {
              status,
              stage: "render_package",
              approval,
              warning: {
                stage: "render_package",
                approved: approval,
                current: { ...approval, artifactVersion: 2, artifactHash: "sha256:changed" },
                recoveryDetail: "Approve the current package."
              }
            }
          : {
              status,
              stage: "render_package",
              historyEntry: {
                historyId: `history-${status}`,
                stage: "render_package",
                status,
                record: approval,
                reason: status === "superseded" ? "regenerate-requested" : "artifact-edited",
                recordedAt: approval.approvedAt
              }
            };
      const service = createStoryboardRendererService(createStoryboardRendererDependenciesFixture({
        packageApprovalReader: { readApproval: async () => result },
        executionInputReader: {
          resolveExecutionInput: async () => ({
            status: "blocked",
            issues: [{
              code: `package-approval-${status}`,
              message: `Package approval is ${status}.`,
              recovery: "approve-render-package"
            }]
          })
        }
      }));

      const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });
      expect(preflight.blockingIssues).toEqual(expect.arrayContaining([
        expect.objectContaining({
          code: `${status === "missing" ? "missing" : status}-render-package-approval`,
          severity: "blocking"
        })
      ]));
    }
  );
});
