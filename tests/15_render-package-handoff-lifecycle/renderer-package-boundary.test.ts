import { describe, expect, it } from "vitest";

import {
  createStoryboardRendererService,
  hashRenderPackageManifest,
  renderPackageArtifactId,
  type ApprovalRecord,
  type RenderPackageManifest
} from "../../src/index.js";
import {
  createStoryboardRendererDependenciesFixture,
  renderFixtureProjectId
} from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";
import { createValidRenderPackageManifestFixture } from "./fixtures/render-package-fixtures.js";

describe("renderer approved-package boundary", () => {
  it("uses package readiness, package approval, and frozen execution input without authoring reads", async () => {
    const fixture = createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest;
    const value = {
      ...fixture,
      projectId: renderFixtureProjectId,
      upstream: {
        ...fixture.upstream,
        productionTimeline: {
          ...fixture.upstream.productionTimeline,
          artifactVersion: 1,
          artifactHash: "sha256:timeline-v1",
          durationMs: 6400
        }
      }
    } as RenderPackageManifest;
    const manifest = { ...value, packageHash: hashRenderPackageManifest(value) };
    const calls: string[] = [];
    const packageApproval: ApprovalRecord = {
      approvalId: "approval-render-package-1",
      stage: "render_package",
      artifactId: renderPackageArtifactId,
      artifactVersion: manifest.packageVersion,
      artifactHash: manifest.packageHash,
      approver: "operator@example.com",
      approvedAt: "2026-07-15T13:00:00.000Z"
    };
    const legacyFailure = async () => {
      throw new Error("legacy package-authoring dependency must not be read by package preflight");
    };
    const dependencies = createStoryboardRendererDependenciesFixture({
      storyboardReader: { readStoryboard: legacyFailure },
      approvalReader: { readStoryboardApproval: legacyFailure },
      materializationReader: { readReadiness: legacyFailure },
      assetUsageReader: { checkUsage: legacyFailure },
      assetWarningReader: { readWarnings: legacyFailure },
      packageReadinessReader: {
        async checkReadiness() {
          calls.push("readiness");
          return {
            status: "ready" as const,
            identity: {
              projectId: renderFixtureProjectId,
              packageId: manifest.packageId,
              packageVersion: manifest.packageVersion,
              packageHash: manifest.packageHash
            },
            manifest,
            members: manifest.members.map((member) => ({
              path: member.path,
              resolvedProjectPath: `/project/${member.path}`,
              byteSize: member.byteSize,
              contentHash: member.contentHash
            })),
            warnings: manifest.warnings,
            issues: []
          };
        }
      },
      packageApprovalReader: {
        async readApproval() {
          calls.push("approval");
          return { status: "current" as const, approval: packageApproval };
        }
      },
      executionInputReader: {
        async resolveExecutionInput() {
          calls.push("execution");
          return {
            status: "ready" as const,
            input: {
              projectId: renderFixtureProjectId,
              packageId: manifest.packageId,
              packageVersion: manifest.packageVersion,
              packageHash: manifest.packageHash,
              packageRoot: manifest.packageRoot,
              entrypoint: manifest.renderSettings.entrypoint,
              renderSettings: manifest.renderSettings,
              members: manifest.members.map((member) => ({
                path: member.path,
                resolvedProjectPath: `/project/${member.path}`,
                byteSize: member.byteSize,
                contentHash: member.contentHash
              })),
              timelineIdentity: manifest.upstream.productionTimeline,
              approvalId: packageApproval.approvalId
            }
          };
        }
      }
    });

    const preflight = await createStoryboardRendererService(dependencies).readPreflight({
      projectId: renderFixtureProjectId
    });

    expect(calls).toEqual(["readiness", "approval", "execution", "readiness", "approval", "execution"]);
    expect(preflight).toEqual(expect.objectContaining({
      status: "ready",
      renderPackage: expect.objectContaining({
        packageId: manifest.packageId,
        packageVersion: manifest.packageVersion,
        packageHash: manifest.packageHash,
        approvalId: packageApproval.approvalId,
        entrypoint: manifest.renderSettings.entrypoint
      }),
      blockingIssues: [],
      tools: expect.arrayContaining([expect.objectContaining({ tool: "hyperframes", status: "available" })])
    }));
  });
});
