/**
 * Owns pure validation, deterministic serialization, and meaningful hashing
 * for production speech timing. It does not align audio, format captions,
 * read workspaces, or register exported artifacts.
 */
import { hashText } from "../schemas/manifest-serialization.js";
import {
  speechTimingProvenances,
  speechTimingSchemaVersion,
  type SpeechTimingFile,
  type SpeechTimingValidationIssue,
  type SpeechTimingValidationResult
} from "./index.js";

/** Current verified audio hashes supplied when checking timing freshness. */
export interface ValidateSpeechTimingOptions {
  /** Segment identity to current verified audio content hash. */
  readonly currentAudioHashes?: Readonly<Record<string, string>>;
}

/** JSON value accepted by canonical key-ordering serialization. */
type JsonValue = null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue };

/**
 * Serializes a production timing document with deterministic key ordering.
 *
 * @param timing - Complete production timing document.
 * @returns Pretty-printed JSON ending with a newline.
 */
export function serializeSpeechTiming(timing: SpeechTimingFile): string {
  return `${JSON.stringify(sortJsonValue(timing), null, 2)}\n`;
}

/**
 * Hashes meaningful production timing while excluding transient timestamps.
 *
 * @param timing - Complete production timing document.
 * @returns SHA-256 content identity prefixed with its algorithm.
 */
export function hashSpeechTiming(timing: SpeechTimingFile): string {
  const { createdAt: _createdAt, updatedAt: _updatedAt, ...meaningful } = timing;
  return hashText(`${JSON.stringify(sortJsonValue(meaningful), null, 2)}\n`);
}

/**
 * Validates persisted speech timing and optional current audio bindings.
 *
 * @param value - Parsed JSON-shaped value to validate.
 * @param options - Optional current verified audio hashes for stale detection.
 * @returns Validated timing or structured contract issues.
 */
export function validateSpeechTiming(value: unknown, options: ValidateSpeechTimingOptions = {}): SpeechTimingValidationResult {
  if (!isRecord(value)) {
    return { valid: false, issues: [{ code: "malformed-field", message: "speech timing must be an object" }] };
  }

  const issues: SpeechTimingValidationIssue[] = [];
  if (value.schemaVersion !== speechTimingSchemaVersion) {
    issues.push({ code: "unsupported-schema-version", field: "schemaVersion", message: `schemaVersion must be ${speechTimingSchemaVersion}` });
  }
  requireString(value, "projectId", issues);
  requireIsoTimestamp(value, "createdAt", issues);
  requireIsoTimestamp(value, "updatedAt", issues);
  validateProvenance(value.provenance, issues);
  validateSegments(value.segments, options.currentAudioHashes, issues);

  return issues.length === 0
    ? { valid: true, timing: value as unknown as SpeechTimingFile, issues: [] }
    : { valid: false, issues };
}

/** Structural eligibility for a reusable original alignment cache. This is
 * independent of approved-text correspondence and caption readiness. Words may
 * extend outside phrase containers, but never overlap or exceed source audio.
 */
export function validateReusableRawSpeechTiming(value: unknown, options: ValidateSpeechTimingOptions = {}): SpeechTimingValidationResult {
  const result = validateSpeechTiming(value, options);
  if (!result.valid) return result;
  if (!result.timing.segments.length || new Set(result.timing.segments.map(s => s.segmentId)).size !== result.timing.segments.length)
    return { valid: false, issues: [{ code: "malformed-field", message: "Reusable alignment requires unique measured narration sections." }] };
  for (const segment of result.timing.segments) {
    if (!segment.phrases.length) return { valid: false, issues: [{ code: "malformed-field", segmentId: segment.segmentId, message: "Reusable alignment requires measured speech evidence." }] };
    const phraseIds = new Set<string>(), wordIds = new Set<string>();
    let phraseEnd = 0, wordEnd = 0;
    for (const phrase of segment.phrases) {
      if (phraseIds.has(phrase.phraseId) || phrase.startSeconds < phraseEnd)
        return { valid: false, issues: [{ code: "malformed-field", segmentId: segment.segmentId, message: `Unsafe original phrase order/identity ${phrase.phraseId}.` }] };
      phraseIds.add(phrase.phraseId); phraseEnd = phrase.endSeconds;
      for (const word of phrase.words ?? []) {
        if (wordIds.has(word.wordId) || word.startSeconds < wordEnd)
          return { valid: false, issues: [{ code: "malformed-field", segmentId: segment.segmentId, message: `Unsafe original measured word order/identity ${phrase.phraseId}/${word.wordId}.` }] };
        wordIds.add(word.wordId); wordEnd = word.endSeconds;
      }
    }
  }
  return result;
}

function validateSegments(
  value: unknown,
  currentAudioHashes: Readonly<Record<string, string>> | undefined,
  issues: SpeechTimingValidationIssue[]
): void {
  if (!Array.isArray(value)) {
    issues.push({ code: "malformed-field", field: "segments", message: "segments must be an array" });
    return;
  }
  value.forEach((segment, segmentIndex) => {
    const path = `segments.${segmentIndex}`;
    if (!isRecord(segment)) {
      issues.push({ code: "malformed-field", field: path, message: `${path} must be an object` });
      return;
    }
    requireString(segment, "segmentId", issues, `${path}.`);
    requireString(segment, "audioArtifactRef", issues, `${path}.`);
    requireString(segment, "inputAudioHash", issues, `${path}.`);
    requirePositiveNumber(segment, "durationSeconds", issues, `${path}.`);
    const segmentId = typeof segment.segmentId === "string" ? segment.segmentId : undefined;
    if (segmentId !== undefined && currentAudioHashes?.[segmentId] !== undefined && currentAudioHashes[segmentId] !== segment.inputAudioHash) {
      issues.push({ code: "stale-audio", field: `${path}.inputAudioHash`, segmentId, message: `timing for ${segmentId} references superseded audio` });
    }
    validatePhrases(segment.phrases, path, typeof segment.durationSeconds === "number" ? segment.durationSeconds : undefined, issues);
  });
}

function validatePhrases(value: unknown, segmentPath: string, durationSeconds: number | undefined, issues: SpeechTimingValidationIssue[]): void {
  if (!Array.isArray(value)) {
    issues.push({ code: "malformed-field", field: `${segmentPath}.phrases`, message: `${segmentPath}.phrases must be an array` });
    return;
  }
  value.forEach((phrase, phraseIndex) => {
    const path = `${segmentPath}.phrases.${phraseIndex}`;
    if (!isRecord(phrase)) {
      issues.push({ code: "malformed-field", field: path, message: `${path} must be an object` });
      return;
    }
    requireString(phrase, "phraseId", issues, `${path}.`);
    requireString(phrase, "text", issues, `${path}.`);
    validateRange(phrase, path, durationSeconds, issues);
    validateConfidence(phrase.confidence, `${path}.confidence`, issues);
    validateTimingProvenance(phrase.provenance, `${path}.provenance`, issues);
    if (phrase.words !== undefined) validateWords(phrase.words, path, durationSeconds, issues);
  });
}

function validateWords(value: unknown, phrasePath: string, durationSeconds: number | undefined, issues: SpeechTimingValidationIssue[]): void {
  if (!Array.isArray(value)) {
    issues.push({ code: "malformed-field", field: `${phrasePath}.words`, message: `${phrasePath}.words must be an array` });
    return;
  }
  value.forEach((word, wordIndex) => {
    const path = `${phrasePath}.words.${wordIndex}`;
    if (!isRecord(word)) {
      issues.push({ code: "malformed-field", field: path, message: `${path} must be an object` });
      return;
    }
    requireString(word, "wordId", issues, `${path}.`);
    requireString(word, "text", issues, `${path}.`);
    validateRange(word, path, durationSeconds, issues);
    validateConfidence(word.confidence, `${path}.confidence`, issues);
    validateTimingProvenance(word.provenance, `${path}.provenance`, issues);
  });
}

function validateProvenance(value: unknown, issues: SpeechTimingValidationIssue[]): void {
  if (!isRecord(value)) {
    issues.push({ code: "malformed-field", field: "provenance", message: "provenance must be an object" });
    return;
  }
  for (const field of ["engine", "model", "modelRevision", "language"] as const) requireString(value, field, issues, "provenance.");
}

function validateRange(value: Record<string, unknown>, path: string, upperBound: number | undefined, issues: SpeechTimingValidationIssue[]): void {
  const start = value.startSeconds;
  const end = value.endSeconds;
  if (typeof start !== "number" || !Number.isFinite(start) || start < 0 || typeof end !== "number" || !Number.isFinite(end) || end <= start || (upperBound !== undefined && end > upperBound)) {
    issues.push({ code: "invalid-time-range", field: path, message: `${path} must have a positive time range within its audio duration` });
  }
}

function validateConfidence(value: unknown, field: string, issues: SpeechTimingValidationIssue[]): void {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1) {
    issues.push({ code: "malformed-confidence", field, message: `${field} must be between 0 and 1` });
  }
}

function validateTimingProvenance(value: unknown, field: string, issues: SpeechTimingValidationIssue[]): void {
  if (typeof value !== "string" || !speechTimingProvenances.includes(value as (typeof speechTimingProvenances)[number])) {
    issues.push({ code: "malformed-field", field, message: `${field} must be a supported timing provenance` });
  }
}

function requireString(value: Record<string, unknown>, field: string, issues: SpeechTimingValidationIssue[], prefix = ""): void {
  if (typeof value[field] !== "string" || value[field].length === 0) issues.push({ code: "malformed-field", field: `${prefix}${field}`, message: `${prefix}${field} must be a non-empty string` });
}

function requirePositiveNumber(value: Record<string, unknown>, field: string, issues: SpeechTimingValidationIssue[], prefix = ""): void {
  if (typeof value[field] !== "number" || !Number.isFinite(value[field]) || value[field] <= 0) issues.push({ code: "malformed-field", field: `${prefix}${field}`, message: `${prefix}${field} must be a positive number` });
}

function requireIsoTimestamp(value: Record<string, unknown>, field: string, issues: SpeechTimingValidationIssue[]): void {
  const candidate = value[field];
  if (typeof candidate !== "string" || Number.isNaN(Date.parse(candidate))) issues.push({ code: "malformed-field", field, message: `${field} must be an ISO timestamp` });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sortJsonValue(value: unknown): JsonValue {
  if (Array.isArray(value)) return value.map(sortJsonValue);
  if (isRecord(value)) return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortJsonValue(value[key])]));
  return value as JsonValue;
}
