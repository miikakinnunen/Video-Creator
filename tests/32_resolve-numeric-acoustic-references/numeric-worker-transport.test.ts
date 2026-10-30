/** Cold-provider transport integration: real pinned asset identity checks,
 * synthetic source PCM and injected worker output; no acoustic inference. */
import { afterEach, describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { createPacingFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-fixtures.js";
import { createSceneSpeechEdgeProvider, defaultSceneSpeechEdgeModelDirectory } from "../../src/timeline/scene-speech-edge-provider.js";
import { createSpeechEdgeContexts } from "../../src/timeline/speech-edge-contexts.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { sceneSpeechEdgeBindingHash, sceneSpeechEdgeRuntime } from "../../src/timeline/scene-acoustic-boundaries.js";
import type { NarrationProcessExecutionInput } from "../../src/narration/narration-process.js";

const roots: string[] = [];
afterEach(async () => { await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true }))); });
const modelDirectory = defaultSceneSpeechEdgeModelDirectory();
// A portable test cannot manufacture the pinned model's SHA-256. Existing
// provider tests cover absent/corrupt assets; this case needs an installed cache.
describe.skipIf(!existsSync(join(modelDirectory, "model_quantized.onnx")))("numeric worker transport with pinned assets", () => {
  async function fixture(sceneCount = 13, wordsPerScene = 80) {
    const root = await mkdtemp(join(tmpdir(), "numeric-worker-transport-")); roots.push(root);
    const inputs: any = structuredClone(createPacingFixture().inputs);
    let cursor = 0;
    const phrases = Array.from({ length: sceneCount }, (_, scene) => {
      const startSeconds = cursor;
      const words = Array.from({ length: wordsPerScene }, (_, word) => {
        const startSeconds = cursor; cursor = Number((cursor + .1).toFixed(3));
        // Distinct synthetic letter words avoid pathological repeated-word
        // correspondence while retaining the same full-authority transport size.
        const label = `alpha${String.fromCharCode(97 + scene)}${String.fromCharCode(97 + Math.floor(word / 26))}${String.fromCharCode(97 + word % 26)}`;
        const token = scene === 0 && word === wordsPerScene - 1 ? "12" : label;
        return { wordId: `word-${scene}-${word}`, text: word === wordsPerScene - 1 ? `${token}.` : token,
          startSeconds, endSeconds: cursor, confidence: .99, provenance: "transcribed" as const };
      });
      const endSeconds = cursor; cursor = Number((cursor + .1).toFixed(3));
      return { phraseId: `phrase-${scene}`, text: words.map(w => w.text).join(" "), startSeconds, endSeconds,
        confidence: .99, provenance: "transcribed" as const, words };
    });
    const display = phrases.map(p => p.text.replace(/\b12\b/g, "twelve"));
    const text = display.join(" ");
    inputs.editorial.scriptSections = [{ ...inputs.editorial.scriptSections[0], text }];
    inputs.editorial.storyboardScenes = phrases.map((phrase, index) => ({ ...inputs.editorial.storyboardScenes[0],
      sceneId: `scene-${index}`, order: index + 1, narration: display[index],
      startSeconds: phrase.startSeconds, endSeconds: phrase.endSeconds }));
    const source = inputs.narration.segments[0];
    const sampleRate = 8000, frameCount = Math.round(cursor * sampleRate);
    const wav = Buffer.alloc(44 + frameCount * 2);
    wav.write("RIFF", 0); wav.writeUInt32LE(wav.length - 8, 4); wav.write("WAVEfmt ", 8);
    wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
    wav.writeUInt32LE(sampleRate, 24); wav.writeUInt32LE(sampleRate * 2, 28);
    wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write("data", 36); wav.writeUInt32LE(frameCount * 2, 40);
    const inputAudioHash = `sha256:${createHash("sha256").update(wav).digest("hex")}`;
    inputs.narration.segments = [{ ...source, text, durationSeconds: cursor, sampleRate, channels: 1, inputAudioHash }];
    inputs.speechTiming.segments = [{ segmentId: source.segmentId, durationSeconds: cursor, inputAudioHash, phrases }];
    inputs.captions.cues = phrases.map((p, index) => ({ cueId: `cue-${index}`, segmentId: source.segmentId,
      startSeconds: p.startSeconds, endSeconds: p.endSeconds }));
    const file = join(root, source.audioArtifactRef); await mkdir(dirname(file), { recursive: true }); await writeFile(file, wav);
    const matched = matchSceneSpeechBoundaries(inputs);
    if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
    const request = { inputs, boundaries: matched.boundaries, bindingHash: sceneSpeechEdgeBindingHash(inputs, matched.boundaries) };
    const contexts = createSpeechEdgeContexts(inputs, matched.boundaries);
    const words = new Map(phrases.flatMap(p => p.words.map(w => [w.wordId, w] as const)));
    let workerCalls = 0;
    function provider(mutate: (data: any) => void = () => {}) {
      return createSceneSpeechEdgeProvider({ projectPath: root, modelDirectory, temporaryRoot: root,
        executor: { async execute(input: NarrationProcessExecutionInput) {
          workerCalls++;
          const wire = JSON.parse(input.stdin);
          expect(Buffer.byteLength(input.stdin)).toBeLessThan(4 * 1024 * 1024);
          expect(wire.payload.contexts).toHaveLength(contexts.length);
          for (const [i, context] of wire.payload.contexts.entries()) {
            expect(context).not.toHaveProperty("referenceAuthority");
            expect(context.crops).toEqual(contexts[i].crops);
            expect(context.outgoingWordId).toBe(contexts[i].outgoingWordId);
            expect(context.incomingWordId).toBe(contexts[i].incomingWordId);
          }
          const endpoint = (id: string, crop: any) => {
            const word = words.get(id)!;
            const group = crop.groups.find((g: any) => g.wordIds.includes(id));
            return { wordId: id, referenceText: group.referenceText, startSeconds: word.startSeconds, endSeconds: word.endSeconds,
              characterProbabilities: Array(group.referenceText.replaceAll(" ", "").length).fill(.99) };
          };
          const data = { status: "verified", runtime: sceneSpeechEdgeRuntime, boundaries: wire.payload.contexts.map((c: any) => ({
            outgoingSceneId: c.outgoingSceneId, incomingSceneId: c.incomingSceneId, crops: c.crops.map((crop: any) => ({
              paddingSeconds: crop.paddingSeconds, outgoing: endpoint(c.outgoingWordId, crop), incoming: endpoint(c.incomingWordId, crop) })) })) };
          mutate(data);
          await writeFile(join(wire.outputDirectory, "evidence.json"), JSON.stringify(data));
          return { status: "exited" as const, exitCode: 0, stderr: "", stdout: JSON.stringify({ schemaVersion: 1,
            requestId: wire.requestId, status: "completed", outputFile: "evidence.json", data }) };
        } } });
    }
    return { root, request, contexts, provider, workerCalls: () => workerCalls };
  }

  it("sends bounded complete crops for a large numeric source without accepting incomplete worker evidence", async () => {
    const f = await fixture();
    expect(Buffer.byteLength(JSON.stringify(f.contexts))).toBeGreaterThan(4 * 1024 * 1024);
    const result = await f.provider(data => { data.boundaries = []; }).verify(f.request);
    expect(result).toMatchObject({ status: "blocked", issues: [{ code: "unsafe-scene-boundary",
      message: expect.stringContaining("incomplete scene evidence") }] });
    expect(f.workerCalls()).toBe(1);
  }, 60000);

  it("retains complete numeric authority in validated evidence after projecting the worker request", async () => {
    const f = await fixture(2, 5);
    const result = await f.provider().verify(f.request);
    expect(result.status, JSON.stringify(result)).toBe("verified");
    expect(f.workerCalls()).toBe(1);
    if (result.status !== "verified") throw new Error("Expected bound evidence");
    expect(result.evidence.schemaVersion).toBe(2);
    if (result.evidence.schemaVersion !== 2) throw new Error("Expected full numeric authority");
    expect(result.evidence.referenceAuthority).toEqual(f.contexts[0].referenceAuthority);
    expect(result.evidence.referenceAuthority.groups).toHaveLength(10);
    expect(result.evidence.boundaries[0].crops[0].outgoing.referenceText).toBe("TWELVE");
  });

  it.each(["reference", "source-authority"])("rejects changed %s after bounded worker execution", async kind => {
    const f = await fixture(2, 5);
    const result = await f.provider(data => {
      if (kind === "reference") {
        data.boundaries[0].crops[0].outgoing.referenceText = "THIRTEEN";
        data.boundaries[0].crops[0].outgoing.characterProbabilities = Array(8).fill(.99);
      }
      else (f.request.inputs.speechTiming.segments[0].phrases![0].words![0] as any).confidence = .8;
    }).verify(f.request);
    expect(result).toMatchObject({ status: "blocked", issues: [{ code: "unsafe-scene-boundary" }] });
    expect(f.workerCalls()).toBe(1);
  });
});
