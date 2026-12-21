import { describe, expect, it } from "vitest";

import { createLocalShellServer } from "../../src/backend/server.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import { createStoryboardRendererService, type RenderAttemptSummary, type RenderIssue } from "../../src/index.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import {
  createStoryboardRendererDependenciesFixture,
  renderFixtureNow,
  renderFixtureProjectId as projectId
} from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

function route(id: string) {
  return `/api/projects/${id}/render/attempt-observation`;
}

describe("current render attempt observation", () => {
  it("serves no attempt, live evidence and durable terminal evidence through the default backend", async () => {
    const workspace = await createTempWorkspace();
    const dependencies = createLocalShellServerDependencies({ workspaceRoot: workspace.rootPath, environment: {} });
    const server = createLocalShellServer(dependencies);
    try {
      const project = await dependencies.workspace.createProject?.({ source: { kind: "topic", value: "Attempt observation" } });
      const runtime = dependencies.renderer?.dependencies;
      if (project === undefined || runtime === undefined) throw new Error("Missing default render runtime.");
      const input = { projectId: project.projectId };
      const address = await server.listen({ host: "127.0.0.1", port: 0 });
      const read = async () => {
        const response = await fetch(address + route(input.projectId));
        expect(response.status).toBe(200);
        return response.json();
      };

      await expect(read()).resolves.toEqual({ status: "none", ...input });
      const active = {
        attemptId: "attempt-live", status: "rendering", stage: "rendering",
        queuedAt: renderFixtureNow, startedAt: renderFixtureNow
      } satisfies RenderAttemptSummary;
      const stored = { ...active, runtimeOwner: runtime.runtimeOwner };
      expect(await runtime.attemptRepository.createAttempt({ ...input, attempt: stored })).toMatchObject({ status: "created" });
      await expect(read()).resolves.toEqual({ status: "available", ...input, attempt: active });

      const terminal = { ...active, status: "succeeded", lastStage: "promoting", completedAt: renderFixtureNow } as const;
      await runtime.attemptRepository.transitionAttempt({
        ...input, attemptId: active.attemptId, expectedStatuses: ["rendering"],
        attempt: { ...terminal, runtimeOwner: runtime.runtimeOwner, successfulOutputs: [] }
      });
      await expect(read()).resolves.toEqual({ status: "available", ...input, attempt: terminal });
    } finally {
      await server.close();
      await workspace.cleanup();
    }
  });

  it("returns blocked recovery evidence without reporting a last-known attempt as current", async () => {
    const workspace = await createTempWorkspace();
    const fixture = createStoryboardRendererDependenciesFixture();
    const issue = {
      code: "corrupt-render-attempt", severity: "blocking", message: "Recover the current attempt record."
    } satisfies RenderIssue;
    const renderer = createStoryboardRendererService({
      ...fixture,
      attemptRepository: {
        ...fixture.attemptRepository,
        readCurrent: async () => ({
          status: "recovery", issue, attemptId: "attempt-blocked",
          lastKnownAttempt: { attemptId: "attempt-old", status: "failed" }
        })
      }
    });
    const server = createLocalShellServer(createLocalShellServerDependencies({
      workspaceRoot: workspace.rootPath, environment: {}, renderer
    }));
    try {
      const response = await server.inject({ method: "GET", url: route(projectId) });
      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual({ projectId, status: "blocked", issue, attemptId: "attempt-blocked" });
    } finally {
      await server.close();
      await workspace.cleanup();
    }
  });

  it("uses the existing restart repair and exposes the durably interrupted attempt", async () => {
    const workspace = await createTempWorkspace();
    const dependencies = createLocalShellServerDependencies({ workspaceRoot: workspace.rootPath, environment: {} });
    const server = createLocalShellServer(dependencies);
    try {
      const project = await dependencies.workspace.createProject?.({ source: { kind: "topic", value: "Render restart" } });
      const runtime = dependencies.renderer?.dependencies;
      if (project === undefined || runtime === undefined) throw new Error("Missing default render runtime.");
      const input = { projectId: project.projectId, attemptId: "attempt-interrupted" };
      await runtime.attemptRepository.createAttempt({
        projectId: input.projectId,
        attempt: {
          attemptId: input.attemptId, status: "rendering", stage: "rendering",
          runtimeOwner: { ownerId: "previous-runtime", claimedAt: renderFixtureNow, leaseUpdatedAt: renderFixtureNow }
        }
      });
      const response = await server.inject({ method: "GET", url: route(input.projectId) });
      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({
        status: "available", projectId: input.projectId,
        attempt: {
          attemptId: input.attemptId, status: "failed", lastStage: "rendering",
          blockingIssues: [{ code: "render-attempt-interrupted" }],
          recovery: { action: "retry-exact-package" }
        }
      });
      await expect(runtime.attemptRepository.readCurrent(input)).resolves.toMatchObject({
        status: "available", attempt: { attemptId: input.attemptId, status: "failed" }
      });
      const repeated = await server.inject({ method: "GET", url: route(input.projectId) });
      expect(repeated.statusCode).toBe(200);
      expect(repeated.json()).toEqual(response.json());
      await expect(runtime.attemptRepository.readLogs(input)).resolves.toMatchObject([
        { level: "error", message: expect.stringContaining("interrupted at rendering") }
      ]);
    } finally {
      await server.close();
      await workspace.cleanup();
    }
  });

  it("returns typed project-scoped unavailability when the renderer is omitted", async () => {
    const workspace = await createTempWorkspace();
    const server = createLocalShellServer(createLocalShellServerDependencies({
      workspaceRoot: workspace.rootPath, environment: {}, renderer: null
    }));
    try {
      const response = await server.inject({ method: "GET", url: route(projectId) });
      expect(response.statusCode).toBe(503);
      expect(response.json()).toMatchObject({ projectId, status: "unavailable", code: "renderer-unavailable" });
    } finally {
      await server.close();
      await workspace.cleanup();
    }
  });
});
