import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { FormattedCaptionCue, SpeechTimingFile } from "../../src/narration/index.js";
import { approved, segmentId, sentenceEdgeFixture } from "./runtime-fixture.js";

it("publishes the measured removal through fresh timing, provider-free cached refresh, and restart", async () => {
  const f = await sentenceEdgeFixture();
  try {
    const { client, projectId, readNarrationFile } = f;
    const approval = await f.readApproval();
    expect(await client.generateNarration(projectId)).toMatchObject({ status: "succeeded" });
    expect(await client.generateSubtitleTiming(projectId)).toMatchObject({ status: "succeeded" });
    expect(f.alignmentCalls).toBeGreaterThan(0);

    const raw = await readNarrationFile("speech-alignment-raw.json");
    const timing: SpeechTimingFile = JSON.parse(raw);
    const section = timing.segments.find(segment => segment.segmentId === segmentId)!;
    const [phrase] = section.phrases;
    const removed = phrase.words!.find(word => word.text === "As")!;
    const retained = phrase.words!.find(word => word.text === "Azazel")!;
    const recordingPath = join(f.projectPath, section.audioArtifactRef);
    const recording = await readFile(recordingPath);
    const persisted: SpeechTimingFile = JSON.parse(await readNarrationFile("speech-timing.json"));
    const published = JSON.parse(await readNarrationFile("subtitles.json"));
    expect(persisted.segments).toEqual(timing.segments);
    expect(persisted.reconciliation).toMatchObject({
      policy: { sentenceEdgeRemovalSupport: "original-measured-word-v1" },
      replacements: [expect.objectContaining({
        segmentId, approvedText: "", observedText: removed.text, position: "sentence-start",
        sourceWordIds: [removed.wordId], sourcePhraseIds: [phrase.phraseId],
        startSeconds: removed.startSeconds, endSeconds: removed.endSeconds,
      })],
    });

    const calls = f.counts();
    await f.restart();
    const requestCount = f.requests.length;
    expect(await client.generateSubtitleTiming(projectId, { alignmentMode: "reuse-current" })).toMatchObject({ status: "succeeded" });
    expect(f.requests.slice(requestCount)).toContainEqual(expect.objectContaining({
      method: "POST", url: `/api/projects/${projectId}/narration/timing`, status: 200,
    }));
    await f.restart();
    expect(await client.readNarrationReadiness(projectId)).toMatchObject({
      issues: [expect.objectContaining({ code: "missing-export" })],
      stage: { artifacts: expect.arrayContaining([
        expect.objectContaining({ kind: "speech-timing", current: true }),
        expect.objectContaining({ kind: "rich-captions", current: true }),
      ]) },
    });
    expect(JSON.parse(await readNarrationFile("speech-timing.json"))).toEqual(persisted);
    const rich = JSON.parse(await readNarrationFile("subtitles.json"));
    expect(rich.reconciliation).toEqual(persisted.reconciliation);
    expect(rich.cues).toEqual(published.cues);
    const cues = (rich.cues as FormattedCaptionCue[]).filter(cue => cue.segmentId === segmentId);
    expect(cues.map(cue => cue.text).join(" ").replace(/\s+/gu, " ")).toBe(approved);
    expect(cues.find(cue => cue.text.startsWith("Azazel"))).toMatchObject({
      startSeconds: retained.startSeconds, sourceWordIds: expect.arrayContaining([retained.wordId]),
    });
    expect(cues.flatMap(cue => cue.sourceWordIds ?? [])).not.toContain(removed.wordId);
    expect(f.counts()).toEqual(calls);
    expect(await f.readApproval()).toEqual(approval);
    expect(await readNarrationFile("speech-alignment-raw.json")).toBe(raw);
    expect(await readFile(recordingPath)).toEqual(recording);
  } finally { await f.cleanup(); }
}, 60_000);
