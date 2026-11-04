/**
 * Verifies the durable asynchronous renderer lifecycle through the public
 * service boundary. Filesystem persistence and scheduling are injected so the
 * tests can observe caller-visible states without sleeps or a real encoder.
 */
import { afterEach, describe, expect, it } from "vitest";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  createProjectLocalRenderAttemptRepository,
  createStoryboardRendererService,
  type RenderAttemptRepository,
  type RenderAttemptScheduler,
  type RenderScheduledAttempt,
  type StoryboardRendererServiceDependencies
} from "../../src/index.js";
import {
  createStoryboardRendererDependenciesFixture,
  drainRenderer,
  renderFixtureProjectId
} from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

const temporaryPaths: string[] = [];

afterEach(async () => {
  await Promise.all(temporaryPaths.splice(0).map((path) => rm(path, { recursive: true, force: true })));
});

describe("durable asynchronous renderer lifecycle", () => {
  it("returns a queued attempt promptly and preserves it on a duplicate Start", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "renderer-durable-lifecycle-"));
    temporaryPaths.push(projectPath);
    const repository = createProjectLocalRenderAttemptRepository({
      projectLocator: { resolveProjectPath: async () => projectPath }
    });
    const scheduled: Array<{
      input: RenderScheduledAttempt;
      run: (input: RenderScheduledAttempt) => Promise<void>;
    }> = [];
    const scheduler: RenderAttemptScheduler = {
      schedule(input, run) {
        scheduled.push({ input, run });
      }
    };
    const durableDependencies = {
      ...createStoryboardRendererDependenciesFixture(),
      attemptRepository: repository,
      attemptScheduler: scheduler,
      runtimeOwner: {
        ownerId: "renderer-runtime-test",
        processId: 123,
        claimedAt: "2026-07-16T09:00:00.000Z",
        leaseUpdatedAt: "2026-07-16T09:00:00.000Z"
      }
    } as StoryboardRendererServiceDependencies;
    const service = createStoryboardRendererService(durableDependencies);

    const [first, duplicate] = await Promise.all([
      service.startRender({ projectId: renderFixtureProjectId }),
      service.startRender({ projectId: renderFixtureProjectId })
    ]);

    expect(first).toMatchObject({
      status: "started",
      attempt: { status: "queued", queuedAt: "2026-07-01T10:00:00.000Z" }
    });
    expect(duplicate).toMatchObject({
      status: "active-attempt",
      attempt: { attemptId: first.status === "started" ? first.attempt.attemptId : "", status: "queued" }
    });
    expect(scheduled).toHaveLength(1);
  });

  it("drives monotonic durable stages and chronological logs after the worker is drained", async () => {
    const dependencies = createStoryboardRendererDependenciesFixture();
    const transitions: string[] = [];
    const repository = recordingRepository(dependencies.attemptRepository, transitions);
    const service = createStoryboardRendererService({ ...dependencies, attemptRepository: repository });

    const started = await service.startRender({ projectId: renderFixtureProjectId });
    expect(started).toMatchObject({ status: "started", attempt: { status: "queued" } });

    await drainRenderer(service.dependencies);

    await expect(service.readStatus({ projectId: renderFixtureProjectId })).resolves.toMatchObject({
      status: "succeeded",
      attempt: { status: "succeeded", lastStage: "promoting" },
      outputs: [{ artifactId: "render-video-current" }]
    });
    await expect(service.readLogs({ projectId: renderFixtureProjectId })).resolves.toMatchObject({
      status: "available",
      entries: [
        { stage: "preparing" },
        { stage: "rendering" },
        { stage: "rendering", message: "render ok" },
        { stage: "inspecting" },
        { stage: "inspecting", message: expect.stringContaining("passed integrity") },
        { stage: "promoting" }
      ]
    });
    expect(transitions).toEqual(["preparing", "rendering", "inspecting", "promoting", "succeeded"]);
  });

  it("creates a separate exact-package retry and preserves the previous success after terminal failure", async () => {
    let executions = 0;
    const dependencies = createStoryboardRendererDependenciesFixture({
      commandExecutor: {
        async run() {
          executions += 1;
          return executions === 1
            ? { exitCode: 0, stdout: "first render ok", stderr: "" }
            : { exitCode: 2, stdout: "", stderr: "retry failed" };
        }
      }
    });
    const service = createStoryboardRendererService(dependencies);

    const first = await service.startRender({ projectId: renderFixtureProjectId });
    await drainRenderer(dependencies);
    const retry = await service.startRender({ projectId: renderFixtureProjectId });
    await drainRenderer(dependencies);

    expect(first).toMatchObject({ status: "started", attempt: { attemptId: "render-attempt-1", status: "queued" } });
    expect(retry).toMatchObject({ status: "started", attempt: { attemptId: "render-attempt-2", status: "queued" } });
    await expect(service.readStatus({ projectId: renderFixtureProjectId })).resolves.toMatchObject({
      status: "failed",
      attempt: {
        attemptId: "render-attempt-2",
        lastStage: "rendering",
        recovery: { action: "retry-exact-package" }
      },
      blockingIssues: [{ code: "hyperframes-render-failed" }],
      outputs: [{ artifactId: "render-video-current" }]
    });
    await expect(service.discoverOutputs({ projectId: renderFixtureProjectId })).resolves.toMatchObject({
      status: "available",
      outputs: [{ artifactId: "render-video-current" }],
      latestAttempt: { attemptId: "render-attempt-2", status: "failed" }
    });
  });

  it("fails before command execution when the approved package changes at the launch seam", async () => {
    let executionReads = 0;
    let preparing = false;
    let commandRuns = 0;
    const base = createStoryboardRendererDependenciesFixture();
    const dependencies = {
      ...base,
      attemptWorkspace: {
        async createAttemptWorkspace(input) {
          preparing = true;
          return base.attemptWorkspace.createAttemptWorkspace(input);
        }
      },
      executionInputReader: {
        async resolveExecutionInput(input: { readonly projectId: string }) {
          executionReads += 1;
          const result = await base.executionInputReader!.resolveExecutionInput(input);
          if (!preparing || result.status === "blocked") return result;
          return { status: "ready" as const, input: { ...result.input, packageHash: "sha256:changed-at-launch" } };
        }
      },
      commandExecutor: {
        async run() {
          commandRuns += 1;
          return { exitCode: 0, stdout: "unexpected", stderr: "" };
        }
      }
    } satisfies StoryboardRendererServiceDependencies;
    const service = createStoryboardRendererService(dependencies);

    await service.startRender({ projectId: renderFixtureProjectId });
    await drainRenderer(dependencies);

    expect(executionReads).toBe(4); // Two inspection passes, enqueue, then the changed launch input.
    expect(commandRuns).toBe(0);
    await expect(service.readStatus({ projectId: renderFixtureProjectId })).resolves.toMatchObject({
      status: "failed",
      attempt: { lastStage: "preparing", recovery: { action: "retry-exact-package" } },
      blockingIssues: [{ code: "stale-render-package" }]
    });
  });

  it("reconciles a foreign-owned non-terminal attempt without losing prior logs", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "renderer-restart-recovery-"));
    temporaryPaths.push(projectPath);
    const repository = createProjectLocalRenderAttemptRepository({
      projectLocator: { resolveProjectPath: async () => projectPath }
    });
    const pendingScheduler: RenderAttemptScheduler = { schedule() {} };
    const oldDependencies = {
      ...createStoryboardRendererDependenciesFixture(),
      attemptRepository: repository,
      attemptScheduler: pendingScheduler,
      runtimeOwner: {
        ownerId: "old-runtime",
        claimedAt: "2026-07-16T08:00:00.000Z",
        leaseUpdatedAt: "2026-07-16T08:00:00.000Z"
      }
    } satisfies StoryboardRendererServiceDependencies;
    const oldService = createStoryboardRendererService(oldDependencies);
    const started = await oldService.startRender({ projectId: renderFixtureProjectId });
    if (started.status !== "started") throw new Error("Expected queued restart fixture.");
    const claimed = await repository.claimAttempt({
      projectId: renderFixtureProjectId,
      attemptId: started.attempt.attemptId,
      expectedStatus: "queued",
      owner: oldDependencies.runtimeOwner
    });
    if (claimed.status !== "claimed") throw new Error("Expected claimed restart fixture.");
    await repository.transitionAttempt({
      projectId: renderFixtureProjectId,
      attemptId: started.attempt.attemptId,
      expectedStatuses: ["queued"],
      attempt: { ...claimed.attempt, status: "rendering", stage: "rendering", lastStage: "rendering" }
    });
    await repository.appendLog({
      projectId: renderFixtureProjectId,
      attemptId: started.attempt.attemptId,
      entry: { timestamp: "2026-07-16T08:01:00.000Z", stage: "rendering", level: "info", message: "Preserved log." }
    });

    const restartedService = createStoryboardRendererService({
      ...oldDependencies,
      runtimeOwner: {
        ownerId: "new-runtime",
        claimedAt: "2026-07-16T09:00:00.000Z",
        leaseUpdatedAt: "2026-07-16T09:00:00.000Z"
      }
    });

    await expect(restartedService.readStatus({ projectId: renderFixtureProjectId })).resolves.toMatchObject({
      status: "failed",
      attempt: {
        lastStage: "rendering",
        recovery: { action: "retry-exact-package" }
      },
      blockingIssues: [{ code: "render-attempt-interrupted" }]
    });
    await expect(restartedService.readLogs({ projectId: renderFixtureProjectId })).resolves.toMatchObject({
      entries: [
        { message: "Preserved log." },
        { level: "error", message: expect.stringContaining("interrupted at rendering") }
      ]
    });
  });
});

function recordingRepository(
  repository: RenderAttemptRepository,
  transitions: string[]
): RenderAttemptRepository {
  return {
    ...repository,
    async transitionAttempt(input) {
      transitions.push(input.attempt.status);
      return repository.transitionAttempt(input);
    }
  };
}
