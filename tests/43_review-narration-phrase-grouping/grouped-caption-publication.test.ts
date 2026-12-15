import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

const phrase = "fifty-two seven-day weeks";
const segmentId = "script-hook";

it.each([
  { label: "spoken words", observed: ["fifty-two", "seven-day", "weeks"], accepted: true },
  { label: "recognized digits", observed: ["52", "7-day", "weeks"], accepted: true },
  { label: "a different count", observed: ["53", "7-day", "weeks"], accepted: false },
  { label: "a different unit", observed: ["52", "7-day", "days"], accepted: false },
  { label: "an ordinal in digits", phrase: "first seven weeks", observed: ["1st", "seven", "weeks"], accepted: true,
    reference: "FIRST SEVEN WEEKS" },
  { label: "the complete cardinal in digits", phrase: "a hundred and eight chapters", observed: ["108", "chapters"], accepted: true,
    reference: "A HUNDRED AND EIGHT CHAPTERS" },
])("reconciles an approved grouping with $label", async ({ observed, accepted, phrase: approvedPhrase = phrase, reference = "FIFTY TWO SEVEN DAY WEEKS" }) => {
  const lead = observed.length === 2 ? ["They", "counted", "up", "exactly"] : ["They", "counted", "exactly"];
  const approved = `${lead.join(" ")} ${approvedPhrase} there. Particles reveal the pattern.`;
  const f = await pacingShellFixture({
    scriptText: { hook: approved },
    measuredFirstPhrase: { [segmentId]: [...lead, ...observed, "there."] },
  });
  try {
    const { client, projectId } = f;
    const state = await client.readNumericSpeechPreparation(projectId);
    if (state.status !== "ready") throw new Error(JSON.stringify(state));
    const { expression } = state.unresolved.find(row => row.segmentId === segmentId)!;
    const suggestion = state.reviewOptions[expression.expressionId].grouping?.suggestion;
    if (!suggestion) throw new Error("Missing fixture grouping suggestion");
    const { range, grouping } = suggestion;
    expect(await client.saveNumericSpeechReviewBatch(projectId, {
      actor: "operator", expectedRevision: state.revision, snapshotToken: state.snapshot.snapshotToken,
      mutationId: "caption-grouped-phrase",
      items: [{ segmentId, expressionId: expression.expressionId, choice: { kind: "grouped", range, grouping } }],
    })).toMatchObject({ status: "saved" });
    expect(await client.generateNarration(projectId)).toMatchObject({ status: "succeeded" });
    if (!accepted) {
      await expect(client.generateSubtitleTiming(projectId)).rejects.toMatchObject({ statusCode: 409 });
      expect((await client.readNarrationPreview(projectId)).stage?.issues).toContainEqual(expect.objectContaining({
        code: "numeric-semantic-conflict", expressionId: expression.expressionId, expression: approvedPhrase, range, expectedSpokenText: approvedPhrase,
        conflict: expect.objectContaining({ approvedText: approvedPhrase, observedText: observed.join(" ") }),
      }));
      await expect(client.exportSubtitles(projectId)).rejects.toMatchObject({ statusCode: 409 });
      return;
    }

    expect(await client.generateSubtitleTiming(projectId)).toMatchObject({ status: "succeeded" });
    const project = await f.dependencies.workspace.loadProject!({ projectId });
    if (project.status !== "loaded") throw new Error("Missing fixture project");
    const read = (file: string) => readFile(join(project.snapshot.projectPath, "artifacts/narration", file), "utf8");
    const raw = await read("speech-alignment-raw.json");
    const measured = JSON.parse(raw).segments[0].phrases[0];
    const words = measured.words.slice(lead.length, -1);
    expect(words.map((word: { text: string }) => word.text)).toEqual(observed);
    const calls = [f.audioCalls, f.alignmentCalls];
    await f.restart();
    expect(await client.generateSubtitleTiming(projectId, { alignmentMode: "reuse-current" })).toMatchObject({ status: "succeeded" });
    await client.exportSubtitles(projectId);
    expect(await read("speech-alignment-raw.json")).toBe(raw);
    expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);

    const rich = JSON.parse(await read("subtitles.json"));
    expect(rich.cues.map((cue: { text: string }) => cue.text).join(" ")).toContain(approvedPhrase);
    expect(rich.reconciliation.numericAuthority.groups).toContainEqual(expect.objectContaining({
      displayText: approvedPhrase, spokenText: approvedPhrase, referenceText: reference, approvedRange: range,
      sourceWordIds: words.map((word: { wordId: string }) => word.wordId), sourcePhraseIds: [measured.phraseId],
      startSeconds: words[0].startSeconds, endSeconds: words.at(-1).endSeconds,
    }));
    for (const extension of ["srt", "vtt"]) expect((await read(`subtitles.${extension}`)).replace(/\s+/gu, " ")).toContain(approvedPhrase);
  } finally { await f.cleanup(); }
}, 30_000);
