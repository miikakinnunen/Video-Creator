import { describe, expect, it } from "vitest";

import {
  createProductionRenderPackageUpstreamReader,
  hashAssetRegistry,
  type AssetRegistry,
  type RenderPackageManifest
} from "../../src/index.js";
import {
  createValidRenderPackageManifestFixture,
  renderPackageFixtureNow
} from "../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";

describe("production render-package upstream reader", () => {
  it("derives the exact current identity snapshot from public timeline, materialization, and asset services", async () => {
    const manifest = createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest;
    const registry: AssetRegistry = {
      schemaVersion: 2,
      projectId: manifest.projectId,
      assets: {},
      createdAt: renderPackageFixtureNow,
      updatedAt: renderPackageFixtureNow
    };
    const expected = {
      ...manifest.upstream,
      assetRegistry: {
        ...manifest.upstream.assetRegistry,
        artifactVersion: registry.schemaVersion,
        artifactHash: hashAssetRegistry(registry)
      }
    };
    const reader = createProductionRenderPackageUpstreamReader({
      workspace: {
        loadProject: async () => ({
          status: "loaded",
          snapshot: {
            manifest: { artifacts: Object.fromEntries([
              registration(
                { ...expected.productionTimeline, artifactHash: `sha256:${"f".repeat(64)}` },
                "artifacts/production-timeline/active.json"
              ),
              registration(expected.narration, "artifacts/narration/active.json"),
              registration(expected.captions, "artifacts/narration/captions.json"),
              registration(expected.visualMaterialization, "artifacts/visual-materialization/active.json"),
              registration(expected.assetRegistry, "artifacts/assets/registry.json")
            ].map((artifact) => [artifact.artifactId, artifact])) }
          }
        })
      },
      timeline: {
        readiness: async () => ({
          status: "ready",
          artifactRef: "artifacts/production-timeline/active.json",
          timeline: {
            projectId: manifest.projectId,
            inputs: {
              storyboardApproval: { ...expected.storyboardApproval, stage: "storyboard" },
              narration: {
                artifactId: expected.narration.artifactId,
                artifactRef: "artifacts/narration/active.json",
                version: expected.narration.artifactVersion,
                hash: expected.narration.artifactHash
              },
              captions: {
                richJsonArtifactRef: "artifacts/narration/captions.json",
                cueSetHash: expected.captions.artifactHash
              }
            },
            coverage: { totalDurationSeconds: expected.productionTimeline.durationMs / 1_000 },
            version: {
              version: expected.productionTimeline.artifactVersion,
              hash: expected.productionTimeline.artifactHash
            }
          }
        })
      },
      materialization: {
        readState: async () => ({
          status: "ready",
          artifactRef: "artifacts/visual-materialization/active.json",
          materialization: {
            version: {
              version: expected.visualMaterialization.artifactVersion,
              hash: expected.visualMaterialization.artifactHash
            }
          }
        })
      },
      assets: {
        ensureAssetRegistry: async () => ({ status: "ready", path: "artifacts/assets/registry.json", registry })
      }
    } as never);

    await expect(reader.readCurrent(manifest.projectId)).resolves.toEqual({
      status: "current",
      sceneImages: [],
      identities: expected
    });
  });

  it("returns an upstream-specific issue when a current source is unavailable", async () => {
    const reader = createProductionRenderPackageUpstreamReader({
      workspace: { loadProject: async () => ({ status: "not-found", projectId: "project" }) },
      timeline: { readiness: async () => ({ status: "blocked", issues: [{ code: "missing-timeline", message: "missing" }] }) },
      materialization: { readState: async () => ({ status: "blocked", issues: [], warnings: [] }) },
      assets: { ensureAssetRegistry: async () => ({ status: "not-found", projectId: "project" }) }
    } as never);

    await expect(reader.readCurrent("project")).resolves.toMatchObject({
      status: "blocked",
      issues: [
        expect.objectContaining({ code: "missing-upstream-input", field: "productionTimeline" }),
        expect.objectContaining({ code: "missing-upstream-input", field: "visualMaterialization" }),
        expect.objectContaining({ code: "missing-upstream-input", field: "assetRegistry" })
      ]
    });
  });
});

function registration(
  identity: { readonly artifactId: string; readonly artifactVersion: number; readonly artifactHash: string },
  path: string
) {
  return {
    artifactId: identity.artifactId,
    stageId: "fixture",
    path,
    type: "fixture",
    version: identity.artifactVersion,
    hash: identity.artifactHash,
    createdAt: renderPackageFixtureNow,
    updatedAt: renderPackageFixtureNow
  };
}
