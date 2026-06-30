/**
 * Verifies the artifact-to-approval metadata bridge through the public
 * artifact service. These tests do not own approval persistence; they protect
 * the version/hash signals the approval workflow consumes.
 */
import { describe, expect, it } from "vitest";

import { createResearchScriptStoryboardArtifactService } from "../../src/artifacts/research-script-storyboard-artifact-service.js";
import type {
  ArtifactHandoffResultReader,
  ArtifactSourceCollectionReader,
  ResearchScriptStoryboardArtifactDependencies
} from "../../src/artifacts/research-script-storyboard-artifact-service.js";
import type { ArtifactApprovalMetadata, ArtifactApprovalStage } from "../../src/artifacts/index.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";

describe("artifact approval metadata bridge", () => {
  it("returns current approval metadata for research, script, and storyboard artifacts", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approval-metadata",
        now: () => "2026-06-30T15:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Approval metadata bridge project"
        }
      });
      const service = createResearchScriptStoryboardArtifactService(
        createDependencies({
          workspace: workspaceService
        })
      );

      const missing = await service.readApprovalMetadata({
        projectId: project.projectId,
        stage: "research_brief"
      });
      expect(missing).toEqual({
        status: "unavailable",
        stage: "research_brief",
        reason: "not-found"
      });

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
        throw new Error("expected artifact import to succeed");
      }
      expect(imported.approvalChanges.map((change) => change.stage)).toEqual([
        "research_brief",
        "script",
        "storyboard"
      ]);
      expect(imported.approvalChanges.every((change) => change.previous === undefined)).toBe(true);

      const metadataByStage = await readMetadataByStage(service, project.projectId);

      expect(metadataByStage.research_brief).toMatchObject({
        stage: "research_brief",
        artifactId: "research-brief",
        artifactVersion: 1
      });
      expect(metadataByStage.script).toMatchObject({
        stage: "script",
        artifactId: "script",
        artifactVersion: 1
      });
      expect(metadataByStage.storyboard).toMatchObject({
        stage: "storyboard",
        artifactId: "storyboard",
        artifactVersion: 1
      });
      expect(metadataByStage.research_brief.artifactHash).toMatch(/^sha256:/);
      expect(metadataByStage.script.artifactHash).toMatch(/^sha256:/);
      expect(metadataByStage.storyboard.artifactHash).toMatch(/^sha256:/);
    } finally {
      await workspace.cleanup();
    }
  });

  it("reports approval-affecting metadata only for accepted artifact changes", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approval-change",
        now: () => "2026-06-30T15:30:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Approval change bridge project"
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

      const rejectedImport = await service.importArtifactSet({
        projectId: project.projectId,
        artifactSet: createArtifactSetFixture({
          projectId: project.projectId,
          version: undefined,
          versionHistory: [],
          sourceClaimsMap: {
            ...imported.artifactSet.sourceClaimsMap,
            claims: [
              {
                ...imported.artifactSet.sourceClaimsMap.claims[0],
                sourceRefs: [
                  {
                    sourceId: "missing-source",
                    evidenceRef: "sources/missing/content.json#paragraph-1"
                  }
                ]
              }
            ]
          }
        })
      });
      expect(rejectedImport.status).toBe("invalid");
      expect(rejectedImport).not.toHaveProperty("approvalChanges");

      const rejected = await service.editArtifact({
        projectId: project.projectId,
        edit: {
          field: "storyboard_scene_field",
          artifactKind: "storyboard",
          path: "scene-1.startSeconds",
          value: "99"
        }
      });
      expect(rejected.status).toBe("invalid");
      expect(rejected).not.toHaveProperty("approvalChanges");

      const edited = await service.editArtifact({
        projectId: project.projectId,
        edit: {
          field: "script_section_text",
          artifactKind: "script",
          path: "hook",
          value: "A script edit that affects only the script approval hash."
        }
      });

      expect(edited.status).toBe("edited");
      if (edited.status !== "edited") {
        throw new Error("expected edit to succeed");
      }
      expect(edited.approvalChanges).toHaveLength(1);
      expect(edited.approvalChanges[0]).toMatchObject({
        stage: "script",
        previous: {
          stage: "script",
          artifactId: "script",
          artifactVersion: 1
        },
        current: {
          stage: "script",
          artifactId: "script",
          artifactVersion: 2
        }
      });
      expect(edited.approvalChanges[0].current.artifactHash).not.toBe(edited.approvalChanges[0].previous?.artifactHash);
    } finally {
      await workspace.cleanup();
    }
  });
});

async function readMetadataByStage(
  service: ReturnType<typeof createResearchScriptStoryboardArtifactService>,
  projectId: string
): Promise<Record<ArtifactApprovalStage, ArtifactApprovalMetadata>> {
  const entries = await Promise.all(
    (["research_brief", "script", "storyboard"] as const).map(async (stage) => {
      const result = await service.readApprovalMetadata({
        projectId,
        stage
      });
      expect(result.status).toBe("available");
      if (result.status !== "available") {
        throw new Error(`expected ${stage} approval metadata to be available`);
      }
      return [stage, result.metadata] as const;
    })
  );
  return Object.fromEntries(entries) as Record<ArtifactApprovalStage, ArtifactApprovalMetadata>;
}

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
    readArtifactSet: async () => ({
      status: "read",
      artifactSet: {}
    })
  };

  return {
    createId: () => "artifact-approval-metadata",
    now: () => "2026-06-30T15:00:00.000Z",
    workspace: {
      capability: "project-workspace-manifest"
    },
    sourceCollectionReader,
    handoffResultReader,
    ...overrides
  };
}
