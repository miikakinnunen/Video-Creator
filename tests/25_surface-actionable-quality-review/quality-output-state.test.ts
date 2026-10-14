import { describe, expect, it } from "vitest";
import { presentQualityOutput } from "../../src/frontend/production-workflow-presentation.js";
import { createProductionWorkflowService } from "../../src/production-workflow/production-workflow-service.js";
import { guidanceProject } from "./guidance-project.js";
import { reportFixture } from "./fixtures.js";

describe("exact output quality guidance", () => {
  it("preserves technical success and summarizes four failed checks, not 172 findings", async () => {
    const p = await guidanceProject();
    try {
      const state = presentQualityOutput(await p.service.read({ projectId: p.projectId }));
      expect(state).toMatchObject({ state: "failed", action: "correct", needsAttention: true, technicalRenderAvailable: true });
      expect(state.summary).toMatch(/4 failed checks/);
    } finally { await p.cleanup(); }
  });

  it.each(["unassessed", "active", "stale", "unavailable", "review", "accepted"] as const)("guides %s without assuming quality success", async state => {
    const p = await guidanceProject();
    try {
      const base = await p.service.read({ projectId: p.projectId });
      const pass = reportFixture({ inputs: p.report.inputs });
      const review = { state: "available" as const, value: { decisions: [], classification: {
        status: "current" as const, candidateClassification: state === "accepted" ? "publish-candidate" as const : "review-candidate" as const,
        outputHash: p.scope.outputHash, reportId: pass.reportId, reportHash: pass.reportHash
      } } };
      const workflow = { ...base, qualityReport: { state: "available" as const, value: pass }, review };
      const changed = state === "unassessed" ? { ...workflow, qualityReport: { state: "empty" as const, message: "Not assessed" }, review: { state: "empty" as const, message: "Not reviewed" } }
        : state === "active" ? { ...workflow, qualityAssessment: { state: "available" as const, value: { assessmentId: "active", status: "running", input: p.report.inputs } } }
        : state === "stale" ? { ...workflow, review: { state: "blocked" as const, issues: [], value: { decisions: [], classification: { status: "stale" as const, candidateClassification: "technical-render" as const, outputHash: p.scope.outputHash, issues: [] } } } }
        : state === "unavailable" ? { ...workflow, qualityReport: { state: "unavailable" as const, code: "quality-unavailable", message: "Restore quality reads" } }
        : workflow;
      const result = presentQualityOutput(changed as typeof base);
      expect(result).toMatchObject({ state, needsAttention: state !== "accepted", technicalRenderAvailable: true,
        action: { unassessed: "assess", active: "track", stale: "refresh", unavailable: "refresh", review: "review", accepted: "download" }[state] });
    } finally { await p.cleanup(); }
  });

  it("rejects passing classification for a replaced report or different output", async () => {
    const p = await guidanceProject();
    try {
      const base = await p.service.read({ projectId: p.projectId });
      const changed = { ...base, review: { state: "available" as const, value: { decisions: [], classification: { status: "current" as const,
        candidateClassification: "publish-candidate" as const, outputHash: p.scope.outputHash, reportId: "replaced", reportHash: "other" } } } };
      expect(presentQualityOutput(changed).state).toBe("stale");
    } finally { await p.cleanup(); }
  });

  it("reads the current assessment through the persisted production facade", async () => {
    const p = await guidanceProject();
    try {
      const created = await p.base.createAssessment({ schemaVersion: 1, status: "queued", issues: [], projectId: p.projectId, assessmentId: "active", input: p.report.inputs,
        policyId: p.report.policy.policyId, queuedAt: "2026-10-14T09:00:00.000Z" });
      expect(created.status).toBe("created");
      const service = createProductionWorkflowService({ ...p.dependencies, qualityEvidence: p.repository });
      const workflow = await service.read({ projectId: p.projectId });
      expect(presentQualityOutput(workflow)).toMatchObject({ state: "active", action: "track" });
    } finally { await p.cleanup(); }
  });
});
