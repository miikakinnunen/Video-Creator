/**
 * Owns runtime validation for project-local agent handoff artifacts. It does
 * not read or write files, register workspace manifest artifacts, invoke
 * skills, or perform task-family-specific schema validation.
 */
import {
  agentHandoffOutputTypes,
  agentHandoffRenderPackageContractIssueCodes,
  agentHandoffRecoveryChoiceKinds,
  agentHandoffSchemaVersion,
  agentHandoffTargetSkills,
  agentHandoffTaskKinds,
  agentHandoffTaskStatuses,
  agentHandoffValidationIssueCodes
} from "./index.js";
import { hashText } from "../schemas/manifest-serialization.js";
import { renderPackageIssueCodes, renderPackageSchemaId } from "../render-package/index.js";
import type {
  AgentHandoffExpectedOutput,
  AgentHandoffOutputType,
  AgentHandoffRecoveryChoice,
  AgentHandoffRecoveryChoiceKind,
  AgentHandoffRequest,
  AgentHandoffResult,
  AgentHandoffStatus,
  AgentHandoffTargetSkill,
  AgentHandoffTaskKind,
  AgentHandoffTaskStatusValue,
  AgentHandoffValidationIssue,
  AgentHandoffValidationIssueCode,
  AgentHandoffValidationState
} from "./index.js";

/** Successful runtime validation result for one handoff artifact. */
export interface AgentHandoffValidationSuccess<TArtifact> {
  /** Discriminant indicating the artifact is safe to load. */
  readonly valid: true;
  /** Validated artifact with the supported schema version and shape. */
  readonly artifact: TArtifact;
}

/** Failed runtime validation result for one handoff artifact. */
export interface AgentHandoffValidationFailure {
  /** Discriminant indicating the artifact must not be loaded. */
  readonly valid: false;
  /** Machine-readable validation reason. */
  readonly reason: "unsupported-schema-version" | "invalid-schema";
  /** Field-level validation issues useful for diagnostics and recovery. */
  readonly issues: readonly AgentHandoffValidationIssue[];
}

/** Runtime validation result for handoff artifact-shaped values. */
export type AgentHandoffValidationResult<TArtifact> =
  | AgentHandoffValidationSuccess<TArtifact>
  | AgentHandoffValidationFailure;

/** JSON value shape accepted by deterministic handoff serialization. */
export type AgentHandoffJsonValue =
  | null
  | boolean
  | number
  | string
  | readonly AgentHandoffJsonValue[]
  | { readonly [key: string]: AgentHandoffJsonValue };

/**
 * Serializes a handoff artifact with deterministic object key ordering.
 *
 * @param artifact - JSON-compatible handoff artifact value to serialize.
 * @returns Pretty-printed JSON ending with a newline for inspectable files.
 */
export function serializeAgentHandoffArtifact(artifact: unknown): string {
  return `${JSON.stringify(sortJsonValue(artifact), null, 2)}\n`;
}

/**
 * Computes a stable SHA-256 hash for a handoff artifact.
 *
 * @param artifact - JSON-compatible handoff artifact value to hash.
 * @returns Hash string prefixed with the hash algorithm.
 */
export function hashAgentHandoffArtifact(artifact: unknown): string {
  return hashText(serializeAgentHandoffArtifact(artifact));
}

/**
 * Validates an unknown value as an agent handoff request artifact.
 *
 * @param value - Parsed JSON value to validate.
 * @returns A validated request or structured validation issues.
 */
export function validateAgentHandoffRequest(value: unknown): AgentHandoffValidationResult<AgentHandoffRequest> {
  const issues = baseArtifactIssues(value);
  if (!isRecord(value)) {
    return invalid("invalid-schema", issues);
  }

  validateTaskIdentity(value, issues);
  validateExpectedInputs(value.expectedInputs, issues);
  validateRenderPackageExpectedInputs(value, issues);
  validateExpectedOutputs(value.expectedOutputs, issues, "expectedOutputs");
  validateRenderPackageExpectedOutputs(value, issues);
  validateStringArray(value.projectArtifacts, "projectArtifacts", issues);
  validateOptionalString(value, "instructions", issues);
  validateIsoTimestamp(value, "createdAt", issues);
  validateIsoTimestamp(value, "updatedAt", issues);
  validateRequiredString(value, "statusRef", issues);

  if (issues.length > 0) {
    return invalid(value.schemaVersion === agentHandoffSchemaVersion ? "invalid-schema" : "unsupported-schema-version", issues);
  }

  return {
    valid: true,
    artifact: value as unknown as AgentHandoffRequest
  };
}

/**
 * Validates an unknown value as an independent agent handoff status artifact.
 *
 * @param value - Parsed JSON value to validate.
 * @returns A validated status record or structured validation issues.
 */
export function validateAgentHandoffStatus(value: unknown): AgentHandoffValidationResult<AgentHandoffStatus> {
  const issues = baseArtifactIssues(value);
  if (!isRecord(value)) {
    return invalid("invalid-schema", issues);
  }

  validateTaskIdentity(value, issues);
  if (!agentHandoffTaskStatuses.includes(value.status as AgentHandoffTaskStatusValue)) {
    issues.push(issue("status", "schema-validation-error", "status must be a supported handoff task status"));
  }
  validateIsoTimestamp(value, "createdAt", issues);
  validateIsoTimestamp(value, "updatedAt", issues);
  if (value.validation !== undefined) {
    validateValidationState(value.validation, issues, "validation");
  }
  if (value.recovery !== undefined) {
    validateRecoveryChoiceShape(value.recovery, issues, "recovery");
  }
  validateOptionalString(value, "latestResultRef", issues);

  if (issues.length > 0) {
    return invalid(value.schemaVersion === agentHandoffSchemaVersion ? "invalid-schema" : "unsupported-schema-version", issues);
  }

  return {
    valid: true,
    artifact: value as unknown as AgentHandoffStatus
  };
}

/**
 * Validates an unknown value as an agent handoff result artifact.
 *
 * @param value - Parsed JSON value to validate.
 * @returns A validated result record or structured validation issues.
 */
export function validateAgentHandoffResult(value: unknown): AgentHandoffValidationResult<AgentHandoffResult> {
  const issues = baseArtifactIssues(value);
  if (!isRecord(value)) {
    return invalid("invalid-schema", issues);
  }

  validateTaskIdentity(value, issues);
  if (!["missing", "failed", "recovery-required", "imported"].includes(String(value.status))) {
    issues.push(issue("status", "schema-validation-error", "result status must be missing, failed, recovery-required, or imported"));
  }
  validateImportedOutputs(value.structuredOutputs, issues, "structuredOutputs");
  validateImportedOutputs(value.markdownCompanions, issues, "markdownCompanions");
  if (value.version !== undefined) {
    validateResultVersion(value.version, issues, "version");
  }
  validateResultVersionHistory(value.versionHistory, issues);
  validateValidationState(value.validation, issues, "validation");
  if (value.importedAt !== undefined) {
    validateIsoString(value.importedAt, "importedAt", issues);
  }
  validateOptionalString(value, "previousValidResultRef", issues);
  if (value.renderPackage !== undefined) {
    validateRenderPackageResult(value.renderPackage, issues);
  }

  if (issues.length > 0) {
    return invalid(value.schemaVersion === agentHandoffSchemaVersion ? "invalid-schema" : "unsupported-schema-version", issues);
  }

  return {
    valid: true,
    artifact: value as unknown as AgentHandoffResult
  };
}

/**
 * Validates an unknown value as one imported handoff output reference.
 *
 * @param value - Parsed JSON value to validate.
 * @returns A validated output reference or structured validation issues.
 */
export function validateAgentHandoffImportedOutput(
  value: unknown
): AgentHandoffValidationResult<AgentHandoffResult["structuredOutputs"][number]> {
  const issues: AgentHandoffValidationIssue[] = [];
  validateImportedOutput(value, issues, "output");
  if (issues.length > 0) {
    return invalid("invalid-schema", issues);
  }

  return {
    valid: true,
    artifact: value as AgentHandoffResult["structuredOutputs"][number]
  };
}

/**
 * Validates an unknown value as a validation state record.
 *
 * @param value - Parsed JSON value to validate.
 * @returns A validated validation state or structured validation issues.
 */
export function validateAgentHandoffValidationState(
  value: unknown
): AgentHandoffValidationResult<AgentHandoffValidationState> {
  const issues: AgentHandoffValidationIssue[] = [];
  validateValidationState(value, issues, "validation");
  if (issues.length > 0) {
    return invalid("invalid-schema", issues);
  }

  return {
    valid: true,
    artifact: value as AgentHandoffValidationState
  };
}

/**
 * Validates an unknown value as a recovery choice record.
 *
 * @param value - Parsed JSON value to validate.
 * @returns A validated recovery choice or structured validation issues.
 */
export function validateAgentHandoffRecoveryChoice(
  value: unknown
): AgentHandoffValidationResult<AgentHandoffRecoveryChoice> {
  const issues: AgentHandoffValidationIssue[] = [];
  validateRecoveryChoiceShape(value, issues, "recovery");
  if (issues.length > 0) {
    return invalid("invalid-schema", issues);
  }

  return {
    valid: true,
    artifact: value as AgentHandoffRecoveryChoice
  };
}

function baseArtifactIssues(value: unknown): AgentHandoffValidationIssue[] {
  if (!isRecord(value)) {
    return [issue("", "schema-validation-error", "handoff artifact must be an object")];
  }

  if (value.schemaVersion !== agentHandoffSchemaVersion) {
    return [issue("schemaVersion", "schema-validation-error", "schemaVersion must be 1")];
  }

  return [];
}

function invalid(
  reason: AgentHandoffValidationFailure["reason"],
  issues: readonly AgentHandoffValidationIssue[]
): AgentHandoffValidationFailure {
  return {
    valid: false,
    reason,
    issues
  };
}

function validateTaskIdentity(record: Record<string, unknown>, issues: AgentHandoffValidationIssue[]): void {
  validateRequiredString(record, "taskId", issues);
  if (!agentHandoffTaskKinds.includes(record.taskKind as AgentHandoffTaskKind)) {
    issues.push(issue("taskKind", "unsupported-task-kind", "taskKind must be a supported handoff task kind"));
  }
  if (!agentHandoffTargetSkills.includes(record.targetSkill as AgentHandoffTargetSkill)) {
    issues.push(issue("targetSkill", "unsupported-target-skill", "targetSkill must be codex or claude"));
  }
}

function validateExpectedInputs(value: unknown, issues: AgentHandoffValidationIssue[]): void {
  if (!Array.isArray(value)) {
    issues.push(issue("expectedInputs", "schema-validation-error", "expectedInputs must be an array"));
    return;
  }

  value.forEach((input, index) => {
    const prefix = `expectedInputs.${index}`;
    if (!isRecord(input)) {
      issues.push(issue(prefix, "schema-validation-error", "expected input must be an object"));
      return;
    }
    validateRequiredString(input, "inputId", issues, prefix);
    validateRequiredString(input, "artifactId", issues, prefix);
    validateRequiredString(input, "path", issues, prefix);
    validateRequiredString(input, "type", issues, prefix);
  });
}

function validateRenderPackageExpectedInputs(
  request: Record<string, unknown>,
  issues: AgentHandoffValidationIssue[]
): void {
  if (request.taskKind !== "render-package" || !Array.isArray(request.expectedInputs)) return;

  request.expectedInputs.forEach((input, index) => {
    if (!isRecord(input) || typeof input.path !== "string") return;
    const normalized = input.path.replace(/\\/gu, "/");
    const segments = normalized.split("/");
    if (
      normalized.startsWith("/") ||
      /^[A-Za-z]:\//u.test(normalized) ||
      segments.some((segment) => segment === ".." || segment.length === 0)
    ) {
      issues.push({
        code: "render-package-input-unsafe",
        field: `expectedInputs.${index}.path`,
        message: `render-package input ${input.path} must be a normalized project-relative path`
      });
    }
  });
}

function validateExpectedOutputs(
  value: unknown,
  issues: AgentHandoffValidationIssue[],
  field: string
): void {
  if (!Array.isArray(value)) {
    issues.push(issue(field, "schema-validation-error", `${field} must be an array`));
    return;
  }

  value.forEach((output, index) => {
    validateExpectedOutput(output, issues, `${field}.${index}`);
  });
}

function validateExpectedOutput(value: unknown, issues: AgentHandoffValidationIssue[], prefix: string): void {
  if (!isRecord(value)) {
    issues.push(issue(prefix, "schema-validation-error", "expected output must be an object"));
    return;
  }

  const outputId = typeof value.outputId === "string" ? value.outputId : undefined;
  validateRequiredString(value, "outputId", issues, prefix);
  validateRequiredString(value, "path", issues, prefix);
  if (!agentHandoffOutputTypes.includes(value.type as AgentHandoffOutputType)) {
    issues.push(
      issue(
        `${prefix}.type`,
        "unsupported-output-type",
        "expected output type must be structured-json or markdown-companion",
        outputId
      )
    );
    return;
  }

  if (value.type === "structured-json") {
    validateRequiredString(value, "schemaId", issues, prefix);
  }
}

function validateRenderPackageExpectedOutputs(
  request: Record<string, unknown>,
  issues: AgentHandoffValidationIssue[]
): void {
  if (request.taskKind !== "render-package" || !Array.isArray(request.expectedOutputs)) return;

  const outputs = request.expectedOutputs.filter(isRecord);
  const structuredOutputs = outputs.filter((output) => output.type === "structured-json");
  const markdownOutputs = outputs.filter((output) => output.type === "markdown-companion");
  if (structuredOutputs.length === 0) {
    issues.push({
      code: "render-package-manifest-required",
      field: "expectedOutputs",
      message: "render-package requests require render-package/manifest.json as the primary structured output"
    });
    return;
  }

  const primaryOutput = outputs[0];
  if (
    primaryOutput?.type !== "structured-json" ||
    primaryOutput.path !== "render-package/manifest.json" ||
    primaryOutput.schemaId !== renderPackageSchemaId
  ) {
    issues.push({
      code: "render-package-manifest-mismatch",
      field: "expectedOutputs.0",
      message: `render-package primary output must be render-package/manifest.json with schemaId ${renderPackageSchemaId}`
    });
  }

  if (structuredOutputs.length !== 1 || markdownOutputs.length > 1 || outputs.length !== structuredOutputs.length + markdownOutputs.length) {
    issues.push({
      code: "render-package-output-incompatible",
      field: "expectedOutputs",
      message: "render-package requests accept one manifest and at most one Markdown companion, not opaque directory or additional outputs"
    });
  }
}

function validateImportedOutputs(value: unknown, issues: AgentHandoffValidationIssue[], field: string): void {
  if (!Array.isArray(value)) {
    issues.push(issue(field, "schema-validation-error", `${field} must be an array`));
    return;
  }

  value.forEach((output, index) => validateImportedOutput(output, issues, `${field}.${index}`));
}

function validateImportedOutput(value: unknown, issues: AgentHandoffValidationIssue[], prefix: string): void {
  if (!isRecord(value)) {
    issues.push(issue(prefix, "schema-validation-error", "imported output must be an object"));
    return;
  }

  validateRequiredString(value, "outputId", issues, prefix);
  validateRequiredString(value, "path", issues, prefix);
  validateRequiredString(value, "hash", issues, prefix);
  if (!agentHandoffOutputTypes.includes(value.type as AgentHandoffOutputType)) {
    issues.push(issue(`${prefix}.type`, "unsupported-output", "imported output type must be supported"));
  }
  if (value.schemaId !== undefined && (typeof value.schemaId !== "string" || value.schemaId.length === 0)) {
    issues.push(issue(`${prefix}.schemaId`, "schema-validation-error", "schemaId must be a non-empty string when supplied"));
  }
}

function validateResultVersion(value: unknown, issues: AgentHandoffValidationIssue[], prefix: string): void {
  if (!isRecord(value)) {
    issues.push(issue(prefix, "schema-validation-error", "result version must be an object"));
    return;
  }

  if (!Number.isInteger(value.version) || Number(value.version) < 1) {
    issues.push(issue(`${prefix}.version`, "schema-validation-error", "version must be a positive integer"));
  }
  validateIsoString(value.importedAt, `${prefix}.importedAt`, issues);
  validateRequiredString(value, "resultRef", issues, prefix);
  if (typeof value.active !== "boolean") {
    issues.push(issue(`${prefix}.active`, "schema-validation-error", "active must be a boolean"));
  }
}

function validateResultVersionHistory(value: unknown, issues: AgentHandoffValidationIssue[]): void {
  if (!Array.isArray(value)) {
    issues.push(issue("versionHistory", "schema-validation-error", "versionHistory must be an array"));
    return;
  }

  value.forEach((version, index) => validateResultVersion(version, issues, `versionHistory.${index}`));
}

function validateRenderPackageResult(value: unknown, issues: AgentHandoffValidationIssue[]): void {
  if (!isRecord(value)) {
    issues.push(issue("renderPackage", "schema-validation-error", "renderPackage must be an object"));
    return;
  }
  validateRequiredString(value, "manifestOutputId", issues, "renderPackage");
  if (!isRecord(value.identity)) {
    issues.push(issue("renderPackage.identity", "schema-validation-error", "renderPackage identity must be an object"));
    return;
  }
  validateRequiredString(value.identity, "projectId", issues, "renderPackage.identity");
  validateRequiredString(value.identity, "packageId", issues, "renderPackage.identity");
  validateRequiredString(value.identity, "packageHash", issues, "renderPackage.identity");
  if (!Number.isInteger(value.identity.packageVersion) || Number(value.identity.packageVersion) < 1) {
    issues.push(
      issue(
        "renderPackage.identity.packageVersion",
        "schema-validation-error",
        "renderPackage identity packageVersion must be a positive integer"
      )
    );
  }
}

function validateValidationState(value: unknown, issues: AgentHandoffValidationIssue[], prefix: string): void {
  if (!isRecord(value)) {
    issues.push(issue(prefix, "schema-validation-error", "validation state must be an object"));
    return;
  }

  if (!["valid", "invalid", "warning"].includes(String(value.status))) {
    issues.push(issue(`${prefix}.status`, "schema-validation-error", "validation status must be valid, invalid, or warning"));
  }
  if (!Array.isArray(value.issues)) {
    issues.push(issue(`${prefix}.issues`, "schema-validation-error", "validation issues must be an array"));
    return;
  }
  value.issues.forEach((nestedIssue, index) => validateValidationIssue(nestedIssue, issues, `${prefix}.issues.${index}`));
  if (value.status === "valid" && value.issues.length !== 0) {
    issues.push(issue(`${prefix}.issues`, "schema-validation-error", "valid validation states must not include issues"));
  }
}

function validateValidationIssue(value: unknown, issues: AgentHandoffValidationIssue[], prefix: string): void {
  if (!isRecord(value)) {
    issues.push(issue(prefix, "schema-validation-error", "validation issue must be an object"));
    return;
  }

  if (
    !agentHandoffValidationIssueCodes.includes(value.code as (typeof agentHandoffValidationIssueCodes)[number]) &&
    !agentHandoffRenderPackageContractIssueCodes.includes(
      value.code as (typeof agentHandoffRenderPackageContractIssueCodes)[number]
    ) &&
    !renderPackageIssueCodes.includes(value.code as (typeof renderPackageIssueCodes)[number])
  ) {
    issues.push(issue(`${prefix}.code`, "schema-validation-error", "validation issue code must be supported"));
  }
  validateOptionalString(value, "outputId", issues, prefix);
  validateOptionalString(value, "field", issues, prefix);
  validateOptionalString(value, "memberPath", issues, prefix);
  validateOptionalString(value, "upstream", issues, prefix);
  validateOptionalString(value, "expectedIdentity", issues, prefix);
  validateOptionalString(value, "actualIdentity", issues, prefix);
  validateRequiredString(value, "message", issues, prefix);
}

function validateRecoveryChoiceShape(value: unknown, issues: AgentHandoffValidationIssue[], prefix: string): void {
  if (!isRecord(value)) {
    issues.push(issue(prefix, "schema-validation-error", "recovery choice must be an object"));
    return;
  }

  if (!agentHandoffRecoveryChoiceKinds.includes(value.choice as AgentHandoffRecoveryChoiceKind)) {
    issues.push(issue(`${prefix}.choice`, "schema-validation-error", "recovery choice must be supported"));
  }
  validateIsoString(value.recordedAt, `${prefix}.recordedAt`, issues);
  validateOptionalString(value, "operatorNote", issues, prefix);
  validateStringArray(value.affectedOutputIds, `${prefix}.affectedOutputIds`, issues);
  if (value.warningState !== undefined) {
    validateValidationState(value.warningState, issues, `${prefix}.warningState`);
  }
}

function validateStringArray(value: unknown, field: string, issues: AgentHandoffValidationIssue[]): void {
  if (!Array.isArray(value)) {
    issues.push(issue(field, "schema-validation-error", `${field} must be an array`));
    return;
  }

  value.forEach((item, index) => {
    if (typeof item !== "string" || item.length === 0) {
      issues.push(issue(`${field}.${index}`, "schema-validation-error", `${field}.${index} must be a non-empty string`));
    }
  });
}

function validateRequiredString(
  record: Record<string, unknown>,
  field: string,
  issues: AgentHandoffValidationIssue[],
  prefix = ""
): void {
  const fieldPath = prefix.length > 0 ? `${prefix}.${field}` : field;
  if (typeof record[field] !== "string" || record[field].length === 0) {
    issues.push(issue(fieldPath, "schema-validation-error", `${fieldPath} must be a non-empty string`));
  }
}

function validateOptionalString(
  record: Record<string, unknown>,
  field: string,
  issues: AgentHandoffValidationIssue[],
  prefix = ""
): void {
  const fieldPath = prefix.length > 0 ? `${prefix}.${field}` : field;
  if (record[field] !== undefined && (typeof record[field] !== "string" || record[field].length === 0)) {
    issues.push(issue(fieldPath, "schema-validation-error", `${fieldPath} must be a non-empty string when supplied`));
  }
}

function validateIsoTimestamp(record: Record<string, unknown>, field: string, issues: AgentHandoffValidationIssue[]): void {
  validateIsoString(record[field], field, issues);
}

function validateIsoString(value: unknown, field: string, issues: AgentHandoffValidationIssue[]): void {
  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
    issues.push(issue(field, "schema-validation-error", `${field} must be an ISO timestamp`));
  }
}

function issue(
  field: string,
  code: AgentHandoffValidationIssueCode,
  message: string,
  outputId?: string
): AgentHandoffValidationIssue {
  return {
    code,
    ...(field.length === 0 ? {} : { field }),
    ...(outputId === undefined ? {} : { outputId }),
    message
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sortJsonValue(value: unknown): AgentHandoffJsonValue {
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
