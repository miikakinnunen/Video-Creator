import { expect, it } from "vitest";
import { prepareAcousticReferenceResolver, resolveAcousticReferenceGroups, type AcousticReferenceInput } from "../../src/timeline/numeric-acoustic-references.js";

function fixture(): AcousticReferenceInput {
  return { segmentId: "s", approvedText: "1989 then 1989", durationSeconds: 3, inputAudioHash: "audio", rawTimingHash: "raw",
    sourceWords: ["1989", "then", "1989"].map((text, i) => ({ wordId: `w${i}`, phraseId: "p", text, startSeconds: i, endSeconds: i + .8 })),
    groups: [0, 1, 2].map(i => ({ groupId: `g${i}`, displayText: ["1989", "then", "1989"][i], approvedRange: [{ start: 0, end: 4 }, { start: 5, end: 9 }, { start: 10, end: 14 }][i],
      sourceWordIds: [`w${i}`], sourcePhraseIds: ["p"], startSeconds: i, endSeconds: i + .8 })) };
}
it("reuses original evidence without combining selected-expression authorities", () => {
  const input = fixture(); let visits = 0;
  for (const word of input.sourceWords) { const text = word.text; Object.defineProperty(word, "text", { enumerable: true, get: () => { visits++; return text; } }); }
  const prepared = prepareAcousticReferenceResolver(input);
  const empty = prepared.resolve();
  expect(empty).toEqual(resolveAcousticReferenceGroups(input));
  if (empty.status !== "blocked") throw new Error("Expected pronunciation review");
  const expression = empty.issues.find(i => i.groupId === "g0")!;
  const authority = { schemaVersion: 1 as const, policy: NUMERIC_SPEECH_POLICY, kind: "existing-audio-choice" as const,
    expressionId: expression.expressionId!, bindingHash: prepared.bindingFor("g0"), authorityId: "decision", revision: 1,
    listeningConfirmed: true as const, spokenText: "nineteen eighty nine", interpretation: { numberMode: "year" as const } };
  for (const override of [[], [authority], [{ ...authority, spokenText: "thirteen" }], [{ ...authority, bindingHash: "tampered" }]]) {
    const expected = resolveAcousticReferenceGroups({ ...input, authorities: override });
    const before = visits;
    expect(prepared.resolve(override)).toEqual(expected);
    expect(visits).toBe(before);
  }
});
import { NUMERIC_SPEECH_POLICY } from "../../src/shared/numeric-speech.js";

import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createNumericSpeechService, numericSpeechDocumentPath } from "../../src/narration/numeric-speech-service.js";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { canonicalIdentity } from "../../src/visual-materialization/scene-image-authority.js";
import { hashText } from "../../src/schemas/manifest-serialization.js";
it("replays replaced/revoked choices locally and independently rejects rehashed historical corruption", async () => {
  const root = await mkdtemp(join(tmpdir(), "numeric-recorded-reuse-"));
  try {
    const audio = fixture();
    let source = { projectId: "history", projectPath: root, scriptApproval: createNarrationStateFixture().scriptApproval,
      segments: [{ segmentId: "s", text: audio.approvedText, audio }] };
    await writeFile(join(root, "project.json"), JSON.stringify({ projectId: source.projectId }));
    let count = 0;
    const service = createNumericSpeechService({ sourceReader: { readCurrent: async () => structuredClone(source) },
      previewAvailability: { verify: async () => true }, now: () => "2026-11-02T08:00:00Z", createId: () => `decision-${++count}` });
    const input = { projectId: source.projectId };
    for (const index of [0, 0, 1]) {
      const state = await service.readNumericSpeech(input);
      if (state.status !== "ready") throw new Error(JSON.stringify(state));
      const e = state.expressions[index];
      expect(await service.setNumericPronunciation({ ...input, expectedRevision: state.revision, expressionId: e.expression.expressionId,
        binding: e.bindings["existing-audio"]!, mode: "existing-audio", customText: "nineteen eighty nine", interpretation: { numberMode: "year" },
        listeningConfirmed: true, actor: "test" })).toMatchObject({ status: "saved" });
    }
    const state = await service.readNumericSpeech(input);
    if (state.status !== "ready") throw new Error(JSON.stringify(state));
    expect(await service.revokeNumericPronunciation({ ...input, expectedRevision: state.revision, expressionId: state.expressions[0].expression.expressionId,
      binding: state.decisions[0].revokeBinding!, actor: "test", reason: "Review again" })).toMatchObject({ status: "revoked" });
    const path = join(root, numericSpeechDocumentPath), original = await readFile(path);
    expect(await service.readCurrent(input)).toMatchObject({ status: "ready" });
    // Change current original evidence, then add a choice: old recorded evidence
    // remains independently replayable rather than borrowing current preparation.
    source = { ...source, segments: source.segments.map(s => ({ ...s, audio: { ...s.audio, rawTimingHash: "new-raw" } })) };
    const changed = await service.readNumericSpeech(input);
    expect(changed.status).toBe("ready");
    if (changed.status !== "ready") return;
    const e = changed.expressions[1];
    expect(await service.setNumericPronunciation({ ...input, expectedRevision: changed.revision, expressionId: e.expression.expressionId,
      binding: e.bindings["existing-audio"]!, mode: "existing-audio", customText: "nineteen eighty nine", interpretation: { numberMode: "year" },
      listeningConfirmed: true, actor: "test" })).toMatchObject({ status: "saved" });
    expect(await service.readCurrent(input)).toMatchObject({ status: "ready" });
    for (const corrupt of ["listening", "reference", "meaning", "support", "revision", "chain"]) {
      const doc = JSON.parse(original.toString());
      const d = doc.history[0]; // replaced history must still be validated
      if (corrupt === "listening") d.listeningConfirmed = false;
      if (corrupt === "reference") d.referenceBinding = "tampered";
      if (corrupt === "meaning") d.spokenText = "thirteen";
      if (corrupt === "support") d.source.audio.sourceWords[0].wordId = "changed";
      if (corrupt === "revision") d.revision = 99;
      for (let i = 0; i < doc.history.length; i++) {
        const event = doc.history[i];
        if (i) event.previousHash = doc.history[i - 1].hash;
        if (corrupt === "chain" && i === 1) event.previousHash = "wrong";
        const { hash: _, ...body } = event; event.hash = hashText(canonicalIdentity(body));
      }
      const { hash: _, ...body } = doc; doc.hash = hashText(canonicalIdentity(body));
      const bytes = JSON.stringify(doc); await writeFile(path, bytes);
      expect(await service.readNumericSpeech(input), corrupt).toMatchObject({ status: "blocked" });
      expect(await readFile(path, "utf8")).toBe(bytes);
    }
  } finally { await rm(root, { recursive: true, force: true }); }
});
