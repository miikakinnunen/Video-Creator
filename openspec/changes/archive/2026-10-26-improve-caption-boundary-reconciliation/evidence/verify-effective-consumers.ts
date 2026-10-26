/** Disposable public runtime verification for task 3.2; run with NODE_ENV=test. */
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { pacingShellFixture } from "../../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

const f = await pacingShellFixture({ substituteWord: "sentence-start" });
try {
  assert.equal((await f.client.generateNarration(f.projectId)).status, "succeeded");
  assert.equal((await f.client.generateSubtitleTiming(f.projectId)).status, "succeeded");
  const folder = (await readdir(f.root, { withFileTypes: true })).find(p => p.isDirectory())!.name;
  const project = join(f.root, folder);
  const timingPath = join(project, "artifacts/narration/speech-timing.json");
  const timingBytes = await readFile(timingPath, "utf8");
  const timing = JSON.parse(timingBytes);
  const audio = await Promise.all(timing.segments.map((s: any) => readFile(join(project, s.audioArtifactRef))));
  const calls = [f.audioCalls, f.alignmentCalls];
  assert.equal((await f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" })).status, "succeeded");
  assert.equal((await f.client.exportSubtitles(f.projectId)).status, "succeeded");
  await f.restart();
  const source = JSON.parse(await readFile(join(project, "artifacts/narration/subtitles.json"), "utf8"));
  const flat = (text: string) => text.replace(/\s+/g, " ").trim();
  const sourceText = flat(source.cues.map((c: any) => c.text).join(" "));
  assert(sourceText.includes("Light creates the bright")); assert(!sourceText.includes("Lite"));
  assert.deepEqual(source.reconciliation, timing.reconciliation);
  for (const format of ["srt", "vtt"]) {
    const visible = flat(await readFile(join(project, `artifacts/narration/subtitles.${format}`), "utf8"));
    for (const cue of source.cues) assert(visible.includes(flat(cue.text)));
  }
  assert.equal((await f.client.generateProductionTimeline(f.projectId)).status, "succeeded");
  await f.restart();
  const ready = await f.dependencies.timeline!.readiness({ projectId: f.projectId });
  assert.equal(ready.status, "ready");
  if (ready.status !== "ready") throw new Error(JSON.stringify(ready));
  const captions = ready.timeline.pacing!.productionCaptions!;
  const paced = JSON.parse(await readFile(join(project, captions.richJsonArtifactRef), "utf8"));
  assert.equal(flat(paced.cues.map((c: any) => c.text).join(" ")), sourceText);
  assert.deepEqual(paced.reconciliation, source.reconciliation);
  const originalIds = timing.segments.flatMap((s: any) => s.phrases.flatMap((p: any) => p.words.map((w: any) => w.wordId)));
  assert.deepEqual(paced.cues.flatMap((c: any) => c.sourceWordIds), originalIds);
  for (const path of [captions.srtArtifactRef, captions.vttArtifactRef]) {
    const visible = flat(await readFile(join(project, path), "utf8"));
    for (const cue of paced.cues) assert(visible.includes(flat(cue.text)));
  }
  assert.equal(await readFile(timingPath, "utf8"), timingBytes);
  for (const [i, segment] of timing.segments.entries()) {
    assert.deepEqual(await readFile(join(project, segment.audioArtifactRef)), audio[i]);
    assert.equal(segment.phrases[0].words[0].text, "Lite");
  }
  assert.deepEqual([f.audioCalls, f.alignmentCalls], calls);
  console.log(JSON.stringify({ status: "passed", startup: "default services with external audio/alignment fixtures", restarts: 2,
    algorithmVersion: source.reconciliation.algorithmVersion, corrections: source.reconciliation.corrections.length,
    sourceCues: source.cues.length, pacedCues: paced.cues.length, preservedWordIds: originalIds.length,
    sourceAndPacedFormatsAgree: true, rawRecognitionAndAudioBytesUnchanged: true, extraModelCalls: 0 }));
} finally { await f.cleanup(); }
