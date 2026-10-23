/**
 * Owns deterministic serialization, meaningful hashing, and structural
 * validation for persisted production timelines. It does not read files,
 * reconcile current upstream inputs, validate coverage semantics, or register
 * artifacts.
 */
import { hashText } from "../schemas/manifest-serialization.js";
import { scriptSectionKinds } from "../artifacts/index.js";
import { validatePacingShape } from "./pacing-validation.js";
import {
  productionTimelineSchemaVersion,
  productionTimelineSpanKinds,
  type ProductionTimelineFile,
  type ProductionTimelineIssue,
  type ProductionTimelineValidationResult,
  type ProductionTimelineVersion
} from "./index.js";

/** Previous-valid metadata carried when a candidate timeline is rejected. */
export interface ValidateProductionTimelineOptions {
  readonly previousValidVersion?: ProductionTimelineVersion;
}

type JsonValue = null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue };

/** Serializes a timeline with deterministic object-key ordering. */
export function serializeProductionTimeline(timeline: ProductionTimelineFile): string {
  return `${JSON.stringify(sortJsonValue(timeline), null, 2)}\n`;
}

/** Computes a stable identity excluding timestamps and persistence metadata. */
export function hashProductionTimeline(timeline: ProductionTimelineFile): string {
  const {
    createdAt: _createdAt,
    updatedAt: _updatedAt,
    version: _version,
    versionHistory: _versionHistory,
    ...meaningful
  } = timeline;
  return hashText(`${JSON.stringify(sortJsonValue(meaningful), null, 2)}\n`);
}

/** Validates timeline structure without performing cross-input coverage checks. */
export function validateProductionTimeline(
  value: unknown,
  options: ValidateProductionTimelineOptions = {}
): ProductionTimelineValidationResult {
  if (!isRecord(value)) return invalid([{ code: "malformed-field", message: "production timeline must be an object" }], options);
  const issues: ProductionTimelineIssue[] = [];
  if (value.schemaVersion !== productionTimelineSchemaVersion) {
    issues.push({ code: "unsupported-schema-version", field: "schemaVersion", message: `schemaVersion must be ${productionTimelineSchemaVersion}` });
  }
  requireString(value, "projectId", "projectId", issues);
  requireIsoTimestamp(value, "createdAt", "createdAt", issues);
  requireIsoTimestamp(value, "updatedAt", "updatedAt", issues);
  validateInputs(value.inputs, issues);
  if (value.pacing !== undefined) {
    issues.push(...validatePacingShape(value.pacing));
    if (isRecord(value.pacing)) validateInputs(value.pacing.sourceInputs, issues);
  }
  validateSpans(value.spans, issues);
  validateCoverage(value.coverage, issues);
  if (value.version !== undefined) validateVersion(value.version, "version", issues);
  if (!Array.isArray(value.versionHistory)) {
    issues.push({ code: "malformed-field", field: "versionHistory", message: "versionHistory must be an array" });
  } else {
    value.versionHistory.forEach((version, index) => validateVersion(version, `versionHistory.${index}`, issues));
  }
  return issues.length > 0 ? invalid(issues, options) : { valid: true, timeline: value as unknown as ProductionTimelineFile, issues: [] };
}

function validateInputs(value: unknown, issues: ProductionTimelineIssue[]): void {
  if (!isRecord(value)) {
    issues.push({ code: "malformed-field", field: "inputs", message: "inputs must be an object" });
    return;
  }
  validateApproval(value.scriptApproval, "script", "inputs.scriptApproval", issues);
  validateApproval(value.storyboardApproval, "storyboard", "inputs.storyboardApproval", issues);
  validateArtifactIdentity(value.narration, "inputs.narration", issues);
  validateArtifactIdentity(value.speechTiming, "inputs.speechTiming", issues);
  if (!isRecord(value.captions)) {
    issues.push({ code: "malformed-field", field: "inputs.captions", message: "captions identity must be an object" });
    return;
  }
  if (value.captions.sourceExportHash !== undefined) requireString(value.captions, "sourceExportHash", "inputs.captions.sourceExportHash", issues);
  for (const field of ["richJsonArtifactRef", "srtArtifactRef", "vttArtifactRef", "cueSetHash"] as const) {
    requireString(value.captions, field, `inputs.captions.${field}`, issues);
  }
}

function validateApproval(value: unknown, stage: "script" | "storyboard", path: string, issues: ProductionTimelineIssue[]): void {
  if (!isRecord(value)) {
    issues.push({ code: "malformed-field", field: path, message: `${path} must be an object` });
    return;
  }
  if (value.stage !== stage) issues.push({ code: "malformed-field", field: `${path}.stage`, message: `${path}.stage must be ${stage}` });
  for (const field of ["artifactId", "artifactHash", "approvalId"] as const) requireString(value, field, `${path}.${field}`, issues);
  requirePositiveInteger(value, "artifactVersion", `${path}.artifactVersion`, issues);
  requireIsoTimestamp(value, "approvedAt", `${path}.approvedAt`, issues);
}

function validateArtifactIdentity(value: unknown, path: string, issues: ProductionTimelineIssue[]): void {
  if (!isRecord(value)) {
    issues.push({ code: "malformed-field", field: path, message: `${path} must be an object` });
    return;
  }
  for (const field of ["artifactId", "artifactRef", "hash"] as const) requireString(value, field, `${path}.${field}`, issues);
  requirePositiveInteger(value, "schemaVersion", `${path}.schemaVersion`, issues);
  requirePositiveInteger(value, "version", `${path}.version`, issues);
}

function validateSpans(value: unknown, issues: ProductionTimelineIssue[]): void {
  if (!Array.isArray(value)) {
    issues.push({ code: "malformed-field", field: "spans", message: "spans must be an array" });
    return;
  }
  value.forEach((span, index) => {
    const path = `spans.${index}`;
    if (!isRecord(span)) {
      issues.push({ code: "malformed-field", field: path, message: "timeline span must be an object" });
      return;
    }
    const spanId = typeof span.spanId === "string" ? span.spanId : undefined;
    requireString(span, "spanId", `${path}.spanId`, issues);
    if (!productionTimelineSpanKinds.includes(span.kind as (typeof productionTimelineSpanKinds)[number])) {
      issues.push({ code: "malformed-field", field: `${path}.kind`, spanId, message: "span kind must be spoken, pause, or transition" });
    }
    const start = requireNonNegativeNumber(span, "startSeconds", `${path}.startSeconds`, issues);
    const end = requireNonNegativeNumber(span, "endSeconds", `${path}.endSeconds`, issues);
    if (start !== undefined && end !== undefined && end <= start) {
      issues.push({ code: "invalid-span-order", field: path, spanId, message: "timeline span end must be greater than its start" });
    }
    if (span.kind === "spoken") {
      for (const field of ["sceneId", "segmentId", "audioArtifactRef", "inputAudioHash"] as const) requireString(span, field, `${path}.${field}`, issues);
      if (!scriptSectionKinds.includes(span.scriptSectionId as (typeof scriptSectionKinds)[number])) {
        issues.push({ code: "malformed-field", field: `${path}.scriptSectionId`, spanId, message: "spoken span must link a supported script section" });
      }
      if (!Array.isArray(span.cueIds) || span.cueIds.some((cueId) => typeof cueId !== "string" || cueId.length === 0)) {
        issues.push({ code: "malformed-field", field: `${path}.cueIds`, spanId, message: "spoken span cueIds must be non-empty strings" });
      }
    } else if (span.kind === "pause") {
      requireString(span, "reason", `${path}.reason`, issues);
    } else if (span.kind === "transition") {
      requireString(span, "transitionId", `${path}.transitionId`, issues);
    }
  });
}

function validateCoverage(value: unknown, issues: ProductionTimelineIssue[]): void {
  if (!isRecord(value)) {
    issues.push({ code: "malformed-field", field: "coverage", message: "coverage must be an object" });
    return;
  }
  for (const field of ["sceneCount", "scriptSectionCount", "narrationSegmentCount", "audioArtifactCount", "captionCueCount"] as const) {
    requireNonNegativeInteger(value, field, `coverage.${field}`, issues);
  }
  for (const field of ["spokenDurationSeconds", "nonSpeechDurationSeconds", "totalDurationSeconds", "toleranceSeconds"] as const) {
    requireNonNegativeNumber(value, field, `coverage.${field}`, issues);
  }
}

function validateVersion(value: unknown, path: string, issues: ProductionTimelineIssue[]): void {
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

function invalid(issues: readonly ProductionTimelineIssue[], options: ValidateProductionTimelineOptions): ProductionTimelineValidationResult {
  return { valid: false, issues, ...(options.previousValidVersion === undefined ? {} : { previousValidVersion: options.previousValidVersion }) };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireString(record: Record<string, unknown>, key: string, field: string, issues: ProductionTimelineIssue[]): void {
  if (typeof record[key] !== "string" || record[key].length === 0) issues.push({ code: "malformed-field", field, message: `${field} must be a non-empty string` });
}

function requireIsoTimestamp(record: Record<string, unknown>, key: string, field: string, issues: ProductionTimelineIssue[]): void {
  if (typeof record[key] !== "string" || Number.isNaN(Date.parse(record[key]))) issues.push({ code: "malformed-field", field, message: `${field} must be an ISO timestamp` });
}

function requirePositiveInteger(record: Record<string, unknown>, key: string, field: string, issues: ProductionTimelineIssue[]): void {
  const value = record[key];
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1) issues.push({ code: "malformed-field", field, message: `${field} must be a positive integer` });
}

function requireNonNegativeInteger(record: Record<string, unknown>, key: string, field: string, issues: ProductionTimelineIssue[]): void {
  const value = record[key];
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) issues.push({ code: "malformed-field", field, message: `${field} must be a non-negative integer` });
}

function requireNonNegativeNumber(record: Record<string, unknown>, key: string, field: string, issues: ProductionTimelineIssue[]): number | undefined {
  const value = record[key];
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    issues.push({ code: "malformed-field", field, message: `${field} must be a finite non-negative number` });
    return undefined;
  }
  return value;
}

function sortJsonValue(value: unknown): JsonValue {
  if (value === null || typeof value === "boolean" || typeof value === "number" || typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(sortJsonValue);
  if (typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, item]) => item !== undefined)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, sortJsonValue(item)])
    ) as JsonValue;
  }
  return null;
}
