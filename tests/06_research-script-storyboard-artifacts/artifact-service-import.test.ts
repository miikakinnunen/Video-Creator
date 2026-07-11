/**
 * Verifies artifact service import behavior through the public service
 * boundary. These tests assert persisted active artifact state and manifest
 * registration, not private path helpers or internal cloning details.
 */
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createResearchScriptStoryboardArtifactService } from "../../src/artifacts/research-script-storyboard-artifact-service.js";
import type {
  ArtifactHandoffResultReader,
  ArtifactSourceCollectionReader,
  ResearchScriptStoryboardArtifactDependencies
} from "../../src/artifacts/research-script-storyboard-artifact-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture } from "./fixtures/artifact-fixtures.js";

describe("research script storyboard artifact import", () => {
  it("preserves rejected legacy storyboards and requires a new storyboard approval identity after correction", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-legacy-linkage-recovery",
        now: () => "2026-06-30T10:45:00.000Z"
      });
      const project = await workspaceService.createProject({ source: { kind: "topic", value: "Legacy linkage recovery" } });
      const service = createResearchScriptStoryboardArtifactService(
        createDependencies({ createId: () => "legacy-linkage-review", workspace: workspaceService })
      );
      const current = createArtifactSetFixture({ projectId: project.projectId, version: undefined, versionHistory: [] });
      const previousValid = {
        ...current,
        storyboard: {
          ...current.storyboard,
          scenes: current.storyboard.scenes.map((scene) => ({ ...scene, visualDescription: "Previous valid visual direction." }))
        }
      };
      const firstImport = await service.importArtifactSet({ projectId: project.projectId, artifactSet: previousValid });
      expect(firstImport.status).toBe("imported");
      if (firstImport.status !== "imported") throw new Error("expected current import to succeed");
      const activePath = join(project.projectPath, "artifacts/research-script-storyboard/active.json");
      const activeBeforeLegacy = await readFile(activePath, "utf8");

      const legacy = createLegacyArtifactSet(current);
      const rejected = await service.importArtifactSet({ projectId: project.projectId, artifactSet: legacy as never });
      expect(rejected.status).toBe("invalid");
      if (rejected.status !== "invalid") throw new Error("expected legacy import to require review");
      expect(rejected.issues).toEqual(
        expect.arrayContaining([expect.objectContaining({ code: "legacy-storyboard-linkage-required" })])
      );
      await expect(readFile(activePath, "utf8")).resolves.toBe(activeBeforeLegacy);
      const failedAttempt = JSON.parse(
        await readFile(
          join(project.projectPath, "artifacts/research-script-storyboard/failed-attempts/legacy-linkage-review.json"),
          "utf8"
        )
      ) as { readonly artifactSet: { readonly storyboard: { readonly scenes: readonly Record<string, unknown>[] } } };
      expect(failedAttempt.artifactSet.storyboard.scenes[0]).not.toHaveProperty("scriptSectionIds");

      const corrected = await service.importArtifactSet({ projectId: project.projectId, artifactSet: current });
      expect(corrected.status).toBe("imported");
      if (corrected.status !== "imported") throw new Error("expected corrected import to succeed");
      expect(corrected.approvalChanges).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            stage: "storyboard",
            previous: expect.objectContaining({ artifactVersion: 1 }),
            current: expect.objectContaining({ artifactVersion: 2 })
          })
        ])
      );
    } finally {
      await workspace.cleanup();
    }
  });

  it("validates and persists a complete artifact set as active with version metadata and manifest registration", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-import",
        now: () => "2026-06-30T11:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Artifact import project"
        }
      });
      const service = createResearchScriptStoryboardArtifactService(
        createDependencies({
          workspace: workspaceService
        })
      );
      const artifactSet = createArtifactSetFixture({
        projectId: project.projectId,
        version: undefined,
        versionHistory: []
      });

      const result = await service.importArtifactSet({
        projectId: project.projectId,
        artifactSet
      });

      expect(result.status).toBe("imported");
      if (result.status !== "imported") {
        throw new Error("expected artifact import to succeed");
      }
      expect(result.artifactSet.version).toMatchObject({
        version: 1,
        artifactRef: "artifacts/research-script-storyboard/active.json",
        active: true,
        createdAt: "2026-06-30T09:00:00.000Z",
        updatedAt: "2026-06-30T09:00:00.000Z"
      });
      expect(result.artifactSet.version?.hash).toMatch(/^sha256:/);
      expect(result.artifactSet.versionHistory).toEqual([result.artifactSet.version]);
      expect(result.manifest.artifacts["research-script-storyboard-artifacts"]).toMatchObject({
        artifactId: "research-script-storyboard-artifacts",
        stageId: "artifacts",
        path: "artifacts/research-script-storyboard/active.json",
        type: "research-script-storyboard-artifact-set",
        version: 1
      });

      const activeContent = await readFile(
        join(project.projectPath, "artifacts/research-script-storyboard/active.json"),
        "utf8"
      );
      const persisted = JSON.parse(activeContent) as typeof result.artifactSet;
      expect(persisted.version).toEqual(result.artifactSet.version);
      const versionContent = await readFile(
        join(project.projectPath, "artifacts/research-script-storyboard/versions/v1.json"),
        "utf8"
      );
      expect(JSON.parse(versionContent)).toEqual(persisted);
    } finally {
      await workspace.cleanup();
    }
  });

  it("records failed import issues while preserving the latest active artifact set", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-failed-import",
        now: () => "2026-06-30T11:30:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Artifact failed import project"
        }
      });
      const service = createResearchScriptStoryboardArtifactService(
        createDependencies({
          createId: () => "failed-attempt-1",
          workspace: workspaceService
        })
      );
      const validArtifactSet = createArtifactSetFixture({
        projectId: project.projectId,
        version: undefined,
        versionHistory: []
      });
      const firstImport = await service.importArtifactSet({
        projectId: project.projectId,
        artifactSet: validArtifactSet
      });
      expect(firstImport.status).toBe("imported");
      if (firstImport.status !== "imported") {
        throw new Error("expected first import to succeed");
      }
      const activePath = join(project.projectPath, "artifacts/research-script-storyboard/active.json");
      const activeBeforeFailure = await readFile(activePath, "utf8");
      const invalidArtifactSet = createArtifactSetFixture({
        projectId: project.projectId,
        version: undefined,
        versionHistory: [],
        sourceClaimsMap: {
          ...validArtifactSet.sourceClaimsMap,
          claims: [
            {
              ...validArtifactSet.sourceClaimsMap.claims[0],
              sourceRefs: [
                {
                  sourceId: "missing-source",
                  evidenceRef: "sources/missing/content.json#paragraph-1"
                }
              ]
            }
          ]
        }
      });

      const failedImport = await service.importArtifactSet({
        projectId: project.projectId,
        artifactSet: invalidArtifactSet
      });

      expect(failedImport.status).toBe("invalid");
      if (failedImport.status !== "invalid") {
        throw new Error("expected second import to fail validation");
      }
      expect(failedImport.previousValidVersion).toEqual(firstImport.artifactSet.version);
      expect(failedImport.issues.map((issue) => issue.code)).toContain("unknown-source");
      await expect(readFile(activePath, "utf8")).resolves.toBe(activeBeforeFailure);

      const attempts = await readdir(join(project.projectPath, "artifacts/research-script-storyboard/failed-attempts"));
      expect(attempts).toEqual(["failed-attempt-1.json"]);
      const failedAttempt = JSON.parse(
        await readFile(
          join(project.projectPath, "artifacts/research-script-storyboard/failed-attempts/failed-attempt-1.json"),
          "utf8"
        )
      ) as { readonly issues: readonly { readonly code: string }[]; readonly previousValidVersion?: unknown };
      expect(failedAttempt.issues.map((issue) => issue.code)).toContain("unknown-source");
      expect(failedAttempt.previousValidVersion).toEqual(firstImport.artifactSet.version);
    } finally {
      await workspace.cleanup();
    }
  });

  it("rejects a malformed persisted active file and reports previous valid metadata", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-load-invalid",
        now: () => "2026-06-30T11:45:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Artifact invalid load project"
        }
      });
      const service = createResearchScriptStoryboardArtifactService(
        createDependencies({
          workspace: workspaceService
        })
      );
      const firstImport = await service.importArtifactSet({
        projectId: project.projectId,
        artifactSet: createArtifactSetFixture({
          projectId: project.projectId,
          version: undefined,
          versionHistory: []
        })
      });
      expect(firstImport.status).toBe("imported");
      if (firstImport.status !== "imported") {
        throw new Error("expected import to succeed");
      }
      await writeFile(
        join(project.projectPath, "artifacts/research-script-storyboard/active.json"),
        "{\"schemaVersion\":1,\"broken\":true",
        "utf8"
      );

      const loaded = await service.loadActiveArtifactSet({
        projectId: project.projectId
      });

      expect(loaded.status).toBe("invalid");
      if (loaded.status !== "invalid") {
        throw new Error("expected malformed active artifact to be rejected");
      }
      expect(loaded.issues).toEqual([
        {
          code: "malformed-field",
          field: "activePath",
          message: "active artifact set must contain valid JSON"
        }
      ]);
      expect(loaded.previousValidVersion).toEqual(firstImport.artifactSet.version);
    } finally {
      await workspace.cleanup();
    }
  });

  it("returns validation issues instead of throwing when a manual import supplies a non-object payload", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-invalid-payload",
        now: () => "2026-06-30T11:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Invalid artifact import project"
        }
      });
      const service = createResearchScriptStoryboardArtifactService(
        createDependencies({
          workspace: workspaceService
        })
      );

      const result = await service.importArtifactSet({
        projectId: project.projectId,
        artifactSet: "{\"schemaVersion\":1}" as never
      });

      expect(result.status).toBe("invalid");
      if (result.status !== "invalid") {
        throw new Error("expected artifact import to be rejected");
      }
      expect(result.issues).toContainEqual({
        code: "malformed-field",
        message: "artifact set must be an object"
      });
    } finally {
      await workspace.cleanup();
    }
  });
});

function createLegacyArtifactSet(current: ReturnType<typeof createArtifactSetFixture>): unknown {
  return {
    ...current,
    schemaVersion: 1,
    researchBrief: { ...current.researchBrief, metadata: { ...current.researchBrief.metadata, schemaVersion: 1 } },
    script: { ...current.script, metadata: { ...current.script.metadata, schemaVersion: 1 } },
    storyboard: {
      ...current.storyboard,
      metadata: { ...current.storyboard.metadata, schemaVersion: 1 },
      scenes: current.storyboard.scenes.map(({ scriptSectionIds: _links, ...scene }) => scene)
    },
    sourceClaimsMap: { ...current.sourceClaimsMap, metadata: { ...current.sourceClaimsMap.metadata, schemaVersion: 1 } }
  };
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
