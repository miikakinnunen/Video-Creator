/** Reusable canonical timeline fixtures for Phase 3 public-boundary tests. */
import type { ProductionTimelineFile } from "../../../src/timeline/index.js";

export const timelineFixtureNow = "2026-07-11T19:00:00.000Z";

export function createProductionTimelineFixture(
  overrides: Partial<ProductionTimelineFile> = {}
): ProductionTimelineFile {
  return {
    schemaVersion: 1,
    projectId: "project-timeline",
    inputs: {
      scriptApproval: {
        stage: "script",
        artifactId: "script",
        artifactVersion: 2,
        artifactHash: "sha256:script",
        approvalId: "script-approval",
        approvedAt: "2026-07-11T18:00:00.000Z"
      },
      storyboardApproval: {
        stage: "storyboard",
        artifactId: "storyboard",
        artifactVersion: 2,
        artifactHash: "sha256:storyboard",
        approvalId: "storyboard-approval",
        approvedAt: "2026-07-11T18:05:00.000Z"
      },
      narration: {
        artifactId: "narration-state",
        artifactRef: "artifacts/narration/active.json",
        schemaVersion: 2,
        version: 3,
        hash: "sha256:narration"
      },
      speechTiming: {
        artifactId: "speech-timing",
        artifactRef: "artifacts/narration/speech-timing.json",
        schemaVersion: 1,
        version: 2,
        hash: "sha256:timing"
      },
      captions: {
        richJsonArtifactRef: "artifacts/narration/subtitles.json",
        srtArtifactRef: "artifacts/narration/subtitles.srt",
        vttArtifactRef: "artifacts/narration/subtitles.vtt",
        cueSetHash: "sha256:cues"
      }
    },
    spans: [
      {
        kind: "spoken",
        spanId: "spoken-1",
        startSeconds: 0,
        endSeconds: 2,
        sceneId: "scene-1",
        scriptSectionId: "hook",
        segmentId: "hook",
        audioArtifactRef: "artifacts/narration/audio/hook.wav",
        inputAudioHash: "sha256:audio-hook",
        cueIds: ["cue-1"]
      },
      {
        kind: "pause",
        spanId: "pause-1",
        startSeconds: 2,
        endSeconds: 2.25,
        reason: "editorial beat",
        afterSceneId: "scene-1"
      },
      {
        kind: "transition",
        spanId: "transition-1",
        startSeconds: 2.25,
        endSeconds: 2.5,
        transitionId: "cut-1",
        fromSceneId: "scene-1"
      }
    ],
    coverage: {
      sceneCount: 1,
      scriptSectionCount: 1,
      narrationSegmentCount: 1,
      audioArtifactCount: 1,
      captionCueCount: 1,
      spokenDurationSeconds: 2,
      nonSpeechDurationSeconds: 0.5,
      totalDurationSeconds: 2.5,
      toleranceSeconds: 0.001
    },
    version: {
      version: 1,
      hash: "sha256:timeline-v1",
      artifactRef: "artifacts/production-timeline/active.json",
      active: true,
      createdAt: timelineFixtureNow,
      updatedAt: timelineFixtureNow
    },
    versionHistory: [],
    createdAt: timelineFixtureNow,
    updatedAt: timelineFixtureNow,
    ...overrides
  };
}

export function createMalformedProductionTimelineFixture(): unknown {
  const timeline = createProductionTimelineFixture();
  return {
    ...timeline,
    schemaVersion: 999,
    projectId: "",
    inputs: { ...timeline.inputs, narration: { ...timeline.inputs.narration, hash: "" } },
    spans: [{ ...timeline.spans[0], startSeconds: 4, endSeconds: 2 }],
    coverage: { ...timeline.coverage, totalDurationSeconds: -1 },
    updatedAt: "not-a-date"
  };
}
