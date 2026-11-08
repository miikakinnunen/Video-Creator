import { describe, expect, it } from "vitest";
import { planScenePacing } from "../../src/index.js";
import { createSpeechEdgeContexts } from "../../src/timeline/speech-edge-contexts.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { sceneSpeechEdgeReference } from "../../src/timeline/scene-acoustic-boundaries.js";
import { createAcousticPacingFixture } from "../29_add-natural-scene-pauses/fixtures/acoustic-pacing-fixture.js";

// These characterize algorithm 3, including its rejection (task 3.3 supplies
// exact side diagnostics). They do not qualify
// synthetic markers or supplied model scores as evidence of safe actual speech.
describe("portable acoustic recovery baseline", () => {
  it.each(["Schrödinger", "Schro\u0308dinger"])("retains approved %s and measured identities across reference construction", name => {
    const { inputs } = createAcousticPacingFixture();
    const replace = (text: string) => text.replace(/fringes/gi, name);
    const editorial = {
      ...inputs.editorial,
      scriptSections: inputs.editorial.scriptSections.map(s => ({ ...s, text: replace(s.text) })),
      storyboardScenes: inputs.editorial.storyboardScenes.map(s => ({ ...s, narration: replace(s.narration) })),
    };
    const named = { ...inputs, editorial,
      narration: { ...inputs.narration, segments: inputs.narration.segments.map(s => ({ ...s, text: replace(s.text) })) },
      speechTiming: { ...inputs.speechTiming, segments: inputs.speechTiming.segments.map(s => ({ ...s,
        phrases: s.phrases?.map(p => ({ ...p, text: p.text.replace(/fringes/gi, "Schrodinger"),
          words: p.words?.map(w => ({ ...w, text: w.text.replace(/fringes/gi, "Schrodinger") })) })) })) },
    };
    const before = structuredClone(named);
    const matched = matchSceneSpeechBoundaries(named);
    if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
    const boundary = matched.boundaries[0];
    const contexts = createSpeechEdgeContexts(named, matched.boundaries);
    for (const crop of contexts[0].crops) {
      expect(crop.groups).toContainEqual({ referenceText: "SCHRODINGER", segmentId: boundary.outgoingSegmentId,
        wordIds: [boundary.outgoingWordId] });
    }
    expect(sceneSpeechEdgeReference(named, boundary.outgoingSegmentId, boundary.outgoingWordId!)).toBe("SCHRODINGER");
    expect(named).toEqual(before);
    expect(named.narration.segments[0].text).toContain(name);
  });

  it.each(["outgoing", "incoming"] as const)("isolates low interior %s confidence despite unchanged endpoints, agreeing crops and a passing word mean", async side => {
    const control = createAcousticPacingFixture();
    expect((await planScenePacing(control)).status).toBe("planned");
    const weak = createAcousticPacingFixture();
    const before = structuredClone(weak.inputs);
    weak.changeEvidence(e => {
      for (const crop of e.boundaries[0].crops) {
        const scores: number[] = crop[side].characterProbabilities;
        scores[Math.floor(scores.length / 2)] = .1;
        expect(scores.reduce((a, b) => a + b, 0) / scores.length).toBeGreaterThan(.85);
        expect(scores[0]).toBe(.99);
        expect(scores.at(-1)).toBe(.99);
      }
    });
    const result = await planScenePacing(weak);
    expect(result).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "unsafe-scene-boundary",
      sceneId: side === "outgoing" ? "scene-3" : "scene-4", segmentId: "script-context",
      boundaryDiagnostic: expect.objectContaining({ code: "lexical-uncertainty", affected: [expect.objectContaining({ side })] }),
    })]) });
    expect(weak.inputs).toEqual(before);
    expect(weak.samples).toEqual(control.samples);
  });
});
