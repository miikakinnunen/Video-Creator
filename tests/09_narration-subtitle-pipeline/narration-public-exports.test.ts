/**
 * Verifies package-level narration exports. These tests protect the public
 * import surface without retesting provider, persistence, or route behavior.
 */
import { describe, expect, it } from "vitest";

import {
  hashNarrationState,
  createDefaultNarrationProviderFactory,
  createLocalTtsProvider,
  createNarrationSubtitleService,
  generateSubtitleCues,
  narrationGenerationStatuses,
  narrationSchemaVersion,
  serializeSrt,
  serializeNarrationState,
  serializeVtt,
  validateNarrationState
} from "../../src/index.js";
import type { NarrationReadinessResult, NarrationStateFile, NarrationStateValidationResult } from "../../src/index.js";
import { createNarrationStateFixture } from "./fixtures/narration-fixtures.js";

describe("narration public exports", () => {
  it("exports narration validators, constants, and public types from the package entry point", () => {
    const state: NarrationStateFile = createNarrationStateFixture();
    const validation: NarrationStateValidationResult = validateNarrationState(state);
    const readiness: NarrationReadinessResult = {
      status: "ready",
      issues: [],
      warnings: [],
      audioArtifactRefs: ["artifacts/narration/audio/script-hook.local-tts.json"],
      subtitleExportRefs: ["artifacts/narration/subtitles.srt"]
    };

    expect(validation.valid).toBe(true);
    expect(readiness.status).toBe("ready");
    expect(serializeNarrationState(state)).toContain('"projectId": "project-test"');
    expect(hashNarrationState(state)).toMatch(/^sha256:/);
    expect(narrationSchemaVersion).toBe(1);
    expect(narrationGenerationStatuses).toEqual(["pending", "generated", "failed", "stale"]);
    expect(createNarrationSubtitleService).toBeTypeOf("function");
    expect(createDefaultNarrationProviderFactory).toBeTypeOf("function");
    expect(createLocalTtsProvider().providerId).toBe("local-tts");
    expect(generateSubtitleCues(state.segments)).toHaveLength(1);
    expect(serializeSrt(state.cues)).toContain("00:00:00,000");
    expect(serializeVtt(state.cues)).toContain("WEBVTT");
  });
});
