/** Frozen registered-input boundary data; all caption adaptation remains production code. */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { FormattedCaptionCue } from "../../../src/narration/index.js";
import type { ProductionQualityRuntimeDependencies } from "../../../src/quality/production-quality-runtime.js";
import type { ProductionTimelineSpokenSpan } from "../../../src/timeline/index.js";
import { createProductionTimelineFixture } from "../../13_production-narration-timeline/fixtures/timeline-fixtures.js";
import { createValidRenderPackageManifestFixture } from "../../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";

export function captionClockFixture() {
  const cues: FormattedCaptionCue[] = [
    cue("cue-1", "hook", 0.04, 2.04),
    cue("cue-3", "hook", 36.435, 38.435),
    cue("cue-14", "context", 180.04, 182.04),
    cue("cue-15", "context", 282.063, 283.763)
  ];
  const spans = [
    span("scene-1", "hook", 0, 36.395, ["cue-1"]),
    span("scene-3", "hook", 36.395, 100, ["cue-3"]),
    span("scene-14", "context", 100, 282.023, ["cue-14"]),
    span("scene-15", "context", 282.023, 304.853, ["cue-15"])
  ];
  const base = createProductionTimelineFixture();
  const timeline = createProductionTimelineFixture({
    spans,
    coverage: { ...base.coverage, sceneCount: 4, scriptSectionCount: 2, narrationSegmentCount: 2,
      audioArtifactCount: 2, captionCueCount: 4, spokenDurationSeconds: 304.853,
      nonSpeechDurationSeconds: 0, totalDurationSeconds: 304.853, toleranceSeconds: 0.01 }
  });
  return { cues, timeline };
}

export type CaptionClockFixture = ReturnType<typeof captionClockFixture>;

export async function registeredCaptionRuntimeFixture(projectPath: string, fixture = captionClockFixture()) {
  const captionPath = resolve(projectPath, fixture.timeline.inputs.captions.richJsonArtifactRef);
  await mkdir(dirname(captionPath), { recursive: true });
  await writeFile(captionPath, JSON.stringify({ schemaVersion: 1, cues: fixture.cues }));
  const packageHash = `sha256:${"a".repeat(64)}`;
  const outputHash = `sha256:${"b".repeat(64)}`;
  const manifest = createValidRenderPackageManifestFixture();
  const settings = manifest.renderSettings as Record<string, unknown>;
  manifest.renderSettings = { ...settings, durationMs: 304853 };
  manifest.frozenMedia = [];
  const identity = { packageId: "render-package-main", packageVersion: 1, packageHash };
  // Unused service response fields are deliberately absent: these are injected I/O boundaries.
  type D = ProductionQualityRuntimeDependencies;
  const dependencies: D = {
    workspace: { loadProject: async () => ({ status: "loaded", snapshot: { projectPath } }) as Awaited<ReturnType<D["workspace"]["loadProject"]>> },
    packages: { checkReadiness: async () => ({ status: "ready", identity, manifest, members: [], warnings: [], issues: [],
      qualityReview: { status: "available", declaration: { captionRegions: [{ regionId: "caption-region", captionId: "captions-en", bounds: { x: 0.1, y: 0.75, width: 0.8, height: 0.15 } }] } }
    }) as unknown as Awaited<ReturnType<D["packages"]["checkReadiness"]>> },
    renderer: {
      discoverOutputs: async () => ({ outputs: [{ artifactId: "technical-output", artifactRef: "output.mp4", outputHash,
        sizeBytes: 123, attemptId: "render-attempt", renderedAt: "2026-10-15T08:00:00.000Z",
        renderPackage: { ...identity, approvalId: "approval-package" }, upstream: {} }] }) as unknown as Awaited<ReturnType<D["renderer"]["discoverOutputs"]>>,
      dependencies: { ffmpeg: unavailableTool, ffprobe: unavailableTool } as D["renderer"]["dependencies"]
    },
    timeline: { read: async () => ({ status: "current", timeline: fixture.timeline, issues: [] }) },
    materialization: { readState: async () => ({ status: "ready", materialization: { entries: [] } }) as unknown as Awaited<ReturnType<D["materialization"]["readState"]>> },
    assets: { ensureAssetRegistry: async () => ({ status: "ready", registry: { assets: {} } }) as Awaited<ReturnType<D["assets"]["ensureAssetRegistry"]>> },
    now: () => "2026-10-15T08:00:00.000Z",
    createId: (() => { let id = 0; return () => String(++id); })()
  };
  return { dependencies, fixture, outputHash };
}

const unavailableTool: ProductionQualityRuntimeDependencies["renderer"]["dependencies"]["ffmpeg"] = {
  check: async () => ({ status: "unavailable", availability: { tool: "ffmpeg", status: "unavailable", message: "Fixture tool intentionally unavailable." },
    issue: { code: "ffmpeg-unavailable", severity: "blocking", tool: "ffmpeg", message: "Fixture tool intentionally unavailable." } })
};

function cue(cueId: string, segmentId: string, startSeconds: number, endSeconds: number): FormattedCaptionCue {
  return { cueId, segmentId, phraseIds: [`phrase-${cueId}`], index: Number(cueId.slice(4)), startSeconds, endSeconds, text: "Readable caption", lines: ["Readable caption"] };
}

function span(sceneId: string, segmentId: "hook" | "context", startSeconds: number, endSeconds: number, cueIds: string[]): ProductionTimelineSpokenSpan {
  return { kind: "spoken", spanId: `spoken-${sceneId}`, sceneId, segmentId, scriptSectionId: segmentId,
    startSeconds, endSeconds, cueIds, audioArtifactRef: `artifacts/narration/audio/${segmentId}.wav`, inputAudioHash: `sha256:${segmentId}` };
}

/** Mutations of registered input, including JSON-representable invalid clock evidence. */
export function invalidCaptionClockFixtures(): { name: string; fixture: CaptionClockFixture }[] {
  return ["missing-link", "ambiguous-link", "unknown-cue", "duplicate-cue", "outside-video", "nonpositive", "nonfinite", "wrong-segment", "outside-linked-span"].map((name) => {
    const fixture = captionClockFixture();
    const spans = fixture.timeline.spans as ProductionTimelineSpokenSpan[];
    if (name === "missing-link") spans[1] = { ...spans[1], cueIds: [] };
    if (name === "ambiguous-link") spans[0] = { ...spans[0], cueIds: ["cue-1", "cue-3"] };
    if (name === "unknown-cue") spans[1] = { ...spans[1], cueIds: ["cue-3", "unknown"] };
    if (name === "duplicate-cue") fixture.cues.push({ ...fixture.cues[1] });
    if (name === "outside-video") fixture.cues[3] = { ...fixture.cues[3], endSeconds: 305 };
    if (name === "nonpositive") fixture.cues[1] = { ...fixture.cues[1], endSeconds: 36.435 };
    if (name === "nonfinite") fixture.cues[1] = { ...fixture.cues[1], startSeconds: Number.NaN };
    if (name === "wrong-segment") fixture.cues[1] = { ...fixture.cues[1], segmentId: "context" };
    if (name === "outside-linked-span") fixture.cues[1] = { ...fixture.cues[1], startSeconds: 5, endSeconds: 7 };
    return { name, fixture };
  });
}
