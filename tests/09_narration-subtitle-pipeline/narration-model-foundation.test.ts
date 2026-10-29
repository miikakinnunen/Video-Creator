/**
 * Verifies the public narration/subtitle data contract. These tests protect
 * the model later services, routes, frontend callers, and render preflight
 * checks consume without owning provider execution or filesystem persistence.
 */
import { describe, expect, it } from "vitest";

import {
  narrationGenerationStatuses,
  narrationReadinessStatuses,
  narrationSchemaVersion,
  narrationTimingQualities,
  narrationValidationIssueCodes,
  subtitleExportFormats
} from "../../src/narration/index.js";
import type {
  NarrationReadinessResult,
  NarrationRenderPreflightIssue,
  NarrationSegmentPreview,
  NarrationStateFile,
  SubtitleCue,
  SubtitleExportRecord
} from "../../src/narration/index.js";
import { createNarrationStateFixture } from "./fixtures/narration-fixtures.js";

describe("narration model foundation", () => {
  it("exports narration constants and status value sets", () => {
    expect(narrationSchemaVersion).toBe(2);
    expect(narrationGenerationStatuses).toEqual(["pending", "generated", "failed", "stale"]);
    expect(narrationTimingQualities).toEqual(["exact", "estimated"]);
    expect(subtitleExportFormats).toEqual(["srt", "vtt"]);
    expect(narrationReadinessStatuses).toEqual(["ready", "blocked", "stale", "warning"]);
    expect(narrationValidationIssueCodes).toEqual([
      "missing-script-approval",
      "stale-script-approval",
      "invalid-script-approval",
      "superseded-script-approval",
      "provider-not-configured",
      "narration-python-missing",
      "narration-package-missing",
      "kokoro-model-missing",
      "kokoro-voices-missing",
      "kokoro-voice-missing",
      "alignment-model-missing",
      "language-tooling-missing",
      "ffprobe-missing",
      "runtime-verification-failed",
      "provider-generation-failed",
      "unknown-segment",
      "mock-audio-not-renderable",
      "legacy-metadata-audio",
      "missing-audio",
      "missing-timing",
      "missing-export",
      "caption-timing-unsatisfied",
      "caption-correspondence-unresolved",
      "caption-storage-failed",
      "numeric-choice-stale",
      "numeric-pronunciation-required",
      "numeric-expression-unsupported",
      "numeric-semantic-conflict",
      "numeric-runtime-unavailable",
      "numeric-storage-failed",
      "numeric-preview-unavailable",
      "unsupported-schema-version",
      "malformed-field"
    ]);
  });

  it("represents state, previews, subtitle exports, readiness, and render preflight issues", () => {
    const state: NarrationStateFile = createNarrationStateFixture();
    const preview: NarrationSegmentPreview = {
      segmentId: "script-hook",
      sourceLabel: "hook",
      textPreview: "A city budget vote could change how often buses arrive.",
      status: "generated",
      providerId: "local-tts",
      audioArtifactRef: "artifacts/narration/audio/script-hook.local-tts.json",
      durationSeconds: 3.2,
      timingQuality: "estimated",
      warnings: [
        {
          code: "provider-generation-failed",
          message: "Local TTS fell back to deterministic placeholder timing."
        }
      ]
    };
    const cue: SubtitleCue = state.cues[0];
    const exportRecord: SubtitleExportRecord = state.exports[0];
    const preflightIssue: NarrationRenderPreflightIssue = {
      code: "missing-audio",
      segmentIds: ["script-context"],
      message: "Narration audio is missing for required script segments."
    };
    const readiness: NarrationReadinessResult = {
      status: "blocked",
      issues: [preflightIssue],
      warnings: preview.warnings,
      audioArtifactRefs: [preview.audioArtifactRef!],
      subtitleExportRefs: [exportRecord.artifactRef]
    };

    expect(state.schemaVersion).toBe(narrationSchemaVersion);
    expect(state.projectId).toBe("project-test");
    expect(state.scriptApproval.stage).toBe("script");
    expect(state.segments[0].status).toBe("generated");
    expect(preview.status).toBe("generated");
    expect(cue.segmentId).toBe("script-hook");
    expect(exportRecord.format).toBe("srt");
    expect(readiness.status).toBe("blocked");
    expect(readiness.issues[0].code).toBe("missing-audio");
  });
});
