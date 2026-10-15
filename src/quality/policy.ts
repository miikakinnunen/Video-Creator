import { productionCaptionReadability } from "../shared/caption-readability.js";
import type {
  PublishCandidateQualityPolicy,
  QualityCandidateClassification,
  QualityFinding,
  QualityMeasurement
} from "./index.js";

/** Immutable code-owned defaults recorded into every v1 report. */
export const defaultPublishCandidateQualityPolicy: PublishCandidateQualityPolicy = Object.freeze({
  policyId: "publish-candidate-quality-policy.v1",
  durationToleranceSeconds: 0.25,
  requireVideoStream: true,
  requireAudioStream: true,
  requireExactResolution: true,
  requireExactFps: true,
  maxUnexpectedBlackSpanSeconds: 0.25,
  maxUnexpectedFrozenSpanSeconds: 1.5,
  requiredCaptionCoverageRatio: 1,
  maxCaptionReadingSpeedCharactersPerSecond: productionCaptionReadability.maxCharactersPerSecond,
  captionSafeAreaInsetsNormalized: Object.freeze({ top: 0.05, right: 0.05, bottom: 0.05, left: 0.05 }),
  integratedLoudnessLufs: Object.freeze({ minimum: -18, maximum: -14 }),
  maximumTruePeakDbtp: -1,
  requireAssetTraceability: true,
  rightsWarningsBlockAutomatedReview: false
});

export interface QualityPolicyEvaluationInput {
  expected: {
    durationSeconds: number;
    width: number;
    height: number;
    fps: number;
  };
  measured: {
    durationSeconds: number;
    videoStreamCount: number;
    audioStreamCount: number;
    width: number;
    height: number;
    fps: number;
    unexpectedBlackSpanSeconds: number;
    unexpectedFrozenSpanSeconds: number;
    captionCoverageRatio: number;
    captionSafeAreaViolationCount: number;
    maximumCaptionReadingSpeedCharactersPerSecond: number;
    integratedLoudnessLufs: number;
    truePeakDbtp: number;
    missingAssetIds: string[];
    untracedAssetIds: string[];
    rightsWarningAssetIds: string[];
  };
  policy?: PublishCandidateQualityPolicy;
}

export interface QualityPolicyEvaluationResult {
  readonly policy: PublishCandidateQualityPolicy;
  readonly candidateClassification: Extract<QualityCandidateClassification, "technical-render" | "review-candidate">;
  readonly measurements: readonly QualityMeasurement[];
  readonly findings: readonly QualityFinding[];
}

/** Evaluates already-produced measurements without invoking tools or reading files. */
export function evaluatePublishCandidateQualityPolicy(input: QualityPolicyEvaluationInput): QualityPolicyEvaluationResult {
  const policy = input.policy ?? defaultPublishCandidateQualityPolicy;
  const measurements: QualityMeasurement[] = [];
  const findings: QualityFinding[] = [];
  const record = (
    checkId: string,
    passed: boolean,
    value: Record<string, unknown>,
    failure?: { code: string; message: string; recovery: string; assetId?: string }
  ): void => {
    measurements.push({
      checkId,
      status: passed ? "passed" : "failed",
      value: value as QualityMeasurement["value"],
      tool: { name: "publish-candidate-quality-policy", version: "1" }
    });
    if (!passed && failure !== undefined) {
      findings.push({
        findingId: `${checkId}-${findings.length + 1}`,
        checkId,
        severity: "blocking",
        ...failure
      });
    }
  };

  const durationDelta = Math.abs(input.measured.durationSeconds - input.expected.durationSeconds);
  record("duration", durationDelta <= policy.durationToleranceSeconds, {
    expectedSeconds: input.expected.durationSeconds,
    measuredSeconds: input.measured.durationSeconds,
    toleranceSeconds: policy.durationToleranceSeconds
  }, { code: "duration-out-of-range", message: "Measured duration exceeds the v1 tolerance.", recovery: "rerender-exact-package" });

  record("video-stream", !policy.requireVideoStream || input.measured.videoStreamCount > 0, {
    count: input.measured.videoStreamCount,
    required: policy.requireVideoStream
  }, { code: "required-video-stream-missing", message: "A required video stream is missing.", recovery: "rerender-exact-package" });
  record("audio-stream", !policy.requireAudioStream || input.measured.audioStreamCount > 0, {
    count: input.measured.audioStreamCount,
    required: policy.requireAudioStream
  }, { code: "required-audio-stream-missing", message: "A required audio stream is missing.", recovery: "rerender-exact-package" });

  const resolutionMatches = !policy.requireExactResolution
    || (input.measured.width === input.expected.width && input.measured.height === input.expected.height);
  const fpsMatches = !policy.requireExactFps || input.measured.fps === input.expected.fps;
  const profileFailure = !resolutionMatches
    ? { code: "resolution-mismatch", message: "Output resolution differs from the approved package.", recovery: "rerender-exact-package" }
    : { code: "fps-mismatch", message: "Output FPS differs from the approved package.", recovery: "rerender-exact-package" };
  record("render-profile", resolutionMatches && fpsMatches, {
    expectedWidth: input.expected.width,
    expectedHeight: input.expected.height,
    expectedFps: input.expected.fps,
    measuredWidth: input.measured.width,
    measuredHeight: input.measured.height,
    measuredFps: input.measured.fps
  }, profileFailure);

  record("black-span", input.measured.unexpectedBlackSpanSeconds <= policy.maxUnexpectedBlackSpanSeconds, {
    measuredSeconds: input.measured.unexpectedBlackSpanSeconds,
    maximumSeconds: policy.maxUnexpectedBlackSpanSeconds
  }, { code: "unexpected-black-span", message: "Unexpected black content exceeds the v1 threshold.", recovery: "regenerate-render-package" });
  record("frozen-span", input.measured.unexpectedFrozenSpanSeconds <= policy.maxUnexpectedFrozenSpanSeconds, {
    measuredSeconds: input.measured.unexpectedFrozenSpanSeconds,
    maximumSeconds: policy.maxUnexpectedFrozenSpanSeconds
  }, { code: "unexpected-frozen-span", message: "Unexpected frozen content exceeds the v1 threshold.", recovery: "regenerate-render-package" });
  record("caption-coverage", input.measured.captionCoverageRatio >= policy.requiredCaptionCoverageRatio, {
    measuredRatio: input.measured.captionCoverageRatio,
    requiredRatio: policy.requiredCaptionCoverageRatio
  }, { code: "caption-coverage-incomplete", message: "Required caption coverage is incomplete.", recovery: "regenerate-render-package" });
  record("caption-safe-area", input.measured.captionSafeAreaViolationCount === 0, {
    violationCount: input.measured.captionSafeAreaViolationCount
  }, { code: "caption-safe-area-violation", message: "A caption enters a prohibited frame region.", recovery: "regenerate-render-package" });
  record("caption-reading-speed", input.measured.maximumCaptionReadingSpeedCharactersPerSecond <= policy.maxCaptionReadingSpeedCharactersPerSecond, {
    measuredCharactersPerSecond: input.measured.maximumCaptionReadingSpeedCharactersPerSecond,
    maximumCharactersPerSecond: policy.maxCaptionReadingSpeedCharactersPerSecond
  }, { code: "caption-reading-speed-exceeded", message: "Caption reading speed exceeds the v1 threshold.", recovery: "regenerate-render-package" });
  record("integrated-loudness", input.measured.integratedLoudnessLufs >= policy.integratedLoudnessLufs.minimum
    && input.measured.integratedLoudnessLufs <= policy.integratedLoudnessLufs.maximum, {
    measuredLufs: input.measured.integratedLoudnessLufs,
    minimumLufs: policy.integratedLoudnessLufs.minimum,
    maximumLufs: policy.integratedLoudnessLufs.maximum
  }, { code: "integrated-loudness-out-of-range", message: "Integrated loudness is outside the v1 range.", recovery: "regenerate-render-package" });
  record("true-peak", input.measured.truePeakDbtp <= policy.maximumTruePeakDbtp, {
    measuredDbtp: input.measured.truePeakDbtp,
    maximumDbtp: policy.maximumTruePeakDbtp
  }, { code: "true-peak-exceeded", message: "True peak exceeds the v1 limit.", recovery: "regenerate-render-package" });

  const traceable = !policy.requireAssetTraceability
    || (input.measured.missingAssetIds.length === 0 && input.measured.untracedAssetIds.length === 0);
  const traceabilityFailure = input.measured.missingAssetIds.length > 0
    ? {
        code: "asset-missing",
        message: "A required package asset is missing.",
        recovery: "regenerate-render-package",
        assetId: input.measured.missingAssetIds[0]
      }
    : {
        code: "asset-traceability-missing",
        message: "A required asset lacks traceable attribution evidence.",
        recovery: "regenerate-render-package",
        assetId: input.measured.untracedAssetIds[0]
      };
  record("asset-traceability", traceable, {
    missingAssetIds: input.measured.missingAssetIds,
    untracedAssetIds: input.measured.untracedAssetIds
  }, traceabilityFailure);

  for (const assetId of input.measured.rightsWarningAssetIds) {
    findings.push({
      findingId: `rights-review-${assetId}`,
      checkId: "asset-traceability",
      severity: "warning",
      code: "rights-review-required",
      message: "Rights-sensitive metadata requires explicit reviewer disposition; no legal clearance is implied.",
      recovery: "review-warning",
      assetId
    });
  }

  return {
    policy,
    candidateClassification: findings.some((finding) => finding.severity === "blocking")
      ? "technical-render"
      : "review-candidate",
    measurements,
    findings
  };
}
