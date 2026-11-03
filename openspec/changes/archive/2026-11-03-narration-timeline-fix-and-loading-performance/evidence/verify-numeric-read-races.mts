/** Isolated public-service acceptance smoke. No production workspace or provider. */
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createNumericSpeechService, numericSpeechDocumentPath } from "../../../../src/narration/numeric-speech-service.js";
import { activateNarration } from "../../../../src/narration/narration-activation.js";
import { createNarrationStateFixture } from "../../../../tests/09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";

let checks = 0;
for (const method of ["readNumericSpeech", "readCurrent"] as const) {
  for (const race of ["document", "script", "media", "timing", "activation", "absence-document", "absence-activation", "stable"] as const) {
    const root = await mkdtemp(join(tmpdir(), "numeric-read-race-"));
    try {
      const text = "1989";
      let source = { projectId: "race", projectPath: root, scriptApproval: createNarrationStateFixture().scriptApproval,
        segments: [{ segmentId: "s", text, audio: { segmentId: "s", approvedText: text, inputAudioHash: "audio", rawTimingHash: "raw", durationSeconds: 1,
          sourceWords: [{ wordId: "w", phraseId: "p", text, startSeconds: 0, endSeconds: .8 }],
          groups: [{ groupId: "g", displayText: text, approvedRange: { start: 0, end: 4 }, sourceWordIds: ["w"], sourcePhraseIds: ["p"], startSeconds: 0, endSeconds: .8 }] } }] };
      await writeFile(join(root, "project.json"), JSON.stringify({ projectId: source.projectId }));
      let hook = async () => {};
      let reads = 0, ids = 0;
      const service = createNumericSpeechService({ sourceReader: { readCurrent: async () => { reads++; await hook(); return structuredClone(source); } },
        previewAvailability: { verify: async () => true }, now: () => "2026-11-02T08:00:00Z", createId: () => `race-${++ids}` });
      const input = { projectId: source.projectId };
      const initial = await service.readNumericSpeech(input); assert.equal(initial.status, "ready");
      if (initial.status !== "ready") throw new Error(JSON.stringify(initial));
      const expression = initial.expressions[0];
      const saved = await service.setNumericPronunciation({ ...input, expectedRevision: 0, expressionId: expression.expression.expressionId,
        binding: expression.bindings["existing-audio"]!, mode: "existing-audio", customText: "nineteen eighty nine", interpretation: { numberMode: "year" },
        listeningConfirmed: true, actor: "acceptance" });
      assert.equal(saved.status, "saved");
      for (let journal = 0; journal < 3; journal++) {
        const result = await activateNarration(source, async () => ({ status: "generated" as const }));
        assert.equal(result.status, "generated");
      }
      const path = join(root, numericSpeechDocumentPath), original = await readFile(path);
      const absent = race.startsWith("absence-");
      if (absent) await rm(path);
      reads = 0;
      let racedBytes: Buffer | undefined;
      hook = async () => {
        if (reads !== 2) return;
        if (race === "document") {
          const doc = JSON.parse(original.toString());
          doc.history[0].spokenText = "thirteen"; // same claimed hash/revision
          racedBytes = Buffer.from(JSON.stringify(doc)); await writeFile(path, racedBytes);
        }
        if (race === "absence-document") { racedBytes = original; await writeFile(path, original); }
        if (race === "script") source = { ...source, scriptApproval: { ...source.scriptApproval, approvalId: "changed" } };
        if (race === "media" || race === "timing") source = { ...source, segments: source.segments.map(s => ({ ...s,
          audio: { ...s.audio, ...(race === "media" ? { inputAudioHash: "changed" } : { rawTimingHash: "changed" }) } })) };
        if (race === "activation" || race === "absence-activation") {
          // A whole completed transaction leaves active source files unchanged.
          const result = await activateNarration(source, async () => ({ status: "generated" as const }));
          assert.equal(result.status, "generated");
        }
      };
      const result = await service[method](input);
      assert.equal(result.status, race === "stable" ? "ready" : "blocked", `${method}/${race}: ${JSON.stringify(result)}`);
      assert.equal(reads, 2, `${method}/${race} must reread source`);
      if (!absent || racedBytes) assert.deepEqual(await readFile(path), racedBytes ?? original);
      else await assert.rejects(readFile(path), { code: "ENOENT" });
      checks++;
      console.log(`${method}/${race}: ${result.status}; two source reads; document preserved`);
    } finally { await rm(root, { recursive: true, force: true }); }
  }
}
console.log(`${checks} public read race/absence checks passed; temporary workspaces removed`);
