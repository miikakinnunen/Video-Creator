import { describe, expect, it } from "vitest";
import { createAcousticPacingFixture } from "./fixtures/acoustic-pacing-fixture.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { createSpeechEdgeContexts } from "../../src/timeline/speech-edge-contexts.js";
import { sceneSpeechEdgeReference } from "../../src/timeline/scene-acoustic-boundaries.js";

function namedFixture(approved: string, observed: string) {
  const { inputs } = createAcousticPacingFixture();
  const replace = (text: string) => text.replace(/fringes/gi, approved);
  for (const section of inputs.editorial.scriptSections as any[]) section.text = replace(section.text);
  for (const scene of inputs.editorial.storyboardScenes as any[]) scene.narration = replace(scene.narration);
  for (const segment of inputs.narration.segments as any[]) segment.text = replace(segment.text);
  for (const phrase of inputs.speechTiming.segments[0].phrases as any[]) {
    phrase.text = phrase.text.replace(/fringes/gi, observed);
    for (const word of phrase.words) word.text = word.text.replace(/fringes/gi, observed);
  }
  const matched = matchSceneSpeechBoundaries(inputs);
  if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
  return { inputs, boundaries: matched.boundaries };
}

describe("English acoustic references for approved caption words", () => {
  it.each(["Schrödinger", "Schro\u0308dinger"])("encodes %s consistently for crop and evidence validation without altering captions or measurements", name => {
    const { inputs, boundaries } = namedFixture(name, "Schrodinger");
    const before = structuredClone(inputs);
    const contexts = createSpeechEdgeContexts(inputs, boundaries);
    expect(contexts[0].crops[0].groups).toContainEqual(expect.objectContaining({ referenceText: "SCHRODINGER", wordIds: [boundaries[0].outgoingWordId] }));
    expect(sceneSpeechEdgeReference(inputs, boundaries[0].outgoingSegmentId, boundaries[0].outgoingWordId!)).toBe("SCHRODINGER");
    expect(inputs).toEqual(before);
    expect(inputs.narration.segments[0].text).toContain(name);
  });

  it.each(["1935", "猫"])("keeps unsupported reference %s blocked and identifies the reference", name => {
    const { inputs, boundaries } = namedFixture(name, name);
    expect(() => createSpeechEdgeContexts(inputs, boundaries)).toThrow(`unsupported reference “${name}” in segment script-context`);
  });
});
