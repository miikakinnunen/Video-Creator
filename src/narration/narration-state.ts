/**
 * Owns runtime serialization, hashing, and validation for persisted narration
 * state. It does not read or write files, invoke providers, mutate manifests,
 * or decide approval freshness.
 */
import { isNumericSpeechIssueCode, validNumericSpeechIssueDetails } from "../shared/numeric-speech-issues.js";
import { hashText } from "../schemas/manifest-serialization.js";
import { validateNumericAudioSpeechPlan } from "./numeric-speech-current.js";
import {
  narrationGenerationStatuses,
  narrationSchemaVersion,
  narrationTimingQualities,
  subtitleExportFormats
} from "./index.js";
import type {
  NarrationGenerationStatus,
  NarrationStateFile,
  NarrationStateValidationFailure,
  NarrationStateValidationResult,
  NarrationStateVersion,
  NarrationTimingQuality,
  NarrationValidationIssue,
  SubtitleExportFormat
} from "./index.js";

/** Options accepted by narration-state runtime validation. */
export interface ValidateNarrationStateOptions {
  /** Latest previous valid version retained when validation rejects a new value. */
  readonly previousValidVersion?: NarrationStateVersion;
}

/** JSON value shape accepted by deterministic narration serialization. */
type JsonValue = null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue };

/**
 * Serializes narration state with deterministic object key ordering.
 *
 * @param state - Complete narration state to serialize.
 * @returns Pretty-printed JSON ending with a newline for inspectable files.
 */
export function serializeNarrationState(state: NarrationStateFile): string {
  return `${JSON.stringify(sortJsonValue(state), null, 2)}\n`;
}

/**
 * Serializes only meaningful narration content for hashing.
 *
 * @param state - Complete narration state whose meaningful content should be serialized.
 * @returns Pretty-printed deterministic JSON with transient metadata removed.
 */
export function serializeNarrationStateMeaningfulContent(state: NarrationStateFile): string {
  return `${JSON.stringify(sortJsonValue(stripTransientHashFields(state)), null, 2)}\n`;
}

/**
 * Computes a stable SHA-256 hash for meaningful narration/subtitle state.
 *
 * @param state - Complete narration state to hash.
 * @returns Hash string prefixed with the hash algorithm.
 */
export function hashNarrationState(state: NarrationStateFile): string {
  return hashText(serializeNarrationStateMeaningfulContent(state));
}

/**
 * Validates an unknown value as a supported persisted narration state.
 *
 * @param value - Parsed JSON value to validate.
 * @param options - Optional preservation metadata for failed validation results.
 * @returns A validated narration state or structured validation issues.
 */
export function validateNarrationState(
  value: unknown,
  options: ValidateNarrationStateOptions = {}
): NarrationStateValidationResult {
  if (!isRecord(value)) {
    return invalid([{ code: "malformed-field", message: "narration state must be an object" }], options);
  }

  const candidate = migrateLegacyNarrationState(value);

  const issues: NarrationValidationIssue[] = [];

  if (candidate.schemaVersion !== narrationSchemaVersion && candidate.schemaVersion !== 3) {
    issues.push({
      code: "unsupported-schema-version",
      field: "schemaVersion",
      message: `schemaVersion must be ${narrationSchemaVersion}`
    });
  }

  requireString(candidate, "projectId", issues);
  requireIsoTimestamp(candidate, "createdAt", issues);
  requireIsoTimestamp(candidate, "updatedAt", issues);
  validateScriptApproval(candidate.scriptApproval, issues);
  validateSegments(candidate.segments, issues);
  validateCues(candidate.cues, issues);
  validateExports(candidate.exports, issues);
  validateArray(candidate.warnings, "warnings", issues);
  validateArray(candidate.versionHistory, "versionHistory", issues);
  if (candidate.captionFormattingIssues !== undefined) {
    if (!Array.isArray(candidate.captionFormattingIssues)) {
      issues.push({ code: "malformed-field", field: "captionFormattingIssues", message: "Caption formatting issues must be an array." });
    } else for (const [index, entry] of candidate.captionFormattingIssues.entries()) {
      const field = `captionFormattingIssues.${index}`;
      if (!isRecord(entry) || (!isNumericSpeechIssueCode(entry.code) && !["caption-timing-unsatisfied", "caption-correspondence-unresolved", "caption-storage-failed"].includes(String(entry.code))) || typeof entry.message !== "string" || entry.message.length === 0 ||
          (isNumericSpeechIssueCode(entry.code)
            ? entry.segmentId !== undefined && (typeof entry.segmentId !== "string" || !entry.segmentId.length) || !validNumericSpeechIssueDetails(entry)
            : typeof entry.segmentId !== "string" || !Array.isArray(candidate.segments) || !candidate.segments.some((segment) => isRecord(segment) && segment.segmentId === entry.segmentId)) ||
          typeof entry.remediation !== "string" || entry.remediation.length === 0 ||
          ["cueId"].some((key) => entry[key] !== undefined && (typeof entry[key] !== "string" || entry[key].length === 0)) ||
          ["measuredDurationSeconds", "requiredDurationSeconds"].some((key) => entry[key] !== undefined && (typeof entry[key] !== "number" || !Number.isFinite(entry[key]) || entry[key] < 0))) {
        issues.push({ code: "malformed-field", field, message: "Caption failure evidence requires a known segment, recovery and finite nonnegative duration evidence when present." });
      }
    }
  }

  if (issues.length === 0 && candidate.schemaVersion === 3 && Array.isArray(candidate.segments)) {
    const state = candidate as unknown as NarrationStateFile;
    for (const segment of state.segments) if (segment.status === "generated" && segment.media?.kind === "verified-audio"
      && !validateNumericAudioSpeechPlan(segment.speechPlan, state, segment)) issues.push({ code: "numeric-choice-stale",
        segmentId: segment.segmentId, field: "speechPlan", message: "Current narration requires an exact source/provider-bound numeric speech plan. Explicitly regenerate this segment." });
  }
  if (issues.length > 0) {
    return invalid(issues, options);
  }

  return {
    valid: true,
    state: candidate as unknown as NarrationStateFile,
    issues: []
  };
}

function migrateLegacyNarrationState(value: Record<string, unknown>): Record<string, unknown> {
  if (value.schemaVersion !== 1 || !Array.isArray(value.segments)) {
    return value;
  }
  return {
    ...value,
    schemaVersion: narrationSchemaVersion,
    segments: value.segments.map((segment) => {
      if (!isRecord(segment) || segment.providerId !== "local-tts") {
        return segment;
      }
      const artifactRef = typeof segment.audioArtifactRef === "string" ? segment.audioArtifactRef : undefined;
      return {
        ...segment,
        providerMetadata: { schemaVersion: 1, id: "local-tts" },
        ...(artifactRef === undefined
          ? {}
          : {
              media: {
                kind: "legacy-metadata-audio",
                artifactRef,
                ...(typeof segment.durationSeconds === "number" ? { durationSeconds: segment.durationSeconds } : {})
              }
            }),
        recovery: { action: "regenerate-production-audio", issueCode: "legacy-metadata-audio" }
      };
    })
  };
}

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

function stripTransientHashFields(value: unknown): unknown {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => stripTransientHashFields(item));
  }

  const strippedEntries = Object.entries(value as Record<string, unknown>).flatMap(([key, nested]) => {
    if (isTransientHashField(key)) {
      return [];
    }
    return [[key, stripTransientHashFields(nested)]];
  });

  return Object.fromEntries(strippedEntries);
}

function isTransientHashField(key: string): boolean {
  return key === "version" || key === "versionHistory" || key.endsWith("At");
}

function invalid(
  issues: readonly NarrationValidationIssue[],
  options: ValidateNarrationStateOptions
): NarrationStateValidationFailure {
  return {
    valid: false,
    issues,
    ...(options.previousValidVersion === undefined ? {} : { previousValidVersion: options.previousValidVersion })
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireString(
  record: Record<string, unknown>,
  field: string,
  issues: NarrationValidationIssue[],
  prefix = ""
): void {
  if (typeof record[field] !== "string" || record[field].length === 0) {
    issues.push({
      code: "malformed-field",
      field: `${prefix}${field}`,
      message: `${prefix}${field} must be a non-empty string`
    });
  }
}

function requireNumber(
  record: Record<string, unknown>,
  field: string,
  issues: NarrationValidationIssue[],
  prefix = ""
): void {
  if (typeof record[field] !== "number" || !Number.isFinite(record[field])) {
    issues.push({
      code: "malformed-field",
      field: `${prefix}${field}`,
      message: `${prefix}${field} must be a finite number`
    });
  }
}

function requirePositiveNumber(
  record: Record<string, unknown>,
  field: string,
  issues: NarrationValidationIssue[],
  prefix = "",
  segmentId?: string
): void {
  if (typeof record[field] !== "number" || !Number.isFinite(record[field]) || Number(record[field]) <= 0) {
    issues.push({
      code: "missing-timing",
      field: `${prefix}${field}`,
      segmentId,
      message: `${prefix}${field} must be a positive duration`
    });
  }
}

function requireIsoTimestamp(
  record: Record<string, unknown>,
  field: string,
  issues: NarrationValidationIssue[],
  prefix = ""
): void {
  const value = record[field];
  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
    issues.push({
      code: "malformed-field",
      field: `${prefix}${field}`,
      message: `${prefix}${field} must be an ISO timestamp`
    });
  }
}

function validateArray(value: unknown, field: string, issues: NarrationValidationIssue[]): void {
  if (!Array.isArray(value)) {
    issues.push({
      code: "malformed-field",
      field,
      message: `${field} must be an array`
    });
  }
}

function validateScriptApproval(value: unknown, issues: NarrationValidationIssue[]): void {
  if (!isRecord(value)) {
    issues.push({
      code: "missing-script-approval",
      field: "scriptApproval",
      message: "scriptApproval is required"
    });
    return;
  }

  if (value.stage !== "script") {
    issues.push({
      code: "malformed-field",
      field: "scriptApproval.stage",
      message: "scriptApproval.stage must be script"
    });
  }
  requireString(value, "artifactId", issues, "scriptApproval.");
  requireNumber(value, "artifactVersion", issues, "scriptApproval.");
  requireString(value, "artifactHash", issues, "scriptApproval.");
  requireString(value, "approvalId", issues, "scriptApproval.");
  requireIsoTimestamp(value, "approvedAt", issues, "scriptApproval.");
}

function validateSegments(value: unknown, issues: NarrationValidationIssue[]): void {
  if (!Array.isArray(value)) {
    issues.push({
      code: "malformed-field",
      field: "segments",
      message: "segments must be an array"
    });
    return;
  }

  for (const [index, segment] of value.entries()) {
    if (!isRecord(segment)) {
      issues.push({
        code: "malformed-field",
        field: `segments.${index}`,
        message: `segments.${index} must be an object`
      });
      continue;
    }

    const segmentId = typeof segment.segmentId === "string" ? segment.segmentId : undefined;
    requireString(segment, "segmentId", issues, `segments.${index}.`);
    requireString(segment, "sourceKind", issues, `segments.${index}.`);
    requireNumber(segment, "order", issues, `segments.${index}.`);
    requireString(segment, "text", issues, `segments.${index}.`);
    validateSegmentStatus(segment.status, index, issues);
    validateArray(segment.warnings, `segments.${index}.warnings`, issues);

    if (segment.status === "generated") {
      requireString(segment, "audioArtifactRef", issues, `segments.${index}.`);
      if (typeof segment.audioArtifactRef !== "string" || segment.audioArtifactRef.length === 0) {
        issues.push({
          code: "missing-audio",
          field: `segments.${index}.audioArtifactRef`,
          segmentId,
          message: "generated segment must include an audio artifact reference"
        });
      }
      requirePositiveNumber(segment, "durationSeconds", issues, `segments.${index}.`, segmentId);
      validateTimingQuality(segment.timingQuality, index, issues);
    }
  }
}

function validateSegmentStatus(
  value: unknown,
  index: number,
  issues: NarrationValidationIssue[]
): void {
  if (!narrationGenerationStatuses.includes(value as NarrationGenerationStatus)) {
    issues.push({
      code: "malformed-field",
      field: `segments.${index}.status`,
      message: `segments.${index}.status must be a supported generation status`
    });
  }
}

function validateTimingQuality(value: unknown, index: number, issues: NarrationValidationIssue[]): void {
  if (!narrationTimingQualities.includes(value as NarrationTimingQuality)) {
    issues.push({
      code: "missing-timing",
      field: `segments.${index}.timingQuality`,
      message: `segments.${index}.timingQuality must be exact or estimated`
    });
  }
}

function validateCues(value: unknown, issues: NarrationValidationIssue[]): void {
  if (!Array.isArray(value)) {
    issues.push({
      code: "malformed-field",
      field: "cues",
      message: "cues must be an array"
    });
    return;
  }

  for (const [index, cue] of value.entries()) {
    if (!isRecord(cue)) {
      issues.push({
        code: "malformed-field",
        field: `cues.${index}`,
        message: `cues.${index} must be an object`
      });
      continue;
    }
    requireString(cue, "cueId", issues, `cues.${index}.`);
    requireString(cue, "segmentId", issues, `cues.${index}.`);
    requireNumber(cue, "index", issues, `cues.${index}.`);
    requireNumber(cue, "startSeconds", issues, `cues.${index}.`);
    requireNumber(cue, "endSeconds", issues, `cues.${index}.`);
    requireString(cue, "text", issues, `cues.${index}.`);
  }
}

function validateExports(value: unknown, issues: NarrationValidationIssue[]): void {
  if (!Array.isArray(value)) {
    issues.push({
      code: "malformed-field",
      field: "exports",
      message: "exports must be an array"
    });
    return;
  }

  for (const [index, exportRecord] of value.entries()) {
    if (!isRecord(exportRecord)) {
      issues.push({
        code: "malformed-field",
        field: `exports.${index}`,
        message: `exports.${index} must be an object`
      });
      continue;
    }
    if (!subtitleExportFormats.includes(exportRecord.format as SubtitleExportFormat)) {
      issues.push({
        code: "missing-export",
        field: `exports.${index}.format`,
        message: `exports.${index}.format must be srt or vtt`
      });
    }
    requireString(exportRecord, "artifactId", issues, `exports.${index}.`);
    requireString(exportRecord, "artifactRef", issues, `exports.${index}.`);
    requireIsoTimestamp(exportRecord, "generatedAt", issues, `exports.${index}.`);
    requireNumber(exportRecord, "cueCount", issues, `exports.${index}.`);
  }
}
