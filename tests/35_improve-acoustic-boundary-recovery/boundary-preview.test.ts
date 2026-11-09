import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdtemp, mkdir, readFile, writeFile, rm, symlink, truncate, readdir, readlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { createBoundaryPreviewReader, boundaryReviewId, boundaryPreviewLimits } from "../../src/timeline/boundary-preview-reader.js";
import { pcmWaveHeader } from "../../src/filesystem/pcm-wave.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { createSpeechEdgeContexts } from "../../src/timeline/speech-edge-contexts.js";
import { hashSceneSpeechEdgeEvidence, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime } from "../../src/timeline/scene-acoustic-boundaries.js";
import { reconcileScriptSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { prepareOriginalSpeechEvidence } from "../../src/timeline/original-speech-evidence.js";
import { measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";
import { createPacingFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-fixtures.js";
import type { SceneSpeechEdgeProvider } from "../../src/timeline/scene-acoustic-boundaries.js";

const roots: string[] = [];
afterEach(async () => { for (const path of roots.splice(0)) await rm(path, { recursive: true, force: true }); });
const hash = (bytes: Buffer) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
async function fixture(two = false, channels = 1, gapSeconds = .62) {
  const root = await mkdtemp(join(tmpdir(), "boundary-preview-")); roots.push(root);
  const f = createPacingFixture({ sampleRate: 16000, channels, gapSeconds });
  const inputs = structuredClone(f.inputs), rate = f.sampleRate;
  const pcm = Buffer.from(f.pcm);
  // Native quiet is .4 s, with audible material on both sides. The model is
  // deliberately uncertain lexically, with no invented endpoint/anchor proof.
  for (let frame = 2 * rate; frame < Math.round(f.nextSpeechSeconds * rate); frame++)
    for (let c = 0; c < channels; c++) pcm.writeInt16LE(frame >= 2.1 * rate && frame < 2.5 * rate ? 0 : 7000, (frame * channels + c) * 2);
  const source = { projectId: "p", projectPath: root, inputs };
  const segments: any[] = [];
  const phrases = structuredClone(f.phrases);
  if (two) {
    const split = Math.round(2.3 * rate);
    for (const [index, data] of [pcm.subarray(0, split * channels * 2), pcm.subarray(split * channels * 2)].entries()) {
      const old = inputs.narration.segments[0];
      const segmentId = index ? "script-hook" : old.segmentId;
      const scriptSectionId = index ? "hook" as const : old.scriptSectionId;
      const segmentPhrases = [phrases[index]].map(p => ({ ...p, startSeconds: p.startSeconds - (index ? 2.3 : 0),
        endSeconds: p.endSeconds - (index ? 2.3 : 0), words: p.words!.map(w => ({ ...w,
          startSeconds: w.startSeconds - (index ? 2.3 : 0), endSeconds: w.endSeconds - (index ? 2.3 : 0) })) }));
      const bytes = Buffer.concat([pcmWaveHeader(data.length, rate, channels), data]);
      const audioArtifactRef = `${segmentId}.wav`;
      await writeFile(join(root, audioArtifactRef), bytes);
      segments.push({ ...old, segmentId, scriptSectionId, text: phrases[index].text, audioArtifactRef,
        sampleRate: rate, channels, inputAudioHash: hash(bytes), durationSeconds: index ? f.inputs.narration.segments[0].durationSeconds - 2.3 : 2.3, phrases: segmentPhrases });
    }
    (inputs.editorial as any).scriptSections = segments.map(s => ({ kind: s.scriptSectionId, text: s.text, claimIds: [] }));
    (inputs.editorial.storyboardScenes[1] as any).scriptSectionIds = ["hook"];
  } else {
    const bytes = Buffer.concat([pcmWaveHeader(pcm.length, rate, channels), pcm]);
    await writeFile(join(root, "audio.wav"), bytes);
    segments.push({ ...inputs.narration.segments[0], sampleRate: rate, channels, audioArtifactRef: "audio.wav",
      inputAudioHash: hash(bytes), phrases });
  }
  (inputs.narration as any).segments = segments.map(({ phrases, ...s }) => s);
  const raw = { ...measuredTiming("fixture"), segments };
  const resolved = reconcileScriptSpeechTiming({ timing: raw, approvedSegments: segments.map(s => ({ segmentId: s.segmentId, text: s.text })) });
  if (resolved.status !== "resolved") throw new Error(JSON.stringify(resolved));
  const original = prepareOriginalSpeechEvidence({ projectId: "p", timing: resolved.timing, segments });
  if (original.status !== "ready") throw new Error(original.message);
  Object.assign(inputs.speechTiming, { segments, reconciliation: resolved.timing.reconciliation, originalEvidence: original.evidence,
    effectiveCaptionSegments: resolved.effectiveSegments });
  const matched = matchSceneSpeechBoundaries(inputs);
  if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
  const boundaryId = boundaryReviewId(matched.boundaries[0]);
  let mutate = (_base: any) => {};
  const provider: SceneSpeechEdgeProvider = { verify: vi.fn(async (request: Parameters<SceneSpeechEdgeProvider["verify"]>[0]) => {
    const contexts = createSpeechEdgeContexts(request.inputs, request.boundaries);
    const word = (side: "outgoing" | "incoming", b: typeof matched.boundaries[number]) => {
      const segmentId = side === "outgoing" ? b.outgoingSegmentId : b.incomingSegmentId;
      const wordId = side === "outgoing" ? b.outgoingWordId! : b.incomingWordId!;
      const g = contexts[0].referenceAuthority.groups.find(g => g.segmentId === segmentId && g.sourceWordIds.includes(wordId))!;
      const startSeconds = side === "outgoing" ? 1.72 : two ? .3 : 2.6;
      const endSeconds = side === "outgoing" ? 2.06 : two ? .8 : 3.1;
      const characterProbabilities = Array(g.referenceText.replaceAll(" ", "").length).fill(.99);
      if (side === "incoming") characterProbabilities[2] = .1;
      return { wordId, referenceText: g.referenceText, startSeconds, endSeconds,
        originalSupport: { startSeconds, endSeconds }, intersectedSupport: { startSeconds, endSeconds }, characterProbabilities };
    };
    const base: any = { schemaVersion: 2, algorithmVersion: 3, bindingHash: request.bindingHash,
      model: sceneSpeechEdgeModel, runtime: sceneSpeechEdgeRuntime, referenceAuthority: contexts[0].referenceAuthority,
      boundaries: request.boundaries.map((b, i) => ({ outgoingSceneId: b.outgoingSceneId, incomingSceneId: b.incomingSceneId,
        crops: contexts[i].crops.map(c => ({ paddingSeconds: c.paddingSeconds, contextHash: c.contextHash,
          outgoing: word("outgoing", b), incoming: word("incoming", b) })) })) };
    mutate(base);
    return { status: "verified" as const, evidence: { ...base, evidenceHash: hashSceneSpeechEdgeEvidence(base) } };
  }) };
  const readCurrent = vi.fn(async () => ({ status: "ready" as const, source: structuredClone(source) }));
  const reader = createBoundaryPreviewReader({ readCurrent, speechEdgeProvider: provider });
  return { root, source, reader, provider, readCurrent, boundaryId, pcm, rate, channels,
    mutate(fn: typeof mutate) { mutate = fn; } };
}
async function ready(f: Awaited<ReturnType<typeof fixture>>) {
  const state = await f.reader.readBoundaryCandidates({ projectId: "p", boundaryId: f.boundaryId });
  expect(state.status).toBe("ready");
  if (state.status !== "ready") throw new Error(JSON.stringify(state));
  return state;
}

describe("source-bound original/proposed boundary previews", () => {
  it.each([[false, 1], [true, 1], [true, 2]] as const)("offers explicit listening with missing model proof, two-source=%s channels=%s", async (two, channels) => {
    const f = await fixture(two, channels), state = await ready(f);
    expect(state.candidates).toHaveLength(1);
    expect(state.diagnostics).toEqual(expect.arrayContaining([expect.objectContaining({ code: "lexical-uncertainty" })]));
    expect(state.judgment).toEqual({ speechEdgeAuthority: "operator-listening", modelUncertainty: ["lexical-confidence", "model-endpoints", "model-anchors"] });
    expect(state.crops.every(c => !c.incoming.endpointSupport && !c.anchors.length)).toBe(true);
    const pair = state.previews[0], candidate = state.candidates[0];
    expect(candidate.quietRanges).toHaveLength(two ? 2 : 1);
    const result = await f.reader.readBoundaryAudio({ projectId: "p", boundaryId: f.boundaryId,
      expectedBindingHash: state.binding.bindingHash, previewId: pair.original.previewId });
    const proposed = await f.reader.readBoundaryAudio({ projectId: "p", boundaryId: f.boundaryId,
      expectedBindingHash: state.binding.bindingHash, previewId: pair.proposed.previewId });
    expect(result.status).toBe("preview"); expect(proposed.status).toBe("preview");
    if (result.status !== "preview" || proposed.status !== "preview") throw new Error(JSON.stringify([result, proposed]));
    const before = Buffer.from(result.bytes).subarray(44), after = Buffer.from(proposed.bytes).subarray(44);
    const first = pair.original.ranges[0];
    const insertion = Math.round((candidate.insertion.segmentId === first.segmentId
      ? candidate.insertion.frame - first.startFrame : first.endFrame - first.startFrame + candidate.insertion.frame) * channels * 2);
    const addedBytes = pair.proposed.insertedFrames * channels * 2;
    expect(after.subarray(0, insertion)).toEqual(before.subarray(0, insertion));
    expect(after.subarray(insertion, insertion + addedBytes)).toEqual(Buffer.alloc(addedBytes));
    expect(after.subarray(insertion + addedBytes)).toEqual(before.subarray(insertion));
    expect(pair.proposed.insertedFrames).toBe(Math.ceil(.6 * f.rate));
    expect(pair.proposed.durationSeconds - pair.original.durationSeconds).toBeCloseTo(.6);
    for (const s of f.source.inputs.narration.segments) expect(hash(await readFile(join(f.root, s.audioArtifactRef)))).toBe(s.inputAudioHash);
  });
  it("keeps complete incoming support at a sample-clock source end despite floating representation", async () => {
    const f = await fixture(true), inputs = f.source.inputs, segment = inputs.narration.segments[1];
    (segment as any).text = "Particles.";
    (inputs.editorial.scriptSections[1] as any).text = segment.text;
    (inputs.editorial.storyboardScenes[1] as any).narration = segment.text;
    const phrase = inputs.speechTiming.segments[1].phrases![0] as any;
    phrase.text = segment.text; phrase.words = [{ ...phrase.words[0], text: segment.text, endSeconds: phrase.endSeconds }];
    await refreshSource(f);
    expect((await ready(f)).candidates).toHaveLength(1);
  });
  it.each(["outgoing", "incoming"] as const)("keeps a two-source quiet point wholly in the %s source with the other original endpoint intact", async side => {
    const f = await fixture(true);
    for (const [i, s] of f.source.inputs.narration.segments.entries()) {
      const bytes = await readFile(join(f.root, s.audioArtifactRef));
      const frames = (bytes.length - 44) / 2;
      for (let frame = 0; frame < frames; frame++) {
        const global = frame / f.rate + (i ? 2.3 : 0);
        if (global >= 2.1 && global < 2.5) bytes.writeInt16LE(side === "outgoing"
          ? (i === 0 && global < 2.29 ? 0 : 7000) : (i === 1 && global >= 2.31 ? 0 : 7000), 44 + frame * 2);
      }
      await writeFile(join(f.root, s.audioArtifactRef), bytes); (s as any).inputAudioHash = hash(bytes);
      (f.source.inputs.speechTiming.segments[i] as any).inputAudioHash = hash(bytes);
    }
    await refreshSource(f);
    if (side === "outgoing") f.mutate(e => { for (const c of e.boundaries[0].crops) {
      c.incoming.startSeconds = .02; c.incoming.originalSupport.startSeconds = .02; c.incoming.intersectedSupport.startSeconds = .02;
    } });
    const state = await ready(f); expect(state.candidates).toHaveLength(1);
    const candidate = state.candidates[0]; expect(candidate.quietRanges).toHaveLength(1);
    expect(candidate.quietRanges[0].segmentId).toBe(f.source.inputs.narration.segments[side === "outgoing" ? 0 : 1].segmentId);
    if (side === "outgoing") expect(candidate.incomingStartSeconds).toBeCloseTo(.32);
    else expect(candidate.outgoingEndSeconds).toBe(2);
  });
  it.each(["crop", "speech", "ambiguous", "invalid-model-order", "no-audit", "stale-evidence"])("does not offer a confirmable cut for %s", async kind => {
    const f = await fixture();
    if (kind === "crop") f.mutate(e => { e.boundaries[0].crops[1].incoming.startSeconds += .05;
      e.boundaries[0].crops[1].incoming.originalSupport.startSeconds += .05; e.boundaries[0].crops[1].incoming.intersectedSupport.startSeconds += .05; });
    if (kind === "speech") f.mutate(e => { for (const c of e.boundaries[0].crops) { c.outgoing.endSeconds = 2.2; c.outgoing.originalSupport.endSeconds = 2.2; c.outgoing.intersectedSupport.endSeconds = 2.2; } });
    if (kind === "ambiguous") {
      const s = f.source.inputs.narration.segments[0], bytes = await readFile(join(f.root, s.audioArtifactRef));
      for (let frame = Math.round(2.1 * f.rate); frame < Math.round(2.62 * f.rate); frame++)
        bytes.writeInt16LE(frame < Math.round(2.51 * f.rate) || frame >= Math.round(2.52 * f.rate) && frame < Math.round(2.57 * f.rate) ? 0 : 7000, 44 + frame * 2);
      await writeFile(join(f.root, s.audioArtifactRef), bytes);
      (s as any).inputAudioHash = hash(bytes); (f.source.inputs.speechTiming.segments[0] as any).inputAudioHash = hash(bytes);
      // Keep valid source provenance; the helper below rebuilds reconciliation.
      await refreshSource(f);
    }
    if (kind === "invalid-model-order") { f.mutate(e => { for (const c of e.boundaries[0].crops) { c.outgoing.endSeconds = .9; c.outgoing.originalSupport.endSeconds = .9; c.outgoing.intersectedSupport.endSeconds = .9; } }); }
    if (kind === "no-audit") f.mutate(e => { delete e.boundaries[0].crops[0].incoming.originalSupport; delete e.boundaries[0].crops[0].incoming.intersectedSupport; });
    if (kind === "stale-evidence") f.mutate(e => { e.boundaries[0].crops[0].contextHash = "changed"; });
    const state = await f.reader.readBoundaryCandidates({ projectId: "p", boundaryId: f.boundaryId });
    if (state.status === "ready") { expect(state.candidates).toEqual([]); expect(state.previews).toEqual([]); }
    else expect(state.status).toBe("blocked");
  });
  it.each(["path", "range", "force"])("rejects client %s fields before reading sources", async field => {
    const f = await fixture();
    expect(await f.reader.readBoundaryCandidates({ projectId: "p", boundaryId: f.boundaryId, [field]: "invalid" } as any)).toMatchObject({ status: "blocked", reason: "invalid-request" });
    expect(f.readCurrent).not.toHaveBeenCalled(); expect(f.provider.verify).not.toHaveBeenCalled();
  });
  it.each(["binding", "preview", "boundary", "source-change", "symlink", "hash", "format", "cancelled"])("rejects obsolete or unsafe audio: %s", async kind => {
    const f = await fixture(), state = await ready(f), pair = state.previews[0];
    const input = { projectId: "p", boundaryId: f.boundaryId, expectedBindingHash: state.binding.bindingHash, previewId: pair.original.previewId };
    const s = f.source.inputs.narration.segments[0], path = join(f.root, s.audioArtifactRef);
    if (kind === "binding") input.expectedBindingHash = `sha256:${"0".repeat(64)}`;
    if (kind === "preview") input.previewId = "unknown";
    if (kind === "boundary") input.boundaryId = "unknown";
    if (kind === "source-change") (f.source.inputs.editorial.storyboardScenes[0] as any).notes = "changed";
    if (kind === "symlink") { await rm(path); await symlink("/etc/passwd", path); }
    if (kind === "hash") { const bytes = await readFile(path); bytes[bytes.length - 1] ^= 1; await writeFile(path, bytes); }
    if (kind === "format") { const bytes = await readFile(path); bytes.writeUInt16LE(3, 20); await writeFile(path, bytes); }
    const controller = new AbortController(); if (kind === "cancelled") controller.abort();
    expect(await f.reader.readBoundaryAudio({ ...input, signal: controller.signal })).toMatchObject({ status: "blocked" });
  });
  it("does not recover or rewrite pending narration transactions during preview reads", async () => {
    const f = await fixture(), id = "11111111-1111-1111-1111-111111111111";
    const path = join(f.root, "artifacts/narration/transactions", id);
    await mkdir(path, { recursive: true });
    const manifest = Buffer.from(JSON.stringify({ projectId: "p" }));
    await writeFile(join(f.root, "project.json"), manifest);
    const journal = JSON.stringify({ schemaVersion: 1, transactionId: id, projectId: "p", status: "pending", documents: [
      { path: "project.json", original: manifest.toString("base64"), originalHash: hash(manifest), allowed: [] },
      { path: "artifacts/narration/active.json", original: null, originalHash: "absent", allowed: [] }
    ], partials: [] });
    await writeFile(join(path, "journal.json"), journal);
    expect(await f.reader.readBoundaryCandidates({ projectId: "p", boundaryId: f.boundaryId })).toMatchObject({ status: "blocked" });
    expect(await readFile(join(path, "journal.json"), "utf8")).toBe(journal);
    expect(f.provider.verify).not.toHaveBeenCalled();
  });
  it("keeps rejected speech-interior quiet separate from the offered native candidate", async () => {
    const f = await fixture(), s = f.source.inputs.narration.segments[0], path = join(f.root, s.audioArtifactRef);
    const bytes = await readFile(path);
    bytes.fill(0, 44 + Math.round(1.8 * f.rate) * 2, 44 + Math.round(1.85 * f.rate) * 2);
    await writeFile(path, bytes); (s as any).inputAudioHash = hash(bytes);
    (f.source.inputs.speechTiming.segments[0] as any).inputAudioHash = hash(bytes); await refreshSource(f);
    const state = await ready(f); expect(state.candidates).toHaveLength(1);
    expect(state.diagnostics).toContainEqual(expect.objectContaining({ code: "detected-speech",
      affected: [expect.objectContaining({ side: "outgoing" })], sourceRange: { segmentId: s.segmentId,
        startFrame: Math.round(1.8 * f.rate), endFrame: Math.round(1.85 * f.rate) } }));
  });
  it.each(["no-quiet", "truncated", "stereo-noise"])("does not infer a complete all-channel quiet point for %s", async kind => {
    const f = await fixture(false, kind === "stereo-noise" ? 2 : 1), s = f.source.inputs.narration.segments[0];
    const bytes = await readFile(join(f.root, s.audioArtifactRef));
    const from = kind === "truncated" ? Math.floor(12 / 7 * f.rate) : Math.round(2.1 * f.rate);
    const end = Math.round(2.5 * f.rate);
    for (let frame = from; frame < end; frame++) {
      if (kind === "truncated") bytes.writeInt16LE(0, 44 + frame * f.channels * 2);
      else bytes.writeInt16LE(1000, 44 + frame * f.channels * 2 + (kind === "stereo-noise" ? 2 : 0));
    }
    await writeFile(join(f.root, s.audioArtifactRef), bytes); (s as any).inputAudioHash = hash(bytes);
    (f.source.inputs.speechTiming.segments[0] as any).inputAudioHash = hash(bytes); await refreshSource(f);
    const state = await ready(f); expect(state.candidates).toEqual([]); expect(state.previews).toEqual([]);
  });
  it.each(["source-size", "chunks", "original-duration", "proposed-duration"])("enforces the bounded %s resource policy", async kind => {
    const f = await fixture(false, 1, kind === "original-duration" ? 15 : .62);
    const s = f.source.inputs.narration.segments[0], path = join(f.root, s.audioArtifactRef);
    if (kind === "source-size") await truncate(path, boundaryPreviewLimits.maximumSourceBytes + 1);
    if (kind === "chunks") {
      const bytes = await readFile(path), junk = Buffer.alloc(8 * (boundaryPreviewLimits.maximumWaveChunks + 1));
      for (let i = 0; i < junk.length; i += 8) junk.write("JUNK", i);
      const expanded = Buffer.concat([bytes.subarray(0, 36), junk, bytes.subarray(36)]);
      expanded.writeUInt32LE(expanded.length - 8, 4); await writeFile(path, expanded);
    }
    const reader = kind === "proposed-duration" ? createBoundaryPreviewReader({ readCurrent: f.readCurrent, speechEdgeProvider: f.provider, policy: { scenePauseSeconds: 100 } }) : f.reader;
    expect(await reader.readBoundaryCandidates({ projectId: "p", boundaryId: f.boundaryId })).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "preview-unavailable" })] });
  });
  it.each(["editorial", "rename", "cancel"])("revalidates authority and closes native handles after an in-flight %s race", async kind => {
    const f = await fixture(), controller = new AbortController(), verify = vi.mocked(f.provider.verify).getMockImplementation()!;
    vi.mocked(f.provider.verify).mockImplementation(async request => {
      const result = await verify(request);
      if (kind === "editorial") (f.source.inputs.editorial.storyboardScenes[0] as any).notes = "new source";
      if (kind === "rename") {
        const path = join(f.root, f.source.inputs.narration.segments[0].audioArtifactRef);
        const bytes = await readFile(path); await rm(path); await writeFile(path, bytes);
      }
      if (kind === "cancel") controller.abort();
      return result;
    });
    expect(await f.reader.readBoundaryCandidates({ projectId: "p", boundaryId: f.boundaryId, signal: controller.signal }))
      .toMatchObject({ status: "blocked", reason: kind === "cancel" ? "cancelled" : "conflict" });
    if (process.platform === "linux") {
      const paths = await Promise.all((await readdir("/proc/self/fd")).map(fd => readlink(`/proc/self/fd/${fd}`).catch(() => "")));
      expect(paths.filter(p => p.startsWith(f.root))).toEqual([]);
    }
  });
  it("blocks missing runtime and source-authority errors instead of converting them to review eligibility", async () => {
    const f = await fixture();
    vi.mocked(f.provider.verify).mockResolvedValue({ status: "blocked", issues: [{ code: "pacing-tool-unavailable", message: "Install the pinned model." }] });
    expect(await f.reader.readBoundaryCandidates({ projectId: "p", boundaryId: f.boundaryId })).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "runtime-unavailable" })] });
  });
});
async function refreshSource(f: Awaited<ReturnType<typeof fixture>>) {
  const inputs = f.source.inputs;
  const raw = { ...measuredTiming("fixture"), segments: inputs.narration.segments.map(s => ({ ...s,
    phrases: inputs.speechTiming.segments.find(t => t.segmentId === s.segmentId)!.phrases! })) };
  const resolved = reconcileScriptSpeechTiming({ timing: raw, approvedSegments: inputs.narration.segments.map(s => ({ segmentId: s.segmentId, text: s.text })) });
  if (resolved.status !== "resolved") throw new Error(JSON.stringify(resolved));
  const original = prepareOriginalSpeechEvidence({ projectId: "p", timing: resolved.timing, segments: inputs.narration.segments });
  if (original.status !== "ready") throw new Error(original.message);
  Object.assign(inputs.speechTiming, { reconciliation: resolved.timing.reconciliation, originalEvidence: original.evidence, effectiveCaptionSegments: resolved.effectiveSegments });
}
