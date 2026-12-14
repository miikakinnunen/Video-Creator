import { randomUUID } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { hashText } from "../../src/schemas/manifest-serialization.js";
import { canonicalIdentity } from "../../src/visual-materialization/scene-image-authority.js";
import {
  createNumericSpeechService,
  numericSpeechDocumentPath,
  type NumericSpeechPreparationSource,
  type NumericSpeechReviewBatchInput,
  type NumericSpeechReviewItem,
} from "../../src/narration/numeric-speech-service.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech, reviewRejectedNumericPhrase } from "../../src/shared/numeric-speech.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";

const roots: string[] = [];
const now = () => "2026-12-14T06:00:00Z";
const text = "They counted fifty-two seven-day weeks. At that point the account changes. The first seven weeks were quiet.";
const options = { policy: NUMERIC_SPEECH_POLICY, sourceId: "script-hook" } as const;

afterEach(async () => { await Promise.all(roots.splice(0).map(root => rm(root, { force: true, recursive: true }))); });

async function fixture(sectionText = text) {
  const root = await mkdtemp(join(tmpdir(), "numeric-review-batch-"));
  roots.push(root);
  const workspace = createWorkspaceService({ workspaceRoot: root, idGenerator: randomUUID, now });
  const project = await workspace.createProject({ source: { kind: "topic", value: "Batched pronunciation review" } });
  const approval = createNarrationStateFixture().scriptApproval;
  let source: NumericSpeechPreparationSource = {
    projectId: project.projectId, projectPath: project.projectPath,
    artifactId: approval.artifactId, artifactVersion: approval.artifactVersion,
    artifactHash: hashText(sectionText), artifactSetHash: hashText("editorial bundle"),
    segments: [{ segmentId: options.sourceId, text: sectionText }],
  };
  let beforeRead = async () => {};
  const service = () => createNumericSpeechService({ now, createId: randomUUID, sourceReader: {
    async readPreparation() { await beforeRead(); return structuredClone(source); },
    async readCurrent() {
      if (!source.scriptApproval) throw new Error("Script approval is pending.");
      return { projectId: source.projectId, projectPath: source.projectPath, scriptApproval: source.scriptApproval, segments: source.segments };
    },
  } });
  const { projectId } = project;
  const path = join(project.projectPath, numericSpeechDocumentPath);
  const request = async (items: readonly NumericSpeechReviewItem[], mutationId = randomUUID()): Promise<NumericSpeechReviewBatchInput> => {
    const current = await service().readNumericSpeechPreparation({ projectId });
    if (current.status !== "ready") throw new Error(JSON.stringify(current));
    return { projectId, actor: "operator", expectedRevision: current.revision, snapshotToken: current.snapshot.snapshotToken, mutationId, items };
  };
  return { service, request, projectId, path, manifestPath: join(project.projectPath, "project.json"),
    onRead(hook: () => Promise<void>) { beforeRead = hook; },
    edit() { source = { ...source, artifactVersion: source.artifactVersion + 1, artifactSetHash: hashText("successor") }; },
    replaceSections(segments: NumericSpeechPreparationSource["segments"]) {
      source = { ...source, segments, scriptApproval: undefined, artifactVersion: source.artifactVersion + 1,
        artifactHash: hashText(JSON.stringify(segments)), artifactSetHash: hashText(JSON.stringify([source.artifactVersion, segments])) };
    },
    approve(approvalId = approval.approvalId) {
      source = { ...source, scriptApproval: { ...approval, approvalId, artifactVersion: source.artifactVersion, artifactHash: source.artifactHash } };
    },
  };
}

function item(sectionText: string, rejected: string, index = 0): NumericSpeechReviewItem {
  const expression = parseNumericSpeech(sectionText, options).expressions.filter(row => row.text === rejected)[index];
  if (!expression) throw new Error(`Missing fixture occurrence: ${rejected}`);
  const { expressionId } = expression;
  const base = { segmentId: options.sourceId, expressionId };
  if (rejected.toLowerCase() === "point")
    return { ...base, choice: { kind: "wording", wording: { kind: "as-written" } } };
  const reviewed = reviewRejectedNumericPhrase({ text: sectionText, options, expressionId });
  if (reviewed.status !== "ready" || !reviewed.suggestion) throw new Error("Missing fixture suggestion");
  const { range, grouping } = reviewed.suggestion;
  return { ...base, choice: { kind: "grouped", range, grouping } };
}

describe("atomic new-synthesis review batches", () => {
  it("commits grouped and legacy wording together while pending, returns unsubmitted blockers, and survives restart", async () => {
    const f = await fixture();
    const request = await f.request([item(text, "fifty-two seven"), item(text, "point")]);
    const result = await f.service().saveNumericSpeechReviewBatch(request);
    expect(result).toMatchObject({ status: "saved", committedRevision: 2, state: {
      revision: 2, snapshot: { approval: "pending" },
      unresolved: [{ segmentId: "script-hook", expression: { text: "first seven" } }],
    }, decisions: [
      { revision: 1, spokenText: "fifty-two seven-day weeks" },
      { revision: 2, spokenText: "point" },
    ] });
    const committed = await readFile(f.path);
    const reloaded = await f.service().readNumericSpeechPreparation({ projectId: f.projectId });
    expect(reloaded).toMatchObject({ status: "ready", revision: 2, unresolved: [{ expression: { text: "first seven" } }] });
    expect(await f.service().readCurrent({ projectId: f.projectId })).toMatchObject({ status: "blocked" });
    expect(await f.service().saveNumericSpeechReviewBatch(request)).toMatchObject({ status: "saved", committedRevision: 2, state: { revision: 2 } });
    expect(await readFile(f.path)).toEqual(committed);
  });

  it("rejects a mixed batch with an invalid choice or duplicate occurrence and keeps prior bytes", async () => {
    const f = await fixture();
    const point = item(text, "point");
    expect(await f.service().saveNumericSpeechReviewBatch(await f.request([point]))).toMatchObject({ status: "saved" });
    const before = await readFile(f.path);
    const grouping = item(text, "fifty-two seven");
    const ordinal = item(text, "first seven");
    const invalid = { ...ordinal, choice: { kind: "wording", wording: { kind: "spoken", text: "first eight weeks" } } } as const;
    expect(await f.service().saveNumericSpeechReviewBatch(await f.request([grouping, invalid]))).toMatchObject({
      status: "blocked", issues: [expect.objectContaining({ expressionId: invalid.expressionId, segmentId: invalid.segmentId })],
    });
    expect(await f.service().saveNumericSpeechReviewBatch(await f.request([grouping, grouping]))).toMatchObject({
      status: "blocked", issues: [expect.objectContaining({ expressionId: grouping.expressionId })],
    });
    expect(await readFile(f.path)).toEqual(before);
  });

  it("rejects an old snapshot, revision, or mutation ID used with a different payload", async () => {
    const f = await fixture();
    const point = item(text, "point");
    const request = await f.request([point]);
    f.edit();
    expect(await f.service().saveNumericSpeechReviewBatch(request)).toMatchObject({ status: "blocked", reason: "conflict" });
    const fresh = await f.request([point]);
    const competing = await f.request([item(text, "first seven")]);
    expect(await f.service().saveNumericSpeechReviewBatch(fresh)).toMatchObject({ status: "saved" });
    expect(await f.service().saveNumericSpeechReviewBatch(competing)).toMatchObject({ status: "blocked", reason: "conflict" });
    expect(await f.service().saveNumericSpeechReviewBatch({ ...fresh, items: competing.items })).toMatchObject({ status: "blocked", reason: "conflict" });
  });

  it.each([2, 4])("retains prior bytes if the source changes at read %i during activation", async raceRead => {
    const f = await fixture();
    const initial = await f.request([item(text, "point")]);
    expect(await f.service().saveNumericSpeechReviewBatch(initial)).toMatchObject({ status: "saved" });
    const before = await readFile(f.path);
    const request = await f.request([item(text, "fifty-two seven"), item(text, "first seven")]);
    let reads = 0;
    f.onRead(async () => { if (++reads === raceRead) f.edit(); });
    expect(await f.service().saveNumericSpeechReviewBatch(request)).toMatchObject({ status: "blocked", reason: "conflict" });
    expect(await readFile(f.path)).toEqual(before);
    expect(await f.service().readNumericSpeechPreparation({ projectId: f.projectId })).toMatchObject({ status: "ready", revision: 1 });
  });

  it("rolls back a published batch and preserves an independent editorial manifest write", async () => {
    const f = await fixture();
    expect(await f.service().saveNumericSpeechReviewBatch(await f.request([item(text, "point")]))).toMatchObject({ status: "saved" });
    const before = await readFile(f.path);
    const manifest = JSON.parse((await readFile(f.manifestPath)).toString());
    const changed = Buffer.from(JSON.stringify({ ...manifest, updatedAt: "2026-12-14T06:01:00Z" }));
    const request = await f.request([item(text, "fifty-two seven")]);
    let reads = 0;
    f.onRead(async () => {
      if (++reads !== 4) return;
      expect(await readFile(f.path)).not.toEqual(before);
      await writeFile(f.manifestPath, changed);
      f.edit();
    });
    expect(await f.service().saveNumericSpeechReviewBatch(request)).toMatchObject({ status: "blocked", reason: "conflict" });
    expect(await readFile(f.path)).toEqual(before);
    expect(await readFile(f.manifestPath)).toEqual(changed);
  });

  it("commits only one of two concurrent requests based on the same revision", async () => {
    const f = await fixture();
    const first = await f.request([item(text, "point")]);
    const second = await f.request([item(text, "first seven")]);
    const outcomes = await Promise.all([
      f.service().saveNumericSpeechReviewBatch(first), f.service().saveNumericSpeechReviewBatch(second),
    ]);
    expect(outcomes.map(result => result.status).sort()).toEqual(["blocked", "saved"]);
    expect(await f.service().readNumericSpeechPreparation({ projectId: f.projectId })).toMatchObject({ status: "ready", revision: 1 });
  });

  it("returns current state when retrying a committed request after a newer decision superseded it", async () => {
    const f = await fixture();
    const point = item(text, "point");
    const request = await f.request([point]);
    expect(await f.service().saveNumericSpeechReviewBatch(request)).toMatchObject({ status: "saved", committedRevision: 1 });
    const changed = { ...point, choice: { kind: "wording", wording: { kind: "spoken", text: "Point" } } } as const;
    expect(await f.service().saveNumericSpeechReviewBatch(await f.request([changed]))).toMatchObject({ status: "saved", committedRevision: 2 });
    const before = await readFile(f.path);
    const replay = await f.service().saveNumericSpeechReviewBatch(request);
    expect(replay).toMatchObject({ status: "saved", committedRevision: 1, state: { revision: 2,
      decisions: [expect.objectContaining({ status: "saved", decision: expect.objectContaining({ spokenText: "Point" }) })],
    } });
    expect(await readFile(f.path)).toEqual(before);
  });

  it("stores a long same-section source once with multiple decisions and can retry after restart", async () => {
    const longText = "The account continues steadily. ".repeat(1100) + text;
    const f = await fixture(longText);
    const request = await f.request([item(longText, "fifty-two seven"), item(longText, "point"), item(longText, "first seven")]);
    expect(await f.service().saveNumericSpeechReviewBatch(request)).toMatchObject({ status: "saved", state: { unresolved: [] } });
    const bytes = await readFile(f.path);
    expect(bytes.length).toBeLessThan(Buffer.byteLength(longText) * 2);
    expect(await f.service().saveNumericSpeechReviewBatch(request)).toMatchObject({ status: "saved", committedRevision: 3 });
    expect(await readFile(f.path)).toEqual(bytes);
  });

  it("rejects a batch that would exceed the document byte bound", async () => {
    const oversizedText = "X".repeat(4 * 1024 * 1024) + ". At that point the account changes.";
    const f = await fixture(oversizedText);
    const request = await f.request([item(oversizedText, "point")]);
    expect(await f.service().saveNumericSpeechReviewBatch(request)).toMatchObject({ status: "blocked", reason: "unavailable",
      issues: [expect.objectContaining({ code: "numeric-storage-failed" })],
    });
    await expect(readFile(f.path)).rejects.toMatchObject({ code: "ENOENT" });
  }, 30_000);

  it("rejects tampered historical section evidence even with a recomputed envelope hash", async () => {
    const f = await fixture();
    const request = await f.request([item(text, "point"), item(text, "first seven")]);
    expect(await f.service().saveNumericSpeechReviewBatch(request)).toMatchObject({ status: "saved" });
    const { hash: _hash, ...base } = JSON.parse((await readFile(f.path)).toString());
    base.batches[0].source.segments[0].text = text.replace("first seven", "first eight");
    const tampered = Buffer.from(JSON.stringify({ ...base, hash: hashText(canonicalIdentity(base)) }));
    await writeFile(f.path, tampered);
    expect(await f.service().readNumericSpeechPreparation({ projectId: f.projectId })).toMatchObject({ status: "blocked", reason: "conflict" });
    expect(await f.service().saveNumericSpeechReviewBatch(request)).toMatchObject({ status: "blocked", reason: "conflict" });
    expect(await readFile(f.path)).toEqual(tampered);
  });

  it("accepts the existing single-item caller before and after writing a batch", async () => {
    const f = await fixture(text + " At this point nothing changes.");
    f.approve();
    const setPoint = async (index: number) => {
      const current = await f.service().readNumericSpeech({ projectId: f.projectId });
      if (current.status !== "ready") throw new Error(JSON.stringify(current));
      const row = current.expressions.filter(entry => entry.expression.text === "point")[index]!;
      return f.service().setNumericPronunciation({ projectId: f.projectId, expectedRevision: current.revision,
        binding: row.bindings["new-synthesis"], expressionId: row.expression.expressionId, actor: "old caller",
        mode: "new-synthesis", reviewedWording: { kind: "as-written" },
      });
    };
    expect(await setPoint(0)).toMatchObject({ status: "saved", revision: 1, decision: { schemaVersion: 2, spokenText: "point" } });
    const previous = JSON.parse((await readFile(f.path)).toString()).history[0];
    const request = await f.request([item(text + " At this point nothing changes.", "fifty-two seven")]);
    expect(await f.service().saveNumericSpeechReviewBatch(request)).toMatchObject({ status: "saved", committedRevision: 2 });
    expect(await setPoint(1)).toMatchObject({ status: "saved", revision: 3, decision: { schemaVersion: 2, spokenText: "point" } });
    expect(JSON.parse((await readFile(f.path)).toString()).history[0]).toEqual(previous);
    expect(await f.service().saveNumericSpeechReviewBatch(request)).toMatchObject({ status: "saved", committedRevision: 2, state: { revision: 3 } });
  });
});

describe("source-bound review continuity", () => {
  async function saveLegacyPoint(f: Awaited<ReturnType<typeof fixture>>, index = 0) {
    const current = await f.service().readNumericSpeech({ projectId: f.projectId });
    if (current.status !== "ready") throw new Error(JSON.stringify(current));
    const point = current.expressions.filter(row => row.expression.text === "point")[index]!;
    return f.service().setNumericPronunciation({ projectId: f.projectId, expectedRevision: current.revision,
      expressionId: point.expression.expressionId, binding: point.bindings["new-synthesis"],
      mode: "new-synthesis", reviewedWording: { kind: "as-written" }, actor: "old caller",
    });
  }

  it("rebinds legacy readings and grouped reviews to reapproval and uniquely shifted context without changing history", async () => {
    const content = "In 1989, the crew met. " + text;
    const f = await fixture(content);
    f.approve("original-approval");
    const current = await f.service().readNumericSpeech({ projectId: f.projectId });
    if (current.status !== "ready") throw new Error(JSON.stringify(current));
    const year = current.expressions.find(row => row.expression.text === "1989")!;
    expect(await f.service().setNumericPronunciation({ projectId: f.projectId, expectedRevision: 0,
      expressionId: year.expression.expressionId, binding: year.bindings["new-synthesis"], actor: "operator",
      mode: "new-synthesis", customText: "nineteen eighty nine", interpretation: { numberMode: "year" },
    })).toMatchObject({ status: "saved", decision: { schemaVersion: 1 } });
    expect(await saveLegacyPoint(f)).toMatchObject({ status: "saved", decision: { schemaVersion: 2 } });
    expect(await f.service().saveNumericSpeechReviewBatch(await f.request([item(content, "fifty-two seven")])))
      .toMatchObject({ status: "saved", committedRevision: 3 });
    const first = await f.service().readNumericSpeechPreparation({ projectId: f.projectId });
    if (first.status !== "ready") throw new Error(JSON.stringify(first));
    const before = await readFile(f.path);

    f.approve("replacement-approval");
    const reapproved = await f.service().readNumericSpeechPreparation({ projectId: f.projectId });
    const authority = await f.service().readCurrent({ projectId: f.projectId });
    expect(reapproved).toMatchObject({ status: "ready", decisions: [
      { status: "saved", decision: { schemaVersion: 1 } },
      { status: "saved", decision: { schemaVersion: 2 } },
      { status: "saved", decision: { schemaVersion: 3 } },
    ] });
    expect(authority).toMatchObject({ status: "ready", snapshot: { newSynthesisChoices: { "script-hook": [
      { expressionId: year.expression.expressionId, customText: "nineteen eighty nine", effectiveBinding: expect.any(String) },
      { reviewedWording: { kind: "as-written" }, effectiveBinding: expect.any(String) },
      { groupedPhrase: { spokenText: "fifty-two seven-day weeks" }, effectiveBinding: expect.any(String) },
    ] } } });
    if (reapproved.status !== "ready") throw new Error("Missing reapproved preparation");
    expect(reapproved.decisions[0].effective?.binding).not.toBe(first.decisions[0].effective?.binding);

    const shift = "The introduction was shortened. ";
    const shifted = shift + content;
    f.replaceSections([{ segmentId: options.sourceId, text: shifted }]);
    const shiftedPending = await f.service().readNumericSpeechPreparation({ projectId: f.projectId });
    expect(shiftedPending).toMatchObject({ status: "ready", snapshot: { approval: "pending" }, decisions: [
      { status: "saved", effective: { expression: { range: { start: shift.length + year.expression.range.start } } } },
      { status: "saved" }, { status: "saved" },
    ], unresolved: [{ expression: { text: "first seven" } }] });
    expect(await f.service().readCurrent({ projectId: f.projectId })).toMatchObject({ status: "blocked" });
    f.approve("approved-shift");
    const shiftedYear = parseNumericSpeech(shifted, options).expressions.find(row => row.text === "1989")!;
    expect(await f.service().readCurrent({ projectId: f.projectId })).toMatchObject({
      status: "ready", snapshot: { newSynthesisChoices: { "script-hook": [
        { expressionId: shiftedYear.expressionId, effectiveBinding: expect.any(String) },
        { reviewedWording: { kind: "as-written" } }, { groupedPhrase: { range: { start: shifted.indexOf("fifty-two") } } },
      ] } },
    });
    expect(await readFile(f.path)).toEqual(before);
  });

  it.each([
    ["changed context", text.replace("the account changes", "the account divides")],
    ["changed phrase", text.replace("that point", "that time")],
    ["duplicate ownership", text + " At that point the account changes."],
    ["moved section", text.replace("At that point the account changes. ", "")],
  ])("returns targeted recovery for %s and preserves unrelated groups", async (scenario, edited) => {
    const f = await fixture();
    f.approve();
    expect(await saveLegacyPoint(f)).toMatchObject({ status: "saved" });
    expect(await f.service().saveNumericSpeechReviewBatch(await f.request([item(text, "fifty-two seven")])))
      .toMatchObject({ status: "saved" });
    f.replaceSections([{ segmentId: options.sourceId, text: edited },
      ...(scenario === "moved section" ? [{ segmentId: "script-context", text: "At that point the account changes." }] : []),
    ]);
    f.approve("current");
    expect(await f.service().readNumericSpeechPreparation({ projectId: f.projectId })).toMatchObject({
      status: "ready", decisions: [
        { status: "stale", decision: { expression: { text: "point" } }, issue: { code: "numeric-choice-stale", segmentId: "script-hook" } },
        { status: "saved", effective: { expression: { text: "fifty-two seven" } } },
      ],
    });
    expect(await f.service().readCurrent({ projectId: f.projectId })).toMatchObject({
      status: "blocked", issues: [expect.objectContaining({ code: "numeric-choice-stale", expression: "point", segmentId: "script-hook" })],
    });
  });

  it("keeps unchanged repeated ranges distinct even when equal sentences repeat", async () => {
    const repeated = "At that point the account changes. At that point the account changes.";
    const f = await fixture(repeated);
    f.approve("first");
    expect(await saveLegacyPoint(f, 1)).toMatchObject({ status: "saved" });
    f.approve("second");
    expect(await f.service().readNumericSpeechPreparation({ projectId: f.projectId })).toMatchObject({
      status: "ready", decisions: [{ status: "saved", effective: { expression: { range: { start: repeated.lastIndexOf("point") } } } }],
      unresolved: [{ expression: { range: { start: repeated.indexOf("point") } } }],
    });
  });

  it("does not transfer the choice from a subsequently removed duplicate onto the surviving occurrence", async () => {
    const f = await fixture();
    f.approve();
    expect(await saveLegacyPoint(f)).toMatchObject({ status: "saved" });
    const duplicated = text + " At that point the account changes.";
    f.replaceSections([{ segmentId: options.sourceId, text: duplicated }]);
    const second = item(duplicated, "point", 1);
    const different = { ...second, choice: { kind: "wording", wording: { kind: "spoken", text: "Point" } } } as const;
    expect(await f.service().saveNumericSpeechReviewBatch(await f.request([different]))).toMatchObject({ status: "saved" });
    f.replaceSections([{ segmentId: options.sourceId, text }]);
    const state = await f.service().readNumericSpeechPreparation({ projectId: f.projectId });
    expect(state).toMatchObject({ status: "ready", decisions: [
      { status: "stale", decision: { spokenText: "Point" }, issue: { code: "numeric-choice-stale" } },
      { status: "saved", decision: { spokenText: "point" }, effective: { expression: { range: { start: text.indexOf("point") } } } },
    ] });
  });

  it("supersedes earlier logical matches and does not restore them on revoke, restart, or old receipt replay", async () => {
    const f = await fixture();
    f.approve();
    expect(await saveLegacyPoint(f)).toMatchObject({ status: "saved" });
    const prior = await f.request([item(text, "first seven")]);
    expect(await f.service().saveNumericSpeechReviewBatch(prior)).toMatchObject({ status: "saved" });
    const shifted = "The introduction was shortened. " + text;
    f.replaceSections([{ segmentId: options.sourceId, text: shifted }]);
    const point = item(shifted, "point");
    const changing = { ...point, choice: { kind: "wording", wording: { kind: "spoken", text: "Point" } } } as const;
    expect(await f.service().saveNumericSpeechReviewBatch(await f.request([changing]))).toMatchObject({ status: "saved", state: {
      decisions: [{ status: "saved", decision: { spokenText: "Point" } }, { status: "saved" }],
    } });
    const prepared = await f.service().readNumericSpeechPreparation({ projectId: f.projectId });
    if (prepared.status !== "ready") throw new Error("Missing pending preparation");
    const selected = prepared.decisions.find(row => row.decision.spokenText === "Point")!;
    const revoke = { projectId: f.projectId, expectedRevision: prepared.revision, snapshotToken: prepared.snapshot.snapshotToken,
      expressionId: point.expressionId, decisionId: selected.decision.decisionId, reason: "Review again", actor: "operator" };
    expect(await f.service().revokeNumericSpeechReview(revoke)).toMatchObject({ status: "revoked" });
    expect(await f.service().revokeNumericSpeechReview(revoke)).toMatchObject({ status: "blocked", reason: "conflict" });
    const shiftedAgain = "A later edit follows. " + shifted;
    f.replaceSections([{ segmentId: options.sourceId, text: shiftedAgain }]);
    f.approve("approved");
    expect(await f.service().saveNumericSpeechReviewBatch(prior)).toMatchObject({ status: "saved", committedRevision: 2, state: {
      revision: 4, decisions: expect.arrayContaining([expect.objectContaining({ status: "revoked", decision: expect.objectContaining({ spokenText: "Point" }) })]),
      unresolved: expect.arrayContaining([{ segmentId: "script-hook", expression: expect.objectContaining({ text: "point" }) }]),
    } });
  });
});
