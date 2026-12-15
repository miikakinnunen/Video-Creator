import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { runNumericSpeechCommand } from "../../src/index.js";
import type { NumericSpeechReviewItem } from "../../src/narration/numeric-speech-service.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech, reviewRejectedNumericPhrase } from "../../src/shared/numeric-speech.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

const hook = "They counted fifty-two seven-day weeks. At that point the account changes. The first seven weeks were quiet.";
const options = { policy: NUMERIC_SPEECH_POLICY, sourceId: "script-hook" } as const;

function reviewItems() {
  const [modifier, point, ordinal] = parseNumericSpeech(hook, options).expressions;
  const reviewed = reviewRejectedNumericPhrase({ text: hook, options, expressionId: modifier.expressionId });
  if (reviewed.status !== "ready" || !reviewed.suggestion) throw new Error("Missing fixture suggestion");
  const { range, grouping } = reviewed.suggestion;
  const items = [
    { segmentId: options.sourceId, expressionId: modifier.expressionId, choice: { kind: "grouped", range, grouping } },
    { segmentId: options.sourceId, expressionId: point.expressionId, choice: { kind: "wording", wording: { kind: "as-written" } } },
  ] satisfies NumericSpeechReviewItem[];
  return { items, ordinal };
}

describe("grouped pronunciation through the default shell", () => {
  it("saves a batch during pending approval, independently of workflow reads, and projects the exact remaining occurrence", async () => {
    const f = await pacingShellFixture({ scriptText: { hook, context: "The story continues." } });
    try {
      const { projectId, client } = f;
      const active = await f.dependencies.artifacts!.loadActiveArtifactSet!({ projectId });
      if (active.status !== "loaded" || !active.artifactSet.version) throw new Error("Missing fixture artifact version");
      const scene = active.artifactSet.storyboard.scenes.find(row => row.narration === "story continues.");
      if (!scene) throw new Error("Missing fixture scene");
      await client.editArtifact(projectId, {
        stageId: "storyboard", kind: "linked_scene_narration", path: scene.sceneId, expectedVersion: active.artifactSet.version,
        value: { narration: "story continues here.", sections: [{ kind: "context", text: "The story continues here." }] },
      });
      const { items, ordinal } = reviewItems();
      const route = `/api/projects/${projectId}/narration/numeric-speech/preparation`;
      const before = await client.readNumericSpeechPreparation(projectId);
      expect(f.requests.at(-1)).toMatchObject({ method: "GET", url: route, status: 200 });
      if (before.status !== "ready") throw new Error("Missing preparation snapshot");
      expect(before).toMatchObject({ revision: 0, snapshot: { approval: "pending" } });
      expect(before.unresolved.map(({ expression }) => expression.expressionId)).toEqual([...items, ordinal].map(row => row.expressionId));
      const submitted = { actor: "operator", expectedRevision: before.revision, snapshotToken: before.snapshot.snapshotToken,
        mutationId: "runtime-review-batch", items };
      const requestsBeforeSave = f.requests.length;
      const saved = await client.saveNumericSpeechReviewBatch(projectId, submitted);
      expect(f.requests.slice(requestsBeforeSave)).toEqual([expect.objectContaining({ method: "POST", url: route, status: 200 })]);
      const unresolved = [{ segmentId: options.sourceId, expression: ordinal }];
      expect(saved).toMatchObject({
        status: "saved", committedRevision: 2, state: { revision: 2, snapshot: { approval: "pending" }, unresolved },
        decisions: [{ spokenText: "fifty-two seven-day weeks" }, { spokenText: "point" }],
      });
      const readFailure = vi.spyOn(f.dependencies.narration!, "readStage")
        .mockRejectedValueOnce(new Error("Fixture workflow read failure"));
      try {
        await expect(client.readNarrationPreview(projectId)).rejects.toMatchObject({ statusCode: 500 });
        expect(await client.readNumericSpeechPreparation(projectId)).toEqual(saved.status === "saved" ? saved.state : undefined);
        expect(f.requests.slice(requestsBeforeSave).filter(({ method }) => method === "POST")).toHaveLength(1);
      } finally { readFailure.mockRestore(); }
      const remaining = { approval: "pending", revision: 2, unresolved };
      const stage = await client.readNarrationPreview(projectId);
      expect(stage.stage).toMatchObject({ recommendedNextAction: "review-numeric-speech", numericSpeechPreparation: remaining });
      await expect(client.generateNarration(projectId)).rejects.toMatchObject({ payload: { status: "blocked" } });
      const dashboard = await client.openProject(projectId);
      expect(dashboard.readiness.find(card => card.stageId === "narration_subtitles")).toMatchObject({
        numericSpeechPreparation: remaining,
        recoveryDestinations: ["research_brief", "script", "storyboard"].map(ownerStageId => ({ ownerStageId, section: "editorial-approval" })),
      });
      await expect(client.saveNumericSpeechReviewBatch(projectId, { ...submitted, mutationId: "stale-request" }))
        .rejects.toMatchObject({ statusCode: 409, payload: { status: "blocked", reason: "conflict" } });
      const forged = { ...submitted, projectId: "different-project" };
      await expect(client.saveNumericSpeechReviewBatch(projectId, forged))
        .rejects.toMatchObject({ statusCode: 400, payload: { status: "blocked", reason: "invalid-request" } });
      await f.restart();
      expect(await client.readNumericSpeechPreparation(projectId)).toEqual(saved.status === "saved" ? saved.state : undefined);
      expect([f.audioFactoryCalls, f.audioCalls, f.alignmentCalls]).toEqual([0, 0, 0]);
    } finally { await f.cleanup(); }
  });

  it("binds exact grouped requests to verified audio and requires explicit regeneration after a new review", async () => {
    const f = await pacingShellFixture({ scriptText: { hook, context: "The story continues." } });
    const { client, projectId } = f;
    try {
      const { items, ordinal } = reviewItems();
      const suggestion = reviewRejectedNumericPhrase({ text: hook, options, expressionId: ordinal.expressionId });
      if (suggestion.status !== "ready" || !suggestion.suggestion) throw new Error("Missing ordinal suggestion");
      const { range, grouping } = suggestion.suggestion;
      const last = { segmentId: options.sourceId, expressionId: ordinal.expressionId,
        choice: { kind: "grouped", range, grouping } } satisfies NumericSpeechReviewItem;
      const save = async (mutationId: string, items: NumericSpeechReviewItem[]) => {
        const current = await client.readNumericSpeechPreparation(projectId);
        if (current.status !== "ready") throw new Error(JSON.stringify(current));
        const result = await client.saveNumericSpeechReviewBatch(projectId, {
          actor: "operator", expectedRevision: current.revision, snapshotToken: current.snapshot.snapshotToken, mutationId, items,
        });
        if (result.status !== "saved") throw new Error(JSON.stringify(result));
        return result.state;
      };
      await save("grouped-preflight-partial", items);
      await expect(client.generateNarration(projectId)).rejects.toMatchObject({ payload: { status: "blocked", issues: [
        expect.objectContaining({ expressionId: ordinal.expressionId }),
      ] } });
      expect([f.audioFactoryCalls, f.audioCalls]).toEqual([0, 0]);

      const ready = await save("grouped-preflight-final", [last]);
      const row = ready.decisions.find(row => row.effective?.expression.expressionId === last.expressionId);
      if (!row?.effective?.binding) throw new Error("Missing approved grouping binding");
      const project = await f.dependencies.workspace.loadProject!({ projectId });
      if (project.status !== "loaded") throw new Error("Missing fixture project");
      const persisted = async () => JSON.parse(await readFile(join(project.snapshot.projectPath, "artifacts/narration/active.json"), "utf8"));
      await expect(client.generateNarration(projectId)).resolves.toMatchObject({ status: "succeeded" });
      expect(f.providerRequests.filter(request => request.segmentId === options.sourceId)).toEqual([{ segmentId: options.sourceId, text: hook }]);
      const original = await persisted();
      const segment = original.segments[0];
      const audio = await readFile(join(project.snapshot.projectPath, segment.audioArtifactRef));
      expect(segment.speechPlan).toMatchObject({
        schemaVersion: 3, providerRequestText: hook, inputAudioHash: `sha256:${createHash("sha256").update(audio).digest("hex")}`,
        plan: { schemaVersion: 3, scriptApproval: original.scriptApproval, sourceMap: expect.arrayContaining([
          expect.objectContaining({ selectionReason: "grouped", expressionId: last.expressionId, displayRange: range, spokenRange: range,
            spokenText: suggestion.suggestion.spokenText, groupedPhrase: suggestion.suggestion, effectiveBinding: row.effective.binding,
            choice: { choiceId: row.decision.decisionId, revision: row.decision.revision } }),
          expect.objectContaining({ selectionReason: "reviewed", spokenText: "point" }),
        ]) },
      });

      const calls = f.audioCalls;
      await client.revokeNumericSpeechReview(projectId, { actor: "operator", reason: "Replace review", expectedRevision: ready.revision,
        snapshotToken: ready.snapshot.snapshotToken, expressionId: last.expressionId, decisionId: row.decision.decisionId });
      const updated = await save("grouped-preflight-replacement", [last]);
      expect(updated.decisions.find(row => row.status === "saved" && row.effective?.expression.expressionId === last.expressionId)?.decision.decisionId)
        .not.toBe(row.decision.decisionId);
      await f.restart();
      expect(await f.dependencies.narration!.readReadiness({ projectId })).toMatchObject({
        status: "stale", issues: [expect.objectContaining({ code: "numeric-choice-stale", segmentId: options.sourceId, synthesisRecovery: "regenerate-segment" })],
      });
      expect(await persisted()).toEqual(original);
      expect(f.audioCalls).toBe(calls);
      await expect(client.regenerateNarrationSegment(projectId, options.sourceId)).resolves.toMatchObject({ status: "succeeded" });
      const regenerated = await persisted();
      expect(regenerated.segments[0].speechPlan.plan.planHash).not.toBe(segment.speechPlan.plan.planHash);
      expect(regenerated.segments.slice(1)).toEqual(original.segments.slice(1));
      expect(f.audioCalls).toBe(calls + 1);
    } finally { await f.cleanup(); }
  });

  it("allows scriptable batch save and logical revoke through the same startup service", async () => {
    const f = await pacingShellFixture({ scriptText: { hook } });
    try {
      const { projectId } = f;
      const service = f.dependencies.numericSpeech!;
      const command = await runNumericSpeechCommand({ command: "read-preparation", service, projectId });
      expect(command).toMatchObject({ ok: true, code: "numeric-speech-read-preparation", data: { status: "ready" } });
      const preparation = await f.client.readNumericSpeechPreparation(projectId);
      if (preparation.status !== "ready") throw new Error("Missing preparation snapshot");
      const { items, ordinal } = reviewItems();
      const saved = await runNumericSpeechCommand({
        command: "save-review-batch", service, projectId, actor: "operator", expectedRevision: preparation.revision,
        snapshotToken: preparation.snapshot.snapshotToken, mutationId: "command-runtime-batch", items,
      });
      expect(saved).toMatchObject({ ok: true, data: { status: "saved", committedRevision: 2 } });
      const current = await f.client.readNumericSpeechPreparation(projectId);
      if (current.status !== "ready") throw new Error("Missing saved preparation");
      const currentDecision = current.decisions.find(row => row.effective?.expression.expressionId === items[0].expressionId);
      if (!currentDecision) throw new Error("Missing saved grouped decision");
      const revoke = { actor: "operator", reason: "Reopen the phrase", expectedRevision: current.revision,
        snapshotToken: current.snapshot.snapshotToken, expressionId: items[0].expressionId,
        decisionId: currentDecision.decision.decisionId };
      expect(await f.client.revokeNumericSpeechReview(projectId, revoke)).toMatchObject({
        status: "revoked", state: { revision: 3, unresolved: [
          { segmentId: options.sourceId, expression: { expressionId: items[0].expressionId } },
          { segmentId: options.sourceId, expression: { expressionId: ordinal.expressionId } },
        ] },
      });
      expect(await runNumericSpeechCommand({ command: "revoke-review", service, projectId, ...revoke })).toMatchObject({
        ok: false, code: "numeric-speech-revoke-review", data: { status: "blocked", reason: "conflict" },
      });
    } finally { await f.cleanup(); }
  });

  it("offers generation after the final supported wording saves under current approvals", async () => {
    const f = await pacingShellFixture({ scriptText: { hook: "At that point the account changes." } });
    try {
      const { client, projectId } = f;
      const before = await client.openProject(projectId);
      const preparation = await client.readNumericSpeechPreparation(projectId);
      if (preparation.status !== "ready") throw new Error("Missing preparation snapshot");
      const [{ segmentId, expression }] = preparation.unresolved;
      expect(await client.saveNumericSpeechReviewBatch(projectId, {
        actor: "operator", expectedRevision: preparation.revision, snapshotToken: preparation.snapshot.snapshotToken,
        mutationId: "final-supported-wording", items: [
          { segmentId, expressionId: expression.expressionId, choice: { kind: "wording", wording: { kind: "as-written" } } },
        ],
      })).toMatchObject({ status: "saved", state: { unresolved: [] } });
      expect((await client.readNarrationPreview(projectId)).stage).toMatchObject({
        recommendedNextAction: "generate-audio", numericSpeechPreparation: { approval: "current", unresolved: [] },
      });
      const editorial = ["research_brief", "script", "storyboard"];
      const current = (await client.openProject(projectId)).readiness.filter(card => editorial.includes(card.stageId));
      expect(current).toEqual(before.readiness.filter(card => editorial.includes(card.stageId)));
      expect(current.map(card => card.status)).toEqual(["completed", "completed", "completed"]);
      expect([f.audioFactoryCalls, f.audioCalls, f.alignmentCalls]).toEqual([0, 0, 0]);
    } finally { await f.cleanup(); }
  });

  it("uses Script guidance when the ineligible occurrence spans two linked scenes", async () => {
    const f = await pacingShellFixture({ scriptText: {
      hook: "They counted fifty-two seven-day wonders.",
      context: "First seven marvels were quiet.",
    } });
    try {
      const { client, projectId } = f;
      const initial = await client.readNumericSpeechPreparation(projectId);
      if (initial.status !== "ready") throw new Error("Missing preparation snapshot");
      const [hook, context] = initial.unresolved;
      expect(initial.reviewOptions[hook.expression.expressionId].editorialRecovery).toEqual({ stageId: "storyboard", sceneId: "scene-2" });
      expect(initial.reviewOptions[context.expression.expressionId].editorialRecovery).toEqual({ stageId: "script" });
      const active = await f.dependencies.artifacts!.loadActiveArtifactSet!({ projectId });
      if (active.status !== "loaded" || !active.artifactSet.version) throw new Error("Missing fixture artifact version");
      expect(await client.editArtifact(projectId, {
        stageId: "storyboard", kind: "linked_scene_narration", path: "scene-2", expectedVersion: active.artifactSet.version,
        value: { narration: "counted some wonders.", sections: [{ kind: "hook", text: "They counted some wonders." }] },
      })).toMatchObject({ status: "edited" });
      const pending = await client.readNumericSpeechPreparation(projectId);
      expect(pending).toMatchObject({
        status: "ready", snapshot: { approval: "pending" }, reviewOptions: {
          [context.expression.expressionId]: { editorialRecovery: { stageId: "script" } },
        },
      });
    } finally { await f.cleanup(); }
  });
});
