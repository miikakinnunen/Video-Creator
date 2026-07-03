/**
 * Verifies the renderer service foundation through its public interface. These
 * tests protect empty read behavior before timeline validation, preflight, and
 * render execution tasks add richer behavior.
 */
import { describe, expect, it } from "vitest";

import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import { createStoryboardRendererDependenciesFixture, renderFixtureProjectId } from "./fixtures/render-fixtures.js";

describe("renderer service foundation", () => {
  it("constructs with injected dependencies and exposes no-render-attempt read state", async () => {
    const dependencies = createStoryboardRendererDependenciesFixture();
    const service = createStoryboardRendererService(dependencies);

    const status = await service.readStatus({ projectId: renderFixtureProjectId });
    const logs = await service.readLogs({ projectId: renderFixtureProjectId });
    const outputs = await service.discoverOutputs({ projectId: renderFixtureProjectId });

    expect(service.dependencies).toBe(dependencies);
    expect(status).toEqual({
      status: "none",
      blockingIssues: [],
      warnings: [],
      outputs: []
    });
    expect(logs).toEqual({
      status: "no-render-attempt",
      entries: []
    });
    expect(outputs).toEqual({
      status: "no-outputs-yet",
      outputs: []
    });
  });
});
