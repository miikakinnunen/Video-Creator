/** Verifies layout-free current-input composition through injected reader boundaries. */
import { describe, expect, it } from "vitest";

import { createProductionTimelineInputReader } from "../../src/index.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createProductionTimelineFixture } from "./fixtures/timeline-fixtures.js";

describe("production timeline input reader", () => {
  it("composes current approved editorial, verified audio, timing, and captions without exposing layouts", async () => {
    const fixture = createProductionTimelineFixture();
    const artifacts = createArtifactSetFixture();
    const editorial = {
      scriptApproval: fixture.inputs.scriptApproval,
      storyboardApproval: fixture.inputs.storyboardApproval,
      scriptSections: artifacts.script.sections,
      storyboardScenes: artifacts.storyboard.scenes
    };
    const narration = {
      identity: fixture.inputs.narration,
      segments: [
        {
          segmentId: "hook",
          scriptSectionId: "hook" as const,
          text: artifacts.script.sections[0].text,
          audioArtifactRef: "artifacts/narration/audio/hook.wav",
          inputAudioHash: "sha256:audio-hook",
          durationSeconds: 2
        }
      ]
    };
    const speechTiming = { identity: fixture.inputs.speechTiming, segments: [{ segmentId: "hook", durationSeconds: 2 }] };
    const captions = {
      identity: fixture.inputs.captions,
      cues: [{ cueId: "cue-1", segmentId: "hook", startSeconds: 0, endSeconds: 2 }]
    };
    const reader = createProductionTimelineInputReader({
      editorial: { readCurrent: async () => ({ status: "current", value: editorial }) },
      narration: { readCurrent: async () => ({ status: "current", value: narration }) },
      speechTiming: { readCurrent: async () => ({ status: "current", value: speechTiming }) },
      captions: { readCurrent: async () => ({ status: "current", value: captions }) }
    });

    await expect(reader.read({ projectId: "project-timeline" })).resolves.toEqual({
      status: "ready",
      value: { editorial, narration, speechTiming, captions }
    });
  });

  it("aggregates typed upstream blockers in deterministic reader order", async () => {
    const issue = (code: "missing-script-approval" | "missing-narration" | "missing-speech-timing" | "missing-caption-cues") => ({
      code,
      message: code
    });
    const reader = createProductionTimelineInputReader({
      editorial: { readCurrent: async () => ({ status: "blocked", issues: [issue("missing-script-approval")] }) },
      narration: { readCurrent: async () => ({ status: "blocked", issues: [issue("missing-narration")] }) },
      speechTiming: { readCurrent: async () => ({ status: "blocked", issues: [issue("missing-speech-timing")] }) },
      captions: { readCurrent: async () => ({ status: "blocked", issues: [issue("missing-caption-cues")] }) }
    });

    await expect(reader.read({ projectId: "project-timeline" })).resolves.toEqual({
      status: "blocked",
      issues: [
        issue("missing-script-approval"),
        issue("missing-narration"),
        issue("missing-speech-timing"),
        issue("missing-caption-cues")
      ]
    });
  });
});
