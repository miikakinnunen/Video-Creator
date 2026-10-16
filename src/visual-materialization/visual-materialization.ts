/**
 * Owns deterministic serialization, meaningful hashing, and structural plus
 * expected-coverage validation for visual-materialization ledgers.
 */
import { hashText } from "../schemas/manifest-serialization.js";
import { isImagePresentation } from "./image-fulfillment-policy.js";
import {
  compositionDeclarationKinds,
  visualMaterializationEntryStatuses,
  visualMaterializationFulfillmentKinds,
  visualMaterializationIssueCodes,
  visualMaterializationRecoveryActions,
  visualMaterializationSchemaVersion,
  type VisualCompositionDeclaration,
  type VisualMaterializationEntry,
  type VisualMaterializationFile,
  type VisualMaterializationIssue,
  type VisualMaterializationJsonValue,
  type VisualMaterializationRequirementIdentity,
  type VisualMaterializationValidationResult,
  type VisualMaterializationVersion
} from "./index.js";

export interface ValidateVisualMaterializationOptions {
  readonly expectedRequirements?: readonly VisualMaterializationRequirementIdentity[];
  readonly previousValidVersion?: VisualMaterializationVersion;
}

export function serializeVisualMaterialization(materialization: VisualMaterializationFile): string {
  return `${JSON.stringify(canonicalMaterialization(materialization), null, 2)}\n`;
}

/** Hashes visual identity and state while excluding timestamps and persistence metadata. */
export function hashVisualMaterialization(materialization: VisualMaterializationFile): string {
  const {
    createdAt: _createdAt,
    updatedAt: _updatedAt,
    version: _version,
    versionHistory: _versionHistory,
    ...meaningful
  } = materialization;
  return hashText(`${JSON.stringify(canonicalMaterialization(meaningful), null, 2)}\n`);
}

export function hashVisualCompositionDeclaration(declaration: VisualCompositionDeclaration): string {
  return hashText(`${JSON.stringify(sortJsonValue(canonicalDeclaration(declaration)), null, 2)}\n`);
}

export function validateVisualMaterialization(
  value: unknown,
  options: ValidateVisualMaterializationOptions = {}
): VisualMaterializationValidationResult {
  if (!isRecord(value)) return invalid([{ code: "malformed-field", message: "visual materialization must be an object" }], options);

  const issues: VisualMaterializationIssue[] = [];
  if (value.schemaVersion !== visualMaterializationSchemaVersion) {
    issues.push({ code: "unsupported-schema-version", field: "schemaVersion", message: `schemaVersion must be ${visualMaterializationSchemaVersion}` });
  }
  requireString(value, "projectId", "projectId", issues);
  validateGenerator(value.generator, issues);
  validateStoryboardIdentity(value.storyboard, issues);
  validateEntries(value.entries, options.expectedRequirements, issues);
  if (value.version !== undefined) validateVersion(value.version, "version", issues);
  if (!Array.isArray(value.versionHistory)) {
    issues.push({ code: "malformed-field", field: "versionHistory", message: "versionHistory must be an array" });
  } else {
    value.versionHistory.forEach((version, index) => validateVersion(version, `versionHistory.${index}`, issues));
  }
  requireIsoTimestamp(value, "createdAt", "createdAt", issues);
  requireIsoTimestamp(value, "updatedAt", "updatedAt", issues);

  return issues.length === 0
    ? { valid: true, materialization: value as unknown as VisualMaterializationFile, issues: [] }
    : invalid(issues, options);
}

function validateGenerator(value: unknown, issues: VisualMaterializationIssue[]): void {
  if (!isRecord(value)) {
    issues.push({ code: "malformed-field", field: "generator", message: "generator identity must be an object" });
    return;
  }
  requireString(value, "service", "generator.service", issues);
  requireString(value, "version", "generator.version", issues);
}

function validateStoryboardIdentity(value: unknown, issues: VisualMaterializationIssue[]): void {
  if (!isRecord(value)) {
    issues.push({ code: "malformed-field", field: "storyboard", message: "storyboard identity must be an object" });
    return;
  }
  for (const field of ["artifactId", "artifactHash", "approvalId"] as const) requireString(value, field, `storyboard.${field}`, issues);
  requirePositiveInteger(value, "artifactVersion", "storyboard.artifactVersion", issues);
  requireIsoTimestamp(value, "approvedAt", "storyboard.approvedAt", issues);
}

function validateEntries(
  value: unknown,
  expected: readonly VisualMaterializationRequirementIdentity[] | undefined,
  issues: VisualMaterializationIssue[]
): void {
  if (!Array.isArray(value)) {
    issues.push({ code: "malformed-field", field: "entries", message: "entries must be an array" });
    return;
  }
  const sceneIds = new Set<string>();
  const requirementIds = new Set<string>();
  const entryKeys = new Set<string>();
  value.forEach((entry, index) => {
    const path = `entries.${index}`;
    if (!isRecord(entry)) {
      issues.push({ code: "malformed-field", field: path, message: "materialization entry must be an object" });
      return;
    }
    const sceneId = stringValue(entry.sceneId);
    const requirementId = stringValue(entry.requirementId);
    if (sceneId === undefined) malformedEntry(issues, entry, `${path}.sceneId`, "sceneId must be a non-empty string");
    if (requirementId === undefined) malformedEntry(issues, entry, `${path}.requirementId`, "requirementId must be a non-empty string");
    if (sceneId !== undefined && sceneIds.has(sceneId)) {
      issues.push({ code: "duplicate-scene-id", sceneId, requirementId, field: `${path}.sceneId`, message: `scene ${sceneId} has more than one materialization entry` });
    }
    if (requirementId !== undefined && requirementIds.has(requirementId)) {
      issues.push({ code: "duplicate-requirement-id", sceneId, requirementId, field: `${path}.requirementId`, message: `requirement ${requirementId} has more than one materialization entry` });
    }
    if (sceneId !== undefined) sceneIds.add(sceneId);
    if (requirementId !== undefined) requirementIds.add(requirementId);
    if (sceneId !== undefined && requirementId !== undefined) entryKeys.add(identityKey({ sceneId, requirementId }));
    validateEntry(entry, path, issues);
    validateEntryContext(entry.context, entry, `${path}.context`, issues);
  });
  if (expected === undefined) return;
  const expectedKeys = new Set(expected.map(identityKey));
  for (const identity of expected) {
    if (!entryKeys.has(identityKey(identity))) {
      issues.push({
        code: "incomplete-scene-coverage",
        sceneId: identity.sceneId,
        requirementId: identity.requirementId,
        message: `scene ${identity.sceneId} requirement ${identity.requirementId} is missing from materialization`
      });
    }
  }
  for (const entry of value) {
    if (!isRecord(entry)) continue;
    const sceneId = stringValue(entry.sceneId);
    const requirementId = stringValue(entry.requirementId);
    if (sceneId !== undefined && requirementId !== undefined && !expectedKeys.has(identityKey({ sceneId, requirementId }))) {
      issues.push({ code: "unknown-requirement", sceneId, requirementId, message: `scene ${sceneId} requirement ${requirementId} is not current` });
    }
  }
}

function validateEntryContext(
  value: unknown,
  entry: Record<string, unknown>,
  path: string,
  issues: VisualMaterializationIssue[]
): void {
  if (value === undefined) return;
  if (!isRecord(value)) {
    malformedEntry(issues, entry, path, "entry context must be an object");
    return;
  }
  for (const field of ["attributionRefs", "rightsWarningRefs", "assumptions"] as const) {
    if (!Array.isArray(value[field]) || value[field].some((item) => stringValue(item) === undefined)) {
      malformedEntry(issues, entry, `${path}.${field}`, `${field} must contain non-empty strings`);
    }
  }
}

function validateEntry(entry: Record<string, unknown>, path: string, issues: VisualMaterializationIssue[]): void {
  if (!visualMaterializationEntryStatuses.includes(entry.status as never)) {
    malformedEntry(issues, entry, `${path}.status`, "status must be fulfilled, unresolved, or failed");
    return;
  }
  if (entry.status === "fulfilled") validateFulfillment(entry.fulfillment, entry, `${path}.fulfillment`, issues);
  else validateEntryIssue(entry.issue, entry, `${path}.issue`, issues);
}

function validateFulfillment(
  value: unknown,
  entry: Record<string, unknown>,
  path: string,
  issues: VisualMaterializationIssue[]
): void {
  if (!isRecord(value)) {
    malformedEntry(issues, entry, path, "fulfilled entry requires a fulfillment object");
    return;
  }
  if (!visualMaterializationFulfillmentKinds.includes(value.kind as never)) {
    malformedEntry(issues, entry, `${path}.kind`, "fulfillment kind must be registered-asset or composition-generated");
    return;
  }
  if (value.kind === "registered-asset") {
    requireEntryString(value, "assetId", `${path}.assetId`, entry, issues);
    requireSha256(value, "contentHash", `${path}.contentHash`, entry, issues);
    if (value.presentation !== undefined && !isImagePresentation(value.presentation)) {
      malformedEntry(issues, entry, `${path}.presentation`, "image presentation must contain only fit: contain or cover");
    }
    return;
  }
  validateDeclaration(value.declaration, entry, `${path}.declaration`, issues);
  requireSha256(value, "declarationHash", `${path}.declarationHash`, entry, issues);
}

function validateDeclaration(
  value: unknown,
  entry: Record<string, unknown>,
  path: string,
  issues: VisualMaterializationIssue[]
): void {
  if (!isRecord(value)) {
    malformedEntry(issues, entry, path, "composition declaration must be an object");
    return;
  }
  requireEntryString(value, "declarationId", `${path}.declarationId`, entry, issues);
  if (!compositionDeclarationKinds.includes(value.kind as never)) malformedEntry(issues, entry, `${path}.kind`, "composition declaration kind is unsupported");
  if (!Array.isArray(value.sourceRefs)) {
    malformedEntry(issues, entry, `${path}.sourceRefs`, "sourceRefs must be an array");
  } else {
    value.sourceRefs.forEach((source, index) => {
      if (!isRecord(source) || stringValue(source.sourceId) === undefined) malformedEntry(issues, entry, `${path}.sourceRefs.${index}`, "source reference requires sourceId");
    });
  }
  if (!Array.isArray(value.dataIdentities) || value.dataIdentities.some((identity) => stringValue(identity) === undefined)) {
    malformedEntry(issues, entry, `${path}.dataIdentities`, "dataIdentities must contain non-empty strings");
  }
  if (!isRecord(value.parameters) || !isJsonValue(value.parameters)) malformedEntry(issues, entry, `${path}.parameters`, "parameters must contain JSON values");
}

function validateEntryIssue(
  value: unknown,
  entry: Record<string, unknown>,
  path: string,
  issues: VisualMaterializationIssue[]
): void {
  if (!isRecord(value)) {
    malformedEntry(issues, entry, path, "unresolved and failed entries require an issue");
    return;
  }
  if (!visualMaterializationIssueCodes.includes(value.code as never)) malformedEntry(issues, entry, `${path}.code`, "issue code is unsupported");
  requireEntryString(value, "message", `${path}.message`, entry, issues);
  if (!visualMaterializationRecoveryActions.includes(value.recovery as never)) malformedEntry(issues, entry, `${path}.recovery`, "recovery action is unsupported");
}

function validateVersion(value: unknown, path: string, issues: VisualMaterializationIssue[]): void {
  if (!isRecord(value)) {
    issues.push({ code: "malformed-field", field: path, message: `${path} must be an object` });
    return;
  }
  requirePositiveInteger(value, "version", `${path}.version`, issues);
  requireString(value, "hash", `${path}.hash`, issues);
  requireString(value, "artifactRef", `${path}.artifactRef`, issues);
  if (typeof value.active !== "boolean") issues.push({ code: "malformed-field", field: `${path}.active`, message: `${path}.active must be a boolean` });
  requireIsoTimestamp(value, "createdAt", `${path}.createdAt`, issues);
  requireIsoTimestamp(value, "updatedAt", `${path}.updatedAt`, issues);
}

function canonicalMaterialization(value: object): VisualMaterializationJsonValue {
  const record = value as Record<string, unknown>;
  const normalized = {
    ...record,
    ...(Array.isArray(record.entries)
      ? { entries: [...record.entries].sort(compareEntries).map((entry) => (isRecord(entry) ? canonicalEntry(entry) : entry)) }
      : {})
  };
  return sortJsonValue(normalized);
}

function canonicalEntry(entry: Record<string, unknown>): unknown {
  if (!isRecord(entry.fulfillment) || entry.fulfillment.kind !== "composition-generated" || !isRecord(entry.fulfillment.declaration)) return entry;
  return { ...entry, fulfillment: { ...entry.fulfillment, declaration: canonicalDeclaration(entry.fulfillment.declaration as unknown as VisualCompositionDeclaration) } };
}

function canonicalDeclaration(declaration: VisualCompositionDeclaration): VisualCompositionDeclaration {
  return {
    ...declaration,
    sourceRefs: [...declaration.sourceRefs].sort((left, right) => left.sourceId.localeCompare(right.sourceId) || (left.url ?? "").localeCompare(right.url ?? "")),
    dataIdentities: [...declaration.dataIdentities].sort()
  };
}

function compareEntries(left: unknown, right: unknown): number {
  if (!isRecord(left) || !isRecord(right)) return 0;
  return String(left.sceneId).localeCompare(String(right.sceneId)) || String(left.requirementId).localeCompare(String(right.requirementId));
}

function invalid(
  issues: readonly VisualMaterializationIssue[],
  options: ValidateVisualMaterializationOptions
): VisualMaterializationValidationResult {
  return { valid: false, issues, ...(options.previousValidVersion === undefined ? {} : { previousValidVersion: options.previousValidVersion }) };
}

function malformedEntry(issues: VisualMaterializationIssue[], entry: Record<string, unknown>, field: string, message: string): void {
  issues.push({ code: "malformed-field", field, message, sceneId: stringValue(entry.sceneId), requirementId: stringValue(entry.requirementId) });
}

function requireEntryString(record: Record<string, unknown>, key: string, field: string, entry: Record<string, unknown>, issues: VisualMaterializationIssue[]): void {
  if (stringValue(record[key]) === undefined) malformedEntry(issues, entry, field, `${field} must be a non-empty string`);
}

function requireSha256(record: Record<string, unknown>, key: string, field: string, entry: Record<string, unknown>, issues: VisualMaterializationIssue[]): void {
  if (typeof record[key] !== "string" || !/^sha256:[a-f0-9]{64}$/u.test(record[key])) malformedEntry(issues, entry, field, `${field} must be a SHA-256 hash`);
}

function requireString(record: Record<string, unknown>, key: string, field: string, issues: VisualMaterializationIssue[]): void {
  if (stringValue(record[key]) === undefined) issues.push({ code: "malformed-field", field, message: `${field} must be a non-empty string` });
}

function requirePositiveInteger(record: Record<string, unknown>, key: string, field: string, issues: VisualMaterializationIssue[]): void {
  if (typeof record[key] !== "number" || !Number.isInteger(record[key]) || record[key] < 1) issues.push({ code: "malformed-field", field, message: `${field} must be a positive integer` });
}

function requireIsoTimestamp(record: Record<string, unknown>, key: string, field: string, issues: VisualMaterializationIssue[]): void {
  if (typeof record[key] !== "string" || Number.isNaN(Date.parse(record[key]))) issues.push({ code: "malformed-field", field, message: `${field} must be an ISO timestamp` });
}

function identityKey(identity: VisualMaterializationRequirementIdentity): string {
  return `${identity.sceneId}\u0000${identity.requirementId}`;
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isJsonValue(value: unknown): value is VisualMaterializationJsonValue {
  if (value === null || typeof value === "boolean" || typeof value === "string") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.every(isJsonValue);
  if (isRecord(value)) return Object.values(value).every(isJsonValue);
  return false;
}

function sortJsonValue(value: unknown): VisualMaterializationJsonValue {
  if (value === null || typeof value === "boolean" || typeof value === "number" || typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(sortJsonValue);
  if (isRecord(value)) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, nested]) => nested !== undefined)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, nested]) => [key, sortJsonValue(nested)])
    );
  }
  return null;
}
