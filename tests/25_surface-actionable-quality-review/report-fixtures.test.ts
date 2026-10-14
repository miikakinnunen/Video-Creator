import { describe, expect, it } from "vitest";
import { validatePublishCandidateQualityReport } from "../../src/quality/index.js";
import { failedReport, reportFixture } from "./fixtures.js";

describe("quality presentation evidence fixtures", () => {
  it("retains four failed checks, 47 fast cues, 121 placement findings and distinct aggregate evidence", () => {
    const report = failedReport();
    expect(validatePublishCandidateQualityReport(report).valid).toBe(true);
    expect(new Set(report.measurements.filter(m => m.status === "failed").map(m => m.checkId)).size).toBe(4);
    expect(report.findings.filter(f => f.code === "caption-reading-speed-exceeded" && f.cueId)).toHaveLength(47);
    expect(report.findings.filter(f => f.code === "caption-safe-area-violation" && f.cueId)).toHaveLength(121);
    expect(report.findings.filter(f => f.checkId.startsWith("caption-") && !f.cueId)).toHaveLength(2);
    expect(new Set(report.findings.map(f => f.findingId)).size).toBe(report.findings.length);
  });

  it.each(["pass", "warning", "unavailable"])("supports a %s report without mutating shared evidence", state => {
    const report = reportFixture(state === "pass" ? { findings: [] } : state === "unavailable" ? {
      findings: [], measurements: [{ checkId: "future-check", status: "unverifiable", value: { diagnostic: "tool not available" }, tool: { name: "optional-tool", version: "unknown" } }]
    } : {});
    expect(validatePublishCandidateQualityReport(report).valid).toBe(true);
    expect(state === "warning" ? report.findings[0].severity : report.findings.length).toBe(state === "warning" ? "warning" : 0);
    expect(reportFixture().findings).toHaveLength(1);
  });
});
