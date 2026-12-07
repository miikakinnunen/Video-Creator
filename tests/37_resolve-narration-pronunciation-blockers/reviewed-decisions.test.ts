import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createNumericSpeechService } from "../../src/narration/numeric-speech-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createNarrationStateFixture, narrationFixtureNow } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { protectedMeaningChanges, reviewedPhrases } from "./fixtures.js";

const roots: string[] = [];
afterEach(async () => { await Promise.all(roots.splice(0).map(path => rm(path, { recursive: true, force: true }))); });

async function fixture(text: string) {
  const workspaceRoot = await mkdtemp(join(tmpdir(), "reviewed-pronunciation-"));
  roots.push(workspaceRoot);
  const now = () => narrationFixtureNow;
  const workspace = createWorkspaceService({ workspaceRoot, idGenerator: randomUUID, now });
  const project = await workspace.createProject({ source: { kind: "topic", value: "Pronunciation review" } });
  const source = { projectId: project.projectId, projectPath: project.projectPath,
    scriptApproval: { ...createNarrationStateFixture().scriptApproval }, segments: [{ segmentId: "scene", text }] };
  const start = () => createNumericSpeechService({ sourceReader: { readCurrent: async () => source }, now, createId: randomUUID });
  const read = async () => {
    const result = await start().readNumericSpeech(project);
    if (result.status !== "ready") throw new Error(JSON.stringify(result));
    return result;
  };
  const request = async (position = 0) => {
    const { expressions, revision } = await read();
    const { expression, bindings } = expressions[position];
    return { projectId: project.projectId, expressionId: expression.expressionId, mode: "new-synthesis" as const,
      expectedRevision: revision, binding: bindings["new-synthesis"], actor: "operator" };
  };
  return { start, source, read, request };
}

describe("source-bound reviewed pronunciation decisions", () => {
  it.each([
    { ...reviewedPhrases.verb, wording: { kind: "as-written" } as const, expected: reviewedPhrases.verb.phrase },
    { ...reviewedPhrases.date, wording: { kind: "spoken", text: reviewedPhrases.date.spoken } as const, expected: reviewedPhrases.date.spoken },
    { ...reviewedPhrases.missionNumbers, wording: { kind: "as-written" } as const, expected: reviewedPhrases.missionNumbers.phrase },
  ])("saves and reloads eligible reviewed wording for $phrase", async ({ source, phrase, wording, expected }) => {
    const f = await fixture(source);
    const before = await f.read();
    expect(before.expressions[0]).toMatchObject({ expression: { status: "unsupported", text: phrase }, interpretationOptions: [],
      reviewedWording: { asWritten: phrase } });
    const input = { ...await f.request(), reviewedWording: wording };
    expect(await f.start().setNumericPronunciation(input)).toMatchObject({ status: "saved", revision: 1,
      decision: { schemaVersion: 2, reviewedWording: wording, spokenText: expected, expression: { text: phrase } } });
    expect(await f.read()).toMatchObject({ revision: 1,
      decisions: [{ status: "saved", decision: { reviewedWording: wording, spokenText: expected, source: { text: source } } }] });
  });

  it.each(protectedMeaningChanges)("rejects a reviewed rendering that changes $reason", async ({ fixture: passage, spoken }) => {
    const f = await fixture(passage.source);
    const input = { ...await f.request(), reviewedWording: { kind: "spoken", text: spoken } as const };
    expect(await f.start().setNumericPronunciation(input)).toMatchObject({ status: "blocked", reason: "domain",
      issues: [{ code: "numeric-semantic-conflict", expression: passage.phrase, remediation: expect.any(String) }] });
    expect(await f.read()).toMatchObject({ revision: 0, history: [] });
  });

  it.each(["A12", "July thirty second", "03/04/1989", "12"])("keeps %s in its existing recovery flow", async passage => {
    const f = await fixture(passage);
    expect((await f.read()).expressions[0]).not.toHaveProperty("reviewedWording");
    const input = { ...await f.request(), reviewedWording: { kind: "as-written" } as const };
    expect(await f.start().setNumericPronunciation(input)).toMatchObject({ status: "blocked", reason: "domain" });
    expect(await f.read()).toMatchObject({ revision: 0, history: [] });
  });

  it("rejects blank and oversized wording, mixed choices, and attempted retrospective use", async () => {
    const f = await fixture(reviewedPhrases.verb.source);
    const base = await f.request();
    const literal = { kind: "as-written" } as const;
    for (const input of [
      { ...base, reviewedWording: { kind: "spoken", text: " " } as const },
      { ...base, reviewedWording: { kind: "spoken", text: "point ".repeat(90) } as const },
      { ...base, reviewedWording: literal, customText: "point" },
      { ...base, reviewedWording: literal, mode: "existing-audio" as const, listeningConfirmed: true },
    ]) expect(await f.start().setNumericPronunciation(input)).toMatchObject({ status: "blocked", reason: "invalid-request" });
    expect(await f.read()).toMatchObject({ revision: 0, history: [] });
  });

  it("binds a repeated phrase, rejects obsolete requests and retains revocation history across restart", async () => {
    const f = await fixture(reviewedPhrases.repeated.source);
    const reviewedWording = { kind: "as-written" } as const;
    const first = { ...await f.request(0), reviewedWording };
    const second = { ...await f.request(1), reviewedWording };
    expect(await f.start().setNumericPronunciation(second)).toMatchObject({ status: "saved" });
    expect(await f.start().setNumericPronunciation(first)).toMatchObject({ status: "blocked", reason: "conflict" });
    const refreshedFirst = { ...await f.request(0), reviewedWording };
    f.source.scriptApproval.approvalId = "approval-successor";
    expect(await f.start().setNumericPronunciation(refreshedFirst)).toMatchObject({ status: "blocked", reason: "conflict" });
    const reloaded = await f.read();
    expect(reloaded.decisions).toMatchObject([{ status: "stale", decision: { expression: { expressionId: second.expressionId } } }]);
    expect(await f.start().revokeNumericPronunciation({ ...second, expectedRevision: reloaded.revision,
      binding: reloaded.decisions[0].revokeBinding!, reason: "Approval changed" })).toMatchObject({ status: "revoked" });
    expect(await f.read()).toMatchObject({ revision: 2, decisions: [{ status: "revoked" }], history: [
      { schemaVersion: 2, action: "set", reviewedWording }, { schemaVersion: 2, action: "revoke" },
    ] });
  });

  it("retains the original event version and reading when a reviewed choice joins existing history", async () => {
    const f = await fixture(`In 1989. ${reviewedPhrases.verb.source}`);
    expect(await f.start().setNumericPronunciation({ ...await f.request(0), customText: "nineteen eighty nine",
      interpretation: { numberMode: "year" } })).toMatchObject({ status: "saved", decision: { schemaVersion: 1 } });
    expect(await f.start().setNumericPronunciation({ ...await f.request(1), reviewedWording: { kind: "as-written" } }))
      .toMatchObject({ status: "saved", decision: { schemaVersion: 2 } });
    expect(await f.read()).toMatchObject({ revision: 2, history: [
      { schemaVersion: 1, spokenText: "nineteen eighty nine" }, { schemaVersion: 2, spokenText: "point" },
    ] });
  });
});
