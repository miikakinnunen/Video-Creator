/** Verifies atomic versioning, idempotency, preservation, registration, and recovery. */
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createVisualMaterializationPersistence } from "../../src/index.js";

const now = "2026-07-14T15:00:00.000Z";
const storyboardHash = `sha256:${"a".repeat(64)}`;

function candidate(message = "Needs a visual") {
  return {
    schemaVersion: 1,
    projectId: "project-test",
    generator: { service: "visual-materialization", version: "1" },
    storyboard: {
      artifactId: "storyboard",
      artifactVersion: 4,
      artifactHash: storyboardHash,
      approvalId: "approval-storyboard-4",
      approvedAt: now
    },
    entries: [
      {
        sceneId: "scene-1",
        requirementId: "visual-scene-1",
        status: "unresolved",
        issue: { code: "fulfillment-required", message, recovery: "resolve-visual-requirement" }
      }
    ],
    versionHistory: [],
    createdAt: now,
    updatedAt: now
  } as const;
}

describe("visual materialization persistence", () => {
  it("writes atomic active/version state, increments meaningful changes, and registers active authority", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-materialization-"));
    const registrations: unknown[] = [];
    try {
      const persistence = createVisualMaterializationPersistence({
        now: () => now,
        createAttemptId: () => "attempt-unused",
        projectLocator: { resolve: async () => ({ status: "ready", projectPath }) },
        registry: { registerActive: async (input) => void registrations.push(input) }
      });

      const first = await persistence.save({ projectId: "project-test", materialization: candidate() });
      expect(first).toEqual(expect.objectContaining({ status: "saved", materialization: expect.objectContaining({ version: expect.objectContaining({ version: 1 }) }) }));
      const second = await persistence.save({ projectId: "project-test", materialization: candidate("Use an approved capture") });
      expect(second).toEqual(expect.objectContaining({ status: "saved", materialization: expect.objectContaining({ version: expect.objectContaining({ version: 2 }) }) }));
      if (second.status !== "saved") throw new Error("expected saved materialization");

      expect(second.materialization.versionHistory.map(({ version, active }) => ({ version, active }))).toEqual([
        { version: 1, active: false },
        { version: 2, active: true }
      ]);
      expect(await readdir(join(projectPath, "artifacts/visual-materialization/versions"))).toEqual(["v1.json", "v2.json"]);
      expect(await readdir(join(projectPath, "artifacts/visual-materialization"))).not.toContain("active.json.partial");
      expect(registrations).toEqual([
        expect.objectContaining({ projectId: "project-test", artifactId: "visual-materialization", path: "artifacts/visual-materialization/active.json", version: 1 }),
        expect.objectContaining({ projectId: "project-test", artifactId: "visual-materialization", path: "artifacts/visual-materialization/active.json", version: 2 })
      ]);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("returns unchanged for an identical meaningful save without another version or registration", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-materialization-"));
    let registrations = 0;
    try {
      const persistence = createVisualMaterializationPersistence({
        now: () => now,
        createAttemptId: () => "attempt-unused",
        projectLocator: { resolve: async () => ({ status: "ready", projectPath }) },
        registry: { registerActive: async () => void (registrations += 1) }
      });
      await persistence.save({ projectId: "project-test", materialization: candidate() });
      const unchanged = await persistence.save({
        projectId: "project-test",
        materialization: { ...candidate(), createdAt: "2026-07-14T16:00:00.000Z", updatedAt: "2026-07-14T16:00:00.000Z" }
      });

      expect(unchanged).toEqual(expect.objectContaining({ status: "unchanged", materialization: expect.objectContaining({ version: expect.objectContaining({ version: 1 }) }) }));
      expect(await readdir(join(projectPath, "artifacts/visual-materialization/versions"))).toEqual(["v1.json"]);
      expect(registrations).toBe(1);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("preserves the previous active state and records invalid or failed updates", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-materialization-"));
    let failRegistration = false;
    let attempt = 0;
    try {
      const persistence = createVisualMaterializationPersistence({
        now: () => now,
        createAttemptId: () => `attempt-${++attempt}`,
        projectLocator: { resolve: async () => ({ status: "ready", projectPath }) },
        registry: {
          registerActive: async () => {
            if (failRegistration) throw new Error("injected registration failure");
          }
        }
      });
      await persistence.save({ projectId: "project-test", materialization: candidate() });
      const activePath = join(projectPath, "artifacts/visual-materialization/active.json");
      const activeBeforeFailure = await readFile(activePath, "utf8");

      const invalid = await persistence.save({ projectId: "project-test", materialization: { ...candidate(), schemaVersion: 99 } as never });
      expect(invalid).toEqual(
        expect.objectContaining({
          status: "invalid",
          previousValidVersion: expect.objectContaining({ version: 1 }),
          issues: expect.arrayContaining([expect.objectContaining({ code: "unsupported-schema-version" })])
        })
      );
      failRegistration = true;
      const failed = await persistence.save({ projectId: "project-test", materialization: candidate("Changed candidate") });
      expect(failed).toEqual(expect.objectContaining({ status: "failed", previousValidVersion: expect.objectContaining({ version: 1 }) }));
      await expect(readFile(activePath, "utf8")).resolves.toBe(activeBeforeFailure);
      expect(await readdir(join(projectPath, "artifacts/visual-materialization/versions"))).toEqual(["v1.json"]);
      expect(await readdir(join(projectPath, "artifacts/visual-materialization/failed-attempts"))).toEqual(["attempt-1.json", "attempt-2.json"]);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("detects externally changed active content and recovers from the latest valid version", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-materialization-"));
    try {
      const persistence = createVisualMaterializationPersistence({
        now: () => now,
        createAttemptId: () => "attempt-recovery",
        projectLocator: { resolve: async () => ({ status: "ready", projectPath }) },
        registry: { registerActive: async () => undefined }
      });
      await persistence.save({ projectId: "project-test", materialization: candidate() });
      await persistence.save({ projectId: "project-test", materialization: candidate("Version two") });
      const activePath = join(projectPath, "artifacts/visual-materialization/active.json");
      const tampered = JSON.parse(await readFile(activePath, "utf8"));
      tampered.entries[0].issue.message = "Externally changed without a matching hash";
      await writeFile(activePath, `${JSON.stringify(tampered, null, 2)}\n`, "utf8");

      expect(await persistence.read({ projectId: "project-test" })).toEqual(
        expect.objectContaining({ status: "invalid", issues: expect.arrayContaining([expect.objectContaining({ code: "materialization-hash-mismatch" })]) })
      );
      const recovered = await persistence.save({ projectId: "project-test", materialization: candidate("Recovered version three") });
      expect(recovered).toEqual(expect.objectContaining({ status: "saved", materialization: expect.objectContaining({ version: expect.objectContaining({ version: 3 }) }) }));
      expect(await readdir(join(projectPath, "artifacts/visual-materialization/versions"))).toEqual(["v1.json", "v2.json", "v3.json"]);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });
});
