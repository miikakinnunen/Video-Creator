/**
 * Verifies package-level renderer exports. These tests protect the public
 * import surface without retesting preflight aggregation, render execution,
 * or backend route behavior.
 */
import { describe, expect, it } from "vitest";

import {
  createStoryboardRendererService,
  renderAttemptStatuses,
  renderIssueCodes,
  renderIssueSeverities,
  renderOutputDiscoveryStatuses,
  renderSchemaVersion,
  renderStageNames,
  renderToolAvailabilityStatuses,
  storyboardRendererCapability
} from "../../src/index.js";
import type { RenderIssue, RenderPreflightResult, StoryboardRendererService } from "../../src/index.js";
import { createStoryboardRendererDependenciesFixture } from "./fixtures/render-fixtures.js";

describe("renderer public exports", () => {
  it("exports renderer constants, public types, and service constructor from the package entry point", async () => {
    const service: StoryboardRendererService = createStoryboardRendererService(
      createStoryboardRendererDependenciesFixture()
    );
    const issue: RenderIssue = {
      code: "missing-asset",
      severity: "blocking",
      sceneId: "scene-1",
      assetId: "asset-missing",
      message: "A required storyboard asset is missing."
    };
    const preflight: RenderPreflightResult = {
      status: "blocked",
      requiredAssetIds: ["asset-missing"],
      subtitleArtifactRefs: [],
      blockingIssues: [issue],
      warnings: [],
      tools: []
    };

    expect(storyboardRendererCapability).toBe("storyboard-renderer-output");
    expect(renderSchemaVersion).toBe(1);
    expect(renderAttemptStatuses).toEqual(["none", "preparing", "rendering", "succeeded", "failed", "blocked"]);
    expect(renderStageNames).toEqual(["preflight", "composition", "hyperframes", "ffmpeg", "promotion"]);
    expect(renderIssueSeverities).toEqual(["blocking", "warning"]);
    expect(renderToolAvailabilityStatuses).toEqual(["available", "unavailable", "unknown"]);
    expect(renderOutputDiscoveryStatuses).toEqual(["available", "no-outputs-yet"]);
    expect(renderIssueCodes).toContain("missing-asset");
    expect(preflight.blockingIssues[0].code).toBe("missing-asset");
    expect(service.capability).toBe(storyboardRendererCapability);
  });
});
