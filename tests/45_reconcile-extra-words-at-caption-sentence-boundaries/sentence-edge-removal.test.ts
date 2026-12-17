import { expect, it } from "vitest";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { reconcileScriptSpeechTimingV3 } from "../../src/narration/script-word-reconciliation-v3.js";
import { hashSpeechTiming, serializeSpeechTiming } from "../../src/narration/speech-timing.js";
import { approvedSegments, measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";
import { longSection } from "../44_match-long-narration-sections/fixtures.js";

const firstSentence = "The watchers descended near humanity.";
const nextSentence = "Azazel reveals metalworking, weapons, ornaments publicly.";
const measuredSentence = "Azazel reveals metalworking,|weapons, ornaments publicly.";
const edgePolicy = { inferSentenceBreaks: true, removeSentenceEdgeExtraWords: true };

function measuredGroups(text: string) {
  const timing = measuredTiming(text);
  const [segment] = timing.segments;
  const [phrase] = segment.phrases;
  return { ...timing, segments: [{ ...segment, phrases: [{
    ...phrase, text: phrase.text.replaceAll("|", " "),
    words: phrase.words!.map(word => ({ ...word, text: word.text.replaceAll("|", " ") })),
  }] }] };
}

it("omits a measured extra word before a sentence and finds four independent anchors around an exact shared measurement", () => {
  const timing = measuredGroups(`${firstSentence} As ${measuredSentence}`);
  const approved = `${firstSentence} ${nextSentence}`;
  const result = reconcileScriptSpeechTimingV3({ timing, approvedSegments: approvedSegments(approved) }, edgePolicy);

  expect(result).toMatchObject({
    status: "resolved",
    timing: { reconciliation: { replacements: [{
      position: "sentence-start",
      beforeAnchors: [],
      afterAnchors: [{ wordId: "w6" }, { wordId: "w7" }, { wordId: "w9" }, { wordId: "w10" }],
      sentenceEnvelope: { sourcePhraseIds: ["p"], startSeconds: 2.5, endSeconds: 5.3 },
    }] } },
  });
  if (result.status !== "resolved") return;
  const retained = result.effectiveSegments![0].units.find(unit => unit.text === "Azazel");
  expect(retained).toMatchObject({ startSeconds: 3, sourceWordIds: ["w6"] });
  expect(result.effectiveSegments![0].units.flatMap(unit => unit.sourceWordIds)).not.toContain("w5");
});

it.each([
  { position: "sentence-start", approved: `${nextSentence} ${firstSentence}`,
    recognized: `As ${measuredSentence} ${firstSentence}`, token: 0, startSeconds: 0, endSeconds: 2.8, wordId: "w0", side: "afterAnchors" as const },
  { position: "sentence-end", approved: `${firstSentence} ${nextSentence}`,
    recognized: `${firstSentence} ${measuredSentence.slice(0, -1)} As`,
    token: 11, startSeconds: 2.5, endSeconds: 5.3, wordId: "w10", side: "beforeAnchors" as const },
])("uses the original section boundary for a $position removal", row => {
  const result = reconcileScriptSpeechTimingV3({
    timing: measuredGroups(row.recognized), approvedSegments: approvedSegments(row.approved),
  }, edgePolicy);

  expect(result).toMatchObject({ status: "resolved", timing: { reconciliation: { replacements: [{
    position: row.position, approvedRange: { tokenStart: row.token, tokenEnd: row.token },
    sourceWordIds: [row.wordId], sentenceEnvelope: { startSeconds: row.startSeconds, endSeconds: row.endSeconds },
  }] } } });
  if (result.status !== "resolved" || result.timing.reconciliation?.schemaVersion !== 2) return;
  expect(result.timing.reconciliation.replacements[0][row.side]).toHaveLength(4);
});

it("uses original sentence bounds and independent anchors in windowed correspondence", () => {
  const { words } = longSection();
  const split = 360;
  const before = words.slice(0, split).join(" ");
  const after = words.slice(split).join(" ");
  const result = reconcileScriptSpeechTimingV3({
    timing: measuredGroups(`${before} As ${measuredSentence} ${after}`),
    approvedSegments: approvedSegments(`${before} ${nextSentence} ${after}`),
  }, { ...edgePolicy, windowed: true });

  expect(result).toMatchObject({ status: "resolved", timing: { reconciliation: {
    windowedCorrespondence: { sections: [{ segmentId: "s" }] },
    replacements: [{
      position: "sentence-start", approvedRange: { tokenStart: split, tokenEnd: split },
      sourceWordIds: [`w${split}`], afterAnchors: [1, 2, 4, 5].map(offset => ({ wordId: `w${split + offset}` })),
      sentenceEnvelope: { startSeconds: split * .5, endSeconds: (split + 5) * .5 + .3 },
    }],
  } } });
});

it.each([
  { name: "repeated placement", approved: `${nextSentence} ${nextSentence}`, recognized: `As ${measuredSentence} ${measuredSentence}` },
  { name: "only two independent anchors", approved: "Azazel reveals metalworking, weapons.", recognized: "As Azazel reveals metalworking,|weapons." },
  { name: "anchors outside the lexical window", approved: "Azazel reveals bronze mirrors iron swords wooden shields ornaments publicly.",
    recognized: "As Azazel reveals bronze|mirrors|iron|swords|wooden|shields ornaments publicly." },
  { name: "partial shared context", approved: nextSentence, recognized: "As Azazel reveals metalworking,|shields, ornaments publicly." },
  { name: "conflicting punctuation inside the sentence", approved: nextSentence, recognized: "As Azazel reveals. metalworking,|weapons, ornaments publicly." },
  { name: "unsupported internal break", approved: nextSentence, prefix: firstSentence.slice(0, -1) + ",", recognized: `As ${measuredSentence}` },
  { name: "shared conflict measurement", approved: nextSentence, recognized: "As|Azazel reveals metalworking, weapons, ornaments publicly." },
  { name: "protected number", approved: nextSentence, recognized: `Twelve ${measuredSentence}` },
  { name: "protected negation", approved: nextSentence, recognized: `Never ${measuredSentence}` },
  { name: "reviewed spelling in place of exact context", approved: "Azazel reveals photoelectric devices and ornaments.",
    recognized: "As Azazel reveals photo|electric devices and ornaments." },
])("leaves an unresolved extra word with $name", row => {
  const result = reconcileScriptSpeechTimingV3({
    timing: measuredGroups(`${row.prefix ?? firstSentence} ${row.recognized}`),
    approvedSegments: approvedSegments(`${firstSentence} ${row.approved}`),
  }, edgePolicy);

  expect(result).toMatchObject({ status: "blocked", issues: [{
    conflict: { approvedRange: { tokenStart: 5, tokenEnd: 5 }, sourceWordIds: ["w5"] },
  }] });
});

it("keeps overlapping measurements ineligible for automatic removal", () => {
  const timing = measuredTiming(`${firstSentence} As ${nextSentence}`, .51);
  const result = reconcileScriptSpeechTimingV3({
    timing, approvedSegments: approvedSegments(`${firstSentence} ${nextSentence}`),
  }, edgePolicy);
  expect(result).toMatchObject({ status: "blocked", issues: [{ message: expect.stringContaining("Unsafe original timing structure") }] });
});

const historicalProofs = [
  { version: 3, windowed: false, hash: "fd446b7c3ac97d013a359c5a0212d5780e4d42ee6847f8880a07621752a0d64d" },
  { version: 4, windowed: false, hash: "35b128e2753cde50ad167b16ae7197c851430858cbc3af97e3453281e8f67c44" },
  { version: 3, windowed: true, hash: "582031b465b6011c7d1ae4ac1951d9275aad229070c61f1e4ed553e2cbe8201d" },
  { version: 4, windowed: true, hash: "7487069295e298a3bea9ffaab639d6eab56324579ed1158737bb505f74e40e42" },
];

it.each(historicalProofs)("preserves the historical algorithm $version proof identity (windowed: $windowed)", ({ version, windowed, hash }) => {
  const prefix = windowed ? `${longSection().words.join(" ")} ` : "";
  const input = {
    timing: measuredTiming(`${prefix}Azazel reveals extra metalworking weapons ornaments publicly.`),
    approvedSegments: approvedSegments(`${prefix}Azazel reveals metalworking weapons ornaments publicly.`),
    numericSpeech: version === 4 ? {} : undefined,
  };
  const generated = reconcileScriptSpeechTiming(input, { windowed });
  expect(generated).toMatchObject({ status: "resolved", timing: { reconciliation: { algorithmVersion: version } } });
  if (generated.status !== "resolved") return;
  expect(hashSpeechTiming(generated.timing)).toBe(`sha256:${hash}`);
  expect(generated.timing.reconciliation).not.toHaveProperty("policy.sentenceEdgeRemovalSupport");
  const stored = JSON.parse(serializeSpeechTiming(generated.timing));
  expect(resolveReconciledSpeechTiming({ ...input, timing: stored })).toEqual(generated);
});

it.each(historicalProofs)("replays and validates a marked algorithm $version removal (windowed: $windowed)", ({ version, windowed }) => {
  const words = windowed ? longSection().words : [];
  const prefix = words.length ? `${words.join(" ")} ` : "";
  const approved = `${prefix}${firstSentence} ${nextSentence}`;
  const input = {
    timing: measuredGroups(`${prefix}${firstSentence} As ${measuredSentence}`),
    approvedSegments: approvedSegments(approved),
    numericSpeech: version === 4 ? {} : undefined,
  };
  const boundary = words.length + 5;
  const character = approved.indexOf("Azazel");
  const generated = reconcileScriptSpeechTiming(input, { windowed });
  expect(generated).toMatchObject({ status: "resolved", timing: { reconciliation: {
    algorithmVersion: version,
    policy: { sentenceEdgeRemovalSupport: "original-measured-word-v1" },
    replacements: [{
      approvedRange: { tokenStart: boundary, tokenEnd: boundary, characterStart: character, characterEnd: character },
      approvedText: "", observedText: "As", sourceWordIds: [`w${boundary}`], sourcePhraseIds: ["p"],
      startSeconds: boundary * .5, endSeconds: boundary * .5 + .3, supportBasis: "measured-words",
    }],
  } } });
  if (generated.status !== "resolved") return;
  expect(generated.timing.segments).toEqual(input.timing.segments);
  const stored = JSON.parse(serializeSpeechTiming(generated.timing));
  if (windowed) expect(stored.reconciliation.windowedCorrespondence.sections).toHaveLength(1);
  expect(resolveReconciledSpeechTiming({ ...input, timing: stored })).toEqual(generated);

  const variants = {
    "omitted marker": (value: typeof stored) => { delete value.reconciliation.policy.sentenceEdgeRemovalSupport; },
    "unknown marker": (value: typeof stored) => { value.reconciliation.policy.sentenceEdgeRemovalSupport = "unknown"; },
    "removal text": (value: typeof stored) => { value.reconciliation.replacements[0].observedText = "extra"; },
    "word identity": (value: typeof stored) => { value.reconciliation.replacements[0].sourceWordIds[0] = "w0"; },
    "approved range": (value: typeof stored) => { value.reconciliation.replacements[0].approvedRange.characterStart--; },
    "measured interval": (value: typeof stored) => { value.reconciliation.replacements[0].endSeconds += .01; },
    "owner envelope": (value: typeof stored) => { value.reconciliation.replacements[0].sentenceEnvelope.startSeconds += .01; },
    "source recording": (value: typeof stored) => { value.segments[0].inputAudioHash = "sha256:changed"; },
  };
  for (const [label, change] of Object.entries(variants)) {
    const changed = structuredClone(stored);
    change(changed);
    expect(resolveReconciledSpeechTiming({ ...input, timing: changed }).status, label).toBe("blocked");
  }
  expect(resolveReconciledSpeechTiming({
    ...input, timing: stored, approvedSegments: approvedSegments(approved.replace("publicly", "privately")),
  }).status).toBe("blocked");
});
