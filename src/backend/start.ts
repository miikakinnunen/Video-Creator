/**
 * Local-only startup entry point for the shell backend.
 * It wires default local services for manual development, but it does not own
 * route definitions or domain persistence behavior.
 */
import { createApprovalWorkflowService } from "../approvals/approval-workflow-service.js";
import type { ApprovalRecord } from "../approvals/index.js";
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import {
  createResearchScriptStoryboardArtifactService,
  hashApprovalStageArtifact
} from "../artifacts/research-script-storyboard-artifact-service.js";
import { validateArtifactSet } from "../artifacts/artifact-set.js";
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
import { createSpeechAlignmentProcessAdapter, type SpeechTimingAdapter } from "../narration/speech-alignment-adapter.js";
import { hashSpeechTiming, serializeSpeechTiming } from "../narration/speech-timing.js";
import type { FormattedCaptionCue, NarrationStateFile, SpeechTimingFile } from "../narration/index.js";
import { hashNarrationState, validateNarrationState } from "../narration/narration-state.js";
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
import { createProductionTimelineInputReader } from "../timeline/timeline-input-reader.js";
import { createProductionTimelinePersistence } from "../timeline/timeline-persistence.js";
import { createProductionTimelineService } from "../timeline/production-timeline-service.js";
import type { ProductionTimelineIssueCode } from "../timeline/index.js";
import { createLocalShellServer } from "./server.js";
import type { LocalShellServerDependencies } from "./server.js";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

/** Default local backend host for browser-only development. */
const defaultHost = "127.0.0.1";

/** Default local backend port used by package scripts. */
const defaultPort = 5174;

/** Options used to build local shell dependencies for startup or tests. */
export interface LocalShellServerDependencyOptions {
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
}

/**
 * Builds the production local shell dependency graph without opening a server.
 *
 * @param options - Optional overrides for deterministic tests and alternate workspaces.
 * @returns Local shell dependencies wired to real local runtime services.
 */
export function createLocalShellServerDependencies(
  options: LocalShellServerDependencyOptions = {}
): LocalShellServerDependencies {
  const workspaceRoot = options.workspaceRoot ?? process.env.VIDEO_CREATOR_WORKSPACE_ROOT ?? process.cwd();
  let idCounter = 0;
  const createId = options.createId ?? (() => `local-shell-${++idCounter}`);
  const now = options.now ?? (() => new Date().toISOString());
  const environment = options.environment ?? process.env;
  const fetch = options.fetch ?? globalThis.fetch.bind(globalThis);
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
  const approvals = createApprovalWorkflowService({
    createId,
    now,
    workspace,
    artifactMetadataReader: artifacts,
    artifactReadinessReader: artifacts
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
          timeoutMs: 120_000,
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
    async readCurrent(input: { readonly projectId: string }) {
      const projectPath = await locateProject(input.projectId);
      if (projectPath === undefined) return undefined;
      return readJsonOptional<SpeechTimingFile>(join(projectPath, narrationSpeechTimingPath));
    },
    async writeCurrent(timing: SpeechTimingFile) {
      const projectPath = await locateProject(timing.projectId);
      if (projectPath === undefined) throw new Error("Timing project was not found.");
      await atomicWrite(join(projectPath, narrationSpeechTimingPath), serializeSpeechTiming(timing));
    }
  };
  const productionTiming = createProductionSpeechTimingService({
    now,
    narrationReader: {
      async readCurrent(input) {
        const projectPath = await locateProject(input.projectId);
        if (projectPath === undefined) return undefined;
        const value = await readJsonOptional(join(projectPath, narrationActivePath));
        const validation = validateNarrationState(value);
        return validation.valid ? validation.state : undefined;
      }
    },
    audioHasher: {
      async hash(input) {
        const projectPath = await locateProject(input.projectId);
        if (projectPath === undefined) throw new Error("Narration project was not found.");
        return hashBuffer(await readFile(resolve(projectPath, input.audioArtifactRef)));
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
  let timeline: ReturnType<typeof createProductionTimelineService> | undefined;
  const narration = createNarrationSubtitleService({
    createId,
    now,
    workspace,
    scriptReader,
    approvalReader,
    providerSelection,
    providerFactory: narrationProviderFactory,
    productionTiming,
    timelineReadiness: {
      async readiness(input) {
        return timeline === undefined ? { status: "blocked" } : timeline.readiness(input);
      }
    }
  });
  const timelineInputReader = createProductionTimelineInputReader({
    editorial: {
      async readCurrent(input) {
        const projectPath = await locateProject(input.projectId);
        if (projectPath === undefined) return timelineBlocked("missing-script-approval", "Current editorial artifacts are unavailable.");
        const [artifactValue, approvalValue] = await Promise.all([
          readJsonOptional(join(projectPath, "artifacts/research-script-storyboard/active.json")),
          readJsonOptional(join(projectPath, "approvals/approval-workflow/state.json"))
        ]);
        const loaded = validateArtifactSet(artifactValue);
        const activeApprovals = isRecord(approvalValue) && isRecord(approvalValue.activeApprovals)
          ? approvalValue.activeApprovals
          : {};
        const scriptApproval = activeApprovals.script;
        const storyboardApproval = activeApprovals.storyboard;
        const issues = [];
        if (!loaded.valid) issues.push({ code: "missing-script-approval" as const, message: "Current editorial artifacts are unavailable." });
        if (!isCurrentApproval(scriptApproval, artifactValue, "script")) issues.push({ code: "stale-script-approval" as const, message: "Current script approval is required." });
        if (!isCurrentApproval(storyboardApproval, artifactValue, "storyboard")) issues.push({ code: "stale-storyboard-approval" as const, message: "Current storyboard approval is required." });
        if (!loaded.valid || !isApprovalRecord(scriptApproval) || !isApprovalRecord(storyboardApproval) || issues.length > 0) {
          return { status: "blocked" as const, issues };
        }
        return {
          status: "current" as const,
          value: {
            scriptApproval: approvalIdentity(scriptApproval, "script"),
            storyboardApproval: approvalIdentity(storyboardApproval, "storyboard"),
            scriptSections: loaded.artifactSet.script.sections,
            storyboardScenes: loaded.artifactSet.storyboard.scenes
          }
        };
      }
    },
    narration: {
      async readCurrent(input) {
        const projectPath = await locateProject(input.projectId);
        if (projectPath === undefined) return timelineBlocked("missing-narration", "Current narration is unavailable.");
        const value = await readJsonOptional(join(projectPath, narrationActivePath));
        const validation = validateNarrationState(value);
        if (!validation.valid || validation.state.version === undefined) return timelineBlocked("missing-narration", "Current narration is unavailable.");
        const segments = [];
        for (const segment of validation.state.segments) {
          if (segment.media?.kind !== "verified-audio") return timelineBlocked("non-renderable-audio", "Every narration segment must have verified audio.");
          segments.push({
            segmentId: segment.segmentId,
            scriptSectionId: segment.sourceKind as ScriptSectionKind,
            text: segment.text,
            audioArtifactRef: segment.media.artifactRef,
            inputAudioHash: hashBuffer(await readFile(resolve(projectPath, segment.media.artifactRef))),
            durationSeconds: segment.media.durationSeconds
          });
        }
        return {
          status: "current" as const,
          value: {
            identity: {
              artifactId: "narration-state",
              artifactRef: narrationActivePath,
              schemaVersion: validation.state.schemaVersion,
              version: validation.state.version.version,
              hash: validation.state.version.hash
            },
            segments
          }
        };
      }
    },
    speechTiming: {
      async readCurrent(input) {
        const readiness = await productionTiming.readiness(input);
        if (readiness.status !== "ready") return timelineBlocked("missing-speech-timing", "Current production speech timing is required.");
        return {
          status: "current" as const,
          value: {
            identity: {
              artifactId: "speech-timing",
              artifactRef: narrationSpeechTimingPath,
              schemaVersion: readiness.timing.schemaVersion,
              version: 1,
              hash: hashSpeechTiming(readiness.timing)
            },
            segments: readiness.timing.segments.map((segment) => ({
              segmentId: segment.segmentId,
              durationSeconds: segment.durationSeconds,
              inputAudioHash: segment.inputAudioHash
            }))
          }
        };
      }
    },
    captions: {
      async readCurrent(input) {
        const projectPath = await locateProject(input.projectId);
        if (projectPath === undefined) return timelineBlocked("missing-caption-cues", "Current formatted captions are required.");
        const [rich, state] = await Promise.all([
          readJsonOptional(join(projectPath, narrationRichCaptionPath)),
          readJsonOptional(join(projectPath, narrationActivePath))
        ]);
        const validation = validateNarrationState(state);
        if (!isRichCaptionFile(rich) || !validation.valid || validation.state.exports.length < 2) {
          return timelineBlocked("missing-caption-cues", "Current formatted caption exports are required.");
        }
        const offsets = narrationSegmentOffsets(validation.state);
        return {
          status: "current" as const,
          value: {
            identity: {
              richJsonArtifactRef: narrationRichCaptionPath,
              srtArtifactRef: narrationSrtExportPath,
              vttArtifactRef: narrationVttExportPath,
              cueSetHash: hashBuffer(Buffer.from(JSON.stringify(rich.cues)))
            },
            cues: rich.cues.map((cue) => ({
              cueId: cue.cueId,
              segmentId: cue.segmentId,
              startSeconds: Number((cue.startSeconds - (offsets.get(cue.segmentId) ?? 0)).toFixed(3)),
              endSeconds: Number((cue.endSeconds - (offsets.get(cue.segmentId) ?? 0)).toFixed(3))
            }))
          }
        };
      }
    }
  });
  const timelinePersistence = createProductionTimelinePersistence({
    now,
    createAttemptId: createId,
    projectLocator: {
      async resolve(input) {
        const projectPath = await locateProject(input.projectId);
        return projectPath === undefined ? { status: "not-found" as const } : { status: "ready" as const, projectPath };
      }
    },
    registry: {
      async registerActive(input) {
        const result = await workspace.registerArtifact({
          projectId: input.projectId,
          stageId: "narration_subtitles",
          artifactId: input.artifactId,
          path: input.path,
          type: input.type
        });
        if (result.status !== "registered") throw new Error("Timeline registration failed.");
      },
      async unregisterActive(input) {
        const result = await workspace.unregisterArtifacts(input);
        if (result.status !== "unregistered") throw new Error("Timeline unregistration failed.");
      }
    }
  });
  timeline = createProductionTimelineService({
    now,
    precision: 3,
    toleranceSeconds: 0.01,
    inputReader: timelineInputReader,
    persistence: timelinePersistence
  });
  return {
    workspace,
    providerConfiguration,
    sources,
    artifacts,
    approvals,
    narration,
    timeline,
    now
  };
}

function approvalIdentity<TStage extends "script" | "storyboard">(approval: ApprovalRecord, stage: TStage) {
  return {
    stage,
    artifactId: approval.artifactId,
    artifactVersion: approval.artifactVersion,
    artifactHash: approval.artifactHash,
    approvalId: approval.approvalId,
    approvedAt: approval.approvedAt
  };
}

function isApprovalRecord(value: unknown): value is ApprovalRecord {
  return isRecord(value) &&
    typeof value.approvalId === "string" &&
    typeof value.artifactId === "string" &&
    typeof value.artifactVersion === "number" &&
    typeof value.artifactHash === "string" &&
    typeof value.approvedAt === "string";
}

function isCurrentApproval(value: unknown, artifactValue: unknown, stage: "script" | "storyboard"): value is ApprovalRecord {
  if (!isApprovalRecord(value)) return false;
  const validation = validateArtifactSet(artifactValue);
  return validation.valid && validation.artifactSet.version !== undefined &&
    value.artifactVersion === validation.artifactSet.version.version &&
    value.artifactHash === hashApprovalStageArtifact(validation.artifactSet, stage);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function timelineBlocked(code: ProductionTimelineIssueCode, message: string) {
  return { status: "blocked" as const, issues: [{ code, message }] };
}

function isRichCaptionFile(value: unknown): value is { readonly schemaVersion: 1; readonly cues: readonly FormattedCaptionCue[] } {
  return typeof value === "object" && value !== null &&
    (value as { schemaVersion?: unknown }).schemaVersion === 1 &&
    Array.isArray((value as { cues?: unknown }).cues);
}

function narrationSegmentOffsets(state: NarrationStateFile): ReadonlyMap<string, number> {
  const offsets = new Map<string, number>();
  let cursor = 0;
  for (const segment of state.segments) {
    offsets.set(segment.segmentId, cursor);
    cursor += segment.durationSeconds ?? 0;
  }
  return offsets;
}

function hashBuffer(value: Uint8Array): string {
  return `sha256:${createHash("sha256").update(value).digest("hex")}`;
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
  });

  return server.listen({ host, port });
}

if (process.env.NODE_ENV !== "test") {
  await startLocalShellServer();
}
