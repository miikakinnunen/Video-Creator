import { createHash } from "node:crypto";
import { vi } from "vitest";
import type { AcousticReferenceInput } from "../../../src/timeline/numeric-acoustic-references.js";

export function referenceInput(count = 8): AcousticReferenceInput {
  return { segmentId: "s", approvedText: Array(count).fill("word").join(" "), inputAudioHash: "audio", rawTimingHash: "raw", durationSeconds: count,
    sourceWords: Array.from({ length: count }, (_, i) => ({ wordId: `w${i}`, phraseId: "p", text: "word", startSeconds: i, endSeconds: i + .8 })),
    groups: Array.from({ length: count }, (_, i) => ({ groupId: `g${i}`, displayText: "word", approvedRange: { start: i * 5, end: i * 5 + 4 },
      sourceWordIds: [`w${i}`], sourcePhraseIds: ["p"], startSeconds: i, endSeconds: i + .8 })) };
}

/** Observe real crypto work without replacing hashes or application modules. */
export function observeHashes() {
  const prototype = Object.getPrototypeOf(createHash("sha256"));
  const original = prototype.update;
  const values: (string | Buffer)[] = [];
  vi.spyOn(prototype, "update").mockImplementation(function (this: unknown, value: unknown, ...args: unknown[]) {
    if (typeof value === "string" || Buffer.isBuffer(value)) values.push(value);
    return original.call(this, value, ...args);
  });
  return { values, bindings: () => values.filter(v => typeof v === "string" && v.includes('"sourceWords":') && v.includes('"groupId":')).length };
}
