/**
 * Owns the public storyboard renderer service boundary. It coordinates
 * storyboard, approval, asset, narration, tool, and workspace dependencies,
 * but it does not construct those dependencies or expose renderer file layout
 * details to callers.
 */
import type { WorkspaceService } from "../workspace/workspace-service.js";
import {
  storyboardRendererCapability,
  type ReadRenderStoryboardResult,
  type RenderIssue,
  type ReadRenderAssetUsageResult,
  type ReadRenderAssetWarningsResult,
  type ReadRenderNarrationReadinessResult,
  type ReadStoryboardApprovalResult,
  type RenderLogsResult,
  type RenderCompositionPlanResult,
  type RenderPlanItem,
  type RenderOutputDiscoveryResult,
  type RenderPreflightResult,
  type RenderProjectInput,
  type RenderStatusResult,
  type RenderTimelineValidationResult,
  type RenderToolCheckResult,
  type StartRenderResult
} from "./index.js";

/** Boundary that reads the current storyboard without exposing artifact file layout. */
export interface RenderStoryboardReader {
  /**
   * Reads the active storyboard artifact and current metadata for rendering.
   *
   * @param input - Project identity to inspect.
   * @returns Current storyboard state or structured unavailable state.
   */
  readStoryboard(input: RenderProjectInput): Promise<ReadRenderStoryboardResult>;
}

/** Boundary that reads storyboard approval state for render freshness checks. */
export interface RenderStoryboardApprovalReader {
  /**
   * Reads current storyboard approval freshness for rendering.
   *
   * @param input - Project identity to inspect.
   * @returns Current approval or recovery-oriented storyboard approval state.
   */
  readStoryboardApproval(input: RenderProjectInput): Promise<ReadStoryboardApprovalResult>;
}

/** Boundary that checks required storyboard assets through the asset service. */
export interface RenderAssetUsageReader {
  /**
   * Checks required asset IDs needed by the accepted storyboard timeline.
   *
   * @param input - Project identity and required asset IDs.
   * @returns Asset usage result or structured unavailable state.
   */
  checkUsage(input: RenderProjectInput & { readonly requiredAssetIds: readonly string[] }): Promise<ReadRenderAssetUsageResult>;
}

/** Boundary that reads project asset warnings for render preflight. */
export interface RenderAssetWarningReader {
  /**
   * Reads non-blocking rights and review warnings for render display.
   *
   * @param input - Project identity to inspect.
   * @returns Warning result or structured unavailable state.
   */
  readWarnings(input: RenderProjectInput): Promise<ReadRenderAssetWarningsResult>;
}

/** Boundary that reads narration and subtitle readiness for render preflight. */
export interface RenderNarrationReadinessReader {
  /**
   * Reads narration audio and subtitle export readiness for rendering.
   *
   * @param input - Project identity to inspect.
   * @returns Readiness result or structured unavailable state.
   */
  readReadiness(input: RenderProjectInput): Promise<ReadRenderNarrationReadinessResult>;
}

/** Boundary that checks one local renderer tool or subsystem. */
export interface RenderToolChecker {
  /**
   * Checks whether a local renderer tool or subsystem is available.
   *
   * @param input - Project identity to inspect when checks are project-specific.
   * @returns Availability metadata and optional blocking issue.
   */
  check(input: RenderProjectInput): Promise<RenderToolCheckResult>;
}

/** Dependencies injected into the storyboard renderer service. */
export interface StoryboardRendererServiceDependencies {
  /** Supplies stable attempt identifiers. */
  readonly createId: () => string;
  /** Supplies ISO timestamps for attempt metadata and logs. */
  readonly now: () => string;
  /** Workspace boundary that owns project loading, manifest registration, and stage updates. */
  readonly workspace: Pick<WorkspaceService, "capability"> & Partial<WorkspaceService>;
  /** Storyboard boundary used to read the active storyboard and metadata. */
  readonly storyboardReader: RenderStoryboardReader;
  /** Approval boundary used to require current storyboard approval before rendering. */
  readonly approvalReader: RenderStoryboardApprovalReader;
  /** Asset boundary used to check required media references. */
  readonly assetUsageReader: RenderAssetUsageReader;
  /** Asset boundary used to surface non-blocking rights and review warnings. */
  readonly assetWarningReader: RenderAssetWarningReader;
  /** Narration boundary used to require current audio and subtitle exports. */
  readonly narrationReader: RenderNarrationReadinessReader;
  /** HyperFrames CLI availability checker. */
  readonly hyperframes: RenderToolChecker;
  /** HyperFrames browser or Chrome availability checker. */
  readonly browser: RenderToolChecker;
  /** FFmpeg availability checker. */
  readonly ffmpeg: RenderToolChecker;
  /** FFprobe availability checker. */
  readonly ffprobe: RenderToolChecker;
  /** Project-local disk space availability checker. */
  readonly disk: RenderToolChecker;
}

/** Public storyboard renderer service interface. */
export interface StoryboardRendererService {
  /** Capability name exposed for diagnostics and integration smoke tests. */
  readonly capability: typeof storyboardRendererCapability;
  /** Injected dependency bundle retained for deterministic tests and adapters. */
  readonly dependencies: StoryboardRendererServiceDependencies;
  /**
   * Validates the active approved storyboard timeline for render preparation.
   *
   * @param input - Project identity to inspect.
   * @returns Valid timeline summary or structured validation issues.
   */
  validateTimeline(input: RenderProjectInput): Promise<RenderTimelineValidationResult>;
  /**
   * Creates a deterministic composition plan from a valid storyboard timeline.
   *
   * @param input - Project identity to inspect.
   * @returns Planned composition items or blocking timeline issues.
   */
  planComposition(input: RenderProjectInput): Promise<RenderCompositionPlanResult>;
  /**
   * Reads render preflight without mutating render attempt state.
   *
   * @param input - Project identity to inspect.
   * @returns Ready or blocked preflight with issues, warnings, and tool metadata.
   */
  readPreflight(input: RenderProjectInput): Promise<RenderPreflightResult>;
  /**
   * Starts a local render attempt when preflight has no blocking issues.
   *
   * @param input - Project identity to render.
   * @returns Started attempt metadata or blocking preflight issues.
   */
  startRender(input: RenderProjectInput): Promise<StartRenderResult>;
  /**
   * Reads current or latest render status without exposing internal paths.
   *
   * @param input - Project identity to inspect.
   * @returns No-attempt, in-progress, failed, or succeeded render status.
   */
  readStatus(input: RenderProjectInput): Promise<RenderStatusResult>;
  /**
   * Reads preserved render logs for the latest or requested attempt.
   *
   * @param input - Project identity to inspect.
   * @returns Chronological render log entries.
   */
  readLogs(input: RenderProjectInput): Promise<RenderLogsResult>;
  /**
   * Discovers successful render outputs and retry history.
   *
   * @param input - Project identity to inspect.
   * @returns Current successful outputs or explicit no-outputs-yet state.
   */
  discoverOutputs(input: RenderProjectInput): Promise<RenderOutputDiscoveryResult>;
}

/**
 * Creates a storyboard renderer service with injected boundaries.
 *
 * @param dependencies - Service dependencies supplied by adapters or tests.
 * @returns Renderer service using the supplied deterministic dependencies.
 */
export function createStoryboardRendererService(
  dependencies: StoryboardRendererServiceDependencies
): StoryboardRendererService {
  return {
    capability: storyboardRendererCapability,
    dependencies,
    async validateTimeline(input) {
      return validateTimeline(dependencies, input);
    },
    async planComposition(input) {
      return planComposition(dependencies, input);
    },
    async readPreflight(input) {
      const timeline = await validateTimeline(dependencies, input);
      const approval = await dependencies.approvalReader.readStoryboardApproval(input);
      const narration = await dependencies.narrationReader.readReadiness(input);
      const assetUsage =
        timeline.status === "valid"
          ? await dependencies.assetUsageReader.checkUsage({
              ...input,
              requiredAssetIds: timeline.summary.requiredAssetIds
            })
          : undefined;
      const assetWarnings = await dependencies.assetWarningReader.readWarnings(input);
      const toolResults = await Promise.all([
        dependencies.hyperframes.check(input),
        dependencies.browser.check(input),
        dependencies.ffmpeg.check(input),
        dependencies.ffprobe.check(input),
        dependencies.disk.check(input)
      ]);
      const blockingIssues = [
        ...(timeline.status === "invalid" ? timeline.issues : []),
        ...(approval.status === "current" ? [] : [approvalToIssue(approval)]),
        ...(timeline.status === "valid" && assetUsage?.status === "checked"
          ? assetUsage.result.blockingIssues.map((issue) => ({
              code: "missing-asset" as const,
              severity: "blocking" as const,
              sceneId: sceneIdForAsset(timeline.scenes, issue.assetId),
              assetId: issue.assetId,
              message: issue.message
            }))
          : []),
        ...(narration.status === "read" && narration.readiness.status !== "ready" && narration.readiness.status !== "warning"
          ? narration.readiness.issues.map(narrationIssueToRenderIssue)
          : []),
        ...toolResults.flatMap((result) => (result.status === "unavailable" ? [result.issue] : []))
      ];
      return {
        status: blockingIssues.length === 0 ? "ready" : "blocked",
        ...(timeline.status === "valid" ? { timeline: timeline.summary } : {}),
        requiredAssetIds: timeline.status === "valid" ? timeline.summary.requiredAssetIds : [],
        subtitleArtifactRefs: narration.status === "read" ? narration.readiness.subtitleExportRefs : [],
        blockingIssues,
        warnings: [
          ...(assetUsage?.status === "checked" ? assetUsage.result.warnings.map(assetWarningToRenderIssue) : []),
          ...(assetWarnings.status === "read" ? assetWarnings.warnings.map(assetWarningToRenderIssue) : [])
        ],
        tools: toolResults.map((result) => result.availability)
      };
    },
    async startRender() {
      return { status: "blocked", issues: [], warnings: [] };
    },
    async readStatus() {
      return {
        status: "none",
        blockingIssues: [],
        warnings: [],
        outputs: []
      };
    },
    async readLogs() {
      return { status: "no-render-attempt", entries: [] };
    },
    async discoverOutputs() {
      return {
        status: "no-outputs-yet",
        outputs: []
      };
    }
  };
}

async function planComposition(
  dependencies: StoryboardRendererServiceDependencies,
  input: RenderProjectInput
): Promise<RenderCompositionPlanResult> {
  const timeline = await validateTimeline(dependencies, input);
  if (timeline.status === "invalid") {
    return {
      status: "blocked",
      issues: timeline.issues
    };
  }

  const items: RenderPlanItem[] = [
    {
      kind: "intro",
      startSeconds: 0,
      endSeconds: 1,
      text: "Storyboard render"
    }
  ];

  for (const scene of timeline.scenes) {
    items.push({
      kind: "segment",
      sceneId: scene.sceneId,
      startSeconds: scene.startSeconds,
      endSeconds: scene.endSeconds,
      text: scene.onScreenText
    });
    for (const sourceRef of scene.sourceRefs) {
      if (sourceRef.evidenceRef?.startsWith("asset-") === true) {
        items.push({
          kind: "media",
          sceneId: scene.sceneId,
          startSeconds: scene.startSeconds,
          endSeconds: scene.endSeconds,
          assetId: sourceRef.evidenceRef,
          sourceLabel: sourceRef.sourceId
        });
      }
      if (sourceRef.evidenceRef?.startsWith("generated:") === true) {
        items.push({
          kind: "generated-visual",
          sceneId: scene.sceneId,
          startSeconds: scene.startSeconds,
          endSeconds: scene.endSeconds,
          generatedVisualId: sourceRef.evidenceRef.slice("generated:".length),
          sourceLabel: sourceRef.sourceId
        });
      }
    }
    items.push({
      kind: "subtitle",
      sceneId: scene.sceneId,
      startSeconds: scene.startSeconds,
      endSeconds: scene.endSeconds,
      text: scene.narration
    });
  }

  items.push({
    kind: "outro",
    startSeconds: timeline.summary.durationSeconds,
    endSeconds: timeline.summary.durationSeconds + 1,
    text: "Summary"
  });

  return {
    status: "planned",
    plan: {
      summary: timeline.summary,
      items
    }
  };
}

async function validateTimeline(
  dependencies: StoryboardRendererServiceDependencies,
  input: RenderProjectInput
): Promise<RenderTimelineValidationResult> {
  const storyboardResult = await dependencies.storyboardReader.readStoryboard(input);
  if (storyboardResult.status !== "read") {
    return {
      status: "invalid",
      issues:
        storyboardResult.issues ??
        [
          {
            code: "malformed-storyboard",
            severity: "blocking",
            message: `Storyboard is unavailable: ${storyboardResult.reason}.`
          }
        ]
    };
  }

  const scenes = [...storyboardResult.storyboard.scenes].sort((left, right) => left.order - right.order);
  const issues: RenderIssue[] = [];
  const requiredAssetIds = new Set<string>();
  let previousEnd: number | undefined;

  scenes.forEach((scene, index) => {
    if (scene.sceneId.length === 0) {
      issues.push({
        code: "malformed-storyboard",
        severity: "blocking",
        field: `scenes[${index}].sceneId`,
        message: "Storyboard scene IDs must be non-empty."
      });
    }

    if (!Number.isFinite(scene.startSeconds) || !Number.isFinite(scene.endSeconds) || scene.endSeconds <= scene.startSeconds) {
      issues.push({
        code: "missing-timing",
        severity: "blocking",
        sceneId: scene.sceneId,
        field: `scenes[${index}].startSeconds`,
        message: "Storyboard scenes must have finite start and end timing."
      });
    }

    if (previousEnd !== undefined && Number.isFinite(scene.startSeconds) && scene.startSeconds < previousEnd) {
      issues.push({
        code: "overlapping-timing",
        severity: "blocking",
        sceneId: scene.sceneId,
        message: "Storyboard scene timing must be ordered and non-overlapping."
      });
    }
    if (Number.isFinite(scene.endSeconds)) {
      previousEnd = Math.max(previousEnd ?? 0, scene.endSeconds);
    }

    if (!isSupportedVisual(scene.visualDescription)) {
      issues.push({
        code: "unsupported-visual",
        severity: "blocking",
        sceneId: scene.sceneId,
        field: `scenes[${index}].visualDescription`,
        message: "Storyboard visual instructions must use approved media, source captures, clips, or local generated visuals."
      });
    }

    const sceneAssetIds = extractRequiredAssetIds(scene);
    for (const assetId of sceneAssetIds) {
      requiredAssetIds.add(assetId);
    }
    if (sceneAssetIds.length === 0 && !hasGeneratedVisualReference(scene)) {
      issues.push({
        code: "missing-media-reference",
        severity: "blocking",
        sceneId: scene.sceneId,
        message: "Storyboard scenes must reference approved media or a local generated visual."
      });
    }
  });

  if (issues.length > 0) {
    return {
      status: "invalid",
      issues
    };
  }

  return {
    status: "valid",
    summary: {
      sceneCount: scenes.length,
      durationSeconds: scenes.length === 0 ? 0 : scenes[scenes.length - 1].endSeconds,
      requiredAssetIds: [...requiredAssetIds]
    },
    scenes
  };
}

function extractRequiredAssetIds(scene: { readonly sourceRefs: readonly { readonly evidenceRef?: string }[] }): readonly string[] {
  return scene.sourceRefs.flatMap((sourceRef) => {
    if (sourceRef.evidenceRef?.startsWith("asset-") === true) {
      return [sourceRef.evidenceRef];
    }
    return [];
  });
}

function sceneIdForAsset(
  scenes: readonly { readonly sceneId: string; readonly sourceRefs: readonly { readonly evidenceRef?: string }[] }[],
  assetId: string
): string | undefined {
  return scenes.find((scene) => scene.sourceRefs.some((sourceRef) => sourceRef.evidenceRef === assetId))?.sceneId;
}

function hasGeneratedVisualReference(scene: {
  readonly visualDescription: string;
  readonly notes?: string;
  readonly sourceRefs: readonly { readonly evidenceRef?: string }[];
}): boolean {
  return (
    scene.sourceRefs.some((sourceRef) => sourceRef.evidenceRef?.startsWith("generated:") === true) ||
    /generated[- ]visual|chart|timeline|map/i.test(`${scene.visualDescription} ${scene.notes ?? ""}`)
  );
}

function isSupportedVisual(visualDescription: string): boolean {
  const normalized = visualDescription.toLowerCase();
  if (normalized.includes("unsupported") || normalized.includes("external ai video generation")) {
    return false;
  }
  return /approved|source|screenshot|clip|generated|chart|timeline|map|asset/.test(normalized);
}

function approvalToIssue(approval: Exclude<ReadStoryboardApprovalResult, { readonly status: "current" }>): RenderIssue {
  if (approval.status === "missing") {
    return {
      code: "missing-storyboard-approval",
      severity: "blocking",
      message: "Current storyboard approval is required before render preparation."
    };
  }
  if (approval.status === "stale") {
    return {
      code: "stale-storyboard-approval",
      severity: "blocking",
      message: "Storyboard approval no longer matches the current storyboard artifact."
    };
  }
  if (approval.status === "invalidated") {
    return {
      code: "invalid-storyboard-approval",
      severity: "blocking",
      message: "Storyboard approval was invalidated before render preparation."
    };
  }
  return {
    code: "superseded-storyboard-approval",
    severity: "blocking",
    message: "Storyboard approval was superseded before render preparation."
  };
}

function assetWarningToRenderIssue(warning: { readonly assetId: string; readonly message: string }): RenderIssue {
  return {
    code: "rights-warning",
    severity: "warning",
    assetId: warning.assetId,
    message: warning.message
  };
}

function narrationIssueToRenderIssue(issue: { readonly code: string; readonly message: string; readonly segmentIds?: readonly string[] }): RenderIssue {
  return {
    code: issue.code === "missing-export" || issue.code === "missing-timing" ? "missing-subtitle" : "missing-narration",
    severity: "blocking",
    segmentIds: issue.segmentIds,
    message: issue.message
  };
}
