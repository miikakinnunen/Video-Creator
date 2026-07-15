import { describe, expect, it } from "vitest";

import {
  createStoryboardRendererService,
  hashRenderPackageManifest,
  renderPackageArtifactId,
  type ApprovalHistoryEntry,
  type ApprovalRecord,
  type ReadApprovalResult,
  type RenderPackageIssue,
  type RenderPackageManifest,
  type RenderPackageReadinessResult,
  type ResolveRenderPackageExecutionInputResult
} from "../../src/index.js";
import {
  createFakeRenderToolChecker,
  createFakeRenderProductionTimelineReader,
  createRenderProductionTimelineFixture,
  createStoryboardRendererDependenciesFixture,
  createUnavailableRenderToolCheckResultFixture,
  renderFixtureProjectId
} from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";
import { createValidRenderPackageManifestFixture } from "./fixtures/render-package-fixtures.js";

const approvedAt = "2026-07-15T14:00:00.000Z";

describe("renderer package preflight", () => {
  it.each([
    {
      label: "missing package",
      readiness: blockedIssue({ code: "package-not-ready", message: "No active render package is available", recovery: "import-render-package" }),
      approval: { status: "missing", stage: "render_package" } as ReadApprovalResult,
      expected: { code: "missing-render-package" }
    },
    {
      label: "changed member",
      readiness: blockedIssue({
        code: "changed-member-hash",
        message: "Composition bytes changed",
        recovery: "restore-package-member",
        memberPath: "render-package/composition/index.html",
        expectedIdentity: "sha256:expected",
        actualIdentity: "sha256:current"
      }),
      approval: currentApproval(),
      expected: {
        code: "changed-render-package-member",
        memberPath: "render-package/composition/index.html",
        expectedIdentity: "sha256:expected",
        actualIdentity: "sha256:current"
      }
    },
    {
      label: "stale upstream",
      readiness: staleIssue({
        code: "stale-upstream-input",
        message: "Timeline identity changed",
        recovery: "regenerate-render-package",
        upstream: "productionTimeline",
        expectedIdentity: "timeline:v1:bound",
        actualIdentity: "timeline:v2:current"
      }),
      approval: currentApproval(),
      expected: {
        code: "stale-render-package-upstream",
        upstream: "productionTimeline",
        expectedIdentity: "timeline:v1:bound",
        actualIdentity: "timeline:v2:current"
      }
    }
  ])("reports precise $label diagnostics", async ({ readiness, approval, expected }) => {
    const service = createService({ readiness, approval, execution: blockedExecution(readiness.issues) });
    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("blocked");
    expect(preflight.blockingIssues).toEqual(expect.arrayContaining([
      expect.objectContaining({ severity: "blocking", ...expected })
    ]));
  });

  it.each(["missing", "stale", "invalidated", "superseded"] as const)(
    "reports %s package approval precisely",
    async (status) => {
      const approval = packageApprovalState(status);
      const service = createService({
        readiness: readyPackage().readiness,
        approval,
        execution: blockedExecution([{
          code: `package-approval-${status}` as RenderPackageIssue["code"],
          message: `Package approval is ${status}`,
          recovery: "approve-render-package"
        }])
      });
      const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

      expect(preflight.status).toBe("blocked");
      expect(preflight.blockingIssues).toEqual(expect.arrayContaining([
        expect.objectContaining({
          code: `${status === "missing" ? "missing" : status}-render-package-approval`,
          severity: "blocking"
        })
      ]));
    }
  );

  it("keeps package rights warnings non-blocking with member and asset identity", async () => {
    const ready = readyPackage({
      warnings: [{
        code: "rights-review-required",
        severity: "warning",
        message: "Operator review is required; this is not a legal judgment.",
        memberPath: "render-package/media/hero.svg",
        assetId: "asset-hero"
      }]
    });
    const preflight = await createService(ready).readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("ready");
    expect(preflight.warnings).toEqual([{
      code: "rights-warning",
      severity: "warning",
      message: "Operator review is required; this is not a legal judgment.",
      memberPath: "render-package/media/hero.svg",
      assetId: "asset-hero"
    }]);
  });

  it("blocks when the package-bound timeline and current canonical timeline identities disagree", async () => {
    const ready = readyPackage();
    const currentTimeline = {
      ...createRenderProductionTimelineFixture(),
      version: {
        ...createRenderProductionTimelineFixture().version!,
        version: 2,
        hash: "sha256:timeline-v2"
      }
    };
    const service = createStoryboardRendererService({
      ...packageDependencies(ready),
      timelineReader: createFakeRenderProductionTimelineReader({
        status: "ready",
        timeline: currentTimeline,
        artifactRef: "artifacts/production-timeline/active.json",
        summary: currentTimeline.coverage,
        issues: []
      })
    });

    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("blocked");
    expect(preflight.blockingIssues).toEqual(expect.arrayContaining([
      expect.objectContaining({
        code: "stale-render-package-upstream",
        upstream: "productionTimeline",
        expectedIdentity: "production-timeline:1:sha256:timeline-v1",
        actualIdentity: "production-timeline:2:sha256:timeline-v2"
      })
    ]));
  });

  it.each([
    ["hyperframes", "tool-unavailable"],
    ["hyperframes-browser", "browser-unavailable"],
    ["ffmpeg", "ffmpeg-unavailable"],
    ["ffprobe", "ffprobe-unavailable"],
    ["disk", "insufficient-disk-space"]
  ] as const)("retains actionable %s blocking diagnostics", async (tool, expectedCode) => {
    const dependencies = packageDependencies(readyPackage());
    const key = tool === "hyperframes-browser" ? "browser" : tool;
    const service = createStoryboardRendererService({
      ...dependencies,
      [key]: createFakeRenderToolChecker(createUnavailableRenderToolCheckResultFixture(tool))
    });
    const preflight = await service.readPreflight({ projectId: renderFixtureProjectId });

    expect(preflight.status).toBe("blocked");
    expect(preflight.blockingIssues).toEqual(expect.arrayContaining([
      expect.objectContaining({ code: expectedCode, tool, severity: "blocking" })
    ]));
  });
});

function manifestFixture(overrides: Partial<RenderPackageManifest> = {}): RenderPackageManifest {
  const fixture = createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest;
  const source = {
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
    },
    ...overrides
  } as RenderPackageManifest;
  return { ...source, packageHash: hashRenderPackageManifest(source) };
}

function identity(manifest = manifestFixture()) {
  return {
    projectId: renderFixtureProjectId,
    packageId: manifest.packageId,
    packageVersion: manifest.packageVersion,
    packageHash: manifest.packageHash
  };
}

function currentApproval(manifest = manifestFixture()): Extract<ReadApprovalResult, { readonly status: "current" }> {
  return { status: "current", approval: approvalRecord(manifest) };
}

function approvalRecord(manifest = manifestFixture()): ApprovalRecord {
  return {
    approvalId: "approval-render-package-1",
    stage: "render_package",
    artifactId: renderPackageArtifactId,
    artifactVersion: manifest.packageVersion,
    artifactHash: manifest.packageHash,
    approver: "operator@example.com",
    approvedAt
  };
}

function packageApprovalState(status: "missing" | "stale" | "invalidated" | "superseded"): ReadApprovalResult {
  if (status === "missing") return { status, stage: "render_package" };
  const record = approvalRecord();
  if (status === "stale") {
    return {
      status,
      stage: "render_package",
      approval: record,
      warning: {
        stage: "render_package",
        approved: record,
        current: { ...record, artifactVersion: 2, artifactHash: `sha256:${"9".repeat(64)}` },
        recoveryDetail: "Approve the current package."
      }
    };
  }
  const historyEntry: ApprovalHistoryEntry = {
    historyId: `history-${status}`,
    stage: "render_package",
    status,
    record,
    reason: status === "superseded" ? "regenerate-requested" : "artifact-edited",
    recordedAt: approvedAt
  };
  return { status, stage: "render_package", historyEntry };
}

function readyPackage(overrides: Partial<RenderPackageManifest> = {}) {
  const manifest = manifestFixture(overrides);
  const members = manifest.members.map((member) => ({
    path: member.path,
    resolvedProjectPath: `/project/${member.path}`,
    byteSize: member.byteSize,
    contentHash: member.contentHash
  }));
  return {
    readiness: { status: "ready", identity: identity(manifest), manifest, members, warnings: manifest.warnings, issues: [] } as const,
    approval: currentApproval(manifest),
    execution: {
      status: "ready",
      input: {
        ...identity(manifest),
        packageRoot: manifest.packageRoot,
        entrypoint: manifest.renderSettings.entrypoint,
        renderSettings: manifest.renderSettings,
        members,
        timelineIdentity: manifest.upstream.productionTimeline,
        approvalId: "approval-render-package-1"
      }
    } as const
  };
}

function blockedIssue(issue: RenderPackageIssue): RenderPackageReadinessResult {
  return { status: "blocked", issues: [issue], warnings: [] };
}

function staleIssue(issue: RenderPackageIssue): RenderPackageReadinessResult {
  const manifest = manifestFixture();
  return { status: "stale", identity: identity(manifest), manifest, issues: [issue], warnings: [] };
}

function blockedExecution(issues: readonly RenderPackageIssue[]): ResolveRenderPackageExecutionInputResult {
  return { status: "blocked", issues };
}

function createService(state: {
  readonly readiness: RenderPackageReadinessResult;
  readonly approval: ReadApprovalResult;
  readonly execution: ResolveRenderPackageExecutionInputResult;
}) {
  return createStoryboardRendererService(packageDependencies(state));
}

function packageDependencies(state: {
  readonly readiness: RenderPackageReadinessResult;
  readonly approval: ReadApprovalResult;
  readonly execution: ResolveRenderPackageExecutionInputResult;
}) {
  return createStoryboardRendererDependenciesFixture({
    packageReadinessReader: { checkReadiness: async () => state.readiness },
    packageApprovalReader: { readApproval: async () => state.approval },
    executionInputReader: { resolveExecutionInput: async () => state.execution }
  });
}
