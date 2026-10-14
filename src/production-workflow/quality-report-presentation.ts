/** Pure report presentation shared by correction guidance and the operator UI.
 * Recorded policy/evidence remains authoritative; this model never mutates it.
 */
import type { PublishCandidateQualityReport, PublishCandidateQualityPolicy, QualityFinding, QualityMeasurement } from "../quality/index.js";

export type QualityReportOutcome = "failed" | "unavailable" | "warning" | "passed";
export interface QualityCheckPresentation {
  readonly checkId: string;
  readonly status: QualityReportOutcome;
  readonly measured: string;
  readonly threshold: string;
  readonly measurements: readonly QualityMeasurement[];
}
export interface QualityFindingGroup {
  readonly key: string;
  readonly checkId: string;
  readonly code: string;
  readonly severity: QualityFinding["severity"];
  readonly recovery: string;
  readonly scope: "aggregate" | "identified";
  readonly findingCount: number;
  readonly cueCount: number;
  readonly sceneCount: number;
  /** Exact rows for expansion, including every original message and identity. */
  readonly findings: readonly QualityFinding[];
}
export interface QualityReportPresentation {
  readonly outcome: QualityReportOutcome;
  readonly summary: string;
  readonly failedCheckCount: number;
  readonly unavailableCheckCount: number;
  readonly warningCount: number;
  readonly reportId: string;
  readonly reportHash: string;
  readonly assessmentId: string;
  readonly createdAt: string;
  readonly policyId: string;
  readonly checks: readonly QualityCheckPresentation[];
  readonly groups: readonly QualityFindingGroup[];
  readonly diagnostics: PublishCandidateQualityReport;
}

export function presentQualityReport(report: PublishCandidateQualityReport): QualityReportPresentation {
  const checks = [...new Set(report.measurements.map(m => m.checkId))].map(checkId => {
    const measurements = report.measurements.filter(m => m.checkId === checkId);
    const related = report.findings.filter(f => f.checkId === checkId);
    const status: QualityReportOutcome = measurements.some(m => m.status === "failed") ? "failed"
      : measurements.some(m => m.status === "unverifiable") ? "unavailable"
      : related.some(f => f.severity === "blocking") ? "failed"
      : related.some(f => f.severity === "warning") ? "warning" : "passed";
    return { checkId, status, ...formatMeasurement(measurements[0], report.policy), measurements };
  });
  const failedCheckCount = checks.filter(c => c.status === "failed").length;
  const unavailableCheckCount = checks.filter(c => c.status === "unavailable").length;
  const warningCount = report.findings.filter(f => f.severity === "warning").length;
  const outcome: QualityReportOutcome = failedCheckCount || report.findings.some(f => f.severity === "blocking") ? "failed"
    : unavailableCheckCount || checks.length === 0 ? "unavailable" : warningCount ? "warning" : "passed";
  const summary = outcome === "failed" ? `${failedCheckCount} failed checks`
    : outcome === "unavailable" ? "Quality evidence unavailable"
    : outcome === "warning" ? `Blocking checks passed · ${warningCount} warnings` : "All checks passed";
  const grouped = new Map<string, QualityFinding[]>();
  for (const finding of report.findings) {
    const scope = finding.cueId || finding.sceneId || finding.assetId ? "identified" : "aggregate";
    const key = JSON.stringify([finding.checkId, finding.code, finding.severity, finding.recovery, scope]);
    grouped.set(key, [...(grouped.get(key) ?? []), finding]);
  }
  const groups: QualityFindingGroup[] = [...grouped].map(([key, findings]) => ({
    key, checkId: findings[0].checkId, code: findings[0].code, severity: findings[0].severity, recovery: findings[0].recovery,
    scope: findings[0].cueId || findings[0].sceneId || findings[0].assetId ? "identified" : "aggregate",
    findingCount: findings.length,
    cueCount: new Set(findings.flatMap(f => f.cueId === undefined ? [] : [f.cueId])).size,
    sceneCount: new Set(findings.flatMap(f => f.sceneId === undefined ? [] : [f.sceneId])).size,
    findings
  }));
  return { outcome, summary, failedCheckCount, unavailableCheckCount, warningCount,
    reportId: report.reportId, reportHash: report.reportHash, assessmentId: report.assessmentId,
    createdAt: report.createdAt, policyId: report.policy.policyId, checks, groups, diagnostics: report };
}

function formatMeasurement(measurement: QualityMeasurement, policy: PublishCandidateQualityPolicy): { measured: string; threshold: string } {
  const v = measurement.value !== null && typeof measurement.value === "object" && !Array.isArray(measurement.value)
    ? measurement.value as Record<string, unknown> : {};
  const number = (key: string): string => typeof v[key] === "number" && Number.isFinite(v[key]) ? String(v[key]) : "Unavailable";
  const count = (key: string): number => Array.isArray(v[key]) ? v[key].length : 0;
  switch (measurement.checkId) {
    case "duration": return { measured: `${number("measuredSeconds")} s`, threshold: `${number("expectedSeconds")} s ± ${policy.durationToleranceSeconds} s` };
    case "video-stream": case "audio-stream": return { measured: `${number("count")} streams`, threshold: (measurement.checkId === "video-stream" ? policy.requireVideoStream : policy.requireAudioStream) ? "≥ 1 stream" : "Optional stream" };
    case "render-profile": return { measured: `${number("measuredWidth")} × ${number("measuredHeight")} px · ${number("measuredFps")} fps`, threshold: `${policy.requireExactResolution ? `${number("expectedWidth")} × ${number("expectedHeight")} px` : "Any resolution"} · ${policy.requireExactFps ? `${number("expectedFps")} fps` : "Any fps"}` };
    case "black-span": case "frozen-span": return { measured: `${number("measuredSeconds")} s`, threshold: `≤ ${measurement.checkId === "black-span" ? policy.maxUnexpectedBlackSpanSeconds : policy.maxUnexpectedFrozenSpanSeconds} s` };
    case "caption-coverage": return { measured: typeof v.measuredRatio === "number" ? `${v.measuredRatio * 100}%` : "Unavailable", threshold: `≥ ${policy.requiredCaptionCoverageRatio * 100}%` };
    case "caption-reading-speed": return { measured: `${number("measuredCharactersPerSecond")} cps`, threshold: `≤ ${policy.maxCaptionReadingSpeedCharactersPerSecond} cps` };
    case "caption-safe-area": return { measured: `${number("violationCount")} violations`, threshold: `0 violations · insets ${JSON.stringify(policy.captionSafeAreaInsetsNormalized)}` };
    case "integrated-loudness": return { measured: `${number("measuredLufs")} LUFS`, threshold: `${policy.integratedLoudnessLufs.minimum} to ${policy.integratedLoudnessLufs.maximum} LUFS` };
    case "true-peak": return { measured: `${number("measuredDbtp")} dBTP`, threshold: `≤ ${policy.maximumTruePeakDbtp} dBTP` };
    case "asset-traceability": return { measured: ` ${count("missingAssetIds")} missing · ${count("untracedAssetIds")} untraced assets`.trim(), threshold: policy.requireAssetTraceability ? "0 missing or untraced assets" : "Optional traceability" };
    default: return { measured: JSON.stringify(measurement.value), threshold: "See recorded policy and diagnostics" };
  }
}
