/** Browser/HTTP validation for the additive, nonpersisted guidance protocol.
 * Shape checks do not replace the facade's authoritative identity validation.
 */
import { validatePublishCandidateQualityPolicy } from "../quality/index.js";
import { correctionGuidanceSchemaId, type CorrectionGuidanceResult, type CorrectionGuidanceScope } from "../production-workflow/correction-guidance.js";
import type { ShellProductionWorkflowUnavailableDto } from "./shell-contracts.js";

export type ReadCorrectionGuidanceRequestBody = Omit<CorrectionGuidanceScope, "projectId">;
export type ShellCorrectionGuidanceResponseDto = CorrectionGuidanceResult | ShellProductionWorkflowUnavailableDto;

const identityStrings = ["taskId", "packageId", "artifactId", "attemptId", "reportId", "assessmentId", "policyId"] as const;
const identityHashes = ["packageHash", "outputHash", "reportHash"] as const;

export function isReadCorrectionGuidanceRequestBody(value: unknown): value is ReadCorrectionGuidanceRequestBody {
  const v = record(value);
  return v !== undefined && identityStrings.every(k => text(v[k])) && identityHashes.every(k => hash(v[k])) &&
    Number.isSafeInteger(v.packageVersion) && (v.packageVersion as number) > 0;
}

/** Ready responses must match the caller's complete expected selection. */
export function isShellCorrectionGuidanceResponse(value: unknown, expected: CorrectionGuidanceScope): value is ShellCorrectionGuidanceResponseDto {
  const v = record(value);
  if (!v) return false;
  if (v.status === "unavailable" && v.code === "production-workflow-unavailable") return text(v.message);
  if (v.schemaId !== correctionGuidanceSchemaId) return false;
  if (v.status === "unavailable") return v.code === "correction-guidance-dependency-unavailable" && text(v.message);
  if (v.status === "blocked") return Array.isArray(v.issues) && v.issues.length > 0 && v.issues.every(issue => {
    const i = record(issue);
    return i !== undefined && ["correction-guidance-stale", "correction-guidance-task-mismatch", "correction-guidance-evidence-unavailable", "correction-guidance-invalid-request"].includes(String(i.code)) &&
      text(i.message) && ["refresh-quality-evidence", "select-assessed-package-task"].includes(String(i.recovery));
  });
  if (v.status !== "ready") return false;
  const scope = record(v.scope);
  const request = record(v.request);
  const matchesScope = scope !== undefined && ["projectId", "packageVersion", ...identityStrings, ...identityHashes]
    .every(k => scope[k] === expected[k as keyof CorrectionGuidanceScope]);
  return matchesScope && isReadCorrectionGuidanceRequestBody(scope) &&
    text(v.reportCreatedAt) && validatePublishCandidateQualityPolicy(v.policy).valid && record(v.policy)?.policyId === expected.policyId &&
    request !== undefined && request.taskId === expected.taskId && request.taskKind === "render-package" &&
    ["codex", "claude"].includes(String(request.targetSkill)) && text(request.requestRef) &&
    Array.isArray(v.checks) && v.checks.every(validCheck) && Array.isArray(v.actions) && v.actions.every(validAction) &&
    stringArray(v.sequence) && (v.sequence as string[]).length > 0 && text(v.brief);
}

function validCheck(value: unknown): boolean {
  const c = record(value);
  return c !== undefined && text(c.checkId) && ["passed", "failed", "warning", "unavailable"].includes(String(c.status)) &&
    text(c.measured) && text(c.threshold) && Array.isArray(c.measurements) && c.measurements.length > 0 && c.measurements.every(value => {
      const m = record(value);
      const tool = record(m?.tool);
      return m !== undefined && m.checkId === c.checkId && ["passed", "failed", "unverifiable"].includes(String(m.status)) &&
        "value" in m && jsonValue(m.value) && tool !== undefined && text(tool.name) && text(tool.version) &&
        (tool.filter === undefined || text(tool.filter));
    });
}

function validAction(value: unknown): boolean {
  const a = record(value);
  return a !== undefined && ["package", "captions", "rerender", "warning", "mastering", "manual"].includes(String(a.kind)) &&
    ["render", "narration_subtitles"].includes(String(a.stageId)) && text(a.message) &&
    ["key", "checkId", "code", "recovery"].every(k => text(a[k])) && ["blocking", "warning"].includes(String(a.severity)) &&
    ["aggregate", "identified"].includes(String(a.scope)) && ["findingCount", "cueCount", "sceneCount"].every(k => Number.isSafeInteger(a[k]) && (a[k] as number) >= 0) &&
    Array.isArray(a.findings) && a.findings.length > 0 && a.findingCount === a.findings.length && a.findings.every(value => {
      const f = record(value);
      return f !== undefined && ["findingId", "checkId", "code", "message", "recovery"].every(k => text(f[k])) &&
        f.checkId === a.checkId && f.code === a.code && f.recovery === a.recovery && f.severity === a.severity &&
        ["cueId", "sceneId", "assetId"].every(k => f[k] === undefined || text(f[k]));
    });
}

function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}
function text(value: unknown): value is string { return typeof value === "string" && value.trim().length > 0; }
function hash(value: unknown): boolean { return typeof value === "string" && /^sha256:[a-f0-9]{64}$/.test(value); }
function stringArray(value: unknown): value is string[] { return Array.isArray(value) && value.every(text); }
function jsonValue(value: unknown): boolean {
  if (value === null || typeof value === "string" || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.every(jsonValue);
  const r = record(value);
  return r !== undefined && Object.values(r).every(jsonValue);
}
