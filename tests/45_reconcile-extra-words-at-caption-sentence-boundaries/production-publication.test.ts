import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { FormattedCaptionCue, SpeechTimingFile } from "../../src/narration/index.js";
import type { PacingUnitTiming } from "../../src/timeline/scene-pacing-plan.js";
import { approved, segmentId, sentenceEdgeFixture } from "./runtime-fixture.js";

function dialogue(bytes: string): string {
  return bytes.trim().split(/\r?\n\r?\n/u).flatMap(block => {
    const lines = block.split(/\r?\n/u);
    const clock = lines.findIndex(line => line.includes("-->"));
    return clock < 0 ? [] : lines.slice(clock + 1);
  }).join(" ");
}

it("exports and paces corrected captions, then retains the publication when later evidence blocks refresh", async () => {
  const f = await sentenceEdgeFixture();
  try {
    const { client, projectId, projectPath, readNarrationFile } = f;
    await client.generateNarration(projectId);
    await client.generateSubtitleTiming(projectId);
    await f.restart();
    expect(await client.exportSubtitles(projectId)).toMatchObject({ status: "succeeded" });
    expect(await client.generateProductionTimeline(projectId)).toMatchObject({ status: "succeeded" });
    const ready = await f.dependencies.timeline!.readiness({ projectId });
    expect(ready.status, JSON.stringify(ready)).toBe("ready");
    if (ready.status !== "ready") return;
    const captions = ready.timeline.pacing?.productionCaptions;
    if (!captions) throw new Error("Missing registered production captions");

    const source = ["subtitles.json", "subtitles.srt", "subtitles.vtt"].map(f.narrationFile);
    const production = [captions.richJsonArtifactRef, captions.srtArtifactRef, captions.vttArtifactRef]
      .map(path => join(projectPath, path));
    const readOutputs = () => Promise.all([...source, ...production].map(path => readFile(path, "utf8")));
    const published = await readOutputs();
    const sourceCues = (JSON.parse(published[0]).cues as FormattedCaptionCue[]).filter(cue => cue.segmentId === segmentId);
    const productionCues = (JSON.parse(published[3]).cues as (FormattedCaptionCue & {
      unitTiming?: readonly PacingUnitTiming[];
    })[]).filter(cue => cue.segmentId === segmentId);
    for (const cues of [sourceCues, productionCues]) {
      expect(cues.map(cue => cue.text).join(" ").replace(/\s+/gu, " ")).toBe(approved);
    }
    for (const file of [published[1], published[2], published[4], published[5]]) {
      expect(dialogue(file)).toContain(approved);
      expect(dialogue(file)).not.toMatch(/\bAs Azazel\b/u);
    }

    const raw: SpeechTimingFile = JSON.parse(await readNarrationFile("speech-alignment-raw.json"));
    const original = raw.segments.find(segment => segment.segmentId === segmentId)!.phrases.flatMap(phrase => phrase.words ?? []);
    const retained = original.filter(word => word.text !== "As");
    const productionUnits = productionCues.flatMap(cue => cue.unitTiming ?? []);
    expect(sourceCues.flatMap(cue => cue.sourceWordIds ?? [])).toEqual(retained.map(word => word.wordId));
    expect(productionUnits.flatMap(unit => unit.sourceWordIds)).toEqual(retained.map(word => word.wordId));
    for (const unit of productionUnits) {
      expect(unit.originalStartSeconds).toBe(original.find(word => word.wordId === unit.sourceWordIds[0])?.startSeconds);
      expect(unit.originalEndSeconds).toBe(original.find(word => word.wordId === unit.sourceWordIds.at(-1))?.endSeconds);
    }
    await f.restart();
    expect(await f.dependencies.timeline!.readiness({ projectId })).toMatchObject({
      status: "ready", timeline: { version: ready.timeline.version },
    });

    const later = raw.segments.find(segment => segment.segmentId === "script-context")!;
    const [laterPhrase] = later.phrases;
    const changedWord = laterPhrase.words![3];
    const corrupted: SpeechTimingFile = { ...raw, segments: raw.segments.map(segment => {
      if (segment !== later) return segment;
      const words = laterPhrase.words!.map(word => word === changedWord ? { ...word, text: "not" } : word);
      return { ...segment, phrases: [{ ...laterPhrase, words, text: words.map(word => word.text).join(" ") }, ...later.phrases.slice(1)] };
    }) };
    const priorTiming = await readNarrationFile("speech-timing.json");
    const calls = f.counts();
    await writeFile(f.narrationFile("speech-alignment-raw.json"), JSON.stringify(corrupted));
    expect((await f.dependencies.timeline!.readiness({ projectId })).status).not.toBe("ready");
    await expect(client.generateSubtitleTiming(projectId, { alignmentMode: "reuse-current" })).rejects.toMatchObject({
      statusCode: 409, payload: { issues: [expect.objectContaining({
        code: "caption-correspondence-unresolved", segmentId: later.segmentId,
        conflict: expect.objectContaining({ observedText: "not", sourceWordIds: [changedWord.wordId],
          startSeconds: changedWord.startSeconds, endSeconds: changedWord.endSeconds }),
      })] },
    });
    await f.restart();
    expect((await client.readNarrationPreview(projectId)).stage?.artifacts.find(row => row.kind === "rich-captions")?.current).toBe(false);
    expect((await f.dependencies.timeline!.readiness({ projectId })).status).not.toBe("ready");
    expect(await readNarrationFile("speech-timing.json")).toBe(priorTiming);
    expect(await readOutputs()).toEqual(published);
    expect(f.counts()).toEqual(calls);
  } finally { await f.cleanup(); }
}, 60_000);
