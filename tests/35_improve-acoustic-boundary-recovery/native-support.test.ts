import { describe, expect, it } from "vitest";
import { createAcousticPacingFixture } from "../29_add-natural-scene-pauses/fixtures/acoustic-pacing-fixture.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { hashSceneSpeechEdgeEvidence, isSceneSpeechEdgeEvidence, sceneSpeechEdgeBindingHash,
  validateSceneSpeechEdgeEvidence } from "../../src/timeline/scene-acoustic-boundaries.js";
import { createSceneSpeechEdgeProvider } from "../../src/timeline/scene-speech-edge-provider.js";

async function fixture() {
  const f = createAcousticPacingFixture(), matched = matchSceneSpeechBoundaries(f.inputs);
  if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
  const request = { inputs: f.inputs, boundaries: matched.boundaries, bindingHash: sceneSpeechEdgeBindingHash(f.inputs, matched.boundaries) };
  const result = await f.speechEdgeProvider.verify(request);
  const evidence: any = structuredClone(result.evidence);
  const seal = () => {
    const { evidenceHash: _hash, ...base } = evidence;
    evidence.evidenceHash = hashSceneSpeechEdgeEvidence(base);
    return evidence;
  };
  return { ...f, request, evidence, seal };
}

describe("audited native model support", () => {
  it.each([[-.013, .2], [-.025, .2], [-.0250001, .2], [.1, 4.633], [.1, 4.645], [.1, 4.6450001]])(
    "accepts bounded original support %s–%s and retains both clocks through cached provider reads", async (startSeconds, endSeconds) => {
      const f = await fixture(), before = structuredClone(f.inputs);
      const duration = f.inputs.narration.segments[0].durationSeconds;
      for (const crop of f.evidence.boundaries[0].crops) {
        crop.outgoing.originalSupport = { startSeconds, endSeconds };
        crop.outgoing.intersectedSupport = { startSeconds: Math.max(0, startSeconds), endSeconds: Math.min(duration, endSeconds) };
        Object.assign(crop.outgoing, crop.outgoing.intersectedSupport);
      }
      const evidence = f.seal();
      expect(isSceneSpeechEdgeEvidence(evidence)).toBe(true);
      expect(validateSceneSpeechEdgeEvidence(evidence, f.inputs, f.request.boundaries)).toBe(true);
      expect(await createSceneSpeechEdgeProvider({ projectPath: "/tmp", readCachedEvidence: async () => evidence }).verify(f.request))
        .toEqual({ status: "verified", evidence });
      expect(f.inputs).toEqual(before);
    });

  it.each([
    ["large start overrun", { startSeconds: -.0250002, endSeconds: 2.06 }, { startSeconds: 0, endSeconds: 2.06 }],
    ["large end overrun", { startSeconds: 1.72, endSeconds: 4.6450002 }, { startSeconds: 1.72, endSeconds: 4.62 }],
    ["reversed original", { startSeconds: 2.1, endSeconds: 2.06 }, { startSeconds: 1.72, endSeconds: 2.06 }],
    ["empty original", { startSeconds: 2.06, endSeconds: 2.06 }, { startSeconds: 1.72, endSeconds: 2.06 }],
    ["nonfinite original", { startSeconds: NaN, endSeconds: 2.06 }, { startSeconds: 1.72, endSeconds: 2.06 }],
    ["infinite original", { startSeconds: 1.72, endSeconds: Infinity }, { startSeconds: 1.72, endSeconds: 2.06 }],
    ["missing original", undefined, { startSeconds: 1.72, endSeconds: 2.06 }],
    ["missing intersection", { startSeconds: 1.72, endSeconds: 2.06 }, undefined],
    ["empty intersection", { startSeconds: 1.72, endSeconds: 2.06 }, { startSeconds: 2.06, endSeconds: 2.06 }],
    ["invented intersection", { startSeconds: 1.72, endSeconds: 2.06 }, { startSeconds: 1.8, endSeconds: 2.06 }],
    ["empty source intersection", { startSeconds: -.02, endSeconds: -.01 }, { startSeconds: 1.72, endSeconds: 2.06 }],
  ])("rejects self-rehashed %s without trusting adjusted aliases", async (_name, originalSupport, intersectedSupport) => {
    const f = await fixture(), before = structuredClone(f.inputs);
    const word = f.evidence.boundaries[0].crops[0].outgoing;
    Object.assign(word, { originalSupport, intersectedSupport });
    if (intersectedSupport) Object.assign(word, intersectedSupport);
    expect(validateSceneSpeechEdgeEvidence(f.seal(), f.inputs, f.request.boundaries)).toBe(false);
    expect(f.inputs).toEqual(before);
  });

  it("rejects a changed adjusted alias while preserving historical unaudited evidence", async () => {
    const f = await fixture(), historical = f.seal();
    expect(validateSceneSpeechEdgeEvidence(historical, f.inputs, f.request.boundaries)).toBe(true);
    const word = f.evidence.boundaries[0].crops[0].outgoing;
    word.originalSupport = { startSeconds: word.startSeconds, endSeconds: word.endSeconds };
    word.intersectedSupport = { ...word.originalSupport, endSeconds: word.endSeconds - .01 };
    expect(isSceneSpeechEdgeEvidence(f.seal())).toBe(false);
  });
});
