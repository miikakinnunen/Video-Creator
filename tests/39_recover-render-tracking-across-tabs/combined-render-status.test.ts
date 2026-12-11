import { describe, expect, it, vi } from "vitest";

import { createLocalShellServer, type LocalShellServerDependencies } from "../../src/backend/server.js";
import {
  createStoryboardRendererService,
  type ReadRenderAttemptRepositoryResult,
  type RenderAttemptSummary,
  type RenderIssue
} from "../../src/index.js";
import {
  createStoryboardRendererDependenciesFixture,
  renderFixtureProjectId as projectId
} from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

const route = `/api/projects/${projectId}/render/status`;
const attempt = { attemptId: "attempt-1", status: "failed" } satisfies RenderAttemptSummary;
const issue = {
  code: "corrupt-render-attempt",
  severity: "blocking",
  message: "Recover the current attempt record."
} satisfies RenderIssue;

const cases = [
  { current: { status: "available", attempt }, expected: { status: "failed", attempt } },
  { current: { status: "none" }, expected: { status: "none" } },
  { current: { status: "recovery", issue }, expected: { status: "blocked", blockingIssues: [issue] } }
] satisfies { current: ReadRenderAttemptRepositoryResult; expected: { status: string } & Record<string, unknown> }[];

const shellDependencies: LocalShellServerDependencies = {
  workspace: { capability: "project-workspace-manifest", discoverProjects: async () => ({ projects: [], invalidProjects: [] }) },
  providerConfiguration: {
    loadSelections: async () => ({}) as never,
    selectProvider: async () => ({}) as never,
    validateConfiguration: async () => ({}) as never
  }
};

function createRenderer(current: ReadRenderAttemptRepositoryResult) {
  const dependencies = createStoryboardRendererDependenciesFixture();
  const discoverOutputs = vi.fn(async () => ({ status: "no-outputs-yet" as const, outputs: [] }));
  const renderer = createStoryboardRendererService({
    ...dependencies,
    attemptRepository: { ...dependencies.attemptRepository, readCurrent: async () => current },
    outputDiscovery: { discoverOutputs }
  });
  return { renderer, discoverOutputs };
}

describe("existing combined render status", () => {
  it.each(cases)("includes output discovery on service outcome $expected.status", async ({ current, expected }) => {
    const { renderer, discoverOutputs } = createRenderer(current);
    await expect(renderer.readStatus({ projectId })).resolves.toMatchObject({ ...expected, outputs: [] });
    expect(discoverOutputs).toHaveBeenCalledExactlyOnceWith({ projectId });
  });

  it.each(cases)("returns service outcome $expected.status over HTTP", async ({ current, expected }) => {
    const { renderer } = createRenderer(current);
    const server = createLocalShellServer({ ...shellDependencies, renderer });
    try {
      const response = await server.inject({ method: "GET", url: route });
      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({ ...expected, outputs: [] });
    } finally {
      await server.close();
    }
  });

  it("reports HTTP unavailability when the shell has no renderer", async () => {
    const server = createLocalShellServer(shellDependencies);
    try {
      const response = await server.inject({ method: "GET", url: route });
      expect(response.statusCode).toBe(503);
      expect(response.json()).toMatchObject({ status: "unavailable", code: "renderer-unavailable" });
    } finally {
      await server.close();
    }
  });
});
