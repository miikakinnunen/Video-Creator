/**
 * Protects guided schema-1 registry inspection and upgrade through public
 * package boundaries. Concrete media inspection remains a later-phase adapter.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import { inspectAssetRegistry, runAssetCommand } from "../../src/index.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

const now = "2026-07-14T10:00:00.000Z";
const verifiedHash = `sha256:${"b".repeat(64)}`;

function legacyRegistry(projectId = "project-legacy") {
  return {
    schemaVersion: 1,
    projectId,
    assets: {
      "asset-legacy": {
        assetId: "asset-legacy",
        type: "screenshot",
        reference: { kind: "project-file", path: "assets/legacy.png" },
        attribution: { text: "Original attribution", license: "Unknown" },
        rightsStatus: "unclear",
        rightsNotes: "Operator must review.",
        approvalStatus: "needs-review",
        warnings: [],
        createdAt: now,
        updatedAt: now
      }
    },
    createdAt: now,
    updatedAt: now
  } as const;
}

describe("legacy asset registry migration", () => {
  it("keeps readable schema-1 rights metadata inspectable and requires file identity", () => {
    const legacy = legacyRegistry();

    expect(inspectAssetRegistry(legacy)).toEqual({
      status: "inspection-required",
      registry: legacy,
      assets: [
        {
          assetId: "asset-legacy",
          reference: { kind: "project-file", path: "assets/legacy.png" },
          status: "inspection-required"
        }
      ]
    });
  });

  it("upgrades verified files and usages without inventing rights or approval decisions", async () => {
    const fixture = await createLegacyProject();
    try {
      const result = await runAssetCommand({
        command: "upgrade-registry",
        dependencies: dependencies(fixture.workspaceService, {
          status: "verified",
          contentHash: verifiedHash,
          byteSize: 4,
          mediaType: "image/png"
        }),
        projectId: fixture.projectId,
        intendedUsagesByAssetId: {
          "asset-legacy": [
            { sceneId: "scene-1", requirementId: "visual-scene-1" },
            { sceneId: "scene-2", requirementId: "visual-scene-2" }
          ]
        }
      } as never);

      expect(result).toEqual(
        expect.objectContaining({
          ok: true,
          code: "asset-registry-upgraded",
          data: expect.objectContaining({
            status: "upgraded",
            registry: expect.objectContaining({ schemaVersion: 2 })
          })
        })
      );
      const persisted = JSON.parse(await readFile(fixture.registryPath, "utf8"));
      expect(persisted.assets["asset-legacy"]).toEqual(
        expect.objectContaining({
          contentHash: verifiedHash,
          byteSize: 4,
          mediaType: "image/png",
          intendedUsages: [
            { sceneId: "scene-1", requirementId: "visual-scene-1" },
            { sceneId: "scene-2", requirementId: "visual-scene-2" }
          ],
          rightsStatus: "unclear",
          rightsNotes: "Operator must review.",
          approvalStatus: "needs-review",
          attribution: { text: "Original attribution", license: "Unknown" }
        })
      );
    } finally {
      await fixture.cleanup();
    }
  });

  it.each(["missing", "unsafe"] as const)("reports %s legacy files without changing registry or manifest", async (status) => {
    const fixture = await createLegacyProject();
    try {
      const beforeManifest = await fixture.workspaceService.loadProject({ projectId: fixture.projectId });
      const result = await runAssetCommand({
        command: "upgrade-registry",
        dependencies: dependencies(fixture.workspaceService, { status, message: `${status} legacy file` }),
        projectId: fixture.projectId,
        intendedUsagesByAssetId: {
          "asset-legacy": [{ sceneId: "scene-1", requirementId: "visual-scene-1" }]
        }
      } as never);

      expect(result).toEqual(
        expect.objectContaining({
          code: "asset-registry-upgrade-inspection-required",
          data: {
            status: "inspection-required",
            issues: [expect.objectContaining({ assetId: "asset-legacy", code: status })]
          }
        })
      );
      await expect(readFile(fixture.registryPath, "utf8")).resolves.toBe(fixture.legacyRaw);
      await expect(fixture.workspaceService.loadProject({ projectId: fixture.projectId })).resolves.toEqual(beforeManifest);
    } finally {
      await fixture.cleanup();
    }
  });

  it("restores the previous valid registry when activation registration fails", async () => {
    const fixture = await createLegacyProject();
    try {
      const beforeManifest = await fixture.workspaceService.loadProject({ projectId: fixture.projectId });
      const failingWorkspace = {
        capability: fixture.workspaceService.capability,
        loadProject: fixture.workspaceService.loadProject,
        registerArtifact: async () => {
          throw new Error("injected registration failure");
        }
      };
      const result = await runAssetCommand({
        command: "upgrade-registry",
        dependencies: dependencies(failingWorkspace, {
          status: "verified",
          contentHash: verifiedHash,
          byteSize: 4,
          mediaType: "image/png"
        }),
        projectId: fixture.projectId,
        intendedUsagesByAssetId: {
          "asset-legacy": [{ sceneId: "scene-1", requirementId: "visual-scene-1" }]
        }
      } as never);

      expect(result).toEqual(
        expect.objectContaining({
          code: "asset-registry-upgrade-failed",
          data: { status: "dependency-failed", dependency: "workspace.registerArtifact", message: "injected registration failure" }
        })
      );
      await expect(readFile(fixture.registryPath, "utf8")).resolves.toBe(fixture.legacyRaw);
      await expect(fixture.workspaceService.loadProject({ projectId: fixture.projectId })).resolves.toEqual(beforeManifest);
    } finally {
      await fixture.cleanup();
    }
  });

  it("preserves the previous registry and manifest when proposed usages fail validation", async () => {
    const fixture = await createLegacyProject();
    try {
      const beforeManifest = await fixture.workspaceService.loadProject({ projectId: fixture.projectId });
      const result = await runAssetCommand({
        command: "upgrade-registry",
        dependencies: dependencies(fixture.workspaceService, {
          status: "verified",
          contentHash: verifiedHash,
          byteSize: 4,
          mediaType: "image/png"
        }),
        projectId: fixture.projectId,
        intendedUsagesByAssetId: { "asset-legacy": [] }
      } as never);

      expect(result).toEqual(
        expect.objectContaining({
          code: "asset-registry-upgrade-failed",
          data: expect.objectContaining({
            status: "invalid",
            issues: expect.arrayContaining([
              "assets.asset-legacy.intendedUsages must contain at least one usage"
            ])
          })
        })
      );
      await expect(readFile(fixture.registryPath, "utf8")).resolves.toBe(fixture.legacyRaw);
      await expect(fixture.workspaceService.loadProject({ projectId: fixture.projectId })).resolves.toEqual(beforeManifest);
    } finally {
      await fixture.cleanup();
    }
  });
});

function dependencies(workspace: object, inspection: object) {
  return {
    createId: () => "unused",
    now: () => "2026-07-14T11:00:00.000Z",
    workspace,
    fileReferences: {
      exists: async () => true,
      inspectIdentity: async () => inspection
    }
  };
}

async function createLegacyProject() {
  const workspace = await createTempWorkspace();
  const workspaceService = createWorkspaceService({
    workspaceRoot: workspace.rootPath,
    idGenerator: () => "project-legacy",
    now: () => now
  });
  const project = await workspaceService.createProject({ source: { kind: "topic", value: "legacy assets" } });
  const legacy = legacyRegistry(project.projectId);
  const legacyRaw = `${JSON.stringify(legacy, null, 2)}\n`;
  const registryPath = join(project.projectPath, "assets", "asset-registry.json");
  await mkdir(dirname(registryPath), { recursive: true });
  await writeFile(registryPath, legacyRaw, "utf8");
  await workspaceService.registerArtifact({
    projectId: project.projectId,
    stageId: "assets",
    artifactId: "asset-registry",
    path: "assets/asset-registry.json",
    type: "asset-registry"
  });
  return {
    projectId: project.projectId,
    registryPath,
    legacyRaw,
    workspaceService,
    cleanup: workspace.cleanup
  };
}
