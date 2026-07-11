/** Protects the package-level canonical timeline contract and discriminants. */
import { describe, expect, it } from "vitest";

import {
  productionTimelineActivePath,
  productionTimelineArtifactId,
  productionTimelineCapability,
  productionTimelineIssueCodes,
  productionTimelineReadinessStatuses,
  productionTimelineSchemaVersion,
  productionTimelineSpanKinds,
  productionTimelineVersionsDirectory
} from "../../src/index.js";
import type { ProductionTimelineFile, ProductionTimelineSpan } from "../../src/index.js";

describe("production timeline public contract", () => {
  it("exports stable artifact paths, issue values, and exhaustive span discriminants", () => {
    const timeline: ProductionTimelineFile = {
      schemaVersion: 1,
      projectId: "project-timeline",
      inputs: {
        scriptApproval: approval("script"),
        storyboardApproval: approval("storyboard"),
        narration: artifact("narration-state", "artifacts/narration/active.json", 2),
        speechTiming: artifact("speech-timing", "artifacts/narration/speech-timing.json", 1),
        captions: {
          richJsonArtifactRef: "artifacts/narration/subtitles.json",
          srtArtifactRef: "artifacts/narration/subtitles.srt",
          vttArtifactRef: "artifacts/narration/subtitles.vtt",
          cueSetHash: "sha256:cues"
        }
      },
      spans: [spoken(), pause(), transition()],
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
      versionHistory: [],
      createdAt: "2026-07-11T19:00:00.000Z",
      updatedAt: "2026-07-11T19:00:00.000Z"
    };

    expect(productionTimelineSchemaVersion).toBe(1);
    expect(productionTimelineCapability).toBe("production-timeline");
    expect(productionTimelineActivePath).toBe("artifacts/production-timeline/active.json");
    expect(productionTimelineVersionsDirectory).toBe("artifacts/production-timeline/versions");
    expect(productionTimelineArtifactId).toBe("production-timeline");
    expect(productionTimelineSpanKinds).toEqual(["spoken", "pause", "transition"]);
    expect(productionTimelineReadinessStatuses).toEqual(["ready", "blocked", "stale"]);
    expect(productionTimelineIssueCodes).toContain("duration-mismatch");
    expect(timeline.spans.map(spanKind)).toEqual(["spoken", "pause", "transition"]);
  });
});

function approval<const T extends "script" | "storyboard">(stage: T) {
  return {
    stage,
    artifactId: stage,
    artifactVersion: 2,
    artifactHash: `sha256:${stage}`,
    approvalId: `${stage}-approval`,
    approvedAt: "2026-07-11T18:00:00.000Z"
  } as const;
}

function artifact(artifactId: string, artifactRef: string, schemaVersion: number) {
  return { artifactId, artifactRef, schemaVersion, version: 1, hash: `sha256:${artifactId}` };
}

function spoken(): ProductionTimelineSpan {
  return {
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
  };
}

function pause(): ProductionTimelineSpan {
  return { kind: "pause", spanId: "pause-1", startSeconds: 2, endSeconds: 2.25, reason: "editorial beat" };
}

function transition(): ProductionTimelineSpan {
  return {
    kind: "transition",
    spanId: "transition-1",
    startSeconds: 2.25,
    endSeconds: 2.5,
    transitionId: "cut-1",
    fromSceneId: "scene-1"
  };
}

function spanKind(span: ProductionTimelineSpan): ProductionTimelineSpan["kind"] {
  switch (span.kind) {
    case "spoken":
    case "pause":
    case "transition":
      return span.kind;
    default: {
      const exhaustive: never = span;
      return exhaustive;
    }
  }
}
