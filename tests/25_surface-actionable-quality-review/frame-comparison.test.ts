import { createProductionWorkflowService } from "../../src/production-workflow/production-workflow-service.js";
import { describe, expect, it } from "vitest";
import { guidanceProject, projectBytes } from "./guidance-project.js";
import { validateQualityBaseline } from "../../src/quality/index.js";
import { createQualityBaselineFixture } from "../18_surface-production-workflow-and-quality/fixtures/quality-fixtures.js";

describe("available frame baseline comparison in production aggregate", () => {
  it("reports no baseline without accepting frames or changing any evidence", async () => {
    const p = await guidanceProject();
    try {
      const before = await projectBytes(p.projectPath);
      const result = await p.service.read({ projectId: p.projectId });
      expect(result.frameComparison).toMatchObject({ state: "available", value: { status: "no-baseline", comparisons: [expect.objectContaining({ status: "added" }), expect.objectContaining({ status: "added" })] } });
      expect(await projectBytes(p.projectPath)).toEqual(before);
    } finally { await p.cleanup(); }
  });
  it("preserves report and output when comparison is not configured", async () => {
    const p = await guidanceProject();
    try {
      const service = createProductionWorkflowService({ ...p.dependencies, quality: { ...p.dependencies.quality, compareCurrentFrameBaseline: undefined } });
      const result = await service.read({ projectId: p.projectId });
      expect(result.frameComparison).toMatchObject({ state: "unavailable", message: expect.stringMatching(/Restore the default quality service/) });
      expect(result.qualityReport.state).toBe("available");
      expect(result.technicalRender.state).toBe("available");
    } finally { await p.cleanup(); }
  });
  it("uses real comparison evidence for changed, added and missing frames", async () => {
    const p = await guidanceProject();
    try {
      const baseline = validateQualityBaseline({ ...createQualityBaselineFixture(), reportId: "previous-report", frames: [
        { ...p.report.representativeFrames[0], contentHash: `sha256:${"a".repeat(64)}` },
        { ...p.report.representativeFrames[1], frameId: "removed-frame" }
      ] });
      if (!baseline.valid) throw new Error(JSON.stringify(baseline.issues));
      const saved = await p.base.publishBaseline({ projectId: p.projectId, outputHash: p.scope.outputHash, baseline: baseline.value });
      expect(saved.status).toBe("found");
      const result = await p.service.read({ projectId: p.projectId });
      expect(result.frameComparison).toMatchObject({ state: "available", value: { status: "review-required", reportId: p.scope.reportId,
        comparisons: expect.arrayContaining([expect.objectContaining({ frameId: "frame-intro", status: "changed" }),
          expect.objectContaining({ frameId: "frame-diagram", status: "added" }), expect.objectContaining({ frameId: "removed-frame", status: "missing" })]) } });
    } finally { await p.cleanup(); }
  });
});
