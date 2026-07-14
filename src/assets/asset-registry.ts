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
import type { ApprovalStatus, AssetRecord, AssetRegistry, AssetType, RightsStatus, WarningCode } from "./index.js";

/** Readable schema-1 record retained for guided identity inspection. */
export type LegacyAssetRecord = Omit<AssetRecord, "contentHash" | "byteSize" | "mediaType" | "intendedUsages">;

/** Readable schema-1 registry retained without fabricating frozen identity. */
export type LegacyAssetRegistry = Omit<AssetRegistry, "schemaVersion" | "assets"> & {
  readonly schemaVersion: 1;
  readonly assets: Record<string, LegacyAssetRecord>;
};

/** Result of inspecting a current or supported legacy registry value. */
export type AssetRegistryInspectionResult =
  | { readonly status: "current"; readonly registry: AssetRegistry }
  | {
      readonly status: "inspection-required";
      readonly registry: LegacyAssetRegistry;
      readonly assets: readonly {
        readonly assetId: string;
        readonly reference: LegacyAssetRecord["reference"];
        readonly status: "inspection-required";
      }[];
    }
  | { readonly status: "invalid"; readonly issues: readonly string[] };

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
    return invalid("unsupported-schema-version", [`schemaVersion must be ${assetRegistrySchemaVersion}`]);
  }

  const issues: string[] = [];
  requireString(value, "projectId", issues);
  requireIsoTimestamp(value, "createdAt", issues);
  requireIsoTimestamp(value, "updatedAt", issues);
  validateAssets(value.assets, issues, true);

  if (issues.length > 0) {
    return invalid("invalid-schema", issues);
  }

  return {
    valid: true,
    registry: value as unknown as AssetRegistry
  };
}

/**
 * Inspects current and schema-1 registry values without treating legacy
 * records as verified render identities.
 */
export function inspectAssetRegistry(value: unknown): AssetRegistryInspectionResult {
  if (!isRecord(value)) {
    return { status: "invalid", issues: ["asset registry must be an object"] };
  }
  if (value.schemaVersion === assetRegistrySchemaVersion) {
    const current = validateAssetRegistry(value);
    return current.valid
      ? { status: "current", registry: current.registry }
      : { status: "invalid", issues: current.issues };
  }
  if (value.schemaVersion !== 1) {
    return { status: "invalid", issues: ["schemaVersion must be 1 or 2"] };
  }

  const issues: string[] = [];
  requireString(value, "projectId", issues);
  requireIsoTimestamp(value, "createdAt", issues);
  requireIsoTimestamp(value, "updatedAt", issues);
  validateAssets(value.assets, issues, false);
  if (issues.length > 0 || !isRecord(value.assets)) {
    return { status: "invalid", issues };
  }

  const registry = value as unknown as LegacyAssetRegistry;
  return {
    status: "inspection-required",
    registry,
    assets: Object.values(registry.assets).map((asset) => ({
      assetId: asset.assetId,
      reference: asset.reference,
      status: "inspection-required" as const
    }))
  };
}

/**
 * Serializes an asset registry with deterministic object key ordering.
 *
 * @param registry - Asset registry value to serialize.
 * @returns Pretty-printed JSON ending with a newline for inspectable files.
 */
export function serializeAssetRegistry(registry: AssetRegistry): string {
  return `${JSON.stringify(sortJsonValue(normalizeRegistry(registry)), null, 2)}\n`;
}

function normalizeRegistry(registry: AssetRegistry): AssetRegistry {
  return {
    ...registry,
    assets: Object.fromEntries(
      Object.entries(registry.assets).map(([assetId, asset]) => [
        assetId,
        {
          ...asset,
          intendedUsages: [...asset.intendedUsages].sort((left, right) =>
            left.sceneId.localeCompare(right.sceneId) || left.requirementId.localeCompare(right.requirementId)
          )
        }
      ])
    )
  };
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

function validateAssets(value: unknown, issues: string[], frozenIdentityRequired: boolean): void {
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
    if (asset.assetId !== assetId) {
      issues.push(`${prefix}assetId must match its registry key`);
    }
    if (!assetTypes.includes(asset.type as AssetType)) {
      issues.push(`${prefix}type must be a supported asset type`);
    }
    validateReference(asset.reference, issues, `${prefix}reference.`);
    if (frozenIdentityRequired) validateFrozenIdentity(asset, issues, prefix);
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

function validateFrozenIdentity(asset: Record<string, unknown>, issues: string[], prefix: string): void {
  if (typeof asset.contentHash !== "string" || !/^sha256:[a-f0-9]{64}$/u.test(asset.contentHash)) {
    issues.push(`${prefix}contentHash must be a SHA-256 content hash`);
  }
  if (typeof asset.byteSize !== "number" || !Number.isSafeInteger(asset.byteSize) || asset.byteSize < 0) {
    issues.push(`${prefix}byteSize must be a non-negative integer`);
  }
  if (
    asset.mediaType !== undefined &&
    (typeof asset.mediaType !== "string" || !/^(?:image|video)\/[a-z0-9][a-z0-9.+-]*$/u.test(asset.mediaType))
  ) {
    issues.push(`${prefix}mediaType must be a supported image or video MIME type`);
  }
  if (!Array.isArray(asset.intendedUsages) || asset.intendedUsages.length === 0) {
    issues.push(`${prefix}intendedUsages must contain at least one usage`);
    return;
  }

  const identities = new Set<string>();
  for (const [index, usage] of asset.intendedUsages.entries()) {
    const usagePrefix = `${prefix}intendedUsages.${index}.`;
    if (!isRecord(usage)) {
      issues.push(`${usagePrefix.slice(0, -1)} must be an object`);
      continue;
    }
    requireString(usage, "sceneId", issues, usagePrefix);
    requireString(usage, "requirementId", issues, usagePrefix);
    if (typeof usage.sceneId === "string" && typeof usage.requirementId === "string") {
      const identity = `${usage.sceneId}\u0000${usage.requirementId}`;
      if (identities.has(identity)) {
        issues.push(`${prefix}intendedUsages must not contain duplicate scene/requirement usage`);
      }
      identities.add(identity);
    }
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
