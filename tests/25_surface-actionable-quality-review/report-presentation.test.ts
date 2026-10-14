import { describe, expect, it } from "vitest";
import { presentQualityReport as present } from "../../src/frontend/production-workflow-presentation.js";
import { failedReport, reportFixture } from "./fixtures.js";

describe("operator quality report presentation", () => {
  it.each([
    ["duration", { measuredSeconds: 25, expectedSeconds: 24 }, "25 s", "24 s ± 0.25 s"],
    ["video-stream", { count: 1 }, "1 streams", "≥ 1 stream"],
    ["audio-stream", { count: 0 }, "0 streams", "≥ 1 stream"],
    ["render-profile", { measuredWidth: 1920, measuredHeight: 1080, measuredFps: 30, expectedWidth: 1920, expectedHeight: 1080, expectedFps: 30 }, "1920 × 1080 px · 30 fps", "1920 × 1080 px · 30 fps"],
    ["black-span", { measuredSeconds: 1 }, "1 s", "≤ 0.25 s"],
    ["caption-coverage", { measuredRatio: 0.5 }, "50%", "≥ 100%"],
    ["true-peak", { measuredDbtp: -0.5 }, "-0.5 dBTP", "≤ -1 dBTP"],
    ["asset-traceability", { missingAssetIds: ["a"], untracedAssetIds: ["b"] }, "1 missing · 1 untraced assets", "0 missing or untraced assets"]
  ])("formats %s with its recorded units and threshold", (checkId, value, measured, threshold) => {
    const report = reportFixture({ findings: [], measurements: [{ checkId, value, status: "failed", tool: { name: "policy", version: "1" } }] });
    expect(present(report).checks[0]).toMatchObject({ measured, threshold });
  });

  it("counts measured failed checks rather than repeated findings and retains exact report identity", () => {
    const report = failedReport();
    const result = present(report);
    expect(result).toMatchObject({ outcome: "failed", failedCheckCount: 4, warningCount: 0, unavailableCheckCount: 0,
      reportId: report.reportId, reportHash: report.reportHash, assessmentId: report.assessmentId, createdAt: report.createdAt, policyId: report.policy.policyId });
    expect(result.summary).toBe("4 failed checks");
    expect(result.diagnostics).toEqual(report);
    expect(result.checks[0]).toMatchObject({ measured: "67 cps", threshold: "≤ 20 cps", status: "failed" });
    expect(result.checks[1]).toMatchObject({ measured: "121 violations", threshold: expect.stringContaining("0 violations") });
    expect(result.checks[2]).toMatchObject({ measured: "3 s", threshold: "≤ 1.5 s" });
    expect(result.checks[3]).toMatchObject({ measured: "-22 LUFS", threshold: "-18 to -14 LUFS" });
  });

  it("groups by check, cause, severity, recovery and evidence scope without dropping individual evidence", () => {
    const report = failedReport();
    const result = present(report);
    const speed = result.groups.find((g) => g.code === "caption-reading-speed-exceeded" && g.scope === "identified");
    expect(speed).toMatchObject({ findingCount: 47, cueCount: 47, sceneCount: 4, recovery: "revise-caption-timing" });
    const placement = result.groups.find((g) => g.code === "caption-safe-area-violation" && g.scope === "identified");
    expect(placement).toMatchObject({ findingCount: 121, cueCount: 121, sceneCount: 4 });
    expect(result.groups.filter((g) => g.scope === "aggregate" && g.checkId.startsWith("caption-")).length).toBe(2);
    expect(result.groups.flatMap((g) => g.findings).sort((a, b) => a.findingId.localeCompare(b.findingId)))
      .toEqual([...report.findings].sort((a, b) => a.findingId.localeCompare(b.findingId)));
    const extra = { ...report.findings[1], findingId: "warning", severity: "warning" as const, recovery: "review-warning" };
    expect(present({ ...report, findings: [...report.findings, extra] }).groups).toHaveLength(result.groups.length + 1);
  });

  it.each(["passed", "warning", "unavailable"])("distinguishes %s evidence", outcome => {
    const report = reportFixture(outcome === "passed" ? { findings: [] } : outcome === "unavailable" ? {
      findings: [], measurements: [{ checkId: "future-check", status: "unverifiable", value: { diagnostic: "Install optional-tool" }, tool: { name: "optional-tool", version: "unknown" } }]
    } : {});
    const result = present(report);
    expect(result.outcome).toBe(outcome);
    expect(result.failedCheckCount).toBe(0);
    if (outcome === "warning") expect(result.checks.find((c) => c.checkId === "asset-traceability")?.status).toBe("warning");
    if (outcome === "unavailable") expect(result.checks[0]).toMatchObject({ status: "unavailable", measured: expect.stringContaining("Install optional-tool"), threshold: "See recorded policy and diagnostics" });
  });

  it("uses recorded effective policy, retains duplicate measurement evidence and generic values", () => {
    const report = failedReport();
    const changed = { ...report, policy: { ...report.policy, maxCaptionReadingSpeedCharactersPerSecond: 18 } };
    expect(present(changed).checks[0].threshold).toBe("≤ 18 cps");
    const duplicates = { ...report, measurements: [...report.measurements, report.measurements[0], { checkId: "custom-check", status: "passed" as const, value: { samples: 3 }, tool: { name: "custom", version: "2" } }] };
    const result = present(duplicates);
    expect(result.failedCheckCount).toBe(4);
    expect(result.checks.filter((c) => c.checkId === "caption-reading-speed")[0].measurements).toHaveLength(2);
    expect(result.checks.find((c) => c.checkId === "custom-check")?.measured).toContain('"samples":3');
  });
});
