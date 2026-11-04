import type { InspectionDiagnostics } from "../diagnostics/read-inspection.js";
import type { RenderInspectionExecutor, RenderInspectionPolicy } from "./render-inspection.js";
import { createProductionInspectionExecutor, type ProductionInspectionConfiguration } from "./production-inspection-executor.js";
import { shareInspectionRead } from "../diagnostics/read-inspection-operation.js";
/**
 * Production composition root for the local package-bound render runtime.
 * It owns adapter construction and launch-time tool resolution, while package
 * authoring and backend route registration remain outside this module.
 */
import { execFile } from "node:child_process";
import { runToolDiscovery } from "./node-tool-discovery.js";
import { access, statfs } from "node:fs/promises";
import { join } from "node:path";
import type { ApprovalWorkflowService } from "../approvals/approval-workflow-service.js";
import type { ResearchScriptStoryboardArtifactService } from "../artifacts/research-script-storyboard-artifact-service.js";
import type { AssetRightsRegistryService } from "../assets/asset-rights-registry-service.js";
import type { RenderPackageReferenceInspector, RenderPackageService } from "../render-package/index.js";
import { createProductionRenderPackageAdapters } from "../render-package/production-render-package-adapters.js";
import type { ProductionTimelineService } from "../timeline/production-timeline-service.js";
import type { VisualMaterializationService } from "../visual-materialization/visual-materialization-service.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import { createDurableRenderOutputDiscovery, type DurableRenderOutputDiscovery } from "./durable-render-output-discovery.js";
import { createFfprobeRenderOutputInspector } from "./ffprobe-render-output-inspector.js";
import {
  createNodeRenderExecutionAdapters,
  type NodeRenderExecutionAdapters
} from "./node-render-execution-adapters.js";
import { createProductionRenderOutputPromoter } from "./production-render-output-promoter.js";
import { createRenderPackageExecutionPreparer, type RenderPackageExecutionPreparer } from "./render-package-execution-preparer.js";
import {
  createHyperframesRenderCommand,
  createProductionRenderToolAdapters,
  type ProductionRenderToolAdapters
} from "./production-render-tool-adapters.js";
import { createProductionRendererPackageAdapters } from "./production-renderer-package-adapters.js";
import type { ProductionRendererPackageAdapters } from "./production-renderer-package-adapters.js";
import { createProjectLocalRenderAttemptRepository } from "./project-local-render-attempt-repository.js";
import type { RenderAttemptRepository, RenderAttemptScheduler } from "./render-attempt-repository.js";
import {
  createStoryboardRendererService,
  type RenderCompositionWorkspaceWriter,
  type RenderAssetUsageReader,
  type RenderAssetWarningReader,
  type RenderOutputInspector,
  type RenderOutputPromoter,
  type RenderProductionTimelineReader,
  type RenderStoryboardApprovalReader,
  type RenderStoryboardReader,
  type RenderVisualMaterializationReader,
  type StoryboardRendererService
} from "./storyboard-renderer-service.js";

const defaultMinimumDiskBytes = 1_073_741_824;

export interface ProductionRenderRuntimeOverrides {
  /** null keeps an explicitly injected domain graph in process. */
  readonly inspectionExecutor?: RenderInspectionExecutor | null;
  readonly inspectionPolicy?: RenderInspectionPolicy;
  readonly inspectionDiagnostics?: InspectionDiagnostics;
  readonly packages?: RenderPackageService;
  readonly packageAdapters?: ProductionRendererPackageAdapters;
  readonly attemptRepository?: RenderAttemptRepository;
  readonly attemptScheduler?: RenderAttemptScheduler;
  readonly toolAdapters?: ProductionRenderToolAdapters;
  readonly executionAdapters?: NodeRenderExecutionAdapters;
  readonly outputInspector?: RenderOutputInspector;
  readonly outputPromoter?: RenderOutputPromoter;
  readonly outputDiscovery?: DurableRenderOutputDiscovery;
  readonly compositionWorkspace?: RenderCompositionWorkspaceWriter;
  readonly packageExecution?: RenderPackageExecutionPreparer;
  readonly storyboardReader?: RenderStoryboardReader;
  readonly timelineReader?: RenderProductionTimelineReader;
  readonly approvalReader?: RenderStoryboardApprovalReader;
  readonly materializationReader?: RenderVisualMaterializationReader;
  readonly assetUsageReader?: RenderAssetUsageReader;
  readonly assetWarningReader?: RenderAssetWarningReader;
}

export interface ProductionRenderRuntimeDependencies {
  /** Trusted default-startup configuration; absent for independently injected graphs. */
  readonly inspectionConfiguration?: ProductionInspectionConfiguration;
  readonly repositoryRoot: string;
  readonly now: () => string;
  readonly createId: () => string;
  readonly workspace: Pick<WorkspaceService, "capability" | "loadProject" | "registerArtifact" | "unregisterArtifacts"> & Partial<WorkspaceService>;
  readonly artifacts: Pick<ResearchScriptStoryboardArtifactService, "loadActiveArtifactSet" | "readApprovalMetadata">;
  readonly approvals: Pick<ApprovalWorkflowService, "readApproval">;
  readonly timeline: Pick<ProductionTimelineService, "readiness">;
  readonly materialization: Pick<VisualMaterializationService, "readState">;
  readonly assets: Pick<AssetRightsRegistryService, "ensureAssetRegistry" | "checkUsage" | "readWarnings">;
  readonly referenceInspector: RenderPackageReferenceInspector;
  readonly environment?: Readonly<Record<string, string | undefined>>;
  readonly minimumDiskBytes?: number;
  readonly overrides?: ProductionRenderRuntimeOverrides;
}

export interface ProductionRenderRuntime {
  readonly renderer: StoryboardRendererService;
  readonly packages: RenderPackageService;
  shutdown(): Promise<void>;
}

/** Composes the complete local package, persistence, tool, process, and renderer runtime. */
export function createProductionRenderRuntime(
  dependencies: ProductionRenderRuntimeDependencies
): ProductionRenderRuntime {
  const resolveProjectPath = async (projectId: string) => {
    const loaded = await dependencies.workspace.loadProject({ projectId });
    return loaded.status === "loaded" ? loaded.snapshot.projectPath : undefined;
  };
  const packages = dependencies.overrides?.packages ?? createProductionRenderPackageAdapters({
    now: dependencies.now,
    createId: dependencies.createId,
    workspace: dependencies.workspace,
    approvals: dependencies.approvals,
    timeline: dependencies.timeline,
    materialization: dependencies.materialization,
    assets: dependencies.assets,
    referenceInspector: dependencies.referenceInspector
  }).service;
  const packageAdapters = dependencies.overrides?.packageAdapters ?? createProductionRendererPackageAdapters({
    packages,
    workspace: dependencies.workspace,
    approvals: dependencies.approvals
  });
  const attemptRepository = dependencies.overrides?.attemptRepository ?? createProjectLocalRenderAttemptRepository({
    projectLocator: { resolveProjectPath: (input) => resolveProjectPath(input.projectId) }
  });
  const attemptScheduler = dependencies.overrides?.attemptScheduler ?? productionScheduler();
  const tools = dependencies.overrides?.toolAdapters ?? createDefaultTools(dependencies, resolveProjectPath);
  const execution = dependencies.overrides?.executionAdapters ?? createNodeRenderExecutionAdapters({
    ownerId: `local-render-runtime-${process.pid}-${dependencies.now()}`,
    processId: process.pid,
    now: dependencies.now,
    resolveProjectPath
  });
  const outputInspector = dependencies.overrides?.outputInspector ?? createFfprobeRenderOutputInspector({
    executable: "ffprobe",
    resolveProjectPath,
    run: (input) => runFile(input.command, input.args)
  });
  const outputPromoter = dependencies.overrides?.outputPromoter ?? createProductionRenderOutputPromoter({
    resolveProjectPath,
    createId: dependencies.createId
  });
  const outputDiscovery = dependencies.overrides?.outputDiscovery ?? createDurableRenderOutputDiscovery({
    workspace: dependencies.workspace,
    attemptRepository
  });
  const compositionWorkspace = dependencies.overrides?.compositionWorkspace ?? {
    async writeCompositionWorkspace() {
      throw new Error("Production rendering executes an immutable package and cannot author a composition workspace.");
    }
  };

  const renderer = createStoryboardRendererService({
    inspectionExecutor: dependencies.overrides?.inspectionExecutor === null ? undefined
      : dependencies.overrides?.inspectionExecutor ?? (dependencies.inspectionConfiguration
        ? createProductionInspectionExecutor(dependencies.inspectionConfiguration) : undefined),
    inspectionPolicy: dependencies.overrides?.inspectionPolicy,
    ...(dependencies.overrides?.inspectionDiagnostics ? { inspectionDiagnostics: dependencies.overrides.inspectionDiagnostics } : {}),
    createId: dependencies.createId,
    now: dependencies.now,
    attemptRepository,
    attemptScheduler,
    runtimeOwner: execution.runtimeOwner,
    outputDiscovery,
    workspace: dependencies.workspace,
    storyboardReader: dependencies.overrides?.storyboardReader ?? {
      async readStoryboard(input) {
        const [loaded, metadata] = await Promise.all([
          dependencies.artifacts.loadActiveArtifactSet(input),
          dependencies.artifacts.readApprovalMetadata({ ...input, stage: "storyboard" })
        ]);
        if (loaded.status !== "loaded" || metadata.status !== "available") {
          return {
            status: "unavailable",
            reason: loaded.status === "not-found" ? "not-found" : metadata.status === "unavailable" ? metadata.reason : "invalid"
          };
        }
        return {
          status: "read",
          storyboard: { scenes: loaded.artifactSet.storyboard.scenes, metadata: metadata.metadata }
        };
      }
    },
    timelineReader: dependencies.overrides?.timelineReader ?? {
      readTimeline: (input) => shareInspectionRead(input.projectId, dependencies.timeline, () => dependencies.timeline.readiness(input))
    },
    ...packageAdapters,
    approvalReader: dependencies.overrides?.approvalReader ?? {
      async readStoryboardApproval(input) {
        const result = await dependencies.approvals.readApproval({ ...input, stage: "storyboard" });
        if (result.status === "current") return result;
        if (result.status === "stale") return { status: "stale", stage: "storyboard", approval: result.approval };
        if (result.status === "invalidated" || result.status === "superseded") {
          return { status: result.status, stage: "storyboard" };
        }
        return { status: "missing", stage: "storyboard" };
      }
    },
    materializationReader: dependencies.overrides?.materializationReader ?? { readReadiness: (input) => dependencies.materialization.readState(input) },
    assetUsageReader: dependencies.overrides?.assetUsageReader ?? {
      async checkUsage(input) {
        const result = await dependencies.assets.checkUsage(input);
        return result.status === "checked"
          ? result
          : { status: "unavailable", reason: result.status === "not-found" ? "not-found" : "invalid" };
      }
    },
    assetWarningReader: dependencies.overrides?.assetWarningReader ?? {
      async readWarnings(input) {
        const result = await dependencies.assets.readWarnings(input);
        return result.status === "read"
          ? result
          : { status: "unavailable", reason: result.status === "not-found" ? "not-found" : "invalid" };
      }
    },
    ...tools,
    attemptWorkspace: execution.attemptWorkspace,
    compositionWorkspace,
    commandExecutor: execution.commandExecutor,
    renderCommandBuilder: {
      async build(input) {
        const resolved = await tools.hyperframes.check({ projectId: input.projectId });
        if (resolved.status !== "available" || resolved.availability.resolvedPath === undefined) {
          throw new Error(resolved.status === "unavailable"
            ? resolved.issue.message
            : "Repository HyperFrames path is unavailable at command launch.");
        }
        return createHyperframesRenderCommand({
          executable: resolved.availability.resolvedPath,
          entrypoint: input.entrypoint,
          outputPath: input.outputPath,
          cwd: input.cwd,
          width: input.width,
          height: input.height,
          fps: input.fps,
          durationMs: input.durationMs
        });
      }
    },
    packageExecution: dependencies.overrides?.packageExecution ?? createRenderPackageExecutionPreparer(),
    outputInspector,
    outputPromoter
  });

  return { renderer, packages, async shutdown() {
    await Promise.all([renderer.shutdownInspections(), execution.shutdown()]);
  } };
}

function productionScheduler(): RenderAttemptScheduler {
  return {
    schedule(input, run) {
      queueMicrotask(() => { void run(input).catch(() => undefined); });
    }
  };
}

function createDefaultTools(
  dependencies: ProductionRenderRuntimeDependencies,
  resolveProjectPath: (projectId: string) => Promise<string | undefined>
): ProductionRenderToolAdapters {
  const environment = dependencies.environment ?? process.env;
  return createProductionRenderToolAdapters({
    repositoryRoot: dependencies.repositoryRoot,
    resolveProjectPath,
    managedBrowserCommand: {
      command: join(dependencies.repositoryRoot, "node_modules/hyperframes/dist/cli.js"),
      args: ["browser", "path"]
    },
    browserCandidates: () => [
      environment.CHROME_PATH,
      environment.CHROME_BIN,
      "/usr/bin/google-chrome",
      "/usr/bin/chromium",
      "/usr/bin/chromium-browser",
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    ].filter((candidate): candidate is string => candidate !== undefined && candidate.length > 0),
    pathExists: async (path) => {
      try { await access(path); return true; } catch { return false; }
    },
    run: runToolDiscovery,
    availableDiskBytes: async (path) => {
      const details = await statfs(path);
      return details.bavail * details.bsize;
    },
    minimumDiskBytes: dependencies.minimumDiskBytes ?? defaultMinimumDiskBytes
  });
}

function runFile(command: string, args: readonly string[]): Promise<{ exitCode: number; stdout: string; stderr: string }> {
  return new Promise((resolveResult) => {
    execFile(command, [...args], { encoding: "utf8" }, (error, stdout, stderr) => {
      resolveResult({ exitCode: error === null ? 0 : typeof error.code === "number" ? error.code : 1, stdout, stderr });
    });
  });
}
