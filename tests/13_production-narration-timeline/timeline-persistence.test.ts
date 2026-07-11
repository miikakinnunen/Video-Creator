/** Verifies active/version persistence, preservation, registration, and invalidation. */
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

import { describe, expect, it } from "vitest";

import { createProductionTimelinePersistence } from "../../src/index.js";
import { createProductionTimelineFixture } from "./fixtures/timeline-fixtures.js";

describe("production timeline persistence", () => {
  it("versions valid timelines, preserves failures, and removes active authority on input change", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-timeline-"));
    const registrations: unknown[] = [];
    const unregistrations: unknown[] = [];
    let attempt = 0;
    try {
      const persistence = createProductionTimelinePersistence({
        now: () => "2026-07-11T20:00:00.000Z",
        createAttemptId: () => `attempt-${++attempt}`,
        projectLocator: { resolve: async () => ({ status: "ready", projectPath }) },
        registry: {
          registerActive: async (input) => {
            registrations.push(input);
          },
          unregisterActive: async (input) => {
            unregistrations.push(input);
          }
        }
      });
      const firstCandidate = createProductionTimelineFixture({ version: undefined, versionHistory: [] });
      const first = await persistence.save({ projectId: "project-timeline", timeline: firstCandidate });
      expect(first).toEqual(expect.objectContaining({ status: "saved", timeline: expect.objectContaining({ version: expect.objectContaining({ version: 1 }) }) }));
      if (first.status !== "saved") throw new Error("expected first timeline save");
      expect(registrations).toEqual([
        expect.objectContaining({
          projectId: "project-timeline",
          artifactId: "production-timeline",
          path: "artifacts/production-timeline/active.json",
          version: 1
        })
      ]);

      const second = await persistence.save({
        projectId: "project-timeline",
        timeline: { ...firstCandidate, inputs: { ...firstCandidate.inputs, narration: { ...firstCandidate.inputs.narration, hash: "sha256:narration-v2" } } }
      });
      expect(second.status).toBe("saved");
      if (second.status !== "saved") throw new Error("expected second timeline save");
      expect(second.timeline.versionHistory.map((version) => ({ version: version.version, active: version.active }))).toEqual([
        { version: 1, active: false },
        { version: 2, active: true }
      ]);
      expect(await readdir(join(projectPath, "artifacts/production-timeline/versions"))).toEqual(["v1.json", "v2.json"]);
      const activePath = join(projectPath, "artifacts/production-timeline/active.json");
      const activeBeforeFailure = await readFile(activePath, "utf8");

      const rejected = await persistence.save({
        projectId: "project-timeline",
        timeline: { ...firstCandidate, schemaVersion: 999 } as never
      });
      expect(rejected).toEqual(
        expect.objectContaining({
          status: "invalid",
          previousValidVersion: expect.objectContaining({ version: 2 }),
          issues: expect.arrayContaining([expect.objectContaining({ code: "unsupported-schema-version" })])
        })
      );
      await expect(readFile(activePath, "utf8")).resolves.toBe(activeBeforeFailure);
      expect(await readdir(join(projectPath, "artifacts/production-timeline/failed-attempts"))).toEqual(["attempt-1.json"]);

      const invalidated = await persistence.invalidate({
        projectId: "project-timeline",
        changedInput: "narration",
        previousHash: "sha256:narration-v2",
        currentHash: "sha256:narration-v3"
      });
      expect(invalidated).toEqual(expect.objectContaining({ status: "stale", version: expect.objectContaining({ version: 2 }) }));
      expect(unregistrations).toEqual([{ projectId: "project-timeline", artifactIds: ["production-timeline"] }]);
      const stale = JSON.parse(await readFile(join(projectPath, "artifacts/production-timeline/stale.json"), "utf8"));
      expect(stale).toMatchObject({ changedInput: "narration", previousHash: "sha256:narration-v2", currentHash: "sha256:narration-v3" });
      await expect(readFile(activePath, "utf8")).resolves.toBe(activeBeforeFailure);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });
});
