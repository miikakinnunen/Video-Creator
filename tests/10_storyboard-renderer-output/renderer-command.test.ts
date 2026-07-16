/**
 * Verifies the minimal scriptable renderer command entry point. These tests
 * exercise public renderer commands without a browser UI, real HyperFrames
 * execution, or knowledge of project-local render file names.
 */
import { describe, expect, it } from "vitest";

import { runRenderCommand } from "../../src/entrypoint/render-command.js";
import { createStoryboardRendererDependenciesFixture, drainRenderer, renderFixtureProjectId } from "./fixtures/render-fixtures.js";

describe("renderer command entry point", () => {
  it("validates, preflights, starts, reads status, reads logs, and discovers outputs through structured commands", async () => {
    const dependencies = createStoryboardRendererDependenciesFixture();

    await expect(
      runRenderCommand({ command: "validate", dependencies, projectId: renderFixtureProjectId })
    ).resolves.toEqual(expect.objectContaining({ ok: true, code: "render-timeline-validated" }));
    await expect(
      runRenderCommand({ command: "preflight", dependencies, projectId: renderFixtureProjectId })
    ).resolves.toEqual(expect.objectContaining({ ok: true, code: "render-preflight-read" }));
    await expect(
      runRenderCommand({ command: "start", dependencies, projectId: renderFixtureProjectId })
    ).resolves.toEqual(expect.objectContaining({ ok: true, code: "render-started" }));
    await drainRenderer(dependencies);
    await expect(
      runRenderCommand({ command: "status", dependencies, projectId: renderFixtureProjectId })
    ).resolves.toEqual(
      expect.objectContaining({
        ok: true,
        code: "render-status-read",
        data: expect.objectContaining({ status: "succeeded" })
      })
    );
    await expect(
      runRenderCommand({ command: "logs", dependencies, projectId: renderFixtureProjectId })
    ).resolves.toEqual(
      expect.objectContaining({
        ok: true,
        code: "render-logs-read",
        data: expect.objectContaining({ status: "available" })
      })
    );
    await expect(
      runRenderCommand({ command: "outputs", dependencies, projectId: renderFixtureProjectId })
    ).resolves.toEqual(
      expect.objectContaining({
        ok: true,
        code: "render-outputs-discovered",
        data: expect.objectContaining({ status: "available" })
      })
    );
  });

  it("returns structured errors for missing and unknown commands", async () => {
    await expect(runRenderCommand()).resolves.toEqual({ ok: false, code: "command-not-provided" });
    await expect(
      runRenderCommand({
        command: "unknown",
        dependencies: createStoryboardRendererDependenciesFixture(),
        projectId: renderFixtureProjectId
      } as never)
    ).resolves.toEqual({
      ok: false,
      code: "command-not-recognized",
      data: { command: "unknown" }
    });
  });
});
