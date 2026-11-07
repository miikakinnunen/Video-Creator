import { afterEach, describe, expect, it, vi } from "vitest";
import { freshInspectionPass, runReadInspection } from "../../src/diagnostics/read-inspection-operation.js";
import { prepareAcousticReferenceResolver, resolveAcousticReferenceGroups } from "../../src/timeline/numeric-acoustic-references.js";
import { observeHashes, referenceInput } from "./fixtures/preparation.js";
import { beginRenderInspection } from "../../src/render/render-inspection.js";
import { NUMERIC_SPEECH_POLICY } from "../../src/shared/numeric-speech.js";

afterEach(() => vi.restoreAllMocks());

describe("exact source preparation inside a live inspection", () => {
  it("reuses group hashing across fresh evidence passes, then recomputes for the next request", async () => {
    const input = referenceInput(), work = observeHashes();
    await runReadInspection("project", async () => {
      expect(resolveAcousticReferenceGroups(input).status).toBe("resolved");
      expect(work.bindings()).toBe(8);
      await freshInspectionPass(async () => {
        expect(resolveAcousticReferenceGroups(structuredClone(input)).status).toBe("resolved");
        expect(work.bindings()).toBe(8);
      });
    });
    await runReadInspection("project", async () => {
      expect(resolveAcousticReferenceGroups(input).status).toBe("resolved");
      expect(work.bindings()).toBe(16);
    });
    resolveAcousticReferenceGroups(input);
    expect(work.bindings()).toBe(24);
  });

  it("detaches retained inputs and returned groups while every changed actual input is revalidated", async () => {
    const input = referenceInput();
    await runReadInspection("project", async () => {
      const prepared = prepareAcousticReferenceResolver(input);
      const result = prepared.resolve();
      expect(result.status).toBe("resolved");
      if (result.status !== "resolved") throw new Error("Expected complete source");
      (result.groups[0].sourceWordIds as string[])[0] = "corrupt-return";
      expect(prepared.resolve()).toEqual(resolveAcousticReferenceGroups(input));
      (input.sourceWords[0] as any).text = "evil"; // same object, size and claimed hashes
      expect(resolveAcousticReferenceGroups(input).status).toBe("resolved");
      expect(resolveAcousticReferenceGroups(input)).not.toEqual(prepared.resolve());
    });
  });

  it.each(["words", "order", "groups", "phrases", "plan", "candidates"])("rechecks changed %s under unchanged claimed identity", async field => {
    const input = referenceInput(), changed = structuredClone(input) as any;
    if (field === "words") changed.sourceWords[0].text = "evil";
    if (field === "order") changed.sourceWords.reverse();
    if (field === "groups") changed.groups[0].sourceWordIds = ["w1"];
    if (field === "phrases") changed.measuredPhrases = [{ phraseId: "p", text: "evil", sourceWordIds: ["w0"] }];
    if (field === "plan") changed.speechPlan = { plan: { planHash: "same" } };
    if (field === "candidates") changed.candidateEvidence = [{ expressionId: "unknown", bindingHash: "same", candidates: [] }];
    const expected = resolveAcousticReferenceGroups(changed);
    const work = observeHashes();
    await runReadInspection("project", async () => {
      const original = resolveAcousticReferenceGroups(input);
      expect(resolveAcousticReferenceGroups(changed)).toEqual(expected);
      if (!["plan", "candidates"].includes(field)) expect(work.bindings()).toBeGreaterThanOrEqual(16);
      // Only the latest evidence variant is retained, rather than a history cache.
      expect(resolveAcousticReferenceGroups(input)).toEqual(original);
      // Selection-only changes may safely reuse original group bindings; changed
      // support must hash again after returning to the previous evidence.
      if (!["plan", "candidates"].includes(field)) expect(work.bindings()).toBeGreaterThanOrEqual(24);
    });
  });

  it("evaluates each caller's plan, candidate and expression authorities against shared original support", async () => {
    const plain = referenceInput(1);
    const input = { ...plain, approvedText: "1989", sourceWords: plain.sourceWords.map(w => ({ ...w, text: "1989" })) };
    const unresolved = resolveAcousticReferenceGroups(input);
    if (unresolved.status !== "blocked") throw new Error("Expected pronunciation review");
    const issue = unresolved.issues[0];
    const authority = { schemaVersion: 1 as const, policy: NUMERIC_SPEECH_POLICY, kind: "existing-audio-choice" as const,
      expressionId: issue.expressionId!, bindingHash: issue.bindingHash, authorityId: "choice", revision: 1, listeningConfirmed: true as const,
      spokenText: "nineteen eighty nine", interpretation: { numberMode: "year" as const } };
    await runReadInspection("project", async () => {
      const prepared = prepareAcousticReferenceResolver(input);
      const valid = prepared.resolve([authority]);
      expect(valid.status).toBe("resolved");
      expect(prepared.resolve([]).status).toBe("blocked");
      expect(prepared.resolve([{ ...authority, bindingHash: "old-claim" }]).status).toBe("blocked");
      expect(prepared.resolve([{ ...authority, spokenText: "thirteen" }]).status).toBe("blocked");
      expect(resolveAcousticReferenceGroups({ ...input, authorities: [authority], speechPlan: { plan: { planHash: "same" } } as any }).status).toBe("blocked");
      expect(resolveAcousticReferenceGroups({ ...input, authorities: [authority], candidateEvidence: [{ expressionId: issue.expressionId!, bindingHash: issue.bindingHash, candidates: [] } as any] }).status).toBe("blocked");
      expect(prepared.resolve([authority])).toEqual(valid);
    });
  });

  it("isolates nested project scopes and disables reuse in late descendants after settlement", async () => {
    const input = referenceInput(), work = observeHashes();
    let release!: () => void, late!: Promise<void>;
    const gate = new Promise<void>(resolve => { release = resolve; });
    await runReadInspection("project", async () => {
      resolveAcousticReferenceGroups(input);
      await runReadInspection("other", async () => { resolveAcousticReferenceGroups(input); });
      await runReadInspection("project", async () => { resolveAcousticReferenceGroups(input); });
      resolveAcousticReferenceGroups(input);
      expect(work.bindings()).toBe(24);
      late = gate.then(() => { resolveAcousticReferenceGroups(input); resolveAcousticReferenceGroups(input); });
    });
    release(); await late;
    expect(work.bindings()).toBe(40);
  });

  it("cancellation prevents retained preparation from authorizing late work", async () => {
    const controller = new AbortController(), input = referenceInput();
    let release!: () => void, entered!: () => void, rejected = false;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const started = new Promise<void>(resolve => { entered = resolve; });
    const operation = beginRenderInspection({ projectId: "project", signal: controller.signal }, {
      checkTool: async () => { throw new Error("No tools used"); },
      read: () => runReadInspection("project", async () => {
        resolveAcousticReferenceGroups(input); entered(); await gate;
        try { resolveAcousticReferenceGroups(input); } catch { rejected = true; }
        return { status: "ready", blockingIssues: [], warnings: [], tools: [], requiredAssetIds: [], subtitleArtifactRefs: [] };
      })
    });
    await started; controller.abort();
    expect(await operation.result).toMatchObject({ status: "blocked" });
    release(); await operation.settled;
    expect(rejected).toBe(true);
  });
});
