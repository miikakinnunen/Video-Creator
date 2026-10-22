import { describe, expect, it } from "vitest";
import { createPacingFixture, pacingAcceptanceCases } from "./fixtures/pacing-fixtures.js";

describe("pacing regression inputs", () => {
  it.each([0.62, 1.2])("provides independently measurable %s-second source silence", (gapSeconds) => {
    const fixture = createPacingFixture({ gapSeconds, sampleRate: 48000, channels: 2 });
    const firstQuiet = 2 * fixture.sampleRate;
    const nextSpeech = Math.round(fixture.nextSpeechSeconds * fixture.sampleRate);
    const quiet = fixture.pcm.subarray(firstQuiet * 4, nextSpeech * 4);
    expect(quiet.every((byte) => byte === 0)).toBe(true);
    expect(quiet.length / 4 / fixture.sampleRate).toBeCloseTo(gapSeconds, 10);
    expect(fixture.pcm.readInt16LE((firstQuiet - 1) * 4)).not.toBe(0);
    expect(fixture.pcm.readInt16LE(nextSpeech * 4)).not.toBe(0);
    expect(fixture.pcm.length).toBe(fixture.frameCount * 4);
  });

  it("keeps approved narration, aligned words and caption identities consistent", () => {
    const { inputs, phrases } = createPacingFixture();
    expect(phrases.map((phrase) => phrase.text).join(" ")).toBe(inputs.editorial.scriptSections[0].text);
    expect(inputs.editorial.storyboardScenes.map((scene) => scene.narration)).toEqual(phrases.map((phrase) => phrase.text));
    for (const phrase of phrases) {
      expect(phrase.words?.map((word) => word.text).join(" ")).toBe(phrase.text);
      expect(phrase.words?.[0].startSeconds).toBe(phrase.startSeconds);
      expect(phrase.words?.at(-1)?.endSeconds).toBe(phrase.endSeconds);
    }
    const target = inputs.narration.segments[0].durationSeconds / 4;
    expect(target).toBeGreaterThan(phrases[0].startSeconds);
    expect(target).toBeLessThan(phrases[0].endSeconds);
    expect(inputs.captions.cues.map((cue) => [cue.startSeconds, cue.endSeconds]))
      .toEqual(phrases.map((phrase) => [phrase.startSeconds, phrase.endSeconds]));
  });

  it("records unchanged acceptance requirements and exact later test owners", () => {
    expect(pacingAcceptanceCases.topUp.targetSeconds - pacingAcceptanceCases.topUp.existingSeconds).toBeCloseTo(0.38);
    expect(pacingAcceptanceCases.visualSwitch.switchSeconds).toBeCloseTo(3 - 0.4);
    expect(pacingAcceptanceCases.pauseRetuning).toMatchObject({ owner: "3.4/4.3", ttsCalls: 0, alignmentCalls: 0 });
  });
});
