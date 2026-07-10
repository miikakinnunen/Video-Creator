/**
 * Owns runtime validation, serialization, and hashing for project-local source
 * collection artifacts. It does not read or write files; source services own
 * persistence and manifest registration.
 */
import { hashText } from "../schemas/manifest-serialization.js";
import {
  sourceArtifactKinds,
  sourceCaptureStatuses,
  sourceCollectionSchemaVersion,
  sourceRecoveryActions
} from "./index.js";
import type { SourceCaptureStatus, SourceCollection } from "./index.js";

/** Successful runtime validation result for a source collection artifact. */
export interface SourceCollectionValidationSuccess {
  /** Discriminant indicating the source collection is safe to load. */
  readonly valid: true;
  /** Validated source collection with the supported schema version. */
  readonly collection: SourceCollection;
}

/** Failed runtime validation result for a source collection artifact. */
export interface SourceCollectionValidationFailure {
  /** Discriminant indicating the source collection must not be loaded. */
  readonly valid: false;
  /** Machine-readable validation reason. */
  readonly reason: "unsupported-schema-version" | "invalid-schema";
  /** Field-level validation messages useful for diagnostics. */
  readonly issues: readonly string[];
}

/** Runtime validation result for source collection-shaped values. */
export type SourceCollectionValidationResult =
  | SourceCollectionValidationSuccess
  | SourceCollectionValidationFailure;

/**
 * Validates an unknown value as a supported source collection.
 *
 * @param value - Parsed JSON value to validate.
 * @returns A validated collection or structured schema issues.
 */
export function validateSourceCollection(value: unknown): SourceCollectionValidationResult {
  if (!isRecord(value)) {
    return invalid("invalid-schema", ["source collection must be an object"]);
  }

  if (value.schemaVersion !== sourceCollectionSchemaVersion) {
    return invalid("unsupported-schema-version", ["schemaVersion must be 1"]);
  }

  const issues: string[] = [];
  requireString(value, "projectId", issues);
  requireIsoTimestamp(value, "createdAt", issues);
  requireIsoTimestamp(value, "updatedAt", issues);
  validateSources(value.sources, issues);
  validateApproval(value.approval, issues);

  if (issues.length > 0) {
    return invalid("invalid-schema", issues);
  }

  return {
    valid: true,
    collection: value as unknown as SourceCollection
  };
}

/**
 * Serializes a source collection with deterministic object key ordering.
 *
 * @param collection - Source collection value to serialize.
 * @returns Pretty-printed JSON ending with a newline for inspectable files.
 */
export function serializeSourceCollection(collection: SourceCollection): string {
  return `${JSON.stringify(sortJsonValue(collection), null, 2)}\n`;
}

/**
 * Computes a stable SHA-256 hash for a source collection.
 *
 * @param collection - Source collection value to hash.
 * @returns Hash string prefixed with the hash algorithm.
 */
export function hashSourceCollection(collection: SourceCollection): string {
  return hashText(serializeSourceCollection(collection));
}

/**
 * Computes the stable content snapshot hash used by source approvals and
 * downstream artifacts. Approval metadata is excluded so recording or
 * refreshing an approval cannot change the content snapshot being approved.
 *
 * @param collection - Source collection whose content snapshot should be hashed.
 * @returns Hash string prefixed with the hash algorithm.
 */
export function hashSourceCollectionContent(collection: SourceCollection): string {
  const { approval, ...collectionWithoutApproval } = collection;
  return hashSourceCollection(collectionWithoutApproval);
}

function invalid(
  reason: SourceCollectionValidationFailure["reason"],
  issues: readonly string[]
): SourceCollectionValidationFailure {
  return {
    valid: false,
    reason,
    issues
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireString(record: Record<string, unknown>, field: string, issues: string[], prefix = ""): void {
  if (typeof record[field] !== "string" || record[field].length === 0) {
    issues.push(`${prefix}${field} must be a non-empty string`);
  }
}

function requireIsoTimestamp(record: Record<string, unknown>, field: string, issues: string[], prefix = ""): void {
  const value = record[field];
  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
    issues.push(`${prefix}${field} must be an ISO timestamp`);
  }
}

function validateSources(value: unknown, issues: string[]): void {
  if (!isRecord(value)) {
    issues.push("sources must be an object");
    return;
  }

  for (const [sourceId, source] of Object.entries(value)) {
    const prefix = `sources.${sourceId}.`;
    if (!isRecord(source)) {
      issues.push(`${prefix.slice(0, -1)} must be an object`);
      continue;
    }

    requireString(source, "sourceId", issues, prefix);
    requireString(source, "url", issues, prefix);
    requireString(source, "normalizedUrl", issues, prefix);
    validateOrigin(source.origin, issues, `${prefix}origin.`);
    if (!sourceCaptureStatuses.includes(source.status as SourceCaptureStatus)) {
      issues.push(`${prefix}status must be a supported source status`);
    }
    validateIssueArray(source.issues, issues, prefix);
    validateArtifactArray(source.artifacts, issues, prefix);
    requireIsoTimestamp(source, "createdAt", issues, prefix);
    requireIsoTimestamp(source, "updatedAt", issues, prefix);
  }
}

function validateOrigin(value: unknown, issues: string[], prefix: string): void {
  if (!isRecord(value)) {
    issues.push(`${prefix.slice(0, -1)} must be an object`);
    return;
  }

  if (value.kind === "manual") {
    return;
  }

  if (value.kind === "provider") {
    requireString(value, "providerId", issues, prefix);
    requireString(value, "query", issues, prefix);
    return;
  }

  issues.push(`${prefix}kind must be manual or provider`);
}

function validateIssueArray(value: unknown, issues: string[], prefix: string): void {
  if (!Array.isArray(value)) {
    issues.push(`${prefix}issues must be an array`);
    return;
  }

  value.forEach((issue, index) => {
    const issuePrefix = `${prefix}issues.${index}.`;
    if (!isRecord(issue)) {
      issues.push(`${issuePrefix.slice(0, -1)} must be an object`);
      return;
    }
    if (!sourceCaptureStatuses.includes(issue.code as SourceCaptureStatus)) {
      issues.push(`${issuePrefix}code must be a supported source status`);
    }
    requireString(issue, "message", issues, issuePrefix);
    if (!Array.isArray(issue.actions) || issue.actions.some((action) => !sourceRecoveryActions.includes(action))) {
      issues.push(`${issuePrefix}actions must contain supported recovery actions`);
    }
    requireIsoTimestamp(issue, "recordedAt", issues, issuePrefix);
  });
}

function validateArtifactArray(value: unknown, issues: string[], prefix: string): void {
  if (!Array.isArray(value)) {
    issues.push(`${prefix}artifacts must be an array`);
    return;
  }

  value.forEach((artifact, index) => {
    const artifactPrefix = `${prefix}artifacts.${index}.`;
    if (!isRecord(artifact)) {
      issues.push(`${artifactPrefix.slice(0, -1)} must be an object`);
      return;
    }
    requireString(artifact, "artifactId", issues, artifactPrefix);
    if (!sourceArtifactKinds.includes(artifact.kind as (typeof sourceArtifactKinds)[number])) {
      issues.push(`${artifactPrefix}kind must be a supported source artifact kind`);
    }
    requireString(artifact, "path", issues, artifactPrefix);
    requireString(artifact, "hash", issues, artifactPrefix);
    requireIsoTimestamp(artifact, "createdAt", issues, artifactPrefix);
  });
}

function validateApproval(value: unknown, issues: string[]): void {
  if (value === undefined) {
    return;
  }

  if (!isRecord(value)) {
    issues.push("approval must be an object");
    return;
  }

  if (value.status === "missing") {
    return;
  }

  if (value.status === "approved") {
    requireString(value, "collectionHash", issues, "approval.");
    requireString(value, "approver", issues, "approval.");
    requireIsoTimestamp(value, "approvedAt", issues, "approval.");
    return;
  }

  if (value.status === "stale") {
    requireString(value, "approvedHash", issues, "approval.");
    requireString(value, "currentHash", issues, "approval.");
    return;
  }

  issues.push("approval.status must be missing, approved, or stale");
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
    const entries = Object.entries(value as Record<string, unknown>).sort(([left], [right]) =>
      left.localeCompare(right)
    );
    return Object.fromEntries(entries.map(([key, nested]) => [key, sortJsonValue(nested)]));
  }

  return null;
}
