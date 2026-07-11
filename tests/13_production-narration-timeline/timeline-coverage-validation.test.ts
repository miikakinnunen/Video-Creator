/** Verifies synchronized timeline coverage, freshness, and duration tolerance. */
import { describe, expect, it } from "vitest";

import { validateProductionTimelineCoverage } from "../../src/index.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createProductionTimelineFixture } from "./fixtures/timeline-fixtures.js";

describe("production timeline coverage validation", () => {
  it("accepts exact current identities with contiguous complete synchronized coverage", () => {
    const timeline = createProductionTimelineFixture();
    const inputs = currentInputs();

    expect(validateProductionTimelineCoverage(timeline, inputs)).toEqual({ valid: true, timeline, issues: [] });
  });

  it("rejects stale identities, overlap, unexplained gaps, missing cues, and duration drift", () => {
    const timeline = createProductionTimelineFixture();
    const candidate = {
      ...timeline,
      inputs: { ...timeline.inputs, narration: { ...timeline.inputs.narration, hash: "sha256:stale-narration" } },
      spans: [
        { ...timeline.spans[0], endSeconds: 1.8, cueIds: [] },
        { ...timeline.spans[1], startSeconds: 1.7, endSeconds: 2 },
        { ...timeline.spans[2], startSeconds: 2.2, endSeconds: 2.5 }
      ]
    };

    expect(validateProductionTimelineCoverage(candidate, currentInputs())).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "input-hash-mismatch", field: "inputs.narration.hash" }),
          expect.objectContaining({ code: "overlapping-spans", spanId: "pause-1" }),
          expect.objectContaining({ code: "unexplained-gap", spanId: "transition-1" }),
          expect.objectContaining({ code: "incomplete-caption-coverage", cueId: "cue-1" }),
          expect.objectContaining({ code: "incomplete-audio-coverage", segmentId: "hook" }),
          expect.objectContaining({ code: "duration-mismatch" })
        ])
      })
    );
  });
});

function currentInputs() {
  const timeline = createProductionTimelineFixture();
  const artifactSet = createArtifactSetFixture();
  return {
    editorial: {
      scriptApproval: timeline.inputs.scriptApproval,
      storyboardApproval: timeline.inputs.storyboardApproval,
      scriptSections: [artifactSet.script.sections[0]],
      storyboardScenes: [
        {
          ...artifactSet.storyboard.scenes[0],
          scriptSectionIds: ["hook"] as const,
          narration: artifactSet.script.sections[0].text
        }
      ]
    },
    narration: {
      identity: timeline.inputs.narration,
      segments: [
        {
          segmentId: "hook",
          scriptSectionId: "hook" as const,
          text: artifactSet.script.sections[0].text,
          audioArtifactRef: "artifacts/narration/audio/hook.wav",
          inputAudioHash: "sha256:audio-hook",
          durationSeconds: 2
        }
      ]
    },
    speechTiming: {
      identity: timeline.inputs.speechTiming,
      segments: [{ segmentId: "hook", durationSeconds: 2, inputAudioHash: "sha256:audio-hook" }]
    },
    captions: {
      identity: timeline.inputs.captions,
      cues: [{ cueId: "cue-1", segmentId: "hook", startSeconds: 0, endSeconds: 2 }]
    }
  };
}
