/** Verifies the exported scriptable timeline workflow through fake boundaries. */
import { describe, expect, it } from "vitest";

import { runTimelineCommand } from "../../src/index.js";
import type { ProductionTimelineFile } from "../../src/index.js";
import { createArtifactSetFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createProductionTimelineFixture } from "./fixtures/timeline-fixtures.js";

describe("production timeline command", () => {
  it("generates, reads, validates, and reports ready through public commands", async () => {
    let persisted: ProductionTimelineFile | undefined;
    const current = currentInputs();
    const dependencies = {
      now: () => "2026-07-11T21:00:00.000Z",
      precision: 3,
      toleranceSeconds: 0.001,
      inputReader: { read: async () => ({ status: "ready" as const, value: current }) },
      persistence: {
        save: async ({ timeline }: { readonly timeline: ProductionTimelineFile }) => {
          persisted = timeline;
          return { status: "saved" as const, timeline };
        },
        read: async () => (persisted === undefined ? { status: "missing" as const } : { status: "current" as const, timeline: persisted }),
        invalidate: async () => ({ status: "missing" as const })
      }
    };

    const generated = await runTimelineCommand({
      command: "generate",
      dependencies,
      projectId: "project-timeline",
      nonSpeech: [{ kind: "pause", spanId: "pause-final", durationSeconds: 0.5, reason: "closing beat", afterSceneId: "scene-1" }]
    });
    expect(generated).toEqual(
      expect.objectContaining({
        ok: true,
        code: "timeline-generated",
        data: expect.objectContaining({ status: "generated", timeline: expect.objectContaining({ coverage: expect.objectContaining({ totalDurationSeconds: 2.5 }) }) })
      })
    );
    await expect(runTimelineCommand({ command: "read", dependencies, projectId: "project-timeline" })).resolves.toEqual(
      expect.objectContaining({ ok: true, code: "timeline-read", data: expect.objectContaining({ status: "current" }) })
    );
    await expect(runTimelineCommand({ command: "validate", dependencies, projectId: "project-timeline" })).resolves.toEqual(
      expect.objectContaining({ ok: true, code: "timeline-validated", data: expect.objectContaining({ valid: true }) })
    );
    await expect(runTimelineCommand({ command: "readiness", dependencies, projectId: "project-timeline" })).resolves.toEqual(
      expect.objectContaining({ ok: true, code: "timeline-readiness-read", data: expect.objectContaining({ status: "ready" }) })
    );
  });

  it("returns a stable missing-command result", async () => {
    await expect(runTimelineCommand()).resolves.toEqual({ ok: false, code: "command-not-provided" });
  });

  it("reports missing timelines as blocked and stale markers as stale", async () => {
    const current = currentInputs();
    const timeline = createProductionTimelineFixture();
    const base = {
      now: () => "2026-07-11T21:00:00.000Z",
      precision: 3,
      toleranceSeconds: 0.001,
      inputReader: { read: async () => ({ status: "ready" as const, value: current }) }
    };
    const missingPersistence = {
      save: async () => ({ status: "saved" as const, timeline }),
      read: async () => ({ status: "missing" as const }),
      invalidate: async () => ({ status: "missing" as const })
    };
    await expect(
      runTimelineCommand({ command: "readiness", dependencies: { ...base, persistence: missingPersistence }, projectId: "project-timeline" })
    ).resolves.toEqual(
      expect.objectContaining({
        data: expect.objectContaining({
          status: "blocked",
          issues: [expect.objectContaining({ code: "missing-timeline" })]
        })
      })
    );

    const stalePersistence = {
      ...missingPersistence,
      read: async () => ({
        status: "stale" as const,
        timeline,
        stale: {
          schemaVersion: 1 as const,
          changedInput: "narration" as const,
          previousHash: "sha256:narration",
          currentHash: "sha256:narration-v2",
          invalidatedAt: "2026-07-11T20:30:00.000Z",
          version: timeline.version!
        }
      })
    };
    await expect(
      runTimelineCommand({ command: "readiness", dependencies: { ...base, persistence: stalePersistence }, projectId: "project-timeline" })
    ).resolves.toEqual(
      expect.objectContaining({
        data: expect.objectContaining({
          status: "stale",
          issues: expect.arrayContaining([expect.objectContaining({ code: "input-hash-mismatch", field: "inputs.narration" })])
        })
      })
    );
  });
});

function currentInputs() {
  const identities = createProductionTimelineFixture().inputs;
  const artifactSet = createArtifactSetFixture();
  const hook = artifactSet.script.sections[0];
  return {
    editorial: {
      scriptApproval: identities.scriptApproval,
      storyboardApproval: identities.storyboardApproval,
      scriptSections: [hook],
      storyboardScenes: [
        {
          ...artifactSet.storyboard.scenes[0],
          scriptSectionIds: ["hook"] as const,
          narration: hook.text
        }
      ]
    },
    narration: {
      identity: identities.narration,
      segments: [
        {
          segmentId: "hook",
          scriptSectionId: "hook" as const,
          text: hook.text,
          audioArtifactRef: "artifacts/narration/audio/hook.wav",
          inputAudioHash: "sha256:audio-hook",
          durationSeconds: 2
        }
      ]
    },
    speechTiming: {
      identity: identities.speechTiming,
      segments: [{ segmentId: "hook", durationSeconds: 2, inputAudioHash: "sha256:audio-hook" }]
    },
    captions: {
      identity: identities.captions,
      cues: [{ cueId: "cue-1", segmentId: "hook", startSeconds: 0, endSeconds: 2 }]
    }
  };
}
