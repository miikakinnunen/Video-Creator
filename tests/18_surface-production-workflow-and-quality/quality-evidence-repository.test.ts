/** Exercises durable quality evidence through the root public boundary. */
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  createProjectLocalQualityEvidenceRepository,
  type PublishCandidateQualityReport,
  type QualityAssessment,
  type QualityDiagnosticEntry,
  type QualityEvidenceAtomicWriter,
  type QualityReviewDecision
} from "../../src/index.js";
import {
  createCurrentQualityPackageEvidenceFixture,
  createPublishReviewDecisionFixture,
  createQualityReportFixture,
  qualityFixtureAssessmentId,
  qualityFixtureProjectId
} from "./fixtures/quality-fixtures.js";

describe("project-local quality evidence repository", () => {
  it("persists monotonic assessment lifecycle states, isolates active outputs, and recovers after restart", async () => {
    const projectPath = await tempProject();
    try {
      const repository = createRepository(projectPath);
      const queued = assessment("queued", qualityFixtureAssessmentId);

      await expect(repository.createAssessment(queued)).resolves.toEqual({ status: "created", assessment: queued });
      await expect(repository.createAssessment(assessment("queued", "assessment-overlap"))).resolves.toEqual({
        status: "active-assessment",
        assessment: queued
      });

      const running = { ...queued, status: "running" as const, startedAt: "2026-07-16T10:00:01.000Z" };
      await expect(repository.transitionAssessment({ assessment: running, expectedStatuses: ["queued"] })).resolves.toEqual({
        status: "found",
        value: running
      });
      const succeeded = { ...running, status: "succeeded" as const, completedAt: "2026-07-16T10:00:02.000Z" };
      await repository.transitionAssessment({ assessment: succeeded, expectedStatuses: ["running"] });

      const next = assessment("queued", "assessment-next");
      await expect(repository.createAssessment(next)).resolves.toEqual({ status: "created", assessment: next });
      await expect(repository.transitionAssessment({
        assessment: { ...succeeded, status: "failed" },
        expectedStatuses: ["succeeded"]
      })).resolves.toMatchObject({ status: "recovery" });

      const restarted = createRepository(projectPath);
      await expect(restarted.readCurrentAssessment({
        projectId: qualityFixtureProjectId,
        outputHash: next.input.output.outputHash
      })).resolves.toEqual({ status: "found", value: next });
      await expect(restarted.listAssessments({
        projectId: qualityFixtureProjectId,
        outputHash: next.input.output.outputHash
      })).resolves.toEqual([next, succeeded]);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it.each(["failed", "interrupted"] as const)("persists the %s terminal assessment state", async (status) => {
    const projectPath = await tempProject();
    try {
      const repository = createRepository(projectPath);
      const queued = assessment("queued", `assessment-${status}`);
      await repository.createAssessment(queued);
      const terminal = { ...queued, status, completedAt: "2026-07-16T10:00:02.000Z" };
      await repository.transitionAssessment({ assessment: terminal, expectedStatuses: ["queued"] });

      await expect(createRepository(projectPath).readAssessment({
        projectId: qualityFixtureProjectId,
        assessmentId: terminal.assessmentId
      })).resolves.toEqual({ status: "found", value: terminal });
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("publishes immutable deterministic report versions with the active pointer last", async () => {
    const projectPath = await tempProject();
    const writer = faultableAtomicWriter();
    try {
      const repository = createRepository(projectPath, writer);
      const firstInput = report("report-first");
      const first = await repository.publishReport(firstInput);
      expect(first).toMatchObject({
        status: "found",
        value: { reportId: "report-first", reportHash: expect.stringMatching(/^sha256:[a-f0-9]{64}$/) }
      });
      expect(first.status).toBe("found");
      if (first.status !== "found") return;
      expect(first.value.reportHash).not.toBe(firstInput.reportHash);

      const conflicting = report("report-first", { createdAt: "2026-07-16T11:00:00.000Z" });
      await expect(repository.publishReport(conflicting)).resolves.toMatchObject({ status: "recovery" });
      await expect(repository.readCurrentReport({
        projectId: qualityFixtureProjectId,
        outputHash: firstInput.inputs.output.outputHash
      })).resolves.toEqual(first);

      writer.failNextActivePublication();
      await expect(repository.publishReport(report("report-second"))).rejects.toThrow("simulated active publication failure");
      await expect(createRepository(projectPath).readCurrentReport({
        projectId: qualityFixtureProjectId,
        outputHash: firstInput.inputs.output.outputHash
      })).resolves.toEqual(first);
      await expect(createRepository(projectPath).listReports({
        projectId: qualityFixtureProjectId,
        outputHash: firstInput.inputs.output.outputHash
      })).resolves.toEqual([
        expect.objectContaining({ reportId: "report-second" }),
        first.value
      ]);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("appends diagnostics and review decisions and reads identical public history after restart", async () => {
    const projectPath = await tempProject();
    try {
      const repository = createRepository(projectPath);
      const queued = assessment("queued", "assessment-history");
      await repository.createAssessment(queued);
      const diagnostics: readonly QualityDiagnosticEntry[] = [
        { timestamp: "2026-07-16T10:00:01.000Z", level: "info", message: "Assessment claimed." },
        { timestamp: "2026-07-16T10:00:02.000Z", level: "error", message: "Analyzer failed safely." }
      ];
      for (const entry of diagnostics) {
        await repository.appendDiagnostic({ projectId: qualityFixtureProjectId, assessmentId: queued.assessmentId, entry });
      }

      const published = await repository.publishReport(report("report-history"));
      expect(published.status).toBe("found");
      if (published.status !== "found") return;
      const decision = {
        ...(createPublishReviewDecisionFixture() as unknown as QualityReviewDecision),
        reportId: published.value.reportId,
        reportHash: published.value.reportHash
      };
      await repository.recordReviewDecision({ projectId: qualityFixtureProjectId, decision });

      const restarted = createRepository(projectPath);
      await expect(restarted.readDiagnostics({
        projectId: qualityFixtureProjectId,
        assessmentId: queued.assessmentId
      })).resolves.toEqual(diagnostics);
      await expect(restarted.listReviewDecisions({
        projectId: qualityFixtureProjectId,
        outputHash: decision.outputHash
      })).resolves.toEqual([decision]);
      expect(JSON.stringify(await restarted.readCurrentReport({
        projectId: qualityFixtureProjectId,
        outputHash: decision.outputHash
      }))).not.toContain(projectPath);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("returns sanitized typed recovery for corrupt and incomplete durable state", async () => {
    const projectPath = await tempProject();
    try {
      const repository = createRepository(projectPath);
      const queued = assessment("queued", "assessment-corrupt");
      await repository.createAssessment(queued);
      await writeFile(assessmentStatePath(projectPath, queued.assessmentId), "{broken\n", "utf8");

      const corrupt = await repository.readAssessment({
        projectId: qualityFixtureProjectId,
        assessmentId: queued.assessmentId
      });
      expect(corrupt).toMatchObject({ status: "recovery", issues: [expect.objectContaining({ code: "inconsistent-evidence" })] });
      expect(JSON.stringify(corrupt)).not.toContain(projectPath);

      await rm(assessmentStatePath(projectPath, queued.assessmentId));
      await writeFile(`${assessmentStatePath(projectPath, queued.assessmentId)}.partial`, "{\"schemaVersion\":1", "utf8");
      await expect(repository.readAssessment({
        projectId: qualityFixtureProjectId,
        assessmentId: queued.assessmentId
      })).resolves.toMatchObject({ status: "recovery" });
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("blocks unresolved projects and malformed assessments without inventing active work", async () => {
    const unavailable = createProjectLocalQualityEvidenceRepository({
      projectLocator: { resolveProjectPath: async () => undefined }
    });
    await expect(unavailable.createAssessment(assessment("queued", "assessment-missing-project"))).resolves.toEqual({
      status: "blocked",
      issues: [expect.objectContaining({ code: "unavailable-input", field: "projectId" })]
    });

    const projectPath = await tempProject();
    try {
      const repository = createRepository(projectPath);
      await expect(repository.createAssessment({
        ...assessment("queued", "assessment-invalid"),
        policyId: "publish-candidate-quality-policy.v2"
      } as never)).resolves.toEqual({
        status: "blocked",
        issues: [expect.objectContaining({ field: "policyId" })]
      });
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });
});

async function tempProject(): Promise<string> {
  const path = await mkdtemp(join(tmpdir(), "video-creator-quality-evidence-"));
  await mkdir(path, { recursive: true });
  return path;
}

function createRepository(projectPath: string, atomicWriter?: QualityEvidenceAtomicWriter) {
  return createProjectLocalQualityEvidenceRepository({
    projectLocator: { resolveProjectPath: async ({ projectId }) => projectId === qualityFixtureProjectId ? projectPath : undefined },
    ...(atomicWriter === undefined ? {} : { atomicWriter })
  });
}

function assessment(status: "queued", assessmentId: string): QualityAssessment {
  return {
    schemaVersion: 1,
    projectId: qualityFixtureProjectId,
    assessmentId,
    status,
    input: createCurrentQualityPackageEvidenceFixture() as unknown as QualityAssessment["input"],
    policyId: "publish-candidate-quality-policy.v1",
    queuedAt: "2026-07-16T10:00:00.000Z",
    issues: []
  };
}

function report(reportId: string, overrides: Record<string, unknown> = {}): PublishCandidateQualityReport {
  return createQualityReportFixture({ reportId, ...overrides }) as unknown as PublishCandidateQualityReport;
}

function assessmentStatePath(projectPath: string, assessmentId: string): string {
  return join(projectPath, "artifacts/quality/assessments", encodeURIComponent(assessmentId), "state.json");
}

function faultableAtomicWriter(): QualityEvidenceAtomicWriter & { failNextActivePublication(): void } {
  let shouldFailActivePublication = false;
  return {
    failNextActivePublication() {
      shouldFailActivePublication = true;
    },
    async write(path, contents) {
      if (shouldFailActivePublication && path.endsWith("/active.json")) {
        shouldFailActivePublication = false;
        throw new Error("simulated active publication failure");
      }
      await mkdir(dirname(path), { recursive: true });
      const partial = `${path}.partial`;
      await writeFile(partial, contents, "utf8");
      await rename(partial, path);
      await readFile(path, "utf8");
    }
  };
}
