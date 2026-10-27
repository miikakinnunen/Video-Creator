import { describe, expect, it } from "vitest";
import { resolveAcousticReferenceGroups, type AcousticReferenceInput } from "../../src/timeline/numeric-acoustic-references.js";
import { numericCorrespondenceMatrix, numericRejectionMatrix } from "./numeric-acceptance-matrix.js";
import { parseNumericSpeech } from "../../src/shared/numeric-speech.js";

function input(approved: string, observed: string): AcousticReferenceInput {
  const words = observed.split(" ").map((text, i) => ({ wordId: `word-${i}`, phraseId: "phrase", text, startSeconds: i * .3, endSeconds: (i + 1) * .3 }));
  return { segmentId: "section", approvedText: approved, inputAudioHash: "sha256:audio", rawTimingHash: "sha256:raw",
    durationSeconds: words.length * .3, sourceWords: words,
    groups: [{ groupId: "whole", displayText: observed, approvedRange: { start: 0, end: approved.length },
      sourceWordIds: words.map(w => w.wordId), sourcePhraseIds: ["phrase"], startSeconds: 0, endSeconds: words.length * .3 }] };
}

function requireIssue(source: AcousticReferenceInput) {
  const result = resolveAcousticReferenceGroups(source);
  expect(result.status).toBe("blocked");
  if (result.status !== "blocked") throw new Error("Expected pronunciation review");
  return result.issues[0];
}

describe("versioned complete acoustic reference groups", () => {
  it.each(numericCorrespondenceMatrix)("uses an established counterpart with full unchanged support: $id", row => {
    const source = input(row.approved.text, row.observed.text), before = structuredClone(source);
    const result = resolveAcousticReferenceGroups(source);
    expect(result.status).toBe("resolved");
    if (result.status !== "resolved") throw new Error(JSON.stringify(result));
    const speech = row.direction === "display-to-speech" ? row.observed.text : row.approved.text;
    expect(result.groups).toEqual([expect.objectContaining({ referenceText: speech.replaceAll(".", "").toUpperCase(),
      displayText: row.observed.text, sourceWordIds: source.groups[0].sourceWordIds,
      sourcePhraseIds: ["phrase"], startSeconds: 0, endSeconds: source.durationSeconds, segmentId: "section" })]);
    expect(result.policy).toBe("numeric-acoustic-reference-v1");
    expect(result.authorityHash).toMatch(/^sha256:/);
    expect(source).toEqual(before);
  });

  it.each(numericRejectionMatrix)("never converts invalid syntax or changed semantics into speech: $id", row => {
    expect(resolveAcousticReferenceGroups(input(row.approved.text, row.observed?.text ?? row.approved.text)).status).toBe("blocked");
  });

  it.each(["12", "1989", "12.5%"])("does not use a synthesis default as evidence for %s", text => {
    expect(requireIssue(input(text, text))).toMatchObject({ code: "numeric-pronunciation-required", segmentId: "section", expression: text,
      range: { start: 0, end: text.length }, sourceWordIds: ["word-0"], startSeconds: 0, endSeconds: .3,
      expressionId: expect.any(String), bindingHash: expect.stringMatching(/^sha256:/) });
  });

  it("uses bound plans and listening choices without model execution; rejects conflicting current authorities", () => {
    const source = input("1989", "1989"), issue = requireIssue(source);
    const common = { schemaVersion: 1 as const, policy: "english-numeric-speech-v1" as const,
      expressionId: issue.expressionId!, bindingHash: issue.bindingHash, spokenText: "nineteen eighty nine",
      interpretation: { numberMode: "year" as const } };
    const plan = { ...common, kind: "speech-plan" as const, authorityId: "plan-hash" };
    const confirmed = { ...common, kind: "existing-audio-choice" as const, authorityId: "choice-1", revision: 1, listeningConfirmed: true as const };
    for (const authority of [plan, confirmed]) {
      const result = resolveAcousticReferenceGroups({ ...source, authorities: [authority] });
      expect(result.status).toBe("resolved");
      if (result.status === "resolved") expect(result.groups[0].referenceText).toBe("NINETEEN EIGHTY NINE");
    }
    expect(resolveAcousticReferenceGroups({ ...source, authorities: [plan, confirmed] }).status).toBe("resolved");
    expect(resolveAcousticReferenceGroups({ ...source, authorities: [plan, { ...confirmed, spokenText: "one thousand nine hundred eighty nine" }] })).toMatchObject({
      status: "blocked", issues: [expect.objectContaining({ code: "numeric-semantic-conflict" })],
    });
  });

  it("rejects stale bindings, changed values, unsupported versions and unconfirmed or new-synthesis intent", () => {
    const source = input("12", "12"), issue = requireIssue(source);
    const authority = { schemaVersion: 1 as const, policy: "english-numeric-speech-v1" as const,
      expressionId: issue.expressionId!, bindingHash: issue.bindingHash, spokenText: "twelve",
      kind: "existing-audio-choice" as const, authorityId: "choice", revision: 1, listeningConfirmed: true as const };
    for (const invalid of [{ ...authority, bindingHash: "stale" }, { ...authority, spokenText: "thirteen" },
      { ...authority, schemaVersion: 2 }, { ...authority, listeningConfirmed: false }, { ...authority, kind: "new-synthesis-choice" }]) {
      expect(resolveAcousticReferenceGroups({ ...source, authorities: [invalid as typeof authority] }).status).toBe("blocked");
    }
    expect(resolveAcousticReferenceGroups({ ...source, inputAudioHash: "new-audio", authorities: [authority] }).status).toBe("blocked");
    expect(resolveAcousticReferenceGroups({ ...source, rawTimingHash: "new-raw", authorities: [authority] }).status).toBe("blocked");
  });

  it("does not override a spoken counterpart with a conflicting selected reading", () => {
    const digitSource = input("1989", "1989"), issue = requireIssue(digitSource);
    const source = input("1989", "nineteen eighty nine");
    const current = resolveAcousticReferenceGroups(source);
    expect(current.status).toBe("resolved");
    if (current.status !== "resolved") throw new Error(JSON.stringify(current));
    const authority = { schemaVersion: 1 as const, policy: "english-numeric-speech-v1" as const, kind: "speech-plan" as const,
      authorityId: "plan", expressionId: issue.expressionId!, bindingHash: current.groups[0].bindingHash, spokenText: "one thousand nine hundred eighty nine" };
    expect(resolveAcousticReferenceGroups({ ...source, authorities: [authority] }).status).toBe("blocked");
  });

  it("rejects partial, reordered, duplicated or fabricated source support", () => {
    const source = input("twelve", "twelve"), group = source.groups[0];
    for (const invalid of [{ ...group, sourceWordIds: [] }, { ...group, sourceWordIds: ["missing"] },
      { ...group, endSeconds: .2 }, { ...group, startSeconds: NaN }, { ...group, approvedRange: { start: 0, end: 3 } }]) {
      expect(resolveAcousticReferenceGroups({ ...source, groups: [invalid] }).status).toBe("blocked");
    }
    expect(resolveAcousticReferenceGroups({ ...source, groups: [group, group] }).status).toBe("blocked");
  });

  it("shares accent/alphabet handling and blocks unsupported scripts without stripping speech", () => {
    expect(resolveAcousticReferenceGroups(input("Schrödinger", "Schrodinger"))).toMatchObject({ status: "resolved", groups: [expect.objectContaining({ referenceText: "SCHRODINGER" })] });
    expect(resolveAcousticReferenceGroups(input("Schro\u0308dinger", "Schrodinger"))).toMatchObject({ status: "resolved", groups: [expect.objectContaining({ referenceText: "SCHRODINGER" })] });
    expect(resolveAcousticReferenceGroups(input("東京", "東京"))).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ segmentId: "section", expression: "東京" })] });
  });

  it("binds repeated numbers separately and retains complete multiword ownership", () => {
    const source = input("12 then 12", "12 then 12");
    const split = { ...source, groups: source.sourceWords.map((w, i) => ({ groupId: w.wordId, displayText: w.text,
      approvedRange: [{ start: 0, end: 2 }, { start: 3, end: 7 }, { start: 8, end: 10 }][i],
      sourceWordIds: [w.wordId], sourcePhraseIds: [w.phraseId], startSeconds: w.startSeconds, endSeconds: w.endSeconds })) };
    const unresolved = resolveAcousticReferenceGroups(split);
    expect(unresolved.status).toBe("blocked");
    if (unresolved.status !== "blocked") return;
    expect(unresolved.issues).toHaveLength(2);
    const authorities = unresolved.issues.map((issue, i) => ({ schemaVersion: 1 as const, policy: "english-numeric-speech-v1" as const,
      kind: "speech-plan" as const, authorityId: `plan-${i}`, expressionId: issue.expressionId!, bindingHash: issue.bindingHash, spokenText: "twelve" }));
    expect(resolveAcousticReferenceGroups({ ...split, authorities })).toMatchObject({ status: "resolved", groups: [
      expect.objectContaining({ referenceText: "TWELVE", sourceWordIds: ["word-0"] }),
      expect.objectContaining({ referenceText: "THEN", sourceWordIds: ["word-1"] }),
      expect.objectContaining({ referenceText: "TWELVE", sourceWordIds: ["word-2"] }),
    ] });
    expect(resolveAcousticReferenceGroups({ ...split, authorities: [authorities[0], { ...authorities[1], expressionId: authorities[0].expressionId }] }).status).toBe("blocked");
    const bundled = input("12.5%", "twelve point five percent");
    const resolved = resolveAcousticReferenceGroups(bundled);
    expect(resolved).toMatchObject({ status: "resolved", groups: [expect.objectContaining({ sourceWordIds: ["word-0", "word-1", "word-2", "word-3"], endSeconds: 1.2 })] });
    expect(resolveAcousticReferenceGroups({ ...bundled, groups: [{ ...bundled.groups[0], sourceWordIds: ["word-0", "word-2", "word-1", "word-3"] }] }).status).toBe("blocked");
  });

  it("retains recognition-only removals and positive approved gap support", () => {
    const source = input("We saw stars", "We saw extra stars");
    const ranges = [{ start: 0, end: 2 }, { start: 3, end: 6 }, { start: 7, end: 7 }, { start: 7, end: 12 }];
    const groups = source.sourceWords.map((w, i) => ({ groupId: w.wordId, displayText: w.text, approvedRange: ranges[i],
      sourceWordIds: [w.wordId], sourcePhraseIds: [w.phraseId], startSeconds: w.startSeconds, endSeconds: w.endSeconds,
      ...(i === 2 ? { supportKind: "removed" as const } : {}) }));
    expect(resolveAcousticReferenceGroups({ ...source, groups })).toMatchObject({ status: "resolved", groups: [
      expect.objectContaining({ referenceText: "WE" }), expect.objectContaining({ referenceText: "SAW" }),
      expect.objectContaining({ referenceText: "EXTRA", sourceWordIds: ["word-2"] }), expect.objectContaining({ referenceText: "STARS" }),
    ] });
    const gap = { segmentId: "section", approvedText: "a star", durationSeconds: 1, inputAudioHash: "audio", rawTimingHash: "raw",
      sourceWords: [{ wordId: "star", phraseId: "phrase", text: "star", startSeconds: .4, endSeconds: 1 }], groups: [
        { groupId: "article", displayText: "a", approvedRange: { start: 0, end: 1 }, sourceWordIds: [], sourcePhraseIds: ["phrase"], startSeconds: .1, endSeconds: .4, supportKind: "approved-gap" as const },
        { groupId: "star", displayText: "star", approvedRange: { start: 2, end: 6 }, sourceWordIds: ["star"], sourcePhraseIds: ["phrase"], startSeconds: .4, endSeconds: 1 },
      ] };
    expect(resolveAcousticReferenceGroups(gap).status).toBe("resolved");
    expect(resolveAcousticReferenceGroups({ ...gap, groups: [{ ...gap.groups[0], endSeconds: .5 }, gap.groups[1]] }).status).toBe("blocked");
  });

  it("rejects duplicate group identities and lost outer measured support", () => {
    const source = input("bright star", "bright star");
    const overlapping = { ...source, sourceWords: [{ ...source.sourceWords[0], endSeconds: .8 }, source.sourceWords[1]], durationSeconds: 1 };
    expect(resolveAcousticReferenceGroups(overlapping).status).toBe("blocked");
    const groups = source.sourceWords.map((w, i) => ({ groupId: "duplicated", displayText: w.text,
      approvedRange: i === 0 ? { start: 0, end: 6 } : { start: 7, end: 11 }, sourceWordIds: [w.wordId], sourcePhraseIds: [w.phraseId], startSeconds: w.startSeconds, endSeconds: w.endSeconds }));
    expect(resolveAcousticReferenceGroups({ ...source, groups }).status).toBe("blocked");
  });

  it("consumes bounded candidate results as review evidence and rejects stale or partial candidate sets", () => {
    const source = input("12", "12"), issue = requireIssue(source);
    const expression = parseNumericSpeech("12", { policy: "english-numeric-speech-v1", sourceId: "section" }).expressions[0];
    if (expression.status !== "parsed") throw new Error("Expected twelve candidates");
    const evidence = { policy: "numeric-lexical-candidates-v1" as const, expressionId: issue.expressionId!, bindingHash: issue.bindingHash,
      candidates: expression.readings.map((r, i) => ({ readingId: r.readingId, spokenText: r.spokenText,
        crops: [.1, .18].map(paddingSeconds => ({ paddingSeconds, startSeconds: 0, endSeconds: .3,
          characterProbabilities: Array(r.spokenText.replaceAll(" ", "").length).fill(i === 0 ? .99 : .1) })) })) };
    const result = resolveAcousticReferenceGroups({ ...source, candidateEvidence: [evidence] });
    expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "numeric-pronunciation-required", message: expect.stringContaining("unqualified-family") })] });
    expect(resolveAcousticReferenceGroups({ ...source, candidateEvidence: [{ ...evidence, bindingHash: "stale" }] })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "numeric-choice-stale" })]) });
    expect(resolveAcousticReferenceGroups({ ...source, candidateEvidence: [{ ...evidence, candidates: evidence.candidates.slice(0, 1) }] })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "numeric-choice-stale" })]) });
  });
});
