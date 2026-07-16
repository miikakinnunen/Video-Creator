/**
 * Owns the public storyboard renderer service boundary. It coordinates
 * storyboard, approval, asset, narration, tool, and workspace dependencies,
 * but it does not construct those dependencies or expose renderer file layout
 * details to callers.
 */
import type { WorkspaceService } from "../workspace/workspace-service.js";
import type { ReadApprovalResult } from "../approvals/approval-workflow-service.js";
import type {
  RenderPackageIssue,
  RenderPackageReadinessResult,
  ResolveRenderPackageExecutionInputResult
} from "../render-package/index.js";
import type {
  VisualMaterializationIssue,
  VisualMaterializationReadinessResult
} from "../visual-materialization/index.js";
import {
  productionTimelineActivePath,
  type ProductionTimelineIssue,
  type ProductionTimelineReadinessResult
} from "../timeline/index.js";
import {
  storyboardRendererCapability,
  renderOutputStageId,
  renderStageId,
  renderSrtSubtitleArtifactId,
  renderVideoArtifactId,
  renderVttSubtitleArtifactId,
  type ReadRenderStoryboardResult,
  type RenderIssue,
  type RenderLogEntry,
  type ReadRenderAssetUsageResult,
  type ReadRenderAssetWarningsResult,
  type ReadStoryboardApprovalResult,
  type RenderLogsResult,
  type RenderMaterializationEntryIdentity,
  type RenderMaterializationSummary,
  type RenderAttemptSummary,
  type RenderCompositionPlanResult,
  type RenderPlanItem,
  type RenderOutputSummary,
  type RenderOutputDiscoveryResult,
  type RenderPreflightResult,
  type RenderProjectInput,
  type RenderStatusResult,
  type RenderTimelineValidationResult,
  type RenderToolCheckResult,
  type RenderCompositionPlan,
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

/** Boundary that reads current canonical production-timeline readiness. */
export interface RenderProductionTimelineReader {
  /** Reads the canonical clock without exposing timeline persistence layout. */
  readTimeline(input: RenderProjectInput): Promise<ProductionTimelineReadinessResult>;
}

/** Boundary that revalidates the active package and current member/upstream identities. */
export interface RendererPackageReadinessReader {
  checkReadiness(input: RenderProjectInput): Promise<RenderPackageReadinessResult>;
}

/** Boundary that reads the workflow approval bound to the active package identity. */
export interface RendererPackageApprovalReader {
  readApproval(input: RenderProjectInput & { readonly stage: "render_package" }): Promise<ReadApprovalResult>;
}

/** Boundary that resolves the exact frozen, approved input executable by HyperFrames. */
export interface RendererApprovedExecutionInputReader {
  resolveExecutionInput(input: RenderProjectInput): Promise<ResolveRenderPackageExecutionInputResult>;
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

/** Boundary that reads current structured visual-materialization readiness. */
export interface RenderVisualMaterializationReader {
  /** Reads exact scene fulfillment without exposing materialization storage layout. */
  readReadiness(input: RenderProjectInput): Promise<VisualMaterializationReadinessResult>;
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

/** Renderer-owned isolated workspace paths for one render attempt. */
export interface RenderAttemptWorkspace {
  /** Project-relative directory containing all temporary files for this attempt. */
  readonly attemptDirectory: string;
  /** Project-relative HyperFrames composition directory for this attempt. */
  readonly compositionDirectory: string;
  /** Project-relative temporary video path that must pass checks before promotion. */
  readonly temporaryVideoPath: string;
}

/** Boundary that creates isolated project-local directories for render attempts. */
export interface RenderAttemptWorkspaceManager {
  /**
   * Creates or prepares isolated temporary paths for one render attempt.
   *
   * @param input - Project identity and attempt identifier to isolate.
   * @returns Project-relative paths reserved for this attempt.
   */
  createAttemptWorkspace(input: RenderProjectInput & { readonly attemptId: string }): Promise<RenderAttemptWorkspace>;
}

/** Input provided to the HyperFrames composition workspace writer. */
export interface RenderCompositionWorkspaceWrite {
  /** Stable project identifier being rendered. */
  readonly projectId: string;
  /** Stable render attempt identifier being materialized. */
  readonly attemptId: string;
  /** Isolated attempt workspace paths reserved for this render. */
  readonly workspace: RenderAttemptWorkspace;
  /** Deterministic composition plan produced from the approved storyboard. */
  readonly plan: RenderCompositionPlan;
}

/** Result returned after deterministic HyperFrames composition files are written. */
export interface RenderCompositionWorkspaceWriteResult {
  /** Project-relative path to the HyperFrames HTML entrypoint. */
  readonly entrypointPath: string;
  /** Project-relative files written for diagnostics and deterministic tests. */
  readonly files: readonly string[];
}

/** Boundary that materializes deterministic HyperFrames project files. */
export interface RenderCompositionWorkspaceWriter {
  /**
   * Writes HyperFrames project files for an isolated render attempt.
   *
   * @param input - Project, attempt, workspace, and deterministic plan data.
   * @returns Written entrypoint and file references.
   */
  writeCompositionWorkspace(input: RenderCompositionWorkspaceWrite): Promise<RenderCompositionWorkspaceWriteResult>;
}

/** Command execution request for local renderer tools. */
export interface RenderCommandExecution {
  /** Executable command name. */
  readonly command: string;
  /** Command arguments in deterministic order. */
  readonly args: readonly string[];
  /** Project-relative or absolute working directory. */
  readonly cwd: string;
}

/** Result returned by a local renderer command execution. */
export interface RenderCommandExecutionResult {
  /** Process exit code where zero indicates success. */
  readonly exitCode: number;
  /** Captured standard output. */
  readonly stdout: string;
  /** Captured standard error. */
  readonly stderr: string;
}

/** Boundary that executes local renderer commands such as HyperFrames. */
export interface RenderCommandExecutor {
  /**
   * Executes a local render command.
   *
   * @param input - Command, args, and working directory to execute.
   * @returns Captured process result.
   */
  run(input: RenderCommandExecution): Promise<RenderCommandExecutionResult>;
}

/** Input used to inspect a temporary rendered video before promotion. */
export interface RenderOutputInspectionInput {
  /** Stable project identifier being rendered. */
  readonly projectId: string;
  /** Stable render attempt identifier that produced the temporary video. */
  readonly attemptId: string;
  /** Project-relative temporary video path to inspect. */
  readonly temporaryVideoPath: string;
}

/** Result returned after FFmpeg/FFprobe-backed temporary output inspection. */
export type RenderOutputInspectionResult =
  | {
      /** Discriminant indicating the temporary output passed integrity checks. */
      readonly status: "passed";
      /** Non-empty temporary output size in bytes. */
      readonly sizeBytes: number;
      /** Detected duration in seconds when available. */
      readonly durationSeconds?: number;
    }
  | {
      /** Discriminant indicating the temporary output failed integrity checks. */
      readonly status: "failed";
      /** Structured render issues that explain the failure. */
      readonly issues: readonly RenderIssue[];
    };

/** Boundary that inspects temporary video outputs before promotion. */
export interface RenderOutputInspector {
  /**
   * Checks the temporary video output using local media inspection semantics.
   *
   * @param input - Project, attempt, and temporary output path.
   * @returns Passing integrity metadata or structured failure issues.
   */
  inspect(input: RenderOutputInspectionInput): Promise<RenderOutputInspectionResult>;
}

/** Input used to promote a checked temporary video to discoverable output state. */
export interface RenderOutputPromotionInput {
  /** Stable project identifier being rendered. */
  readonly projectId: string;
  /** Stable render attempt identifier whose output is being promoted. */
  readonly attemptId: string;
  /** Isolated attempt workspace that contains the temporary output. */
  readonly workspace: RenderAttemptWorkspace;
  /** Timestamp used for promoted output metadata. */
  readonly completedAt: string;
  /** Subtitle artifacts associated with the rendered video. */
  readonly subtitleArtifactRefs: readonly string[];
}

/** Boundary that promotes checked temporary outputs without exposing file layout to callers. */
export interface RenderOutputPromoter {
  /**
   * Promotes a checked temporary output to the current successful render output.
   *
   * @param input - Project, attempt, workspace, timestamp, and subtitle metadata.
   * @returns Discoverable output summary safe for service callers.
   */
  promote(input: RenderOutputPromotionInput): Promise<RenderOutputSummary>;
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
  /** Canonical production timeline used as renderer clock and freshness authority. */
  readonly timelineReader: RenderProductionTimelineReader;
  /** Active package readiness boundary used by package-aware preflight. */
  readonly packageReadinessReader?: RendererPackageReadinessReader;
  /** Package approval workflow boundary used by package-aware preflight. */
  readonly packageApprovalReader?: RendererPackageApprovalReader;
  /** Exact approved execution-input boundary used by preflight and render start. */
  readonly executionInputReader?: RendererApprovedExecutionInputReader;
  /** Approval boundary used to require current storyboard approval before rendering. */
  readonly approvalReader: RenderStoryboardApprovalReader;
  /** Structured visual authority used for preflight and composition planning. */
  readonly materializationReader: RenderVisualMaterializationReader;
  /** Asset boundary used to check required media references. */
  readonly assetUsageReader: RenderAssetUsageReader;
  /** Asset boundary used to surface non-blocking rights and review warnings. */
  readonly assetWarningReader: RenderAssetWarningReader;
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
  /** Attempt workspace boundary used to isolate temporary render outputs. */
  readonly attemptWorkspace: RenderAttemptWorkspaceManager;
  /** Composition writer boundary used to materialize deterministic HyperFrames files. */
  readonly compositionWorkspace: RenderCompositionWorkspaceWriter;
  /** Command executor boundary used to run HyperFrames without coupling tests to the real CLI. */
  readonly commandExecutor: RenderCommandExecutor;
  /** Output inspector boundary used to validate temporary render results before promotion. */
  readonly outputInspector: RenderOutputInspector;
  /** Output promoter boundary used to publish successful temporary outputs. */
  readonly outputPromoter: RenderOutputPromoter;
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
  const latestAttempts = new Map<string, RenderAttemptSummary>();
  const latestLogs = new Map<string, { readonly attemptId: string; readonly entries: RenderLogEntry[] }>();
  const latestOutputs = new Map<string, readonly RenderOutputSummary[]>();
  const latestBlockingIssues = new Map<string, readonly RenderIssue[]>();
  const latestWarnings = new Map<string, readonly RenderIssue[]>();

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
      if (hasPackagePreflightDependencies(dependencies)) {
        return readPackagePreflight(dependencies, input);
      }
      return readMissingPackagePreflight(dependencies, input);
    },
    async startRender(input) {
      const preflight = await this.readPreflight(input);
      if (preflight.status === "blocked") {
        return {
          status: "blocked",
          issues: preflight.blockingIssues,
          warnings: preflight.warnings
        };
      }
      if (hasPackagePreflightDependencies(dependencies) && preflight.renderPackage !== undefined) {
        return startApprovedPackageRender({
          dependencies,
          input,
          preflight: { ...preflight, renderPackage: preflight.renderPackage },
          latestAttempts,
          latestLogs,
          latestOutputs,
          latestBlockingIssues,
          latestWarnings
        });
      }
      return {
        status: "blocked",
        issues: [{
          code: "missing-render-package",
          severity: "blocking",
          message: "The approved render-package execution boundary is unavailable."
        }],
        warnings: preflight.warnings
      };
    },
    async readStatus(input) {
      const attempt = latestAttempts.get(input.projectId);
      if (attempt !== undefined) {
        return {
          status: attempt.status,
          attempt,
          blockingIssues: latestBlockingIssues.get(input.projectId) ?? [],
          warnings: latestWarnings.get(input.projectId) ?? [],
          outputs: latestOutputs.get(input.projectId) ?? []
        };
      }
      return {
        status: "none",
        blockingIssues: [],
        warnings: [],
        outputs: []
      };
    },
    async readLogs(input) {
      const logs = latestLogs.get(input.projectId);
      if (logs !== undefined) {
        return {
          status: "available",
          attemptId: logs.attemptId,
          entries: logs.entries
        };
      }
      return { status: "no-render-attempt", entries: [] };
    },
    async discoverOutputs(input) {
      const outputs = latestOutputs.get(input.projectId) ?? [];
      if (outputs.length > 0) {
        const latestAttempt = latestAttempts.get(input.projectId);
        return {
          status: "available",
          outputs,
          ...(latestAttempt !== undefined && latestAttempt.status !== "succeeded" ? { latestAttempt } : {})
        };
      }
      return {
        status: "no-outputs-yet",
        outputs: [],
        ...(latestAttempts.get(input.projectId) === undefined ? {} : { latestAttempt: latestAttempts.get(input.projectId) })
      };
    }
  };
}

async function readMissingPackagePreflight(
  dependencies: StoryboardRendererServiceDependencies,
  input: RenderProjectInput
): Promise<RenderPreflightResult> {
  const [timeline, ...toolResults] = await Promise.all([
    dependencies.timelineReader.readTimeline(input),
    dependencies.hyperframes.check(input),
    dependencies.browser.check(input),
    dependencies.ffmpeg.check(input),
    dependencies.ffprobe.check(input),
    dependencies.disk.check(input)
  ]);
  const blockingIssues: RenderIssue[] = [{
    code: "missing-render-package",
    severity: "blocking",
    message: "A current approved render package is required. Import and approve a video-render-package.v1 before rendering."
  },
  ...(timeline.status === "ready"
    ? []
    : timeline.issues.map((issue) => productionTimelineIssueToRenderIssue(issue, timeline))),
  ...toolResults.flatMap((result) => (result.status === "unavailable" ? [result.issue] : []))];
  return {
    status: "blocked",
    ...(timeline.status === "ready" ? { timeline: timelineSummary(timeline) } : {}),
    requiredAssetIds: [],
    subtitleArtifactRefs: [],
    blockingIssues,
    warnings: [],
    tools: toolResults.map((result) => result.availability)
  };
}

type PackageAwareRendererDependencies = StoryboardRendererServiceDependencies & {
  readonly packageReadinessReader: RendererPackageReadinessReader;
  readonly packageApprovalReader: RendererPackageApprovalReader;
  readonly executionInputReader: RendererApprovedExecutionInputReader;
};

function hasPackagePreflightDependencies(
  dependencies: StoryboardRendererServiceDependencies
): dependencies is PackageAwareRendererDependencies {
  return dependencies.packageReadinessReader !== undefined &&
    dependencies.packageApprovalReader !== undefined &&
    dependencies.executionInputReader !== undefined;
}

async function readPackagePreflight(
  dependencies: PackageAwareRendererDependencies,
  input: RenderProjectInput
): Promise<RenderPreflightResult> {
  const [readiness, approval, execution, timeline, ...toolResults] = await Promise.all([
    dependencies.packageReadinessReader.checkReadiness(input),
    dependencies.packageApprovalReader.readApproval({ ...input, stage: "render_package" }),
    dependencies.executionInputReader.resolveExecutionInput(input),
    dependencies.timelineReader.readTimeline(input),
    dependencies.hyperframes.check(input),
    dependencies.browser.check(input),
    dependencies.ffmpeg.check(input),
    dependencies.ffprobe.check(input),
    dependencies.disk.check(input)
  ]);
  const blockingIssues: RenderIssue[] = [
    ...(timeline.status === "ready"
      ? []
      : timeline.issues.map((issue) => productionTimelineIssueToRenderIssue(issue, timeline))),
    ...(timeline.status === "ready" && execution.status === "ready" && !timelineIdentityMatches(execution.input.timelineIdentity, timeline)
      ? [{
          code: "stale-render-package-upstream" as const,
          severity: "blocking" as const,
          message: "The render package is bound to a different production timeline identity.",
          upstream: "productionTimeline",
          expectedIdentity: renderTimelineIdentity(
            execution.input.timelineIdentity.artifactId,
            execution.input.timelineIdentity.artifactVersion,
            execution.input.timelineIdentity.artifactHash
          ),
          actualIdentity: renderTimelineIdentity(
            execution.input.timelineIdentity.artifactId,
            timeline.timeline.version?.version ?? 0,
            timeline.timeline.version?.hash ?? ""
          )
        }]
      : []),
    ...(readiness.status === "ready"
      ? []
      : readiness.issues.map((issue) => packageIssueToRenderIssue(issue, readiness.status))),
    ...(approval.status === "current" ? [] : [packageApprovalToIssue(approval)]),
    ...(readiness.status === "ready" && approval.status === "current" && execution.status === "blocked"
      ? execution.issues.map((issue) => packageIssueToRenderIssue(issue, "blocked"))
      : []),
    ...toolResults.flatMap((result) => (result.status === "unavailable" ? [result.issue] : []))
  ];
  const packageReady = readiness.status === "ready" && approval.status === "current" && execution.status === "ready";
  return {
    status: blockingIssues.length === 0 && packageReady && timeline.status === "ready" ? "ready" : "blocked",
    ...(timeline.status === "ready" ? { timeline: timelineSummary(timeline) } : {}),
    ...(packageReady
      ? {
          renderPackage: {
            ...execution.input,
            previews: readiness.manifest.previews,
            packageWarnings: readiness.warnings
          }
        }
      : {}),
    requiredAssetIds: [],
    subtitleArtifactRefs: readiness.status === "ready"
      ? readiness.manifest.captions.map((track) => track.path)
      : [],
    blockingIssues,
    warnings: readiness.warnings.map((warning) => ({
      code: "rights-warning" as const,
      severity: "warning" as const,
      message: warning.message,
      ...(warning.memberPath === undefined ? {} : { memberPath: warning.memberPath }),
      ...(warning.assetId === undefined ? {} : { assetId: warning.assetId })
    })),
    tools: toolResults.map((result) => result.availability)
  };
}

function timelineIdentityMatches(
  expected: { readonly artifactVersion: number; readonly artifactHash: string },
  current: Extract<ProductionTimelineReadinessResult, { readonly status: "ready" }>
): boolean {
  return expected.artifactVersion === (current.timeline.version?.version ?? 0) &&
    expected.artifactHash === (current.timeline.version?.hash ?? "");
}

function renderTimelineIdentity(artifactId: string, version: number, hash: string): string {
  return `${artifactId}:${version}:${hash}`;
}

function timelineSummary(readiness: Extract<ProductionTimelineReadinessResult, { readonly status: "ready" }>) {
  return {
    artifactRef: readiness.artifactRef,
    version: readiness.timeline.version?.version ?? 0,
    hash: readiness.timeline.version?.hash ?? "",
    sceneCount: readiness.summary.sceneCount,
    scriptSectionCount: readiness.summary.scriptSectionCount,
    narrationSegmentCount: readiness.summary.narrationSegmentCount,
    audioArtifactCount: readiness.summary.audioArtifactCount,
    captionCueCount: readiness.summary.captionCueCount,
    spokenDurationSeconds: readiness.summary.spokenDurationSeconds,
    nonSpeechDurationSeconds: readiness.summary.nonSpeechDurationSeconds,
    durationSeconds: readiness.summary.totalDurationSeconds,
    toleranceSeconds: readiness.summary.toleranceSeconds,
    requiredAssetIds: []
  };
}

function packageIssueToRenderIssue(
  issue: RenderPackageIssue,
  readiness: "stale" | "blocked"
): RenderIssue {
  const code = issue.code === "missing-member"
    ? "missing-render-package-member"
    : issue.code === "changed-member-size" || issue.code === "changed-member-hash"
      ? "changed-render-package-member"
      : issue.code === "unsafe-member-path" || issue.code === "undeclared-package-file" || issue.code === "external-render-reference"
        ? "unsafe-render-package-member"
        : issue.code === "missing-upstream-input" || issue.code === "stale-upstream-input"
          ? "stale-render-package-upstream"
          : issue.code === "package-not-ready"
            ? "missing-render-package"
            : readiness === "stale"
              ? "stale-render-package"
              : "invalid-render-package";
  return {
    code,
    severity: "blocking",
    message: issue.message,
    ...(issue.field === undefined ? {} : { field: issue.field }),
    ...(issue.memberPath === undefined ? {} : { memberPath: issue.memberPath }),
    ...(issue.upstream === undefined ? {} : { upstream: issue.upstream }),
    ...(issue.expectedIdentity === undefined ? {} : { expectedIdentity: issue.expectedIdentity }),
    ...(issue.actualIdentity === undefined ? {} : { actualIdentity: issue.actualIdentity })
  };
}

function packageApprovalToIssue(approval: Exclude<ReadApprovalResult, { readonly status: "current" }>): RenderIssue {
  const status = approval.status === "stale" || approval.status === "invalidated" || approval.status === "superseded"
    ? approval.status
    : "missing";
  return {
    code: status === "stale"
      ? "stale-render-package-approval"
      : status === "invalidated"
        ? "invalidated-render-package-approval"
        : status === "superseded"
          ? "superseded-render-package-approval"
          : "missing-render-package-approval",
    severity: "blocking",
    message: `Current render-package approval is ${status} before render preparation.`
  };
}

async function startApprovedPackageRender(context: {
  readonly dependencies: PackageAwareRendererDependencies;
  readonly input: RenderProjectInput;
  readonly preflight: RenderPreflightResult & { readonly renderPackage: NonNullable<RenderPreflightResult["renderPackage"]> };
  readonly latestAttempts: Map<string, RenderAttemptSummary>;
  readonly latestLogs: Map<string, { readonly attemptId: string; readonly entries: RenderLogEntry[] }>;
  readonly latestOutputs: Map<string, readonly RenderOutputSummary[]>;
  readonly latestBlockingIssues: Map<string, readonly RenderIssue[]>;
  readonly latestWarnings: Map<string, readonly RenderIssue[]>;
}): Promise<StartRenderResult> {
  const { dependencies, input, preflight } = context;
  const packageEvidence = {
    packageId: preflight.renderPackage.packageId,
    packageVersion: preflight.renderPackage.packageVersion,
    packageHash: preflight.renderPackage.packageHash,
    approvalId: preflight.renderPackage.approvalId,
    entrypoint: preflight.renderPackage.entrypoint,
    renderSettings: preflight.renderPackage.renderSettings,
    memberValidation: {
      status: "valid" as const,
      members: preflight.renderPackage.members.map((member) => ({
        path: member.path,
        byteSize: member.byteSize,
        contentHash: member.contentHash
      }))
    }
  };
  const attempt: RenderAttemptSummary = {
    attemptId: dependencies.createId(),
    status: "preparing",
    stage: "preflight",
    startedAt: dependencies.now(),
    renderPackage: packageEvidence
  };
  const workspace = await dependencies.attemptWorkspace.createAttemptWorkspace({
    projectId: input.projectId,
    attemptId: attempt.attemptId
  });
  context.latestAttempts.set(input.projectId, attempt);
  context.latestBlockingIssues.delete(input.projectId);
  context.latestWarnings.set(input.projectId, preflight.warnings);
  await dependencies.workspace.updateStageStatus?.({
    projectId: input.projectId,
    stageId: renderStageId,
    status: "in-progress"
  });

  const revalidated = await dependencies.executionInputReader.resolveExecutionInput(input);
  if (revalidated.status === "blocked") {
    const issues = revalidated.issues.map((issue) => packageIssueToRenderIssue(issue, "blocked"));
    const blockedAttempt: RenderAttemptSummary = {
      ...attempt,
      status: "blocked",
      completedAt: dependencies.now()
    };
    context.latestAttempts.set(input.projectId, blockedAttempt);
    context.latestBlockingIssues.set(input.projectId, issues);
    context.latestLogs.set(input.projectId, { attemptId: attempt.attemptId, entries: [] });
    return { status: "blocked", issues, warnings: preflight.warnings };
  }
  if (!sameExecutionIdentity(preflight.renderPackage, revalidated.input)) {
    const issues: readonly RenderIssue[] = [{
      code: "stale-render-package",
      severity: "blocking",
      message: "The approved render-package identity changed between preflight and command invocation.",
      expectedIdentity: packageExecutionIdentity(preflight.renderPackage),
      actualIdentity: packageExecutionIdentity(revalidated.input)
    }];
    const blockedAttempt: RenderAttemptSummary = {
      ...attempt,
      status: "blocked",
      completedAt: dependencies.now()
    };
    context.latestAttempts.set(input.projectId, blockedAttempt);
    context.latestBlockingIssues.set(input.projectId, issues);
    context.latestLogs.set(input.projectId, { attemptId: attempt.attemptId, entries: [] });
    return { status: "blocked", issues, warnings: preflight.warnings };
  }

  const renderingAttempt: RenderAttemptSummary = {
    ...attempt,
    status: "rendering",
    stage: "hyperframes"
  };
  context.latestAttempts.set(input.projectId, renderingAttempt);
  const logEntries: RenderLogEntry[] = [];
  const settings = revalidated.input.renderSettings;
  const execution = await dependencies.commandExecutor.run({
    command: "hyperframes",
    args: [
      "render",
      revalidated.input.entrypoint,
      "--output",
      workspace.temporaryVideoPath,
      "--width",
      String(settings.width),
      "--height",
      String(settings.height),
      "--fps",
      String(settings.fps),
      "--duration-ms",
      String(settings.durationMs)
    ],
    cwd: revalidated.input.packageRoot
  });
  appendCommandLogs(logEntries, dependencies.now(), execution);
  if (execution.exitCode !== 0) {
    return failStartedAttempt({
      projectId: input.projectId,
      attempt: renderingAttempt,
      failedStage: "hyperframes",
      issue: {
        code: "hyperframes-render-failed",
        severity: "blocking",
        message: execution.stderr || execution.stdout || `HyperFrames render exited with code ${execution.exitCode}.`
      },
      logEntries,
      latestAttempts: context.latestAttempts,
      latestLogs: context.latestLogs,
      latestBlockingIssues: context.latestBlockingIssues,
      warnings: preflight.warnings,
      now: dependencies.now
    });
  }

  const ffmpegAttempt: RenderAttemptSummary = { ...renderingAttempt, stage: "ffmpeg" };
  context.latestAttempts.set(input.projectId, ffmpegAttempt);
  const inspection = await dependencies.outputInspector.inspect({
    projectId: input.projectId,
    attemptId: attempt.attemptId,
    temporaryVideoPath: workspace.temporaryVideoPath
  });
  if (inspection.status === "passed") {
    logEntries.push({
      timestamp: dependencies.now(),
      stage: "ffmpeg",
      level: "info",
      message: `Temporary output passed integrity checks (${inspection.sizeBytes} bytes${
        inspection.durationSeconds === undefined ? "" : `, ${inspection.durationSeconds}s`
      }).`
    });
  }
  if (inspection.status === "failed" || inspection.sizeBytes <= 0) {
    return failStartedAttempt({
      projectId: input.projectId,
      attempt: ffmpegAttempt,
      failedStage: "ffmpeg",
      issue: inspection.status === "failed"
        ? (inspection.issues[0] ?? {
            code: "output-integrity-failed",
            severity: "blocking",
            message: "Temporary output failed integrity checks."
          })
        : {
            code: "output-integrity-failed",
            severity: "blocking",
            message: "Temporary output was empty after render."
          },
      logEntries,
      latestAttempts: context.latestAttempts,
      latestLogs: context.latestLogs,
      latestBlockingIssues: context.latestBlockingIssues,
      warnings: preflight.warnings,
      now: dependencies.now
    });
  }

  const completedAt = dependencies.now();
  const output = await dependencies.outputPromoter.promote({
    projectId: input.projectId,
    attemptId: attempt.attemptId,
    workspace,
    completedAt,
    subtitleArtifactRefs: preflight.subtitleArtifactRefs
  });
  const finalAttempt: RenderAttemptSummary = {
    ...ffmpegAttempt,
    status: "succeeded",
    stage: "promotion",
    completedAt
  };
  context.latestAttempts.set(input.projectId, finalAttempt);
  context.latestBlockingIssues.delete(input.projectId);
  await registerSuccessfulOutputArtifacts(dependencies, input.projectId, output);
  await dependencies.workspace.updateStageStatus?.({
    projectId: input.projectId,
    stageId: renderStageId,
    status: "completed"
  });
  context.latestOutputs.set(input.projectId, [output]);
  context.latestLogs.set(input.projectId, { attemptId: attempt.attemptId, entries: logEntries });
  return { status: "started", attempt: finalAttempt, warnings: preflight.warnings };
}

function sameExecutionIdentity(
  expected: NonNullable<RenderPreflightResult["renderPackage"]>,
  actual: Extract<ResolveRenderPackageExecutionInputResult, { readonly status: "ready" }>["input"]
): boolean {
  return expected.packageId === actual.packageId &&
    expected.packageVersion === actual.packageVersion &&
    expected.packageHash === actual.packageHash &&
    expected.approvalId === actual.approvalId &&
    expected.entrypoint === actual.entrypoint;
}

function packageExecutionIdentity(input: {
  readonly packageId: string;
  readonly packageVersion: number;
  readonly packageHash: string;
  readonly approvalId: string;
}): string {
  return `${input.packageId}:${input.packageVersion}:${input.packageHash}:${input.approvalId}`;
}

function materializedAssetIds(readiness: VisualMaterializationReadinessResult): string[] {
  if (readiness.status !== "ready") return [];
  return [...new Set(readiness.materialization.entries.flatMap((entry) =>
    entry.status === "fulfilled" && entry.fulfillment.kind === "registered-asset"
      ? [entry.fulfillment.assetId]
      : []
  ))].sort((left, right) => left.localeCompare(right));
}

function materializationIssueToRenderIssue(
  issue: VisualMaterializationIssue,
  status: VisualMaterializationReadinessResult["status"]
): RenderIssue {
  const code =
    issue.code === "missing-materialization"
      ? "missing-visual-materialization"
      : status === "stale"
        ? "stale-visual-materialization"
        : issue.code === "missing-asset" || issue.code === "missing-asset-file"
          ? "missing-asset"
          : issue.code === "asset-hash-mismatch" || issue.code === "asset-file-hash-mismatch"
            ? "invalid-asset-reference"
            : "invalid-visual-materialization";
  return {
    code,
    severity: "blocking",
    message: issue.message,
    ...(issue.sceneId === undefined ? {} : { sceneId: issue.sceneId }),
    ...(issue.requirementId === undefined ? {} : { requirementId: issue.requirementId }),
    ...(issue.assetId === undefined ? {} : { assetId: issue.assetId }),
    ...(issue.declarationId === undefined ? {} : { declarationId: issue.declarationId }),
    ...(issue.expectedHash === undefined ? {} : { expectedHash: issue.expectedHash }),
    ...(issue.actualHash === undefined ? {} : { actualHash: issue.actualHash })
  };
}

function materializationWarningToRenderIssue(issue: VisualMaterializationIssue): RenderIssue {
  return {
    code: "rights-warning",
    severity: "warning",
    message: issue.message,
    ...(issue.sceneId === undefined ? {} : { sceneId: issue.sceneId }),
    ...(issue.requirementId === undefined ? {} : { requirementId: issue.requirementId }),
    ...(issue.assetId === undefined ? {} : { assetId: issue.assetId })
  };
}

function appendCommandLogs(entries: RenderLogEntry[], timestamp: string, execution: RenderCommandExecutionResult): void {
  if (execution.stdout.length > 0) {
    entries.push({
      timestamp,
      stage: "hyperframes",
      level: "info",
      message: execution.stdout
    });
  }
  if (execution.stderr.length > 0) {
    entries.push({
      timestamp,
      stage: "hyperframes",
      level: execution.exitCode === 0 ? "warning" : "error",
      message: execution.stderr
    });
  }
}

function failStartedAttempt(input: {
  readonly projectId: string;
  readonly attempt: RenderAttemptSummary;
  readonly failedStage: NonNullable<RenderAttemptSummary["stage"]>;
  readonly issue: RenderIssue;
  readonly logEntries: RenderLogEntry[];
  readonly latestAttempts: Map<string, RenderAttemptSummary>;
  readonly latestLogs: Map<string, { readonly attemptId: string; readonly entries: RenderLogEntry[] }>;
  readonly latestBlockingIssues: Map<string, readonly RenderIssue[]>;
  readonly warnings: readonly RenderIssue[];
  readonly now: () => string;
}): StartRenderResult {
  const timestamp = input.now();
  const failedAttempt: RenderAttemptSummary = {
    ...input.attempt,
    status: "failed",
    stage: input.failedStage,
    completedAt: timestamp
  };
  input.logEntries.push({
    timestamp,
    stage: input.failedStage,
    level: "error",
    message: input.issue.message
  });
  input.latestAttempts.set(input.projectId, failedAttempt);
  input.latestBlockingIssues.set(input.projectId, [input.issue]);
  input.latestLogs.set(input.projectId, {
    attemptId: failedAttempt.attemptId,
    entries: input.logEntries
  });
  return {
    status: "started",
    attempt: failedAttempt,
    warnings: input.warnings
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Render attempt failed.";
}

async function registerSuccessfulOutputArtifacts(
  dependencies: StoryboardRendererServiceDependencies,
  projectId: string,
  output: RenderOutputSummary
): Promise<void> {
  await dependencies.workspace.registerArtifact?.({
    projectId,
    stageId: renderOutputStageId,
    artifactId: renderVideoArtifactId,
    path: output.artifactRef,
    type: "render-video"
  });

  for (const subtitleRef of output.subtitleArtifactRefs) {
    const subtitleRegistration = subtitleArtifactRegistration(subtitleRef);
    if (subtitleRegistration === undefined) {
      continue;
    }
    await dependencies.workspace.registerArtifact?.({
      projectId,
      stageId: renderOutputStageId,
      artifactId: subtitleRegistration.artifactId,
      path: subtitleRef,
      type: subtitleRegistration.type
    });
  }
}

function subtitleArtifactRegistration(
  subtitleRef: string
): { readonly artifactId: typeof renderSrtSubtitleArtifactId | typeof renderVttSubtitleArtifactId; readonly type: string } | undefined {
  if (subtitleRef.endsWith(".srt")) {
    return { artifactId: renderSrtSubtitleArtifactId, type: "subtitle-srt" };
  }
  if (subtitleRef.endsWith(".vtt")) {
    return { artifactId: renderVttSubtitleArtifactId, type: "subtitle-vtt" };
  }
  return undefined;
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
  const materialization = await dependencies.materializationReader.readReadiness(input);
  if (materialization.status !== "ready") {
    return {
      status: "blocked",
      issues: materialization.issues.map((issue) => materializationIssueToRenderIssue(issue, materialization.status))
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

  const scenesById = new Map(timeline.scenes.map((scene) => [scene.sceneId, scene]));
  const fulfillmentByScene = new Map(materialization.materialization.entries.map((entry) => [entry.sceneId, entry]));
  const spokenSpans = timeline.timeline.spans
    .filter((span) => span.kind === "spoken")
    .sort((left, right) => left.startSeconds - right.startSeconds);

  for (const span of spokenSpans) {
    const scene = scenesById.get(span.sceneId);
    if (scene === undefined) continue;
    items.push({
      kind: "segment",
      sceneId: scene.sceneId,
      startSeconds: span.startSeconds,
      endSeconds: span.endSeconds,
      text: scene.onScreenText
    });
    const entry = fulfillmentByScene.get(scene.sceneId);
    if (entry?.status === "fulfilled") {
      if (entry.fulfillment.kind === "registered-asset") {
        items.push({
          kind: "media",
          sceneId: scene.sceneId,
          requirementId: entry.requirementId,
          startSeconds: span.startSeconds,
          endSeconds: span.endSeconds,
          assetId: entry.fulfillment.assetId,
          contentHash: entry.fulfillment.contentHash,
          sourceLabels: uniqueSorted(scene.sourceRefs.map((sourceRef) => sourceRef.sourceId)),
          attributionRefs: uniqueSorted(entry.context?.attributionRefs ?? [])
        });
      } else {
        items.push({
          kind: "generated-visual",
          sceneId: scene.sceneId,
          requirementId: entry.requirementId,
          startSeconds: span.startSeconds,
          endSeconds: span.endSeconds,
          declarationId: entry.fulfillment.declaration.declarationId,
          declarationHash: entry.fulfillment.declarationHash,
          sourceLabels: uniqueSorted(entry.fulfillment.declaration.sourceRefs.map((sourceRef) => sourceRef.sourceId)),
          attributionRefs: uniqueSorted(entry.context?.attributionRefs ?? [])
        });
      }
    }
    items.push({
      kind: "subtitle",
      sceneId: scene.sceneId,
      startSeconds: span.startSeconds,
      endSeconds: span.endSeconds,
      cueIds: span.cueIds,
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
      summary: { ...timeline.summary, requiredAssetIds: materializedAssetIds(materialization) },
      items
    }
  };
}

function materializationSummary(
  readiness: Extract<VisualMaterializationReadinessResult, { readonly status: "ready" }>
): RenderMaterializationSummary {
  const materialization = readiness.materialization;
  const entries: RenderMaterializationEntryIdentity[] = [];
  for (const entry of materialization.entries) {
    if (entry.status !== "fulfilled") continue;
    if (entry.fulfillment.kind === "registered-asset") {
      entries.push({
        kind: "registered-asset",
        sceneId: entry.sceneId,
        requirementId: entry.requirementId,
        assetId: entry.fulfillment.assetId,
        contentHash: entry.fulfillment.contentHash
      });
    } else {
      entries.push({
        kind: "composition-generated",
        sceneId: entry.sceneId,
        requirementId: entry.requirementId,
        declarationId: entry.fulfillment.declaration.declarationId,
        declarationHash: entry.fulfillment.declarationHash
      });
    }
  }
  return {
    artifactRef: readiness.artifactRef,
    version: materialization.version?.version ?? 0,
    hash: materialization.version?.hash ?? "",
    entries
  };
}

function uniqueSorted(values: readonly string[]): string[] {
  return [...new Set(values)].sort((left, right) => left.localeCompare(right));
}

async function validateTimeline(
  dependencies: StoryboardRendererServiceDependencies,
  input: RenderProjectInput
): Promise<RenderTimelineValidationResult> {
  const timelineResult = await dependencies.timelineReader.readTimeline(input);
  if (timelineResult.status !== "ready") {
    return {
      status: "invalid",
      issues: timelineResult.issues.map((issue) => productionTimelineIssueToRenderIssue(issue, timelineResult))
    };
  }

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

  scenes.forEach((scene, index) => {
    if (scene.sceneId.length === 0) {
      issues.push({
        code: "malformed-storyboard",
        severity: "blocking",
        field: `scenes[${index}].sceneId`,
        message: "Storyboard scene IDs must be non-empty."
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
      artifactRef: timelineResult.artifactRef,
      version: timelineResult.timeline.version?.version ?? 0,
      hash: timelineResult.timeline.version?.hash ?? "",
      sceneCount: timelineResult.summary.sceneCount,
      scriptSectionCount: timelineResult.summary.scriptSectionCount,
      narrationSegmentCount: timelineResult.summary.narrationSegmentCount,
      audioArtifactCount: timelineResult.summary.audioArtifactCount,
      captionCueCount: timelineResult.summary.captionCueCount,
      spokenDurationSeconds: timelineResult.summary.spokenDurationSeconds,
      nonSpeechDurationSeconds: timelineResult.summary.nonSpeechDurationSeconds,
      durationSeconds: timelineResult.summary.totalDurationSeconds,
      toleranceSeconds: timelineResult.summary.toleranceSeconds,
      requiredAssetIds: []
    },
    timeline: timelineResult.timeline,
    scenes
  };
}

function productionTimelineIssueToRenderIssue(
  issue: ProductionTimelineIssue,
  readiness: Exclude<ProductionTimelineReadinessResult, { readonly status: "ready" }>
): RenderIssue {
  const timeline = readiness.status === "stale" ? readiness.timeline : undefined;
  return {
    code:
      readiness.status === "stale"
        ? "stale-production-timeline"
        : issue.code === "missing-timeline"
          ? "missing-production-timeline"
          : "malformed-production-timeline",
    severity: "blocking",
    message: issue.message,
    field: issue.field,
    sceneId: issue.sceneId,
    segmentIds: issue.segmentId === undefined ? undefined : [issue.segmentId],
    audioArtifactRef: issue.audioArtifactRef,
    cueId: issue.cueId,
    spanId: issue.spanId,
    expectedDurationSeconds: issue.expectedDurationSeconds,
    actualDurationSeconds: issue.actualDurationSeconds,
    toleranceSeconds: issue.toleranceSeconds,
    timelineArtifactRef: timeline?.version?.artifactRef ?? (timeline === undefined ? undefined : productionTimelineActivePath),
    timelineVersion: timeline?.version?.version,
    timelineHash: timeline?.version?.hash
  };
}

function sceneIdForAsset(
  materialization: VisualMaterializationReadinessResult,
  assetId: string
): string | undefined {
  if (materialization.status !== "ready") return undefined;
  return materialization.materialization.entries.find(
    (entry) =>
      entry.status === "fulfilled" &&
      entry.fulfillment.kind === "registered-asset" &&
      entry.fulfillment.assetId === assetId
  )?.sceneId;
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
