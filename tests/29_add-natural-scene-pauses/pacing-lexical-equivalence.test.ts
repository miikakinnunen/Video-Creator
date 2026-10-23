import { describe, expect, it } from "vitest";
import { formatPacedCaptions, matchSceneSpeechBoundaries, planScenePacing } from "../../src/index.js";
import { createPacingFixture } from "./fixtures/pacing-fixtures.js";

function fixture(approved: string, observed: string) {
  const f = createPacingFixture();
  const first = `We observed ${approved}.`;
  const measured = `We observed ${observed}.`;
  const text = `${first} ${f.phrases[1].text}`;
  const words = measured.split(" ");
  const phrases = [{ ...f.phrases[0], text: measured,
    words: words.map((text, i) => ({ ...f.phrases[0].words![0], wordId: `measured-${i}`,
      text, startSeconds: i * 2 / words.length, endSeconds: (i + 1) * 2 / words.length }))
  }, f.phrases[1]];
  return { ...f.inputs,
    editorial: { ...f.inputs.editorial,
      scriptSections: [{ ...f.inputs.editorial.scriptSections[0], text }],
      storyboardScenes: f.inputs.editorial.storyboardScenes.map((s, i) => i ? s : { ...s, narration: first }) },
    narration: { ...f.inputs.narration, segments: [{ ...f.inputs.narration.segments[0], text, sampleRate: f.sampleRate, channels: f.channels }] },
    speechTiming: { ...f.inputs.speechTiming, segments: [{ ...f.inputs.speechTiming.segments[0], phrases }] }
  };
}

describe("bounded approved-text to measured-word equivalence", () => {
  it("matches equivalents inside a bundled measured entry without splitting its identity or timing", () => {
    const input = fixture("the nineteenth century", "the 19th century");
    const phrase = input.speechTiming.segments[0].phrases[0];
    const words = phrase.words!;
    const bundle = { ...words[3], text: `${words[3].text} ${words[4].text}`, endSeconds: words[4].endSeconds };
    input.speechTiming.segments[0].phrases = [{ ...phrase, words: [...words.slice(0, 3), bundle] }, ...input.speechTiming.segments[0].phrases.slice(1)];
    const before = structuredClone(input);
    const result = matchSceneSpeechBoundaries(input);
    expect(result.status).toBe("matched");
    if (result.status !== "matched") throw new Error(JSON.stringify(result));
    expect(result.boundaries[0]).toMatchObject({ outgoingWordId: bundle.wordId, sourceSpeechEndSeconds: bundle.endSeconds });
    expect(input).toEqual(before);
  });
  it.each([
    ["nineteenth", "19th"], ["nineteen oh five", "1905"], ["nineteen twenty seven", "1927"],
    ["nineteen twenty-seven", "1927"], ["twenty twenty-five", "2025"],
    ["twenty twenty five", "2025"], ["photoelectric", "photo electric"],
    ["1905", "nineteen oh five"], ["photo electric", "photoelectric"],
    ["zero", "0"], ["one hundred and five", "105"], ["two thousand twenty five", "2025"],
    ["nine thousand nine hundred ninety ninth", "9999th"], ["twentieth", "20th"],
    ["one hundredth", "100th"], ["nineteen hundred", "1900"],
  ])("matches %s to %s without changing measured endpoints or identities", (approved, observed) => {
    const inputs = fixture(approved, observed);
    const before = structuredClone(inputs);
    const result = matchSceneSpeechBoundaries(inputs);
    expect(result.status).toBe("matched");
    if (result.status !== "matched") throw new Error(JSON.stringify(result));
    expect(result.boundaries).toEqual([expect.objectContaining({
      outgoingSceneId: "scene-3", incomingSceneId: "scene-4",
      outgoingWordId: inputs.speechTiming.segments[0].phrases[0].words!.at(-1)!.wordId,
      incomingWordId: "word-2-1", sourceSpeechEndSeconds: 2, sourceNextSpeechSeconds: 2.62
    })]);
    expect(inputs).toEqual(before);
  });
  it.each([
    ["nineteen twenty seven", "1928"], ["nineteenth", "19"], ["nineteen", "19th"],
    ["nineteenth", "19st"], ["one two", "1.2"], ["five", "$5"], ["five", "-5"],
    ["one hundred thousand", "100000"], ["twenty five", "20 5"], ["now here", "nowhere"],
    ["what", "with"], ["not observed", "observed"], ["one point two", "1.2"],
  ])("blocks non-equivalent %s versus %s", (approved, observed) => {
    expect(matchSceneSpeechBoundaries(fixture(approved, observed)).status).toBe("blocked");
  });
  it("does not match numeric expressions across an approved scene boundary", () => {
    const input = fixture("nineteen twenty seven", "1927");
    input.editorial.storyboardScenes = input.editorial.storyboardScenes.map((s, i) => ({ ...s,
      narration: i ? `twenty seven. ${s.narration}` : "We observed nineteen" }));
    expect(matchSceneSpeechBoundaries(input).status).toBe("blocked");
  });
  it("does not match numeric expressions across an approved sentence boundary", () => {
    const input = fixture("nineteen. Twenty seven", "1927");
    expect(matchSceneSpeechBoundaries(input).status).toBe("blocked");
  });
  it("keeps genuine substitutions actionable with observed and approved words and measured identity", () => {
    const result = matchSceneSpeechBoundaries(fixture("what", "with"));
    expect(result.status).toBe("blocked");
    if (result.status !== "blocked") throw new Error("Expected lexical recovery");
    expect(result.issues[0]).toMatchObject({ code: "unsafe-scene-boundary", sceneId: "scene-3", segmentId: "script-context" });
    expect(result.issues[0].message).toMatch(/what.*with|with.*what/);
    expect(result.issues[0].message).toContain("measured-2");
  });
  it.each([["nineteen oh five", "1905"], ["photoelectric", "photo electric"]])("preserves %s measured text and every source word ID in paced captions", async (approved, observed) => {
    const inputs = fixture(approved, observed);
    const before = structuredClone(inputs);
    const planned = await planScenePacing({ inputs, pcmReader: { async readFrames(r) {
      return { status: "read", samples: new Float32Array((r.endFrame-r.startFrame)*r.channels) };
    } } });
    expect(planned.status).toBe("planned");
    if (planned.status !== "planned") throw new Error(JSON.stringify(planned));
    const formatted = formatPacedCaptions({ inputs, plan: planned.plan });
    expect(formatted.status).toBe("formatted");
    if (formatted.status !== "formatted") throw new Error(JSON.stringify(formatted));
    expect(formatted.cues.map(c => c.text).join(" ")).toBe(`We observed ${observed}. Particles reveal the pattern.`);
    expect(formatted.cues.flatMap(c => c.sourceWordIds)).toEqual(inputs.speechTiming.segments[0].phrases.flatMap(p => p.words!.map(w => w.wordId)));
    expect(inputs).toEqual(before);
  });
});
