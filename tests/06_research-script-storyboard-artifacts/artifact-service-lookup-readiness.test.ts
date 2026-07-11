/**
 * Verifies claim lookup and readiness behavior through the public artifact
 * service. These tests exercise caller-visible results without coupling to
 * private persistence helpers.
 */
import { describe, expect, it } from "vitest";

import { createResearchScriptStoryboardArtifactService } from "../../src/artifacts/research-script-storyboard-artifact-service.js";
import type {
  ArtifactHandoffResultReader,
  ArtifactSourceCollectionReader,
  ResearchScriptStoryboardArtifactDependencies
} from "../../src/artifacts/research-script-storyboard-artifact-service.js";
import type { SourceRecord } from "../../src/sources/index.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture } from "./fixtures/artifact-fixtures.js";

describe("research script storyboard artifact lookup and readiness", () => {
  it("resolves an important claim to source records and captured evidence references", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-lookup",
        now: () => "2026-06-30T13:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Artifact lookup project"
        }
      });
      const service = createResearchScriptStoryboardArtifactService(
        createDependencies({
          workspace: workspaceService
        })
      );
      const imported = await service.importArtifactSet({
        projectId: project.projectId,
        artifactSet: createArtifactSetFixture({
          projectId: project.projectId,
          version: undefined,
          versionHistory: []
        })
      });
      expect(imported.status).toBe("imported");

      const lookup = await service.lookupClaimSources({
        projectId: project.projectId,
        claimId: "claim-1"
      });

      expect(lookup.status).toBe("resolved");
      if (lookup.status !== "resolved") {
        throw new Error("expected claim lookup to resolve");
      }
      expect(lookup.result).toMatchObject({
        claimId: "claim-1",
        claimText: "The council approved a transit budget that increases bus frequency on core routes.",
        sourceRefs: [
          {
            sourceId: "source-1",
            evidenceRef: "sources/source-1/content.json#paragraph-4"
          }
        ],
        issues: []
      });
      expect(lookup.result.sourceRecords.map((source) => source.sourceId)).toEqual(["source-1"]);
    } finally {
      await workspace.cleanup();
    }
  });

  it("computes ready readiness and marks configured downstream stages stale after an accepted edit", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-readiness",
        now: () => "2026-06-30T13:30:00.000Z",
        downstreamDependencies: {
          artifacts: ["approval"]
        }
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Artifact readiness project"
        }
      });
      const service = createResearchScriptStoryboardArtifactService(
        createDependencies({
          workspace: workspaceService
        })
      );
      const imported = await service.importArtifactSet({
        projectId: project.projectId,
        artifactSet: createArtifactSetFixture({
          projectId: project.projectId,
          version: undefined,
          versionHistory: []
        })
      });
      expect(imported.status).toBe("imported");
      if (imported.status !== "imported") {
        throw new Error("expected import to succeed");
      }
      await workspaceService.updateStageStatus({
        projectId: project.projectId,
        stageId: "approval",
        status: "completed"
      });

      const readiness = await service.readReadiness({
        projectId: project.projectId
      });
      expect(readiness.status).toBe("ready");
      if (readiness.status !== "ready") {
        throw new Error("expected artifact readiness to be ready");
      }
      expect(readiness.version).toEqual(imported.artifactSet.version);
      expect(readiness.issues).toEqual([]);
      expect(readiness.unresolvedBlockingFlags).toEqual([]);

      const edited = await service.editArtifact({
        projectId: project.projectId,
        edit: {
          field: "research_summary",
          artifactKind: "research_brief",
          path: "summary-1",
          value: "Updated research summary that invalidates approval."
        }
      });
      expect(edited.status).toBe("edited");

      const loadedProject = await workspaceService.loadProject({
        projectId: project.projectId
      });
      expect(loadedProject.status).toBe("loaded");
      if (loadedProject.status !== "loaded") {
        throw new Error("expected project to load");
      }
      expect(loadedProject.snapshot.manifest.stages.approval).toMatchObject({
        status: "stale",
        staleCauses: [
          {
            artifactId: "research-script-storyboard-artifacts",
            stageId: "artifacts",
            artifactVersion: 2
          }
        ]
      });
    } finally {
      await workspace.cleanup();
    }
  });
});

function createDependencies(
  overrides: Partial<ResearchScriptStoryboardArtifactDependencies> = {}
): ResearchScriptStoryboardArtifactDependencies {
  const sourceRecords = [createSourceRecord("source-1"), createSourceRecord("source-2"), createSourceRecord("source-3")];
  const sourceCollectionReader: ArtifactSourceCollectionReader = {
    read: async () => ({
      status: "read",
      sourceIds: sourceRecords.map((source) => source.sourceId),
      sourceRecords,
      sourceCollectionHash: "sha256:source-collection",
      approvedSourceCollectionHash: "sha256:source-collection"
    })
  };
  const handoffResultReader: ArtifactHandoffResultReader = {
    readArtifactSet: async () => ({
      status: "read",
      artifactSet: {}
    })
  };

  return {
    createId: () => "artifact-lookup",
    now: () => "2026-06-30T13:00:00.000Z",
    workspace: {
      capability: "project-workspace-manifest"
    },
    sourceCollectionReader,
    handoffResultReader,
    ...overrides
  };
}

function createSourceRecord(sourceId: string): SourceRecord {
  return {
    sourceId,
    url: `https://example.com/${sourceId}`,
    normalizedUrl: `https://example.com/${sourceId}`,
    title: `Source ${sourceId}`,
    origin: {
      kind: "manual"
    },
    status: "ready",
    issues: [],
    artifacts: [
      {
        artifactId: `${sourceId}-content`,
        kind: "content",
        path: `sources/${sourceId}/content.json`,
        hash: `sha256:${sourceId}`,
        createdAt: "2026-06-30T13:00:00.000Z"
      }
    ],
    createdAt: "2026-06-30T13:00:00.000Z",
    updatedAt: "2026-06-30T13:00:00.000Z"
  };
}
