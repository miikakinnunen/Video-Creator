/**
 * Evaluates canonical caption cues against package-authored normalized layout.
 * Exact package/timeline resolution is injected and private layout is absent.
 */
import type {
  QualityAnalyzer,
  QualityAnalyzerInput,
  QualityContractIssue,
  QualityFinding,
  QualityMeasurement
} from "./index.js";
import type { RenderPackageQualityCaptionRegion } from "../render-package/index.js";

export interface QualityCaptionCueInput {
  readonly cueId: string;
  readonly captionId: string;
  readonly sceneId: string;
  readonly startSeconds: number;
  readonly endSeconds: number;
  readonly text: string;
}

export interface StructuredCaptionQualityInput {
  readonly cues: readonly QualityCaptionCueInput[];
  readonly captionRegions?: readonly RenderPackageQualityCaptionRegion[];
}

export type StructuredCaptionQualityInputReadResult =
  | { readonly status: "available"; readonly value: StructuredCaptionQualityInput }
  | { readonly status: "blocked"; readonly issues: readonly QualityContractIssue[] };

export interface StructuredCaptionQualityInputReader {
  read(input: { readonly assessment: QualityAnalyzerInput["assessment"] }): Promise<StructuredCaptionQualityInputReadResult>;
}

export interface StructuredCaptionQualityAnalyzerDependencies {
  readonly inputReader: StructuredCaptionQualityInputReader;
}

/** Creates deterministic caption coverage, speed, and safe-area analysis. */
export function createStructuredCaptionQualityAnalyzer(
  dependencies: StructuredCaptionQualityAnalyzerDependencies
): QualityAnalyzer {
  return {
    analyzerId: "structured-caption-quality",
    async analyze(input) {
      const resolved = await dependencies.inputReader.read({ assessment: input.assessment });
      if (resolved.status === "blocked") return { status: "failed", issues: resolved.issues };
      const cues = resolved.value.cues;
      const regions = resolved.value.captionRegions;
      const tool = { name: "structured-caption-analyzer", version: "1" };
      if (regions === undefined || regions.length === 0) {
        const findings = cues.map((cue) => finding(
          cue,
          "unverifiable-caption-layout",
          "Caption placement evidence is unavailable for this cue.",
          "regenerate-render-package"
        ));
        return {
          status: "completed",
          measurements: [{
            checkId: "caption-quality",
            status: "unverifiable",
            value: { coverageRatio: 0, maximumReadingSpeedCharactersPerSecond: maximumReadingSpeed(cues), safeAreaViolations: [], safeAreaInsetsNormalized: input.policy.captionSafeAreaInsetsNormalized },
            tool
          }],
          findings
        };
      }

      const regionByCaption = new Map(regions.map((region) => [region.captionId, region]));
      const covered = cues.filter((cue) => regionByCaption.has(cue.captionId));
      const coverageRatio = cues.length === 0 ? 1 : covered.length / cues.length;
      const speedByCue = new Map(cues.map((cue) => [cue.cueId, readingSpeed(cue)]));
      const safeAreaViolations = cues.filter((cue) => {
        const region = regionByCaption.get(cue.captionId);
        return region !== undefined && !insideSafeArea(region.bounds, input.policy.captionSafeAreaInsetsNormalized);
      });
      const findings: QualityFinding[] = [];
      for (const cue of cues) {
        if (!regionByCaption.has(cue.captionId)) {
          findings.push(finding(cue, "caption-coverage-incomplete", "Caption cue has no declared placement region.", "regenerate-render-package"));
        }
        if ((speedByCue.get(cue.cueId) ?? 0) > input.policy.maxCaptionReadingSpeedCharactersPerSecond) {
          findings.push(finding(cue, "caption-reading-speed-exceeded", "Caption cue exceeds the v1 reading-speed threshold.", "revise-caption-timing"));
        }
      }
      for (const cue of safeAreaViolations) {
        findings.push(finding(cue, "caption-safe-area-violation", "Caption region extends beyond the v1 normalized safe area.", "regenerate-render-package"));
      }
      const measurement: QualityMeasurement = {
        checkId: "caption-quality",
        status: findings.length === 0 && coverageRatio >= input.policy.requiredCaptionCoverageRatio ? "passed" : "failed",
        value: {
          coverageRatio,
          maximumReadingSpeedCharactersPerSecond: Math.max(0, ...speedByCue.values()),
          safeAreaViolations: safeAreaViolations.map((cue) => cue.cueId),
          safeAreaInsetsNormalized: input.policy.captionSafeAreaInsetsNormalized
        },
        tool
      };
      return { status: "completed", measurements: [measurement], findings };
    }
  };
}

function finding(cue: QualityCaptionCueInput, code: string, message: string, recovery: string): QualityFinding {
  return {
    findingId: `caption-${code}-${cue.cueId}`,
    checkId: "caption-quality",
    severity: "blocking",
    code,
    message,
    recovery,
    cueId: cue.cueId,
    sceneId: cue.sceneId
  };
}

function maximumReadingSpeed(cues: readonly QualityCaptionCueInput[]): number {
  return Math.max(0, ...cues.map(readingSpeed));
}

function readingSpeed(cue: QualityCaptionCueInput): number {
  const duration = cue.endSeconds - cue.startSeconds;
  return duration > 0 ? cue.text.length / duration : Number.POSITIVE_INFINITY;
}

function insideSafeArea(
  bounds: RenderPackageQualityCaptionRegion["bounds"],
  insets: { readonly top: number; readonly right: number; readonly bottom: number; readonly left: number }
): boolean {
  return bounds.x >= insets.left && bounds.y >= insets.top &&
    bounds.x + bounds.width <= 1 - insets.right &&
    bounds.y + bounds.height <= 1 - insets.bottom;
}
