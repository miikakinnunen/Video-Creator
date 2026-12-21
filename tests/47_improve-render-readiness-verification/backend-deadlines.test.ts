import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createProductionWorkflowService } from "../../src/production-workflow/production-workflow-service.js";
import { createProductionInspectionExecutor } from "../../src/render/production-inspection-executor.js";
import { createStoryboardRendererService } from "../../src/render/storyboard-renderer-service.js";
import {
  createStoryboardRendererDependenciesFixture,
  renderFixtureProjectId as projectId
} from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

const inspectionBudgetMs = 1_800_000;
const formerBudgetMs = 300_000;

afterEach(() => vi.useRealTimers());

describe("render readiness inspection deadlines", () => {
  it("can finish ready after five minutes with both fresh package checks", async () => {
    vi.useFakeTimers();
    const fixture = createStoryboardRendererDependenciesFixture();
    const readiness = vi.fn(fixture.packageReadinessReader!.checkReadiness);
    const approval = vi.fn(fixture.packageApprovalReader!.readApproval);
    const disk = vi.fn(async () => {
      await new Promise<void>(resolve => setTimeout(resolve, formerBudgetMs + 1_000));
      return fixture.disk.check({ projectId });
    });
    const renderer = createStoryboardRendererService({
      ...fixture,
      inspectionPolicy: { now: Date.now },
      packageReadinessReader: { checkReadiness: readiness },
      packageApprovalReader: { readApproval: approval },
      disk: { check: disk }
    });
    const observed = vi.fn();
    const result = renderer.readPreflight({ projectId }).then(observed);
    await vi.advanceTimersByTimeAsync(formerBudgetMs);
    const pendingAtFormerDeadline = observed.mock.calls.length === 0;
    await vi.advanceTimersByTimeAsync(1_000);
    await result;
    await renderer.shutdownInspections();

    expect(pendingAtFormerDeadline).toBe(true);
    expect(observed).toHaveBeenCalledWith(expect.objectContaining({ status: "ready", blockingIssues: [] }));
    expect(disk).toHaveBeenCalledTimes(1);
    expect(readiness).toHaveBeenCalledTimes(2);
    expect(approval).toHaveBeenCalledTimes(2);
  });

  it.each(["full", "narrow"])("returns typed %s workflow expiry at 30 minutes and retains sibling evidence", async mode => {
    vi.useFakeTimers();
    let release!: () => void;
    const pending = new Promise<never>((_resolve, reject) => {
      release = () => reject(new Error("Fixture finished"));
    });
    const workflow = createProductionWorkflowService({
      handoffs: { listTasks: () => pending },
      packages: { readState: async () => ({ status: "missing", projectId, recovery: "regenerate-render-package" }) }
    });
    const observed = vi.fn();
    const response = (mode === "full" ? workflow.read({ projectId }) : workflow.readPackageReadiness({ projectId })).then(observed);
    await vi.advanceTimersByTimeAsync(inspectionBudgetMs - 1);
    const stillChecking = observed.mock.calls.length === 0;
    await vi.advanceTimersByTimeAsync(1);
    release();
    await response;
    await workflow.shutdownReads?.();

    expect(stillChecking).toBe(true);
    expect(observed).toHaveBeenCalledWith(expect.objectContaining({
      projectId,
      packagePreview: expect.objectContaining({ state: "empty" }),
      packageHandoffs: expect.objectContaining({
        state: "unavailable", code: "inspection-timeout", check: "package-handoffs",
        budgetMs: inspectionBudgetMs, recovery: "retry-readiness-check"
      })
    }));
  });

  it("uses the supplied short deadline inside a real production worker", async () => {
    const workspaceRoot = await mkdtemp(join(tmpdir(), "readiness-worker-deadline-"));
    const executor = createProductionInspectionExecutor({ workspaceRoot });
    const fixture = createStoryboardRendererDependenciesFixture();
    const budgetMs = 1_000;
    const input = { projectId, budgetMs };
    const execution = executor.start(input, {
      progress: () => undefined,
      partial: () => undefined,
      checkTool: tool => tool === "disk" ? new Promise<never>(() => {}) : fixture[tool].check({ projectId })
    });
    let watchdog: ReturnType<typeof setTimeout> | undefined;
    try {
      const result = await Promise.race([
        execution.result,
        new Promise<never>((_resolve, reject) => {
          watchdog = setTimeout(() => reject(new Error("The worker did not report its short inspection deadline")), 6_000);
        })
      ]);
      expect(result).toMatchObject({
        status: "blocked",
        blockingIssues: expect.arrayContaining([
          expect.objectContaining({ code: "inspection-timeout", check: "disk", budgetMs })
        ])
      });
    } finally {
      clearTimeout(watchdog);
      await execution.stop();
      await rm(workspaceRoot, { recursive: true, force: true });
    }
  });
});
