import { describe, expect, it } from "vitest";

import {
  createResearchScriptStoryboardArtifactService,
  runArtifactCommand,
  type VisualRequirement
} from "../../src/index.js";
import type {
  ArtifactHandoffResultReader,
  ArtifactSourceCollectionReader,
  ResearchScriptStoryboardArtifactDependencies
} from "../../src/artifacts/research-script-storyboard-artifact-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";

describe("structured visual requirement artifact operations", () => {
  it("imports schema 3 and atomically persists a structured scene requirement edit through public boundaries", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-visual-requirement-edit",
        now: () => "2026-07-13T18:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: { kind: "topic", value: "Structured visual edit" }
      });
      const dependencies = createDependencies({ workspace: workspaceService });
      const service = createResearchScriptStoryboardArtifactService(dependencies);
      const imported = await service.importArtifactSet({
        projectId: project.projectId,
        artifactSet: createArtifactSetFixture({ projectId: project.projectId, version: undefined, versionHistory: [] })
      });
      expect(imported.status).toBe("imported");
      if (imported.status !== "imported") throw new Error("expected schema 3 import to succeed");

      const replacement: VisualRequirement = {
        requirementId: "visual-scene-1-title",
        kind: "typography-only",
        brief: "Use a restrained title card.",
        text: "Transit budget vote"
      };
      const edited = await runArtifactCommand({
        command: "edit",
        dependencies,
        projectId: project.projectId,
        edit: {
          field: "storyboard_scene_visual_requirement",
          artifactKind: "storyboard",
          path: "scene-1",
          value: replacement
        }
      });

      expect(edited).toMatchObject({
        ok: true,
        code: "artifact-set-edited",
        data: {
          status: "edited",
          artifactSet: {
            schemaVersion: 3,
            storyboard: { scenes: [{ sceneId: "scene-1", visualRequirement: replacement }] },
            version: { version: 2 }
          }
        }
      });
      const loaded = await service.loadActiveArtifactSet({ projectId: project.projectId });
      expect(loaded).toMatchObject({
        status: "loaded",
        artifactSet: { storyboard: { scenes: [{ visualRequirement: replacement }] } }
      });
    } finally {
      await workspace.cleanup();
    }
  });
});

function createDependencies(
  overrides: Partial<ResearchScriptStoryboardArtifactDependencies> = {}
): ResearchScriptStoryboardArtifactDependencies {
  const sourceCollectionReader: ArtifactSourceCollectionReader = {
    read: async () => ({
      status: "read",
      sourceIds: ["source-1", "source-2", "source-3"],
      sourceRecords: [],
      sourceCollectionHash: "sha256:source-collection",
      approvedSourceCollectionHash: "sha256:source-collection"
    })
  };
  const handoffResultReader: ArtifactHandoffResultReader = {
    readArtifactSet: async () => ({ status: "read", artifactSet: {} })
  };
  return {
    createId: () => "visual-requirement-attempt",
    now: () => "2026-07-13T18:00:00.000Z",
    workspace: { capability: "project-workspace-manifest" },
    sourceCollectionReader,
    handoffResultReader,
    ...overrides
  };
}
