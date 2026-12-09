import { vi } from "vitest";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { createBoundaryPreviewReader, boundaryReviewId } from "../../../src/timeline/boundary-preview-reader.js";
import { pcmWaveHeader } from "../../../src/filesystem/pcm-wave.js";
import { matchSceneSpeechBoundaries } from "../../../src/timeline/scene-speech-boundaries.js";
import { createSpeechEdgeContexts } from "../../../src/timeline/speech-edge-contexts.js";
import { hashSceneSpeechEdgeEvidence, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime } from "../../../src/timeline/scene-acoustic-boundaries.js";
import { reconcileScriptSpeechTiming } from "../../../src/narration/script-word-reconciliation.js";
import { prepareOriginalSpeechEvidence } from "../../../src/timeline/original-speech-evidence.js";
import { measuredTiming } from "../../31_reconcile-anchored-caption-spans/fixtures.js";
import { createPacingFixture } from "../../29_add-natural-scene-pauses/fixtures/pacing-fixtures.js";
import type { SceneSpeechEdgeProvider } from "../../../src/timeline/scene-acoustic-boundaries.js";

const hash = (bytes: Buffer) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
export async function createNativeReviewFixture(two = false, channels = 1, gapSeconds = .62, hasQuiet = true, quietEndSeconds = 2.5) {
  const root = await mkdtemp(join(tmpdir(), "boundary-preview-"));
  const f = createPacingFixture({ sampleRate: 16000, channels, gapSeconds });
  const inputs = structuredClone(f.inputs), rate = f.sampleRate;
  const pcm = Buffer.from(f.pcm);
  // The quiet interval has audible material on both sides. The model is
  // deliberately uncertain lexically, with no invented endpoint/anchor proof.
  for (let frame = 2 * rate; frame < Math.round(f.nextSpeechSeconds * rate); frame++)
    for (let c = 0; c < channels; c++) pcm.writeInt16LE(hasQuiet && frame >= 2.1 * rate && frame < quietEndSeconds * rate ? 0 : 7000, (frame * channels + c) * 2);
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
