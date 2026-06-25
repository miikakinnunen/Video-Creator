/**
 * Owns the versioned manifest data contract for local video projects. It does
 * not read or write project files; filesystem code is responsible for
 * persistence.
 */

/** Current manifest schema version supported by this implementation slice. */
export const manifestSchemaVersion = 1;

/** Status values a workflow stage may persist in project metadata. */
export const stageStatuses = ["ready", "blocked", "in-progress", "completed", "failed", "stale"] as const;

/** Recovery options shown to callers when active project metadata cannot load. */
export const manifestRecoveryOptions = ["repair", "import-backup", "create-repaired-copy"] as const;

/** Recovery options available when no active metadata file exists. */
export const missingManifestRecoveryOptions = ["import-backup", "create-repaired-copy"] as const;

/** Supported source kinds that can create a local video project. */
export type ProjectSourceKind = "topic" | "recent-news";

/** Persisted state value for one workflow stage. */
export type StageStatus = (typeof stageStatuses)[number];

/** Guided operation a caller can offer when project metadata is unavailable. */
export type ManifestRecoveryOption =
  | (typeof manifestRecoveryOptions)[number]
  | (typeof missingManifestRecoveryOptions)[number];

/** Explains why a manifest could not become loaded project state. */
export type ManifestInvalidReason =
  | "missing-metadata"
  | "malformed-metadata"
  | "unsupported-schema-version"
  | "invalid-schema";

/** Original user intent that created a project. */
export interface ProjectSource {
  /** Whether the source came from a broad topic or a recent-news query. */
  readonly kind: ProjectSourceKind;
  /** The exact topic or query text supplied by the caller. */
  readonly value: string;
}

/** Issue metadata stored when a stage is blocked or failed. */
export interface StageIssue {
  /** Machine-readable issue code for UI and automation decisions. */
  readonly code: string;
  /** Human-readable issue detail suitable for project inspection. */
  readonly message: string;
}

/** Stale-state cause recorded when upstream work invalidates this stage. */
export interface StaleCause {
  /** Upstream artifact that caused this stage to become stale. */
  readonly artifactId: string;
  /** Upstream stage that produced the stale-causing artifact. */
  readonly stageId: string;
  /** Artifact version observed when the stale state was recorded. */
  readonly artifactVersion: number;
  /** Artifact hash observed when the stale state was recorded. */
  readonly artifactHash: string;
}

/** Persisted state for one workflow stage in the manifest. */
export interface ProjectStage {
  /** Current workflow status for this stage. */
  readonly status: StageStatus;
  /** ISO timestamp for the latest stage update. */
  readonly updatedAt: string;
  /** Optional issue detail used by blocked or failed stages. */
  readonly issue?: StageIssue;
  /** Optional stale causes that explain invalidated downstream work. */
  readonly staleCauses?: readonly StaleCause[];
}

/** Persisted reference to an artifact file associated with a stage. */
export interface ArtifactReference {
  /** Stable identifier that survives content version updates. */
  readonly artifactId: string;
  /** Stage that produced or owns the artifact. */
  readonly stageId: string;
  /** Project-relative path to the artifact file. */
  readonly path: string;
  /** Domain-specific artifact type, such as research or storyboard. */
  readonly type: string;
  /** Monotonic artifact version controlled by the workspace service. */
  readonly version: number;
  /** Content hash recorded at registration time. */
  readonly hash: string;
  /** ISO timestamp when the artifact reference was first created. */
  readonly createdAt: string;
  /** ISO timestamp when the artifact reference was last updated. */
  readonly updatedAt: string;
}

/** Persisted reference to an approval for a specific artifact version. */
export interface ApprovalReference {
  /** Stable identifier for the approval record. */
  readonly approvalId: string;
  /** Workflow stage where the approval was made. */
  readonly stageId: string;
  /** Approved artifact identifier. */
  readonly artifactId: string;
  /** Approved artifact version. */
  readonly artifactVersion: number;
  /** Approved artifact content hash. */
  readonly artifactHash: string;
  /** Human or agent that recorded the approval. */
  readonly approver: string;
  /** ISO timestamp when approval was recorded. */
  readonly approvedAt: string;
  /** Optional operator notes stored with the approval. */
  readonly notes?: string;
}

/** Versioned manifest persisted inside each project folder. */
export interface ProjectManifest {
  /** Explicit schema version for migration and compatibility checks. */
  readonly schemaVersion: typeof manifestSchemaVersion;
  /** Stable project identifier independent of folder name. */
  readonly projectId: string;
  /** Human-readable title shown in project discovery. */
  readonly title: string;
  /** Original topic or recent-news query that created the project. */
  readonly source: ProjectSource;
  /** Monotonic manifest version incremented by workspace mutations. */
  readonly manifestVersion: number;
  /** ISO timestamp when the project was created. */
  readonly createdAt: string;
  /** ISO timestamp when the manifest was last updated. */
  readonly updatedAt: string;
  /** Stage state keyed by stable stage identifier. */
  readonly stages: Record<string, ProjectStage>;
  /** Artifact references keyed by stable artifact identifier. */
  readonly artifacts: Record<string, ArtifactReference>;
  /** Approval references keyed by stable approval identifier. */
  readonly approvals: Record<string, ApprovalReference>;
}

/** Successful runtime validation result. */
export interface ManifestValidationSuccess {
  /** Discriminant indicating the manifest is safe to load. */
  readonly valid: true;
  /** Validated manifest with the supported schema version. */
  readonly manifest: ProjectManifest;
}

/** Failed runtime validation result. */
export interface ManifestValidationFailure {
  /** Discriminant indicating the manifest must not be loaded. */
  readonly valid: false;
  /** Machine-readable validation reason. */
  readonly reason: Exclude<ManifestInvalidReason, "missing-metadata" | "malformed-metadata">;
  /** Field-level validation messages useful for diagnostics. */
  readonly issues: readonly string[];
  /** Recovery options callers can present to the operator. */
  readonly recoveryOptions: readonly ManifestRecoveryOption[];
}

/** Runtime validation result for manifest-shaped values. */
export type ManifestValidationResult = ManifestValidationSuccess | ManifestValidationFailure;

/**
 * Validates an unknown value as a supported project manifest.
 *
 * @param value - Parsed JSON value to validate.
 * @returns A loaded manifest or structured recovery-oriented errors.
 */
export function validateProjectManifest(value: unknown): ManifestValidationResult {
  if (!isRecord(value)) {
    return invalid("invalid-schema", ["manifest must be an object"]);
  }

  if (value.schemaVersion !== manifestSchemaVersion) {
    return invalid("unsupported-schema-version", ["schemaVersion must be 1"]);
  }

  const issues: string[] = [];
  requireString(value, "projectId", issues);
  requireString(value, "title", issues);
  requirePositiveInteger(value, "manifestVersion", issues);
  requireIsoTimestamp(value, "createdAt", issues);
  requireIsoTimestamp(value, "updatedAt", issues);
  validateSource(value.source, issues);
  validateStages(value.stages, issues);
  validateArtifacts(value.artifacts, issues);
  validateApprovals(value.approvals, issues);

  if (issues.length > 0) {
    return invalid("invalid-schema", issues);
  }

  return {
    valid: true,
    manifest: value as unknown as ProjectManifest
  };
}

function invalid(
  reason: ManifestValidationFailure["reason"],
  issues: readonly string[]
): ManifestValidationFailure {
  return {
    valid: false,
    reason,
    issues,
    recoveryOptions: manifestRecoveryOptions
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireString(record: Record<string, unknown>, field: string, issues: string[]): void {
  if (typeof record[field] !== "string" || record[field].length === 0) {
    issues.push(`${field} must be a non-empty string`);
  }
}

function requirePositiveInteger(record: Record<string, unknown>, field: string, issues: string[]): void {
  if (!Number.isInteger(record[field]) || Number(record[field]) < 1) {
    issues.push(`${field} must be a positive integer`);
  }
}

function requireIsoTimestamp(record: Record<string, unknown>, field: string, issues: string[]): void {
  const value = record[field];
  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
    issues.push(`${field} must be an ISO timestamp`);
  }
}

function validateSource(value: unknown, issues: string[]): void {
  if (!isRecord(value)) {
    issues.push("source must be an object");
    return;
  }

  if (value.kind !== "topic" && value.kind !== "recent-news") {
    issues.push("source.kind must be topic or recent-news");
  }
  requireString(value, "value", issues);
}

function validateStages(value: unknown, issues: string[]): void {
  if (!isRecord(value)) {
    issues.push("stages must be an object");
    return;
  }

  for (const [stageId, stage] of Object.entries(value)) {
    if (!isRecord(stage)) {
      issues.push(`stages.${stageId} must be an object`);
      continue;
    }

    if (!stageStatuses.includes(stage.status as StageStatus)) {
      issues.push(`stages.${stageId}.status must be a supported stage status`);
    }
    requireIsoTimestamp(stage, "updatedAt", issues);
  }
}

function validateArtifacts(value: unknown, issues: string[]): void {
  if (!isRecord(value)) {
    issues.push("artifacts must be an object");
    return;
  }

  for (const [artifactId, artifact] of Object.entries(value)) {
    if (!isRecord(artifact)) {
      issues.push(`artifacts.${artifactId} must be an object`);
      continue;
    }

    for (const field of ["artifactId", "stageId", "path", "type", "hash", "createdAt", "updatedAt"]) {
      requireString(artifact, field, issues);
    }
    requirePositiveInteger(artifact, "version", issues);
  }
}

function validateApprovals(value: unknown, issues: string[]): void {
  if (!isRecord(value)) {
    issues.push("approvals must be an object");
    return;
  }

  for (const [approvalId, approval] of Object.entries(value)) {
    if (!isRecord(approval)) {
      issues.push(`approvals.${approvalId} must be an object`);
      continue;
    }

    for (const field of ["approvalId", "stageId", "artifactId", "artifactHash", "approver", "approvedAt"]) {
      requireString(approval, field, issues);
    }
    requirePositiveInteger(approval, "artifactVersion", issues);
  }
}
