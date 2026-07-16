/** Verifies recovery and layout hiding through durable public boundaries. */
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  createDurableRenderOutputDiscovery,
  createProjectLocalRenderAttemptRepository,
  renderVideoArtifactId,
  type RenderAttemptSummary,
  type RenderOutputSummary
} from "../../src/index.js";
import {
  createDurableRenderAttemptFixture,
  createPreviousSuccessfulRenderOutputFixture,
  renderRuntimeFixtureProjectId
} from "./fixtures/render-runtime-fixtures.js";

describe("render-attempt recovery", () => {
  it("returns typed recovery for corrupt and partial current state", async () => {
    const projectPath = await tempProject();
    try {
      const repository = createRepository(projectPath);
      const corrupt = attempt("failed", "attempt-corrupt");
      await repository.createAttempt({ projectId: renderRuntimeFixtureProjectId, attempt: corrupt });
      await writeFile(statePath(projectPath, corrupt.attemptId), "{not-json\n", "utf8");

      await expect(repository.readCurrent({ projectId: renderRuntimeFixtureProjectId })).resolves.toEqual({
        status: "recovery",
        attemptId: corrupt.attemptId,
        issue: expect.objectContaining({ code: "corrupt-render-attempt", severity: "blocking" })
      });

      await rm(projectPath, { recursive: true, force: true });
      await mkdir(join(projectPath, "artifacts/render/attempts"), { recursive: true });
      const partial = attempt("failed", "attempt-partial");
      await repository.createAttempt({ projectId: renderRuntimeFixtureProjectId, attempt: partial });
      await rm(statePath(projectPath, partial.attemptId));
      await writeFile(`${statePath(projectPath, partial.attemptId)}.partial`, "{\"schemaVersion\":1", "utf8");
      await expect(repository.readCurrent({ projectId: renderRuntimeFixtureProjectId })).resolves.toEqual({
        status: "recovery",
        attemptId: partial.attemptId,
        issue: expect.objectContaining({ code: "corrupt-render-attempt" })
      });
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("retains current-first ordering independent of attempt timestamps", async () => {
    const projectPath = await tempProject();
    try {
      const repository = createRepository(projectPath);
      const first = attempt("failed", "attempt-first", { completedAt: "2026-07-16T10:00:00.000Z" });
      const second = attempt("failed", "attempt-second", { completedAt: "2026-07-16T08:00:00.000Z" });
      await repository.createAttempt({ projectId: renderRuntimeFixtureProjectId, attempt: first });
      await repository.createAttempt({ projectId: renderRuntimeFixtureProjectId, attempt: second });

      await expect(repository.listAttempts({ projectId: renderRuntimeFixtureProjectId })).resolves.toEqual([second, first]);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("keeps prior registered success readable when the latest retry record is corrupt", async () => {
    const projectPath = await tempProject();
    try {
      const repository = createRepository(projectPath);
      const output = createPreviousSuccessfulRenderOutputFixture() as unknown as RenderOutputSummary;
      const succeeded = attempt("succeeded", "attempt-success", { successfulOutputs: [output] });
      const retry = attempt("failed", "attempt-corrupt-retry");
      await repository.createAttempt({ projectId: renderRuntimeFixtureProjectId, attempt: succeeded });
      await repository.createAttempt({ projectId: renderRuntimeFixtureProjectId, attempt: retry });
      await writeFile(statePath(projectPath, retry.attemptId), "broken", "utf8");

      const discovery = createDurableRenderOutputDiscovery({
        attemptRepository: repository,
        workspace: {
          loadProject: async () => ({
            status: "loaded",
            snapshot: {
              projectPath,
              manifest: {
                artifacts: {
                  [renderVideoArtifactId]: { artifactId: renderVideoArtifactId, type: "render-video", path: output.artifactRef }
                }
              }
            }
          }) as never
        }
      });

      await expect(discovery.discoverOutputs({ projectId: renderRuntimeFixtureProjectId })).resolves.toMatchObject({
        status: "available",
        outputs: [{
          ...output,
          subtitleArtifactRefs: [],
          attemptId: "attempt-success",
          candidateClassification: "technical-render",
          qualityAssessment: { currency: "not-assessed", candidateClassification: "technical-render" }
        }]
      });
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("does not expose private resolved member paths in public attempt reads", async () => {
    const projectPath = await tempProject();
    try {
      const repository = createRepository(projectPath);
      const stored = attempt("failed", "attempt-layout-hidden");
      await repository.createAttempt({ projectId: renderRuntimeFixtureProjectId, attempt: stored });

      const read = await repository.readCurrent({ projectId: renderRuntimeFixtureProjectId });
      expect(JSON.stringify(read)).not.toContain("resolvedProjectPath");
      expect(JSON.stringify(read)).not.toContain("/workspace/project");
      expect(JSON.stringify(read)).not.toContain(projectPath);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });
});

async function tempProject(): Promise<string> {
  const path = await mkdtemp(join(tmpdir(), "video-creator-render-recovery-"));
  await mkdir(join(path, "artifacts/render/attempts"), { recursive: true });
  return path;
}

function createRepository(projectPath: string) {
  return createProjectLocalRenderAttemptRepository({ projectLocator: { resolveProjectPath: async () => projectPath } });
}

function attempt(
  status: "succeeded" | "failed",
  attemptId: string,
  overrides: Record<string, unknown> = {}
): RenderAttemptSummary {
  return createDurableRenderAttemptFixture(status, { attemptId, ...overrides }) as unknown as RenderAttemptSummary;
}

function statePath(projectPath: string, attemptId: string): string {
  return join(projectPath, "artifacts/render/attempts", encodeURIComponent(attemptId), "state.json");
}
