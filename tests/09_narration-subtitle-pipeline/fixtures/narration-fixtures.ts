/**
 * Owns deterministic narration/subtitle fixture builders for tests. It does
 * not validate narration state, invoke providers, or encode service
 * persistence behavior; production validators remain the source of truth.
 */
import type {
  NarrationSegmentState,
  NarrationStateFile,
  NarrationStateVersion,
  SubtitleCue,
  SubtitleExportRecord
} from "../../../src/narration/index.js";
import { narrationSchemaVersion } from "../../../src/narration/index.js";

/** Stable timestamp used by narration fixtures for deterministic assertions. */
export const narrationFixtureNow = "2026-07-01T09:00:00.000Z";

/** Stable project ID used by narration fixtures. */
export const narrationFixtureProjectId = "project-test";

/** Stable version metadata used by complete narration state fixtures. */
export const narrationFixtureVersion: NarrationStateVersion = {
  version: 1,
  hash: "sha256:narration-v1",
  createdAt: narrationFixtureNow,
  updatedAt: narrationFixtureNow,
  artifactRef: "artifacts/narration/active.json",
  active: true
};

/** Creates a generated narration segment fixture. */
export function createNarrationSegmentFixture(
  overrides: Partial<NarrationSegmentState> = {}
): NarrationSegmentState {
  return {
    segmentId: "script-hook",
    sourceKind: "hook",
    order: 1,
    text: "A city budget vote could change how often buses arrive.",
    status: "generated",
    providerId: "mock-tts",
    audioArtifactRef: "artifacts/narration/audio/script-hook.mock-tts.json",
    durationSeconds: 3.2,
    timingQuality: "estimated",
    generatedAt: narrationFixtureNow,
    warnings: [],
    ...overrides
  };
}

/** Creates a subtitle cue fixture linked to a narration segment. */
export function createSubtitleCueFixture(overrides: Partial<SubtitleCue> = {}): SubtitleCue {
  return {
    cueId: "cue-script-hook",
    segmentId: "script-hook",
    index: 1,
    startSeconds: 0,
    endSeconds: 3.2,
    text: "A city budget vote could change how often buses arrive.",
    ...overrides
  };
}

/** Creates a subtitle export record fixture. */
export function createSubtitleExportFixture(overrides: Partial<SubtitleExportRecord> = {}): SubtitleExportRecord {
  return {
    format: "srt",
    artifactId: "narration-subtitles-srt",
    artifactRef: "artifacts/narration/subtitles.srt",
    generatedAt: narrationFixtureNow,
    cueCount: 1,
    ...overrides
  };
}

/** Creates a complete valid persisted narration state fixture. */
export function createNarrationStateFixture(overrides: Partial<NarrationStateFile> = {}): NarrationStateFile {
  return {
    schemaVersion: narrationSchemaVersion,
    projectId: narrationFixtureProjectId,
    scriptApproval: {
      stage: "script",
      artifactId: "script",
      artifactVersion: 1,
      artifactHash: "sha256:script-v1",
      approvalId: "script-approval-1",
      approvedAt: narrationFixtureNow
    },
    segments: [createNarrationSegmentFixture()],
    cues: [createSubtitleCueFixture()],
    exports: [createSubtitleExportFixture()],
    warnings: [],
    version: narrationFixtureVersion,
    versionHistory: [narrationFixtureVersion],
    createdAt: narrationFixtureNow,
    updatedAt: narrationFixtureNow,
    ...overrides
  };
}

/** Creates malformed narration-state-shaped values for runtime validator tests. */
export function createMalformedNarrationStateFixture(): unknown {
  return {
    ...createNarrationStateFixture({
      projectId: "",
      segments: [
        createNarrationSegmentFixture({
          audioArtifactRef: undefined,
          durationSeconds: undefined
        })
      ],
      updatedAt: "not-a-date"
    })
  };
}
