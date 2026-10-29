import { describe, expect, it, vi } from "vitest";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { createProductionSpeechTimingService, type ProductionSpeechTimingFailure } from "../../src/narration/production-speech-timing-service.js";
import { composeNarrationStage } from "../../src/narration/narration-stage.js";
import { projectShellWorkflow } from "../../src/backend/workflow-projection.js";
import { createSceneSpeechEdgeProvider } from "../../src/timeline/scene-speech-edge-provider.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { sceneSpeechEdgeBindingHash } from "../../src/timeline/scene-acoustic-boundaries.js";
import { rawCacheFixture } from "../31_reconcile-anchored-caption-spans/raw-cache-fixtures.js";
import { spanTimelineFixture } from "../31_reconcile-anchored-caption-spans/span-timeline-fixtures.js";
import { measuredTiming, approvedSegments } from "../31_reconcile-anchored-caption-spans/fixtures.js";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { validateNarrationState } from "../../src/narration/narration-state.js";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";

describe("actual-source numeric recovery", () => {
  it("validates persisted numeric diagnostics without assigning an unknown runtime failure to a segment", () => {
    const state = { ...createNarrationStateFixture(), captionFormattingIssues: [{ code: "numeric-runtime-unavailable",
      message: "Runtime unavailable", remediation: "Restore readable pronunciation state." }] };
    expect(validateNarrationState(state).valid).toBe(true);
    for (const details of [{ range: { start: -1, end: 2 } }, { sourceWordIds: [42] }, { startSeconds: NaN },
      { startSeconds: 2, endSeconds: 1 }, { expressionId: "invented-id" }]) {
      expect(validateNarrationState({ ...state, captionFormattingIssues: [{ ...state.captionFormattingIssues[0], ...details }] }).valid).toBe(false);
    }
  });
  it("retains expression identity and complete original support through reconciliation, durable failure and restarted timing reads", async () => {
    const text = "We recorded 1989 today.";
    const f = rawCacheFixture(text, text), before = structuredClone(f.raw);
    const result = reconcileScriptSpeechTiming({ timing: f.raw, approvedSegments: approvedSegments(text), numericSpeech: {} });
    expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({
      code: "numeric-pronunciation-required", segmentId: "s", expression: "1989", range: { start: 12, end: 16 },
      expressionId: expect.stringMatching(/^numeric-expression-v1:/), sourceWordIds: ["w2"], sourcePhraseIds: ["p"],
      startSeconds: 1, endSeconds: 1.3, bindingHash: expect.stringMatching(/^sha256:/),
    })] });
    let failure: ProductionSpeechTimingFailure | undefined;
    const service = () => createProductionSpeechTimingService({ ...f.dependencies, timingStore: { ...f.store,
      writeFailure: async (_, value) => { failure = value && JSON.parse(JSON.stringify(value)); }, readFailure: async () => failure } });
    const generated = await service().generate({ projectId: "p" });
    expect(generated).toEqual(result);
    expect(failure?.issues).toEqual(result.status === "blocked" ? result.issues : []);
    expect(await service().readiness({ projectId: "p" })).toEqual(generated);
    expect(await service().generate({ projectId: "p", alignmentMode: "reuse-current" })).toEqual(generated);
    expect(f.raw).toEqual(before); expect(f.rawCache()).toEqual(before); expect(f.calls()).toBe(1);
  });

  it.each([
    ["We recorded 12 today.", "We recorded thirteen today.", "numeric-semantic-conflict"],
    ["We recorded 1e3 today.", "We recorded 1e3 today.", "numeric-expression-unsupported"],
  ])("classifies numeric correspondence recovery without losing original conflict: %s", (approved, observed, code) => {
    const result = reconcileScriptSpeechTiming({ timing: measuredTiming(observed), approvedSegments: approvedSegments(approved), numericSpeech: {} });
    expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code, segmentId: "s",
      expressionId: expect.any(String), range: expect.any(Object), sourceWordIds: expect.any(Array), sourcePhraseIds: expect.any(Array) })] });
  });

  it.each(["numeric-pronunciation-required", "numeric-expression-unsupported", "numeric-semantic-conflict", "numeric-choice-stale", "numeric-runtime-unavailable", "numeric-storage-failed"])(
    "blocks previously ready stage/workflow for %s without losing details", code => {
      const issue = { code, message: "Actual source needs recovery", segmentId: "actual-later-segment", expression: "1989",
        expressionId: "numeric-expression-v1:" + "a".repeat(64), range: { start: 12, end: 16 }, sourceWordIds: ["actual-word"],
        sourcePhraseIds: ["actual-phrase"], startSeconds: 1, endSeconds: 1.3, bindingHash: "sha256:binding" };
      const stage = composeNarrationStage({ projectId: "p", segments: [{ segmentId: "s", audioValidity: "verified" } as any],
        timing: { status: "current", cueCount: 1 }, artifacts: ["rich-captions", "subtitle-srt", "subtitle-vtt", "production-timeline"].map(kind => ({ kind, current: true })) as any,
        issues: [issue], warnings: [] });
      expect(stage).toMatchObject({ readiness: { status: "blocked" }, recommendedNextAction: "review-numeric-speech", issues: [issue] });
      const unavailable = { state: "unavailable", code: "fixture", message: "fixture" } as const;
      const workflow = projectShellWorkflow({ project: { stageState: {} } as any, sources: unavailable, artifacts: unavailable,
        approvals: { research_brief: unavailable, script: unavailable, storyboard: unavailable },
        narration: { state: "available", value: stage }, production: unavailable });
      expect(workflow.readiness.find(s => s.stageId === "narration_subtitles")).toMatchObject({ status: "blocked", issues: [issue] });
    });

  it("keeps numeric reference failure independent of the first acoustic boundary and never launches a worker", async () => {
    const f = spanTimelineFixture("We carefully counted exactly 1989.", "We carefully counted exactly 1989.");
    const matched = matchSceneSpeechBoundaries(f.inputs);
    if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
    const execute = vi.fn();
    const result = await createSceneSpeechEdgeProvider({ projectPath: "/tmp", executor: { execute } }).verify({ inputs: f.inputs,
      boundaries: matched.boundaries, bindingHash: sceneSpeechEdgeBindingHash(f.inputs, matched.boundaries) });
    expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "numeric-pronunciation-required",
      segmentId: "s", expression: "1989", sourceWordIds: [matched.boundaries[0].outgoingWordId] })] });
    if (result.status === "blocked") expect(result.issues[0]).not.toHaveProperty("sceneId");
    expect(execute).not.toHaveBeenCalled();
  });

  it("preserves stale choice details through current timing reads instead of recategorizing them as malformed data", async () => {
    const f = rawCacheFixture("We recorded 1989 today.", "We recorded 1989 today.");
    const baseline = reconcileScriptSpeechTiming({ timing: f.raw, approvedSegments: approvedSegments(f.state.segments[0].text), numericSpeech: {} });
    if (baseline.status !== "blocked") throw new Error("Expected review");
    const issue = baseline.issues[0] as any;
    const reader = { readCurrent: async () => ({ status: "ready" as const, snapshot: { policy: "english-numeric-speech-v1" as const,
      documentRevision: 1, authorities: { s: [{ kind: "existing-audio-choice" as const, revision: 1, listeningConfirmed: true as const, schemaVersion: 1 as const, policy: "english-numeric-speech-v1" as const,
        authorityId: "choice", expressionId: issue.expressionId, bindingHash: "stale", spokenText: "nineteen eighty nine" }] } } }) };
    const service = createProductionSpeechTimingService({ ...f.dependencies, numericSpeechReader: reader });
    await f.store.writeRaw(f.raw);
    expect(await service.generate({ projectId: "p", alignmentMode: "reuse-current" })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([
      expect.objectContaining({ code: "numeric-choice-stale", expression: "1989", expressionId: issue.expressionId, sourceWordIds: ["w2"] })]) });
    expect(await service.readiness({ projectId: "p" })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([
      expect.objectContaining({ code: "numeric-choice-stale", expression: "1989", expressionId: issue.expressionId })]) });
    expect(f.calls()).toBe(0);
  });

  it("classifies changed persisted numeric authority as stale without inventing source ownership", () => {
    const request = { timing: measuredTiming("We recorded twelve today."), approvedSegments: approvedSegments("We recorded 12 today."), numericSpeech: {} };
    const resolved = reconcileScriptSpeechTiming(request);
    if (resolved.status !== "resolved") throw new Error(JSON.stringify(resolved));
    const timing = JSON.parse(JSON.stringify(resolved.timing));
    timing.reconciliation.numericAuthority.authorityHash = "sha256:tampered";
    const stale = resolveReconciledSpeechTiming({ ...request, timing });
    expect(stale).toMatchObject({ status: "blocked", issues: [{ code: "numeric-choice-stale", remediation: expect.stringContaining("cached") }] });
    if (stale.status === "blocked") expect(stale.issues[0].segmentId).toBeUndefined();
  });

  it("retains the independent cut blocker after numeric pronunciation review is resolved", () => {
    const cut = { code: "unsafe-scene-boundary", message: "Independent acoustic evidence is insufficient", segmentId: "actual-segment", sceneId: "actual-scene" };
    const stage = composeNarrationStage({ projectId: "p", segments: [{ segmentId: "s", audioValidity: "verified" } as any],
      timing: { status: "current", cueCount: 1 }, artifacts: ["rich-captions", "subtitle-srt", "subtitle-vtt", "production-timeline"].map(kind => ({ kind, current: true })) as any,
      issues: [cut], warnings: [], pacing: { status: "blocked", issues: [cut], policy: {} as any } });
    expect(stage).toMatchObject({ readiness: { status: "blocked" }, recommendedNextAction: "review-pacing-failure", issues: [cut] });
  });

  it("persists actual-expression recovery through default startup, stage and restart, then clears it on a cached successor", async () => {
    const f = await pacingShellFixture({ numeric: true });
    try {
      await f.client.generateNarration(f.projectId);
      await f.client.generateSubtitleTiming(f.projectId);
      await f.client.exportSubtitles(f.projectId);
      const folder = (await readdir(f.root, { withFileTypes: true })).find(d => d.isDirectory())!.name;
      const root = join(f.root, folder), narration = join(root, "artifacts/narration");
      const activePath = join(narration, "active.json"), rawPath = join(narration, "speech-alignment-raw.json");
      const active = JSON.parse(await readFile(activePath, "utf8")), rawBytes = await readFile(rawPath);
      const raw = JSON.parse(rawBytes.toString());
      const audio = await Promise.all(raw.segments.map((s: any) => readFile(join(root, s.audioArtifactRef))));
      // A synthetic legacy recording with digit-only recognition and no saved TTS request.
      active.schemaVersion = 2;
      active.segments.forEach((s: any) => { delete s.speechPlan; });
      for (const s of [raw.segments[1]]) for (const p of s.phrases) {
        p.text = p.text.replace("twelve", "12");
        for (const w of p.words) w.text = w.text.replace("twelve", "12");
      }
      await writeFile(activePath, JSON.stringify(active)); await writeFile(rawPath, JSON.stringify(raw));
      const legacyRaw = await readFile(rawPath), calls = [f.audioCalls, f.alignmentCalls];
      await expect(f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" })).rejects.toMatchObject({
        statusCode: 409, payload: { status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "numeric-pronunciation-required", expression: "12" })]) } });
      const persisted = JSON.parse(await readFile(activePath, "utf8"));
      expect(persisted.captionFormattingIssues[0]).toMatchObject({ code: "numeric-pronunciation-required", expression: "12",
        segmentId: raw.segments[1].segmentId, sourceWordIds: expect.any(Array), range: expect.any(Object), remediation: expect.stringContaining("cached") });
      await f.restart();
      const stage = await f.dependencies.narration!.readStage({ projectId: f.projectId });
      expect(stage).toMatchObject({ readiness: { status: "blocked" }, recommendedNextAction: "review-numeric-speech" });
      expect(stage.issues).toContainEqual(expect.objectContaining(persisted.captionFormattingIssues[0]));
      expect(await f.dependencies.narration!.readRenderPreflight({ projectId: f.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([
        expect.objectContaining({ code: "numeric-pronunciation-required", expression: "12" })]) });
      expect(await readFile(rawPath)).toEqual(legacyRaw);
      await writeFile(rawPath, rawBytes);
      expect(await f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" })).toMatchObject({ status: "succeeded" });
      expect(JSON.parse(await readFile(activePath, "utf8")).captionFormattingIssues).toEqual([]);
      expect(JSON.parse(await readFile(join(narration, "speech-caption-failure.json"), "utf8"))).toBeNull();
      expect(await Promise.all(raw.segments.map((s: any) => readFile(join(root, s.audioArtifactRef))))).toEqual(audio);
      expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
    } finally { await f.cleanup(); }
  }, 30_000);
});
