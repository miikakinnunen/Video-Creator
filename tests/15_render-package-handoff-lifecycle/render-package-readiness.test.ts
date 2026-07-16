/** Exercises current-input composition and pure readiness through root exports. */
import { describe, expect, it } from "vitest";

import {
  createRenderPackageInputReader,
  deriveRenderPackageReadiness,
  type RenderPackageIssue,
  type RenderPackageManifest,
  type RenderPackageMemberValidationResult,
  type RenderPackageUpstreamIdentities
} from "../../src/index.js";

import { createValidRenderPackageManifestFixture } from "./fixtures/render-package-fixtures.js";

function manifest(): RenderPackageManifest {
  return createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest;
}

function verifiedMembers(value: RenderPackageManifest): RenderPackageMemberValidationResult {
  return {
    valid: true,
    members: value.members.map((member) => ({
      path: member.path,
      resolvedProjectPath: `/project/${member.path}`,
      byteSize: member.byteSize,
      contentHash: member.contentHash
    })),
    issues: []
  };
}

function input(value: RenderPackageManifest) {
  return {
    projectId: value.projectId,
    projectPath: "/project",
    identity: {
      projectId: value.projectId,
      packageId: value.packageId,
      packageVersion: value.packageVersion,
      packageHash: value.packageHash
    },
    manifest: value
  } as const;
}

function reader(
  current: RenderPackageUpstreamIdentities,
  members: RenderPackageMemberValidationResult
) {
  return createRenderPackageInputReader({
    upstreamReader: { readCurrent: async () => ({ status: "current", identities: current }) },
    memberValidator: { validate: async () => members }
  });
}

describe("render-package readiness", () => {
  it("reads current upstream and member inputs and derives ready", async () => {
    const value = manifest();
    const read = await reader(value.upstream, verifiedMembers(value)).read(input(value));

    expect(read).toEqual(expect.objectContaining({ status: "ready" }));
    if (read.status !== "ready") throw new Error("expected current inputs");
    expect(deriveRenderPackageReadiness(read.value)).toEqual({
      status: "ready",
      identity: input(value).identity,
      manifest: value,
      members: verifiedMembers(value).members,
      qualityReview: {
        status: "unavailable",
        reason: "quality-review-declaration-missing",
        recovery: "regenerate-render-package",
        targetSkill: "video-render-package"
      },
      warnings: value.warnings,
      issues: []
    });
  });

  it("derives stale with bound and current upstream identities", async () => {
    const value = manifest();
    const current: RenderPackageUpstreamIdentities = {
      ...structuredClone(value.upstream),
      productionTimeline: {
        ...value.upstream.productionTimeline,
        artifactHash: `sha256:${"a".repeat(64)}`
      }
    };
    const read = await reader(current, verifiedMembers(value)).read(input(value));

    if (read.status !== "ready") throw new Error("expected readable inputs");
    expect(deriveRenderPackageReadiness(read.value)).toEqual(
      expect.objectContaining({
        status: "stale",
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "stale-upstream-input",
            upstream: "productionTimeline",
            expectedIdentity: expect.stringContaining(value.upstream.productionTimeline.artifactHash),
            actualIdentity: expect.stringContaining(current.productionTimeline.artifactHash)
          })
        ])
      })
    );
  });

  it("derives blocked from current member failures", async () => {
    const value = manifest();
    const issue: RenderPackageIssue = {
      code: "changed-member-hash",
      memberPath: value.members[0].path,
      message: "Current bytes changed",
      recovery: "restore-package-member"
    };
    const read = await reader(value.upstream, { valid: false, members: [], issues: [issue] }).read(input(value));

    if (read.status !== "ready") throw new Error("expected readable inputs");
    expect(deriveRenderPackageReadiness(read.value)).toEqual({
      status: "blocked",
      identity: input(value).identity,
      issues: [issue],
      warnings: value.warnings
    });
  });

  it("returns blocked when current upstream inputs cannot be read", async () => {
    const value = manifest();
    const issue: RenderPackageIssue = {
      code: "missing-upstream-input",
      upstream: "narration",
      message: "Current narration is missing",
      recovery: "refresh-upstream-inputs"
    };
    const inputReader = createRenderPackageInputReader({
      upstreamReader: { readCurrent: async () => ({ status: "blocked", issues: [issue] }) },
      memberValidator: { validate: async () => verifiedMembers(value) }
    });

    await expect(inputReader.read(input(value))).resolves.toEqual({ status: "blocked", issues: [issue] });
  });
});
