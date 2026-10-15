import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { QualityAssessment, QualityPackageEvidence } from "../../src/quality/index.js";
import { defaultPublishCandidateQualityPolicy } from "../../src/quality/policy.js";
import { createProductionCaptionQualityInputReader } from "../../src/quality/production-quality-runtime.js";
import { createStructuredCaptionQualityAnalyzer } from "../../src/quality/structured-caption-quality-analyzer.js";
import { allocateProductionTimelineSpans } from "../../src/timeline/timeline-allocation.js";
import { validateProductionTimelineCoverage } from "../../src/timeline/timeline-coverage.js";
import type { ProductionTimelineCurrentInputs } from "../../src/timeline/timeline-input-reader.js";
import type { ProductionTimelineSpokenSpan } from "../../src/timeline/index.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createCurrentQualityPackageEvidenceFixture } from "../18_surface-production-workflow-and-quality/fixtures/quality-fixtures.js";
import { captionClockFixture, invalidCaptionClockFixtures, registeredCaptionRuntimeFixture, type CaptionClockFixture } from "./fixtures/caption-runtime-fixture.js";

async function withReader(fixture: CaptionClockFixture, run: (context: {
  reader: ReturnType<typeof createProductionCaptionQualityInputReader>; assessment: QualityAssessment;
}) => Promise<void>) {
  const root = await mkdtemp(join(tmpdir(), "caption-clock-"));
  try {
    const { dependencies, outputHash } = await registeredCaptionRuntimeFixture(root, fixture);
    const evidence = createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence;
    const assessment: QualityAssessment = { schemaVersion: 1, projectId: fixture.timeline.projectId, assessmentId: "assessment-clock", status: "running",
      input: { ...evidence, output: { ...evidence.output, outputHash } }, policyId: "publish-candidate-quality-policy.v1", queuedAt: dependencies.now(), issues: [] };
    await run({ reader: createProductionCaptionQualityInputReader(dependencies), assessment });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

describe("production global caption input", () => {
  it("accepts real canonical allocation and a cue crossing a scene boundary by midpoint", async () => {
    const fixture = captionClockFixture();
    fixture.cues[1] = { ...fixture.cues[1], startSeconds: 35.9, endSeconds: 36.9 };
    const spans = fixture.timeline.spans as ProductionTimelineSpokenSpan[];
    const baseScene = createArtifactSetFixture().storyboard.scenes[0];
    const inputs: ProductionTimelineCurrentInputs = {
      editorial: {
        scriptApproval: fixture.timeline.inputs.scriptApproval,
        storyboardApproval: fixture.timeline.inputs.storyboardApproval,
        scriptSections: ["hook", "context"].map((kind) => ({ kind: kind as "hook" | "context", text: "Readable caption", claimIds: [] })),
        storyboardScenes: spans.map((span, index) => ({ ...baseScene, sceneId: span.sceneId, order: index + 1,
          startSeconds: span.startSeconds, endSeconds: span.endSeconds, scriptSectionIds: [span.scriptSectionId] }))
      },
      narration: { identity: fixture.timeline.inputs.narration, segments: [spans[0], spans[2]].map((span, index) => ({
        segmentId: span.segmentId, scriptSectionId: span.scriptSectionId, text: "Readable caption",
        audioArtifactRef: span.audioArtifactRef, inputAudioHash: span.inputAudioHash, durationSeconds: [100, 204.853][index]
      })) },
      speechTiming: { identity: fixture.timeline.inputs.speechTiming, segments: [spans[0], spans[2]].map((span, index) => ({
        segmentId: span.segmentId, inputAudioHash: span.inputAudioHash, durationSeconds: [100, 204.853][index]
      })) },
      captions: { identity: fixture.timeline.inputs.captions, cues: fixture.cues.map((cue) => ({ ...cue,
        startSeconds: cue.startSeconds - (cue.segmentId === "context" ? 100 : 0), endSeconds: cue.endSeconds - (cue.segmentId === "context" ? 100 : 0)
      })) }
    };
    const allocated = allocateProductionTimelineSpans({ inputs, precision: 3, nonSpeech: [] });
    expect(allocated.status).toBe("allocated");
    if (allocated.status !== "allocated") throw new Error("Expected canonical allocation");
    fixture.timeline = { ...fixture.timeline, spans: allocated.spans };
    expect(validateProductionTimelineCoverage(fixture.timeline, inputs)).toMatchObject({ valid: true });
    await withReader(fixture, async ({ reader, assessment }) => {
      const result = await reader.read({ assessment });
      expect(result.status).toBe("available");
      if (result.status !== "available") throw new Error("Expected canonical cue coverage");
      expect(result.value.cues[1]).toMatchObject({ sceneId: "scene-3", startSeconds: 35.9, endSeconds: 36.9 });
    });
  });

  it.each([0.005, 0.015])("uses canonical tolerance for linked midpoint drift of %s seconds", async (drift) => {
    const fixture = captionClockFixture();
    fixture.cues[1] = { ...fixture.cues[1], startSeconds: 35.395 - drift, endSeconds: 37.395 - drift };
    await withReader(fixture, async ({ reader, assessment }) => {
      expect((await reader.read({ assessment })).status).toBe(drift < fixture.timeline.coverage.toleranceSeconds ? "available" : "blocked");
    });
  });

  it("preserves scene 3/15 global intervals across multiple scenes and later segments", async () => {
    const fixture = captionClockFixture();
    await withReader(fixture, async ({ reader, assessment }) => {
      const result = await reader.read({ assessment });
      expect(result.status).toBe("available");
      if (result.status !== "available") throw new Error("Expected current captions");
      expect(result.value.cues).toEqual(fixture.cues.map((cue, index) => ({ cueId: cue.cueId, captionId: "captions-en",
        sceneId: ["scene-1", "scene-3", "scene-14", "scene-15"][index], startSeconds: cue.startSeconds, endSeconds: cue.endSeconds, text: cue.text })));
      const analyzed = await createStructuredCaptionQualityAnalyzer({ inputReader: reader }).analyze({ assessment, policy: defaultPublishCandidateQualityPolicy });
      expect(analyzed).toMatchObject({ status: "completed", findings: [], measurements: [{ status: "passed", value: { coverageRatio: 1 } }] });
    });
  });

  it.each(invalidCaptionClockFixtures())("rejects $name instead of fabricating quality input", async ({ fixture }) => {
    await withReader(fixture, async ({ reader, assessment }) => {
      const result = await reader.read({ assessment });
      expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "inconsistent-evidence", cueId: expect.any(String), recovery: "regenerate-caption-timeline" })] });
      const analyzed = await createStructuredCaptionQualityAnalyzer({ inputReader: reader }).analyze({ assessment, policy: defaultPublishCandidateQualityPolicy });
      expect(analyzed).toEqual({ status: "failed", issues: result.status === "blocked" ? result.issues : [] });
    });
  });
});
