import { describe, expect, it } from "vitest";
import {
  defaultPublishCandidateQualityPolicy,
  evaluatePublishCandidateQualityPolicy,
  publishCandidateQualityPolicyId,
  type QualityPolicyEvaluationInput
} from "../../src/index.js";

function passingInput(): QualityPolicyEvaluationInput {
  return {
    expected: { durationSeconds: 25, width: 1920, height: 1080, fps: 30 },
    measured: {
      durationSeconds: 25.1,
      videoStreamCount: 1,
      audioStreamCount: 1,
      width: 1920,
      height: 1080,
      fps: 30,
      unexpectedBlackSpanSeconds: 0.1,
      unexpectedFrozenSpanSeconds: 1,
      captionCoverageRatio: 1,
      captionSafeAreaViolationCount: 0,
      maximumCaptionReadingSpeedCharactersPerSecond: 18,
      integratedLoudnessLufs: -16,
      truePeakDbtp: -1.2,
      missingAssetIds: [],
      untracedAssetIds: [],
      rightsWarningAssetIds: []
    }
  };
}

describe("publish-candidate-quality-policy.v1", () => {
  it("freezes the approved defaults", () => {
    expect(defaultPublishCandidateQualityPolicy).toEqual({
      policyId: publishCandidateQualityPolicyId,
      durationToleranceSeconds: 0.25,
      requireVideoStream: true,
      requireAudioStream: true,
      requireExactResolution: true,
      requireExactFps: true,
      maxUnexpectedBlackSpanSeconds: 0.25,
      maxUnexpectedFrozenSpanSeconds: 1.5,
      requiredCaptionCoverageRatio: 1,
      maxCaptionReadingSpeedCharactersPerSecond: 20,
      captionSafeAreaInsetsNormalized: { top: 0.05, right: 0.05, bottom: 0.05, left: 0.05 },
      integratedLoudnessLufs: { minimum: -18, maximum: -14 },
      maximumTruePeakDbtp: -1,
      requireAssetTraceability: true,
      rightsWarningsBlockAutomatedReview: false
    });
    expect(Object.isFrozen(defaultPublishCandidateQualityPolicy)).toBe(true);
  });

  it("qualifies complete passing evidence as a review candidate", () => {
    const result = evaluatePublishCandidateQualityPolicy(passingInput());
    expect(result).toMatchObject({ candidateClassification: "review-candidate", findings: [] });
    expect(result.measurements).toHaveLength(12);
  });

  it.each([
    ["duration-out-of-range", (input: QualityPolicyEvaluationInput) => { input.measured.durationSeconds = 25.26; }],
    ["required-video-stream-missing", (input: QualityPolicyEvaluationInput) => { input.measured.videoStreamCount = 0; }],
    ["required-audio-stream-missing", (input: QualityPolicyEvaluationInput) => { input.measured.audioStreamCount = 0; }],
    ["resolution-mismatch", (input: QualityPolicyEvaluationInput) => { input.measured.width = 1280; }],
    ["fps-mismatch", (input: QualityPolicyEvaluationInput) => { input.measured.fps = 29.97; }],
    ["unexpected-black-span", (input: QualityPolicyEvaluationInput) => { input.measured.unexpectedBlackSpanSeconds = 0.26; }],
    ["unexpected-frozen-span", (input: QualityPolicyEvaluationInput) => { input.measured.unexpectedFrozenSpanSeconds = 1.51; }],
    ["caption-coverage-incomplete", (input: QualityPolicyEvaluationInput) => { input.measured.captionCoverageRatio = 0.99; }],
    ["caption-safe-area-violation", (input: QualityPolicyEvaluationInput) => { input.measured.captionSafeAreaViolationCount = 1; }],
    ["caption-reading-speed-exceeded", (input: QualityPolicyEvaluationInput) => { input.measured.maximumCaptionReadingSpeedCharactersPerSecond = 20.01; }],
    ["integrated-loudness-out-of-range", (input: QualityPolicyEvaluationInput) => { input.measured.integratedLoudnessLufs = -18.1; }],
    ["true-peak-exceeded", (input: QualityPolicyEvaluationInput) => { input.measured.truePeakDbtp = -0.9; }],
    ["asset-missing", (input: QualityPolicyEvaluationInput) => { input.measured.missingAssetIds = ["asset-missing"]; }],
    ["asset-traceability-missing", (input: QualityPolicyEvaluationInput) => { input.measured.untracedAssetIds = ["asset-untraced"]; }]
  ])("blocks review candidacy for %s", (code, mutate) => {
    const input = passingInput();
    mutate(input);
    expect(evaluatePublishCandidateQualityPolicy(input)).toMatchObject({
      candidateClassification: "technical-render",
      findings: expect.arrayContaining([expect.objectContaining({ code, severity: "blocking" })])
    });
  });

  it("retains rights-sensitive warnings without making a legal or blocking classification", () => {
    const input = passingInput();
    input.measured.rightsWarningAssetIds = ["asset-rights-review"];
    expect(evaluatePublishCandidateQualityPolicy(input)).toMatchObject({
      candidateClassification: "review-candidate",
      findings: [{ code: "rights-review-required", severity: "warning", assetId: "asset-rights-review" }]
    });
  });
});
