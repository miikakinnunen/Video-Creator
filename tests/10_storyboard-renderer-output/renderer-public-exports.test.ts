/**
 * Verifies package-level renderer exports. These tests protect the public
 * import surface without retesting preflight aggregation, render execution,
 * or backend route behavior.
 */
import { describe, expect, it } from "vitest";

import {
  createStoryboardRendererService,
  renderActiveAttemptStatuses,
  renderAttemptStatuses,
  renderIssueCodes,
  renderIssueSeverities,
  renderOutputDiscoveryStatuses,
  renderRecoveryActions,
  renderSchemaVersion,
  renderStageNames,
  renderToolAvailabilityStatuses,
  renderTerminalAttemptStatuses,
  storyboardRendererCapability
} from "../../src/index.js";
import type {
  RenderAttemptRepository,
  RenderAttemptScheduler,
  RenderIssue,
  RenderPreflightResult,
  StoryboardRendererService
} from "../../src/index.js";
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
    expect(renderAttemptStatuses).toEqual([
      "none", "queued", "preparing", "rendering", "inspecting", "promoting", "succeeded", "failed", "cancelled", "blocked"
    ]);
    expect(renderActiveAttemptStatuses).toEqual(["queued", "preparing", "rendering", "inspecting", "promoting"]);
    expect(renderTerminalAttemptStatuses).toEqual(["succeeded", "failed", "cancelled"]);
    expect(renderStageNames).toEqual([
      "preflight", "preparing", "composition", "rendering", "hyperframes", "inspecting", "ffmpeg", "promoting", "promotion"
    ]);
    expect(renderRecoveryActions).toEqual(["retry-exact-package", "inspect-attempt-logs"]);
    expect(renderIssueSeverities).toEqual(["blocking", "warning"]);
    expect(renderToolAvailabilityStatuses).toEqual(["available", "unavailable", "unknown"]);
    expect(renderOutputDiscoveryStatuses).toEqual(["available", "no-outputs-yet"]);
    expect(renderIssueCodes).toContain("missing-asset");
    expect(preflight.blockingIssues[0].code).toBe("missing-asset");
    expect(service.capability).toBe(storyboardRendererCapability);

    const repository = {} as RenderAttemptRepository;
    const scheduler = {} as RenderAttemptScheduler;
    expect(repository).toBeDefined();
    expect(scheduler).toBeDefined();
  });
});
