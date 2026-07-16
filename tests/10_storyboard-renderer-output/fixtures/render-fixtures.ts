/**
 * Owns deterministic storyboard renderer fixture builders for tests. It does
 * not validate renderer behavior, execute tools, or persist project state;
 * production renderer modules remain the source of truth.
 */
import type { ApprovalRecord } from "../../../src/approvals/index.js";
import { hashRenderPackageManifest } from "../../../src/render-package/render-package-hashing.js";
import { renderPackageArtifactId, type RenderPackageManifest } from "../../../src/render-package/index.js";
import type { ArtifactApprovalMetadata, StoryboardScene } from "../../../src/artifacts/index.js";
import type { AssetWarning, UsageCheckResult } from "../../../src/assets/index.js";
import type { VisualMaterializationReadinessResult } from "../../../src/visual-materialization/index.js";
import {
  productionTimelineActivePath,
  type ProductionTimelineFile,
  type ProductionTimelineReadinessResult
} from "../../../src/timeline/index.js";
import { createProductionTimelineFixture } from "../../13_production-narration-timeline/fixtures/timeline-fixtures.js";
import type {
  ReadRenderAssetUsageResult,
  ReadRenderAssetWarningsResult,
  ReadRenderStoryboardResult,
  ReadStoryboardApprovalResult,
  RenderAttemptSummary,
  RenderIssue,
  RenderLogEntry,
  RenderToolAvailability,
  RenderToolCheckResult
} from "../../../src/render/index.js";
import type {
  RenderAttemptRepository,
  RenderAttemptScheduler,
  RenderScheduledAttempt
} from "../../../src/render/render-attempt-repository.js";
import type {
  RenderAssetUsageReader,
  RenderAssetWarningReader,
  RenderAttemptWorkspaceManager,
  RenderCommandExecutor,
  RenderCompositionWorkspaceWriter,
  RenderOutputInspector,
  RenderOutputPromoter,
  RenderStoryboardApprovalReader,
  RenderProductionTimelineReader,
  RenderStoryboardReader,
  RenderToolChecker,
  RenderVisualMaterializationReader,
  StoryboardRendererServiceDependencies
} from "../../../src/render/storyboard-renderer-service.js";
import { createValidRenderPackageManifestFixture } from "../../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";

/** Stable timestamp used by renderer fixtures for deterministic assertions. */
export const renderFixtureNow = "2026-07-01T10:00:00.000Z";

/** Stable project ID used by renderer fixtures. */
export const renderFixtureProjectId = "project-render-test";

/** Test scheduler that starts work promptly and can be drained without sleeps. */
export interface DrainableRenderAttemptScheduler extends RenderAttemptScheduler {
  drain(): Promise<void>;
}

/** Creates a deterministic in-process scheduler for renderer boundary tests. */
export function createDrainableRenderAttemptScheduler(): DrainableRenderAttemptScheduler {
  const pending = new Set<Promise<void>>();
  return {
    schedule(input, run) {
      const job = Promise.resolve().then(() => run(input));
      pending.add(job);
      void job.finally(() => pending.delete(job));
    },
    async drain() {
      while (pending.size > 0) await Promise.all([...pending]);
    }
  };
}

/** Waits for all renderer work scheduled by a fixture dependency bundle. */
export async function drainRenderer(dependencies: StoryboardRendererServiceDependencies): Promise<void> {
  const scheduler = dependencies.attemptScheduler as Partial<DrainableRenderAttemptScheduler>;
  await scheduler.drain?.();
}

/** Creates a deterministic repository boundary for service-only tests. */
export function createFixtureRenderAttemptRepository(): RenderAttemptRepository {
  const attempts = new Map<string, RenderAttemptSummary[]>();
  const logs = new Map<string, RenderLogEntry[]>();
  const find = (projectId: string, attemptId: string) =>
    attempts.get(projectId)?.find((attempt) => attempt.attemptId === attemptId);
  return {
    async createAttempt(input) {
      const projectAttempts = attempts.get(input.projectId) ?? [];
      const active = projectAttempts.find((attempt) =>
        ["queued", "preparing", "rendering", "inspecting", "promoting"].includes(attempt.status)
      );
      if (active !== undefined) return { status: "active-attempt", attempt: active };
      attempts.set(input.projectId, [input.attempt, ...projectAttempts.filter(
        (attempt) => attempt.attemptId !== input.attempt.attemptId
      )]);
      return { status: "created", attempt: input.attempt };
    },
    async readCurrent(input) {
      const attempt = attempts.get(input.projectId)?.[0];
      return attempt === undefined ? { status: "none" } : { status: "available", attempt };
    },
    async readAttempt(input) {
      const attempt = find(input.projectId, input.attemptId);
      return attempt === undefined ? { status: "none" } : { status: "available", attempt };
    },
    async listAttempts(input) {
      return attempts.get(input.projectId) ?? [];
    },
    async claimAttempt(input) {
      const attempt = find(input.projectId, input.attemptId);
      if (attempt === undefined) return { status: "not-claimable" };
      if (attempt.runtimeOwner !== undefined) return { status: "already-claimed", attempt };
      if (attempt.status !== input.expectedStatus) return { status: "not-claimable", attempt };
      const claimed = { ...attempt, runtimeOwner: input.owner };
      replaceAttempt(attempts, input.projectId, claimed);
      return { status: "claimed", attempt: claimed };
    },
    async transitionAttempt(input) {
      const attempt = find(input.projectId, input.attemptId);
      if (attempt === undefined) return { status: "none" };
      if (!input.expectedStatuses.includes(attempt.status)) return { status: "available", attempt };
      replaceAttempt(attempts, input.projectId, input.attempt);
      return { status: "available", attempt: input.attempt };
    },
    async appendLog(input) {
      const key = `${input.projectId}:${input.attemptId}`;
      logs.set(key, [...(logs.get(key) ?? []), input.entry]);
    },
    async readLogs(input) {
      return logs.get(`${input.projectId}:${input.attemptId}`) ?? [];
    }
  };
}

function replaceAttempt(
  attempts: Map<string, RenderAttemptSummary[]>,
  projectId: string,
  next: RenderAttemptSummary
): void {
  attempts.set(projectId, (attempts.get(projectId) ?? []).map(
    (attempt) => attempt.attemptId === next.attemptId ? next : attempt
  ));
}

/** Current storyboard approval metadata used by ready renderer fixtures. */
export const renderStoryboardMetadataFixture: ArtifactApprovalMetadata = {
  stage: "storyboard",
  artifactId: "storyboard",
  artifactVersion: 3,
  artifactHash: "sha256:storyboard-v3"
};

/** Current storyboard approval record used by ready renderer fixtures. */
export const renderStoryboardApprovalFixture: ApprovalRecord = {
  ...renderStoryboardMetadataFixture,
  approvalId: "storyboard-approval-1",
  approver: "editor",
  approvedAt: renderFixtureNow
};

/** Ready package manifest aligned to the canonical renderer timeline fixture. */
export function createRendererPackageManifestFixture(): RenderPackageManifest {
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
    },
    renderSettings: {
      ...fixture.renderSettings,
      durationMs: 6400
    },
    warnings: []
  };
  return { ...value, packageHash: hashRenderPackageManifest(value) };
}

/** Current render-package approval aligned to the renderer package fixture. */
export function createRendererPackageApprovalFixture(): ApprovalRecord {
  const manifest = createRendererPackageManifestFixture();
  return {
    approvalId: "render-package-approval-1",
    stage: "render_package",
    artifactId: renderPackageArtifactId,
    artifactVersion: manifest.packageVersion,
    artifactHash: manifest.packageHash,
    approver: "editor",
    approvedAt: renderFixtureNow
  };
}

/** Creates one render-ready storyboard scene fixture. */
export function createRenderStoryboardSceneFixture(overrides: Partial<StoryboardScene> = {}): StoryboardScene {
  return {
    sceneId: "scene-1",
    order: 1,
    scriptSectionIds: ["hook"],
    startSeconds: 0,
    endSeconds: 3.2,
    visualDescription: "Show the city bus in context.",
    visualRequirement: {
      requirementId: "visual-scene-1",
      kind: "approved-asset",
      brief: "Show the approved city bus source screenshot.",
      assetId: "asset-bus-1"
    },
    narration: "A city budget vote could change how often buses arrive.",
    onScreenText: "Budget vote: bus frequency",
    sourceRefs: [
      {
        sourceId: "source-1",
        evidenceRef: "sources/source-1/content.json#bus",
        excerpt: "Transit agency budget packet."
      }
    ],
    notes: "Use asset:asset-bus-1",
    ...overrides
  };
}

/** Creates multiple ordered render-ready storyboard scenes. */
export function createRenderStoryboardScenesFixture(): readonly StoryboardScene[] {
  return [
    createRenderStoryboardSceneFixture(),
    createRenderStoryboardSceneFixture({
      sceneId: "scene-2",
      order: 2,
      startSeconds: 3.2,
      endSeconds: 6.4,
      visualDescription: "Show the vote sequence clearly.",
      visualRequirement: {
        requirementId: "visual-scene-2",
        kind: "generated-graphic",
        brief: "Show a generated timeline for the vote sequence.",
        sourceRefs: [{ sourceId: "source-2" }]
      },
      narration: "The proposal would phase in the change over two budget cycles.",
      onScreenText: "Two budget cycles",
      sourceRefs: [
        {
          sourceId: "source-2",
          evidenceRef: "sources/source-2/content.json#vote-sequence",
          excerpt: "Council meeting agenda."
        }
      ],
      notes: "generated-visual:timeline-1"
    })
  ];
}

/** Creates a successful active storyboard read fixture. */
export function createReadRenderStoryboardResultFixture(
  scenes: readonly StoryboardScene[] = createRenderStoryboardScenesFixture()
): ReadRenderStoryboardResult {
  return {
    status: "read",
    storyboard: {
      scenes,
      metadata: renderStoryboardMetadataFixture
    }
  };
}

/** Creates a current storyboard approval read fixture. */
export function createReadStoryboardApprovalResultFixture(): ReadStoryboardApprovalResult {
  return {
    status: "current",
    approval: renderStoryboardApprovalFixture
  };
}

/** Creates a ready asset usage result for required storyboard assets. */
export function createRenderAssetUsageResultFixture(
  overrides: Partial<UsageCheckResult> = {}
): ReadRenderAssetUsageResult {
  return {
    status: "checked",
    result: {
      blockingIssues: [],
      warnings: [],
      ...overrides
    }
  };
}

/** Creates a non-blocking asset warning fixture. */
export function createRenderAssetWarningFixture(overrides: Partial<AssetWarning> = {}): AssetWarning {
  return {
    code: "rights-unclear",
    assetId: "asset-bus-1",
    message: "Asset rights need operator review.",
    severity: "warning",
    ...overrides
  };
}

/** Creates a project-level asset warnings fixture. */
export function createRenderAssetWarningsResultFixture(
  warnings: readonly AssetWarning[] = []
): ReadRenderAssetWarningsResult {
  return {
    status: "read",
    warnings
  };
}

/** Creates local tool availability metadata for renderer preflight checks. */
export function createRenderToolAvailabilityFixture(
  tool: RenderToolAvailability["tool"],
  overrides: Partial<RenderToolAvailability> = {}
): RenderToolAvailability {
  return {
    tool,
    status: "available",
    version: tool === "disk" ? undefined : "test-version",
    message: "Available in fixture environment.",
    ...overrides
  };
}

/** Creates an available tool check result fixture. */
export function createRenderToolCheckResultFixture(
  tool: RenderToolAvailability["tool"],
  overrides: Partial<RenderToolAvailability> = {}
): RenderToolCheckResult {
  return {
    status: "available",
    availability: createRenderToolAvailabilityFixture(tool, overrides)
  };
}

/** Creates an unavailable tool check result fixture with a blocking issue. */
export function createUnavailableRenderToolCheckResultFixture(
  tool: RenderToolAvailability["tool"],
  issue: Partial<RenderIssue> = {}
): RenderToolCheckResult {
  return {
    status: "unavailable",
    availability: createRenderToolAvailabilityFixture(tool, {
      status: "unavailable",
      message: "Unavailable in fixture environment."
    }),
    issue: {
      code:
        tool === "ffmpeg"
          ? "ffmpeg-unavailable"
          : tool === "ffprobe"
            ? "ffprobe-unavailable"
            : tool === "hyperframes-browser"
              ? "browser-unavailable"
              : tool === "disk"
                ? "insufficient-disk-space"
                : "tool-unavailable",
      severity: "blocking",
      tool,
      message: `${tool} is unavailable.`,
      ...issue
    }
  };
}

/** Creates a fake storyboard reader for renderer service tests. */
export function createFakeRenderStoryboardReader(
  result: ReadRenderStoryboardResult = createReadRenderStoryboardResultFixture()
): RenderStoryboardReader {
  return {
    async readStoryboard() {
      return result;
    }
  };
}

/** Creates a fake approval reader for renderer service tests. */
export function createFakeRenderApprovalReader(
  result: ReadStoryboardApprovalResult = createReadStoryboardApprovalResultFixture()
): RenderStoryboardApprovalReader {
  return {
    async readStoryboardApproval() {
      return result;
    }
  };
}

/** Creates current structured materialization for the renderer fixture scenes. */
export function createReadyRenderMaterializationFixture(): Extract<
  VisualMaterializationReadinessResult,
  { readonly status: "ready" }
> {
  return {
    status: "ready",
    artifactRef: "artifacts/visual-materialization/active.json",
    issues: [],
    warnings: [],
    materialization: {
      schemaVersion: 1,
      projectId: renderFixtureProjectId,
      generator: { service: "visual-materialization", version: "1" },
      storyboard: {
        artifactId: renderStoryboardMetadataFixture.artifactId,
        artifactVersion: renderStoryboardMetadataFixture.artifactVersion,
        artifactHash: renderStoryboardMetadataFixture.artifactHash,
        approvalId: renderStoryboardApprovalFixture.approvalId,
        approvedAt: renderStoryboardApprovalFixture.approvedAt
      },
      entries: [
        {
          sceneId: "scene-1",
          requirementId: "visual-scene-1",
          status: "fulfilled",
          fulfillment: { kind: "registered-asset", assetId: "asset-bus-1", contentHash: "sha256:asset-bus-v1" },
          context: { attributionRefs: ["source-1"], rightsWarningRefs: [], assumptions: [] }
        },
        {
          sceneId: "scene-2",
          requirementId: "visual-scene-2",
          status: "fulfilled",
          fulfillment: {
            kind: "composition-generated",
            declaration: {
              declarationId: "timeline-1",
              kind: "timeline",
              sourceRefs: [{ sourceId: "source-2" }],
              dataIdentities: ["source-2"],
              parameters: { title: "Vote sequence" }
            },
            declarationHash: "sha256:timeline-1"
          },
          context: { attributionRefs: ["source-2"], rightsWarningRefs: [], assumptions: [] }
        }
      ],
      version: {
        version: 1,
        hash: "sha256:materialization-v1",
        artifactRef: "artifacts/visual-materialization/versions/v1.json",
        active: true,
        createdAt: renderFixtureNow,
        updatedAt: renderFixtureNow
      },
      versionHistory: [],
      createdAt: renderFixtureNow,
      updatedAt: renderFixtureNow
    }
  };
}

/** Creates an injected visual-materialization readiness reader for renderer tests. */
export function createFakeRenderMaterializationReader(
  readiness: VisualMaterializationReadinessResult = createReadyRenderMaterializationFixture()
): RenderVisualMaterializationReader {
  return {
    async readReadiness() {
      return readiness;
    }
  };
}

/** Creates a fake asset usage reader for renderer service tests. */
export function createFakeRenderAssetUsageReader(
  result: ReadRenderAssetUsageResult = createRenderAssetUsageResultFixture()
): RenderAssetUsageReader {
  return {
    async checkUsage() {
      return result;
    }
  };
}

/** Creates a fake asset warning reader for renderer service tests. */
export function createFakeRenderAssetWarningReader(
  result: ReadRenderAssetWarningsResult = createRenderAssetWarningsResultFixture()
): RenderAssetWarningReader {
  return {
    async readWarnings() {
      return result;
    }
  };
}

/** Creates a canonical timeline aligned with the renderer storyboard fixture. */
export function createRenderProductionTimelineFixture(): ProductionTimelineFile {
  return createProductionTimelineFixture({
    projectId: renderFixtureProjectId,
    spans: [
      {
        kind: "spoken", spanId: "spoken-scene-1", startSeconds: 0, endSeconds: 3.2,
        sceneId: "scene-1", scriptSectionId: "hook", segmentId: "hook",
        audioArtifactRef: "artifacts/narration/audio/hook.wav", inputAudioHash: "sha256:audio-hook", cueIds: ["cue-1"]
      },
      {
        kind: "spoken", spanId: "spoken-scene-2", startSeconds: 3.2, endSeconds: 6.4,
        sceneId: "scene-2", scriptSectionId: "hook", segmentId: "hook",
        audioArtifactRef: "artifacts/narration/audio/hook.wav", inputAudioHash: "sha256:audio-hook", cueIds: ["cue-2"]
      }
    ],
    coverage: {
      sceneCount: 2, scriptSectionCount: 1, narrationSegmentCount: 1, audioArtifactCount: 1,
      captionCueCount: 2, spokenDurationSeconds: 6.4, nonSpeechDurationSeconds: 0,
      totalDurationSeconds: 6.4, toleranceSeconds: 0.001
    }
  });
}

/** Creates a fake canonical production-timeline reader for renderer tests. */
export function createFakeRenderProductionTimelineReader(
  result: ProductionTimelineReadinessResult = {
    status: "ready",
    timeline: createRenderProductionTimelineFixture(),
    artifactRef: productionTimelineActivePath,
    summary: createRenderProductionTimelineFixture().coverage,
    issues: []
  }
): RenderProductionTimelineReader {
  return {
    async readTimeline() {
      return result;
    }
  };
}

/** Creates a fake local tool checker for renderer service tests. */
export function createFakeRenderToolChecker(result: RenderToolCheckResult): RenderToolChecker {
  return {
    async check() {
      return result;
    }
  };
}

/** Creates a fake isolated attempt workspace manager for renderer service tests. */
export function createFakeRenderAttemptWorkspaceManager(): RenderAttemptWorkspaceManager {
  return {
    async createAttemptWorkspace(input) {
      return {
        attemptDirectory: `artifacts/render/attempts/${input.attemptId}`,
        compositionDirectory: `artifacts/render/attempts/${input.attemptId}/composition`,
        temporaryVideoPath: `artifacts/render/attempts/${input.attemptId}/output.tmp.mp4`
      };
    }
  };
}

/** Creates a fake composition writer for renderer service tests. */
export function createFakeRenderCompositionWorkspaceWriter(): RenderCompositionWorkspaceWriter {
  return {
    async writeCompositionWorkspace(input) {
      return {
        entrypointPath: `${input.workspace.compositionDirectory}/index.html`,
        files: [
          `${input.workspace.compositionDirectory}/meta.json`,
          `${input.workspace.compositionDirectory}/index.html`
        ]
      };
    }
  };
}

/** Creates a fake command executor for renderer service tests. */
export function createFakeRenderCommandExecutor(): RenderCommandExecutor {
  return {
    async run() {
      return {
        exitCode: 0,
        stdout: "render ok",
        stderr: ""
      };
    }
  };
}

/** Creates a fake output inspector for renderer service tests. */
export function createFakeRenderOutputInspector(): RenderOutputInspector {
  return {
    async inspect() {
      return {
        status: "passed",
        sizeBytes: 4096,
        durationSeconds: 6.4
      };
    }
  };
}

/** Creates a fake output promoter for renderer service tests. */
export function createFakeRenderOutputPromoter(): RenderOutputPromoter {
  return {
    async promote(input) {
      return {
        artifactId: "render-video-current",
        artifactRef: "artifacts/render/outputs/current.mp4",
        renderedAt: input.completedAt,
        sourceStoryboardVersion: renderStoryboardMetadataFixture.artifactVersion,
        sourceStoryboardHash: renderStoryboardMetadataFixture.artifactHash,
        subtitleArtifactRefs: input.subtitleArtifactRefs
      };
    }
  };
}

/** Creates a full ready dependency bundle for storyboard renderer tests. */
export function createStoryboardRendererDependenciesFixture(
  overrides: Partial<StoryboardRendererServiceDependencies> = {}
): StoryboardRendererServiceDependencies {
  let attemptSequence = 0;
  const packageManifest = createRendererPackageManifestFixture();
  const packageApproval = createRendererPackageApprovalFixture();
  const packageMembers = packageManifest.members.map((member) => ({
    path: member.path,
    resolvedProjectPath: `/project/${member.path}`,
    byteSize: member.byteSize,
    contentHash: member.contentHash
  }));
  return {
    createId: () => `render-attempt-${++attemptSequence}`,
    now: () => renderFixtureNow,
    attemptRepository: createFixtureRenderAttemptRepository(),
    attemptScheduler: createDrainableRenderAttemptScheduler(),
    runtimeOwner: {
      ownerId: "renderer-runtime-fixture",
      processId: 123,
      claimedAt: renderFixtureNow,
      leaseUpdatedAt: renderFixtureNow
    },
    workspace: { capability: "project-workspace-manifest" },
    storyboardReader: createFakeRenderStoryboardReader(),
    timelineReader: createFakeRenderProductionTimelineReader(),
    packageReadinessReader: {
      async checkReadiness() {
        return {
          status: "ready",
          identity: {
            projectId: renderFixtureProjectId,
            packageId: packageManifest.packageId,
            packageVersion: packageManifest.packageVersion,
            packageHash: packageManifest.packageHash
          },
          manifest: packageManifest,
          members: packageMembers,
          warnings: packageManifest.warnings,
          issues: []
        };
      }
    },
    packageApprovalReader: {
      async readApproval() {
        return { status: "current", approval: packageApproval };
      }
    },
    executionInputReader: {
      async resolveExecutionInput() {
        return {
          status: "ready",
          input: {
            projectId: renderFixtureProjectId,
            packageId: packageManifest.packageId,
            packageVersion: packageManifest.packageVersion,
            packageHash: packageManifest.packageHash,
            packageRoot: packageManifest.packageRoot,
            entrypoint: packageManifest.renderSettings.entrypoint,
            renderSettings: packageManifest.renderSettings,
            members: packageMembers,
            timelineIdentity: packageManifest.upstream.productionTimeline,
            approvalId: packageApproval.approvalId
          }
        };
      }
    },
    approvalReader: createFakeRenderApprovalReader(),
    materializationReader: createFakeRenderMaterializationReader(),
    assetUsageReader: createFakeRenderAssetUsageReader(),
    assetWarningReader: createFakeRenderAssetWarningReader(),
    hyperframes: createFakeRenderToolChecker(createRenderToolCheckResultFixture("hyperframes")),
    browser: createFakeRenderToolChecker(createRenderToolCheckResultFixture("hyperframes-browser")),
    ffmpeg: createFakeRenderToolChecker(createRenderToolCheckResultFixture("ffmpeg")),
    ffprobe: createFakeRenderToolChecker(createRenderToolCheckResultFixture("ffprobe")),
    disk: createFakeRenderToolChecker(createRenderToolCheckResultFixture("disk")),
    attemptWorkspace: createFakeRenderAttemptWorkspaceManager(),
    compositionWorkspace: createFakeRenderCompositionWorkspaceWriter(),
    commandExecutor: createFakeRenderCommandExecutor(),
    outputInspector: createFakeRenderOutputInspector(),
    outputPromoter: createFakeRenderOutputPromoter(),
    ...overrides
  };
}
