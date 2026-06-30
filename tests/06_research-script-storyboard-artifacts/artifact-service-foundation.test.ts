/**
 * Verifies the research/script/storyboard artifact service factory boundary.
 * These tests do not own persistence behavior; they protect dependency
 * injection so later tests can run without browser UI, external AI, or real
 * source capture dependencies.
 */
import { describe, expect, it } from "vitest";
import { access } from "node:fs/promises";

import { createResearchScriptStoryboardArtifactService } from "../../src/artifacts/research-script-storyboard-artifact-service.js";
import type {
  ArtifactHandoffResultReader,
  ArtifactSourceCollectionReader,
  ResearchScriptStoryboardArtifactDependencies
} from "../../src/artifacts/research-script-storyboard-artifact-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("research script storyboard artifact service foundation", () => {
  it("constructs an artifact service with injected workspace, source, and handoff dependencies", () => {
    const sourceCollectionReader: ArtifactSourceCollectionReader = {
      read: async () => ({
        status: "read",
        sourceIds: ["source-1"],
        sourceRecords: [],
        sourceCollectionHash: "sha256:source-collection",
        approvedSourceCollectionHash: "sha256:source-collection"
      })
    };
    const handoffResultReader: ArtifactHandoffResultReader = {
      readArtifactSet: async () => ({
        status: "read",
        artifactSet: {
          kind: "artifact-set",
          data: {}
        }
      })
    };
    const dependencies: ResearchScriptStoryboardArtifactDependencies = {
      createId: () => "artifact-version-1",
      now: () => "2026-06-30T09:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest"
      },
      sourceCollectionReader,
      handoffResultReader
    };

    const service = createResearchScriptStoryboardArtifactService(dependencies);

    expect(service.capability).toBe("research-script-storyboard-artifacts");
    expect(service.dependencies.createId()).toBe("artifact-version-1");
    expect(service.dependencies.now()).toBe("2026-06-30T09:00:00.000Z");
    expect(service.dependencies.sourceCollectionReader).toBe(sourceCollectionReader);
    expect(service.dependencies.handoffResultReader).toBe(handoffResultReader);
    expect(typeof service.ensureArtifactWorkspace).toBe("function");
    expect(typeof service.importArtifactSet).toBe("function");
    expect(typeof service.importFromHandoff).toBe("function");
    expect(typeof service.loadActiveArtifactSet).toBe("function");
    expect(typeof service.editArtifact).toBe("function");
    expect(typeof service.lookupClaimSources).toBe("function");
    expect(typeof service.readReadiness).toBe("function");
  });

  it("prepares project-local active, previous-valid, and failed-attempt artifact references", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifacts",
        now: () => "2026-06-30T10:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Artifact workspace project"
        }
      });
      const service = createResearchScriptStoryboardArtifactService(
        createDependencies({
          workspace: workspaceService
        })
      );

      const result = await service.ensureArtifactWorkspace({
        projectId: project.projectId
      });

      expect(result.status).toBe("ready");
      if (result.status !== "ready") {
        throw new Error("expected artifact workspace to be ready");
      }
      expect(result).toMatchObject({
        projectPath: project.projectPath,
        activePath: "artifacts/research-script-storyboard/active.json",
        versionsDirectory: "artifacts/research-script-storyboard/versions",
        failedAttemptsDirectory: "artifacts/research-script-storyboard/failed-attempts",
        activeArtifactId: "research-script-storyboard-artifacts"
      });
      await expect(access(`${project.projectPath}/${result.versionsDirectory}`)).resolves.toBeUndefined();
      await expect(access(`${project.projectPath}/${result.failedAttemptsDirectory}`)).resolves.toBeUndefined();
      expect(result.manifest.artifacts["research-script-storyboard-artifacts"]).toBeUndefined();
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
      sourceIds: ["source-1"],
      sourceRecords: [],
      sourceCollectionHash: "sha256:source-collection",
      approvedSourceCollectionHash: "sha256:source-collection"
    })
  };
  const handoffResultReader: ArtifactHandoffResultReader = {
    readArtifactSet: async () => ({
      status: "read",
      artifactSet: {
        kind: "artifact-set",
        data: {}
      }
    })
  };

  return {
    createId: () => "artifact-version-1",
    now: () => "2026-06-30T09:00:00.000Z",
    workspace: {
      capability: "project-workspace-manifest"
    },
    sourceCollectionReader,
    handoffResultReader,
    ...overrides
  };
}
