import { afterEach, describe, expect, it } from "vitest";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID, createHash } from "node:crypto";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import {
  createProductionTimelineRuntime,
  defaultScenePacingPolicy,
  createProductionSpeechTimingService,
  runTimelineCommand,
  createPacedTimelineGeneration,
  createPacingSuccessorPublication,
} from "../../src/index.js";
import { createPacingFixture } from "./fixtures/pacing-fixtures.js";
import {
  createNarrationStateFixture,
  createNarrationSegmentFixture,
  createSubtitleCueFixture,
  createSubtitleExportFixture,
} from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { createProductionTimelineFixture } from "../13_production-narration-timeline/fixtures/timeline-fixtures.js";
import type { ProductionTimelineRuntimeDependencies } from "../../src/timeline/production-timeline-runtime.js";
import type { SpeechTimingFile } from "../../src/narration/index.js";
import { createProductionTimelineRuntimeInputReader } from "../../src/timeline/production-timeline-runtime.js";
import { createAcousticPacingFixture } from "./fixtures/acoustic-pacing-fixture.js";
import { reconcileScriptSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
const roots: string[] = [];
afterEach(async () => {
  await Promise.all(
    roots.splice(0).map((p) => rm(p, { recursive: true, force: true })),
  );
});
async function setup(gapSeconds = 0.62, nativeQuiet?: readonly [number, number], legacyTiming = false) {
  const root = await mkdtemp(join(tmpdir(), "paced-runtime-"));
  roots.push(root);
  const now = () => "2026-10-22T19:00:00.000Z";
  const workspace = createWorkspaceService({
    workspaceRoot: root,
    now,
    idGenerator: randomUUID,
  });
  const project = await workspace.createProject({
    source: { kind: "topic", value: "Natural scene pacing" },
  });
  const f = createPacingFixture({ gapSeconds, sampleRate: 24000, channels: 1 });
  if (nativeQuiet) {
    f.pcm.fill(0, Math.round(nativeQuiet[0] * 24000) * 2, Math.round(nativeQuiet[1] * 24000) * 2);
    // The measured outgoing end precedes actual quiet, requiring refinement.
    (f.phrases[0].words!.at(-1)! as { endSeconds: number }).endSeconds = 1.8;
  }
  const segment = f.inputs.narration.segments[0];
  const pcm = f.pcm;
  const h = Buffer.alloc(44);
  h.write("RIFF");
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(24000, 24);
  h.writeUInt32LE(48000, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(pcm.length, 40);
  const audio = Buffer.concat([h, pcm]);
  const hash = (b: Buffer) =>
    `sha256:${createHash("sha256").update(b).digest("hex")}`;
  const save = async (path: string, bytes: string | Buffer) => {
    await mkdir(dirname(join(project.projectPath, path)), { recursive: true });
    await writeFile(join(project.projectPath, path), bytes);
  };
  await save(segment.audioArtifactRef, audio);
  let state = createNarrationStateFixture({
    projectId: project.projectId,
    segments: [
      createNarrationSegmentFixture({
        segmentId: segment.segmentId,
        sourceKind: "context",
        text: segment.text,
        providerId: "kokoro-local",
        audioArtifactRef: segment.audioArtifactRef,
        durationSeconds: segment.durationSeconds,
        timingQuality: "exact",
        media: {
          kind: "verified-audio",
          artifactRef: segment.audioArtifactRef,
          durationSeconds: segment.durationSeconds,
          container: "wav",
          codec: "pcm_s16le",
          sampleRate: 24000,
          channels: 1,
          byteSize: audio.length,
        },
      }),
    ],
    cues: [createSubtitleCueFixture({ segmentId: segment.segmentId })],
    exports: [
      createSubtitleExportFixture(),
      createSubtitleExportFixture({
        format: "vtt",
        artifactId: "narration-subtitles-vtt",
        artifactRef: "artifacts/narration/subtitles.vtt",
      }),
    ],
  });
  const statePath = "artifacts/narration/active.json";
  await save(statePath, JSON.stringify(state));
  const rich = {
    schemaVersion: 1,
    cues: f.inputs.captions.cues.map((c, i) => ({
      ...c,
      index: i + 1,
      text: f.phrases[i].text,
      lines: [f.phrases[i].text],
      phraseIds: [f.phrases[i].phraseId],
    })),
  };
  await save("artifacts/narration/subtitles.json", JSON.stringify(rich));
  await save("artifacts/narration/subtitles.srt", "source srt");
  await save("artifacts/narration/subtitles.vtt", "source vtt");
  let calls = 0;
  const rawTiming: SpeechTimingFile = {
    schemaVersion: 1,
    projectId: project.projectId,
    createdAt: now(),
    updatedAt: now(),
    provenance: {
      engine: "cached-fixture",
      model: "fixture",
      modelRevision: "1",
      language: "en",
    },
    segments: [
      {
        segmentId: segment.segmentId,
        audioArtifactRef: segment.audioArtifactRef,
        inputAudioHash: hash(audio),
        durationSeconds: segment.durationSeconds,
        phrases: f.phrases,
      },
    ],
  };
  const reconciled = reconcileScriptSpeechTiming({ timing: rawTiming, approvedSegments: [{ segmentId: segment.segmentId, text: segment.text }] });
  if (reconciled.status !== "resolved") throw new Error(JSON.stringify(reconciled));
  const timing = legacyTiming ? rawTiming : reconciled.timing;
  if (!legacyTiming) await save("artifacts/narration/subtitles.json", JSON.stringify({ ...rich, reconciliation: timing.reconciliation }));
  await workspace.registerArtifact({ projectId: project.projectId, artifactId: `narration-audio-${segment.segmentId}`,
    stageId: "narration_subtitles", path: segment.audioArtifactRef, type: "narration-audio" });
  const productionTiming = createProductionSpeechTimingService({
    now,
    narrationReader: {
      readCurrent: async () =>
        JSON.parse(
          await readFile(join(project.projectPath, statePath), "utf8"),
        ),
    },
    audioHasher: {
      hash: async (input) =>
        hash(await readFile(join(project.projectPath, input.audioArtifactRef))),
    },
    alignment: {
      align: async () => {
        calls++;
        throw new Error("Pacing must not invoke alignment");
      },
    },
    timingStore: {
      readCurrent: async () => timing,
      writeCurrent: async () => {
        throw new Error("Pacing must not rewrite alignment");
      },
    },
    provenance: timing.provenance,
  });
  // Workspace, timing readiness, media, publication and persistence are real. Editorial approval readers supply current approved evidence.
  const approvals = createProductionTimelineFixture().inputs;
  const dependencies = {
    workspace,
    now,
    createId: randomUUID,
    productionTiming,
    artifacts: {
      loadActiveArtifactSet: async () => ({
        status: "loaded",
        artifactSet: {
          script: { sections: f.inputs.editorial.scriptSections },
          storyboard: { scenes: f.inputs.editorial.storyboardScenes },
        },
      }),
    },
    approvals: {
      readApproval: async ({ stage }: { stage: string }) => ({
        status: "current",
        approval:
          approvals[
            stage === "script" ? "scriptApproval" : "storyboardApproval"
          ],
      }),
    },
  } as unknown as ProductionTimelineRuntimeDependencies;
  const runtime = (pause = 1) =>
    createProductionTimelineRuntime({
      ...dependencies,
      pacingPolicy: { ...defaultScenePacingPolicy, scenePauseSeconds: pause },
    });
  return {
    f,
    root,
    project,
    state,
    save,
    statePath,
    runtime,
    dependencies,
    audio,
    segment,
    timing,
    calls: () => calls,
  };
}
describe("paced timeline production service runtime", () => {
  it("requires explicit cached caption refresh when older timing lacks reconciliation provenance", async () => {
    const f = await setup(.62, undefined, true);
    const before = await readFile(join(f.project.projectPath, f.statePath));
    const result = await f.runtime().generate({ projectId: f.project.projectId, nonSpeech: [] });
    expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "stale-speech-timing",
      field: "speechTiming.reconciliation", message: expect.stringContaining("Refresh captions from existing alignment") })] });
    expect(await readFile(join(f.project.projectPath, f.statePath))).toEqual(before);
    expect(f.calls()).toBe(0);
  });
  it("does not publish a successor for an already cancelled generation", async () => {
    const f = await setup();
    const controller = new AbortController(); controller.abort();
    expect(await f.runtime().generate({ ...f.project, nonSpeech: [], signal: controller.signal })).toMatchObject({
      status: "blocked", issues: [{ code: "pacing-tool-unavailable", message: expect.stringContaining("cancelled") }],
    });
    await expect(readFile(join(f.project.projectPath, "artifacts/production-timeline/active.json"))).rejects.toThrow();
  });

  it("assigns source chunks using verified derived words when raw starts fall before the visual switch", async () => {
    const f = await setup(.62, [1.9, 3.1]);
    const acoustic = createAcousticPacingFixture();
    acoustic.changeEvidence(e => { for (const crop of e.boundaries[0].crops) {
      crop.outgoing.endSeconds = 1.84; crop.incoming.startSeconds = 3.12; crop.incoming.endSeconds = 3.3;
    } });
    const generation = createPacedTimelineGeneration({
      inputReader: createProductionTimelineRuntimeInputReader(f.dependencies),
      locateProject: async () => f.project.projectPath, now: f.dependencies.now,
      policy: defaultScenePacingPolicy,
      publication: createPacingSuccessorPublication({ workspace: f.dependencies.workspace, now: f.dependencies.now, createId: randomUUID }),
      createSpeechEdgeProvider: () => acoustic.speechEdgeProvider,
    });
    const result = await generation.generate({ projectId: f.project.projectId, nonSpeech: [] });
    expect(result.status, JSON.stringify(result)).toBe("generated");
    if (result.status !== "generated") throw new Error(JSON.stringify(result));
    expect(result.timeline.pacing!.insertedSilences).toEqual([]);
    expect(result.timeline.spans.filter(s => s.kind === "spoken").map(s => s.sceneId)).toEqual(["scene-3", "scene-4"]);
  });

  it("generates and retunes from original WAV/cached alignment with no model calls", async () => {
    const f = await setup();
    const runtime = f.runtime();
    const before = await readFile(join(f.project.projectPath, f.statePath));
    const first = await runtime.generate({ ...f.project, nonSpeech: [] });
    expect(first.status).toBe("generated");
    if (first.status !== "generated") throw new Error(JSON.stringify(first));
    expect(first.timeline.pacing!.policy.scenePauseSeconds).toBe(1);
    expect(first.timeline.coverage.totalDurationSeconds).toBeCloseTo(5);
    expect(await runtime.readiness(f.project)).toMatchObject({
      status: "ready",
    });
    expect(await runtime.validate(f.project)).toMatchObject({ valid: true });
    expect(await runtime.generate({ ...f.project, nonSpeech: [] })).toEqual(
      first,
    );
    const tuned = f.runtime(1.2);
    expect(await tuned.readiness(f.project)).toMatchObject({
      status: "stale",
      issues: expect.arrayContaining([
        expect.objectContaining({ code: "stale-pacing-policy" }),
      ]),
    });
    const next = await tuned.generate({ ...f.project, nonSpeech: [] });
    expect(next.status).toBe("generated");
    if (next.status !== "generated") throw new Error(JSON.stringify(next));
    expect(next.timeline.coverage.totalDurationSeconds).toBeCloseTo(5.2);
    expect(next.timeline.version!.version).toBe(2);
    expect(await tuned.readiness(f.project)).toMatchObject({ status: "ready" });
    expect(f.calls()).toBe(0);
    expect(
      await readFile(join(f.project.projectPath, f.segment.audioArtifactRef)),
    ).toEqual(f.audio);
    expect(await readFile(join(f.project.projectPath, f.statePath))).toEqual(
      before,
    );
    expect(
      await readFile(
        join(f.project.projectPath, "artifacts/narration/subtitles.srt"),
        "utf8",
      ),
    ).toBe("source srt");
  });
  it.each([0.1, 0.5, 1.5])(
    "preserves explicit intervals and tops up only remaining boundary silence (%s)",
    async (durationSeconds) => {
      const f = await setup();
      const nonSpeech = [
        {
          kind: "transition" as const,
          spanId: "editorial-cut",
          transitionId: "cut",
          durationSeconds,
          afterSceneId: "scene-3",
          fromSceneId: "scene-3",
          toSceneId: "scene-4",
        },
        {
          kind: "pause" as const,
          spanId: "closing",
          reason: "closing beat",
          durationSeconds: 0.5,
        },
      ];
      const result = await f.runtime().generate({ ...f.project, nonSpeech });
      expect(result.status).toBe("generated");
      if (result.status !== "generated")
        throw new Error(JSON.stringify(result));
      const boundary = result.timeline.pacing!.boundaries[0];
      expect(
        boundary.productionNextSpeechSeconds -
          boundary.productionSpeechEndSeconds,
      ).toBeCloseTo(Math.max(1, 0.62 + durationSeconds), 6);
      expect(
        result.timeline.spans.find((s) => s.spanId === "editorial-cut"),
      ).toMatchObject({ kind: "transition", transitionId: "cut" });
      const cut = result.timeline.spans.find(
        (s) => s.spanId === "editorial-cut",
      )!;
      expect(cut.endSeconds - cut.startSeconds).toBeCloseTo(durationSeconds);
      expect(result.timeline.spans.at(-1)).toMatchObject({
        spanId: "closing",
        kind: "pause",
      });
      expect(result.timeline.coverage.totalDurationSeconds).toBeCloseTo(
        4.62 + durationSeconds + Math.max(0, 1 - 0.62 - durationSeconds) + 0.5,
        6,
      );
      expect(await f.runtime().readiness(f.project)).toMatchObject({
        status: "ready",
      });
      expect(await f.runtime().generate({ ...f.project, nonSpeech })).toEqual(
        result,
      );
      expect(f.calls()).toBe(0);
    },
  );
  it("runs paced generation and typed tuning through runtime command dependencies", async () => {
    const f = await setup();
    const result = await runTimelineCommand({
      command: "generate",
      runtimeDependencies: f.dependencies,
      projectId: f.project.projectId,
      nonSpeech: [],
      pacingPolicyOverride: { scenePauseSeconds: 1.2 },
    });
    expect(result).toMatchObject({
      ok: true,
      data: {
        status: "generated",
        timeline: { pacing: { policy: { scenePauseSeconds: 1.2 } } },
      },
    });
    expect(
      await runTimelineCommand({
        command: "readiness",
        runtimeDependencies: f.dependencies,
        projectId: f.project.projectId,
      }),
    ).toMatchObject({
      data: {
        status: "stale",
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "stale-pacing-policy" }),
        ]),
      },
    });
    const before = await readFile(
      join(f.project.projectPath, "artifacts/production-timeline/active.json"),
    );
    expect(
      await runTimelineCommand({
        command: "generate",
        runtimeDependencies: f.dependencies,
        projectId: f.project.projectId,
        nonSpeech: [],
        pacingPolicyOverride: { scenePauseSeconds: NaN },
      }),
    ).toMatchObject({
      data: {
        status: "blocked",
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "invalid-pacing-policy" }),
        ]),
      },
    });
    expect(
      await readFile(
        join(
          f.project.projectPath,
          "artifacts/production-timeline/active.json",
        ),
      ),
    ).toEqual(before);
    expect(f.calls()).toBe(0);
  });
  it("rejects invalid editorial intervals without replacing the active successor", async () => {
    const f = await setup();
    await f.runtime().generate({ ...f.project, nonSpeech: [] });
    const before = await readFile(
      join(f.project.projectPath, "artifacts/production-timeline/active.json"),
    );
    for (const span of [
      { spanId: "bad", durationSeconds: -1, afterSceneId: "scene-3" },
      { spanId: "bad", durationSeconds: Infinity, afterSceneId: "scene-3" },
      { spanId: "bad", durationSeconds: 1, afterSceneId: "absent" },
      {
        spanId: "scene-silence-1",
        durationSeconds: 1,
        afterSceneId: "scene-3",
      },
    ]) {
      expect(
        await f
          .runtime()
          .generate({
            ...f.project,
            nonSpeech: [{ kind: "pause", reason: "editorial", ...span }],
          }),
      ).toMatchObject({ status: "blocked" });
    }
    expect(
      await readFile(
        join(
          f.project.projectPath,
          "artifacts/production-timeline/active.json",
        ),
      ),
    ).toEqual(before);
  });
  it("blocks invalid durable pacing recovery state with storage guidance and recovers by regeneration", async () => {
    const f = await setup();
    await f.runtime().generate({ ...f.project, nonSpeech: [] });
    await f.save(
      "artifacts/production-timeline/pacing-blocker.json",
      "{broken",
    );
    expect(await f.runtime().readiness(f.project)).toMatchObject({
      status: "blocked",
      issues: [expect.objectContaining({ code: "pacing-storage-failed" })],
    });
    expect(
      await f.runtime().generate({ ...f.project, nonSpeech: [] }),
    ).toMatchObject({ status: "generated" });
    expect(await f.runtime().readiness(f.project)).toMatchObject({
      status: "ready",
    });
  });
  it("selects the shared policy for callers that omit runtime configuration", async () => {
    const f = await setup();
    const runtime = createProductionTimelineRuntime(f.dependencies);
    const result = await runtime.generate({
      ...f.project,
      nonSpeech: [
        {
          kind: "pause",
          spanId: "explicit",
          reason: "editorial",
          afterSceneId: "scene-3",
          durationSeconds: 0.5,
        },
      ],
    });
    expect(result).toMatchObject({
      status: "generated",
      timeline: { pacing: { policy: { ...defaultScenePacingPolicy, algorithmVersion: 5 } } },
    });
    expect(
      await runtime.generate({
        ...f.project,
        nonSpeech: [],
        pacingPolicyOverride: { scenePauseSeconds: 1.2 },
      }),
    ).toMatchObject({
      status: "generated",
      timeline: { pacing: { policy: { scenePauseSeconds: 1.2 } } },
    });
    expect(await runtime.readiness(f.project)).toMatchObject({
      status: "stale",
    });
  });
  it("preserves long natural silence and assigns spoken source ranges by aligned words", async () => {
    const f = await setup(10);
    const result = await f.runtime().generate({ ...f.project, nonSpeech: [] });
    expect(result.status).toBe("generated");
    if (result.status !== "generated") throw new Error(JSON.stringify(result));
    expect(result.timeline.coverage.totalDurationSeconds).toBe(14);
    expect(result.timeline.pacing!.insertedSilences).toEqual([]);
    expect(
      result.timeline.spans
        .filter((s) => s.kind === "spoken")
        .map((s) => s.sceneId),
    ).toEqual(["scene-3", "scene-4"]);
  });
  it("separates source formatting prerequisites from active production exports and stales on source export changes", async () => {
    const f = await setup();
    const runtime = f.runtime();
    expect(
      (await runtime.generate({ ...f.project, nonSpeech: [] })).status,
    ).toBe("generated");
    await f.save(
      "artifacts/narration/subtitles.srt",
      "regenerated source export",
    );
    expect(await runtime.readiness(f.project)).toMatchObject({
      status: "stale",
    });
    const regenerated = await runtime.generate({ ...f.project, nonSpeech: [] });
    expect(regenerated.status).toBe("generated");
    expect(f.calls()).toBe(0);
    await rm(join(f.project.projectPath, "artifacts/narration/subtitles.vtt"));
    expect(
      await runtime.generate({ ...f.project, nonSpeech: [] }),
    ).toMatchObject({
      status: "blocked",
      issues: expect.arrayContaining([
        expect.objectContaining({ code: "missing-caption-cues" }),
      ]),
    });
  });
  it("blocks regenerated source audio until current alignment exists, preserving prior successor", async () => {
    const f = await setup();
    const runtime = f.runtime();
    expect(
      (await runtime.generate({ ...f.project, nonSpeech: [] })).status,
    ).toBe("generated");
    const before = await readFile(
      join(f.project.projectPath, "artifacts/production-timeline/active.json"),
    );
    const audio = Buffer.from(f.audio);
    audio[100] ^= 1;
    await f.save(f.segment.audioArtifactRef, audio);
    expect(await runtime.readiness(f.project)).toMatchObject({
      status: "stale",
      issues: expect.arrayContaining([
        expect.objectContaining({
          code: "stale-speech-timing",
          segmentId: f.segment.segmentId,
        }),
      ]),
    });
    expect(
      await runtime.generate({ ...f.project, nonSpeech: [] }),
    ).toMatchObject({ status: "blocked" });
    expect(
      await readFile(
        join(
          f.project.projectPath,
          "artifacts/production-timeline/active.json",
        ),
      ),
    ).toEqual(before);
    expect(f.calls()).toBe(0);
  });
  it.each([false, true])(
    "maps real cross-section audio including a silent tail range; single scene=%s",
    async (singleScene) => {
      const f = await setup();
      const firstFrames = 57600;
      const kinds = ["context", "why_it_matters"] as const;
      const segments = await Promise.all(
        kinds.map(async (kind, i) => {
          const pcm =
            i === 0
              ? f.f.pcm.subarray(0, firstFrames * 2)
              : f.f.pcm.subarray(firstFrames * 2);
          const header = Buffer.from(f.audio.subarray(0, 44));
          header.writeUInt32LE(pcm.length + 36, 4);
          header.writeUInt32LE(pcm.length, 40);
          const bytes = Buffer.concat([header, pcm]);
          const ref = `artifacts/narration/audio/${kind}.wav`;
          await f.save(ref, bytes);
          return {
            ...f.state.segments[0],
            segmentId: `script-${kind}`,
            sourceKind: kind,
            text: f.f.phrases[i].text,
            order: i + 1,
            audioArtifactRef: ref,
            durationSeconds: pcm.length / 48000,
            media: {
              ...f.state.segments[0].media!,
              kind: "verified-audio" as const,
              artifactRef: ref,
              container: "wav",
              codec: "pcm_s16le",
              sampleRate: 24000,
              channels: 1,
              byteSize: bytes.length,
              durationSeconds: pcm.length / 48000,
            },
          };
        }),
      );
      await f.save(f.statePath, JSON.stringify({ ...f.state, segments }));
      const sourceTiming = {
        ...f.timing,
        segments: await Promise.all(
          segments.map(async (segment, i) => ({
            ...f.timing.segments[0],
            segmentId: segment.segmentId,
            audioArtifactRef: segment.audioArtifactRef,
            durationSeconds: segment.durationSeconds,
            inputAudioHash: `sha256:${createHash("sha256")
              .update(
                await readFile(
                  join(f.project.projectPath, segment.audioArtifactRef),
                ),
              )
              .digest("hex")}`,
            phrases: [
              {
                ...f.f.phrases[i],
                startSeconds: i === 0 ? 0 : 0.22,
                endSeconds: i === 0 ? 2 : 2.22,
                words: f.f.phrases[i].words!.map((w) => ({
                  ...w,
                  startSeconds: w.startSeconds - (i === 0 ? 0 : 2.4),
                  endSeconds: w.endSeconds - (i === 0 ? 0 : 2.4),
                })),
              },
            ],
          })),
        ),
      };
      await f.save(
        "artifacts/narration/subtitles.json",
        JSON.stringify({
          schemaVersion: 1,
          cues: f.f.inputs.captions.cues.map((c, i) => ({
            ...c,
            segmentId: segments[i].segmentId,
          })),
        }),
      );
      const sections = kinds.map((kind, i) => ({
        kind,
        text: f.f.phrases[i].text,
        claimIds: [],
      }));
      const reconciled = reconcileScriptSpeechTiming({ timing: { ...sourceTiming, reconciliation: undefined }, approvedSegments: segments });
      if (reconciled.status !== "resolved") throw new Error(JSON.stringify(reconciled));
      const timing = reconciled.timing;
      const captionsPath = "artifacts/narration/subtitles.json";
      await f.save(captionsPath, JSON.stringify({ ...JSON.parse(await readFile(join(f.project.projectPath, captionsPath), "utf8")), reconciliation: timing.reconciliation }));
      for (const segment of segments) await f.dependencies.workspace.registerArtifact({ projectId: f.project.projectId,
        artifactId: `narration-audio-${segment.segmentId}`, stageId: "narration_subtitles", path: segment.audioArtifactRef!, type: "narration-audio" });
      const scenes = f.f.inputs.editorial.storyboardScenes.map((scene, i) => ({
        ...scene,
        scriptSectionIds: [kinds[i]],
      }));
      const runtime = createProductionTimelineRuntime({
        ...f.dependencies,
        pacingPolicy: defaultScenePacingPolicy,
        artifacts: {
          loadActiveArtifactSet: async () => ({
            status: "loaded",
            artifactSet: {
              script: { sections },
              storyboard: {
                scenes: singleScene
                  ? [
                      {
                        ...scenes[0],
                        scriptSectionIds: [...kinds],
                        narration: sections.map((s) => s.text).join(" "),
                      },
                    ]
                  : scenes,
              },
            },
          }),
        } as unknown as ProductionTimelineRuntimeDependencies["artifacts"],
        productionTiming: {
          readiness: async () => ({ status: "ready", timing, effectiveSegments: reconciled.segments,
            effectiveCaptionSegments: reconciled.effectiveSegments, issues: [] }),
        },
      });
      const result = await runtime.generate({ ...f.project, nonSpeech: [] });
      expect(result.status, JSON.stringify(result)).toBe("generated");
      if (result.status !== "generated")
        throw new Error(JSON.stringify(result));
      expect(result.timeline.coverage.totalDurationSeconds).toBeCloseTo(
        singleScene ? 4.62 : 5,
      );
      expect(result.timeline.pacing!.boundaries).toHaveLength(
        singleScene ? 0 : 1,
      );
      expect(result.timeline.pacing!.sourceRanges).toHaveLength(
        singleScene ? 2 : 3,
      );
      expect(await runtime.readiness(f.project)).toMatchObject({
        status: "ready",
      });
    },
  );
  it("returns typed recovery for absent source WAV rather than throwing", async () => {
    const f = await setup();
    await rm(join(f.project.projectPath, f.segment.audioArtifactRef));
    expect(
      await f.runtime().generate({ ...f.project, nonSpeech: [] }),
    ).toMatchObject({
      status: "blocked",
      issues: expect.arrayContaining([
        expect.objectContaining({ code: "pacing-media-invalid" }),
      ]),
    });
  });
  it("gates production readiness on actual member bytes", async () => {
    const f = await setup();
    const runtime = f.runtime();
    const result = await runtime.generate({ ...f.project, nonSpeech: [] });
    if (result.status !== "generated") throw new Error(JSON.stringify(result));
    await writeFile(
      join(
        f.project.projectPath,
        result.timeline.pacing!.sourceRanges[0].derivedMedia!.artifactRef,
      ),
      "changed",
    );
    expect(await runtime.readiness(f.project)).toMatchObject({
      status: "blocked",
    });
    expect(await runtime.read(f.project)).toMatchObject({ status: "invalid" });
  });
});
