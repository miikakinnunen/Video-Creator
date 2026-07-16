import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import * as VideoCreator from "../../src/index.js";
import {
  createWorkspaceService,
  hashAssetRegistry,
  hashRenderPackageManifest,
  type AssetRegistry,
  type RenderPackageManifest
} from "../../src/index.js";
import type { RenderPackageReferenceInspection } from "../../src/index.js";
import {
  createValidRenderPackageManifestFixture,
  representativePackageFiles,
  renderPackageFixtureNow
} from "../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";

describe("production render-package adapters", () => {
  it("resolves one current approved package through public services over a disposable workspace", async () => {
    const workspaceRoot = await mkdtemp(join(tmpdir(), "video-creator-render-package-runtime-"));
    onTestFinished(() => rm(workspaceRoot, { recursive: true, force: true }));
    const workspace = createWorkspaceService({ workspaceRoot });
    const project = await workspace.createProject({ source: { kind: "topic", value: "runtime adapters" } });
    const manifest = currentManifest(project.projectId);
    await writePackage(project.projectPath);

    const assetRegistry: AssetRegistry = {
      schemaVersion: 2,
      projectId: project.projectId,
      assets: {},
      createdAt: renderPackageFixtureNow,
      updatedAt: renderPackageFixtureNow
    };
    let currentUpstream = manifest.upstream;
    let approvedIdentity = { packageVersion: manifest.packageVersion, packageHash: manifest.packageHash };
    let approvalAvailable = true;
    const createProductionRenderPackageAdapters = (VideoCreator as unknown as {
      createProductionRenderPackageAdapters(input: unknown): {
        service: import("../../src/index.js").RenderPackageService;
      };
    }).createProductionRenderPackageAdapters;
    const adapters = createProductionRenderPackageAdapters({
      now: () => renderPackageFixtureNow,
      createId: () => "package-activation-1",
      workspace,
      approvals: {
        readApproval: async () => approvalAvailable ? ({
          status: "current" as const,
          approval: {
            approvalId: "approval-package-1",
            stage: "render_package",
            artifactId: "render-package-manifest",
            artifactVersion: approvedIdentity.packageVersion,
            artifactHash: approvedIdentity.packageHash,
            approver: "operator@example.com",
            approvedAt: renderPackageFixtureNow,
            status: "approved"
          }
        }) : ({ status: "missing" as const, stage: "render_package" as const })
      },
      timeline: {
        readiness: async () => ({
          status: "ready",
          artifactRef: "artifacts/production-timeline/active.json",
          timeline: {
            schemaVersion: 1,
            projectId: project.projectId,
            inputs: {
              scriptApproval: { ...manifest.upstream.storyboardApproval, stage: "script" },
              storyboardApproval: { ...manifest.upstream.storyboardApproval, stage: "storyboard" },
              narration: {
                artifactId: manifest.upstream.narration.artifactId,
                artifactRef: "artifacts/narration/active.json",
                schemaVersion: 1,
                version: manifest.upstream.narration.artifactVersion,
                hash: manifest.upstream.narration.artifactHash
              },
              speechTiming: {
                artifactId: "speech-timing",
                artifactRef: "artifacts/narration/speech-timing.json",
                schemaVersion: 1,
                version: 1,
                hash: `sha256:${"7".repeat(64)}`
              },
              captions: {
                richJsonArtifactRef: "artifacts/narration/captions.json",
                srtArtifactRef: "artifacts/narration/captions.srt",
                vttArtifactRef: "artifacts/narration/captions.vtt",
                cueSetHash: manifest.upstream.captions.artifactHash
              }
            },
            spans: [],
            coverage: {
              sceneCount: 1,
              scriptSectionCount: 1,
              narrationSegmentCount: 1,
              audioArtifactCount: 1,
              captionCueCount: 1,
              spokenDurationSeconds: 2,
              nonSpeechDurationSeconds: 0,
              totalDurationSeconds: 2
            },
            version: {
              version: manifest.upstream.productionTimeline.artifactVersion,
              hash: manifest.upstream.productionTimeline.artifactHash,
              artifactRef: "artifacts/production-timeline/active.json",
              active: true,
              createdAt: renderPackageFixtureNow,
              updatedAt: renderPackageFixtureNow
            },
            versionHistory: [],
            createdAt: renderPackageFixtureNow,
            updatedAt: renderPackageFixtureNow
          },
          summary: {
            sceneCount: 1,
            scriptSectionCount: 1,
            narrationSegmentCount: 1,
            audioArtifactCount: 1,
            captionCueCount: 1,
            spokenDurationSeconds: 2,
            nonSpeechDurationSeconds: 0,
            totalDurationSeconds: 2
          },
          issues: []
        })
      },
      materialization: {
        readState: async () => ({
          status: "ready",
          artifactRef: "artifacts/visual-materialization/active.json",
          materialization: {
            schemaVersion: 1,
            projectId: project.projectId,
            generator: { generatorId: "fixture", generatorVersion: "1" },
            storyboard: {
              artifactId: manifest.upstream.storyboardApproval.artifactId,
              artifactVersion: manifest.upstream.storyboardApproval.artifactVersion,
              artifactHash: manifest.upstream.storyboardApproval.artifactHash
            },
            entries: [],
            version: {
              version: manifest.upstream.visualMaterialization.artifactVersion,
              hash: manifest.upstream.visualMaterialization.artifactHash,
              artifactRef: "artifacts/visual-materialization/active.json",
              active: true,
              createdAt: renderPackageFixtureNow,
              updatedAt: renderPackageFixtureNow
            },
            versionHistory: [],
            createdAt: renderPackageFixtureNow,
            updatedAt: renderPackageFixtureNow
          },
          issues: [],
          warnings: []
        })
      },
      assets: {
        ensureAssetRegistry: async () => ({
          status: "ready",
          projectPath: project.projectPath,
          path: "artifacts/assets/registry.json",
          registry: assetRegistry,
          manifest: project.manifest
        })
      },
      referenceInspector: {
        inspectReferences: async (member: { readonly path: string }): Promise<RenderPackageReferenceInspection> => ({
          sourcePath: member.path,
          localReferences: [],
          remoteReferences: []
        })
      },
      upstreamReader: { readCurrent: async () => ({ status: "current", identities: currentUpstream }) }
    });

    const imported = await adapters.service.importCandidate({
      projectId: project.projectId,
      projectPath: project.projectPath,
      manifest
    });
    expect(imported).toMatchObject({ status: "activated", identity: { packageHash: manifest.packageHash } });
    await expect(adapters.service.checkReadiness({ projectId: project.projectId })).resolves.toMatchObject({
      status: "ready",
      identity: { packageHash: manifest.packageHash }
    });
    await expect(adapters.service.resolveExecutionInput({ projectId: project.projectId })).resolves.toMatchObject({
      status: "ready",
      input: {
        packageHash: manifest.packageHash,
        approvalId: "approval-package-1",
        packageRoot: manifest.packageRoot,
        entrypoint: manifest.renderSettings.entrypoint
      }
    });

    const state = JSON.stringify(await adapters.service.readState({ projectId: project.projectId }));
    expect(state).not.toContain(project.projectPath);
    expect(hashAssetRegistry(assetRegistry)).toBe(manifest.upstream.assetRegistry.artifactHash);

    approvalAvailable = false;
    await expect(adapters.service.resolveExecutionInput({ projectId: project.projectId })).resolves.toMatchObject({
      status: "blocked",
      issues: [expect.objectContaining({ code: "package-approval-missing" })]
    });
    approvalAvailable = true;

    currentUpstream = {
      ...manifest.upstream,
      captions: { ...manifest.upstream.captions, artifactHash: `sha256:${"9".repeat(64)}` }
    };
    await expect(adapters.service.checkReadiness({ projectId: project.projectId })).resolves.toMatchObject({
      status: "stale",
      issues: [expect.objectContaining({ code: "stale-upstream-input", upstream: "captions" })]
    });
    currentUpstream = manifest.upstream;

    const compositionPath = join(project.projectPath, "render-package/composition/index.html");
    await writeFile(compositionPath, "changed package member");
    await expect(adapters.service.checkReadiness({ projectId: project.projectId })).resolves.toMatchObject({
      status: "blocked",
      issues: expect.arrayContaining([expect.objectContaining({ code: "changed-member-hash" })])
    });
    await writeFile(compositionPath, representativePackageFiles["render-package/composition/index.html"]);

    const successorBase = { ...manifest, packageVersion: 2 };
    const successor = { ...successorBase, packageHash: hashRenderPackageManifest(successorBase) };
    await expect(adapters.service.importCandidate({
      projectId: project.projectId,
      projectPath: project.projectPath,
      manifest: successor
    })).resolves.toMatchObject({ status: "activated", identity: { packageVersion: 2, packageHash: successor.packageHash } });
    approvedIdentity = { packageVersion: 2, packageHash: successor.packageHash };
    await expect(adapters.service.resolveExecutionInput({ projectId: project.projectId })).resolves.toMatchObject({
      status: "ready",
      input: { packageVersion: 2, packageHash: successor.packageHash, approvalId: "approval-package-1" }
    });
  });
});

function currentManifest(projectId: string): RenderPackageManifest {
  const fixture = createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest;
  const assetRegistry: AssetRegistry = {
    schemaVersion: 2,
    projectId,
    assets: {},
    createdAt: renderPackageFixtureNow,
    updatedAt: renderPackageFixtureNow
  };
  const value = {
    ...fixture,
    projectId,
    upstream: {
      ...fixture.upstream,
      assetRegistry: {
        ...fixture.upstream.assetRegistry,
        artifactHash: hashAssetRegistry(assetRegistry)
      }
    }
  };
  return { ...value, packageHash: hashRenderPackageManifest(value) };
}

async function writePackage(projectPath: string): Promise<void> {
  for (const [path, contents] of Object.entries(representativePackageFiles)) {
    const target = join(projectPath, path);
    await mkdir(join(target, ".."), { recursive: true });
    await writeFile(target, contents);
  }
}
