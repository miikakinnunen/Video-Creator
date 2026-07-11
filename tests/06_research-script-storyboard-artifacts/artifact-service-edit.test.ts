/**
 * Verifies artifact inline edit behavior through the public service boundary.
 * These tests assert supported edit outcomes and persistence effects without
 * depending on private path mutation helpers.
 */
import { describe, expect, it } from "vitest";

import { createResearchScriptStoryboardArtifactService } from "../../src/artifacts/research-script-storyboard-artifact-service.js";
import type {
  ArtifactHandoffResultReader,
  ArtifactSourceCollectionReader,
  ResearchScriptStoryboardArtifactDependencies
} from "../../src/artifacts/research-script-storyboard-artifact-service.js";
import type { ArtifactEditOperation, ResearchScriptStoryboardArtifactSet } from "../../src/artifacts/index.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture, createReviewFlagFixture } from "./fixtures/artifact-fixtures.js";

describe("research script storyboard artifact edits", () => {
  it("persists structured storyboard script-section linkage edits as a new version", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-structured-link-edit",
        now: () => "2026-06-30T11:45:00.000Z"
      });
      const project = await workspaceService.createProject({ source: { kind: "topic", value: "Structured linkage edit" } });
      const service = createResearchScriptStoryboardArtifactService(createDependencies({ workspace: workspaceService }));
      const fixture = createArtifactSetFixture({ projectId: project.projectId, version: undefined, versionHistory: [] });
      const imported = await service.importArtifactSet({
        projectId: project.projectId,
        artifactSet: fixture
      });
      expect(imported.status).toBe("imported");
      if (imported.status !== "imported") throw new Error("expected import to succeed");

      const edited = await service.editArtifact({
        projectId: project.projectId,
        edit: {
          field: "storyboard_scene_script_sections",
          artifactKind: "storyboard",
          path: "scene-1",
          value: ["hook", "context", "timeline", "why_it_matters", "grounded_conclusion"]
        }
      });

      expect(edited.status).toBe("edited");
      if (edited.status !== "edited") throw new Error("expected structured linkage edit to succeed");
      expect(edited.artifactSet.storyboard.scenes[0].scriptSectionIds).toEqual([
        "hook",
        "context",
        "timeline",
        "why_it_matters",
        "grounded_conclusion"
      ]);
      expect(edited.artifactSet.version?.version).toBe(2);
      expect(edited.artifactSet.versionHistory.map((version) => version.version)).toEqual([1, 2]);
    } finally {
      await workspace.cleanup();
    }
  });

  it("applies supported inline edits while preserving required artifact structure", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-edits",
        now: () => "2026-06-30T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Artifact edit project"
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
          versionHistory: [],
          reviewFlags: [createReviewFlagFixture()]
        })
      });
      expect(imported.status).toBe("imported");
      if (imported.status !== "imported") {
        throw new Error("expected import to succeed");
      }

      const edited = await applyEdits(service, project.projectId, [
        {
          field: "research_summary",
          artifactKind: "research_brief",
          path: "summary-1",
          value: "Updated research summary."
        },
        {
          field: "storyboard_scene_field",
          artifactKind: "storyboard",
          path: "scene-1.visualDescription",
          value: "Updated visual direction."
        },
        {
          field: "claim_text",
          artifactKind: "source_claims_map",
          path: "claim-1",
          value: "Updated claim text."
        },
        {
          field: "claim_notes",
          artifactKind: "source_claims_map",
          path: "claim-1",
          value: "Updated claim note."
        },
        {
          field: "review_flag_resolution_notes",
          artifactKind: "script",
          path: "flag-1",
          value: "Resolved after source check."
        }
      ]);

      expect(edited.researchBrief.summaries[0].text).toBe("Updated research summary.");
      expect(edited.script.sections.find((section) => section.kind === "hook")?.text).toBe(
        "A city budget vote could change how often buses arrive."
      );
      expect(edited.storyboard.scenes[0].visualDescription).toBe("Updated visual direction.");
      expect(edited.sourceClaimsMap.claims[0]).toMatchObject({
        text: "Updated claim text.",
        notes: "Updated claim note."
      });
      expect(edited.reviewFlags[0].resolution).toMatchObject({
        status: "resolved",
        notes: "Resolved after source check."
      });
    } finally {
      await workspace.cleanup();
    }
  });

  it("advances version and manifest metadata after an accepted meaningful edit", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-edit-version",
        now: () => "2026-06-30T12:15:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Artifact edit version project"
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

      const edited = await service.editArtifact({
        projectId: project.projectId,
        edit: {
          field: "research_summary",
          artifactKind: "research_brief",
          path: "summary-1",
          value: "A meaningful changed research summary."
        }
      });

      expect(edited.status).toBe("edited");
      if (edited.status !== "edited") {
        throw new Error("expected edit to succeed");
      }
      expect(edited.artifactSet.version?.version).toBe(2);
      expect(edited.artifactSet.version?.hash).not.toBe(imported.artifactSet.version?.hash);
      expect(edited.artifactSet.versionHistory.map((version) => version.version)).toEqual([1, 2]);
      expect(edited.manifest.artifacts["research-script-storyboard-artifacts"]).toMatchObject({
        version: 2,
        path: "artifacts/research-script-storyboard/active.json",
        type: "research-script-storyboard-artifact-set"
      });

      const loaded = await service.loadActiveArtifactSet({
        projectId: project.projectId
      });
      expect(loaded.status).toBe("loaded");
      if (loaded.status !== "loaded") {
        throw new Error("expected active artifact load to succeed");
      }
      expect(loaded.artifactSet.version).toEqual(edited.artifactSet.version);
      expect(loaded.artifactSet.researchBrief.summaries[0].text).toBe("A meaningful changed research summary.");
    } finally {
      await workspace.cleanup();
    }
  });

  it("rejects unsupported edits without changing active files or manifest registration", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-artifact-rejected-edit",
        now: () => "2026-06-30T12:30:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "Artifact rejected edit project"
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
      const manifestBefore = imported.manifest.artifacts["research-script-storyboard-artifacts"];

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
      if (rejected.status !== "invalid") {
        throw new Error("expected unsupported edit to be rejected");
      }
      expect(rejected.issues).toEqual([
        {
          code: "unsupported-edit-path",
          artifactKind: "storyboard",
          field: "scene-1.startSeconds",
          message: "edit path is not supported for the requested artifact field"
        }
      ]);
      const loaded = await service.loadActiveArtifactSet({
        projectId: project.projectId
      });
      const loadedProject = await workspaceService.loadProject({
        projectId: project.projectId
      });
      expect(loaded.status).toBe("loaded");
      expect(loadedProject.status).toBe("loaded");
      if (loaded.status !== "loaded" || loadedProject.status !== "loaded") {
        throw new Error("expected active artifact and project to remain loadable");
      }
      expect(loaded.artifactSet.version).toEqual(imported.artifactSet.version);
      expect(loadedProject.snapshot.manifest.artifacts["research-script-storyboard-artifacts"]).toEqual(manifestBefore);
    } finally {
      await workspace.cleanup();
    }
  });
});

async function applyEdits(
  service: ReturnType<typeof createResearchScriptStoryboardArtifactService>,
  projectId: string,
  edits: readonly ArtifactEditOperation[]
): Promise<ResearchScriptStoryboardArtifactSet> {
  let latest: ResearchScriptStoryboardArtifactSet | undefined;
  for (const edit of edits) {
    const result = await service.editArtifact({
      projectId,
      edit
    });
    expect(result.status).toBe("edited");
    if (result.status !== "edited") {
      throw new Error("expected edit to succeed");
    }
    latest = result.artifactSet;
  }
  if (latest === undefined) {
    throw new Error("expected at least one edit");
  }
  return latest;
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
    createId: () => "artifact-edit-attempt",
    now: () => "2026-06-30T12:00:00.000Z",
    workspace: {
      capability: "project-workspace-manifest"
    },
    sourceCollectionReader,
    handoffResultReader,
    ...overrides
  };
}
