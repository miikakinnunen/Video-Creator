/**
 * Deterministic quality-domain fixtures shared across contract, repository,
 * analyzer, service, and shell tests. Builders return fresh values so tests
 * cannot accidentally share mutable evidence.
 */

export const qualityFixtureNow = "2026-07-16T10:00:00.000Z";
export const qualityFixtureProjectId = "project-quality-test";
export const qualityFixtureAssessmentId = "quality-assessment-0001";
export const qualityFixtureReportId = "quality-report-0001";
export const qualityFixturePolicyId = "publish-candidate-quality-policy.v1";

const hashes = {
  output: `sha256:${"1".repeat(64)}`,
  package: `sha256:${"2".repeat(64)}`,
  upstream: `sha256:${"3".repeat(64)}`,
  attribution: `sha256:${"4".repeat(64)}`,
  frameIntro: `sha256:${"5".repeat(64)}`,
  frameDiagram: `sha256:${"6".repeat(64)}`,
  baseline: `sha256:${"7".repeat(64)}`,
  report: `sha256:${"8".repeat(64)}`,
  decision: `sha256:${"9".repeat(64)}`
} as const;

export function createTechnicalOutputIdentityFixture(): Record<string, unknown> {
  return {
    projectId: qualityFixtureProjectId,
    artifactId: "render-video-current",
    attemptId: "render-attempt-0007",
    outputHash: hashes.output,
    sizeBytes: 12_345_678,
    renderedAt: "2026-07-16T09:58:00.000Z"
  };
}

export function createCurrentQualityPackageEvidenceFixture(): Record<string, unknown> {
  return {
    status: "current",
    packageId: "render-package-main",
    packageVersion: 3,
    packageHash: hashes.package,
    approvalId: "render-package-approval-3",
    upstreamHash: hashes.upstream,
    attributionHash: hashes.attribution,
    output: createTechnicalOutputIdentityFixture()
  };
}

export function createStaleQualityPackageEvidenceFixture(): Record<string, unknown> {
  return {
    ...createCurrentQualityPackageEvidenceFixture(),
    status: "stale",
    currentPackageVersion: 4,
    currentPackageHash: `sha256:${"a".repeat(64)}`,
    staleReasons: ["package-identity-changed"]
  };
}

export function createQualityPolicyFixture(): Record<string, unknown> {
  return {
    policyId: qualityFixturePolicyId,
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
  };
}

export function createAnalyzerMeasurementsFixture(): readonly Record<string, unknown>[] {
  return [
    {
      checkId: "stream-properties",
      status: "passed",
      value: { videoStreams: 1, audioStreams: 1, width: 1920, height: 1080, fps: 30, durationSeconds: 24.8 },
      tool: { name: "ffprobe", version: "7.1.1" }
    },
    {
      checkId: "black-spans",
      status: "passed",
      value: { spans: [] },
      tool: { name: "ffmpeg", version: "7.1.1", filter: "blackdetect" }
    },
    {
      checkId: "frozen-spans",
      status: "passed",
      value: { spans: [{ startSeconds: 8.2, durationSeconds: 0.7, expected: true }] },
      tool: { name: "ffmpeg", version: "7.1.1", filter: "freezedetect" }
    },
    {
      checkId: "caption-quality",
      status: "passed",
      value: { coverageRatio: 1, maximumReadingSpeedCharactersPerSecond: 17.5, safeAreaViolations: [] },
      tool: { name: "structured-caption-analyzer", version: "1" }
    },
    {
      checkId: "audio-levels",
      status: "passed",
      value: { integratedLoudnessLufs: -16.2, truePeakDbtp: -1.4 },
      tool: { name: "ffmpeg", version: "7.1.1", filter: "ebur128" }
    },
    {
      checkId: "asset-traceability",
      status: "passed",
      value: { requiredAssets: 2, tracedAssets: 2, unresolvedAssets: [] },
      tool: { name: "package-traceability-analyzer", version: "1" }
    }
  ].map((measurement) => structuredClone(measurement));
}

export function createQualityFindingsFixture(): readonly Record<string, unknown>[] {
  return [
    {
      findingId: "finding-caption-speed",
      checkId: "caption-quality",
      severity: "blocking",
      code: "caption-reading-speed-exceeded",
      message: "Caption cue caption-03 exceeds the v1 reading-speed threshold.",
      cueId: "caption-03",
      sceneId: "scene-diagram",
      recovery: "regenerate-render-package"
    },
    {
      findingId: "finding-rights-review",
      checkId: "asset-traceability",
      severity: "warning",
      code: "rights-review-required",
      message: "Rights-sensitive metadata requires reviewer disposition.",
      assetId: "asset-frozen-map",
      recovery: "review-warning"
    }
  ].map((finding) => structuredClone(finding));
}

export function createRepresentativeFramesFixture(): readonly Record<string, unknown>[] {
  return [
    {
      frameId: "frame-intro",
      timestampMs: 4_000,
      sceneId: "scene-intro",
      visualRequirementId: "visual-kinetic-title",
      role: "kinetic-typography",
      mediaType: "image/png",
      width: 1920,
      height: 1080,
      byteSize: 245_760,
      contentHash: hashes.frameIntro
    },
    {
      frameId: "frame-diagram",
      timestampMs: 13_000,
      sceneId: "scene-diagram",
      visualRequirementId: "visual-generated-timeline",
      role: "generated-diagram",
      mediaType: "image/png",
      width: 1920,
      height: 1080,
      byteSize: 327_680,
      contentHash: hashes.frameDiagram
    }
  ].map((frame) => structuredClone(frame));
}

export function createQualityAttributionFixture(): readonly Record<string, unknown>[] {
  return [{
    attributionId: "attribution-frozen-map",
    assetId: "asset-frozen-map",
    memberPath: "render-package/attribution.md",
    sourceLabel: "Path of Exile reference map",
    rightsStatus: "review-required",
    attributionHash: hashes.attribution
  }].map((attribution) => structuredClone(attribution));
}

export function createQualityReportFixture(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    schemaId: "publish-candidate-quality-report.v1",
    schemaVersion: 1,
    reportId: qualityFixtureReportId,
    reportHash: hashes.report,
    assessmentId: qualityFixtureAssessmentId,
    createdAt: qualityFixtureNow,
    candidateClassification: "review-candidate",
    inputs: createCurrentQualityPackageEvidenceFixture(),
    policy: createQualityPolicyFixture(),
    measurements: createAnalyzerMeasurementsFixture(),
    findings: [createQualityFindingsFixture()[1]],
    representativeFrames: createRepresentativeFramesFixture(),
    attribution: createQualityAttributionFixture(),
    ...structuredClone(overrides)
  };
}

export function createQualityBaselineFixture(): Record<string, unknown> {
  return {
    schemaId: "publish-candidate-frame-baseline.v1",
    baselineId: "quality-baseline-0001",
    baselineHash: hashes.baseline,
    reportId: qualityFixtureReportId,
    frames: createRepresentativeFramesFixture().map(({ frameId, contentHash, sceneId, visualRequirementId, role }) => ({
      frameId,
      contentHash,
      sceneId,
      visualRequirementId,
      role
    })),
    acceptedBy: "fixture-reviewer",
    acceptedAt: qualityFixtureNow,
    notes: "Deterministic fixture baseline."
  };
}

export function createPublishReviewDecisionFixture(): Record<string, unknown> {
  return {
    schemaId: "publish-candidate-review-decision.v1",
    decisionId: "publish-decision-0001",
    decisionHash: hashes.decision,
    decision: "accepted",
    outputHash: hashes.output,
    reportId: qualityFixtureReportId,
    reportHash: hashes.report,
    baselineId: "quality-baseline-0001",
    reviewer: "fixture-reviewer",
    decidedAt: qualityFixtureNow,
    checklist: {
      narrationIntelligible: true,
      captionsReadable: true,
      visualIntentionSatisfied: true,
      representativeFramesReviewed: true,
      attributionReviewed: true
    },
    warningDispositions: [{ findingId: "finding-rights-review", disposition: "accepted-for-review" }],
    notes: "Fixture acceptance only; not a legal-clearance statement."
  };
}
