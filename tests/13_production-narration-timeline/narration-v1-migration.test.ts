/**
 * Verifies read-only migration of legacy narration metadata through the public
 * state validator. It does not modify legacy files or generate replacement audio.
 */
import { describe, expect, it } from "vitest";

import { validateNarrationState } from "../../src/narration/narration-state.js";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";

describe("narration v1 migration", () => {
  it("preserves local-tts metadata as inspectable legacy recovery state in schema v2", () => {
    const legacy = {
      ...createNarrationStateFixture({
      segments: [
        {
          ...createNarrationStateFixture().segments[0]!,
          providerId: "local-tts",
          audioArtifactRef: "artifacts/narration/audio/script-hook.local-tts.json",
          durationSeconds: 3.2,
          timingQuality: "estimated"
        }
      ]
      }),
      schemaVersion: 1
    };

    const result = validateNarrationState(legacy);

    expect(result.valid).toBe(true);
    expect(result.valid ? result.state : undefined).toMatchObject({
      schemaVersion: 2,
      segments: [
        expect.objectContaining({
          providerMetadata: { schemaVersion: 1, id: "local-tts" },
          media: {
            kind: "legacy-metadata-audio",
            artifactRef: "artifacts/narration/audio/script-hook.local-tts.json",
            durationSeconds: 3.2
          },
          recovery: { action: "regenerate-production-audio", issueCode: "legacy-metadata-audio" }
        })
      ]
    });
    expect(legacy.schemaVersion).toBe(1);
  });
});
