import { readSourceAudioIdentity } from "../filesystem/source-audio-read.js";
import { createProductionWorkflowAuxiliary } from "../production-workflow/node-workflow-resource.js";
import { createNumericSpeechRuntime } from "../narration/numeric-speech-runtime.js";
/**
 * Local-only startup entry point for the shell backend.
 * It wires default local services for manual development, but it does not own
 * route definitions or domain persistence behavior.
 */
import { createApprovalWorkflowReader, createApprovalWorkflowService } from "../approvals/approval-workflow-service.js";
import { createAgentSkillHandoffService } from "../agent-handoff/agent-skill-handoff-service.js";
import type { ApprovalRecord } from "../approvals/index.js";
import { createHash } from "node:crypto";
import { access, mkdir, readFile, rename, realpath, stat, writeFile } from "node:fs/promises";
import {
  createResearchScriptStoryboardArtifactService,
  hashApprovalStageArtifact
} from "../artifacts/research-script-storyboard-artifact-service.js";
import { validateArtifactSet } from "../artifacts/artifact-set.js";
import { createGeneratedResultService } from "../artifacts/generated-result-service.js";
import { createGeneratedImageConfirmationService } from "../artifacts/generated-image-confirmation-service.js";
import { createGeneratedImageAttachmentService } from "../visual-materialization/generated-image-attachment-service.js";
import type { ScriptSectionKind } from "../artifacts/index.js";
import {
  createNarrationSubtitleService,
  type NarrationApprovalReader,
  type NarrationProviderSelection,
  type NarrationScriptReader
} from "../narration/narration-subtitle-service.js";
import type { NarrationProviderFactory } from "../narration/narration-subtitle-service.js";
import { createKokoroTtsProviderAdapter } from "../narration/kokoro-tts-provider.js";
import {
  createFfprobeMediaInspector,
  createFfprobeMediaProbe,
  createKokoroMediaPromotionBoundary
} from "../narration/media-inspector.js";
import { createNodeNarrationProcessExecutor } from "../narration/narration-process.js";
import { createProductionSpeechTimingService } from "../narration/production-speech-timing-service.js";
import { readCaptionWordingAcceptances } from "../narration/caption-wording-acceptance.js";
import { createSpeechAlignmentProcessAdapter, type SpeechTimingAdapter } from "../narration/speech-alignment-adapter.js";
import { hashSpeechTiming, serializeSpeechTiming } from "../narration/speech-timing.js";
import type { FormattedCaptionCue, NarrationStateFile, SpeechTimingFile } from "../narration/index.js";
import { hashNarrationState, validateNarrationState } from "../narration/narration-state.js";
import { readCommittedNarrationDocument } from "../narration/narration-activation.js";
import {
  narrationActivePath,
  narrationRichCaptionPath,
  narrationSpeechTimingPath,
  narrationSrtExportPath,
  narrationVttExportPath
} from "../narration/narration-subtitle-service.js";
import {
  createOfflineNarrationRuntimeVerifier,
  createProductionNarrationProviderFactory
} from "../narration/production-provider-factory.js";
import { createProviderConfigurationService } from "../providers/provider-configuration-service.js";
import { createSourceDiscoveryCaptureService } from "../sources/source-discovery-capture-service.js";
import {
  createBraveSearchDiscoveryProvider,
  createReadableSourceExtractor,
  createRuntimeSourceFetcher
} from "../sources/runtime-adapters.js";
import { hashSourceCollectionContent } from "../sources/source-collection.js";
import { createWorkspaceService } from "../workspace/workspace-service.js";
import { createProductionVisualRuntime, inspectProductionVisualFile } from "../visual-materialization/production-visual-runtime.js";
import { createStaticSceneImageDecoder, type StaticSceneImageDecoderOptions } from "../visual-materialization/static-scene-image-decoder.js";
import { createProductionRenderRuntime, type ProductionRenderRuntimeOverrides } from "../render/production-render-runtime.js";
import type { StoryboardRendererService } from "../render/storyboard-renderer-service.js";
import type { RenderPackageService } from "../render-package/index.js";
import { inspectRenderPackageReferences } from "../render-package/production-reference-inspector.js";
import { createProductionQualityRuntime } from "../quality/production-quality-runtime.js";
import { createProductionWorkflowService, type ProductionWorkflowService } from "../production-workflow/production-workflow-service.js";
import { createProductionPackagePreparationInspector } from "../production-workflow/production-package-preparation-inspector.js";
import { createProductionPackageRequestBuilder } from "../production-workflow/production-package-request-builder.js";
import { productionScenePacingPolicy, type ScenePacingPolicy } from "../timeline/scene-pacing-policy.js";
import { defaultSceneSpeechEdgeModelDirectory, type SceneSpeechEdgeProcessOptions } from "../timeline/scene-speech-edge-provider.js";
import { createProductionTimelineRuntime } from "../timeline/production-timeline-runtime.js";
import { createLocalShellServer } from "./server.js";
import { createOutputDeliveryService, type OutputDeliveryService } from "./output-delivery-service.js";
import { homedir, tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";

/** Default local backend host for browser-only development. */
const defaultHost = "127.0.0.1";

/** Default local backend port used by package scripts. */
const defaultPort = 5174;

/** Options used to build local shell dependencies for startup or tests. */
export interface LocalShellServerDependencyOptions {
  /** Effective production policy; restart with a changed value to expose staleness. */
  readonly pacingPolicy?: ScenePacingPolicy;
  readonly speechEdgeOptions?: SceneSpeechEdgeProcessOptions;
  /** Validated image limits and optional native decoder boundary. */
  readonly sceneImageOptions?: StaticSceneImageDecoderOptions;
  /** Workspace root used by the local project workspace service. */
  readonly workspaceRoot?: string;
  /** Stable ID generator used by local services. */
  readonly createId?: () => string;
  /** Timestamp provider used by local services. */
  readonly now?: () => string;
  /** Environment values used for runtime adapter credentials. */
  readonly environment?: Readonly<Record<string, string | undefined>>;
  /** Fetch implementation used by runtime source adapters. */
  readonly fetch?: typeof globalThis.fetch;
  /** Narration provider factory override used by tests or alternate local runtimes. */
  readonly narrationProviderFactory?: NarrationProviderFactory;
  /** Speech timing adapter override used by fake-driven startup integration tests. */
  readonly speechTimingAdapter?: SpeechTimingAdapter;
  /** Renderer override; `null` intentionally preserves typed unavailable shell behavior. */
  readonly renderer?: Partial<StoryboardRendererService> | null;
  /** Aggregate workflow override; `null` intentionally preserves focused-shell absence. */
  readonly productionWorkflow?: Partial<ProductionWorkflowService> | null;
  /** Output delivery override; `null` intentionally preserves focused-shell absence. */
  readonly outputDelivery?: Partial<OutputDeliveryService> | null;
  /** Deterministic render adapter overrides used by startup integration tests. */
  readonly renderRuntimeOverrides?: ProductionRenderRuntimeOverrides;
  /** Repository root that owns the pinned HyperFrames installation. */
  readonly repositoryRoot?: string;
  /** Minimum free project storage required by renderer preflight. */
  readonly minimumRenderDiskBytes?: number;
}

/**
 * Builds the production local shell dependency graph without opening a server.
 *
 * @param options - Optional overrides for deterministic tests and alternate workspaces.
 * @returns Local shell dependencies wired to real local runtime services.
 */
export function createLocalShellServerDependencies(
  options: LocalShellServerDependencyOptions = {}
) {
  const workspaceRoot = options.workspaceRoot ?? process.env.VIDEO_CREATOR_WORKSPACE_ROOT ?? process.cwd();
  const createId = options.createId ?? (() => `local-shell-${randomUUID()}`);
  const now = options.now ?? (() => new Date().toISOString());
  const environment = options.environment ?? process.env;
  const effectivePacingPolicy = productionScenePacingPolicy(options.pacingPolicy);
  const fetch = options.fetch ?? globalThis.fetch.bind(globalThis);
  // Registrations retain producer stage IDs. Domain freshness reads and the shell
  // projection own progression; no parallel workspace downstream graph is required.
  const workspace = createWorkspaceService({ workspaceRoot });
  const cacheRoot = join(environment.XDG_CACHE_HOME ?? join(homedir(), ".cache"), "video-creator", "narration");
  const narrationPython = environment.NARRATION_PYTHON ?? join(process.cwd(), "runtime/narration/.venv/bin/python");
  const kokoroModelPath = join(cacheRoot, "kokoro-v1.0/kokoro-v1.0.int8.onnx");
  const kokoroVoicesPath = join(cacheRoot, "kokoro-v1.0/voices-v1.0.bin");
  const kokoroVoice = "af_heart";
  const alignmentModelRevision = "0d3d19a32d3338f10357c0889762bd8d64bbdeba";
  const alignmentModelPath = join(
    cacheRoot,
    "alignment/faster-whisper-tiny.en-0d3d19a"
  );
  const providerConfiguration = createProviderConfigurationService({
    environment: {
      ...environment,
      NARRATION_PYTHON: narrationPython,
      KOKORO_MODEL_PATH: kokoroModelPath,
      KOKORO_VOICES_PATH: kokoroVoicesPath,
      KOKORO_VOICE: kokoroVoice
    }
  });
  const sources = createSourceDiscoveryCaptureService({
    createId,
    now,
    workspace,
    providerConfiguration,
    discovery: createBraveSearchDiscoveryProvider({
      apiKey: environment.BRAVE_SEARCH_API_KEY ?? "",
      fetch
    }),
    fetcher: createRuntimeSourceFetcher({
      fetch,
      now
    }),
    extractor: createReadableSourceExtractor()
  });
  const artifacts = createResearchScriptStoryboardArtifactService({
    createId,
    now,
    workspace,
    sourceCollectionReader: {
      async read(input) {
        const sourceCollection = await sources.ensureSourceCollection(input);
        if (sourceCollection.status === "not-found") {
          return {
            status: "not-found",
            projectId: input.projectId
          };
        }
        if (sourceCollection.status === "invalid") {
          return {
            status: "invalid",
            issues: sourceCollection.issues
          };
        }
        if (sourceCollection.status !== "ready") {
          return {
            status: "invalid",
            issues: [`source collection could not be read: ${sourceCollection.status}`]
          };
        }

        const collectionHash = hashSourceCollectionContent(sourceCollection.collection);
        const sourceRecords = Object.values(sourceCollection.collection.sources);
        return {
          status: "read",
          sourceIds: sourceRecords.map((source) => source.sourceId),
          sourceRecords,
          sourceCollectionHash: collectionHash,
          ...(sourceCollection.collection.approval?.status === "approved"
            ? { approvedSourceCollectionHash: sourceCollection.collection.approval.collectionHash }
            : {})
        };
      }
    },
    handoffResultReader: {
      async readArtifactSet() {
        return {
          status: "not-found",
          taskId: "local-shell"
        };
      }
    }
  });
  let renderPackages: RenderPackageService | undefined;
  const approvals = createApprovalWorkflowService({
    createId,
    now,
    workspace,
    artifactMetadataReader: artifacts,
    artifactReadinessReader: artifacts,
    renderPackageMetadataReader: {
      async readApprovalMetadata(input) {
        return renderPackages === undefined
          ? { status: "blocked", issues: [{ code: "package-not-ready", message: "Render-package runtime is not initialized.", recovery: "import-render-package" }] }
          : renderPackages.readApprovalMetadata(input);
      }
    }
  });
  const scriptReader: NarrationScriptReader = {
    async readApprovedScript(input) {
      const [artifactSet, metadata] = await Promise.all([
        artifacts.loadActiveArtifactSet(input),
        artifacts.readApprovalMetadata({ ...input, stage: "script" })
      ]);
      if (artifactSet.status !== "loaded" || metadata.status !== "available") {
        return {
          status: "unavailable",
          reason: artifactSet.status === "invalid" || metadata.status === "unavailable" ? "invalid" : "not-found"
        };
      }

      return {
        status: "read",
        script: artifactSet.artifactSet.script,
        metadata: metadata.metadata
      };
    }
  };
  const approvalReader: NarrationApprovalReader = {
    async readScriptApproval(input) {
      const approval = await approvals.readApproval({ ...input, stage: "script" });
      if (approval.status === "current") {
        return {
          status: "current",
          approval: approval.approval
        };
      }
      if (approval.status === "missing") {
        return {
          status: "missing",
          stage: "script"
        };
      }
      if (approval.status === "invalidated" || approval.status === "superseded") {
        return {
          status: approval.status,
          stage: "script"
        };
      }
      return {
        status: "stale",
        stage: "script",
        ...("approval" in approval ? { approval: approval.approval } : {})
      };
    }
  };
  const providerSelection: NarrationProviderSelection = {
    async loadTtsProviderId() {
      const selections = await providerConfiguration.loadSelections();
      return selections.tts ?? "kokoro-local";
    }
  };
  const processExecutor = createNodeNarrationProcessExecutor();
  const narrationProviderFactory =
    options.narrationProviderFactory ??
    createProductionNarrationProviderFactory({
      runtimeVerifier: createOfflineNarrationRuntimeVerifier({
        executable: narrationPython,
        verifierPath: join(process.cwd(), "scripts/verify_narration_runtime.py"),
        cacheRoot,
        executor: processExecutor
      }),
      createKokoroAdapter: () =>
        createKokoroTtsProviderAdapter({
          executable: narrationPython,
          workerPath: join(process.cwd(), "scripts/kokoro_worker.py"),
          modelPath: kokoroModelPath,
          voicesPath: kokoroVoicesPath,
          modelIdentity: "kokoro-v1.0.int8",
          voice: kokoroVoice,
          speed: 1,
          language: "en-us",
          temporaryRoot: tmpdir(),
          timeoutMs: 2_700_000,
          createRequestId: createId,
          executor: processExecutor,
          mediaPromotion: createKokoroMediaPromotionBoundary({
            inspector: createFfprobeMediaInspector({ probe: createFfprobeMediaProbe() }),
            createId
          })
        })
    });
  const locateProject = async (projectId: string): Promise<string | undefined> => {
    const loaded = await workspace.loadProject({ projectId });
    return loaded.status === "loaded" ? loaded.snapshot.projectPath : undefined;
  };
  const speechTimingAdapter = options.speechTimingAdapter ?? createSpeechAlignmentProcessAdapter({
    executable: narrationPython,
    workerPath: join(process.cwd(), "scripts/alignment_worker.py"),
    temporaryRoot: tmpdir(),
    timeoutMs: 180_000,
    modelPath: alignmentModelPath,
    modelIdentity: "Systran/faster-whisper-tiny.en",
    language: "en",
    minimumConfidence: 0.5,
    createRequestId: createId,
    executor: processExecutor
  });
  const timingStore = {
    async readWordingAcceptances(input: { readonly projectId: string }) {
      const projectPath = await locateProject(input.projectId);
      return projectPath ? readCaptionWordingAcceptances(projectPath) : [];
    },
    async readFailure(input: { readonly projectId: string }) {
      const projectPath = await locateProject(input.projectId);
      return projectPath === undefined ? undefined : (await readJsonOptional<import("../narration/production-speech-timing-service.js").ProductionSpeechTimingFailure | null>(join(projectPath, "artifacts/narration/speech-caption-failure.json"))) ?? undefined;
    },
    async writeFailure(input: { readonly projectId: string }, failure: import("../narration/production-speech-timing-service.js").ProductionSpeechTimingFailure | undefined) {
      const projectPath = await locateProject(input.projectId);
      if (projectPath === undefined) throw new Error("Caption failure project was not found.");
      const path = join(projectPath, "artifacts/narration/speech-caption-failure.json");
      const previous = await readJsonOptional(path);
      if (previous) {
        const bytes = `${JSON.stringify(previous, null, 2)}\n`, history = join(projectPath, "artifacts/narration/correspondence-history");
        await mkdir(history, { recursive: true });
        try { await writeFile(join(history, `${hashBuffer(Buffer.from(bytes)).replace("sha256:", "")}.json`), bytes, { flag: "wx" }); }
        catch (error) { if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) throw error; }
      }
      await atomicWrite(path, `${JSON.stringify(failure ?? null, null, 2)}\n`);
    },
    async readRaw(input: { readonly projectId: string }) {
      const projectPath = await locateProject(input.projectId);
      return projectPath === undefined ? undefined : readJsonOptional<SpeechTimingFile>(join(projectPath, "artifacts/narration/speech-alignment-raw.json"));
    },
    async writeRaw(timing: SpeechTimingFile) {
      const projectPath = await locateProject(timing.projectId);
      if (projectPath === undefined) throw new Error("Raw alignment project was not found.");
      await atomicWrite(join(projectPath, "artifacts/narration/speech-alignment-raw.json"), serializeSpeechTiming(timing));
    },
    async readCurrent(input: { readonly projectId: string }) {
      const projectPath = await locateProject(input.projectId);
      if (projectPath === undefined) return undefined;
      return readJsonOptional<SpeechTimingFile>(join(projectPath, narrationSpeechTimingPath));
    },
    async writeCurrent(timing: SpeechTimingFile) {
      const projectPath = await locateProject(timing.projectId);
      if (projectPath === undefined) throw new Error("Timing project was not found.");
      const previous = await readJsonOptional<SpeechTimingFile>(join(projectPath, narrationSpeechTimingPath));
      if (previous !== undefined) {
        const archive = join(projectPath, "artifacts/narration/timing-history");
        await mkdir(archive, { recursive: true });
        const bytes = serializeSpeechTiming(previous);
        const historyPath = join(archive, `${hashBuffer(Buffer.from(bytes)).replace("sha256:", "")}.json`);
        try { await writeFile(historyPath, bytes, { encoding: "utf8", flag: "wx" }); }
        catch (error) { if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) throw error; }
      }
      await atomicWrite(join(projectPath, narrationSpeechTimingPath), serializeSpeechTiming(timing));
    }
  };
  const preparationApprovals = createApprovalWorkflowReader({ workspace, now, artifactMetadataReader: artifacts });
  const numericSpeech = createNumericSpeechRuntime({ workspace, artifacts, approvals, preparationApprovals, now, createId });
  const productionTiming = createProductionSpeechTimingService({
    numericSpeechReader: numericSpeech,
    now,
    narrationReader: {
      async readCurrent(input) {
        const projectPath = await locateProject(input.projectId);
        if (projectPath === undefined) return undefined;
        const bytes = await readCommittedNarrationDocument({ projectPath, projectId: input.projectId });
        const value = bytes === undefined ? undefined : JSON.parse(bytes.toString("utf8"));
        const validation = validateNarrationState(value);
        return validation.valid ? validation.state : undefined;
      }
    },
    audioHasher: {
      async hash(input) {
        const projectPath = await locateProject(input.projectId);
        if (projectPath === undefined) throw new Error("Narration project was not found.");
        return (await readSourceAudioIdentity(projectPath, input.audioArtifactRef)).inputAudioHash;
      }
    },
    audioResolver: {
      async resolve(input) {
        const projectPath = await locateProject(input.projectId);
        if (projectPath === undefined) throw new Error("Narration project was not found.");
        return resolve(projectPath, input.audioArtifactRef);
      }
    },
    alignment: speechTimingAdapter,
    timingStore,
    provenance: {
      engine: "faster-whisper",
      model: "Systran/faster-whisper-tiny.en",
      modelRevision: alignmentModelRevision,
      language: "en"
    }
  });
  let timeline: ReturnType<typeof createProductionTimelineRuntime> | undefined;
  const narration = createNarrationSubtitleService({
    createId,
    now,
    workspace,
    scriptReader,
    approvalReader,
    providerSelection,
    providerFactory: narrationProviderFactory,
    numericSpeechReader: numericSpeech,
    numericSpeechPreparationReader: numericSpeech,
    productionTiming,
    pacingPolicy: effectivePacingPolicy,
    timelineReadiness: {
      async readiness(input) {
        return timeline === undefined ? { status: "blocked" } : timeline.readiness(input);
      }
    }
  });
  timeline = createProductionTimelineRuntime({ workspace, artifacts, approvals, productionTiming, now, createId, numericSpeechReader: numericSpeech,
    pacingPolicy: effectivePacingPolicy,
    speechEdgeOptions: { executable: narrationPython, modelDirectory: defaultSceneSpeechEdgeModelDirectory(cacheRoot),
      workerPath: join(options.repositoryRoot ?? process.cwd(), "scripts/acoustic_boundary_worker.py"),
      ...options.speechEdgeOptions },
  });
  const visualRuntime = createProductionVisualRuntime({
    workspace, artifacts, approvals, now, createId,
    sceneImageOptions: options.sceneImageOptions,
    projectLocator: { async resolve(input) {
      const projectPath = await locateProject(input.projectId);
      return projectPath === undefined ? { status: "not-found" as const } : { status: "ready" as const, projectPath };
    } }
  });
  const { assets, materialization, fileReferences } = visualRuntime;
  const storyboardReader = visualRuntime.storyboard;
  const materializationPersistence = visualRuntime.persistence;
  const inspectionConfiguration = {
    workspaceRoot,
    repositoryRoot: options.repositoryRoot ?? process.cwd(),
    environment,
    pacingPolicy: effectivePacingPolicy,
    minimumRenderDiskBytes: options.minimumRenderDiskBytes,
    speechEdgeOptions: (() => {
      const { executor: _executor, ...serializable } = options.speechEdgeOptions ?? {};
      return { executable: narrationPython, modelDirectory: defaultSceneSpeechEdgeModelDirectory(cacheRoot),
        workerPath: join(options.repositoryRoot ?? process.cwd(), "scripts/acoustic_boundary_worker.py"), ...serializable };
    })()
  };
  const renderRuntime = options.renderer === undefined ? createProductionRenderRuntime({
        inspectionConfiguration,
        repositoryRoot: options.repositoryRoot ?? process.cwd(),
        now,
        createId,
        workspace,
        artifacts,
        approvals,
        timeline,
        materialization,
        assets,
        referenceInspector: { inspectReferences: inspectRenderPackageReferences },
        environment,
        ...(options.minimumRenderDiskBytes === undefined ? {} : { minimumDiskBytes: options.minimumRenderDiskBytes }),
        ...(options.renderRuntimeOverrides === undefined ? {} : { overrides: options.renderRuntimeOverrides })
      }) : undefined;
  renderPackages = renderRuntime?.packages;
  const renderer = options.renderer === null ? undefined : options.renderer ?? renderRuntime?.renderer;
  const outputDelivery = options.outputDelivery === null
    ? undefined
    : options.outputDelivery ?? (renderer?.discoverOutputs === undefined
        ? undefined
        : createOutputDeliveryService({ workspace, outputDiscovery: { discoverOutputs: renderer.discoverOutputs.bind(renderer) } }));
  const handoffs = renderPackages === undefined ? undefined : createAgentSkillHandoffService({
    createId,
    now,
    workspace,
    renderPackageService: renderPackages,
    fileReferences: {
      async exists(input) {
        if (!isContainedPath(input.projectPath, input.path)) return false;
        try {
          const details = await stat(resolve(input.projectPath, input.path));
          return details.isFile();
        } catch {
          return false;
        }
      }
    }
  });
  const qualityRuntime = renderPackages !== undefined && isCompleteRenderer(renderer)
    ? createProductionQualityRuntime({
        workspace,
        packages: renderPackages,
        renderer,
        timeline,
        materialization,
        assets,
        now,
        createId
      })
    : undefined;
  const preparationInspector = createProductionPackagePreparationInspector({
    workspace, storyboard: storyboardReader, timeline, assets, materialization: materializationPersistence, fileReferences
  });
  const packageRequests = createProductionPackageRequestBuilder({
    workspace, inspector: preparationInspector,
    fileReferences: { inspectIdentity: (input) => inspectProductionVisualFile(input, true) }
  });
  const productionWorkflow = options.productionWorkflow === null
    ? undefined
    : options.productionWorkflow ?? (renderPackages !== undefined && renderer !== undefined
        ? createProductionWorkflowService({
            auxiliary: createProductionWorkflowAuxiliary(inspectionConfiguration),
            inspectionPolicy: options.renderRuntimeOverrides?.inspectionPolicy,
            packageRequests,
            assets,
            materialization,
            ...(handoffs === undefined ? {} : { handoffs }),
            packages: renderPackages,
            approvals,
            renderer,
            ...(qualityRuntime === undefined ? {} : { quality: qualityRuntime.service, qualityEvidence: qualityRuntime.repository })
          })
        : undefined);
  const generatedResults = createGeneratedResultService({
    artifacts, decoder: createStaticSceneImageDecoder(options.sceneImageOptions),
    resolveProject: visualRuntime.projectLocator.resolve
  });
  const generatedImageConfirmations = createGeneratedImageConfirmationService({
    results: generatedResults, approvals, resolveProject: visualRuntime.projectLocator.resolve,
    mutations: visualRuntime.mutations
  });
  return {
    workspace,
    ...(renderRuntime === undefined ? {} : { shutdown: () => renderRuntime.shutdown() }),
    providerConfiguration,
    sources,
    artifacts,
    approvals,
    assets,
    narration,
    numericSpeech,
    sceneImages: visualRuntime.sceneImages,
    generatedResults,
    generatedImageConfirmations,
    generatedImageAttachments: createGeneratedImageAttachmentService({
      results: generatedResults, confirmations: generatedImageConfirmations, images: visualRuntime.sceneImages,
      resolveProject: visualRuntime.projectLocator.resolve, mutations: visualRuntime.mutations
    }),
    timeline,
    boundaryReviews: timeline,
    ...(handoffs === undefined ? {} : { handoffs }),
    ...(renderPackages === undefined ? {} : { renderPackages }),
    ...(renderer === undefined ? {} : { renderer }),
    ...(outputDelivery === undefined ? {} : { outputDelivery }),
    ...(qualityRuntime === undefined ? {} : { quality: qualityRuntime.service }),
    ...(productionWorkflow === undefined ? {} : { productionWorkflow }),
    now
  };
}

function isCompleteRenderer(renderer: Partial<StoryboardRendererService> | undefined): renderer is StoryboardRendererService {
  return renderer?.capability === "storyboard-renderer-output" && renderer.dependencies !== undefined &&
    typeof renderer.discoverOutputs === "function" && typeof renderer.startRender === "function";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hashBuffer(value: Uint8Array): string {
  return `sha256:${createHash("sha256").update(value).digest("hex")}`;
}

function isContainedPath(projectPath: string, candidatePath: string): boolean {
  const contained = relative(resolve(projectPath), resolve(projectPath, candidatePath));
  return contained.length > 0 && !contained.startsWith("..") && !isAbsolute(contained);
}

async function atomicWrite(path: string, contents: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const partial = `${path}.partial`;
  await writeFile(partial, contents, "utf8");
  await rename(partial, path);
}

async function readJsonOptional<T = unknown>(path: string): Promise<T | undefined> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as T;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return undefined;
    throw error;
  }
}

/**
 * Starts the local shell backend with default workspace/provider services.
 *
 * @returns The listening URL for diagnostics and tests that spawn the entry point.
 */
export async function startLocalShellServer(): Promise<string> {
  const port = Number(process.env.VIDEO_CREATOR_BACKEND_PORT ?? defaultPort);
  const host = process.env.VIDEO_CREATOR_BACKEND_HOST ?? defaultHost;
  const server = createLocalShellServer({
    ...createLocalShellServerDependencies()
  }, {
    workflowReadLog: process.env.VIDEO_CREATOR_TRACE_WORKFLOW_READS === "1"
      ? event => process.stdout.write(`workflow-read ${JSON.stringify({ timestamp: new Date().toISOString(), ...event })}\n`)
      : undefined
  });

  const shutdown = () => { void server.close().catch(() => { process.exitCode = 1; }); };
  server.addHook("onClose", async () => {
    process.removeListener("SIGINT", shutdown);
    process.removeListener("SIGTERM", shutdown);
  });
  const address = await server.listen({ host, port });
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  return address;
}

if (process.env.NODE_ENV !== "test") {
  await startLocalShellServer();
}
