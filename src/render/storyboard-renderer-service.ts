import type { RenderInspectionOutcome, RenderPackageInspectionResult } from "./render-inspection.js";
import { inspectRead, traceInspection, inspectedPackage, type InspectionDiagnostics } from "../diagnostics/read-inspection.js";
import { freshInspectionPass, runReadInspection, verifyInspectionBarriers } from "../diagnostics/read-inspection-operation.js";
import { beginRenderInspection, renderInspectionBudgetMs, inspectionTools, recordInspectionTool, recordInspectionIssues, type RenderInspectionExecutor, type RenderInspectionPolicy } from "./render-inspection.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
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
  renderActiveAttemptStatuses,
  type ReadRenderStoryboardResult,
  type RenderIssue,
  type RenderLogEntry,
  type ReadRenderAssetUsageResult,
  type ReadRenderAssetWarningsResult,
  type ReadStoryboardApprovalResult,
  type RenderLogsResult,
  type RenderMaterializationEntryIdentity,
  type RenderMaterializationSummary,
  type RenderAttemptObservationResult,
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
import type {
  RenderAttemptRepository,
  RenderAttemptScheduler,
  RenderScheduledAttempt
} from "./render-attempt-repository.js";
import type { DurableRenderOutputDiscovery } from "./durable-render-output-discovery.js";
import type { RenderPackageExecutionPreparer } from "./render-package-execution-preparer.js";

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
  /** Resolved project-local directory containing all temporary files for this attempt. */
  readonly attemptDirectory: string;
  /** Resolved compatibility workspace directory reserved for this attempt. */
  readonly compositionDirectory: string;
  /** Resolved temporary video path that must pass checks before promotion. */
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
  /** Stdout/stderr chunks in their observed arrival order. */
  readonly output?: readonly RenderCommandOutputEntry[];
  /** Spawned child process identity retained for runtime diagnostics. */
  readonly childProcessId?: number;
}

/** One captured process-output chunk in chronological arrival order. */
export interface RenderCommandOutputEntry {
  readonly timestamp: string;
  readonly stream: "stdout" | "stderr";
  readonly message: string;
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

/** Immutable-package command inputs selected by the renderer worker. */
export interface RenderCommandBuildInput extends RenderProjectInput {
  readonly entrypoint: string;
  readonly outputPath: string;
  readonly cwd: string;
  readonly width: number;
  readonly height: number;
  readonly fps: number;
  readonly durationMs: number;
}

/** Boundary that resolves and constructs the exact render command at launch. */
export interface RenderCommandBuilder {
  build(input: RenderCommandBuildInput): Promise<RenderCommandExecution>;
}

/** Input used to inspect a temporary rendered video before promotion. */
export interface RenderOutputInspectionInput {
  /** Stable project identifier being rendered. */
  readonly projectId: string;
  /** Stable render attempt identifier that produced the temporary video. */
  readonly attemptId: string;
  /** Resolved project-local temporary video path to inspect. */
  readonly temporaryVideoPath: string;
  /** Approved package/canonical-timeline duration in seconds. */
  readonly expectedDurationSeconds: number;
  /** Maximum accepted absolute duration drift in seconds. */
  readonly toleranceSeconds: number;
  /** Approved render frame rate, used to bound encoded-output rounding. */
  readonly fps?: number;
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
      /** Durable stream and duration evidence returned by production inspection. */
      readonly inspection?: import("./index.js").RenderOutputInspectionMetadata;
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
  /** Exact storyboard version bound into the approved package. */
  readonly sourceStoryboardVersion: number;
  /** Exact storyboard hash bound into the approved package. */
  readonly sourceStoryboardHash: string;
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
  readonly inspectionExecutor?: RenderInspectionExecutor;
  readonly inspectionPolicy?: RenderInspectionPolicy;
  /** Optional safe request-local timing sink; absent in normal operation. */
  readonly inspectionDiagnostics?: InspectionDiagnostics;
  /** Supplies stable attempt identifiers. */
  readonly createId: () => string;
  /** Supplies ISO timestamps for attempt metadata and logs. */
  readonly now: () => string;
  /** Durable attempt state and chronological log boundary. */
  readonly attemptRepository: RenderAttemptRepository;
  /** Background scheduling boundary used to keep Start render prompt. */
  readonly attemptScheduler: RenderAttemptScheduler;
  /** Stable owner evidence for this renderer runtime instance. */
  readonly runtimeOwner: import("./index.js").RenderRuntimeOwnerEvidence;
  /** Optional workspace-aware durable successful-output discovery boundary. */
  readonly outputDiscovery?: DurableRenderOutputDiscovery;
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
  /** Production command builder; absent only for compatibility fixtures with injected executors. */
  readonly renderCommandBuilder?: RenderCommandBuilder;
  /** Production filesystem boundary for immutable, attempt-local execution views. */
  readonly packageExecution?: RenderPackageExecutionPreparer;
  /** Output inspector boundary used to validate temporary render results before promotion. */
  readonly outputInspector: RenderOutputInspector;
  /** Output promoter boundary used to publish successful temporary outputs. */
  readonly outputPromoter: RenderOutputPromoter;
}

/** Public storyboard renderer service interface. */
export interface StoryboardRendererService {
  /** Cancels inspections and waits for their actual worker/read/process settlement. */
  shutdownInspections(): Promise<void>;
  readPackageInspection(input: RenderProjectInput & { readonly signal?: AbortSignal }, options?: { readonly domainOnly?: boolean }): Promise<RenderPackageInspectionResult>;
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
  readPreflight(input: RenderProjectInput & { readonly signal?: AbortSignal }): Promise<RenderPreflightResult>;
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
  /** Reads the durable current attempt. Existing restart repair may record an interruption. */
  readAttemptObservation(input: RenderProjectInput): Promise<RenderAttemptObservationResult>;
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
  const projectReconciliations = new Map<string, Promise<void>>();
  // Runtime-local admission owns unfinished work, never completed readiness.
  const inspections = new Map<string, { readonly started: number; readonly budgetMs: number }>();
  const inspectionShutdown = new AbortController();
  const inspectionSettlements = new Set<Promise<void>>();
  const starts = new Map<string, Promise<StartRenderResult>>();

  async function ensureReconciled(input: RenderProjectInput): Promise<void> {
    const existing = projectReconciliations.get(input.projectId);
    if (existing !== undefined) return existing;
    const reconciliation = (async () => {
      const current = await dependencies.attemptRepository.readCurrent(input);
      if (current.status === "available" && isActiveAttempt(current.attempt) &&
          current.attempt.runtimeOwner?.ownerId !== dependencies.runtimeOwner.ownerId) {
        await interruptAttempt(dependencies, input, current.attempt);
      }
    })();
    projectReconciliations.set(input.projectId, reconciliation);
    try {
      await reconciliation;
    } catch (error) {
      projectReconciliations.delete(input.projectId);
      throw error;
    }
  }

  async function inspectPackage(input: RenderProjectInput & { readonly signal?: AbortSignal }, domainOnly = false): Promise<RenderInspectionOutcome> {
    input = { ...input, signal: input.signal
      ? AbortSignal.any([input.signal, inspectionShutdown.signal]) : inspectionShutdown.signal };
    const diagnostics = dependencies.inspectionDiagnostics;
    return inspectRead(input.projectId, diagnostics && { ...diagnostics, signal: diagnostics.signal
      ? AbortSignal.any([diagnostics.signal, input.signal!]) : input.signal }, async () => {
      const now = dependencies.inspectionPolicy?.now ?? (() => performance.now());
      const active = inspections.get(input.projectId);
      if (active) return {
        status: "blocked", requiredAssetIds: [], subtitleArtifactRefs: [], warnings: [], tools: [],
        blockingIssues: [{ code: "inspection-busy", severity: "blocking", check: "inspection-admission",
          recovery: "retry-readiness-check", elapsedMs: Math.max(0, now() - active.started), budgetMs: active.budgetMs,
          message: "Render readiness is still checking or cleaning up an earlier inspection. Retry the readiness check; no package mutation is needed." }]
      };
      inspections.set(input.projectId, { started: now(), budgetMs: dependencies.inspectionPolicy?.budgetMs ?? renderInspectionBudgetMs });
      try {
        const operation = beginRenderInspection(input, {
          policy: dependencies.inspectionPolicy,
          executor: dependencies.inspectionExecutor,
          domainOnly,
          read: () => hasPackagePreflightDependencies(dependencies)
            ? readPackagePreflight(dependencies, input, domainOnly) : readMissingPackagePreflight(dependencies, input),
          checkTool: tool => dependencies[tool].check(input)
        });
        // A response (including ready) does not prove worker/read/child cleanup.
        // Failed cleanup retains admission rather than starting duplicate work.
        inspectionSettlements.add(operation.settled);
        void operation.settled.then(() => {
          inspections.delete(input.projectId);
          inspectionSettlements.delete(operation.settled);
        }, () => undefined);
        return operation.result;
      } catch (error) {
        inspections.delete(input.projectId);
        throw error;
      }
    });
  }

  return {
    capability: storyboardRendererCapability,
    dependencies,
    async shutdownInspections() {
      inspectionShutdown.abort();
      await Promise.all([...inspectionSettlements]);
    },
    async validateTimeline(input) {
      return validateTimeline(dependencies, input);
    },
    async planComposition(input) {
      return planComposition(dependencies, input);
    },
    async readPreflight(input) {
      const { packageInspection: _internal, ...preflight } = await inspectPackage(input);
      return preflight;
    },
    async readPackageInspection(input, options) {
      const { packageInspection, ...preflight } = await inspectPackage(input, options?.domainOnly);
      return { preflight, ...packageInspection };
    },
    async startRender(input) {
      // Duplicate mutations report the attempt created by the in-flight Start.
      // This never shares inspection authority with a new enqueue or launch.
      const pending = starts.get(input.projectId);
      if (pending) {
        const result = await pending;
        return result.status === "started" ? { ...result, status: "active-attempt" } : result;
      }
      const start = (async (): Promise<StartRenderResult> => {
        await ensureReconciled(input);
        const preflight = await this.readPreflight(input);
        if (preflight.status === "blocked") {
          return {
            status: "blocked",
            issues: preflight.blockingIssues,
            warnings: preflight.warnings
          };
        }
        if (hasPackagePreflightDependencies(dependencies) && preflight.renderPackage !== undefined) {
          return enqueueApprovedPackageRender(
            dependencies,
            input,
            { ...preflight, renderPackage: preflight.renderPackage }
          );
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
      })();
      starts.set(input.projectId, start);
      try { return await start; }
      finally { starts.delete(input.projectId); }
    },
    async readStatus(input) {
      await ensureReconciled(input);
      const current = await dependencies.attemptRepository.readCurrent(input);
      const outputs = await discoverDurableOutputs(dependencies, input);
      if (current.status === "available") return {
        status: current.attempt.status,
        attempt: current.attempt,
        blockingIssues: current.attempt.blockingIssues ?? [],
        warnings: current.attempt.warnings ?? [],
        outputs: outputs.outputs
      };
      if (current.status === "recovery") return {
        status: "blocked",
        ...(current.lastKnownAttempt === undefined ? {} : { attempt: current.lastKnownAttempt }),
        blockingIssues: [current.issue],
        warnings: [],
        outputs: outputs.outputs
      };
      return {
        status: "none",
        blockingIssues: [],
        warnings: [],
        outputs: []
      };
    },
    async readAttemptObservation(input) {
      await ensureReconciled(input);
      const current = await dependencies.attemptRepository.readCurrent(input);
      const { projectId } = input;
      if (current.status === "none") return { status: "none", projectId };
      if (current.status === "recovery") {
        return { status: "blocked", projectId, issue: current.issue, attemptId: current.attemptId };
      }

      const { attemptId, status, stage, lastStage, queuedAt, startedAt, completedAt, recovery, blockingIssues, warnings } = current.attempt;
      return {
        status: "available", projectId,
        attempt: { attemptId, status, stage, lastStage, queuedAt, startedAt, completedAt, recovery, blockingIssues, warnings }
      };
    },
    async readLogs(input) {
      await ensureReconciled(input);
      const current = await dependencies.attemptRepository.readCurrent(input);
      if (current.status === "available") return {
        status: "available",
        attemptId: current.attempt.attemptId,
        entries: await dependencies.attemptRepository.readLogs({ ...input, attemptId: current.attempt.attemptId })
      };
      return { status: "no-render-attempt", entries: [] };
    },
    async discoverOutputs(input) {
      await ensureReconciled(input);
      return discoverDurableOutputs(dependencies, input);
    }
  };
}

async function readMissingPackagePreflight(
  dependencies: StoryboardRendererServiceDependencies,
  input: RenderProjectInput
): Promise<RenderPreflightResult> {
  recordInspectionIssues([{ code: "missing-render-package", severity: "blocking",
    message: "A current approved render package is required. Import and approve a video-render-package.v1 before rendering." }]);
  const [timeline, ...toolResults] = await Promise.all([
    traceInspection("timeline", () => dependencies.timelineReader.readTimeline(input)),
    ...inspectionTools.map(tool => traceInspection(tool, async () => {
      const value = await dependencies[tool].check(input);
      recordInspectionTool(tool, value);
      return value;
    }))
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

export async function readPackagePreflight(
  dependencies: PackageAwareRendererDependencies,
  input: RenderProjectInput,
  domainOnly = false
): Promise<RenderInspectionOutcome> {
  const result = await runReadInspection<RenderInspectionOutcome>(input.projectId, async () => {
    let tools: readonly RenderToolCheckResult[] = [];
    const first = await readPackagePreflightPass(dependencies, input, async () => {
      if (domainOnly) return [];
      tools = await Promise.all(inspectionTools.map(tool => traceInspection(tool, async () => {
        const value = await dependencies[tool].check(input);
        recordInspectionTool(tool, value);
        return value;
      })));
      return tools;
    });
    if (first.status !== "ready") return first;
    // Never authorize from a completed earlier pass: current bytes, sources,
    // documents and approval metadata are read again before publishing ready.
    const latest = await freshInspectionPass(() => readPackagePreflightPass(dependencies, input, async () => tools));
    const unchanged = await traceInspection("activation-barriers", () => verifyInspectionBarriers());
    if (latest.status === "ready" && unchanged &&
        canonicalIdentity(first.renderPackage) === canonicalIdentity(latest.renderPackage)) return latest;
    const { renderPackage: _obsolete, packageInspection: _unvalidated, ...safe } = latest;
    return { ...safe, status: "blocked", blockingIssues: [
      ...latest.blockingIssues,
      { code: "stale-render-package", severity: "blocking",
        message: "Package, approval or upstream authority changed during inspection. Refresh readiness and review the current package before rendering." }
    ] };
  });
  if (!domainOnly) return result;
  const { renderPackage: _execution, ...domain } = result;
  return { ...domain, status: "blocked", blockingIssues: [...domain.blockingIssues, {
    code: "tool-unavailable", severity: "blocking", check: "environment-not-inspected", recovery: "retry-readiness-check",
    message: "Environment checks were not requested. Run complete render preflight before starting a render."
  }] };
}

async function readPackagePreflightPass(
  dependencies: PackageAwareRendererDependencies,
  input: RenderProjectInput,
  readTools: () => Promise<readonly RenderToolCheckResult[]>
): Promise<RenderInspectionOutcome> {
  const readDomain = async () => {
    // The package owner captures the operation's activation barrier before its
    // upstream reads. Do not let a direct timeline read populate shared evidence
    // before that barrier exists; a whole intervening transaction could be missed.
    const readiness = await traceInspection("package-readiness", () => dependencies.packageReadinessReader.checkReadiness(input));
    recordInspectionIssues(readiness.status === "ready" ? [] : readiness.issues.map(issue => packageIssueToRenderIssue(issue, readiness.status)),
      readiness.warnings.map(warning => ({ code: "rights-warning", severity: "warning", message: warning.message,
        ...(warning.memberPath ? { memberPath: warning.memberPath } : {}), ...(warning.assetId ? { assetId: warning.assetId } : {}) })));
    const [approval, execution, timeline] = await Promise.all([
      traceInspection("package-approval", async () => {
        const value = await dependencies.packageApprovalReader.readApproval({ ...input, stage: "render_package" });
        if (value.status !== "current") recordInspectionIssues([packageApprovalToIssue(value)]);
        return value;
      }),
      traceInspection("execution-input", async () => {
        const value = await dependencies.executionInputReader.resolveExecutionInput(input);
        if (value.status === "blocked") recordInspectionIssues(value.issues.map(issue => packageIssueToRenderIssue(issue, "blocked")));
        return value;
      }),
      traceInspection("timeline", async () => {
        const value = await dependencies.timelineReader.readTimeline(input);
        if (value.status !== "ready") recordInspectionIssues(value.issues.map(issue => productionTimelineIssueToRenderIssue(issue, value)));
        return value;
      })
    ]);
    return [readiness, approval, execution, timeline] as const;
  };
  const [[readiness, approval, execution, timeline], toolResults] = await Promise.all([readDomain(), readTools()]);
  if (readiness.status === "ready") inspectedPackage(readiness.manifest);
  const mixedAuthority = readiness.status === "ready" && approval.status === "current" && execution.status === "ready" && (
    readiness.identity.projectId !== execution.input.projectId ||
    readiness.identity.packageId !== execution.input.packageId ||
    readiness.identity.packageVersion !== execution.input.packageVersion ||
    readiness.identity.packageHash !== execution.input.packageHash ||
    approval.approval.artifactVersion !== execution.input.packageVersion ||
    approval.approval.artifactHash !== execution.input.packageHash ||
    approval.approval.approvalId !== execution.input.approvalId ||
    canonicalIdentity(readiness.members) !== canonicalIdentity(execution.input.members)
  );
  const blockingIssues: RenderIssue[] = [
    ...(mixedAuthority ? [{ code: "stale-render-package" as const, severity: "blocking" as const,
      message: "Package inspection returned mismatched package, member or approval identities. Refresh readiness before rendering." }] : []),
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
  const packageReady = !mixedAuthority && readiness.status === "ready" && approval.status === "current" && execution.status === "ready";
  const domainConflicted = mixedAuthority || (readiness.status === "ready" && (
    timeline.status !== "ready" || (approval.status === "current" && execution.status === "blocked") ||
    (timeline.status === "ready" && execution.status === "ready" && !timelineIdentityMatches(execution.input.timelineIdentity, timeline))
  ));
  return {
    status: blockingIssues.length === 0 && packageReady && timeline.status === "ready" ? "ready" : "blocked",
    ...(domainConflicted ? {} : { packageInspection: { packageReadiness: readiness, packageApproval: approval } }),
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

async function enqueueApprovedPackageRender(
  dependencies: PackageAwareRendererDependencies,
  input: RenderProjectInput,
  preflight: RenderPreflightResult & { readonly renderPackage: NonNullable<RenderPreflightResult["renderPackage"]> }
): Promise<StartRenderResult> {
  // Worker delivery and response publication are not enqueue authority.
  const current = await dependencies.executionInputReader.resolveExecutionInput(input);
  if (current.status === "blocked") return {
    status: "blocked", issues: current.issues.map(issue => packageIssueToRenderIssue(issue, "blocked")), warnings: preflight.warnings
  };
  if (!sameExecutionIdentity(preflight.renderPackage, current.input)) return {
    status: "blocked", issues: [{ code: "stale-render-package", severity: "blocking",
      message: "Approved package identity changed before enqueue. Refresh readiness and review current inputs before rendering." }], warnings: preflight.warnings
  };
  const attempt: RenderAttemptSummary = {
    attemptId: dependencies.createId(),
    status: "queued",
    queuedAt: dependencies.now(),
    renderPackage: packageEvidenceFrom(preflight.renderPackage),
    blockingIssues: [],
    warnings: preflight.warnings
  };
  const created = await dependencies.attemptRepository.createAttempt({ ...input, attempt });
  if (created.status === "active-attempt") {
    return { status: "active-attempt", attempt: created.attempt, warnings: created.attempt.warnings ?? [] };
  }
  if (created.status === "recovery") {
    return { status: "blocked", issues: [created.issue], warnings: preflight.warnings };
  }
  dependencies.attemptScheduler.schedule({ ...input, attemptId: attempt.attemptId }, async (scheduled) => {
    await runScheduledAttempt(dependencies, scheduled, preflight);
  });
  return { status: "started", attempt: created.attempt, warnings: preflight.warnings };
}

function packageEvidenceFrom(renderPackage: NonNullable<RenderPreflightResult["renderPackage"]>) {
  return {
    packageId: renderPackage.packageId,
    packageVersion: renderPackage.packageVersion,
    packageHash: renderPackage.packageHash,
    approvalId: renderPackage.approvalId,
    entrypoint: renderPackage.entrypoint,
    renderSettings: renderPackage.renderSettings,
    timelineIdentity: renderPackage.timelineIdentity,
    ...(renderPackage.storyboardIdentity === undefined ? {} : { storyboardIdentity: renderPackage.storyboardIdentity }),
    memberValidation: {
      status: "valid" as const,
      members: renderPackage.members.map((member) => ({
        path: member.path,
        byteSize: member.byteSize,
        contentHash: member.contentHash
      }))
    }
  };
}

async function runScheduledAttempt(
  dependencies: PackageAwareRendererDependencies,
  input: RenderScheduledAttempt,
  preflight: RenderPreflightResult & { readonly renderPackage: NonNullable<RenderPreflightResult["renderPackage"]> }
): Promise<void> {
  const claimed = await dependencies.attemptRepository.claimAttempt({
    ...input,
    expectedStatus: "queued",
    owner: dependencies.runtimeOwner
  });
  if (claimed.status !== "claimed") return;

  let attempt = claimed.attempt;
  try {
    attempt = await transitionDurableAttempt(dependencies, input, attempt, {
      status: "preparing",
      stage: "preparing",
      lastStage: "preparing",
      startedAt: dependencies.now()
    });
    await appendDurableLog(dependencies, input, "preparing", "info", "Claimed queued render attempt.");
    const workspace = await dependencies.attemptWorkspace.createAttemptWorkspace(input);
    await dependencies.workspace.updateStageStatus?.({
      projectId: input.projectId,
      stageId: renderStageId,
      status: "in-progress"
    });

    const revalidated = await dependencies.executionInputReader.resolveExecutionInput(input);
    if (revalidated.status === "blocked") {
      await failDurableAttempt(
        dependencies,
        input,
        attempt,
        revalidated.issues.map((issue) => packageIssueToRenderIssue(issue, "blocked"))
      );
      return;
    }
    if (!sameExecutionIdentity(preflight.renderPackage, revalidated.input)) {
      await failDurableAttempt(dependencies, input, attempt, [{
        code: "stale-render-package",
        severity: "blocking",
        message: "The approved render-package identity changed between enqueue and command invocation.",
        expectedIdentity: packageExecutionIdentity(preflight.renderPackage),
        actualIdentity: packageExecutionIdentity(revalidated.input)
      }]);
      return;
    }

    attempt = await transitionDurableAttempt(dependencies, input, attempt, {
      status: "rendering",
      stage: "rendering",
      lastStage: "rendering"
    });
    await appendDurableLog(dependencies, input, "rendering", "info", "Launching the approved render package.");
    const settings = revalidated.input.renderSettings;
    const prepared = await dependencies.packageExecution?.prepare({ package: revalidated.input, workspace });
    let execution;
    try {
      if (prepared !== undefined) {
        await appendDurableLog(dependencies, input, "preparing", "info", `Prepared immutable execution view for ${revalidated.input.packageHash}; source evidence: ${prepared.diagnosticsPath}`);
        // Copying is asynchronous. Approval/current-input authority must still
        // match the queued package after the snapshot is ready, before launch.
        const launchInput = await dependencies.executionInputReader.resolveExecutionInput(input);
        if (launchInput.status === "blocked") {
          await failDurableAttempt(dependencies, input, attempt, launchInput.issues.map(issue => packageIssueToRenderIssue(issue, "blocked")));
          return;
        }
        if (!sameExecutionIdentity(preflight.renderPackage, launchInput.input)) {
          await failDurableAttempt(dependencies, input, attempt, [{ code: "stale-render-package", severity: "blocking", message: "Approved package identity changed while preparing its execution view. Refresh and explicitly approve current inputs before rendering." }]);
          return;
        }
      }
      const command = dependencies.renderCommandBuilder === undefined
        ? {
            command: "hyperframes",
            args: [
              "render",
              prepared?.entrypoint ?? revalidated.input.entrypoint,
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
            cwd: prepared?.cwd ?? revalidated.input.packageRoot
          }
        : await dependencies.renderCommandBuilder.build({
            projectId: input.projectId,
            entrypoint: prepared?.entrypoint ?? revalidated.input.entrypoint,
            outputPath: workspace.temporaryVideoPath,
            cwd: prepared?.cwd ?? revalidated.input.packageRoot,
            width: settings.width,
            height: settings.height,
            fps: settings.fps,
            durationMs: settings.durationMs
          });
      // Command construction may await tool discovery after view validation.
      // Read current authority again immediately before the command boundary.
      const launch = await dependencies.executionInputReader.resolveExecutionInput(input);
      if (launch.status === "blocked") {
        await failDurableAttempt(dependencies, input, attempt, launch.issues.map(issue => packageIssueToRenderIssue(issue, "blocked")));
        return;
      }
      if (!sameExecutionIdentity(preflight.renderPackage, launch.input)) {
        await failDurableAttempt(dependencies, input, attempt, [{ code: "stale-render-package", severity: "blocking",
          message: "Approved package identity changed before command launch. Refresh readiness and review current inputs before rendering." }]);
        return;
      }
      execution = await dependencies.commandExecutor.run(command);
    } finally { await prepared?.cleanup(); }
    await appendCommandLogsDurably(dependencies, input, execution);
    if (execution.exitCode !== 0) {
      await failDurableAttempt(dependencies, input, attempt, [{
        code: "hyperframes-render-failed",
        severity: "blocking",
        message: execution.stderr || execution.stdout || `HyperFrames render exited with code ${execution.exitCode}.`
      }]);
      return;
    }

    attempt = await transitionDurableAttempt(dependencies, input, attempt, {
      status: "inspecting",
      stage: "inspecting",
      lastStage: "inspecting"
    });
    await appendDurableLog(dependencies, input, "inspecting", "info", "Inspecting temporary render output.");
    const inspection = await dependencies.outputInspector.inspect({
      projectId: input.projectId,
      attemptId: input.attemptId,
      temporaryVideoPath: workspace.temporaryVideoPath,
      expectedDurationSeconds: revalidated.input.timelineIdentity.durationMs / 1_000,
      fps: settings.fps,
      // Keep the baseline tolerance for video rounding and shortfalls. The
      // inspector can separately account for measured audio packet padding.
      toleranceSeconds: Math.max(preflight.timeline?.toleranceSeconds ?? 0, 1 / settings.fps)
    });
    if (inspection.status === "failed" || inspection.sizeBytes <= 0) {
      await failDurableAttempt(
        dependencies,
        input,
        attempt,
        inspection.status === "failed"
          ? inspection.issues
          : [{ code: "output-integrity-failed", severity: "blocking", message: "Temporary output was empty after render." }]
      );
      return;
    }
    await appendDurableLog(
      dependencies,
      input,
      "inspecting",
      "info",
      `Temporary output passed integrity checks (${inspection.sizeBytes} bytes${
        inspection.durationSeconds === undefined ? "" : `, ${inspection.durationSeconds}s`
      }).`
    );

    attempt = await transitionDurableAttempt(dependencies, input, attempt, {
      status: "promoting",
      stage: "promoting",
      lastStage: "promoting",
      ...(inspection.inspection === undefined ? {} : { inspection: inspection.inspection })
    });
    await appendDurableLog(dependencies, input, "promoting", "info", "Promoting checked render output.");
    const completedAt = dependencies.now();
    const sourceStoryboard = revalidated.input.storyboardIdentity ??
      await readCurrentStoryboardIdentity(dependencies, input);
    const output = await dependencies.outputPromoter.promote({
      projectId: input.projectId,
      attemptId: input.attemptId,
      workspace,
      completedAt,
      subtitleArtifactRefs: preflight.subtitleArtifactRefs,
      sourceStoryboardVersion: sourceStoryboard.artifactVersion,
      sourceStoryboardHash: sourceStoryboard.artifactHash
    });
    await registerSuccessfulOutputArtifacts(dependencies, input.projectId, output);
    await dependencies.workspace.updateStageStatus?.({
      projectId: input.projectId,
      stageId: renderStageId,
      status: "completed"
    });
    await transitionDurableAttempt(dependencies, input, attempt, {
      status: "succeeded",
      completedAt,
      blockingIssues: [],
      successfulOutputs: [output]
    });
  } catch (error) {
    await failDurableAttempt(dependencies, input, attempt, [{
      code: "hyperframes-render-failed",
      severity: "blocking",
      message: errorMessage(error)
    }]);
  }
}

async function transitionDurableAttempt(
  dependencies: StoryboardRendererServiceDependencies,
  input: RenderScheduledAttempt,
  current: RenderAttemptSummary,
  changes: Partial<RenderAttemptSummary>
): Promise<RenderAttemptSummary> {
  const next = { ...current, ...changes };
  const transitioned = await dependencies.attemptRepository.transitionAttempt({
    ...input,
    expectedStatuses: [current.status],
    attempt: next
  });
  if (transitioned.status !== "available" || transitioned.attempt.status !== next.status) {
    throw new Error(`Render attempt ${input.attemptId} could not transition from ${current.status} to ${next.status}.`);
  }
  return transitioned.attempt;
}

async function failDurableAttempt(
  dependencies: StoryboardRendererServiceDependencies,
  input: RenderScheduledAttempt,
  attempt: RenderAttemptSummary,
  issues: readonly RenderIssue[]
): Promise<void> {
  const issue = issues[0] ?? {
    code: "hyperframes-render-failed" as const,
    severity: "blocking" as const,
    message: "Render attempt failed."
  };
  await appendDurableLog(dependencies, input, attempt.stage ?? "preparing", "error", issue.message);
  await transitionDurableAttempt(dependencies, input, attempt, {
    status: "failed",
    lastStage: attempt.stage,
    completedAt: dependencies.now(),
    blockingIssues: issues,
    recovery: exactPackageRecovery(attempt)
  });
}

async function interruptAttempt(
  dependencies: StoryboardRendererServiceDependencies,
  input: RenderProjectInput,
  attempt: RenderAttemptSummary
): Promise<void> {
  const scheduled = { ...input, attemptId: attempt.attemptId };
  const issue: RenderIssue = {
    code: "render-attempt-interrupted",
    severity: "blocking",
    message: `Render attempt ${attempt.attemptId} was interrupted at ${attempt.stage ?? attempt.status}.`
  };
  await appendDurableLog(dependencies, scheduled, attempt.stage ?? "preparing", "error", issue.message);
  await transitionDurableAttempt(dependencies, scheduled, attempt, {
    status: "failed",
    lastStage: attempt.stage,
    completedAt: dependencies.now(),
    blockingIssues: [issue],
    recovery: exactPackageRecovery(attempt)
  });
}

function exactPackageRecovery(attempt: RenderAttemptSummary) {
  return {
    action: "retry-exact-package" as const,
    message: "Review the preserved attempt logs, then retry the exact package if it remains current and approved.",
    ...(attempt.renderPackage === undefined ? {} : {
      packageId: attempt.renderPackage.packageId,
      packageVersion: attempt.renderPackage.packageVersion,
      packageHash: attempt.renderPackage.packageHash
    })
  };
}

async function appendDurableLog(
  dependencies: StoryboardRendererServiceDependencies,
  input: RenderScheduledAttempt,
  stage: RenderLogEntry["stage"],
  level: RenderLogEntry["level"],
  message: string
): Promise<void> {
  await dependencies.attemptRepository.appendLog({
    ...input,
    entry: { timestamp: dependencies.now(), stage, level, message }
  });
}

async function appendCommandLogsDurably(
  dependencies: StoryboardRendererServiceDependencies,
  input: RenderScheduledAttempt,
  execution: RenderCommandExecutionResult
): Promise<void> {
  if (execution.output !== undefined) {
    for (const output of execution.output) {
      await dependencies.attemptRepository.appendLog({
        ...input,
        entry: {
          timestamp: output.timestamp,
          stage: "rendering",
          level: output.stream === "stderr" ? (execution.exitCode === 0 ? "warning" : "error") : "info",
          message: output.message
        }
      });
    }
    return;
  }
  if (execution.stdout.length > 0) await appendDurableLog(dependencies, input, "rendering", "info", execution.stdout);
  if (execution.stderr.length > 0) {
    await appendDurableLog(
      dependencies,
      input,
      "rendering",
      execution.exitCode === 0 ? "warning" : "error",
      execution.stderr
    );
  }
}

async function discoverDurableOutputs(
  dependencies: StoryboardRendererServiceDependencies,
  input: RenderProjectInput
): Promise<RenderOutputDiscoveryResult> {
  if (dependencies.outputDiscovery !== undefined) return dependencies.outputDiscovery.discoverOutputs(input);
  const attempts = await dependencies.attemptRepository.listAttempts(input);
  const latestAttempt = attempts[0];
  const seen = new Set<string>();
  const outputs = attempts.flatMap((attempt) => attempt.successfulOutputs ?? []).filter((output) => {
    if (seen.has(output.artifactRef)) return false;
    seen.add(output.artifactRef);
    return true;
  });
  if (outputs.length > 0) return {
    status: "available",
    outputs,
    ...(latestAttempt?.status === "succeeded" ? {} : { latestAttempt })
  };
  return {
    status: "no-outputs-yet",
    outputs: [],
    ...(latestAttempt === undefined ? {} : { latestAttempt })
  };
}

function isActiveAttempt(attempt: RenderAttemptSummary): boolean {
  return (renderActiveAttemptStatuses as readonly string[]).includes(attempt.status);
}

function sameExecutionIdentity(
  expected: NonNullable<RenderPreflightResult["renderPackage"]>,
  actual: Extract<ResolveRenderPackageExecutionInputResult, { readonly status: "ready" }>["input"]
): boolean {
  return expected.packageId === actual.packageId &&
    expected.packageVersion === actual.packageVersion &&
    expected.packageHash === actual.packageHash &&
    expected.approvalId === actual.approvalId &&
    expected.packageRoot === actual.packageRoot &&
    expected.entrypoint === actual.entrypoint &&
    JSON.stringify(expected.renderSettings) === JSON.stringify(actual.renderSettings) &&
    JSON.stringify(memberIdentities(expected.members)) === JSON.stringify(memberIdentities(actual.members));
}

function memberIdentities(
  members: readonly { readonly path: string; readonly byteSize: number; readonly contentHash: string }[]
) {
  return members.map((member) => ({
    path: member.path,
    byteSize: member.byteSize,
    contentHash: member.contentHash
  })).sort((left, right) => left.path.localeCompare(right.path));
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

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Render attempt failed.";
}

async function registerSuccessfulOutputArtifacts(
  dependencies: StoryboardRendererServiceDependencies,
  projectId: string,
  output: RenderOutputSummary
): Promise<void> {
  for (const subtitleRef of output.subtitleArtifactRefs) {
    const subtitleRegistration = subtitleArtifactRegistration(subtitleRef);
    if (subtitleRegistration === undefined) {
      continue;
    }
    await registerOutputArtifact(dependencies, {
      projectId,
      stageId: renderOutputStageId,
      artifactId: subtitleRegistration.artifactId,
      path: subtitleRef,
      type: subtitleRegistration.type
    });
  }

  // The stable video registration is the active pointer and is published last.
  await registerOutputArtifact(dependencies, {
    projectId,
    stageId: renderOutputStageId,
    artifactId: renderVideoArtifactId,
    path: output.artifactRef,
    type: "render-video"
  });
}

async function registerOutputArtifact(
  dependencies: StoryboardRendererServiceDependencies,
  input: Parameters<NonNullable<WorkspaceService["registerArtifact"]>>[0]
): Promise<void> {
  if (dependencies.workspace.registerArtifact === undefined) return;
  const registered = await dependencies.workspace.registerArtifact(input);
  if (registered.status !== "registered") {
    throw new Error(`Workspace rejected render output registration for ${input.artifactId}.`);
  }
}

async function readCurrentStoryboardIdentity(
  dependencies: StoryboardRendererServiceDependencies,
  input: RenderProjectInput
): Promise<{ readonly artifactVersion: number; readonly artifactHash: string }> {
  const storyboard = await dependencies.storyboardReader.readStoryboard(input);
  if (storyboard.status !== "read") throw new Error("Storyboard identity is unavailable for output promotion.");
  return storyboard.storyboard.metadata;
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

  const visibleSpans = timeline.timeline.pacing?.sceneVisibility.map(visible => ({
    ...visible, cueIds: spokenSpans.filter(span => span.sceneId === visible.sceneId).flatMap(span => span.cueIds)
  })) ?? spokenSpans;
  for (const span of visibleSpans) {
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
    if (!timeline.timeline.pacing) items.push({
      kind: "subtitle",
      sceneId: scene.sceneId,
      startSeconds: span.startSeconds,
      endSeconds: span.endSeconds,
      cueIds: span.cueIds,
      text: scene.narration
    });
  }

  for (const cue of timeline.timeline.pacing?.captionMappings ?? []) {
    items.push({ kind: "subtitle", sceneId: cue.sceneId, startSeconds: cue.startSeconds, endSeconds: cue.endSeconds,
      cueIds: [cue.cueId], text: scenesById.get(cue.sceneId)?.narration ?? "" });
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
