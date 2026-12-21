/**
 * Owns the public source discovery and capture service boundary. It does not
 * construct provider clients, fetch pages, extract text, capture screenshots,
 * or persist files directly; callers inject those dependencies.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import type { ProviderConfigurationService } from "../providers/provider-configuration-service.js";
import type { ProviderId } from "../providers/provider-registry.js";
import { hashText } from "../schemas/manifest-serialization.js";
import type { ProjectManifest } from "../schemas/manifest.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import { hashSourceCollectionContent, serializeSourceCollection, validateSourceCollection } from "./source-collection.js";
import type {
  SourceArtifactReference,
  SourceCaptureStatus,
  SourceCollection,
  SourceIssue,
  SourceReadinessApproval,
  SourceReadinessResult,
  SourceRecord
} from "./index.js";

/** Dependency that discovers candidate source URLs for a topic or query. */
export interface SourceDiscoveryProvider {
  /**
   * Discovers candidate source records outside the project workspace.
   *
   * @param input - Query text and selected provider identifier.
   * @returns Candidate source details before project-local capture.
   */
  discover(input: SourceDiscoveryInput): Promise<readonly SourceDiscoveryCandidate[]>;
}

/** Input sent to an injected source discovery provider. */
export interface SourceDiscoveryInput {
  /** Topic or recent-news query to search. */
  readonly query: string;
  /** Selected provider identifier used for attribution and diagnostics. */
  readonly providerId: string;
}

/** Candidate source returned by a discovery provider. */
export interface SourceDiscoveryCandidate {
  /** Candidate URL returned by the provider. */
  readonly url: string;
  /** Optional title returned by the provider. */
  readonly title?: string;
}

/** Dependency that fetches raw source page content. */
export interface SourceFetcher {
  /**
   * Fetches a source URL without performing readable extraction.
   *
   * @param input - URL to fetch.
   * @returns Raw page data and fetch metadata.
   */
  fetch(input: SourceFetchInput): Promise<SourceFetchResult>;
}

/** Input accepted by the injected page fetcher. */
export interface SourceFetchInput {
  /** Source URL to fetch. */
  readonly url: string;
}

/** Raw page data returned by the injected page fetcher. */
export interface SourceFetchResult {
  /** Final URL after redirects. */
  readonly finalUrl: string;
  /** Raw HTML or text body returned by the source. */
  readonly html: string;
  /** ISO timestamp when the fetch completed. */
  readonly fetchedAt: string;
}

/** Dependency that extracts readable text and metadata from fetched page data. */
export interface SourceExtractor {
  /**
   * Extracts readable source content from fetched page data.
   *
   * @param input - Raw fetched page content and URL metadata.
   * @returns Readable text and optional attribution metadata.
   */
  extract(input: SourceExtractionInput): Promise<SourceExtractionResult>;
}

/** Input accepted by the injected readable extraction dependency. */
export interface SourceExtractionInput {
  /** URL used as the source of the fetched content. */
  readonly url: string;
  /** Raw HTML or text body to extract from. */
  readonly html: string;
}

/** Readable text and metadata returned by the extraction dependency. */
export interface SourceExtractionResult {
  /** Readable extracted text for downstream use. */
  readonly text: string;
  /** Best known source title, when extraction can identify one. */
  readonly title?: string;
  /** Publisher or site name, when extraction can identify one. */
  readonly publisher?: string;
}

/** Dependency that optionally captures source screenshots. */
export interface SourceScreenshotter {
  /**
   * Captures visual evidence for a source URL.
   *
   * @param input - URL to capture after or alongside readable extraction.
   * @returns Screenshot bytes and content type.
   */
  capture(input: SourceScreenshotInput): Promise<SourceScreenshotResult>;
}

/** Input accepted by the injected screenshot dependency. */
export interface SourceScreenshotInput {
  /** Source URL to capture visually. */
  readonly url: string;
}

/** Screenshot bytes returned by the injected screenshot dependency. */
export interface SourceScreenshotResult {
  /** MIME type for the screenshot payload. */
  readonly contentType: string;
  /** Binary screenshot data. */
  readonly data: Uint8Array;
}

/** Dependencies injected into the source discovery and capture service. */
export interface SourceDiscoveryCaptureDependencies {
  /** Supplies stable source and artifact IDs. */
  readonly createId: () => string;
  /** Supplies ISO timestamps for deterministic source records. */
  readonly now: () => string;
  /** Workspace service that owns project loading and manifest updates. */
  readonly workspace: Pick<WorkspaceService, "capability"> & Partial<WorkspaceService>;
  /** Provider configuration service that owns discovery provider selection and validation. */
  readonly providerConfiguration: ProviderConfigurationService;
  /** Discovery dependency used for automated candidate source search. */
  readonly discovery: SourceDiscoveryProvider;
  /** Fetch dependency used for source page retrieval. */
  readonly fetcher: SourceFetcher;
  /** Extraction dependency used for readable source text and metadata. */
  readonly extractor: SourceExtractor;
  /** Optional screenshot dependency used for visual evidence capture. */
  readonly screenshotter?: SourceScreenshotter;
}

/** Input used by source operations that target one project. */
export interface SourceProjectInput {
  /** Stable project identifier to operate on. */
  readonly projectId: string;
}

/** Input accepted when discovering source candidates for a project. */
export interface DiscoverSourcesInput extends SourceProjectInput {
  /** Optional query override; defaults to the loaded project source value. */
  readonly query?: string;
}

/** Input accepted when adding a trusted manual source URL. */
export interface AddManualUrlInput extends SourceProjectInput {
  /** URL supplied directly by the operator or another trusted caller. */
  readonly url: string;
}

/** Input accepted when capturing pending sources into local artifacts. */
export interface CaptureSourcesInput extends SourceProjectInput {
  /** Optional source IDs to capture; defaults to every pending source. */
  readonly sourceIds?: readonly string[];
}

/** Input accepted when retrying capture for one failed or partial source. */
export interface RetrySourceInput extends SourceProjectInput {
  /** Stable source identifier to retry. */
  readonly sourceId: string;
}

/** Input accepted by source operations that update one existing source. */
export interface SourceMutationInput extends SourceProjectInput {
  /** Stable source identifier to update. */
  readonly sourceId: string;
}

/** Input accepted when recording an explicit source issue. */
export interface MarkSourceIssueInput extends SourceMutationInput {
  /** New lifecycle status selected by the operator or capture adapter. */
  readonly status: SourceCaptureStatus;
  /** Human-readable issue detail. */
  readonly message: string;
}

/** Input accepted when attaching manual fallback evidence to a source. */
export type AttachSourceFallbackInput =
  | (SourceMutationInput & {
      /** Fallback kind for pasted readable text. */
      readonly kind: "pasted-text";
      /** Pasted readable source text to persist. */
      readonly text: string;
    })
  | (SourceMutationInput & {
      /** Fallback kind for manually supplied screenshot evidence. */
      readonly kind: "screenshot";
      /** Screenshot bytes to persist. */
      readonly data: Uint8Array;
    });

/** Input accepted when approving the current source set for downstream use. */
export interface ApproveSourceReadinessInput extends SourceProjectInput {
  /** Human or agent approving the source set. */
  readonly approver: string;
}

/** Placeholder result returned before behavior-specific tasks implement operations. */
export interface SourceOperationNotImplementedResult {
  /** Discriminant indicating the operation surface exists but behavior is pending. */
  readonly status: "not-implemented";
  /** Operation name that still needs its behavior-specific task. */
  readonly operation: string;
}

/** Result returned by automated source discovery. */
export type DiscoverSourcesResult =
  | {
      /** Discriminant indicating source candidates were persisted. */
      readonly status: "discovered";
      /** Selected discovery provider that produced the sources. */
      readonly providerId: ProviderId;
      /** Newly added pending source records. */
      readonly sources: readonly SourceRecord[];
      /** Updated source collection after persistence. */
      readonly collection: SourceCollection;
    }
  | {
      /** Discriminant indicating selected discovery provider validation failed. */
      readonly status: "provider-invalid";
      /** Selected provider that failed validation. */
      readonly providerId: ProviderId;
      /** Structured provider configuration issues. */
      readonly issues: readonly SourceIssue[];
    }
  | {
      /** Discriminant indicating discovery provider execution failed. */
      readonly status: "discovery-failed";
      /** Selected provider that failed during execution. */
      readonly providerId: ProviderId;
      /** Safe diagnostic message from the discovery dependency. */
      readonly message: string;
    }
  | EnsureSourceCollectionResult;

/** Result returned by manual source URL intake. */
export type AddManualUrlResult =
  | {
      /** Discriminant indicating the manual URL was persisted. */
      readonly status: "added";
      /** Newly added pending source record. */
      readonly source: SourceRecord;
      /** Updated source collection after persistence. */
      readonly collection: SourceCollection;
    }
  | {
      /** Discriminant indicating the supplied URL is malformed or unsupported. */
      readonly status: "invalid-url";
      /** Structured validation issue that callers can show to the operator. */
      readonly issue: SourceIssue;
    }
  | {
      /** Discriminant indicating a normalized URL duplicate was found. */
      readonly status: "duplicate";
      /** Existing source record that already owns the normalized URL. */
      readonly existingSourceId: string;
      /** Structured duplicate issue for recovery or display. */
      readonly issue: SourceIssue;
    }
  | EnsureSourceCollectionResult;

/** Result returned by source capture operations. */
export type CaptureSourcesResult =
  | {
      /** Discriminant indicating selected sources were captured. */
      readonly status: "captured";
      /** Source records updated by this capture operation. */
      readonly sources: readonly SourceRecord[];
      /** Updated collection after capture artifacts were persisted. */
      readonly collection: SourceCollection;
    }
  | EnsureSourceCollectionResult;

/** Result returned after retrying one source capture. */
export type RetrySourceResult =
  | {
      /** Discriminant indicating the source was retried and replaced. */
      readonly status: "retried";
      /** Replacement source state after the retry attempt. */
      readonly source: SourceRecord;
      /** Updated source collection after retry persistence. */
      readonly collection: SourceCollection;
    }
  | {
      /** Discriminant indicating no source with that ID exists. */
      readonly status: "source-not-found";
      /** Requested source ID. */
      readonly sourceId: string;
    }
  | EnsureSourceCollectionResult;

/** Result returned after a single source recovery state update. */
export type SourceUpdateResult =
  | {
      /** Source updated and persisted, or returned unchanged for an idempotent removal. */
      readonly status: "updated";
      /** Updated source record. */
      readonly source: SourceRecord;
      /** Updated source collection after persistence. */
      readonly collection: SourceCollection;
    }
  | {
      /** Discriminant indicating no source with that ID exists. */
      readonly status: "source-not-found";
      /** Requested source ID. */
      readonly sourceId: string;
    }
  | EnsureSourceCollectionResult;

/** Result returned when reading source readiness. */
export type ReadSourceReadinessResult =
  | {
      /** Discriminant indicating readiness was computed. */
      readonly status: "ready";
      /** Readiness buckets for downstream source handoff. */
      readonly readiness: SourceReadinessResult;
    }
  | Exclude<EnsureSourceCollectionResult, { readonly status: "ready" }>;

/** Result returned after approving a source set. */
export type ApproveSourceReadinessResult =
  | {
      /** Discriminant indicating approval was persisted. */
      readonly status: "approved";
      /** Persisted approval tied to the current source collection hash. */
      readonly approval: Extract<SourceReadinessApproval, { readonly status: "approved" }>;
      /** Updated source collection after approval persistence. */
      readonly collection: SourceCollection;
    }
  | EnsureSourceCollectionResult;

/** Result returned when ensuring the project-local source collection exists. */
export type EnsureSourceCollectionResult =
  | {
      /** Discriminant indicating the collection file exists and is valid. */
      readonly status: "ready";
      /** Absolute or process-relative project folder path. */
      readonly projectPath: string;
      /** Project-relative path to the source collection artifact. */
      readonly path: typeof sourceCollectionPath;
      /** Loaded or newly created source collection. */
      readonly collection: SourceCollection;
      /** Updated manifest after source collection artifact registration. */
      readonly manifest: ProjectManifest;
    }
  | {
      /** Discriminant indicating no matching project was found. */
      readonly status: "not-found";
      /** Requested project ID. */
      readonly projectId: string;
    }
  | {
      /** Discriminant indicating the persisted collection could not validate. */
      readonly status: "invalid";
      /** Field-level validation or parse issues. */
      readonly issues: readonly string[];
    }
  | {
      /** Discriminant indicating required workspace methods were not injected. */
      readonly status: "dependency-missing";
      /** Missing dependency method name. */
      readonly dependency: "workspace.loadProject" | "workspace.registerArtifact";
    }
  | {
      /** Discriminant indicating an injected dependency failed during execution. */
      readonly status: "dependency-failed";
      /** Dependency method that failed during source collection preparation. */
      readonly dependency: "workspace.loadProject" | "workspace.registerArtifact";
      /** Safe diagnostic message from the failed dependency. */
      readonly message: string;
    };

/** Public source discovery and capture service surface. */
export interface SourceDiscoveryCaptureService {
  /** Capability name exposed for diagnostics and integration smoke tests. */
  readonly capability: "source-discovery-capture";
  /** Injected dependency bundle retained for deterministic tests and adapters. */
  readonly dependencies: SourceDiscoveryCaptureDependencies;
  /**
   * Ensures the project has a valid source collection artifact registered.
   *
   * @param input - Project identity to prepare for source operations.
   * @returns Loaded or created collection, manifest registration, or structured failure.
   */
  ensureSourceCollection(input: SourceProjectInput): Promise<EnsureSourceCollectionResult>;
  /**
   * Discovers source candidates for a project topic or query.
   *
   * @param input - Project and query details.
   * @returns Source records or structured issues once implemented.
   */
  discoverSources(input: DiscoverSourcesInput): Promise<DiscoverSourcesResult>;
  /**
   * Adds a trusted manual URL to the project source list.
   *
   * @param input - Project and URL details.
   * @returns Updated source record or structured validation issue once implemented.
   */
  addManualUrl(input: AddManualUrlInput): Promise<AddManualUrlResult>;
  /**
   * Captures selected pending sources into project-local artifacts.
   *
   * @param input - Project and source selection details.
   * @returns Updated source records or issue states once implemented.
   */
  captureSources(input: CaptureSourcesInput): Promise<CaptureSourcesResult>;
  /**
   * Retries capture for one failed or partial source.
   *
   * @param input - Project and source identity.
   * @returns Replacement source state once implemented.
   */
  retrySource(input: RetrySourceInput): Promise<RetrySourceResult>;
  /**
   * Removes a source from active readiness while retaining audit and captured
   * evidence. Repeating removal returns the unchanged source and collection.
   *
   * @param input - Project and source identity.
   * @returns Updated or unchanged source state, or a structured lookup failure.
   */
  removeSource(input: SourceMutationInput): Promise<SourceUpdateResult>;
  /**
   * Records an explicit issue such as low-quality, paywalled, or blocked.
   *
   * @param input - Project, source, and issue details.
   * @returns Updated source state once implemented.
   */
  markIssue(input: MarkSourceIssueInput): Promise<SourceUpdateResult>;
  /**
   * Attaches pasted text or screenshot fallback evidence to a source.
   *
   * @param input - Project, source, and fallback details.
   * @returns Updated source state once implemented.
   */
  attachFallback(input: AttachSourceFallbackInput): Promise<SourceUpdateResult>;
  /**
   * Marks a failed source as intentionally skipped for downstream readiness.
   *
   * @param input - Project and source identity.
   * @returns Updated source state once implemented.
   */
  continueWithoutSource(input: SourceMutationInput): Promise<SourceUpdateResult>;
  /**
   * Reads source readiness buckets for later stages.
   *
   * @param input - Project identity to inspect.
   * @returns Readiness data once implemented.
   */
  readReadiness(input: SourceProjectInput): Promise<ReadSourceReadinessResult>;
  /**
   * Records approval for the current source set.
   *
   * @param input - Project and approval details.
   * @returns Approval state once implemented.
   */
  approveReadiness(input: ApproveSourceReadinessInput): Promise<ApproveSourceReadinessResult>;
}

/**
 * Creates a source discovery and capture service with injected dependencies.
 *
 * @param dependencies - Boundary dependencies for deterministic source operations.
 * @returns Public source service with stable capability and operation surface.
 */
export function createSourceDiscoveryCaptureService(
  dependencies: SourceDiscoveryCaptureDependencies
): SourceDiscoveryCaptureService {
  return {
    capability: "source-discovery-capture",
    dependencies,
    async ensureSourceCollection(input) {
      return ensureSourceCollection(dependencies, input);
    },
    async discoverSources(input) {
      return discoverSources(dependencies, input);
    },
    async addManualUrl(input) {
      return addManualUrl(dependencies, input);
    },
    async captureSources(input) {
      return captureSources(dependencies, input);
    },
    async retrySource(input) {
      return retrySource(dependencies, input);
    },
    async removeSource(input) {
      return updateSource(dependencies, input, (source, context) => source.status === "removed" ? source : ({
        ...source,
        status: "removed",
        issues: [
          createSourceIssue({
            code: "removed",
            message: "Source removed from active readiness.",
            actions: [],
            timestamp: context.timestamp
          })
        ],
        updatedAt: context.timestamp
      }));
    },
    async markIssue(input) {
      return updateSource(dependencies, input, (source, context) => ({
        ...source,
        status: input.status,
        issues: [
          createSourceIssue({
            code: input.status,
            message: input.message,
            actions: ["retry", "remove", "paste-text", "attach-screenshot", "continue-without-source"],
            timestamp: context.timestamp
          })
        ],
        updatedAt: context.timestamp
      }));
    },
    async attachFallback(input) {
      return attachFallback(dependencies, input);
    },
    async continueWithoutSource(input) {
      return updateSource(dependencies, input, (source, context) => ({
        ...source,
        status: "skipped",
        issues: [
          createSourceIssue({
            code: "skipped",
            message: "Source skipped for downstream readiness.",
            actions: ["retry", "remove"],
            timestamp: context.timestamp
          })
        ],
        updatedAt: context.timestamp
      }));
    },
    async readReadiness(input) {
      return readReadiness(dependencies, input);
    },
    async approveReadiness(input) {
      return approveReadiness(dependencies, input);
    }
  };
}

/** Project-relative source collection artifact path used by all source operations. */
const sourceCollectionPath = "sources/source-list.json";

/** Stable artifact ID for the source collection registered in the workspace manifest. */
const sourceCollectionArtifactId = "source-list";

/** Workspace stage that owns the source collection artifact. */
const sourceStageId = "source";

/** Domain artifact type stored for the project-local source collection. */
const sourceCollectionArtifactType = "source-collection";

async function ensureSourceCollection(
  dependencies: SourceDiscoveryCaptureDependencies,
  input: SourceProjectInput
): Promise<EnsureSourceCollectionResult> {
  if (dependencies.workspace.loadProject === undefined) {
    return {
      status: "dependency-missing",
      dependency: "workspace.loadProject"
    };
  }

  if (dependencies.workspace.registerArtifact === undefined) {
    return {
      status: "dependency-missing",
      dependency: "workspace.registerArtifact"
    };
  }

  const loaded = await runWorkspaceDependency("workspace.loadProject", () => dependencies.workspace.loadProject!(input));
  if (loaded.status === "dependency-failed") {
    return loaded;
  }

  if (loaded.status !== "loaded") {
    return {
      status: "not-found",
      projectId: input.projectId
    };
  }

  const projectPath = loaded.snapshot.projectPath;
  const collectionPath = join(projectPath, sourceCollectionPath);
  const existingCollection = await readSourceCollection(collectionPath);
  if (existingCollection.status === "invalid") {
    return existingCollection;
  }

  const collection =
    existingCollection.status === "ready"
      ? existingCollection.collection
      : createEmptySourceCollection(input.projectId, dependencies.now());
  if (existingCollection.status === "missing") {
    await mkdir(dirname(collectionPath), { recursive: true });
    await writeFile(collectionPath, serializeSourceCollection(collection), "utf8");
  }

  const registered = await runWorkspaceDependency("workspace.registerArtifact", () =>
    dependencies.workspace.registerArtifact!({
      projectId: input.projectId,
      stageId: sourceStageId,
      artifactId: sourceCollectionArtifactId,
      path: sourceCollectionPath,
      type: sourceCollectionArtifactType
    })
  );
  if (registered.status === "dependency-failed") {
    return registered;
  }

  if (registered.status !== "registered") {
    return {
      status: "not-found",
      projectId: input.projectId
    };
  }

  return {
    status: "ready",
    projectPath,
    path: sourceCollectionPath,
    collection,
    manifest: registered.manifest
  };
}

async function runWorkspaceDependency<Result>(
  dependency: "workspace.loadProject" | "workspace.registerArtifact",
  run: () => Promise<Result>
): Promise<Result | { readonly status: "dependency-failed"; readonly dependency: typeof dependency; readonly message: string }> {
  try {
    return await run();
  } catch (error) {
    return {
      status: "dependency-failed",
      dependency,
      message: errorMessage(error)
    };
  }
}

async function discoverSources(
  dependencies: SourceDiscoveryCaptureDependencies,
  input: DiscoverSourcesInput
): Promise<DiscoverSourcesResult> {
  const ensured = await ensureSourceCollection(dependencies, input);
  if (ensured.status !== "ready") {
    return ensured;
  }

  const selections = await dependencies.providerConfiguration.loadSelections();
  const providerId = selections.discovery;
  const validation = await dependencies.providerConfiguration.validateConfiguration();
  const providerStatus = validation.providers.find(
    (candidate) => candidate.stage === "discovery" && candidate.providerId === providerId
  );
  if (providerStatus !== undefined && !providerStatus.configured) {
    return {
      status: "provider-invalid",
      providerId,
      issues: providerStatus.issues.map((issue) => ({
        code: "failed",
        message: issue.message,
        actions: ["retry"],
        recordedAt: dependencies.now()
      }))
    };
  }

  const query = input.query ?? ensured.manifest.source.value;
  const candidates = await runDiscoveryProvider(providerId, () =>
    dependencies.discovery.discover({
      providerId,
      query
    })
  );
  if (candidates.status === "discovery-failed") {
    return candidates;
  }

  const timestamp = dependencies.now();
  const discoveredSources = candidates.candidates.map((candidate: SourceDiscoveryCandidate) =>
    createDiscoveredSourceRecord({
      sourceId: dependencies.createId(),
      url: candidate.url,
      title: candidate.title,
      providerId,
      query,
      timestamp
    })
  );
  const collection: SourceCollection = {
    ...ensured.collection,
    sources: {
      ...ensured.collection.sources,
      ...Object.fromEntries(discoveredSources.map((source: SourceRecord) => [source.sourceId, source]))
    },
    updatedAt: timestamp
  };
  const saved = await saveSourceCollection(dependencies, input.projectId, ensured.projectPath, collection);
  if (saved.status !== "ready") {
    return saved;
  }

  return {
    status: "discovered",
    providerId,
    sources: discoveredSources,
    collection
  };
}

async function addManualUrl(
  dependencies: SourceDiscoveryCaptureDependencies,
  input: AddManualUrlInput
): Promise<AddManualUrlResult> {
  const normalizedUrl = tryNormalizeSourceUrl(input.url);
  if (normalizedUrl === undefined) {
    return {
      status: "invalid-url",
      issue: createSourceIssue({
        code: "failed",
        message: `Manual URL ${input.url} is malformed or unsupported.`,
        actions: ["retry"],
        timestamp: dependencies.now()
      })
    };
  }

  const ensured = await ensureSourceCollection(dependencies, input);
  if (ensured.status !== "ready") {
    return ensured;
  }

  const duplicate = Object.values(ensured.collection.sources).find((source) => source.normalizedUrl === normalizedUrl);
  if (duplicate !== undefined) {
    return {
      status: "duplicate",
      existingSourceId: duplicate.sourceId,
      issue: createSourceIssue({
        code: "duplicate",
        message: `Manual URL already exists as source ${duplicate.sourceId}.`,
        actions: ["remove"],
        timestamp: dependencies.now()
      })
    };
  }

  const timestamp = dependencies.now();
  const source: SourceRecord = {
    sourceId: dependencies.createId(),
    url: input.url,
    normalizedUrl,
    origin: {
      kind: "manual"
    },
    status: "pending",
    issues: [],
    artifacts: [],
    createdAt: timestamp,
    updatedAt: timestamp
  };
  const collection: SourceCollection = {
    ...ensured.collection,
    sources: {
      ...ensured.collection.sources,
      [source.sourceId]: source
    },
    updatedAt: timestamp
  };
  const saved = await saveSourceCollection(dependencies, input.projectId, ensured.projectPath, collection);
  if (saved.status !== "ready") {
    return saved;
  }

  return {
    status: "added",
    source,
    collection
  };
}

async function captureSources(
  dependencies: SourceDiscoveryCaptureDependencies,
  input: CaptureSourcesInput
): Promise<CaptureSourcesResult> {
  const ensured = await ensureSourceCollection(dependencies, input);
  if (ensured.status !== "ready") {
    return ensured;
  }

  const selectedSources = Object.values(ensured.collection.sources).filter(
    (source) => source.status === "pending" && (input.sourceIds === undefined || input.sourceIds.includes(source.sourceId))
  );
  const capturedSources: SourceRecord[] = [];
  const timestamp = dependencies.now();

  for (const source of selectedSources) {
    capturedSources.push(await captureOneSource(dependencies, ensured.projectPath, source, timestamp));
  }

  const collection: SourceCollection = {
    ...ensured.collection,
    sources: {
      ...ensured.collection.sources,
      ...Object.fromEntries(capturedSources.map((source) => [source.sourceId, source]))
    },
    updatedAt: timestamp
  };
  const saved = await saveSourceCollection(dependencies, input.projectId, ensured.projectPath, collection);
  if (saved.status !== "ready") {
    return saved;
  }

  return {
    status: "captured",
    sources: capturedSources,
    collection
  };
}

async function retrySource(
  dependencies: SourceDiscoveryCaptureDependencies,
  input: RetrySourceInput
): Promise<RetrySourceResult> {
  const ensured = await ensureSourceCollection(dependencies, input);
  if (ensured.status !== "ready") {
    return ensured;
  }

  const source = ensured.collection.sources[input.sourceId];
  if (source === undefined) {
    return {
      status: "source-not-found",
      sourceId: input.sourceId
    };
  }

  const timestamp = dependencies.now();
  const retriedSource = {
    ...(await captureOneSource(dependencies, ensured.projectPath, source, timestamp)),
    captureAttempts: [
      ...(source.captureAttempts ?? []),
      {
        attemptedAt: timestamp
      }
    ]
  };
  const collection: SourceCollection = {
    ...ensured.collection,
    sources: {
      ...ensured.collection.sources,
      [input.sourceId]: retriedSource
    },
    updatedAt: timestamp
  };
  const saved = await saveSourceCollection(dependencies, input.projectId, ensured.projectPath, collection);
  if (saved.status !== "ready") {
    return saved;
  }

  return {
    status: "retried",
    source: retriedSource,
    collection
  };
}

async function attachFallback(
  dependencies: SourceDiscoveryCaptureDependencies,
  input: AttachSourceFallbackInput
): Promise<SourceUpdateResult> {
  return updateSource(dependencies, input, async (source, context) => {
    if (input.kind === "pasted-text") {
      const content = `${input.text}\n`;
      const artifact = await writeTextArtifact({
        projectPath: context.projectPath,
        path: `sources/content/${source.sourceId}-fallback.md`,
        artifactId: `${source.sourceId}-fallback-content`,
        kind: "content",
        content,
        timestamp: context.timestamp
      });
      return {
        ...source,
        status: "ready",
        artifacts: [artifact],
        issues: [],
        updatedAt: context.timestamp
      };
    }

    const artifact = await writeBinaryArtifact({
      projectPath: context.projectPath,
      path: `sources/screenshots/${source.sourceId}-fallback.png`,
      artifactId: `${source.sourceId}-fallback-screenshot`,
      kind: "screenshot",
      data: input.data,
      timestamp: context.timestamp
    });
    return {
      ...source,
      status: "partial",
      artifacts: [artifact],
      issues: [
        createSourceIssue({
          code: "partial",
          message: "Manual screenshot fallback attached.",
          actions: ["retry", "remove", "paste-text", "continue-without-source"],
          timestamp: context.timestamp
        })
      ],
      updatedAt: context.timestamp
    };
  });
}

async function updateSource(
  dependencies: SourceDiscoveryCaptureDependencies,
  input: SourceMutationInput,
  update: (
    source: SourceRecord,
    context: { readonly timestamp: string; readonly projectPath: string }
  ) => SourceRecord | Promise<SourceRecord>
): Promise<SourceUpdateResult> {
  const ensured = await ensureSourceCollection(dependencies, input);
  if (ensured.status !== "ready") {
    return ensured;
  }

  const source = ensured.collection.sources[input.sourceId];
  if (source === undefined) {
    return {
      status: "source-not-found",
      sourceId: input.sourceId
    };
  }

  const timestamp = dependencies.now();
  const updatedSource = await update(source, {
    timestamp,
    projectPath: ensured.projectPath
  });
  // An idempotent transition preserves audit timestamps and approval currency.
  if (updatedSource === source) {
    return { status: "updated", source, collection: ensured.collection };
  }
  const collection: SourceCollection = {
    ...ensured.collection,
    sources: {
      ...ensured.collection.sources,
      [input.sourceId]: updatedSource
    },
    updatedAt: timestamp
  };
  const saved = await saveSourceCollection(dependencies, input.projectId, ensured.projectPath, collection);
  if (saved.status !== "ready") {
    return saved;
  }

  return {
    status: "updated",
    source: updatedSource,
    collection
  };
}

async function readReadiness(
  dependencies: SourceDiscoveryCaptureDependencies,
  input: SourceProjectInput
): Promise<ReadSourceReadinessResult> {
  const ensured = await ensureSourceCollection(dependencies, input);
  if (ensured.status !== "ready") {
    return ensured;
  }

  return {
    status: "ready",
    readiness: calculateSourceReadiness(ensured.collection)
  };
}

async function approveReadiness(
  dependencies: SourceDiscoveryCaptureDependencies,
  input: ApproveSourceReadinessInput
): Promise<ApproveSourceReadinessResult> {
  const ensured = await ensureSourceCollection(dependencies, input);
  if (ensured.status !== "ready") {
    return ensured;
  }

  const timestamp = dependencies.now();
  const approval: Extract<SourceReadinessApproval, { readonly status: "approved" }> = {
    status: "approved",
    collectionHash: hashCollectionForApproval(ensured.collection),
    approver: input.approver,
    approvedAt: timestamp
  };
  const collection: SourceCollection = {
    ...ensured.collection,
    approval
  };
  const saved = await saveSourceCollection(dependencies, input.projectId, ensured.projectPath, collection);
  if (saved.status !== "ready") {
    return saved;
  }

  return {
    status: "approved",
    approval,
    collection
  };
}

/** Calculates the canonical workflow readiness from a persisted collection snapshot. */
export function calculateSourceReadiness(collection: SourceCollection): SourceReadinessResult {
  const sources = Object.values(collection.sources);
  const issueBuckets: Partial<Record<SourceCaptureStatus, readonly string[]>> = {};
  for (const source of sources) {
    for (const issue of source.issues) {
      const bucket = issueBuckets[issue.code] ?? [];
      issueBuckets[issue.code] = [...bucket, source.sourceId];
    }
  }

  const ready = idsWithStatus(sources, "ready");
  const partial = [...idsWithStatus(sources, "partial"), ...idsWithStatus(sources, "pending")];
  const failed = idsWithStatus(sources, "failed");
  const duplicate = idsWithStatus(sources, "duplicate");
  const lowQuality = idsWithStatus(sources, "low-quality");
  const paywalled = idsWithStatus(sources, "paywalled");
  const blocked = idsWithStatus(sources, "blocked");

  return {
    ready,
    partial,
    failed,
    skipped: idsWithStatus(sources, "skipped"),
    removed: idsWithStatus(sources, "removed"),
    duplicate,
    lowQuality,
    paywalled,
    blocked,
    activeSourceIds: [...ready, ...partial, ...failed, ...duplicate, ...lowQuality, ...paywalled, ...blocked],
    issueBuckets,
    approval: resolveReadinessApproval(collection)
  };
}

function resolveReadinessApproval(collection: SourceCollection): SourceReadinessApproval {
  if (collection.approval === undefined) {
    return {
      status: "missing"
    };
  }

  if (collection.approval.status !== "approved") {
    return collection.approval;
  }

  const currentHash = hashCollectionForApproval(collection);
  if (collection.approval.collectionHash === currentHash) {
    return collection.approval;
  }

  return {
    status: "stale",
    approvedHash: collection.approval.collectionHash,
    currentHash
  };
}

function hashCollectionForApproval(collection: SourceCollection): string {
  return hashSourceCollectionContent(collection);
}

function idsWithStatus(sources: readonly SourceRecord[], status: SourceCaptureStatus): readonly string[] {
  return sources.filter((source) => source.status === status).map((source) => source.sourceId);
}

async function captureOneSource(
  dependencies: SourceDiscoveryCaptureDependencies,
  projectPath: string,
  source: SourceRecord,
  timestamp: string
): Promise<SourceRecord> {
  let fetched: SourceFetchResult;
  try {
    fetched = await dependencies.fetcher.fetch({
      url: source.url
    });
  } catch (error) {
    const status = sourceStatusFromError(error, "failed");
    return {
      ...source,
      status,
      issues: [
        createSourceIssue({
          code: status,
          message: errorMessage(error),
          actions: ["retry", "remove", "paste-text", "attach-screenshot", "continue-without-source"],
          timestamp
        })
      ],
      updatedAt: timestamp
    };
  }

  let extracted: SourceExtractionResult;
  try {
    extracted = await dependencies.extractor.extract({
      url: fetched.finalUrl,
      html: fetched.html
    });
  } catch (error) {
    return {
      ...source,
      status: "partial",
      attribution: {
        originalUrl: source.url,
        resolvedUrl: fetched.finalUrl,
        ...(source.title === undefined ? {} : { title: source.title }),
        fetchedAt: fetched.fetchedAt,
        origin: source.origin
      },
      issues: [
        createSourceIssue({
          code: "partial",
          message: errorMessage(error),
          actions: ["retry", "remove", "paste-text", "attach-screenshot", "continue-without-source"],
          timestamp
        })
      ],
      updatedAt: timestamp
    };
  }

  const metadata = {
    originalUrl: source.url,
    resolvedUrl: fetched.finalUrl,
    ...((extracted.title ?? source.title) === undefined ? {} : { title: extracted.title ?? source.title }),
    ...(extracted.publisher === undefined ? {} : { publisher: extracted.publisher }),
    fetchedAt: fetched.fetchedAt,
    origin: source.origin
  };
  if (isLowQualityText(extracted.text)) {
    return {
      ...source,
      title: extracted.title ?? source.title,
      status: "low-quality",
      attribution: metadata,
      issues: [
        createSourceIssue({
          code: "low-quality",
          message: "Source content is too short for downstream use.",
          actions: ["retry", "remove", "paste-text", "attach-screenshot", "continue-without-source"],
          timestamp
        })
      ],
      updatedAt: timestamp
    };
  }

  const contentText = `${extracted.text}\n`;
  const metadataText = `${JSON.stringify(sortJsonValue(metadata), null, 2)}\n`;
  const artifacts: SourceArtifactReference[] = [
    await writeTextArtifact({
      projectPath,
      path: `sources/content/${source.sourceId}.md`,
      artifactId: `${source.sourceId}-content`,
      kind: "content",
      content: contentText,
      timestamp
    }),
    await writeTextArtifact({
      projectPath,
      path: `sources/metadata/${source.sourceId}.json`,
      artifactId: `${source.sourceId}-metadata`,
      kind: "metadata",
      content: metadataText,
      timestamp
    })
  ];

  if (dependencies.screenshotter === undefined) {
    return {
      ...source,
      title: extracted.title ?? source.title,
      status: "ready",
      attribution: metadata,
      artifacts,
      updatedAt: timestamp
    };
  }

  try {
    const screenshot = await dependencies.screenshotter.capture({
      url: fetched.finalUrl
    });
    artifacts.push(
      await writeBinaryArtifact({
        projectPath,
        path: `sources/screenshots/${source.sourceId}.png`,
        artifactId: `${source.sourceId}-screenshot`,
        kind: "screenshot",
        data: screenshot.data,
        timestamp
      })
    );
  } catch (error) {
    return {
      ...source,
      title: extracted.title ?? source.title,
      status: "partial",
      attribution: metadata,
      artifacts,
      issues: [
        createSourceIssue({
          code: "partial",
          message: errorMessage(error),
          actions: ["retry", "remove", "attach-screenshot", "continue-without-source"],
          timestamp
        })
      ],
      updatedAt: timestamp
    };
  }

  return {
    ...source,
    title: extracted.title ?? source.title,
    status: "ready",
    attribution: metadata,
    artifacts,
    updatedAt: timestamp
  };
}

async function runDiscoveryProvider(
  providerId: ProviderId,
  run: () => Promise<readonly SourceDiscoveryCandidate[]>
): Promise<
  | { readonly status: "candidates"; readonly candidates: readonly SourceDiscoveryCandidate[] }
  | { readonly status: "discovery-failed"; readonly providerId: ProviderId; readonly message: string }
> {
  try {
    return {
      status: "candidates",
      candidates: await run()
    };
  } catch (error) {
    return {
      status: "discovery-failed",
      providerId,
      message: errorMessage(error)
    };
  }
}

function createDiscoveredSourceRecord(input: {
  readonly sourceId: string;
  readonly url: string;
  readonly title?: string;
  readonly providerId: ProviderId;
  readonly query: string;
  readonly timestamp: string;
}): SourceRecord {
  return {
    sourceId: input.sourceId,
    url: input.url,
    normalizedUrl: normalizeSourceUrl(input.url),
    ...(input.title === undefined ? {} : { title: input.title }),
    origin: {
      kind: "provider",
      providerId: input.providerId,
      query: input.query
    },
    status: "pending",
    issues: [],
    artifacts: [],
    createdAt: input.timestamp,
    updatedAt: input.timestamp
  };
}

function createSourceIssue(input: {
  readonly code: SourceIssue["code"];
  readonly message: string;
  readonly actions: SourceIssue["actions"];
  readonly timestamp: string;
}): SourceIssue {
  return {
    code: input.code,
    message: input.message,
    actions: input.actions,
    recordedAt: input.timestamp
  };
}

async function writeTextArtifact(input: {
  readonly projectPath: string;
  readonly path: string;
  readonly artifactId: string;
  readonly kind: "content" | "metadata";
  readonly content: string;
  readonly timestamp: string;
}) {
  const absolutePath = join(input.projectPath, input.path);
  await mkdir(dirname(absolutePath), { recursive: true });
  await writeFile(absolutePath, input.content, "utf8");
  return {
    artifactId: input.artifactId,
    kind: input.kind,
    path: input.path,
    hash: hashText(input.content),
    createdAt: input.timestamp
  };
}

async function writeBinaryArtifact(input: {
  readonly projectPath: string;
  readonly path: string;
  readonly artifactId: string;
  readonly kind: "screenshot";
  readonly data: Uint8Array;
  readonly timestamp: string;
}) {
  const absolutePath = join(input.projectPath, input.path);
  await mkdir(dirname(absolutePath), { recursive: true });
  await writeFile(absolutePath, input.data);
  return {
    artifactId: input.artifactId,
    kind: input.kind,
    path: input.path,
    hash: hashBytes(input.data),
    createdAt: input.timestamp
  };
}

function hashBytes(value: Uint8Array): string {
  return `sha256:${createHash("sha256").update(value).digest("hex")}`;
}

type JsonValue = null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue };

function sortJsonValue(value: unknown): JsonValue {
  if (value === null || typeof value === "boolean" || typeof value === "number" || typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => sortJsonValue(item));
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, nested]) => nested !== undefined)
      .sort(([left], [right]) => left.localeCompare(right));
    return Object.fromEntries(entries.map(([key, nested]) => [key, sortJsonValue(nested)]));
  }

  return null;
}

async function saveSourceCollection(
  dependencies: SourceDiscoveryCaptureDependencies,
  projectId: string,
  projectPath: string,
  collection: SourceCollection
): Promise<EnsureSourceCollectionResult> {
  await writeFile(join(projectPath, sourceCollectionPath), serializeSourceCollection(collection), "utf8");
  if (dependencies.workspace.registerArtifact === undefined) {
    return {
      status: "dependency-missing",
      dependency: "workspace.registerArtifact"
    };
  }

  const registered = await runWorkspaceDependency("workspace.registerArtifact", () =>
    dependencies.workspace.registerArtifact!({
      projectId,
      stageId: sourceStageId,
      artifactId: sourceCollectionArtifactId,
      path: sourceCollectionPath,
      type: sourceCollectionArtifactType
    })
  );
  if (registered.status === "dependency-failed") {
    return registered;
  }

  if (registered.status !== "registered") {
    return {
      status: "not-found",
      projectId
    };
  }

  return {
    status: "ready",
    projectPath,
    path: sourceCollectionPath,
    collection,
    manifest: registered.manifest
  };
}

function normalizeSourceUrl(url: string): string {
  const parsed = new URL(url);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("unsupported source URL protocol");
  }
  parsed.hash = "";
  parsed.hostname = parsed.hostname.toLowerCase();
  return parsed.toString();
}

function tryNormalizeSourceUrl(url: string): string | undefined {
  try {
    return normalizeSourceUrl(url);
  } catch {
    return undefined;
  }
}

function sourceStatusFromError(error: unknown, fallback: SourceCaptureStatus): SourceCaptureStatus {
  if (
    typeof error === "object" &&
    error !== null &&
    "sourceStatus" in error &&
    (error.sourceStatus === "blocked" || error.sourceStatus === "paywalled")
  ) {
    return error.sourceStatus;
  }

  return fallback;
}

function isLowQualityText(text: string): boolean {
  return text.trim().length < 20;
}

/** Reads existing source evidence without discovery providers, initialization or registration. */
export async function readProjectSourceCollection(dependencies: { readonly workspace: Pick<WorkspaceService, "loadProject"> }, input: SourceProjectInput) {
  const loaded = await dependencies.workspace.loadProject(input);
  return loaded.status === "loaded" ? readSourceCollection(join(loaded.snapshot.projectPath, sourceCollectionPath)) : { status: "missing" as const };
}

async function readSourceCollection(
  collectionPath: string
): Promise<
  | { readonly status: "ready"; readonly collection: SourceCollection }
  | { readonly status: "missing" }
  | { readonly status: "invalid"; readonly issues: readonly string[] }
> {
  try {
    const parsed = JSON.parse(await readFile(collectionPath, "utf8")) as unknown;
    const validation = validateSourceCollection(parsed);
    if (!validation.valid) {
      return {
        status: "invalid",
        issues: validation.issues
      };
    }

    return {
      status: "ready",
      collection: validation.collection
    };
  } catch (error) {
    if (isFileNotFound(error)) {
      return {
        status: "missing"
      };
    }

    if (error instanceof SyntaxError) {
      return {
        status: "invalid",
        issues: ["source collection must be valid JSON"]
      };
    }

    throw error;
  }
}

function createEmptySourceCollection(projectId: string, timestamp: string): SourceCollection {
  return {
    schemaVersion: 1,
    projectId,
    sources: {},
    createdAt: timestamp,
    updatedAt: timestamp
  };
}

function isFileNotFound(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT";
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "dependency failed";
}

function notImplemented(operation: string): () => Promise<SourceOperationNotImplementedResult> {
  return async () => ({
    status: "not-implemented",
    operation
  });
}
