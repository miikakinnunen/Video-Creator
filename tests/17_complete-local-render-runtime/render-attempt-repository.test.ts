/** Exercises durable attempt persistence through the root public boundary. */
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  createProjectLocalRenderAttemptRepository,
  type RenderAttemptSummary
} from "../../src/index.js";
import {
  createChronologicalRenderLogFixtures,
  createDurableRenderAttemptFixture,
  renderRuntimeFixtureProjectId
} from "./fixtures/render-runtime-fixtures.js";

describe("project-local render-attempt repository", () => {
  it("persists isolated attempts and returns them current-first after restart", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-render-attempts-"));
    try {
      const repository = createRepository(projectPath);
      const first = attempt("queued", "attempt-1");
      await expect(repository.createAttempt({ projectId: renderRuntimeFixtureProjectId, attempt: first })).resolves.toEqual({
        status: "created",
        attempt: first
      });
      const succeeded = { ...first, status: "succeeded" as const, completedAt: "2026-07-16T09:00:08.000Z" };
      await repository.transitionAttempt({
        projectId: renderRuntimeFixtureProjectId,
        attemptId: first.attemptId,
        expectedStatuses: ["queued"],
        attempt: succeeded
      });
      const second = attempt("failed", "attempt-2");
      await repository.createAttempt({ projectId: renderRuntimeFixtureProjectId, attempt: second });

      const restarted = createRepository(projectPath);
      await expect(restarted.readCurrent({ projectId: renderRuntimeFixtureProjectId })).resolves.toEqual({
        status: "available",
        attempt: second
      });
      await expect(restarted.listAttempts({ projectId: renderRuntimeFixtureProjectId })).resolves.toEqual([second, succeeded]);
      await expect(restarted.readAttempt({
        projectId: renderRuntimeFixtureProjectId,
        attemptId: first.attemptId
      })).resolves.toEqual({ status: "available", attempt: succeeded });
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("returns the existing active attempt instead of creating an overlapping attempt", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-render-attempts-"));
    try {
      const repository = createRepository(projectPath);
      const active = attempt("queued", "attempt-active");
      await repository.createAttempt({ projectId: renderRuntimeFixtureProjectId, attempt: active });

      await expect(repository.createAttempt({
        projectId: renderRuntimeFixtureProjectId,
        attempt: attempt("queued", "attempt-overlap")
      })).resolves.toEqual({ status: "active-attempt", attempt: active });
      await expect(repository.listAttempts({ projectId: renderRuntimeFixtureProjectId })).resolves.toEqual([active]);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("appends attempt-scoped logs in chronological call order", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-render-attempts-"));
    try {
      const repository = createRepository(projectPath);
      const current = attempt("queued", "attempt-logs");
      await repository.createAttempt({ projectId: renderRuntimeFixtureProjectId, attempt: current });
      const logs = createChronologicalRenderLogFixtures();

      for (const entry of logs) {
        await repository.appendLog({
          projectId: renderRuntimeFixtureProjectId,
          attemptId: current.attemptId,
          entry: entry as never
        });
      }

      await expect(repository.readLogs({
        projectId: renderRuntimeFixtureProjectId,
        attemptId: current.attemptId
      })).resolves.toEqual(logs);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });
});

function createRepository(projectPath: string) {
  return createProjectLocalRenderAttemptRepository({
    projectLocator: {
      async resolveProjectPath(input) {
        return input.projectId === renderRuntimeFixtureProjectId ? projectPath : undefined;
      }
    }
  });
}

function attempt(status: "queued" | "failed", attemptId: string): RenderAttemptSummary {
  return createDurableRenderAttemptFixture(status, { attemptId }) as unknown as RenderAttemptSummary;
}
