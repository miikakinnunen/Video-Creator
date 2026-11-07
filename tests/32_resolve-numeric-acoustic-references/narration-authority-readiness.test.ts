import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createNarrationSubtitleService } from "../../src/narration/narration-subtitle-service.js";
import { composeNumericSpeechPlan } from "../../src/narration/numeric-speech-plan.js";
import { parseNumericSpeech, NUMERIC_SPEECH_POLICY } from "../../src/shared/numeric-speech.js";
import { createProductionSpeechTimingReader } from "../../src/narration/production-speech-timing-service.js";
import { composeNarrationStage } from "../../src/narration/narration-stage.js";
import { validateNarrationState } from "../../src/narration/narration-state.js";
import { createNarrationStateFixture, createNarrationSegmentFixture, createSubtitleCueFixture,
  createSubtitleExportFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";

const roots: string[] = [];
afterEach(async () => { await Promise.all(roots.splice(0).map(p => rm(p, { recursive: true, force: true }))); });

async function fixture() {
  const root = await mkdtemp(join(tmpdir(), "numeric-narration-readiness-")); roots.push(root);
  const state = createNarrationStateFixture(), now = () => state.updatedAt;
  const workspace = createWorkspaceService({ workspaceRoot: root, now, idGenerator: randomUUID });
  const project = await workspace.createProject({ source: { kind: "topic", value: "Numeric intent" } });
  const text = "We counted 1989.", segmentId = "script-hook";
  const composed = composeNumericSpeechPlan({ segmentId, displayText: text, documentRevision: 0, scriptApproval: state.scriptApproval });
  if (composed.status !== "resolved") throw new Error(JSON.stringify(composed));
  const audio = Buffer.alloc(44 + 3200);
  audio.write("RIFF"); audio.writeUInt32LE(audio.length - 8, 4); audio.write("WAVEfmt ", 8);
  audio.writeUInt32LE(16, 16); audio.writeUInt16LE(1, 20); audio.writeUInt16LE(1, 22);
  audio.writeUInt32LE(16000, 24); audio.writeUInt32LE(32000, 28); audio.writeUInt16LE(2, 32); audio.writeUInt16LE(16, 34);
  audio.write("data", 36); audio.writeUInt32LE(3200, 40);
  const audioHash = `sha256:${createHash("sha256").update(audio).digest("hex")}`;
  const providerMetadata = { schemaVersion: 1 as const, id: "kokoro-local", model: "pinned", voice: "af_heart" };
  const speechPlan = { schemaVersion: 1 as const, plan: composed.plan, providerRequestText: composed.plan.spokenText, inputAudioHash: audioHash, providerMetadata: { ...providerMetadata } };
  const current: any = { ...state, projectId: project.projectId,
    segments: [createNarrationSegmentFixture({ segmentId, text, providerId: "kokoro-local", providerMetadata,
      audioArtifactRef: "artifacts/narration/audio/source.wav", durationSeconds: .1, timingQuality: "exact",
      media: { kind: "verified-audio", artifactRef: "artifacts/narration/audio/source.wav", durationSeconds: .1,
        container: "wav", codec: "pcm_s16le", sampleRate: 16000, channels: 1, byteSize: audio.length }, ...{ speechPlan } })],
    cues: [createSubtitleCueFixture({ segmentId, text, endSeconds: .1 })],
    exports: [createSubtitleExportFixture(), createSubtitleExportFixture({ format: "vtt" })] };
  const path = join(project.projectPath, "artifacts/narration/active.json");
  await mkdir(join(project.projectPath, "artifacts/narration/audio"), { recursive: true });
  await writeFile(join(project.projectPath, current.segments[0].audioArtifactRef), audio);
  await writeFile(path, JSON.stringify(current));
  const execute = vi.fn(async () => { throw new Error("Readiness must not call a model"); });
  const snapshot: any = { policy: NUMERIC_SPEECH_POLICY, documentRevision: 0, newSynthesisChoices: {}, authorities: {} };
  const service = () => createNarrationSubtitleService({ createId: randomUUID, now, workspace,
    scriptReader: { readApprovedScript: async () => ({ status: "read", script: {} as any, metadata: state.scriptApproval }) },
    approvalReader: { readScriptApproval: async () => ({ status: "missing" }) },
    providerSelection: { loadTtsProviderId: async () => "kokoro-local" }, providerFactory: { create: execute },
    numericSpeechReader: { readCurrent: async () => ({ status: "ready", snapshot: structuredClone(snapshot) }) },
  } as any);
  return { project, current, speechPlan, snapshot, service, execute, path, audio };
}

describe("source narration versus retrospective downstream invalidation", () => {
  it("reads schema-3 audio-bound provenance and rejects missing or tampered current plans", async () => {
    const f = await fixture(), current = { ...f.current, schemaVersion: 3 };
    expect(validateNarrationState(current).valid).toBe(true);
    const missing = structuredClone(current); delete missing.segments[0].speechPlan;
    expect(validateNarrationState(missing).valid).toBe(false);
    const changed = structuredClone(current); changed.segments[0].speechPlan.providerRequestText = "thirteen";
    expect(validateNarrationState(changed).valid).toBe(false);
    expect(validateNarrationState({ ...f.current, schemaVersion: 99 }).valid).toBe(false);
  });
  it("stales audio after a new-synthesis reading change, preserves history and requires explicit regeneration after restart", async () => {
    const f = await fixture(), before = await readFile(f.path);
    expect(await f.service().readReadiness(f.project)).toMatchObject({ status: "ready" });
    const expression = parseNumericSpeech(f.current.segments[0].text, { policy: NUMERIC_SPEECH_POLICY, sourceId: "script-hook" }).expressions[0];
    if (expression.status !== "parsed") throw new Error("Expected parsed year alternatives");
    const year = expression.readings.find(r => r.interpretation?.numberMode === "year")!;
    f.snapshot.documentRevision = 1;
    f.snapshot.newSynthesisChoices = { "script-hook": [{ choiceId: "choice-1", revision: 1, expressionId: expression.expressionId,
      readingId: year.readingId, interpretation: year.interpretation }] };
    const readiness = await f.service().readReadiness(f.project);
    expect(readiness).toMatchObject({ status: "stale", issues: [expect.objectContaining({ code: "numeric-choice-stale",
      segmentId: "script-hook", message: expect.stringMatching(/regenerat/i) })] });
    expect(await f.service().readRenderPreflight(f.project)).toMatchObject({ status: "blocked" });
    expect(await readFile(f.path)).toEqual(before);
    expect(await readFile(join(f.project.projectPath, f.current.segments[0].audioArtifactRef))).toEqual(f.audio);
    expect(f.execute).not.toHaveBeenCalled();
  });

  it("keeps source audio current for retrospective choices or unrelated document revisions", async () => {
    const f = await fixture();
    f.snapshot.documentRevision = 7;
    f.snapshot.authorities = { other: [{ kind: "existing-audio-choice", revision: 7 }] };
    expect(await f.service().readReadiness(f.project)).toMatchObject({ status: "ready" });
    expect(f.execute).not.toHaveBeenCalled();
  });

  it.each(["request", "audio", "provider", "plan"])("rejects tampered audio-bound %s even when old exports remain ready", async mutation => {
    const f = await fixture();
    if (mutation === "request") f.current.segments[0].speechPlan.providerRequestText = "say thirteen";
    if (mutation === "audio") await writeFile(join(f.project.projectPath, f.current.segments[0].audioArtifactRef), "replaced");
    if (mutation === "provider") f.current.segments[0].speechPlan.providerMetadata.voice = "different";
    if (mutation === "plan") f.current.segments[0].speechPlan.plan.spokenText = "say thirteen";
    await writeFile(f.path, JSON.stringify(f.current));
    expect(await f.service().readReadiness(f.project)).toMatchObject({ status: "stale",
      issues: expect.arrayContaining([expect.objectContaining({ code: "numeric-choice-stale" })]) });
    expect(f.execute).not.toHaveBeenCalled();
  });

  it.each([false, true])("routes old source captions to timing generation with retrospective choices=%s", async hasRetrospectiveChoice => {
    const f = await fixture();
    const segment = f.current.segments[0];
    const timing = { schemaVersion: 1 as const, projectId: f.project.projectId,
      createdAt: f.current.createdAt, updatedAt: f.current.updatedAt,
      provenance: { engine: "cached", model: "pinned", modelRevision: "1", language: "en" },
      segments: [{ segmentId: segment.segmentId, audioArtifactRef: segment.audioArtifactRef,
        inputAudioHash: f.speechPlan.inputAudioHash, durationSeconds: .1,
        phrases: [{ phraseId: "p", text: segment.text, startSeconds: 0, endSeconds: .1,
          confidence: 1, provenance: "transcribed" as const }] }] };
    if (hasRetrospectiveChoice) f.snapshot.authorities = { "script-hook": [{ kind: "existing-audio-choice", revision: 1 }] };
    const reader = createProductionSpeechTimingReader({ narrationReader: { readCurrent: async () => f.current },
      audioHasher: { hash: async () => f.speechPlan.inputAudioHash }, timingStore: { readCurrent: async () => timing },
      numericSpeechReader: { readCurrent: async () => ({ status: "ready", snapshot: f.snapshot }) } } as any);
    expect(await f.service().readReadiness(f.project)).toMatchObject({ status: "ready" });
    const readiness = await reader.readiness(f.project);
    expect(readiness).toMatchObject({ status: "stale", issues: [expect.objectContaining({
      code: "missing-timing", message: expect.stringContaining("Generate subtitle timing") })] });
    const stage = composeNarrationStage({ projectId: f.project.projectId,
      segments: [{ segmentId: segment.segmentId, audioValidity: "verified", durationSeconds: .1 } as any],
      timing: { status: "missing", cueCount: 0 }, artifacts: [], warnings: [], issues: readiness.issues });
    expect(stage).toMatchObject({ recommendedNextAction: "generate-timing", readiness: { status: "blocked" } });
    // Regeneration can change WAV bytes, so cached alignment is not always reusable.
    timing.segments[0].inputAudioHash = "sha256:" + "f".repeat(64);
    expect(await reader.readiness(f.project)).toMatchObject({ status: "stale", issues: [expect.objectContaining({ code: "missing-timing" })] });
    expect(f.execute).not.toHaveBeenCalled();
  });
});
