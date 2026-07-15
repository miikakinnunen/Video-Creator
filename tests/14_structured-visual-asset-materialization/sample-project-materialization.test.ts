import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  createAssetRightsRegistryService,
  createStoryboardRendererService,
  createVisualMaterializationInputReader,
  createVisualMaterializationPersistence,
  createVisualMaterializationService,
  validateVisualMaterialization
} from "../../src/index.js";
import { createLocalShellServerDependencies } from "../../src/backend/start.js";
import {
  createFakeRenderMaterializationReader,
  createStoryboardRendererDependenciesFixture
} from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

const sampleRoot = join(process.cwd(), "Projects/path-of-exile-2-return-of-the-ancients-content");
const workspaceRoot = join(process.cwd(), "Projects");
const projectId = "6c366483-1251-446e-be40-80c7788c9978";

describe("Path of Exile sample visual materialization", () => {
  it("persists complete composition fulfillment with visible review context", async () => {
    const artifactSet = JSON.parse(await readFile(join(sampleRoot, "artifacts/research-script-storyboard/active.json"), "utf8"));
    const materialization = JSON.parse(await readFile(join(sampleRoot, "artifacts/visual-materialization/active.json"), "utf8"));
    const manifest = JSON.parse(await readFile(join(sampleRoot, "project.json"), "utf8"));
    const expectedRequirements = artifactSet.storyboard.scenes.map((scene: {
      sceneId: string;
      visualRequirement: { requirementId: string };
    }) => ({ sceneId: scene.sceneId, requirementId: scene.visualRequirement.requirementId }));

    expect(validateVisualMaterialization(materialization, { expectedRequirements })).toEqual({
      valid: true,
      materialization,
      issues: []
    });
    expect(materialization.entries).toHaveLength(expectedRequirements.length);
    expect(materialization.entries.every((entry: {
      status: string;
      fulfillment?: { kind: string };
      context?: { attributionRefs: string[]; rightsWarningRefs: string[]; assumptions: string[] };
    }) =>
      entry.status === "fulfilled" &&
      entry.fulfillment?.kind === "composition-generated" &&
      entry.context !== undefined &&
      entry.context.attributionRefs.length > 0 &&
      entry.context.rightsWarningRefs.length > 0 &&
      entry.context.assumptions.length > 0
    )).toBe(true);
    expect(manifest.artifacts["visual-materialization"]).toEqual(expect.objectContaining({
      artifactId: "visual-materialization",
      path: "artifacts/visual-materialization/active.json",
      type: "visual-materialization"
    }));
  });

  it("reloads current inputs from disk with zero missing-media blockers and retained review warnings", async () => {
    const now = () => "2026-07-15T10:30:00.000Z";
    const local = createLocalShellServerDependencies({ workspaceRoot, now, environment: {} });
    const loadArtifact = local.artifacts?.loadActiveArtifactSet?.bind(local.artifacts);
    const readArtifactMetadata = local.artifacts?.readApprovalMetadata?.bind(local.artifacts);
    const readApproval = local.approvals?.readApproval?.bind(local.approvals);
    const loadProject = local.workspace.loadProject?.bind(local.workspace);
    if (loadArtifact === undefined || readArtifactMetadata === undefined || readApproval === undefined || loadProject === undefined) {
      throw new Error("Production local dependency graph is missing sample reload operations.");
    }
    const assetService = createAssetRightsRegistryService({
      createId: () => "sample-reload-asset",
      now,
      workspace: local.workspace,
      fileReferences: { exists: async () => true }
    });
    const registry = await assetService.ensureAssetRegistry({ projectId });
    if (registry.status !== "ready") throw new Error(`Sample registry reload failed: ${registry.status}`);
    expect(registry.registry.assets).toEqual({});

    const inputReader = createVisualMaterializationInputReader({
      storyboard: {
        async readCurrent() {
          const artifact = await loadArtifact({ projectId });
          const metadata = await readArtifactMetadata({ projectId, stage: "storyboard" });
          const approval = await readApproval({ projectId, stage: "storyboard" });
          if (artifact.status !== "loaded" || metadata.status !== "available" || approval.status !== "current") {
            return {
              status: "blocked" as const,
              issues: [{ code: "stale-storyboard-approval" as const, message: "Sample storyboard approval is not current." }]
            };
          }
          return {
            status: "current" as const,
            value: {
              identity: {
                artifactId: metadata.metadata.artifactId,
                artifactVersion: metadata.metadata.artifactVersion,
                artifactHash: metadata.metadata.artifactHash,
                approvalId: approval.approval.approvalId,
                approvedAt: approval.approval.approvedAt
              },
              requirements: artifact.artifactSet.storyboard.scenes.map((scene) => ({
                sceneId: scene.sceneId,
                requirementId: scene.visualRequirement.requirementId,
                kind: scene.visualRequirement.kind
              }))
            }
          };
        }
      },
      registry: { readCurrent: async () => ({ status: "current", value: registry.registry }) },
      assetFiles: { readCurrent: async () => ({ status: "current", value: [] }) }
    });
    const persistence = createVisualMaterializationPersistence({
      now,
      createAttemptId: () => "sample-reload-attempt",
      projectLocator: {
        async resolve() {
          const project = await loadProject({ projectId });
          return project.status === "loaded"
            ? { status: "ready" as const, projectPath: project.snapshot.projectPath }
            : { status: "not-found" as const };
        }
      },
      registry: { registerActive: async () => undefined }
    });
    const materializationService = createVisualMaterializationService({ now, inputReader, persistence });
    const readiness = await materializationService.readState({ projectId });

    expect(readiness.status).toBe("ready");
    if (readiness.status !== "ready") throw new Error(`Sample materialization reload failed: ${readiness.status}`);
    expect(readiness.materialization.entries).toHaveLength(12);
    expect(readiness.materialization.storyboard).toEqual(expect.objectContaining({
      artifactVersion: 4,
      approvalId: "structured-visual-1"
    }));
    expect(readiness.warnings).toHaveLength(12);
    expect(readiness.warnings).toEqual(expect.arrayContaining([
      expect.objectContaining({ code: "rights-warning", sceneId: "scene-1", requirementId: "visual-scene-1" })
    ]));
    expect(JSON.stringify(readiness.warnings).toLowerCase()).toContain("no legal judgment is implied");

    const rendererDependencies = createStoryboardRendererDependenciesFixture({
      materializationReader: createFakeRenderMaterializationReader(readiness)
    });
    const packageReadinessReader = rendererDependencies.packageReadinessReader;
    if (packageReadinessReader === undefined) throw new Error("Renderer fixture is missing package readiness.");
    const renderer = createStoryboardRendererService({
      ...rendererDependencies,
      packageReadinessReader: {
        async checkReadiness(input) {
          const packageReadiness = await packageReadinessReader.checkReadiness(input);
          return {
            ...packageReadiness,
            warnings: readiness.warnings.map((warning) => ({
              code: warning.code,
              severity: "warning" as const,
              message: warning.message
            }))
          };
        }
      }
    });
    const preflight = await renderer.readPreflight({ projectId });

    expect(preflight.status).toBe("ready");
    expect(preflight.requiredAssetIds).toEqual([]);
    expect(preflight.blockingIssues.map((issue) => issue.code)).not.toEqual(
      expect.arrayContaining(["missing-media-reference", "missing-asset", "invalid-asset-reference"])
    );
    expect(preflight.warnings).toHaveLength(12);
  });
});
