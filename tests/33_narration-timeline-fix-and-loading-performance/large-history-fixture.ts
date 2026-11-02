import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { createNumericSpeechService, type NumericSpeechSource } from "../../src/narration/numeric-speech-service.js";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";

/** Service microbenchmark: large support plus replaced/revoked history. The
 * injected source/preview boundaries deliberately exclude real WAV/readiness I/O. */
export async function largeHistoryFixture(groupCount = 553) {
  const root = await mkdtemp(join(tmpdir(), "numeric-history-profile-"));
  try {
    const tokens = Array.from({ length: groupCount }, (_, i) => i === 270 ? "1989" : "word");
    const text = tokens.join(" ");
    let offset = 0;
    const sourceWords = tokens.map((text, i) => ({ wordId: `w${i}`, phraseId: `p${Math.floor(i / 12)}`,
      text, startSeconds: i * .1, endSeconds: i * .1 + .08 }));
    const groups = tokens.map((displayText, i) => {
      const start = offset; offset += displayText.length + 1;
      return { groupId: `g${i}`, displayText, approvedRange: { start, end: offset - 1 },
        sourceWordIds: [`w${i}`], sourcePhraseIds: [sourceWords[i].phraseId],
        startSeconds: sourceWords[i].startSeconds, endSeconds: sourceWords[i].endSeconds };
    });
    const source: NumericSpeechSource = { projectId: "profile", projectPath: root,
      scriptApproval: createNarrationStateFixture().scriptApproval,
      segments: [{ segmentId: "s", text, audio: { segmentId: "s", approvedText: text,
        inputAudioHash: `sha256:${"a".repeat(64)}`, rawTimingHash: `sha256:${"b".repeat(64)}`,
        durationSeconds: groupCount * .1, sourceWords, groups } }] };
    await writeFile(join(root, "project.json"), JSON.stringify({ projectId: source.projectId }));
    const service = createNumericSpeechService({ sourceReader: { readCurrent: async () => structuredClone(source) },
      previewAvailability: { verify: async () => true }, now: () => "2026-11-02T08:00:00Z", createId: randomUUID });
    const input = { projectId: source.projectId };
    // Real persistence creates four committed activation journals: repeated
    // selection, revoke and replacement, not a forged history envelope.
    for (let event = 0; event < 4; event++) {
      const state = await service.readNumericSpeech(input);
      assert.equal(state.status, "ready");
      if (state.status !== "ready") throw new Error(JSON.stringify(state));
      const expression = state.expressions[0];
      const result = event === 2
        ? await service.revokeNumericPronunciation({ ...input, expectedRevision: state.revision,
          expressionId: expression.expression.expressionId, binding: state.decisions[0].revokeBinding!, actor: "profiler", reason: "Review recording again" })
        : await service.setNumericPronunciation({ ...input, expectedRevision: state.revision,
          expressionId: expression.expression.expressionId, binding: expression.bindings["existing-audio"]!,
          mode: "existing-audio", customText: "nineteen eighty nine", interpretation: { numberMode: "year" },
          listeningConfirmed: true, actor: "profiler" });
      assert.ok(result.status === "saved" || result.status === "revoked", JSON.stringify(result));
    }
    const documentPath = join(root, "artifacts/narration/numeric-speech.json");
    return { service, source, input, root, documentPath,
      bytes: () => readFile(documentPath), cleanup: () => rm(root, { recursive: true, force: true }) };
  } catch (error) { await rm(root, { recursive: true, force: true }); throw error; }
}
