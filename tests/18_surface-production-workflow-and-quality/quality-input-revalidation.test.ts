/** Proves exact quality-input checks at both durable mutation boundaries. */
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  createProjectLocalQualityEvidenceRepository,
  createRevalidatingQualityEvidenceRepository,
  type PublishCandidateQualityReport,
  type QualityAssessment,
  type QualityAssessmentInputIdentity,
  type QualityCurrentInputResult
} from "../../src/index.js";
import {
  createCurrentQualityPackageEvidenceFixture,
  createQualityReportFixture,
  qualityFixtureProjectId
} from "./fixtures/quality-fixtures.js";

describe("quality input revalidation", () => {
  it("rejects changed output/package/upstream/policy/attribution evidence before assessment creation", async () => {
    const projectPath = await tempProject();
    try {
      const expected = assessment("assessment-current");
      let current: QualityCurrentInputResult = { status: "current", identity: identity(expected) };
      const base = baseRepository(projectPath);
      const repository = createRevalidatingQualityEvidenceRepository({
        repository: base,
        currentInputReader: { readCurrent: async () => current }
      });

      await expect(repository.createAssessment(expected)).resolves.toMatchObject({ status: "created" });

      current = {
        status: "current",
        identity: {
          ...identity(expected),
          input: { ...expected.input, packageHash: `sha256:${"a".repeat(64)}` }
        }
      };
      await expect(repository.createAssessment(assessment("assessment-stale"))).resolves.toEqual({
        status: "stale",
        issues: [expect.objectContaining({ code: "stale-input", field: "packageHash" })]
      });
      await expect(base.listAssessments({
        projectId: qualityFixtureProjectId,
        outputHash: expected.input.output.outputHash
      })).resolves.toHaveLength(1);

      current = {
        status: "blocked",
        issues: [{ code: "unavailable-input", field: "technicalOutput", message: "Current output evidence is unavailable." }]
      };
      await expect(repository.createAssessment(assessment("assessment-blocked"))).resolves.toEqual(current);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });

  it("revalidates immediately before report publication and preserves the previous active report", async () => {
    const projectPath = await tempProject();
    try {
      const priorInput = report("report-prior");
      let current: QualityCurrentInputResult = {
        status: "current",
        identity: { input: priorInput.inputs, policyId: priorInput.policy.policyId }
      };
      const base = baseRepository(projectPath);
      const repository = createRevalidatingQualityEvidenceRepository({
        repository: base,
        currentInputReader: { readCurrent: async () => current }
      });
      const prior = await repository.publishReport(priorInput);
      expect(prior.status).toBe("found");

      const successor = report("report-successor");
      current = {
        status: "current",
        identity: {
          input: { ...successor.inputs, attributionHash: `sha256:${"b".repeat(64)}` },
          policyId: successor.policy.policyId
        }
      };
      await expect(repository.publishReport(successor)).resolves.toEqual({
        status: "stale",
        issues: [expect.objectContaining({ code: "stale-input", field: "attributionHash" })]
      });
      await expect(base.readCurrentReport({
        projectId: qualityFixtureProjectId,
        outputHash: priorInput.inputs.output.outputHash
      })).resolves.toEqual(prior);
      await expect(base.listReports({
        projectId: qualityFixtureProjectId,
        outputHash: priorInput.inputs.output.outputHash
      })).resolves.toHaveLength(1);
    } finally {
      await rm(projectPath, { recursive: true, force: true });
    }
  });
});

async function tempProject(): Promise<string> {
  return mkdtemp(join(tmpdir(), "video-creator-quality-revalidation-"));
}

function baseRepository(projectPath: string) {
  return createProjectLocalQualityEvidenceRepository({
    projectLocator: { resolveProjectPath: async () => projectPath }
  });
}

function assessment(assessmentId: string): QualityAssessment {
  return {
    schemaVersion: 1,
    projectId: qualityFixtureProjectId,
    assessmentId,
    status: "queued",
    input: createCurrentQualityPackageEvidenceFixture() as unknown as QualityAssessment["input"],
    policyId: "publish-candidate-quality-policy.v1",
    queuedAt: "2026-07-16T10:00:00.000Z",
    issues: []
  };
}

function identity(value: QualityAssessment): QualityAssessmentInputIdentity {
  return { input: value.input, policyId: value.policyId };
}

function report(reportId: string): PublishCandidateQualityReport {
  return createQualityReportFixture({ reportId }) as unknown as PublishCandidateQualityReport;
}
