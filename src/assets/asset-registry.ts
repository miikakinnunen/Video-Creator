/**
 * Owns runtime validation, serialization, and hashing for project-local asset
 * registry artifacts. It does not read or write files, inspect media
 * references, mutate workspace manifests, or decide legal rights.
 */
import { hashText } from "../schemas/manifest-serialization.js";
import {
  approvalStatuses,
  assetRegistrySchemaVersion,
  assetTypes,
  rightsStatuses,
  warningCodes
} from "./index.js";
import type { ApprovalStatus, AssetRegistry, AssetType, RightsStatus, WarningCode } from "./index.js";

/** Successful runtime validation result for an asset registry artifact. */
export interface AssetRegistryValidationSuccess {
  /** Discriminant indicating the asset registry is safe to load. */
  readonly valid: true;
  /** Validated asset registry with the supported schema version. */
  readonly registry: AssetRegistry;
}

/** Failed runtime validation result for an asset registry artifact. */
export interface AssetRegistryValidationFailure {
  /** Discriminant indicating the asset registry must not be loaded. */
  readonly valid: false;
  /** Machine-readable validation reason. */
  readonly reason: "unsupported-schema-version" | "invalid-schema";
  /** Field-level validation messages useful for diagnostics. */
  readonly issues: readonly string[];
}

/** Runtime validation result for asset registry-shaped values. */
export type AssetRegistryValidationResult = AssetRegistryValidationSuccess | AssetRegistryValidationFailure;

/**
 * Validates an unknown value as a supported asset registry.
 *
 * @param value - Parsed JSON value to validate.
 * @returns A validated registry or structured schema issues.
 */
export function validateAssetRegistry(value: unknown): AssetRegistryValidationResult {
  if (!isRecord(value)) {
    return invalid("invalid-schema", ["asset registry must be an object"]);
  }

  if (value.schemaVersion !== assetRegistrySchemaVersion) {
    return invalid("unsupported-schema-version", ["schemaVersion must be 1"]);
  }

  const issues: string[] = [];
  requireString(value, "projectId", issues);
  requireIsoTimestamp(value, "createdAt", issues);
  requireIsoTimestamp(value, "updatedAt", issues);
  validateAssets(value.assets, issues);

  if (issues.length > 0) {
    return invalid("invalid-schema", issues);
  }

  return {
    valid: true,
    registry: value as unknown as AssetRegistry
  };
}

/**
 * Serializes an asset registry with deterministic object key ordering.
 *
 * @param registry - Asset registry value to serialize.
 * @returns Pretty-printed JSON ending with a newline for inspectable files.
 */
export function serializeAssetRegistry(registry: AssetRegistry): string {
  return `${JSON.stringify(sortJsonValue(registry), null, 2)}\n`;
}

/**
 * Computes a stable SHA-256 hash for an asset registry.
 *
 * @param registry - Asset registry value to hash.
 * @returns Hash string prefixed with the hash algorithm.
 */
export function hashAssetRegistry(registry: AssetRegistry): string {
  return hashText(serializeAssetRegistry(registry));
}

function invalid(
  reason: AssetRegistryValidationFailure["reason"],
  issues: readonly string[]
): AssetRegistryValidationFailure {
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

function requireOptionalString(record: Record<string, unknown>, field: string, issues: string[], prefix = ""): void {
  if (record[field] !== undefined && (typeof record[field] !== "string" || record[field].length === 0)) {
    issues.push(`${prefix}${field} must be a non-empty string when supplied`);
  }
}

function requireIsoTimestamp(record: Record<string, unknown>, field: string, issues: string[], prefix = ""): void {
  const value = record[field];
  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
    issues.push(`${prefix}${field} must be an ISO timestamp`);
  }
}

function validateAssets(value: unknown, issues: string[]): void {
  if (!isRecord(value)) {
    issues.push("assets must be an object");
    return;
  }

  for (const [assetId, asset] of Object.entries(value)) {
    const prefix = `assets.${assetId}.`;
    if (!isRecord(asset)) {
      issues.push(`${prefix.slice(0, -1)} must be an object`);
      continue;
    }

    requireString(asset, "assetId", issues, prefix);
    if (!assetTypes.includes(asset.type as AssetType)) {
      issues.push(`${prefix}type must be a supported asset type`);
    }
    validateReference(asset.reference, issues, `${prefix}reference.`);
    validateOptionalSourceReference(asset.sourceReference, issues, `${prefix}sourceReference.`);
    validateOptionalAttribution(asset.attribution, issues, `${prefix}attribution.`);
    if (!rightsStatuses.includes(asset.rightsStatus as RightsStatus)) {
      issues.push(`${prefix}rightsStatus must be a supported rights status`);
    }
    requireOptionalString(asset, "rightsNotes", issues, prefix);
    if (!approvalStatuses.includes(asset.approvalStatus as ApprovalStatus)) {
      issues.push(`${prefix}approvalStatus must be a supported approval status`);
    }
    if (asset.clipLengthSeconds !== undefined && !isNonNegativeNumber(asset.clipLengthSeconds)) {
      issues.push(`${prefix}clipLengthSeconds must be a non-negative number when supplied`);
    }
    validateWarnings(asset.warnings, issues, prefix);
    requireIsoTimestamp(asset, "createdAt", issues, prefix);
    requireIsoTimestamp(asset, "updatedAt", issues, prefix);
  }
}

function validateReference(value: unknown, issues: string[], prefix: string): void {
  if (!isRecord(value)) {
    issues.push(`${prefix.slice(0, -1)} must be an object`);
    return;
  }

  if (value.kind !== "project-file") {
    issues.push(`${prefix}kind must be project-file`);
  }
  requireString(value, "path", issues, prefix);
}

function validateOptionalSourceReference(value: unknown, issues: string[], prefix: string): void {
  if (value === undefined) {
    return;
  }

  if (!isRecord(value)) {
    issues.push(`${prefix.slice(0, -1)} must be an object`);
    return;
  }

  requireOptionalString(value, "sourceId", issues, prefix);
  requireOptionalString(value, "url", issues, prefix);
  requireOptionalString(value, "title", issues, prefix);
  requireOptionalString(value, "publisher", issues, prefix);
}

function validateOptionalAttribution(value: unknown, issues: string[], prefix: string): void {
  if (value === undefined) {
    return;
  }

  if (!isRecord(value)) {
    issues.push(`${prefix.slice(0, -1)} must be an object`);
    return;
  }

  requireOptionalString(value, "text", issues, prefix);
  requireOptionalString(value, "url", issues, prefix);
  requireOptionalString(value, "license", issues, prefix);
  requireOptionalString(value, "licenseUrl", issues, prefix);
}

function validateWarnings(value: unknown, issues: string[], prefix: string): void {
  if (!Array.isArray(value)) {
    issues.push(`${prefix}warnings must be an array`);
    return;
  }

  value.forEach((warning, index) => {
    const warningPrefix = `${prefix}warnings.${index}.`;
    if (!isRecord(warning)) {
      issues.push(`${warningPrefix.slice(0, -1)} must be an object`);
      return;
    }
    if (!warningCodes.includes(warning.code as WarningCode)) {
      issues.push(`${warningPrefix}code must be a supported warning code`);
    }
    requireString(warning, "assetId", issues, warningPrefix);
    requireString(warning, "message", issues, warningPrefix);
    if (warning.severity !== "warning") {
      issues.push(`${warningPrefix}severity must be warning`);
    }
  });
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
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
