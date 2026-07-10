/**
 * Local-only startup entry point for the shell backend.
 * It wires default local services for manual development, but it does not own
 * route definitions or domain persistence behavior.
 */
import { createApprovalWorkflowService } from "../approvals/approval-workflow-service.js";
import { createResearchScriptStoryboardArtifactService } from "../artifacts/research-script-storyboard-artifact-service.js";
import {
  createDefaultNarrationProviderFactory,
  createNarrationSubtitleService,
  type NarrationApprovalReader,
  type NarrationProviderSelection,
  type NarrationScriptReader
} from "../narration/narration-subtitle-service.js";
import { createProviderConfigurationService } from "../providers/provider-configuration-service.js";
import { createSourceDiscoveryCaptureService } from "../sources/source-discovery-capture-service.js";
import {
  createBraveSearchDiscoveryProvider,
  createReadableSourceExtractor,
  createRuntimeSourceFetcher
} from "../sources/runtime-adapters.js";
import { hashSourceCollectionContent } from "../sources/source-collection.js";
import { createWorkspaceService } from "../workspace/workspace-service.js";
import { createLocalShellServer } from "./server.js";
import type { LocalShellServerDependencies } from "./server.js";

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
  const providerConfiguration = createProviderConfigurationService();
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
      return selections.tts ?? "local-tts";
    }
  };
  const narration = createNarrationSubtitleService({
    createId,
    now,
    workspace,
    scriptReader,
    approvalReader,
    providerSelection,
    providerFactory: createDefaultNarrationProviderFactory()
  });
  return {
    workspace,
    providerConfiguration,
    sources,
    artifacts,
    approvals,
    narration,
    now
  };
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
