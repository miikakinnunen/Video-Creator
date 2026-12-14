import { afterEach, describe, expect, it, vi } from "vitest";
import { chmod, cp, mkdtemp, mkdir, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { hashText } from "../../src/schemas/manifest-serialization.js";
import { canonicalIdentity } from "../../src/visual-materialization/scene-image-authority.js";
import { createNumericSpeechService, numericSpeechDocumentPath, type NumericSpeechSource, type NumericSpeechReadState,
  type NumericPronunciationSetInput } from "../../src/narration/numeric-speech-service.js";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { resolveAcousticReferenceGroups } from "../../src/timeline/numeric-acoustic-references.js";
import { composeNumericSpeechPlan } from "../../src/narration/numeric-speech-plan.js";

const roots: string[] = [];
afterEach(async () => { await Promise.all(roots.splice(0).map(r => rm(r, { recursive: true, force: true }))); });
async function fixture(text = "We recorded 1989 then 1989.", audio = false) {
  const root = await mkdtemp(join(tmpdir(), "numeric-choice-")); roots.push(root);
  const workspace = createWorkspaceService({ workspaceRoot: root, idGenerator: randomUUID, now: () => "2026-10-29T10:00:00Z" });
  const project = await workspace.createProject({ source: { kind: "topic", value: "Numeric decision persistence" } });
  const words = text.split(" ").map((text, i) => ({ wordId: `w${i}`, phraseId: "phrase", text, startSeconds: i * .5, endSeconds: i * .5 + .3 }));
  let source: NumericSpeechSource = { projectId: project.projectId, projectPath: project.projectPath,
    scriptApproval: createNarrationStateFixture().scriptApproval, segments: [{ segmentId: "s", text,
      ...(audio ? { audio: { segmentId: "s", approvedText: text, inputAudioHash: "sha256:" + "a".repeat(64), rawTimingHash: "sha256:" + "b".repeat(64),
        durationSeconds: words.length * .5, sourceWords: words, groups: words.map((w, i) => {
          const start = text.split(" ").slice(0, i).join(" ").length + (i ? 1 : 0);
          return { groupId: `g${i}`, displayText: w.text, approvedRange: { start, end: start + w.text.length },
            sourceWordIds: [w.wordId], sourcePhraseIds: [w.phraseId], startSeconds: w.startSeconds, endSeconds: w.endSeconds };
        }) } } : {}) }] };
  let hook = async () => {};
  const preview = vi.fn(async () => true);
  const dependencies = { sourceReader: { readCurrent: async () => { await hook(); return structuredClone(source); } },
    previewAvailability: { verify: preview }, now: () => "2026-10-29T10:00:00Z", createId: randomUUID };
  const service = () => createNumericSpeechService(dependencies);
  const state = async (): Promise<NumericSpeechReadState> => {
    const read = await service().readNumericSpeech(project);
    if (read.status !== "ready") throw new Error(JSON.stringify(read)); return read;
  };
  const request = async (mode: "new-synthesis" | "existing-audio" = "new-synthesis", index = 0): Promise<NumericPronunciationSetInput> => {
    const read = await state(), e = read.expressions[index];
    return { projectId: project.projectId, expectedRevision: read.revision, expressionId: e.expression.expressionId, binding: e.bindings[mode]!, mode,
      customText: "nineteen eighty nine", interpretation: { numberMode: "year" }, actor: "test-operator", ...(mode === "existing-audio" ? { listeningConfirmed: true } : {}) };
  };
  return { project, root, dependencies, preview, service, state, request, path: join(project.projectPath, numericSpeechDocumentPath),
    get source() { return source; }, setSource(next: NumericSpeechSource) { source = next; }, setHook(next: typeof hook) { hook = next; } };
}

describe("source-bound revisioned pronunciation persistence", () => {
  it("projects original display context and interpreted currency/date readings without saving or changing occurrence identity", async () => {
    const f = await fixture("Pay $12.50 on 03/04/1989 then 02/29/1989.");
    const read = await f.state();
    expect(read.expressions).toHaveLength(3);
    for (const entry of read.expressions) {
      expect(entry.displayText).toBe(f.source.segments[0].text);
      for (const option of entry.interpretationOptions) {
        expect(option.expression.expressionId).toBe(entry.expression.expressionId);
        expect(option.expression.range).toEqual(entry.expression.range);
      }
    }
    const money = read.expressions[0].interpretationOptions[0];
    expect(money).toMatchObject({ interpretation: { currency: "USD" }, expression: { status: "parsed", readings: expect.arrayContaining([
      expect.objectContaining({ spokenText: "twelve dollars and fifty cents" })
    ]) } });
    expect(read.expressions[1].interpretationOptions.map(o => o.expression.status === "parsed" && o.expression.readings[0].spokenText))
      .toEqual(["March fourth nineteen eighty nine", "April third nineteen eighty nine"]);
    expect(read.expressions[2].interpretationOptions).toEqual([]);
    const result = await f.service().setNumericPronunciation({ projectId: f.project.projectId, expectedRevision: 0,
      expressionId: read.expressions[0].expression.expressionId, binding: read.expressions[0].bindings["new-synthesis"],
      mode: "new-synthesis", actor: "test-operator", interpretation: money.interpretation,
      readingId: money.expression.status === "parsed" ? money.expression.readings[0].readingId : "missing" });
    expect(result.status).toBe("saved");
    expect(f.preview).not.toHaveBeenCalled();
  });

  it("reads drafts without writing and saves exact new-synthesis intent across restart", async () => {
    const f = await fixture();
    expect(await f.state()).toMatchObject({ revision: 0, expressions: [{ expression: { text: "1989" } }, { expression: { text: "1989" } }], history: [] });
    await expect(readFile(f.path)).rejects.toMatchObject({ code: "ENOENT" });
    const saved = await f.service().setNumericPronunciation(await f.request());
    expect(saved).toMatchObject({ status: "saved", revision: 1, nextAction: "regenerate-audio", decision: { mode: "new-synthesis", spokenText: "nineteen eighty nine" } });
    const read = await f.state();
    expect(read).toMatchObject({ revision: 1, decisions: [{ status: "saved" }], plans: { s: { status: "resolved", plan: { spokenText: "We recorded nineteen eighty nine then one thousand nine hundred eighty nine." } } } });
    expect(await f.service().readCurrent(f.project)).toMatchObject({ status: "ready", snapshot: { documentRevision: 1, newSynthesisChoices: { s: [
      { expressionId: read.expressions[0].expression.expressionId, customText: "nineteen eighty nine", revision: 1 }] } } });
    expect(f.preview).not.toHaveBeenCalled();
  });

  it("reopens a historical plan containing a decade without dropping an unrelated saved reading", async () => {
    const text = "We recorded 1989 after the nineteen sixties.";
    const f = await fixture(text);
    expect((await f.service().setNumericPronunciation(await f.request())).status).toBe("saved");
    const document = JSON.parse(await readFile(f.path, "utf8"));
    const decision = document.history[0];
    document.plans.s = composeNumericSpeechPlan({
      segmentId: "s", displayText: text, scriptApproval: f.source.scriptApproval, documentRevision: document.revision,
      choices: [{ choiceId: decision.decisionId, revision: decision.revision, expressionId: decision.expression.expressionId,
        customText: decision.customText, interpretation: decision.interpretation }]
    }, { legacyDecades: true });
    const { hash: _hash, ...base } = document;
    await writeFile(f.path, JSON.stringify({ ...base, hash: hashText(canonicalIdentity(base)) }));
    const read = await f.state();
    expect(read).toMatchObject({ decisions: [{ status: "saved" }], expressions: [
      { expression: { text: "1989" } },
      { expression: { text: "nineteen sixties", meaning: { kind: "decade", startYear: "1960" } } }
    ] });
  });

  it("keeps repeated values separate and revokes one choice while preserving immutable history", async () => {
    const f = await fixture();
    await f.service().setNumericPronunciation(await f.request());
    const first = (await f.state()).history[0];
    await f.service().setNumericPronunciation(await f.request("new-synthesis", 1));
    const read = await f.state(), d = read.decisions.find(d => d.decision.decisionId === first.decisionId)!;
    const revoked = await f.service().revokeNumericPronunciation({ projectId: f.project.projectId, expectedRevision: 2,
      expressionId: first.expression.expressionId, binding: d.revokeBinding!, actor: "test-operator", reason: "Restore default for this occurrence" });
    expect(revoked).toMatchObject({ status: "revoked", revision: 3, nextAction: "regenerate-audio" });
    const final = await f.state();
    expect(final.history[0]).toEqual(first); expect(final.history).toHaveLength(3);
    expect(final.decisions.map(d => d.status)).toEqual(["revoked", "saved"]);
    expect(await f.service().readCurrent(f.project)).toMatchObject({ status: "ready", snapshot: { newSynthesisChoices: { s: [
      { expressionId: read.expressions[1].expression.expressionId }] } } });
  });

  it.each(["value", "sign", "unit", "two-readings", "unknown-reading", "unknown-expression", "stale-revision", "stale-binding", "wrong-mode"])("rejects %s with no active decision write", async invalid => {
    const f = await fixture(); const request: any = await f.request();
    if (invalid === "value") request.customText = "nineteen ninety";
    if (invalid === "sign") request.customText = "minus nineteen eighty nine";
    if (invalid === "unit") request.customText = "nineteen eighty nine percent";
    if (invalid === "two-readings") request.readingId = "also-selected";
    if (invalid === "unknown-reading") { delete request.customText; request.readingId = "not-a-reading"; }
    if (invalid === "unknown-expression") request.expressionId = "numeric-expression-v1:" + "f".repeat(64);
    if (invalid === "stale-revision") request.expectedRevision = 42;
    if (invalid === "stale-binding") request.binding = "stale";
    if (invalid === "wrong-mode") request.mode = "other";
    expect(await f.service().setNumericPronunciation(request)).toMatchObject({ status: "blocked" });
    await expect(readFile(f.path)).rejects.toMatchObject({ code: "ENOENT" });
    expect((await f.state()).revision).toBe(0);
  });

  it("saves historical pronunciation only with available preview and listening confirmation, without rewriting source files", async () => {
    const f = await fixture("We recorded 1989 today.", true), request = await f.request("existing-audio");
    const original = structuredClone(f.source);
    await writeFile(join(f.project.projectPath, "original.wav"), "immutable WAV");
    const result = await f.service().setNumericPronunciation(request);
    expect(result).toMatchObject({ status: "saved", nextAction: "refresh-cached-captions" });
    expect(f.preview).toHaveBeenCalled(); expect(f.source).toEqual(original);
    expect(await readFile(join(f.project.projectPath, "original.wav"), "utf8")).toBe("immutable WAV");
    const current = await f.service().readCurrent(f.project);
    expect(current).toMatchObject({ status: "ready", snapshot: { authorities: { s: [{ kind: "existing-audio-choice", listeningConfirmed: true, spokenText: "nineteen eighty nine" }] } } });
    if (current.status !== "ready") return;
    const resolved = resolveAcousticReferenceGroups({ ...f.source.segments[0].audio!, authorities: current.snapshot.authorities?.s });
    expect(resolved.status, JSON.stringify(resolved)).toBe("resolved");
  });

  it.each(["missing-adapter", "unavailable-preview", "no-confirmation", "no-support"])("blocks blind existing-audio confirmation: %s", async missing => {
    const f = await fixture("We recorded 1989 today.", true), request = await f.request("existing-audio");
    if (missing === "unavailable-preview") f.preview.mockResolvedValue(false);
    if (missing === "no-support") f.setSource({ ...f.source, segments: f.source.segments.map(s => ({ ...s, audio: undefined })) });
    const service = missing === "missing-adapter" ? createNumericSpeechService({ ...f.dependencies, previewAvailability: undefined }) : f.service();
    expect(await service.setNumericPronunciation({ ...request, ...(missing === "no-confirmation" ? { listeningConfirmed: false } : {}) })).toMatchObject({ status: "blocked" });
    await expect(readFile(f.path)).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("marks old decisions stale when source changes and allows explicit source-current revocation", async () => {
    const f = await fixture(); await f.service().setNumericPronunciation(await f.request());
    const history = (await f.state()).history;
    f.setSource({ ...f.source, scriptApproval: { ...f.source.scriptApproval, approvalId: "new-approval" },
      segments: f.source.segments.map(segment => ({ ...segment, text: "We recorded 1988 then 1989." })) });
    const read = await f.state(); expect(read.decisions[0].status).toBe("stale");
    expect(await f.service().readCurrent(f.project)).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "numeric-choice-stale" })] });
    expect(await f.service().revokeNumericPronunciation({ projectId: f.project.projectId, expectedRevision: 1,
      expressionId: history[0].expression.expressionId, binding: read.decisions[0].revokeBinding!, actor: "operator", reason: "Remove obsolete choice" })).toMatchObject({ status: "revoked" });
    expect((await f.state()).history.slice(0, 1)).toEqual(history);
    expect(await f.service().readCurrent(f.project)).toMatchObject({ status: "ready" });
  });

  it("serializes or rejects simultaneous mutations and preserves monotonic history", async () => {
    const f = await fixture(); const request = await f.request();
    const results = await Promise.all([f.service().setNumericPronunciation(request), f.service().setNumericPronunciation(request)]);
    expect(results.map(r => r.status).sort()).toEqual(["blocked", "saved"]);
    expect((await f.state()).history).toHaveLength(1);
  });

  it("rejects a source race during mutation and keeps the prior committed bytes", async () => {
    const f = await fixture(); await f.service().setNumericPronunciation(await f.request());
    const before = await readFile(f.path), request = await f.request(); let reads = 0;
    f.setHook(async () => { if (++reads === 2) f.setSource({ ...f.source, scriptApproval: { ...f.source.scriptApproval, approvalId: "raced" } }); });
    expect(await f.service().setNumericPronunciation(request)).toMatchObject({ status: "blocked" });
    expect(await readFile(f.path)).toEqual(before);
  });

  it.each(["version", "policy", "revision", "wording", "history"])("preserves tampered or unknown %s as blocked read-only evidence", async corrupt => {
    const f = await fixture(); await f.service().setNumericPronunciation(await f.request());
    const request = await f.request();
    const doc = JSON.parse(await readFile(f.path, "utf8"));
    if (corrupt === "version") doc.schemaVersion = 99;
    if (corrupt === "policy") doc.policy = "future-policy";
    if (corrupt === "revision") doc.revision++;
    if (corrupt === "wording") doc.history[0].spokenText = "thirteen";
    if (corrupt === "history") doc.history = [];
    await writeFile(f.path, JSON.stringify(doc)); const before = await readFile(f.path);
    expect(await f.service().readNumericSpeech(f.project)).toMatchObject({ status: "blocked" });
    expect(await f.service().setNumericPronunciation(request)).toMatchObject({ status: "blocked" });
    expect(await readFile(f.path)).toEqual(before);
  });

  it("rejects a symlinked storage destination and preserves its external target", async () => {
    const f = await fixture(), request = await f.request(); const outside = join(f.root, "outside.json");
    await writeFile(outside, "preserve external evidence");
    await mkdir(join(f.project.projectPath, "artifacts/narration"), { recursive: true });
    await symlink(outside, f.path);
    expect(await f.service().setNumericPronunciation(request)).toMatchObject({ status: "blocked", reason: "unavailable" });
    expect(await readFile(outside, "utf8")).toBe("preserve external evidence");
  });

  it("recovers an interrupted numeric publication after explicit owner-lock cleanup without rewriting prior history", async () => {
    const f = await fixture(); await f.service().setNumericPronunciation(await f.request());
    const before = await readFile(f.path), request = await f.request("new-synthesis", 1);
    const script = `import { createNumericSpeechService } from ${JSON.stringify(new URL("../../src/narration/numeric-speech-service.ts", import.meta.url).href)};
      import { randomUUID } from 'node:crypto';
      const source = ${JSON.stringify(f.source)}; let reads = 0;
      const service = createNumericSpeechService({ sourceReader: { async readCurrent() { if (++reads === 4) process.exit(91); return source; } },
        now: () => '2026-10-29T10:00:00Z', createId: randomUUID });
      await service.setNumericPronunciation(${JSON.stringify(request)});`;
    await expect(promisify(execFile)(process.execPath, ["--import", "tsx", "--input-type=module", "--eval", script])).rejects.toMatchObject({ code: 91 });
    expect(await readFile(f.path)).not.toEqual(before);
    expect(await f.service().readNumericSpeech(f.project)).toMatchObject({ status: "blocked" });
    // Models the documented operator action only after the child is confirmed dead.
    await rm(join(f.project.projectPath, ".narration-mutation.lock"), { recursive: true });
    expect((await f.state()).revision).toBe(1);
    expect(await readFile(f.path)).toEqual(before);
    expect((await readdir(join(f.project.projectPath, "artifacts/narration/transactions"))).length).toBeGreaterThan(1);
  });

  it("keeps new-synthesis intent current across audio regeneration while staling retrospective choices", async () => {
    const f = await fixture("We recorded 1989 today.", true);
    await f.service().setNumericPronunciation(await f.request());
    await f.service().setNumericPronunciation(await f.request("existing-audio"));
    const before = (await f.state()).history;
    f.setSource({ ...f.source, segments: f.source.segments.map(s => ({ ...s, audio: { ...s.audio!, inputAudioHash: "sha256:" + "c".repeat(64) } })) });
    const state = await f.state();
    expect(state.decisions.map(d => [d.decision.mode, d.status])).toEqual([["new-synthesis", "saved"], ["existing-audio", "stale"]]);
    expect(state.history).toEqual(before);
    const stale = state.decisions[1];
    expect(await f.service().revokeNumericPronunciation({ projectId: f.project.projectId, expectedRevision: 2,
      expressionId: stale.decision.expression.expressionId, binding: stale.revokeBinding!, actor: "operator", reason: "Replaced audio" })).toMatchObject({
      status: "revoked", nextAction: "refresh-cached-captions" });
    expect(await f.service().readCurrent(f.project)).toMatchObject({ status: "ready", snapshot: { newSynthesisChoices: { s: [expect.any(Object)] }, authorities: {} } });
  });

  it("revokes an orphaned expression using a fresh decision binding while rejecting an obsolete revoke request", async () => {
    const f = await fixture(); await f.service().setNumericPronunciation(await f.request());
    const old = (await f.state()).decisions[0];
    f.setSource({ ...f.source, segments: [{ segmentId: "s", text: "The numbers were removed." }] });
    const read = await f.state(); expect(read.expressions).toHaveLength(0);
    const input = { projectId: f.project.projectId, expectedRevision: 1, expressionId: old.decision.expression.expressionId, actor: "operator", reason: "Removed expression" };
    expect(await f.service().revokeNumericPronunciation({ ...input, binding: old.revokeBinding! })).toMatchObject({ status: "blocked", reason: "conflict" });
    expect(await f.service().revokeNumericPronunciation({ ...input, binding: read.decisions[0].revokeBinding! })).toMatchObject({ status: "revoked" });
    expect(await f.service().readCurrent(f.project)).toMatchObject({ status: "ready" });
  });

  it("saves one ambiguous occurrence without requiring an unrelated interpretation first", async () => {
    const f = await fixture("Pay $12.50 on 03/04/1989.");
    const read = await f.state(), expression = read.expressions[0];
    expect(await f.service().setNumericPronunciation({ projectId: f.project.projectId, expectedRevision: 0,
      expressionId: expression.expression.expressionId, binding: expression.bindings["new-synthesis"], mode: "new-synthesis", actor: "operator",
      customText: "twelve dollars and fifty cents", interpretation: { currency: "USD" } })).toMatchObject({ status: "saved", revision: 1 });
    expect((await f.state()).plans.s.status).toBe("blocked");
  });

  it("supports selectable reading IDs without accepting a different numeric value", async () => {
    const f = await fixture(); const read = await f.state(), e = read.expressions[0];
    if (e.expression.status !== "parsed") throw new Error("Expected supported year alternatives");
    const reading = e.expression.readings.find(r => r.interpretation?.numberMode === "year")!;
    expect(await f.service().setNumericPronunciation({ projectId: f.project.projectId, expectedRevision: 0,
      expressionId: e.expression.expressionId, binding: e.bindings["new-synthesis"], mode: "new-synthesis", actor: "operator",
      readingId: reading.readingId })).toMatchObject({ status: "saved", decision: { readingId: reading.readingId, spokenText: reading.spokenText } });
  });

  it("validates historical semantic content even if a corrupted document's checksums are recomputed", async () => {
    const f = await fixture(); await f.service().setNumericPronunciation(await f.request());
    const doc = JSON.parse(await readFile(f.path, "utf8"));
    doc.history[0].spokenText = "thirteen";
    const { hash: _eventHash, ...event } = doc.history[0]; doc.history[0].hash = hashText(canonicalIdentity(event));
    const { hash: _docHash, ...document } = doc; doc.hash = hashText(canonicalIdentity(document));
    await writeFile(f.path, JSON.stringify(doc)); const before = await readFile(f.path);
    expect(await f.service().readNumericSpeech(f.project)).toMatchObject({ status: "blocked" });
    expect(await readFile(f.path)).toEqual(before);
  });

  it("reports an unavailable source adapter as runtime recovery rather than a storage error", async () => {
    const f = await fixture();
    const service = createNumericSpeechService({ ...f.dependencies, sourceReader: { readCurrent: async () => { throw new Error("Source unavailable"); } } });
    expect(await service.readNumericSpeech(f.project)).toMatchObject({ status: "blocked", issues: [{ code: "numeric-runtime-unavailable" }] });
  });

  it.each([[], { numberMode: "guess" }, { currency: "CAD" }, { range: { start: 0, end: 4 } }])("rejects malformed interpretation %j as an invalid request", async interpretation => {
    const f = await fixture();
    expect(await f.service().setNumericPronunciation({ ...await f.request(), interpretation } as any)).toMatchObject({ status: "blocked", reason: "invalid-request" });
  });

  it("does not overwrite a newer decision committed during preview validation", async () => {
    const f = await fixture("We recorded 1989 then 1989.", true);
    await f.service().setNumericPronunciation(await f.request());
    const request = await f.request("existing-audio");
    // Prepare a valid successor independently, then model an out-of-lease
    // storage replacement at the preview boundary. Ordinary callers share a lock.
    const copy = join(f.root, "independent-copy"); await cp(f.project.projectPath, copy, { recursive: true });
    const independent = createNumericSpeechService({ ...f.dependencies, sourceReader: { readCurrent: async () => ({ ...f.source, projectPath: copy }) } });
    expect(await independent.setNumericPronunciation(await f.request("new-synthesis", 1))).toMatchObject({ status: "saved", revision: 2 });
    const newer = await readFile(join(copy, numericSpeechDocumentPath));
    f.preview.mockImplementationOnce(async () => { await writeFile(f.path, newer); return true; });
    const raced = await f.service().setNumericPronunciation(request);
    expect(raced, JSON.stringify(raced)).toMatchObject({ status: "blocked", reason: "conflict" });
    expect(await readFile(f.path)).toEqual(newer);
    expect((await f.state()).history.map(d => d.mode)).toEqual(["new-synthesis", "new-synthesis"]);
  });

  it("returns actionable storage recovery for unwritable narration storage and preserves prior bytes", async () => {
    const f = await fixture(); await f.service().setNumericPronunciation(await f.request());
    const before = await readFile(f.path), request = await f.request("new-synthesis", 1);
    const folder = join(f.project.projectPath, "artifacts/narration");
    await chmod(folder, 0o500);
    try { expect(await f.service().setNumericPronunciation(request)).toMatchObject({ status: "blocked", reason: "unavailable", issues: [{ code: "numeric-storage-failed" }] }); }
    finally { await chmod(folder, 0o700); }
    expect(await readFile(f.path)).toEqual(before);
  });

  it("rejects a valid but different persisted plan that contradicts the selected decision history", async () => {
    const f = await fixture(); await f.service().setNumericPronunciation(await f.request());
    const doc = JSON.parse(await readFile(f.path, "utf8"));
    doc.plans.s = composeNumericSpeechPlan({ segmentId: "s", displayText: f.source.segments[0].text,
      scriptApproval: f.source.scriptApproval, documentRevision: 1 });
    const { hash: _hash, ...body } = doc; doc.hash = hashText(canonicalIdentity(body));
    await writeFile(f.path, JSON.stringify(doc));
    expect(await f.service().readNumericSpeech(f.project)).toMatchObject({ status: "blocked" });
  });
});
