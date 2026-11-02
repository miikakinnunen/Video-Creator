import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { createProductionSpeechTimingReader } from "../../src/narration/production-speech-timing-service.js";
import { createProductionTimelineRuntimeInputReader } from "../../src/timeline/production-timeline-runtime.js";

/** Default runtime in a disposable workspace; external synthesis/alignment use
 * deterministic PCM markers, which do not establish acoustic speech quality. */
export async function evidenceRuntimeFixture(options: { corrected?: boolean; roundedDuration?: boolean } = {}) {
  const shell = await pacingShellFixture({ numeric: true, numericAtEnd: true,
    substituteWord: options.corrected === false ? false : true,
    roundedDuration: options.roundedDuration ?? true });
  try {
    const input = { projectId: shell.projectId };
    const loaded = await shell.dependencies.workspace.loadProject(input);
    assert.equal(loaded.status, "loaded");
    if (loaded.status !== "loaded") throw new Error("Missing fixture project");
    const projectPath = loaded.snapshot.projectPath;
    const path = (name: string) => join(projectPath, "artifacts/narration", name);
    await shell.client.generateNarration(shell.projectId);
    await shell.client.generateSubtitleTiming(shell.projectId);
    await shell.client.exportSubtitles(shell.projectId);
    // Establish an existing recording without synthesis provenance, before
    // saving any decisions. Subsequent reads must preserve these exact bytes.
    const active = JSON.parse(await readFile(path("active.json"), "utf8"));
    active.schemaVersion = 2;
    for (const segment of active.segments) delete segment.speechPlan;
    const raw = JSON.parse(await readFile(path("speech-alignment-raw.json"), "utf8"));
    for (const segment of raw.segments) for (const phrase of segment.phrases) {
      phrase.text = phrase.text.replace("twelve", "12");
      for (const word of phrase.words) word.text = word.text.replace("twelve", "12");
    }
    await writeFile(path("active.json"), JSON.stringify(active));
    await writeFile(path("speech-alignment-raw.json"), JSON.stringify(raw));
    const numeric = shell.dependencies.numericSpeech;
    let state = await numeric.readNumericSpeech(input);
    assert.equal(state.status, "ready", JSON.stringify(state));
    if (state.status !== "ready") throw new Error("Missing numeric state");
    for (const entry of state.expressions) {
      const current = await numeric.readNumericSpeech(input);
      assert.equal(current.status, "ready");
      if (current.status !== "ready") throw new Error("Missing numeric state");
      const binding = entry.bindings["existing-audio"];
      assert.ok(binding, JSON.stringify(entry));
      const preview = await numeric.readNumericPronunciationPreview({ ...input, expressionId: entry.expression.expressionId, binding });
      assert.equal(preview.status, "ready", JSON.stringify(preview.status));
      const saved = await numeric.setNumericPronunciation({ ...input, expectedRevision: current.revision,
        expressionId: entry.expression.expressionId, binding, mode: "existing-audio", customText: "twelve",
        listeningConfirmed: true, actor: "fixture-operator" });
      assert.equal(saved.status, "saved", JSON.stringify(saved));
    }
    const refreshed = await shell.client.generateSubtitleTiming(shell.projectId, { alignmentMode: "reuse-current" });
    assert.equal(refreshed.status, "succeeded", JSON.stringify(refreshed));
    await shell.client.exportSubtitles(shell.projectId);
    const json = async (name: string) => JSON.parse(await readFile(path(name), "utf8"));
    const productionTiming = createProductionSpeechTimingReader({
      numericSpeechReader: numeric,
      narrationReader: { readCurrent: () => json("active.json") },
      audioHasher: { hash: async ({ audioArtifactRef }) => `sha256:${createHash("sha256").update(await readFile(join(projectPath, audioArtifactRef))).digest("hex")}` },
      timingStore: { readCurrent: () => json("speech-timing.json") },
      rawStore: { readRaw: () => json("speech-alignment-raw.json") },
    });
    const reader = createProductionTimelineRuntimeInputReader({ ...shell.dependencies,
      productionTiming, numericSpeechReader: numeric, createId: () => "fixture-read" });
    const sourcePaths = [path("numeric-speech.json"), path("speech-alignment-raw.json"),
      ...raw.segments.map((s: { audioArtifactRef: string }) => join(projectPath, s.audioArtifactRef))];
    const sourceBytes = () => Promise.all(sourcePaths.map(p => readFile(p)));
    return { ...shell, projectPath, path, input, reader, productionTiming, numeric, raw,
      sourceBytes, calls: () => [shell.audioCalls, shell.alignmentCalls] };
  } catch (error) { await shell.cleanup(); throw error; }
}
