import { describe, expect, it } from "vitest";

import {
  createApprovalWorkflowService,
  createResearchScriptStoryboardArtifactService,
  proposeLegacyVisualRequirements,
  validateArtifactSet,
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

type JsonRecord = Record<string, unknown>;

describe("legacy structured visual requirement migration", () => {
  it("reports every schema-2 scene without treating its visual prose as current structured intent", () => {
    const legacy = createLegacySchema2Candidate();
    const scenes = (legacy.storyboard as JsonRecord).scenes as JsonRecord[];
    scenes.push({ ...structuredClone(scenes[0]), sceneId: "scene-2", order: 2 });

    const result = validateArtifactSet(legacy, { knownSourceIds: ["source-1", "source-2", "source-3"] });

    expect(result.valid).toBe(false);
    if (result.valid) throw new Error("expected legacy schema to require migration");
    expect(result.issues.filter((issue) => issue.code === "legacy-visual-requirement-required")).toEqual([
      expect.objectContaining({
        sceneId: "scene-1",
        field: "storyboard.scenes.0.visualRequirement",
        recovery: "add-visual-requirements-and-reapprove-storyboard"
      }),
      expect.objectContaining({
        sceneId: "scene-2",
        field: "storyboard.scenes.1.visualRequirement",
        recovery: "add-visual-requirements-and-reapprove-storyboard"
      })
    ]);
  });

  it("proposes source-bound or conservative unresolved requirements without keyword inference or activation", () => {
    const sourceBound = createLegacySchema2Candidate();
    const sourceProposal = proposeLegacyVisualRequirements(sourceBound, {
      knownSourceIds: ["source-1", "source-2", "source-3"]
    });
    expect(sourceProposal).toMatchObject({
      status: "proposed",
      artifactSet: {
        schemaVersion: 3,
        storyboard: {
          scenes: [
            {
              sceneId: "scene-1",
              visualRequirement: {
                requirementId: "visual-scene-1",
                kind: "source-capture",
                brief: "Wide shot of buses arriving at a downtown stop."
              }
            }
          ]
        }
      }
    });
    expect(firstScene(sourceBound).visualRequirement).toBeUndefined();

    const proseOnly = createLegacySchema2Candidate();
    const scene = firstScene(proseOnly);
    scene.sourceRefs = [];
    scene.visualDescription = "Generated typography chart map screenshot approved footage.";
    const unresolvedProposal = proposeLegacyVisualRequirements(proseOnly, {
      knownSourceIds: ["source-1", "source-2", "source-3"]
    });
    expect(unresolvedProposal).toMatchObject({
      status: "proposed",
      artifactSet: {
        storyboard: {
          scenes: [
            {
              visualRequirement: {
                kind: "footage-placeholder",
                brief: "Generated typography chart map screenshot approved footage."
              }
            }
          ]
        }
      }
    });
  });

  it("rejects invalid supplied proposal values and leaves the legacy candidate unchanged", () => {
    const legacy = createLegacySchema2Candidate();
    const before = structuredClone(legacy);

    const result = proposeLegacyVisualRequirements(legacy, {
      knownSourceIds: ["source-1", "source-2", "source-3"],
      requirementsBySceneId: {
        "scene-1": {
          requirementId: "visual-scene-1",
          kind: "approved-asset",
          brief: "Use an explicitly reviewed asset.",
          assetId: ""
        } as VisualRequirement
      }
    });

    expect(result).toMatchObject({
      status: "invalid",
      issues: [
        expect.objectContaining({
          code: "malformed-visual-requirement",
          sceneId: "scene-1",
          field: "storyboard.scenes.0.visualRequirement.assetId"
        })
      ]
    });
    expect(legacy).toEqual(before);
  });

  it("preserves the previous version on invalid migration and stales storyboard approval after accepted migration", async () => {
    const workspace = await createTempWorkspace();
    try {
      let id = 0;
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => `project-visual-migration-${(id += 1)}`,
        now: () => "2026-07-13T19:00:00.000Z"
      });
      const project = await workspaceService.createProject({ source: { kind: "topic", value: "Visual migration" } });
      const artifactService = createResearchScriptStoryboardArtifactService(
        createDependencies({ workspace: workspaceService })
      );
      const approvalService = createApprovalWorkflowService({
        createId: () => `approval-visual-migration-${(id += 1)}`,
        now: () => "2026-07-13T19:00:00.000Z",
        workspace: workspaceService,
        artifactMetadataReader: artifactService,
        artifactReadinessReader: artifactService
      });
      const imported = await artifactService.importArtifactSet({
        projectId: project.projectId,
        artifactSet: createArtifactSetFixture({ projectId: project.projectId, version: undefined, versionHistory: [] })
      });
      expect(imported.status).toBe("imported");
      if (imported.status !== "imported") throw new Error("expected current artifact import");
      const metadata = await artifactService.readApprovalMetadata({ projectId: project.projectId, stage: "storyboard" });
      expect(metadata.status).toBe("available");
      if (metadata.status !== "available") throw new Error("expected storyboard metadata");
      const approved = await approvalService.approve({
        projectId: project.projectId,
        stage: "storyboard",
        artifactVersion: metadata.metadata.artifactVersion,
        artifactHash: metadata.metadata.artifactHash,
        approver: "editor@example.com"
      });
      expect(approved.status).toBe("approved");

      const invalid = await artifactService.editArtifact({
        projectId: project.projectId,
        edit: {
          field: "storyboard_scene_visual_requirement",
          artifactKind: "storyboard",
          path: "scene-1",
          value: {
            requirementId: "visual-scene-1",
            kind: "approved-asset",
            brief: "Invalid missing asset identity.",
            assetId: ""
          }
        }
      });
      expect(invalid).toMatchObject({ status: "invalid", previousValidVersion: { version: 1 } });
      expect(await artifactService.loadActiveArtifactSet({ projectId: project.projectId })).toMatchObject({
        status: "loaded",
        artifactSet: { version: { version: 1 } }
      });
      expect(await approvalService.readApproval({ projectId: project.projectId, stage: "storyboard" })).toMatchObject({
        status: "current"
      });

      const accepted = await artifactService.editArtifact({
        projectId: project.projectId,
        edit: {
          field: "storyboard_scene_visual_requirement",
          artifactKind: "storyboard",
          path: "scene-1",
          value: {
            requirementId: "visual-scene-1-title",
            kind: "typography-only",
            brief: "Use a reviewed title card.",
            text: "Transit budget vote"
          }
        }
      });
      expect(accepted).toMatchObject({
        status: "edited",
        artifactSet: { version: { version: 2 } },
        approvalChanges: [{ stage: "storyboard", previous: metadata.metadata }]
      });
      expect(await approvalService.readApproval({ projectId: project.projectId, stage: "storyboard" })).toMatchObject({
        status: "stale",
        warning: { approved: metadata.metadata, current: { artifactVersion: 2 } }
      });
    } finally {
      await workspace.cleanup();
    }
  });
});

function createLegacySchema2Candidate(): JsonRecord {
  const legacy = structuredClone(createArtifactSetFixture()) as unknown as JsonRecord;
  legacy.schemaVersion = 2;
  for (const artifactKey of ["researchBrief", "script", "storyboard", "sourceClaimsMap"]) {
    const artifact = legacy[artifactKey] as JsonRecord;
    (artifact.metadata as JsonRecord).schemaVersion = 2;
  }
  delete firstScene(legacy).visualRequirement;
  return legacy;
}

function firstScene(candidate: JsonRecord): JsonRecord {
  return (((candidate.storyboard as JsonRecord).scenes as JsonRecord[])[0]);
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
    readArtifactSet: async () => ({ status: "read", artifactSet: {} })
  };
  return {
    createId: () => "visual-migration-attempt",
    now: () => "2026-07-13T19:00:00.000Z",
    workspace: { capability: "project-workspace-manifest" },
    sourceCollectionReader,
    handoffResultReader,
    ...overrides
  };
}
