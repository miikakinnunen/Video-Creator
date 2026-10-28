import { vi } from "vitest";
import { hashSceneSpeechEdgeEvidence, sceneSpeechEdgeRuntime, type PacingPcmReader } from "../../../src/index.js";
import { createPacingFixture } from "./pacing-fixtures.js";
import { createSpeechEdgeContexts } from "../../../src/timeline/speech-edge-contexts.js";

export const acousticFixtureModel = {
  modelId: "Xenova/wav2vec2-large-xlsr-53-english",
  revision: "1069a135be5e7a72b173421acc29111b0763adf8",
  modelSha256: "86b7d6b8603fd4dec80d92edae4bc71ebab57ef4dd671883ffe20c13eb95444c",
  vocabSha256: "f7a204596a4f25139bf3e0e3f6d5d205f16cd58fb6aa29e29bb70240a60401e4",
  configSha256: "8ac7a635ac47c45a30fb8145f463f4f40db2706c544e385c54dd98e831b422ff",
  preprocessorSha256: "2c594304e9d9832162bedd5345051df29e8daf458a845cbed58c6ede23ceeae3",
};

export function createAcousticPacingFixture(touching = false) {
  const f = createPacingFixture();
  const inputs = structuredClone(f.inputs);
  (inputs.narration.segments[0] as any).sampleRate = f.sampleRate;
  (inputs.narration.segments[0] as any).channels = f.channels;
  (inputs.speechTiming.segments[0] as any).phrases = structuredClone(f.phrases);
  if (touching) (inputs.speechTiming.segments[0].phrases![1].words![0] as any).startSeconds = 2;
  const samples = new Float32Array(f.frameCount).fill(.2);
  samples.fill(0, 2120, 2520);
  const pcmReader: PacingPcmReader = { async readFrames(r) {
    return { status: "read", samples: samples.slice(r.startFrame, r.endFrame) };
  } };
  let mutate = (_evidence: any) => {};
  const speechEdgeProvider = { verify: vi.fn(async (request: any) => {
    const contexts = createSpeechEdgeContexts(request.inputs, request.boundaries);
    const evidence: any = {
      schemaVersion: 2, algorithmVersion: 3, referenceAuthority: contexts[0]?.referenceAuthority,
      bindingHash: request.bindingHash, model: acousticFixtureModel, runtime: sceneSpeechEdgeRuntime,
      boundaries: request.boundaries.map((b: any, i: number) => ({
        outgoingSceneId: b.outgoingSceneId, incomingSceneId: b.incomingSceneId,
        crops: [.1, .18].map((paddingSeconds, j) => ({ paddingSeconds,
          contextHash: contexts[i].crops[j].contextHash,
          outgoing: { wordId: b.outgoingWordId, referenceText: "FRINGES", startSeconds: 1.72, endSeconds: 2.06, characterProbabilities: Array(7).fill(.99) },
          incoming: { wordId: b.incomingWordId, referenceText: "PARTICLES", startSeconds: 2.54, endSeconds: 3.1, characterProbabilities: Array(9).fill(.99) },
        })),
      })),
    };
    mutate(evidence);
    return { status: "verified" as const, evidence: { ...evidence, evidenceHash: hashSceneSpeechEdgeEvidence(evidence) } };
  }) };
  return { ...f, inputs, samples, pcmReader, speechEdgeProvider, changeEvidence(fn: typeof mutate) { mutate = fn; } };
}

