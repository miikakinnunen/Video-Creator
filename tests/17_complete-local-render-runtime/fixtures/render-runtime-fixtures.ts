/**
 * Owns deterministic durable-render-runtime test data. Production schemas and
 * validation remain the source of truth; unknown-shaped variants deliberately
 * keep corrupt and partial persisted records representable.
 */

export const renderRuntimeFixtureProjectId = "project-render-runtime-test";
export const renderRuntimeFixtureAttemptId = "render-attempt-runtime-1";
export const renderRuntimeFixtureNow = "2026-07-16T09:00:00.000Z";

export const renderAttemptLifecycleStatuses = [
  "queued",
  "preparing",
  "rendering",
  "inspecting",
  "promoting",
  "succeeded",
  "failed",
  "cancelled"
] as const;

const packageEvidence = {
  packageId: "render-package-main",
  packageVersion: 3,
  packageHash: `sha256:${"a".repeat(64)}`,
  approvalId: "render-package-approval-3",
  entrypoint: "render-package/composition/index.html",
  renderSettings: {
    width: 1920,
    height: 1080,
    fps: 30,
    durationMs: 6_400,
    background: "#10131a",
    audioMixPolicy: "replace"
  },
  timelineIdentity: {
    artifactId: "production-timeline",
    artifactVersion: 5,
    artifactHash: `sha256:${"7".repeat(64)}`,
    durationMs: 6_400
  },
  storyboardIdentity: {
    approvalId: "storyboard-approval-4",
    approvedAt: "2026-07-16T08:30:00.000Z",
    artifactId: "storyboard",
    artifactVersion: 4,
    artifactHash: `sha256:${"c".repeat(64)}`
  },
  memberValidation: {
    status: "valid",
    members: [{
      path: "render-package/composition/index.html",
      byteSize: 128,
      contentHash: `sha256:${"b".repeat(64)}`
    }]
  }
} as const;

/** Returns fresh immutable-package evidence for attempt persistence tests. */
export function createRenderAttemptPackageEvidenceFixture(): Record<string, unknown> {
  return structuredClone(packageEvidence);
}

/** Creates one durable attempt record at any lifecycle state. */
export function createDurableRenderAttemptFixture(
  status: (typeof renderAttemptLifecycleStatuses)[number],
  overrides: Record<string, unknown> = {}
): Record<string, unknown> {
  const terminal = status === "succeeded" || status === "failed" || status === "cancelled";
  const started = status !== "queued";
  return {
    schemaVersion: 1,
    projectId: renderRuntimeFixtureProjectId,
    attemptId: renderRuntimeFixtureAttemptId,
    status,
    stage: stageForStatus(status),
    lastStage: stageForStatus(status),
    queuedAt: "2026-07-16T08:59:59.000Z",
    ...(started ? { startedAt: renderRuntimeFixtureNow } : {}),
    ...(terminal ? { completedAt: "2026-07-16T09:00:08.000Z" } : {}),
    renderPackage: createRenderAttemptPackageEvidenceFixture(),
    blockingIssues: status === "failed"
      ? [{ code: "hyperframes-render-failed", severity: "blocking", message: "Fixture render failed." }]
      : [],
    warnings: [],
    ...(status === "failed" ? {
      recovery: { action: "retry-exact-package", message: "Retry the same package after reviewing logs." }
    } : {}),
    ...overrides
  };
}

/** Complete queued-through-terminal matrix used by lifecycle behavior tests. */
export function createRenderAttemptLifecycleFixtures(): readonly Record<string, unknown>[] {
  return renderAttemptLifecycleStatuses.map((status) => createDurableRenderAttemptFixture(status));
}

/** Chronological multi-stage log entries used by repository and service tests. */
export function createChronologicalRenderLogFixtures(): readonly Record<string, unknown>[] {
  return [
    { timestamp: "2026-07-16T09:00:00.000Z", stage: "preparing", level: "info", message: "Claimed attempt." },
    { timestamp: "2026-07-16T09:00:02.000Z", stage: "rendering", level: "info", message: "HyperFrames started." },
    { timestamp: "2026-07-16T09:00:05.000Z", stage: "inspecting", level: "info", message: "FFprobe inspection started." },
    { timestamp: "2026-07-16T09:00:07.000Z", stage: "promoting", level: "info", message: "Output promotion started." }
  ].map((entry) => ({ ...entry }));
}

/** Corrupt and partial state records retained for typed recovery tests. */
export function createMalformedRenderAttemptFixtures(): readonly Record<string, unknown>[] {
  return [
    { projectId: renderRuntimeFixtureProjectId, attemptId: renderRuntimeFixtureAttemptId, status: "rendering" },
    { schemaVersion: 1, projectId: renderRuntimeFixtureProjectId, attemptId: renderRuntimeFixtureAttemptId, status: "unknown" },
    { schemaVersion: 1, projectId: renderRuntimeFixtureProjectId, status: "failed" }
  ].map((record) => ({ ...record }));
}

/** Previously registered success that must survive a failed later attempt. */
export function createPreviousSuccessfulRenderOutputFixture(): Record<string, unknown> {
  return {
    artifactId: "render-video-current",
    artifactRef: "artifacts/render/outputs/render-attempt-success.mp4",
    renderedAt: "2026-07-16T08:45:00.000Z",
    sourceStoryboardVersion: 4,
    sourceStoryboardHash: `sha256:${"c".repeat(64)}`,
    packageId: "render-package-main",
    packageVersion: 2,
    packageHash: `sha256:${"d".repeat(64)}`,
    subtitleArtifactRefs: ["artifacts/captions/current.srt", "artifacts/captions/current.vtt"]
  };
}

/** Current technical output with stable bytes for downstream assessment. */
export function createCurrentTechnicalRenderOutputFixture(): Record<string, unknown> {
  return {
    ...createPreviousSuccessfulRenderOutputFixture(),
    outputHash: `sha256:${"e".repeat(64)}`,
    sizeBytes: 12_345_678
  };
}

/** Claimed non-terminal state whose dead owner must reconcile to failure. */
export function createInterruptedRenderAttemptFixture(): Record<string, unknown> {
  return createDurableRenderAttemptFixture("rendering", {
    runtimeOwner: {
      ownerId: "backend-runtime-dead",
      processId: 4242,
      claimedAt: "2026-07-16T09:00:00.000Z",
      leaseUpdatedAt: "2026-07-16T09:00:03.000Z"
    },
    lastStage: "rendering",
    temporaryOutput: {
      exists: true,
      byteSize: 2048,
      inspectionStatus: "not-inspected"
    }
  });
}

function stageForStatus(status: (typeof renderAttemptLifecycleStatuses)[number]): string {
  if (status === "queued" || status === "preparing") return "preparing";
  if (status === "rendering") return "rendering";
  if (status === "inspecting") return "inspecting";
  if (status === "promoting" || status === "succeeded") return "promoting";
  return "rendering";
}
