/** Verifies deterministic measured-audio scene allocation and explicit non-speech spans. */
import { describe, expect, it } from "vitest";

import { allocateProductionTimelineSpans } from "../../src/index.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createProductionTimelineFixture } from "./fixtures/timeline-fixtures.js";

describe("production timeline allocation", () => {
  it("allocates measured audio by positive scene weights with stable rounding and explicit transitions", () => {
    const inputs = currentInputs();
    const result = allocateProductionTimelineSpans({
      inputs,
      precision: 3,
      nonSpeech: [
        {
          kind: "transition",
          spanId: "transition-scene-1-scene-2",
          transitionId: "cut-1",
          durationSeconds: 0.2,
          afterSceneId: "scene-1",
          fromSceneId: "scene-1",
          toSceneId: "scene-2"
        }
      ]
    });

    expect(result).toEqual({
      status: "allocated",
      spans: [
        expect.objectContaining({
          kind: "spoken",
          spanId: "spoken-hook-scene-1",
          sceneId: "scene-1",
          scriptSectionId: "hook",
          segmentId: "script-hook",
          startSeconds: 0,
          endSeconds: 0.333,
          cueIds: ["cue-1"]
        }),
        expect.objectContaining({
          kind: "transition",
          spanId: "transition-scene-1-scene-2",
          startSeconds: 0.333,
          endSeconds: 0.533
        }),
        expect.objectContaining({
          kind: "spoken",
          spanId: "spoken-hook-scene-2",
          sceneId: "scene-2",
          startSeconds: 0.533,
          endSeconds: 1.2,
          cueIds: ["cue-2"]
        })
      ],
      spokenDurationSeconds: 1,
      nonSpeechDurationSeconds: 0.2,
      totalDurationSeconds: 1.2
    });
  });

  it("blocks missing section audio and non-positive storyboard weights", () => {
    const inputs = currentInputs();
    const scene = inputs.editorial.storyboardScenes[0];
    const result = allocateProductionTimelineSpans({
      inputs: {
        ...inputs,
        editorial: {
          ...inputs.editorial,
          scriptSections: [...inputs.editorial.scriptSections, { kind: "context", text: "Context", claimIds: [] }],
          storyboardScenes: [
            { ...scene, startSeconds: 2, endSeconds: 2 },
            { ...inputs.editorial.storyboardScenes[1], scriptSectionIds: ["hook", "context"] }
          ]
        }
      },
      precision: 3,
      nonSpeech: []
    });

    expect(result).toEqual(
      expect.objectContaining({
        status: "blocked",
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "ambiguous-storyboard-linkage", sceneId: "scene-1" }),
          expect.objectContaining({ code: "missing-narration", scriptSectionId: "context" })
        ])
      })
    );
  });
});

function currentInputs() {
  const identities = createProductionTimelineFixture().inputs;
  const artifactSet = createArtifactSetFixture();
  const baseScene = artifactSet.storyboard.scenes[0];
  return {
    editorial: {
      scriptApproval: identities.scriptApproval,
      storyboardApproval: identities.storyboardApproval,
      scriptSections: [artifactSet.script.sections[0]],
      storyboardScenes: [
        {
          ...baseScene,
          sceneId: "scene-1",
          order: 1,
          startSeconds: 0,
          endSeconds: 1,
          scriptSectionIds: ["hook"] as const,
          narration: artifactSet.script.sections[0].text
        },
        {
          ...baseScene,
          sceneId: "scene-2",
          order: 2,
          startSeconds: 1,
          endSeconds: 3,
          scriptSectionIds: ["hook"] as const,
          narration: artifactSet.script.sections[0].text
        }
      ]
    },
    narration: {
      identity: identities.narration,
      segments: [
        {
          segmentId: "script-hook",
          scriptSectionId: "hook" as const,
          text: artifactSet.script.sections[0].text,
          audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
          inputAudioHash: "sha256:audio-hook",
          durationSeconds: 1
        }
      ]
    },
    speechTiming: {
      identity: identities.speechTiming,
      segments: [{ segmentId: "script-hook", durationSeconds: 1, inputAudioHash: "sha256:audio-hook" }]
    },
    captions: {
      identity: identities.captions,
      cues: [
        { cueId: "cue-1", segmentId: "script-hook", startSeconds: 0, endSeconds: 0.3 },
        { cueId: "cue-2", segmentId: "script-hook", startSeconds: 0.34, endSeconds: 1 }
      ]
    }
  };
}
