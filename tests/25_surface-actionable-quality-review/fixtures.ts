import type { PublishCandidateQualityReport, QualityFinding } from "../../src/quality/index.js";
import { validatePublishCandidateQualityReport } from "../../src/quality/index.js";
import { createQualityReportFixture } from "../18_surface-production-workflow-and-quality/fixtures/quality-fixtures.js";

export function reportFixture(overrides: Partial<PublishCandidateQualityReport> = {}): PublishCandidateQualityReport {
  const result = validatePublishCandidateQualityReport(createQualityReportFixture(overrides));
  if (!result.valid) throw new Error(JSON.stringify(result.issues));
  return result.value;
}

/** Policy aggregates and identified analyzer findings coexist in real reports. */
export function failedReport(): PublishCandidateQualityReport {
  const findings: QualityFinding[] = [
    { findingId: "speed-aggregate", checkId: "caption-reading-speed", severity: "blocking", code: "caption-reading-speed-exceeded", message: "Maximum caption speed exceeds policy.", recovery: "regenerate-render-package" },
    ...Array.from({ length: 47 }, (_, i): QualityFinding => ({ findingId: `speed-${i}`, checkId: "caption-quality", severity: "blocking", code: "caption-reading-speed-exceeded", message: `Cue cue-${i} is too fast (${21 + i} cps).`, recovery: "revise-caption-timing", cueId: `cue-${i}`, sceneId: `scene-${i % 4}` })),
    { findingId: "placement-aggregate", checkId: "caption-safe-area", severity: "blocking", code: "caption-safe-area-violation", message: "Caption placement exceeds safe area.", recovery: "regenerate-render-package" },
    ...Array.from({ length: 121 }, (_, i): QualityFinding => ({ findingId: `placement-${i}`, checkId: "caption-quality", severity: "blocking", code: "caption-safe-area-violation", message: `Cue cue-${i} intersects the prohibited region.`, recovery: "regenerate-render-package", cueId: `cue-${i}`, sceneId: `scene-${i % 4}` })),
    { findingId: "frozen", checkId: "frozen-span", severity: "blocking", code: "unexpected-frozen-span", message: "A frozen interval lasts 3 seconds.", recovery: "regenerate-render-package", sceneId: "scene-2" },
    { findingId: "loudness", checkId: "integrated-loudness", severity: "blocking", code: "integrated-loudness-out-of-range", message: "Measured loudness is -22 LUFS.", recovery: "regenerate-render-package" }
  ];
  return reportFixture({ candidateClassification: "technical-render", findings, measurements: [
    { checkId: "caption-reading-speed", status: "failed", value: { measuredCharactersPerSecond: 67, maximumCharactersPerSecond: 20 }, tool: { name: "caption-analyzer", version: "1" } },
    { checkId: "caption-safe-area", status: "failed", value: { violationCount: 121 }, tool: { name: "caption-analyzer", version: "1" } },
    { checkId: "frozen-span", status: "failed", value: { measuredSeconds: 3, maximumSeconds: 1.5 }, tool: { name: "ffmpeg", version: "7", filter: "freezedetect" } },
    { checkId: "integrated-loudness", status: "failed", value: { measuredLufs: -22, minimumLufs: -18, maximumLufs: -14 }, tool: { name: "ffmpeg", version: "7", filter: "ebur128" } }
  ] });
}
