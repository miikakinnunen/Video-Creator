/**
 * Verifies artifact inline edit behavior through the public service boundary.
 * These tests assert supported edit outcomes and persistence effects without
 * depending on private path mutation helpers.
 */
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { createApprovalWorkflowService } from "../../src/approvals/approval-workflow-service.js";
import { hashArtifactSet, serializeArtifactSet } from "../../src/artifacts/artifact-set.js";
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
  it("saves scene narration and its shared script section as one version", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-linked-narration",
        now: () => "2026-06-30T11:45:00.000Z"
      });
      const project = await workspaceService.createProject({ source: { kind: "topic", value: "Linked narration" } });
      const service = createResearchScriptStoryboardArtifactService(createDependencies({ workspace: workspaceService }));
      const fixture = createArtifactSetFixture({ projectId: project.projectId, version: undefined, versionHistory: [], sourceCollectionHash: undefined });
      const opening = "The dragon is bound for a thousand years.";
      const following = "Then he is released.";
      const hook = fixture.script.sections.find((section) => section.kind === "hook")!;
      const baseScene = fixture.storyboard.scenes[0];
      const imported = await service.importArtifactSet({
        projectId: project.projectId,
        artifactSet: {
          ...fixture,
          script: {
            ...fixture.script,
            sections: fixture.script.sections.map((section) => section === hook ? { ...section, text: opening + "\n\n" + following } : section)
          },
          storyboard: {
            ...fixture.storyboard,
            scenes: [
              { ...baseScene, startSeconds: 0, endSeconds: 10, scriptSectionIds: ["hook"], narration: opening },
              { ...baseScene, sceneId: "scene-2", order: 2, startSeconds: 10, endSeconds: 20, scriptSectionIds: ["hook"],
                narration: following, visualRequirement: { ...baseScene.visualRequirement, requirementId: "visual-scene-2" } },
              { ...baseScene, sceneId: "scene-3", order: 3, startSeconds: 20, endSeconds: 40, scriptSectionIds: baseScene.scriptSectionIds.slice(1),
                narration: baseScene.narration.slice(hook.text.length).trim(),
                visualRequirement: { ...baseScene.visualRequirement, requirementId: "visual-scene-3" } }
            ]
          }
        }
      });
      if (imported.status !== "imported") throw new Error(JSON.stringify(imported));
      expect(imported.artifactSet.version?.hash).toBe(hashArtifactSet(imported.artifactSet));
      const loaded = await workspaceService.loadProject({ projectId: project.projectId });
      if (loaded.status !== "loaded" || imported.artifactSet.version === undefined) throw new Error("expected versioned project");
      const { sourceCollectionHash, ...unbound } = imported.artifactSet;
      const legacyVersion = { ...imported.artifactSet.version, hash: hashArtifactSet(unbound) };
      await writeFile(join(loaded.snapshot.projectPath, legacyVersion.artifactRef),
        serializeArtifactSet({ ...imported.artifactSet, version: legacyVersion, versionHistory: [legacyVersion] }));
      const approvals = createApprovalWorkflowService({
        workspace: workspaceService,
        now: () => "2026-06-30T11:45:00.000Z",
        createId: (() => { let id = 0; return () => `approval-${++id}`; })(),
        artifactMetadataReader: service,
        artifactReadinessReader: service
      });
      const reviewStages = ["research_brief", "script", "storyboard"] as const;
      for (const stage of reviewStages) {
        const metadata = await service.readApprovalMetadata({ projectId: project.projectId, stage });
        if (metadata.status !== "available") throw new Error("expected approval metadata");
        expect(await approvals.approve({
          projectId: project.projectId, ...metadata.metadata, approver: "operator"
        })).toMatchObject({ status: "approved" });
        expect(await approvals.readApproval({ projectId: project.projectId, stage })).toMatchObject({ status: "current" });
      }
      const narration = opening.replace("a thousand", "one thousand");
      const edit = {
        projectId: project.projectId,
        expectedVersion: legacyVersion,
        edit: {
          field: "linked_scene_narration",
          artifactKind: "storyboard",
          path: baseScene.sceneId,
          value: { narration, sections: [{ kind: "hook", text: narration + "\n\n" + following }] }
        }
      } as const;
      const results = await Promise.all([service.editArtifact(edit), service.editArtifact(edit)]);
      const edited = results.find((result) => result.status === "edited");
      if (edited === undefined) throw new Error(JSON.stringify(results));
      expect(edited.artifactSet.version?.version).toBe(2);
      expect(edited.artifactSet.script.sections[0].text).toBe(narration + "\n\n" + following);
      expect(edited.artifactSet.storyboard.scenes.map((scene) => scene.narration).slice(0, 2)).toEqual([narration, following]);
      expect(edited.approvalChanges.map((change) => change.stage)).toEqual(["script", "storyboard"]);
      for (const stage of reviewStages) {
        expect(await approvals.readApproval({ projectId: project.projectId, stage })).toMatchObject({ status: "stale" });
      }
      expect(results).toContainEqual(expect.objectContaining({
        status: "invalid", issues: [expect.objectContaining({ code: "artifact-edit-conflict" })]
      }));
      expect(await service.loadActiveArtifactSet({ projectId: project.projectId }))
        .toMatchObject({ status: "loaded", artifactSet: { version: edited.artifactSet.version } });
    } finally {
      await workspace.cleanup();
    }
  });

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
