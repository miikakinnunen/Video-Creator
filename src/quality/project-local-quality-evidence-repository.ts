/**
 * Owns project-local quality evidence persistence behind the layout-free
 * QualityEvidenceRepository boundary. It isolates versioned evidence, writes
 * mutable indexes atomically, and never returns resolved filesystem paths.
 */
import { createHash } from "node:crypto";
import { appendFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import {
  qualityAssessmentStatuses,
  qualitySchemaVersion,
  validateQualityAssessment,
  validateQualityBaseline,
  validateQualityReviewDecision,
  validatePublishCandidateQualityReport,
  type PublishCandidateQualityReport,
  type QualityAssessment,
  type QualityAssessmentStatus,
  type QualityContractIssue,
  type QualityDiagnosticEntry,
  type QualityEvidenceRepository,
  type QualityFrameBaseline,
  type QualityRepresentativeFrameEvidence,
  type QualityRepositoryReadResult,
  type QualityReviewDecision
} from "./index.js";

const qualityRoot = "artifacts/quality";
const assessmentsRoot = `${qualityRoot}/assessments`;
const assessmentIndexPath = `${assessmentsRoot}/index.json`;
const reportsRoot = `${qualityRoot}/reports`;
const framesRoot = `${qualityRoot}/frames`;
const decisionsRoot = `${qualityRoot}/review-decisions`;
const baselinesRoot = `${qualityRoot}/baselines`;
const terminalStatuses = new Set<QualityAssessmentStatus>(["succeeded", "failed", "interrupted"]);

interface AssessmentIndexEntry {
  readonly currentAssessmentId: string;
  readonly assessmentIds: readonly string[];
}

interface PersistedAssessmentIndex {
  readonly schemaVersion: typeof qualitySchemaVersion;
  readonly outputs: Readonly<Record<string, AssessmentIndexEntry>>;
}

interface PersistedIdIndex {
  readonly schemaVersion: typeof qualitySchemaVersion;
  readonly ids: readonly string[];
}

interface PersistedActiveReport {
  readonly schemaVersion: typeof qualitySchemaVersion;
  readonly reportId: string;
  readonly reportHash: string;
}

interface PersistedActiveBaseline {
  readonly schemaVersion: typeof qualitySchemaVersion;
  readonly baselineId: string;
  readonly baselineHash: string;
}

/** Resolves one project without exposing workspace layout to repository callers. */
export interface QualityEvidenceProjectLocator {
  resolveProjectPath(input: { readonly projectId: string }): Promise<string | undefined>;
}

/** Atomic file replacement boundary used by production and failure-path tests. */
export interface QualityEvidenceAtomicWriter {
  write(path: string, contents: string): Promise<void>;
}

export interface ProjectLocalQualityEvidenceRepositoryDependencies {
  readonly projectLocator: QualityEvidenceProjectLocator;
  readonly atomicWriter?: QualityEvidenceAtomicWriter;
}

/** Creates the durable project-local quality evidence repository. */
export function createProjectLocalQualityEvidenceRepository(
  dependencies: ProjectLocalQualityEvidenceRepositoryDependencies
): QualityEvidenceRepository {
  const writer = dependencies.atomicWriter ?? { write: atomicWrite };
  const locks = new Map<string, Promise<void>>();

  return {
    async createAssessment(input) {
      return withProjectLock(locks, input.projectId, async () => {
        const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
        if (projectPath === undefined) {
          return { status: "blocked", issues: [unavailableIssue("projectId", `Quality project ${input.projectId} could not be resolved.`)] };
        }
        const validation = validateQualityAssessment(input);
        if (!validation.valid) return { status: "blocked", issues: validation.issues };

        const indexResult = await readAssessmentIndex(projectPath);
        const index = indexResult.status === "found" ? indexResult.value : emptyAssessmentIndex();
        const outputHash = input.input.output.outputHash;
        const entry = index.outputs[outputHash];
        if (entry !== undefined) {
          const current = await readAssessmentAt(projectPath, input.projectId, entry.currentAssessmentId);
          if (current.status === "found" && !terminalStatuses.has(current.value.status)) {
            return { status: "active-assessment", assessment: current.value };
          }
        }

        const existing = await readAssessmentAt(projectPath, input.projectId, input.assessmentId);
        if (existing.status === "found") return { status: "active-assessment", assessment: existing.value };
        await writer.write(assessmentStatePath(projectPath, input.assessmentId), serialize(input));
        const nextEntry = {
          currentAssessmentId: input.assessmentId,
          assessmentIds: [input.assessmentId, ...(entry?.assessmentIds ?? []).filter((id) => id !== input.assessmentId)]
        };
        await writer.write(join(projectPath, assessmentIndexPath), serialize({
          schemaVersion: qualitySchemaVersion,
          outputs: { ...index.outputs, [outputHash]: nextEntry }
        } satisfies PersistedAssessmentIndex));
        return { status: "created", assessment: clone(input) };
      });
    },

    async readAssessment(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
      if (projectPath === undefined) return recovery(`Quality project ${input.projectId} could not be resolved.`);
      return readAssessmentAt(projectPath, input.projectId, input.assessmentId);
    },

    async readCurrentAssessment(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
      if (projectPath === undefined) return recovery(`Quality project ${input.projectId} could not be resolved.`);
      const index = await readAssessmentIndex(projectPath);
      if (index.status === "recovery") return { status: "recovery", issues: index.issues };
      if (index.status === "missing") return { status: "missing" };
      const assessmentId = index.value.outputs[input.outputHash]?.currentAssessmentId;
      return assessmentId === undefined ? { status: "missing" } : readAssessmentAt(projectPath, input.projectId, assessmentId);
    },

    async listAssessments(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
      if (projectPath === undefined) return [];
      const index = await readAssessmentIndex(projectPath);
      if (index.status !== "found") return [];
      return readFoundValues(index.value.outputs[input.outputHash]?.assessmentIds ?? [], (assessmentId) =>
        readAssessmentAt(projectPath, input.projectId, assessmentId));
    },

    async transitionAssessment(input) {
      return withProjectLock(locks, input.assessment.projectId, async () => {
        const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.assessment.projectId });
        if (projectPath === undefined) return recovery(`Quality project ${input.assessment.projectId} could not be resolved.`);
        const current = await readAssessmentAt(projectPath, input.assessment.projectId, input.assessment.assessmentId);
        if (current.status !== "found") return current;
        if (!input.expectedStatuses.includes(current.value.status)) return current;
        if (terminalStatuses.has(current.value.status) || !validTransition(current.value.status, input.assessment.status)) {
          return recovery(`Assessment ${input.assessment.assessmentId} cannot transition from ${current.value.status} to ${input.assessment.status}.`);
        }
        const validation = validateQualityAssessment(input.assessment);
        if (!validation.valid) return { status: "recovery", issues: validation.issues, lastKnown: current.value };
        await writer.write(assessmentStatePath(projectPath, input.assessment.assessmentId), serialize(input.assessment));
        return { status: "found", value: clone(input.assessment) };
      });
    },

    async appendDiagnostic(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
      if (projectPath === undefined) throw new Error(`Quality project ${input.projectId} could not be resolved.`);
      const path = diagnosticPath(projectPath, input.assessmentId);
      await mkdir(dirname(path), { recursive: true });
      await appendFile(path, `${JSON.stringify(input.entry)}\n`, "utf8");
    },

    async readDiagnostics(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
      if (projectPath === undefined) return [];
      const raw = await readOptional(diagnosticPath(projectPath, input.assessmentId));
      if (raw === undefined || raw.trim() === "") return [];
      return raw.trimEnd().split("\n").map((line) => JSON.parse(line) as QualityDiagnosticEntry);
    },

    async publishReport(input) {
      const projectId = input.inputs.output.projectId;
      return withProjectLock(locks, projectId, async () => {
        const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId });
        if (projectPath === undefined) return recovery(`Quality project ${projectId} could not be resolved.`);
        const report = withDeterministicReportHash(input);
        const validation = validatePublishCandidateQualityReport(report);
        if (!validation.valid) return { status: "recovery", issues: validation.issues };
        const existing = await readReportAt(projectPath, input.reportId);
        if (existing.status === "found") {
          return existing.value.reportHash === report.reportHash
            ? existing
            : recovery(`Report ${input.reportId} is immutable and already contains different evidence.`, existing.value);
        }
        if (existing.status === "recovery") return existing;

        await writer.write(reportPath(projectPath, report.reportId), serialize(report));
        const outputHash = report.inputs.output.outputHash;
        const reportIndex = await readIdIndex(reportIndexPath(projectPath, outputHash));
        const reportIds = [report.reportId, ...(reportIndex?.ids ?? []).filter((id) => id !== report.reportId)];
        await writer.write(reportIndexPath(projectPath, outputHash), serialize({ schemaVersion: qualitySchemaVersion, ids: reportIds } satisfies PersistedIdIndex));
        await writer.write(activeReportPath(projectPath, outputHash), serialize({
          schemaVersion: qualitySchemaVersion,
          reportId: report.reportId,
          reportHash: report.reportHash
        } satisfies PersistedActiveReport));
        return { status: "found", value: clone(report) };
      });
    },

    async readCurrentReport(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
      if (projectPath === undefined) return recovery(`Quality project ${input.projectId} could not be resolved.`);
      const raw = await readOptional(activeReportPath(projectPath, input.outputHash));
      if (raw === undefined) return { status: "missing" };
      try {
        const active = JSON.parse(raw) as Partial<PersistedActiveReport>;
        if (active.schemaVersion !== qualitySchemaVersion || typeof active.reportId !== "string" || typeof active.reportHash !== "string") {
          return recovery("The active quality report pointer is invalid.");
        }
        const report = await readReportAt(projectPath, active.reportId);
        if (report.status !== "found") return report;
        return report.value.reportHash === active.reportHash
          ? report
          : recovery("The active quality report pointer does not match its immutable report.", report.value);
      } catch (error) {
        return recovery(`The active quality report pointer is corrupt: ${errorMessage(error)}`);
      }
    },

    async listReports(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
      if (projectPath === undefined) return [];
      const index = await readIdIndex(reportIndexPath(projectPath, input.outputHash));
      return readFoundValues(index?.ids ?? [], (reportId) => readReportAt(projectPath, reportId));
    },

    async recordRepresentativeFrame(input) {
      return withProjectLock(locks, input.projectId, async () => {
        const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
        if (projectPath === undefined) return recovery(`Quality project ${input.projectId} could not be resolved.`);
        const issue = validateFrameEvidence(input.evidence);
        if (issue !== undefined) return { status: "recovery", issues: [issue] };
        const existing = await readFrameAt(projectPath, input.assessmentId, input.evidence.frame.frameId);
        if (existing.status === "found") {
          return sameFrameEvidence(existing.value, input.evidence)
            ? existing
            : recovery("Immutable representative frame evidence already exists with different content.", existing.value);
        }
        if (existing.status === "recovery") return existing;

        const pngPath = framePngPath(projectPath, input.assessmentId, input.evidence.frame.frameId);
        await atomicWriteBytes(pngPath, input.evidence.pngBytes);
        await writer.write(frameMetadataPath(projectPath, input.assessmentId, input.evidence.frame.frameId), serialize({
          schemaVersion: qualitySchemaVersion,
          frame: input.evidence.frame,
          evidenceMember: input.evidence.evidenceMember
        }));
        return { status: "found", value: clone(input.evidence) };
      });
    },

    async readRepresentativeFrame(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
      if (projectPath === undefined) return recovery(`Quality project ${input.projectId} could not be resolved.`);
      return readFrameAt(projectPath, input.assessmentId, input.frameId);
    },

    async recordBaseline(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
      if (projectPath === undefined) return recovery(`Quality project ${input.projectId} could not be resolved.`);
      const validation = validateQualityBaseline(input.baseline);
      if (!validation.valid) return { status: "recovery", issues: validation.issues };
      return writeImmutable(writer, baselinePath(projectPath, input.baseline.baselineId), input.baseline, validateQualityBaseline);
    },

    async publishBaseline(input) {
      return withProjectLock(locks, input.projectId, async () => {
        const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
        if (projectPath === undefined) return recovery(`Quality project ${input.projectId} could not be resolved.`);
        const baseline = withDeterministicBaselineHash(input.baseline);
        const validation = validateQualityBaseline(baseline);
        if (!validation.valid) return { status: "recovery", issues: validation.issues };
        const stored = await writeImmutable(writer, baselinePath(projectPath, baseline.baselineId), baseline, validateQualityBaseline);
        if (stored.status !== "found") return stored;
        const indexPath = baselineIndexPath(projectPath, input.outputHash);
        const index = await readIdIndex(indexPath);
        await writer.write(indexPath, serialize({
          schemaVersion: qualitySchemaVersion,
          ids: [baseline.baselineId, ...(index?.ids ?? []).filter((id) => id !== baseline.baselineId)]
        } satisfies PersistedIdIndex));
        await writer.write(activeBaselinePath(projectPath, input.outputHash), serialize({
          schemaVersion: qualitySchemaVersion,
          baselineId: baseline.baselineId,
          baselineHash: baseline.baselineHash
        } satisfies PersistedActiveBaseline));
        return stored;
      });
    },

    async readCurrentBaseline(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
      if (projectPath === undefined) return recovery(`Quality project ${input.projectId} could not be resolved.`);
      const raw = await readOptional(activeBaselinePath(projectPath, input.outputHash));
      if (raw === undefined) return { status: "missing" };
      try {
        const active = JSON.parse(raw) as Partial<PersistedActiveBaseline>;
        if (active.schemaVersion !== qualitySchemaVersion || typeof active.baselineId !== "string" || typeof active.baselineHash !== "string") {
          return recovery("The active quality baseline pointer is invalid.");
        }
        const baseline = await readBaselineAt(projectPath, active.baselineId);
        if (baseline.status !== "found") return baseline;
        return baseline.value.baselineHash === active.baselineHash
          ? baseline
          : recovery("The active quality baseline pointer does not match its immutable baseline.", baseline.value);
      } catch (error) {
        return recovery(`The active quality baseline pointer is corrupt: ${errorMessage(error)}`);
      }
    },

    async listBaselines(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
      if (projectPath === undefined) return [];
      const index = await readIdIndex(baselineIndexPath(projectPath, input.outputHash));
      return readFoundValues(index?.ids ?? [], (baselineId) => readBaselineAt(projectPath, baselineId));
    },

    async recordReviewDecision(input) {
      return withProjectLock(locks, input.projectId, async () => {
        const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
        if (projectPath === undefined) return recovery(`Quality project ${input.projectId} could not be resolved.`);
        const validation = validateQualityReviewDecision(input.decision);
        if (!validation.valid) return { status: "recovery", issues: validation.issues };
        const stored = await writeImmutable(writer, decisionPath(projectPath, input.decision.decisionId), input.decision, validateQualityReviewDecision);
        if (stored.status !== "found") return stored;
        const indexPath = decisionIndexPath(projectPath, input.decision.outputHash);
        const index = await readIdIndex(indexPath);
        await writer.write(indexPath, serialize({
          schemaVersion: qualitySchemaVersion,
          ids: [input.decision.decisionId, ...(index?.ids ?? []).filter((id) => id !== input.decision.decisionId)]
        } satisfies PersistedIdIndex));
        return stored;
      });
    },

    async publishReviewDecision(input) {
      return withProjectLock(locks, input.projectId, async () => {
        const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
        if (projectPath === undefined) return recovery(`Quality project ${input.projectId} could not be resolved.`);
        const decision = withDeterministicDecisionHash(input.decision);
        const validation = validateQualityReviewDecision(decision);
        if (!validation.valid) return { status: "recovery", issues: validation.issues };
        const stored = await writeImmutable(writer, decisionPath(projectPath, decision.decisionId), decision, validateQualityReviewDecision);
        if (stored.status !== "found") return stored;
        const indexPath = decisionIndexPath(projectPath, decision.outputHash);
        const index = await readIdIndex(indexPath);
        await writer.write(indexPath, serialize({
          schemaVersion: qualitySchemaVersion,
          ids: [decision.decisionId, ...(index?.ids ?? []).filter((id) => id !== decision.decisionId)]
        } satisfies PersistedIdIndex));
        return stored;
      });
    },

    async listReviewDecisions(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath({ projectId: input.projectId });
      if (projectPath === undefined) return [];
      const index = await readIdIndex(decisionIndexPath(projectPath, input.outputHash));
      return readFoundValues(index?.ids ?? [], (decisionId) => readDecisionAt(projectPath, decisionId));
    }
  };
}

function validTransition(from: QualityAssessmentStatus, to: QualityAssessmentStatus): boolean {
  if (!(qualityAssessmentStatuses as readonly string[]).includes(to)) return false;
  if (from === "queued") return to === "running" || terminalStatuses.has(to);
  return from === "running" && terminalStatuses.has(to);
}

function emptyAssessmentIndex(): PersistedAssessmentIndex {
  return { schemaVersion: qualitySchemaVersion, outputs: {} };
}

async function readAssessmentIndex(projectPath: string): Promise<QualityRepositoryReadResult<PersistedAssessmentIndex>> {
  const path = join(projectPath, assessmentIndexPath);
  const raw = await readOptional(path);
  if (raw === undefined) {
    return await readOptional(`${path}.partial`) === undefined ? { status: "found", value: emptyAssessmentIndex() } : recovery("The assessment index has an incomplete write.");
  }
  try {
    const value = JSON.parse(raw) as Partial<PersistedAssessmentIndex>;
    if (value.schemaVersion !== qualitySchemaVersion || !isRecord(value.outputs)) return recovery("The assessment index is invalid.");
    return { status: "found", value: value as PersistedAssessmentIndex };
  } catch (error) {
    return recovery(`The assessment index is corrupt: ${errorMessage(error)}`);
  }
}

async function readAssessmentAt(projectPath: string, projectId: string, assessmentId: string): Promise<QualityRepositoryReadResult<QualityAssessment>> {
  const path = assessmentStatePath(projectPath, assessmentId);
  const raw = await readOptional(path);
  if (raw === undefined) {
    return await readOptional(`${path}.partial`) === undefined ? { status: "missing" } : recovery(`Assessment ${assessmentId} has an incomplete state write.`);
  }
  try {
    const value = JSON.parse(raw) as QualityAssessment;
    const validation = validateQualityAssessment(value);
    if (!validation.valid || value.projectId !== projectId || value.assessmentId !== assessmentId) {
      return recovery(`Assessment ${assessmentId} has invalid durable state.`);
    }
    return { status: "found", value: clone(value) };
  } catch (error) {
    return recovery(`Assessment ${assessmentId} is corrupt: ${errorMessage(error)}`);
  }
}

async function readReportAt(projectPath: string, reportId: string): Promise<QualityRepositoryReadResult<PublishCandidateQualityReport>> {
  return readValidated(reportPath(projectPath, reportId), validatePublishCandidateQualityReport, `Report ${reportId}`);
}

async function readDecisionAt(projectPath: string, decisionId: string): Promise<QualityRepositoryReadResult<QualityReviewDecision>> {
  return readValidated(decisionPath(projectPath, decisionId), validateQualityReviewDecision, `Review decision ${decisionId}`);
}

async function readBaselineAt(projectPath: string, baselineId: string): Promise<QualityRepositoryReadResult<QualityFrameBaseline>> {
  return readValidated(baselinePath(projectPath, baselineId), validateQualityBaseline, `Baseline ${baselineId}`);
}

async function readFrameAt(
  projectPath: string,
  assessmentId: string,
  frameId: string
): Promise<QualityRepositoryReadResult<QualityRepresentativeFrameEvidence>> {
  const metadata = await readOptional(frameMetadataPath(projectPath, assessmentId, frameId));
  const pngBytes = await readOptionalBytes(framePngPath(projectPath, assessmentId, frameId));
  if (metadata === undefined && pngBytes === undefined) return { status: "missing" };
  if (metadata === undefined || pngBytes === undefined) return recovery(`Representative frame ${frameId} has incomplete durable evidence.`);
  try {
    const parsed = JSON.parse(metadata) as { schemaVersion?: unknown; frame?: unknown; evidenceMember?: unknown };
    if (parsed.schemaVersion !== qualitySchemaVersion || !isRecord(parsed.frame) || !isRecord(parsed.evidenceMember)) {
      return recovery(`Representative frame ${frameId} metadata is invalid.`);
    }
    const evidence = { frame: parsed.frame, evidenceMember: parsed.evidenceMember, pngBytes } as unknown as QualityRepresentativeFrameEvidence;
    const issue = validateFrameEvidence(evidence);
    return issue === undefined ? { status: "found", value: clone(evidence) } : { status: "recovery", issues: [issue] };
  } catch (error) {
    return recovery(`Representative frame ${frameId} metadata is corrupt: ${errorMessage(error)}`);
  }
}

async function readValidated<T>(
  path: string,
  validate: (value: unknown) => { readonly valid: true; readonly value: T } | { readonly valid: false; readonly issues: readonly QualityContractIssue[] },
  label: string
): Promise<QualityRepositoryReadResult<T>> {
  const raw = await readOptional(path);
  if (raw === undefined) return { status: "missing" };
  try {
    const validation = validate(JSON.parse(raw));
    return validation.valid ? { status: "found", value: clone(validation.value) } : { status: "recovery", issues: validation.issues };
  } catch (error) {
    return recovery(`${label} is corrupt: ${errorMessage(error)}`);
  }
}

async function writeImmutable<T>(
  writer: QualityEvidenceAtomicWriter,
  path: string,
  value: T,
  validate: (value: unknown) => { readonly valid: true; readonly value: T } | { readonly valid: false; readonly issues: readonly QualityContractIssue[] }
): Promise<QualityRepositoryReadResult<T>> {
  const existing = await readValidated(path, validate, "Immutable quality evidence");
  if (existing.status === "found") {
    return stableStringify(existing.value) === stableStringify(value)
      ? existing
      : recovery("Immutable quality evidence already exists with different content.", existing.value);
  }
  if (existing.status === "recovery") return existing;
  await writer.write(path, serialize(value));
  return { status: "found", value: clone(value) };
}

async function readIdIndex(path: string): Promise<PersistedIdIndex | undefined> {
  const raw = await readOptional(path);
  if (raw === undefined) return undefined;
  try {
    const value = JSON.parse(raw) as Partial<PersistedIdIndex>;
    return value.schemaVersion === qualitySchemaVersion && Array.isArray(value.ids) && value.ids.every((id) => typeof id === "string")
      ? value as PersistedIdIndex
      : undefined;
  } catch {
    return undefined;
  }
}

async function readFoundValues<T>(
  ids: readonly string[],
  read: (id: string) => Promise<QualityRepositoryReadResult<T>>
): Promise<readonly T[]> {
  const values: T[] = [];
  for (const id of ids) {
    const result = await read(id);
    if (result.status === "found") values.push(result.value);
  }
  return values;
}

function withDeterministicReportHash(report: PublishCandidateQualityReport): PublishCandidateQualityReport {
  const { reportHash: _declaredHash, ...meaningful } = report;
  return { ...report, reportHash: `sha256:${createHash("sha256").update(stableStringify(meaningful)).digest("hex")}` };
}

function withDeterministicBaselineHash(baseline: QualityFrameBaseline): QualityFrameBaseline {
  const { baselineHash: _declaredHash, ...meaningful } = baseline;
  return { ...baseline, baselineHash: `sha256:${createHash("sha256").update(stableStringify(meaningful)).digest("hex")}` };
}

function withDeterministicDecisionHash(decision: QualityReviewDecision): QualityReviewDecision {
  const { decisionHash: _declaredHash, ...meaningful } = decision;
  return { ...decision, decisionHash: `sha256:${createHash("sha256").update(stableStringify(meaningful)).digest("hex")}` };
}

function assessmentStatePath(projectPath: string, assessmentId: string): string {
  return join(projectPath, assessmentsRoot, encodeURIComponent(assessmentId), "state.json");
}

function diagnosticPath(projectPath: string, assessmentId: string): string {
  return join(projectPath, assessmentsRoot, encodeURIComponent(assessmentId), "diagnostics.jsonl");
}

function reportPath(projectPath: string, reportId: string): string {
  return join(projectPath, reportsRoot, encodeURIComponent(reportId), "report.json");
}

function framePngPath(projectPath: string, assessmentId: string, frameId: string): string {
  return join(projectPath, framesRoot, encodeURIComponent(assessmentId), encodeURIComponent(frameId), "frame.png");
}

function frameMetadataPath(projectPath: string, assessmentId: string, frameId: string): string {
  return join(projectPath, framesRoot, encodeURIComponent(assessmentId), encodeURIComponent(frameId), "metadata.json");
}

function reportIndexPath(projectPath: string, outputHash: string): string {
  return join(projectPath, reportsRoot, "by-output", encodeURIComponent(outputHash), "index.json");
}

function activeReportPath(projectPath: string, outputHash: string): string {
  return join(projectPath, reportsRoot, "by-output", encodeURIComponent(outputHash), "active.json");
}

function decisionPath(projectPath: string, decisionId: string): string {
  return join(projectPath, decisionsRoot, encodeURIComponent(decisionId), "decision.json");
}

function decisionIndexPath(projectPath: string, outputHash: string): string {
  return join(projectPath, decisionsRoot, "by-output", encodeURIComponent(outputHash), "index.json");
}

function baselinePath(projectPath: string, baselineId: string): string {
  return join(projectPath, baselinesRoot, encodeURIComponent(baselineId), "baseline.json");
}

function baselineIndexPath(projectPath: string, outputHash: string): string {
  return join(projectPath, baselinesRoot, "by-output", encodeURIComponent(outputHash), "index.json");
}

function activeBaselinePath(projectPath: string, outputHash: string): string {
  return join(projectPath, baselinesRoot, "by-output", encodeURIComponent(outputHash), "active.json");
}

function recovery<T>(message: string, lastKnown?: T): QualityRepositoryReadResult<T> {
  return {
    status: "recovery",
    issues: [{ code: "inconsistent-evidence", field: "persistence", message }],
    ...(lastKnown === undefined ? {} : { lastKnown: clone(lastKnown) })
  };
}

function unavailableIssue(field: string, message: string): QualityContractIssue {
  return { code: "unavailable-input", field, message };
}

async function atomicWrite(path: string, contents: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const partial = `${path}.partial`;
  await writeFile(partial, contents, "utf8");
  await rename(partial, path);
}

async function atomicWriteBytes(path: string, contents: Uint8Array): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const partial = `${path}.partial`;
  await writeFile(partial, contents);
  await rename(partial, path);
}

async function readOptional(path: string): Promise<string | undefined> {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") return undefined;
    throw error;
  }
}

async function readOptionalBytes(path: string): Promise<Uint8Array | undefined> {
  try {
    return await readFile(path);
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") return undefined;
    throw error;
  }
}

function validateFrameEvidence(evidence: QualityRepresentativeFrameEvidence): QualityContractIssue | undefined {
  const { frame, evidenceMember, pngBytes } = evidence;
  const contentHash = `sha256:${createHash("sha256").update(pngBytes).digest("hex")}`;
  const valid = frame.mediaType === "image/png"
    && Number.isInteger(frame.width) && frame.width > 0
    && Number.isInteger(frame.height) && frame.height > 0
    && frame.byteSize === pngBytes.byteLength
    && frame.contentHash === contentHash
    && evidenceMember.memberId === frame.frameId
    && evidenceMember.kind === "representative-frame"
    && evidenceMember.mediaType === frame.mediaType
    && evidenceMember.byteSize === frame.byteSize
    && evidenceMember.contentHash === frame.contentHash;
  return valid ? undefined : {
    code: "inconsistent-evidence",
    field: "representativeFrame",
    message: "Representative frame metadata does not match its immutable PNG bytes."
  };
}

function sameFrameEvidence(left: QualityRepresentativeFrameEvidence, right: QualityRepresentativeFrameEvidence): boolean {
  return stableStringify(left.frame) === stableStringify(right.frame)
    && stableStringify(left.evidenceMember) === stableStringify(right.evidenceMember)
    && Buffer.from(left.pngBytes).equals(Buffer.from(right.pngBytes));
}

function serialize(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function stableStringify(value: unknown): string {
  return JSON.stringify(sortJson(value));
}

function sortJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortJson);
  if (!isRecord(value)) return value;
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortJson(value[key])]));
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}

async function withProjectLock<T>(
  locks: Map<string, Promise<void>>,
  projectId: string,
  operation: () => Promise<T>
): Promise<T> {
  const previous = locks.get(projectId) ?? Promise.resolve();
  let release = (): void => {};
  const gate = new Promise<void>((resolve) => { release = resolve; });
  const queued = previous.then(() => gate);
  locks.set(projectId, queued);
  await previous;
  try {
    return await operation();
  } finally {
    release();
    if (locks.get(projectId) === queued) locks.delete(projectId);
  }
}
