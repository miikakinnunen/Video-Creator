/**
 * Verifies preservation behavior around agent handoff setup failures. These
 * tests assert through public service calls that existing handoff files remain
 * untouched when an injected boundary fails.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createAgentSkillHandoffService } from "../../src/agent-handoff/agent-skill-handoff-service.js";
import { hashManifest } from "../../src/schemas/manifest-serialization.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import { createTempAgentHandoffProject } from "./helpers/temp-agent-handoff-project.js";

describe("agent handoff preservation", () => {
  it("keeps existing task files unchanged when manifest registration fails", async () => {
    const project = await createTempAgentHandoffProject();
    const manifest = createValidManifestFixture();
    const requestPath = join(project.projectPath, "agent-handoff", "tasks", project.request.taskId, "request.json");
    const before = await readFile(requestPath, "utf8");
    const service = createAgentSkillHandoffService({
      createId: () => "task-1",
      now: () => "2026-06-29T09:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest",
        loadProject: async () => ({
          status: "loaded",
          snapshot: {
            projectPath: project.projectPath,
            manifest,
            loadedVersion: {
              schemaVersion: manifest.schemaVersion,
              manifestHash: hashManifest(manifest)
            },
            lastValidManifest: manifest
          }
        }),
        registerArtifact: async () => {
          throw new Error("manifest write failed");
        }
      },
      fileReferences: {
        exists: async () => true
      }
    });

    try {
      await expect(
        service.ensureTaskWorkspace({
          projectId: "project-test",
          taskId: project.request.taskId
        })
      ).resolves.toEqual({
        status: "dependency-failed",
        dependency: "workspace.registerArtifact",
        message: "manifest write failed"
      });
      expect(await readFile(requestPath, "utf8")).toBe(before);
    } finally {
      await project.cleanup();
    }
  });
});
