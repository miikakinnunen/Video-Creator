import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { missionRecognition, reviewedPhrases } from "./fixtures.js";

it.each(["words", "digits", "wrongValue", "ambiguous", "unsafe"] as const)("reconciles reviewed mission numbers with measured %s", async recognition => {
  const phrase = reviewedPhrases.missionNumbers.phrase;
  const observed = missionRecognition[recognition === "ambiguous" || recognition === "unsafe" ? "digits" : recognition].slice(1, -1);
  const f = await pacingShellFixture({
    scriptText: { hook: `They tracked missions ${phrase} ${recognition === "ambiguous" ? "to fly." : "together."} Particles reveal the pattern.` },
    measuredFirstPhrase: { "script-hook": recognition === "ambiguous"
      ? ["They", "tracked", "missions", "16 and 17", "16 and 17", "to", "fly."]
      : ["They", "tracked", "missions", ...observed, "together."] },
    ...(recognition === "unsafe" ? { zeroDurationWordId: "script-hook-word-1-5" } : {}),
  });
  try {
    const { client, projectId } = f;
    const state = await client.readNumericSpeech(projectId);
    if (state.status !== "ready") throw new Error(JSON.stringify(state));
    const entry = state.expressions.find(row => row.expression.text === phrase)!;
    expect(await client.setNumericPronunciation(projectId, {
      actor: "operator", expectedRevision: state.revision, expressionId: entry.expression.expressionId,
      binding: entry.bindings["new-synthesis"], mode: "new-synthesis", reviewedWording: { kind: "as-written" },
    })).toMatchObject({ status: "saved" });
    expect(await client.generateNarration(projectId)).toMatchObject({ status: "succeeded" });
    if (recognition === "wrongValue" || recognition === "ambiguous" || recognition === "unsafe") {
      if (recognition === "unsafe") {
        await expect(client.generateSubtitleTiming(projectId)).rejects.toMatchObject({ statusCode: 409,
          payload: { issues: expect.arrayContaining([expect.objectContaining({
            field: "segments.0.phrases.0.words.4", message: expect.stringContaining("must have a positive time range"),
          })]) } });
      } else {
        await expect(client.generateSubtitleTiming(projectId)).rejects.toMatchObject({ statusCode: 409 });
        const issues = (await client.readNarrationPreview(projectId)).stage?.issues;
        expect(issues).toContainEqual(expect.objectContaining({
          code: "numeric-semantic-conflict", expectedSpokenText: phrase,
          conflict: expect.objectContaining(recognition === "ambiguous"
            ? { reason: expect.stringMatching(/ambiguous/i) } : { observedText: observed.join(" ") }),
        }));
      }
      await expect(client.exportSubtitles(projectId)).rejects.toMatchObject({ statusCode: 409 });
      return;
    }
    expect(await client.generateSubtitleTiming(projectId)).toMatchObject({ status: "succeeded" });
    await client.exportSubtitles(projectId);
    const folder = (await readdir(f.root, { withFileTypes: true })).find(d => d.isDirectory())!.name;
    const dir = join(f.root, folder, "artifacts/narration");
    const rawPath = join(dir, "speech-alignment-raw.json");
    const rawBytes = await readFile(rawPath, "utf8");
    const raw = JSON.parse(rawBytes);
    const measurement = raw.segments[0].phrases[0];
    const words = measurement.words.slice(3, 6);
    expect(words.map((word: { text: string }) => word.text)).toEqual(observed);
    const rich = JSON.parse(await readFile(join(dir, "subtitles.json"), "utf8"));
    expect(rich.cues.map((cue: { text: string }) => cue.text).join(" ")).toContain(phrase);
    expect(rich.reconciliation.numericAuthority.groups).toContainEqual(expect.objectContaining({
      displayText: phrase, spokenText: phrase, referenceText: "SIXTEEN AND SEVENTEEN",
      sourceWordIds: words.map((word: { wordId: string }) => word.wordId), sourcePhraseIds: [measurement.phraseId],
      startSeconds: words[0].startSeconds, endSeconds: words.at(-1).endSeconds,
    }));
    for (const extension of ["srt", "vtt"])
      expect((await readFile(join(dir, `subtitles.${extension}`), "utf8")).replace(/\s+/gu, " ")).toContain(phrase);
    const calls = [f.audioCalls, f.alignmentCalls];
    expect(await client.generateSubtitleTiming(projectId, { alignmentMode: "reuse-current" })).toMatchObject({ status: "succeeded" });
    await client.exportSubtitles(projectId);
    expect(await readFile(rawPath, "utf8")).toBe(rawBytes);
    expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
  } finally { await f.cleanup(); }
}, 30_000);

it.each([
  {
    name: "a stranded lexical marker", phrase: "point", spoken: "Point",
    approved: "The shadows all point in different directions.",
    observed: ["The", "shadows", "all", "point", "in", "different", "directions."],
  },
  {
    name: "a month and day", phrase: "July twenty fourth", spoken: "July twenty-fourth",
    approved: "They launched on July twenty fourth successfully.",
    observed: ["They", "launched", "on", "July", "twenty", "fourth", "successfully."],
  },
])("publishes approved wording for $name", async ({ phrase, spoken, approved, observed }) => {
  const f = await pacingShellFixture({
    scriptText: { hook: `${approved} Particles reveal the pattern.` },
    measuredFirstPhrase: { "script-hook": observed },
  });
  try {
    const { client, projectId } = f;
    const state = await client.readNumericSpeech(projectId);
    if (state.status !== "ready") throw new Error(JSON.stringify(state));
    const entry = state.expressions.find(row => row.expression.text === phrase)!;
    expect(await client.setNumericPronunciation(projectId, {
      actor: "operator", expectedRevision: state.revision, expressionId: entry.expression.expressionId,
      binding: entry.bindings["new-synthesis"], mode: "new-synthesis", reviewedWording: { kind: "spoken", text: spoken },
    })).toMatchObject({ status: "saved" });
    expect(await client.generateNarration(projectId)).toMatchObject({ status: "succeeded" });
    expect(await client.generateSubtitleTiming(projectId)).toMatchObject({ status: "succeeded" });
    await client.exportSubtitles(projectId);
    const folder = (await readdir(f.root, { withFileTypes: true })).find(d => d.isDirectory())!.name;
    const rich = JSON.parse(await readFile(join(f.root, folder, "artifacts/narration/subtitles.json"), "utf8"));
    expect(rich.reconciliation.numericAuthority.groups).toContainEqual(expect.objectContaining({ displayText: phrase, spokenText: spoken }));
  } finally { await f.cleanup(); }
}, 30_000);
