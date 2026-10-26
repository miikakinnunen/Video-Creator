import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { formatCaptionCues, type CaptionFormatterOptions } from "../../src/narration/caption-formatter.js";
import type { FormattedCaptionCue, SpeechTimingFile, SpeechTimingSegment } from "../../src/narration/index.js";
import { createProductionSpeechTimingService } from "../../src/narration/production-speech-timing-service.js";
import { narrationCaptionFixture } from "../26_align-caption-quality-contracts/fixtures/narration-caption-fixture.js";

const legacyOptions: CaptionFormatterOptions = { maxCharactersPerLine: 42, maxLines: 2, maxCharactersPerSecond: 20,
  minimumCueDurationSeconds: .4, maximumCueDurationSeconds: 7, safeGapSeconds: .04 };

it.each([undefined, legacyOptions])("production and legacy injected options preserve cross-phrase evidence (%j)", async options => {
  const text = "Keep three parts of the apparatus in view,";
  const words = text.split(" ").map((text, index) => ({ wordId: `word-${index}`, text,
    startSeconds: .2 + index * .3, endSeconds: .45 + index * .3, confidence: 1, provenance: "forced-aligned" as const }));
  const segment: SpeechTimingSegment = { segmentId: "script-hook", audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
    inputAudioHash: "unused", durationSeconds: 3,
    phrases: [0, 2, 4, 6].map((first, index) => ({ phraseId: `phrase-${index}`, text: words.slice(first, first + 2).map(w => w.text).join(" "),
      startSeconds: words[first].startSeconds, endSeconds: words[first + 1].endSeconds,
      confidence: 1, provenance: "forced-aligned", words: words.slice(first, first + 2) })) };
  const original = structuredClone(segment);
  const fixture = await narrationCaptionFixture([segment], options);
  try {
    // Valid silent PCM fixture: actual bytes are hashed by the timing boundary.
    const audio = Buffer.alloc(44 + 3 * 24000 * 2);
    audio.write("RIFF"); audio.writeUInt32LE(audio.length - 8, 4); audio.write("WAVEfmt ", 8);
    audio.writeUInt32LE(16, 16); audio.writeUInt16LE(1, 20); audio.writeUInt16LE(1, 22);
    audio.writeUInt32LE(24000, 24); audio.writeUInt32LE(48000, 28); audio.writeUInt16LE(2, 32); audio.writeUInt16LE(16, 34);
    audio.write("data", 36); audio.writeUInt32LE(audio.length - 44, 40);
    const audioPath = join(fixture.projectPath, segment.audioArtifactRef);
    await mkdir(dirname(audioPath), { recursive: true });
    await writeFile(audioPath, audio);
    const hash = async () => `sha256:${createHash("sha256").update(await readFile(audioPath)).digest("hex")}`;
    const audioHash = await hash();
    let stored: SpeechTimingFile | undefined;
    const timing = createProductionSpeechTimingService({ now: () => "2026-10-21T00:00:00.000Z",
      narrationReader: { readCurrent: async () => fixture.state }, audioHasher: { hash },
      alignment: { align: async input => {
        expect(input.approvedText).toBe(text);
        expect(input.inputAudioHash).toBe(audioHash);
        expect(input.audioArtifactRef).toBe(segment.audioArtifactRef);
        return { status: "aligned", segment: { ...segment, inputAudioHash: input.inputAudioHash } };
      } }, timingStore: { readCurrent: async () => stored, writeCurrent: async value => { stored = value; } },
      provenance: { engine: "fixture-alignment", model: "fixture", modelRevision: "1", language: "en" } });
    const service = fixture.restart({ productionTiming: timing });
    const result = await service.generateSubtitleTiming(fixture.input);
    expect(result.status).toBe("generated");
    if (result.status !== "generated") throw new Error(JSON.stringify(result));
    expect(result.cues.map(c => c.text)).toEqual([text]);
    expect(result.cues[0].endSeconds - result.cues[0].startSeconds).toBeGreaterThanOrEqual(1);
    const rich: { cues: FormattedCaptionCue[] } = JSON.parse(await readFile(join(fixture.projectPath, "artifacts/narration/subtitles.json"), "utf8"));
    expect(rich.cues[0].phraseIds).toEqual(["phrase-0", "phrase-1", "phrase-2", "phrase-3"]);
    expect(stored!.segments).toEqual([{ ...original, inputAudioHash: audioHash }]);
    expect((await timing.readiness(fixture.input)).status).toBe("ready");
    expect((await service.exportSubtitles(fixture.input)).status).toBe("exported");
    expect((await service.readReadiness(fixture.input)).status).toBe("ready");
    expect(await readFile(audioPath)).toEqual(audio);
    expect(await hash()).toBe(audioHash);
    expect(segment).toEqual(original);
    const expected = formatCaptionCues(stored!.segments, legacyOptions);
    expect(expected.status).toBe("formatted");
    if (expected.status === "formatted") {
      expect(rich.cues.map(({ unitIds, sourceWordIds, replacementSpanIds, ...cue }) => cue)).toEqual(expected.cues);
      expect(rich.cues[0].sourceWordIds).toEqual(words.map(word => word.wordId));
      expect(rich.cues[0].unitIds).toHaveLength(words.length);
      expect(rich.cues[0].replacementSpanIds).toEqual([]);
    }
  } finally { await rm(fixture.root, { recursive: true, force: true }); }
});
