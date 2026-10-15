/**
 * Owns the layout-free publish-candidate quality contract. Persistence,
 * process execution, scheduling, and shell composition are supplied through
 * injected boundaries and are deliberately absent from this module.
 */

export const qualitySchemaVersion = 1 as const;
export const publishCandidateQualityPolicyId = "publish-candidate-quality-policy.v1" as const;
export const publishCandidateQualityReportSchemaId = "publish-candidate-quality-report.v1" as const;
export const qualityBaselineSchemaId = "publish-candidate-frame-baseline.v1" as const;
export const qualityReviewDecisionSchemaId = "publish-candidate-review-decision.v1" as const;

export const qualityAssessmentStatuses = ["queued", "running", "succeeded", "failed", "interrupted"] as const;
export const qualityCandidateClassifications = ["technical-render", "review-candidate", "publish-candidate"] as const;
export const qualityAssessmentCurrencies = ["not-assessed", "current", "stale"] as const;
export const qualityFindingSeverities = ["blocking", "warning"] as const;
export const qualityReviewDecisions = ["accepted", "rejected", "request-changes"] as const;
export const qualityEvidenceMemberKinds = ["representative-frame", "attribution", "diagnostic", "report"] as const;

export type QualityAssessmentStatus = (typeof qualityAssessmentStatuses)[number];
export type QualityCandidateClassification = (typeof qualityCandidateClassifications)[number];
export type QualityAssessmentCurrency = (typeof qualityAssessmentCurrencies)[number];
export type QualityFindingSeverity = (typeof qualityFindingSeverities)[number];
export type QualityReviewDecisionKind = (typeof qualityReviewDecisions)[number];
export type QualityEvidenceMemberKind = (typeof qualityEvidenceMemberKinds)[number];
export type QualityJsonValue = null | boolean | number | string | readonly QualityJsonValue[] | { readonly [key: string]: QualityJsonValue };

export interface QualityTechnicalOutputIdentity {
  readonly projectId: string;
  readonly artifactId: string;
  readonly attemptId: string;
  readonly outputHash: string;
  readonly sizeBytes: number;
  readonly renderedAt: string;
}

export interface QualityPackageEvidence {
  readonly status: "current";
  readonly packageId: string;
  readonly packageVersion: number;
  readonly packageHash: string;
  readonly approvalId: string;
  readonly upstreamHash: string;
  readonly attributionHash: string;
  readonly output: QualityTechnicalOutputIdentity;
}

export interface PublishCandidateQualityPolicy {
  readonly policyId: typeof publishCandidateQualityPolicyId;
  readonly durationToleranceSeconds: number;
  readonly requireVideoStream: boolean;
  readonly requireAudioStream: boolean;
  readonly requireExactResolution: boolean;
  readonly requireExactFps: boolean;
  readonly maxUnexpectedBlackSpanSeconds: number;
  readonly maxUnexpectedFrozenSpanSeconds: number;
  readonly requiredCaptionCoverageRatio: number;
  readonly maxCaptionReadingSpeedCharactersPerSecond: number;
  readonly captionSafeAreaInsetsNormalized: {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
  };
  readonly integratedLoudnessLufs: { readonly minimum: number; readonly maximum: number };
  readonly maximumTruePeakDbtp: number;
  readonly requireAssetTraceability: boolean;
  readonly rightsWarningsBlockAutomatedReview: false;
}

export interface QualityToolEvidence {
  readonly name: string;
  readonly version: string;
  readonly filter?: string;
}

export interface QualityMeasurement {
  readonly checkId: string;
  readonly status: "passed" | "failed" | "unverifiable";
  readonly value: QualityJsonValue;
  readonly tool: QualityToolEvidence;
}

export interface QualityFinding {
  readonly findingId: string;
  readonly checkId: string;
  readonly severity: QualityFindingSeverity;
  readonly code: string;
  readonly message: string;
  readonly recovery: string;
  readonly cueId?: string;
  readonly sceneId?: string;
  readonly assetId?: string;
}

export interface QualityEvidenceMember {
  readonly memberId: string;
  readonly kind: QualityEvidenceMemberKind;
  readonly mediaType: string;
  readonly byteSize: number;
  readonly contentHash: string;
}

export interface QualityRepresentativeFrame {
  readonly frameId: string;
  readonly timestampMs: number;
  readonly sceneId: string;
  readonly visualRequirementId: string;
  readonly role: string;
  readonly mediaType: "image/png";
  readonly width: number;
  readonly height: number;
  readonly byteSize: number;
  readonly contentHash: string;
}

/** Binary frame member passed between extraction and layout-hiding storage. */
export interface QualityRepresentativeFrameEvidence {
  readonly frame: QualityRepresentativeFrame;
  readonly evidenceMember: QualityEvidenceMember;
  readonly pngBytes: Uint8Array;
}

export interface QualityAttributionEvidence {
  readonly attributionId: string;
  readonly assetId: string;
  readonly memberPath: string;
  readonly sourceLabel: string;
  readonly rightsStatus: string;
  readonly attributionHash: string;
}

export interface PublishCandidateQualityReport {
  readonly schemaId: typeof publishCandidateQualityReportSchemaId;
  readonly schemaVersion: typeof qualitySchemaVersion;
  readonly reportId: string;
  readonly reportHash: string;
  readonly assessmentId: string;
  readonly createdAt: string;
  readonly candidateClassification: "technical-render" | "review-candidate";
  readonly inputs: QualityPackageEvidence;
  readonly policy: PublishCandidateQualityPolicy;
  readonly measurements: readonly QualityMeasurement[];
  readonly findings: readonly QualityFinding[];
  readonly representativeFrames: readonly QualityRepresentativeFrame[];
  readonly attribution: readonly QualityAttributionEvidence[];
}

export interface QualityFrameBaseline {
  readonly schemaId: typeof qualityBaselineSchemaId;
  readonly baselineId: string;
  readonly baselineHash: string;
  readonly reportId: string;
  readonly priorBaselineId?: string;
  readonly frames: readonly {
    readonly frameId: string;
    readonly contentHash: string;
    readonly sceneId: string;
    readonly visualRequirementId: string;
    readonly role: string;
  }[];
  readonly acceptedBy: string;
  readonly acceptedAt: string;
  readonly notes: string;
}

export interface AcceptQualityFrameBaselineInput {
  readonly projectId: string;
  readonly outputHash: string;
  readonly reportId: string;
  readonly reportHash: string;
  readonly frames: readonly { readonly frameId: string; readonly contentHash: string }[];
  readonly priorBaselineId?: string;
  readonly acceptedBy: string;
  readonly notes: string;
}

export type AcceptQualityFrameBaselineResult =
  | { readonly status: "accepted"; readonly baseline: QualityFrameBaseline }
  | { readonly status: "stale" | "blocked"; readonly issues: readonly QualityContractIssue[] };

export interface QualityFrameBaselineComparisonEntry {
  readonly frameId: string;
  readonly status: "added" | "missing" | "changed" | "matched";
  readonly reviewRequired: boolean;
  readonly acceptedHash?: string;
  readonly currentHash?: string;
  readonly sceneId: string;
  readonly visualRequirementId: string;
  readonly role: string;
}

export type CompareQualityFrameBaselineResult =
  | {
      readonly status: "matched" | "review-required" | "no-baseline";
      readonly reportId: string;
      readonly baselineId?: string;
      readonly comparisons: readonly QualityFrameBaselineComparisonEntry[];
    }
  | { readonly status: "stale" | "blocked"; readonly issues: readonly QualityContractIssue[] };

export interface QualityHumanChecklist {
  readonly narrationIntelligible: boolean;
  readonly captionsReadable: boolean;
  readonly visualIntentionSatisfied: boolean;
  readonly representativeFramesReviewed: boolean;
  readonly attributionReviewed: boolean;
}

export interface QualityWarningDisposition {
  readonly findingId: string;
  readonly disposition: string;
}

export interface QualityReviewDecision {
  readonly schemaId: typeof qualityReviewDecisionSchemaId;
  readonly decisionId: string;
  readonly decisionHash: string;
  readonly decision: QualityReviewDecisionKind;
  readonly outputHash: string;
  readonly reportId: string;
  readonly reportHash: string;
  readonly baselineId?: string;
  readonly reviewer: string;
  readonly decidedAt: string;
  readonly checklist: QualityHumanChecklist;
  readonly warningDispositions: readonly QualityWarningDisposition[];
  readonly notes: string;
}

export interface SubmitQualityReviewDecisionCommonInput {
  readonly projectId: string;
  readonly outputHash: string;
  readonly reportId: string;
  readonly reportHash: string;
  readonly reviewer: string;
}

export interface SubmitAcceptedQualityReviewDecisionInput extends SubmitQualityReviewDecisionCommonInput {
  readonly decision: "accepted";
  readonly baselineId: string;
  readonly checklist: QualityHumanChecklist;
  readonly warningDispositions: readonly QualityWarningDisposition[];
  readonly notes?: string;
}

export interface SubmitNegativeQualityReviewDecisionInput extends SubmitQualityReviewDecisionCommonInput {
  readonly decision: "rejected" | "request-changes";
  readonly reason: string;
}

export type SubmitQualityReviewDecisionInput =
  | SubmitAcceptedQualityReviewDecisionInput
  | SubmitNegativeQualityReviewDecisionInput;

export type QualityReviewPrerequisite =
  | "current-report"
  | "passing-report"
  | "baseline"
  | "checklist"
  | "warning-dispositions"
  | "reason";

export interface QualityReviewPrerequisiteIssue {
  readonly code: "missing-prerequisite";
  readonly decision: QualityReviewDecisionKind;
  readonly prerequisite: QualityReviewPrerequisite;
  readonly field: string;
  readonly message: string;
}

export type QualityReviewIssue = QualityContractIssue | QualityReviewPrerequisiteIssue;

export type SubmitQualityReviewDecisionResult =
  | {
      readonly status: "recorded";
      readonly decision: QualityReviewDecision;
      readonly candidateClassification: QualityCandidateClassification;
      readonly recovery: "none" | "regenerate-render-package";
    }
  | { readonly status: "stale" | "blocked"; readonly issues: readonly QualityReviewIssue[] };

export type ReadQualityCandidateClassificationResult =
  | {
      readonly status: "current";
      readonly candidateClassification: QualityCandidateClassification;
      readonly outputHash: string;
      readonly reportId?: string;
      readonly reportHash?: string;
      readonly baselineId?: string;
      readonly decisionId?: string;
    }
  | {
      readonly status: "stale";
      readonly candidateClassification: "technical-render";
      readonly outputHash: string;
      readonly issues: readonly QualityContractIssue[];
    }
  | { readonly status: "blocked"; readonly issues: readonly QualityContractIssue[] };

export interface QualityAssessment {
  readonly schemaVersion: typeof qualitySchemaVersion;
  readonly projectId: string;
  readonly assessmentId: string;
  readonly status: QualityAssessmentStatus;
  readonly input: QualityPackageEvidence;
  readonly policyId: typeof publishCandidateQualityPolicyId;
  readonly queuedAt: string;
  readonly startedAt?: string;
  readonly completedAt?: string;
  readonly issues: readonly QualityContractIssue[];
}

export interface QualityContractIssue {
  readonly code: "unsupported-schema" | "malformed-field" | "inconsistent-evidence" | "stale-input" | "unavailable-input";
  readonly field: string;
  readonly message: string;
  /** Current caption identity when input validation can identify the offending cue. */
  readonly cueId?: string;
  readonly segmentId?: string;
  readonly recovery?: string;
}

export type QualityValidationResult<T> =
  | { readonly valid: true; readonly value: T; readonly issues: readonly [] }
  | { readonly valid: false; readonly issues: readonly QualityContractIssue[] };

export type QualityRepositoryReadResult<T> =
  | { readonly status: "found"; readonly value: T }
  | { readonly status: "missing" }
  | { readonly status: "recovery"; readonly issues: readonly QualityContractIssue[]; readonly lastKnown?: T };

export type CreateQualityAssessmentResult =
  | { readonly status: "created" | "active-assessment"; readonly assessment: QualityAssessment }
  | { readonly status: "stale" | "blocked"; readonly issues: readonly QualityContractIssue[] };

export type PublishQualityReportResult =
  | QualityRepositoryReadResult<PublishCandidateQualityReport>
  | { readonly status: "stale" | "blocked"; readonly issues: readonly QualityContractIssue[] };

export interface QualityDiagnosticEntry {
  readonly timestamp: string;
  readonly level: "info" | "warning" | "error";
  readonly message: string;
}

/** Durable, layout-free evidence boundary. Implementations own atomicity. */
export interface QualityEvidenceRepository {
  createAssessment(input: QualityAssessment): Promise<CreateQualityAssessmentResult>;
  readAssessment(input: { readonly projectId: string; readonly assessmentId: string }): Promise<QualityRepositoryReadResult<QualityAssessment>>;
  readCurrentAssessment(input: { readonly projectId: string; readonly outputHash: string }): Promise<QualityRepositoryReadResult<QualityAssessment>>;
  listAssessments(input: { readonly projectId: string; readonly outputHash: string }): Promise<readonly QualityAssessment[]>;
  transitionAssessment(input: { readonly assessment: QualityAssessment; readonly expectedStatuses: readonly QualityAssessmentStatus[] }): Promise<QualityRepositoryReadResult<QualityAssessment>>;
  appendDiagnostic(input: { readonly projectId: string; readonly assessmentId: string; readonly entry: QualityDiagnosticEntry }): Promise<void>;
  readDiagnostics(input: { readonly projectId: string; readonly assessmentId: string }): Promise<readonly QualityDiagnosticEntry[]>;
  publishReport(input: PublishCandidateQualityReport): Promise<PublishQualityReportResult>;
  readCurrentReport(input: { readonly projectId: string; readonly outputHash: string }): Promise<QualityRepositoryReadResult<PublishCandidateQualityReport>>;
  listReports(input: { readonly projectId: string; readonly outputHash: string }): Promise<readonly PublishCandidateQualityReport[]>;
  recordRepresentativeFrame(input: { readonly projectId: string; readonly assessmentId: string; readonly evidence: QualityRepresentativeFrameEvidence }): Promise<QualityRepositoryReadResult<QualityRepresentativeFrameEvidence>>;
  readRepresentativeFrame(input: { readonly projectId: string; readonly assessmentId: string; readonly frameId: string }): Promise<QualityRepositoryReadResult<QualityRepresentativeFrameEvidence>>;
  recordBaseline(input: { readonly projectId: string; readonly baseline: QualityFrameBaseline }): Promise<QualityRepositoryReadResult<QualityFrameBaseline>>;
  publishBaseline(input: { readonly projectId: string; readonly outputHash: string; readonly baseline: QualityFrameBaseline }): Promise<QualityRepositoryReadResult<QualityFrameBaseline>>;
  readCurrentBaseline(input: { readonly projectId: string; readonly outputHash: string }): Promise<QualityRepositoryReadResult<QualityFrameBaseline>>;
  listBaselines(input: { readonly projectId: string; readonly outputHash: string }): Promise<readonly QualityFrameBaseline[]>;
  recordReviewDecision(input: { readonly projectId: string; readonly decision: QualityReviewDecision }): Promise<QualityRepositoryReadResult<QualityReviewDecision>>;
  publishReviewDecision(input: { readonly projectId: string; readonly decision: QualityReviewDecision }): Promise<QualityRepositoryReadResult<QualityReviewDecision>>;
  listReviewDecisions(input: { readonly projectId: string; readonly outputHash: string }): Promise<readonly QualityReviewDecision[]>;
}

export interface QualityAnalyzerInput {
  readonly assessment: QualityAssessment;
  readonly policy: PublishCandidateQualityPolicy;
  /** Optional cancellation forwarded to bounded production analyzers. */
  readonly signal?: AbortSignal;
}

export type QualityAnalyzerResult =
  | {
      readonly status: "completed";
      readonly measurements: readonly QualityMeasurement[];
      readonly findings: readonly QualityFinding[];
      readonly attribution?: readonly QualityAttributionEvidence[];
      readonly representativeFrameEvidence?: readonly QualityRepresentativeFrameEvidence[];
    }
  | { readonly status: "failed"; readonly issues: readonly QualityContractIssue[] };

/** One injected analyzer may encapsulate several local tool invocations. */
export interface QualityAnalyzer {
  readonly analyzerId: string;
  analyze(input: QualityAnalyzerInput): Promise<QualityAnalyzerResult>;
}

export interface QualityAssessmentScheduler {
  schedule(input: { readonly projectId: string; readonly assessmentId: string }, run: () => Promise<void>): void;
}

export type StartQualityAssessmentResult =
  | { readonly status: "started"; readonly assessment: QualityAssessment }
  | { readonly status: "active-assessment"; readonly assessment: QualityAssessment }
  | { readonly status: "stale" | "blocked"; readonly issues: readonly QualityContractIssue[] };

/** Public orchestration boundary; runtime construction is owned by startup. */
export interface PublishCandidateQualityService {
  startAssessment(input: { readonly projectId: string; readonly outputHash: string }): Promise<StartQualityAssessmentResult>;
  readAssessment(input: { readonly projectId: string; readonly assessmentId: string }): Promise<QualityRepositoryReadResult<QualityAssessment>>;
  readCurrentReport(input: { readonly projectId: string; readonly outputHash: string }): Promise<QualityRepositoryReadResult<PublishCandidateQualityReport>>;
  recordBaseline(input: { readonly projectId: string; readonly baseline: QualityFrameBaseline }): Promise<QualityRepositoryReadResult<QualityFrameBaseline>>;
  acceptFrameBaseline(input: AcceptQualityFrameBaselineInput): Promise<AcceptQualityFrameBaselineResult>;
  compareCurrentFrameBaseline(input: { readonly projectId: string; readonly outputHash: string; readonly reportId: string; readonly reportHash: string }): Promise<CompareQualityFrameBaselineResult>;
  readCurrentFrameBaseline(input: { readonly projectId: string; readonly outputHash: string }): Promise<QualityRepositoryReadResult<QualityFrameBaseline>>;
  listFrameBaselines(input: { readonly projectId: string; readonly outputHash: string }): Promise<readonly QualityFrameBaseline[]>;
  recordReviewDecision(input: { readonly projectId: string; readonly decision: QualityReviewDecision }): Promise<QualityRepositoryReadResult<QualityReviewDecision>>;
  submitReviewDecision(input: SubmitQualityReviewDecisionInput): Promise<SubmitQualityReviewDecisionResult>;
  listReviewDecisions(input: { readonly projectId: string; readonly outputHash: string }): Promise<readonly QualityReviewDecision[]>;
  readCandidateClassification(input: { readonly projectId: string; readonly outputHash: string }): Promise<ReadQualityCandidateClassificationResult>;
}

export function validatePublishCandidateQualityPolicy(value: unknown): QualityValidationResult<PublishCandidateQualityPolicy> {
  const record = asRecord(value);
  const issues: QualityContractIssue[] = [];
  requireLiteral(record, "policyId", publishCandidateQualityPolicyId, issues);
  requireNonNegative(record, "durationToleranceSeconds", issues);
  requireBooleanFields(record, ["requireVideoStream", "requireAudioStream", "requireExactResolution", "requireExactFps", "requireAssetTraceability"], issues);
  requireNonNegative(record, "maxUnexpectedBlackSpanSeconds", issues);
  requireNonNegative(record, "maxUnexpectedFrozenSpanSeconds", issues);
  requireRange(record, "requiredCaptionCoverageRatio", 0, 1, issues);
  requirePositive(record, "maxCaptionReadingSpeedCharactersPerSecond", issues);
  const safeArea = asRecord(record?.captionSafeAreaInsetsNormalized);
  const safeAreaFields = ["top", "right", "bottom", "left"] as const;
  if (safeArea === undefined || safeAreaFields.some((field) => !isFiniteNumber(safeArea[field]) || Number(safeArea[field]) < 0 || Number(safeArea[field]) >= 0.5) ||
    Number(safeArea.top) + Number(safeArea.bottom) >= 1 || Number(safeArea.left) + Number(safeArea.right) >= 1) {
    issues.push(issue("captionSafeAreaInsetsNormalized", "Expected normalized edge insets from 0 inclusive to 0.5 exclusive with remaining frame area."));
  }
  const loudness = asRecord(record?.integratedLoudnessLufs);
  if (loudness === undefined || !isFiniteNumber(loudness.minimum) || !isFiniteNumber(loudness.maximum) || loudness.minimum > loudness.maximum) {
    issues.push(issue("integratedLoudnessLufs", "Expected an ordered finite minimum and maximum."));
  }
  if (!isFiniteNumber(record?.maximumTruePeakDbtp) || record.maximumTruePeakDbtp > 0) {
    issues.push(issue("maximumTruePeakDbtp", "Expected a finite value at or below 0 dBTP."));
  }
  requireLiteral(record, "rightsWarningsBlockAutomatedReview", false, issues);
  return finish(value, issues);
}

export function validatePublishCandidateQualityReport(value: unknown): QualityValidationResult<PublishCandidateQualityReport> {
  const record = asRecord(value);
  const issues: QualityContractIssue[] = [];
  requireLiteral(record, "schemaId", publishCandidateQualityReportSchemaId, issues);
  requireLiteral(record, "schemaVersion", qualitySchemaVersion, issues);
  requireStrings(record, ["reportId", "assessmentId", "createdAt"], issues);
  requireHash(record, "reportHash", issues);
  if (!qualityCandidateClassifications.slice(0, 2).includes(record?.candidateClassification as "technical-render" | "review-candidate")) {
    issues.push(issue("candidateClassification", "Expected technical-render or review-candidate."));
  }
  if (validatePublishCandidateQualityPolicy(record?.policy).valid === false) issues.push(issue("policy", "Expected a valid v1 quality policy."));
  if (!isCurrentPackageEvidence(record?.inputs)) issues.push(issue("inputs", "Expected exact current output and package evidence."));
  requireArray(record, "measurements", issues);
  requireArray(record, "findings", issues);
  requireArray(record, "representativeFrames", issues);
  requireArray(record, "attribution", issues);
  return finish(value, issues);
}

export function validateQualityBaseline(value: unknown): QualityValidationResult<QualityFrameBaseline> {
  const record = asRecord(value);
  const issues: QualityContractIssue[] = [];
  requireLiteral(record, "schemaId", qualityBaselineSchemaId, issues);
  requireStrings(record, ["baselineId", "reportId", "acceptedBy", "acceptedAt", "notes"], issues);
  requireHash(record, "baselineHash", issues);
  if (!Array.isArray(record?.frames) || record.frames.length === 0 || record.frames.some((frame) => {
    const item = asRecord(frame);
    return !isNonEmptyString(item?.frameId)
      || !isHash(item?.contentHash)
      || !isNonEmptyString(item?.sceneId)
      || !isNonEmptyString(item?.visualRequirementId)
      || !isNonEmptyString(item?.role);
  })) issues.push(issue("frames", "Expected at least one frame identity and content hash."));
  return finish(value, issues);
}

export function validateQualityReviewDecision(value: unknown): QualityValidationResult<QualityReviewDecision> {
  const record = asRecord(value);
  const issues: QualityContractIssue[] = [];
  requireLiteral(record, "schemaId", qualityReviewDecisionSchemaId, issues);
  requireStrings(record, ["decisionId", "reportId", "reviewer", "decidedAt"], issues);
  requireHash(record, "decisionHash", issues);
  requireHash(record, "outputHash", issues);
  requireHash(record, "reportHash", issues);
  if (!qualityReviewDecisions.includes(record?.decision as QualityReviewDecisionKind)) issues.push(issue("decision", "Expected accepted, rejected, or request-changes."));
  if (typeof record?.notes !== "string" || (record.decision !== "accepted" && record.notes.trim() === "")) {
    issues.push(issue("notes", "Expected a string, with a non-blank explanation for rejection or requested changes."));
  }
  const checklist = asRecord(record?.checklist);
  const checklistFields = ["narrationIntelligible", "captionsReadable", "visualIntentionSatisfied", "representativeFramesReviewed", "attributionReviewed"];
  if (checklist === undefined || checklistFields.some((field) => typeof checklist[field] !== "boolean")) {
    issues.push(issue("checklist", "Expected every required human-review checklist decision."));
  }
  requireArray(record, "warningDispositions", issues);
  return finish(value, issues);
}

export function validateQualityAssessment(value: unknown): QualityValidationResult<QualityAssessment> {
  const record = asRecord(value);
  const issues: QualityContractIssue[] = [];
  requireLiteral(record, "schemaVersion", qualitySchemaVersion, issues);
  requireStrings(record, ["projectId", "assessmentId", "queuedAt"], issues);
  requireLiteral(record, "policyId", publishCandidateQualityPolicyId, issues);
  if (!qualityAssessmentStatuses.includes(record?.status as QualityAssessmentStatus)) issues.push(issue("status", "Expected a supported assessment status."));
  if (!isCurrentPackageEvidence(record?.input)) issues.push(issue("input", "Expected exact current output and package evidence."));
  requireArray(record, "issues", issues);
  return finish(value, issues);
}

function finish<T>(value: unknown, issues: QualityContractIssue[]): QualityValidationResult<T> {
  return issues.length === 0
    ? { valid: true, value: value as T, issues: [] }
    : { valid: false, issues };
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

function issue(field: string, message: string): QualityContractIssue {
  return { code: "malformed-field", field, message };
}

function requireLiteral(record: Record<string, unknown> | undefined, field: string, expected: unknown, issues: QualityContractIssue[]): void {
  if (record?.[field] !== expected) issues.push(issue(field, `Expected ${String(expected)}.`));
}

function requireStrings(record: Record<string, unknown> | undefined, fields: readonly string[], issues: QualityContractIssue[]): void {
  for (const field of fields) if (!isNonEmptyString(record?.[field])) issues.push(issue(field, "Expected a non-empty string."));
}

function requireBooleanFields(record: Record<string, unknown> | undefined, fields: readonly string[], issues: QualityContractIssue[]): void {
  for (const field of fields) if (typeof record?.[field] !== "boolean") issues.push(issue(field, "Expected a boolean."));
}

function requireArray(record: Record<string, unknown> | undefined, field: string, issues: QualityContractIssue[]): void {
  if (!Array.isArray(record?.[field])) issues.push(issue(field, "Expected an array."));
}

function requireHash(record: Record<string, unknown> | undefined, field: string, issues: QualityContractIssue[]): void {
  if (!isHash(record?.[field])) issues.push(issue(field, "Expected a sha256 content identity."));
}

function requireNonNegative(record: Record<string, unknown> | undefined, field: string, issues: QualityContractIssue[]): void {
  if (!isFiniteNumber(record?.[field]) || record[field] < 0) issues.push(issue(field, "Expected a finite non-negative number."));
}

function requirePositive(record: Record<string, unknown> | undefined, field: string, issues: QualityContractIssue[]): void {
  if (!isFiniteNumber(record?.[field]) || record[field] <= 0) issues.push(issue(field, "Expected a finite positive number."));
}

function requireRange(record: Record<string, unknown> | undefined, field: string, minimum: number, maximum: number, issues: QualityContractIssue[]): void {
  if (!isFiniteNumber(record?.[field]) || record[field] < minimum || record[field] > maximum) issues.push(issue(field, `Expected a value from ${minimum} to ${maximum}.`));
}

function isCurrentPackageEvidence(value: unknown): boolean {
  const record = asRecord(value);
  const output = asRecord(record?.output);
  return record?.status === "current"
    && isNonEmptyString(record.packageId)
    && Number.isInteger(record.packageVersion)
    && isHash(record.packageHash)
    && isNonEmptyString(record.approvalId)
    && isHash(record.upstreamHash)
    && isHash(record.attributionHash)
    && output !== undefined
    && isNonEmptyString(output.projectId)
    && isNonEmptyString(output.attemptId)
    && isHash(output.outputHash);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isHash(value: unknown): value is string {
  return typeof value === "string" && /^sha256:[a-f0-9]{64}$/.test(value);
}

export {
  defaultPublishCandidateQualityPolicy,
  evaluatePublishCandidateQualityPolicy
} from "./policy.js";
export type {
  QualityPolicyEvaluationInput,
  QualityPolicyEvaluationResult
} from "./policy.js";
