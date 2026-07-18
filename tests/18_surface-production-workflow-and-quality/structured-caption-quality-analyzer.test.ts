import { describe, expect, it } from "vitest";
import {
  createStructuredCaptionQualityAnalyzer,
  defaultPublishCandidateQualityPolicy,
  type QualityAssessment,
  type QualityPackageEvidence
} from "../../src/index.js";
import { createCurrentQualityPackageEvidenceFixture } from "./fixtures/quality-fixtures.js";

describe("structured caption quality analyzer", () => {
  it("measures complete coverage, reading speed, and policy-owned safe-area placement", async () => {
    const analyzer = createStructuredCaptionQualityAnalyzer({ inputReader: reader({
      cues: [
        { cueId: "cue-1", captionId: "captions-en", sceneId: "scene-1", startSeconds: 0, endSeconds: 2, text: "Readable caption" },
        { cueId: "cue-2", captionId: "captions-en", sceneId: "scene-2", startSeconds: 2, endSeconds: 4, text: "Second caption" }
      ],
      captionRegions: [
        { regionId: "region-1", captionId: "captions-en", bounds: { x: 0.1, y: 0.75, width: 0.8, height: 0.15 } }
      ]
    }) });

    await expect(analyzer.analyze({ assessment: assessment(), policy: defaultPublishCandidateQualityPolicy })).resolves.toMatchObject({
      status: "completed",
      measurements: [{
        checkId: "caption-quality",
        status: "passed",
        value: {
          coverageRatio: 1,
          maximumReadingSpeedCharactersPerSecond: 8,
          safeAreaViolations: [],
          safeAreaInsetsNormalized: { top: 0.05, right: 0.05, bottom: 0.05, left: 0.05 }
        },
        tool: { name: "structured-caption-analyzer", version: "1" }
      }],
      findings: []
    });
  });

  it("blocks unverifiable layout instead of inferring success when placement is absent", async () => {
    const analyzer = createStructuredCaptionQualityAnalyzer({ inputReader: reader({
      cues: [{ cueId: "cue-1", captionId: "captions-en", sceneId: "scene-1", startSeconds: 0, endSeconds: 2, text: "Readable caption" }],
      captionRegions: undefined
    }) });
    await expect(analyzer.analyze({ assessment: assessment(), policy: defaultPublishCandidateQualityPolicy })).resolves.toMatchObject({
      status: "completed",
      measurements: [{ checkId: "caption-quality", status: "unverifiable" }],
      findings: [{ code: "unverifiable-caption-layout", severity: "blocking", cueId: "cue-1", sceneId: "scene-1" }]
    });
  });

  it("identifies incomplete coverage, excessive reading speed, and regions outside the safe area", async () => {
    const analyzer = createStructuredCaptionQualityAnalyzer({ inputReader: reader({
      cues: [
        { cueId: "cue-fast", captionId: "captions-en", sceneId: "scene-fast", startSeconds: 0, endSeconds: 1, text: "This caption is deliberately much too fast" },
        { cueId: "cue-missing", captionId: "captions-missing", sceneId: "scene-missing", startSeconds: 1, endSeconds: 3, text: "Missing placement" }
      ],
      captionRegions: [
        { regionId: "region-fast", captionId: "captions-en", bounds: { x: 0.01, y: 0.8, width: 0.9, height: 0.15 } }
      ]
    }) });
    await expect(analyzer.analyze({ assessment: assessment(), policy: defaultPublishCandidateQualityPolicy })).resolves.toMatchObject({
      status: "completed",
      measurements: [{ status: "failed", value: { coverageRatio: 0.5, safeAreaViolations: ["cue-fast"] } }],
      findings: expect.arrayContaining([
        expect.objectContaining({ code: "caption-reading-speed-exceeded", cueId: "cue-fast", sceneId: "scene-fast" }),
        expect.objectContaining({ code: "caption-safe-area-violation", cueId: "cue-fast", sceneId: "scene-fast" }),
        expect.objectContaining({ code: "caption-coverage-incomplete", cueId: "cue-missing", sceneId: "scene-missing" })
      ])
    });
  });
});

function reader(value: {
  cues: readonly { cueId: string; captionId: string; sceneId: string; startSeconds: number; endSeconds: number; text: string }[];
  captionRegions: readonly { regionId: string; captionId: string; bounds: { x: number; y: number; width: number; height: number } }[] | undefined;
}) {
  return { read: async () => ({ status: "available" as const, value }) };
}

function assessment(): QualityAssessment {
  return {
    schemaVersion: 1,
    projectId: "project-quality-test",
    assessmentId: "assessment-caption",
    status: "running",
    input: createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence,
    policyId: "publish-candidate-quality-policy.v1",
    queuedAt: "2026-07-17T12:00:00.000Z",
    issues: []
  };
}
