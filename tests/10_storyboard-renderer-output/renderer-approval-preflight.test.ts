/**
 * Verifies storyboard approval freshness through renderer preflight. These
 * tests exercise the public service boundary and keep approval file layout
 * hidden behind injected readers.
 */
import { describe, expect, it } from "vitest";

import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import type { ReadStoryboardApprovalResult, RenderIssueCode } from "../../src/render/index.js";
import {
  createFakeRenderApprovalReader,
  createStoryboardRendererDependenciesFixture,
  renderFixtureProjectId
} from "./fixtures/render-fixtures.js";

describe("renderer approval preflight", () => {
  it.each([
    [{ status: "missing", stage: "storyboard" } satisfies ReadStoryboardApprovalResult, "missing-storyboard-approval"],
    [{ status: "stale", stage: "storyboard" } satisfies ReadStoryboardApprovalResult, "stale-storyboard-approval"],
    [{ status: "invalidated", stage: "storyboard" } satisfies ReadStoryboardApprovalResult, "invalid-storyboard-approval"],
    [{ status: "superseded", stage: "storyboard" } satisfies ReadStoryboardApprovalResult, "superseded-storyboard-approval"]
  ])("blocks render preparation when storyboard approval is %s", async (approvalResult, expectedCode) => {
    const service = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture({
        approvalReader: createFakeRenderApprovalReader(approvalResult)
      })
    );

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("blocked");
    expect(preflight.blockingIssues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: expectedCode as RenderIssueCode,
          severity: "blocking"
        })
      ])
    );
  });
});
