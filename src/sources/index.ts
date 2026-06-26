/**
 * Owns the public source discovery and capture data contract. It does not
 * fetch pages, extract readable content, write project files, or mutate
 * workspace manifests; service modules own those behaviors.
 */

/** Current schema version for the project-local source collection artifact. */
export const sourceCollectionSchemaVersion = 1;

/** Source lifecycle states used by discovery, capture, recovery, and readiness. */
export const sourceCaptureStatuses = [
  "pending",
  "ready",
  "partial",
  "failed",
  "skipped",
  "removed",
  "duplicate",
  "low-quality",
  "paywalled",
  "blocked"
] as const;

/** Recovery actions that callers may present for failed or partial sources. */
export const sourceRecoveryActions = [
  "retry",
  "remove",
  "paste-text",
  "attach-screenshot",
  "continue-without-source"
] as const;

/** Artifact kinds a source record can reference inside the project workspace. */
export const sourceArtifactKinds = ["content", "metadata", "screenshot"] as const;

/** Persisted source lifecycle status. */
export type SourceCaptureStatus = (typeof sourceCaptureStatuses)[number];

/** Operator-facing recovery action for an issue attached to a source. */
export type SourceRecoveryAction = (typeof sourceRecoveryActions)[number];

/** Project-local artifact category referenced by a source record. */
export type SourceArtifactKind = (typeof sourceArtifactKinds)[number];

/** Describes where a source record came from before capture. */
export type SourceOrigin =
  | {
      /** Source was supplied directly by the operator or another trusted caller. */
      readonly kind: "manual";
    }
  | {
      /** Source was returned by the selected discovery provider. */
      readonly kind: "provider";
      /** Stable provider identifier that produced the candidate source. */
      readonly providerId: string;
      /** Topic or query string sent to the provider when this source was found. */
      readonly query: string;
    };

/** Project-local reference to source content, metadata, or screenshot artifacts. */
export interface SourceArtifactReference {
  /** Stable artifact identifier used inside the source collection. */
  readonly artifactId: string;
  /** Kind of source artifact this reference points to. */
  readonly kind: SourceArtifactKind;
  /** Project-relative path to the captured or fallback artifact file. */
  readonly path: string;
  /** Content hash recorded when the artifact reference was created or replaced. */
  readonly hash: string;
  /** ISO timestamp when this source artifact reference was created. */
  readonly createdAt: string;
}

/** Structured issue attached to a source during validation, capture, or recovery. */
export interface SourceIssue {
  /** Machine-readable issue code for recovery and readiness bucketing. */
  readonly code: SourceCaptureStatus;
  /** Human-readable issue detail suitable for project inspection. */
  readonly message: string;
  /** Recovery actions currently available for this issue. */
  readonly actions: readonly SourceRecoveryAction[];
  /** ISO timestamp when the issue was recorded. */
  readonly recordedAt: string;
}

/** Attribution metadata retained for captured or partially captured sources. */
export interface SourceAttribution {
  /** URL supplied by discovery or manual intake before redirects. */
  readonly originalUrl: string;
  /** Final URL after fetch redirects, when known. */
  readonly resolvedUrl?: string;
  /** Captured or discovered source title, when known. */
  readonly title?: string;
  /** Publisher, site, or host name, when known. */
  readonly publisher?: string;
  /** ISO timestamp when page fetch succeeded, when applicable. */
  readonly fetchedAt?: string;
  /** Manual or provider origin retained for downstream attribution. */
  readonly origin: SourceOrigin;
}

/** Records a capture or retry attempt timestamp for source recovery history. */
export interface SourceCaptureAttempt {
  /** ISO timestamp when the capture attempt started. */
  readonly attemptedAt: string;
}

/** Persisted source record inside the project-local source collection. */
export interface SourceRecord {
  /** Stable source identity used across source lifecycle operations. */
  readonly sourceId: string;
  /** Original URL supplied by discovery or manual intake. */
  readonly url: string;
  /** Deterministically normalized URL used for duplicate detection. */
  readonly normalizedUrl: string;
  /** Best known title from discovery, metadata, or extraction. */
  readonly title?: string;
  /** Manual or provider origin for this source. */
  readonly origin: SourceOrigin;
  /** Current capture and recovery lifecycle status. */
  readonly status: SourceCaptureStatus;
  /** Attribution metadata collected from intake or capture. */
  readonly attribution?: SourceAttribution;
  /** Structured source issues accumulated during lifecycle operations. */
  readonly issues: readonly SourceIssue[];
  /** Project-local content, metadata, and screenshot references. */
  readonly artifacts: readonly SourceArtifactReference[];
  /** Capture or retry attempts recorded for recovery and audit history. */
  readonly captureAttempts?: readonly SourceCaptureAttempt[];
  /** ISO timestamp when this source record was created. */
  readonly createdAt: string;
  /** ISO timestamp when this source record was last updated. */
  readonly updatedAt: string;
}

/** Project-local source collection artifact persisted for a single project. */
export interface SourceCollection {
  /** Explicit schema version for migration and compatibility checks. */
  readonly schemaVersion: typeof sourceCollectionSchemaVersion;
  /** Project manifest identifier this source collection belongs to. */
  readonly projectId: string;
  /** Source records keyed by stable source ID. */
  readonly sources: Record<string, SourceRecord>;
  /** Approval tied to the current collection hash, when recorded. */
  readonly approval?: SourceReadinessApproval;
  /** ISO timestamp when this collection artifact was created. */
  readonly createdAt: string;
  /** ISO timestamp when this collection artifact was last updated. */
  readonly updatedAt: string;
}

/** Approval state for the current source set used by downstream stages. */
export type SourceReadinessApproval =
  | {
      /** No source set approval has been recorded. */
      readonly status: "missing";
    }
  | {
      /** Approval matches the current source collection content hash. */
      readonly status: "approved";
      /** Hash of the approved source collection artifact. */
      readonly collectionHash: string;
      /** Human or agent that recorded approval. */
      readonly approver: string;
      /** ISO timestamp when approval was recorded. */
      readonly approvedAt: string;
    }
  | {
      /** Approval exists but no longer matches current source state. */
      readonly status: "stale";
      /** Previously approved source collection hash. */
      readonly approvedHash: string;
      /** Current source collection hash that invalidated approval. */
      readonly currentHash: string;
    };

/** Readiness buckets exposed to later AI handoff and artifact stages. */
export interface SourceReadinessResult {
  /** Source IDs ready for downstream use. */
  readonly ready: readonly string[];
  /** Source IDs with usable partial artifacts or metadata. */
  readonly partial: readonly string[];
  /** Source IDs that failed capture and need recovery or exclusion. */
  readonly failed: readonly string[];
  /** Source IDs intentionally skipped for downstream readiness. */
  readonly skipped: readonly string[];
  /** Source IDs removed from active readiness calculations. */
  readonly removed: readonly string[];
  /** Source IDs identified as duplicates of another project source. */
  readonly duplicate: readonly string[];
  /** Source IDs marked too low quality for downstream use. */
  readonly lowQuality: readonly string[];
  /** Source IDs marked as paywalled. */
  readonly paywalled: readonly string[];
  /** Source IDs marked as blocked by access or automation constraints. */
  readonly blocked: readonly string[];
  /** Source IDs that still count as active source inputs. */
  readonly activeSourceIds: readonly string[];
  /** Issue buckets keyed by source lifecycle or issue code. */
  readonly issueBuckets: Partial<Record<SourceCaptureStatus, readonly string[]>>;
  /** Approval status for this source set. */
  readonly approval: SourceReadinessApproval;
}
