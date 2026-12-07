import { describe, expect, it } from "vitest";
import { runNumericSpeechCommand } from "../../src/index.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { reviewedMismatchSource, reviewedPhrases } from "./fixtures.js";

describe("reviewed pronunciation through the default shell", () => {
  it("persists both actions via HTTP and commands and guides explicit generation before audio exists", async () => {
    const f = await pacingShellFixture({ scriptText: { hook: reviewedPhrases.verb.source, context: reviewedPhrases.date.source } });
    const { projectId, client } = f;
    const assertStage = async (action: "review-numeric-speech" | "generate-audio", expressions: string[]) => {
      const { stage } = await client.readNarrationPreview(projectId);
      expect(stage?.recommendedNextAction).toBe(action);
      expect(stage?.segments).toHaveLength(6);
      expect(stage?.segments.every(segment => segment.audioValidity === "missing")).toBe(true);
      expect(stage?.issues.flatMap(issue => issue.expression ? [issue.expression] : [])).toEqual(expressions);
      const readiness = await client.readNarrationReadiness(projectId);
      expect(readiness.stage?.recommendedNextAction).toBe(action);
    };
    const read = async () => {
      const state = await client.readNumericSpeech(projectId);
      if (state.status !== "ready") throw new Error(JSON.stringify(state));
      return state;
    };
    try {
      const initial = await read();
      const literal = initial.expressions.find(e => e.expression.text === reviewedPhrases.verb.phrase)!;
      const custom = initial.expressions.find(e => e.expression.text === reviewedPhrases.date.phrase)!;
      const request = { expectedRevision: initial.revision, expressionId: literal.expression.expressionId,
        binding: literal.bindings["new-synthesis"], mode: "new-synthesis" as const, actor: "operator", reviewedWording: { kind: "as-written" } as const };
      await assertStage("review-numeric-speech", [reviewedPhrases.verb.phrase, reviewedPhrases.date.phrase]);
      expect(await client.setNumericPronunciation(projectId, request)).toMatchObject({ status: "saved", revision: 1 });
      await assertStage("review-numeric-speech", [reviewedPhrases.date.phrase]);
      await expect(client.setNumericPronunciation(projectId, request)).rejects.toMatchObject({ statusCode: 409, payload: { reason: "conflict" } });
      expect(await client.setNumericPronunciation(projectId, { ...request, expectedRevision: 1, expressionId: custom.expression.expressionId,
        binding: custom.bindings["new-synthesis"], reviewedWording: { kind: "spoken", text: reviewedPhrases.date.spoken } }))
        .toMatchObject({ status: "saved", revision: 2, decision: { spokenText: reviewedPhrases.date.spoken } });
      await assertStage("generate-audio", []);
      await f.restart();
      const afterRestart = await read();
      expect(afterRestart.decisions.map(entry => entry.status)).toEqual(["saved", "saved"]);
      await assertStage("generate-audio", []);
      const revoke = { expectedRevision: 2, expressionId: request.expressionId,
        binding: afterRestart.decisions[0].revokeBinding!, actor: request.actor, reason: "Review again" };
      expect(await client.revokeNumericPronunciation(projectId, revoke)).toMatchObject({ status: "revoked", revision: 3 });
      await assertStage("review-numeric-speech", [reviewedPhrases.verb.phrase]);
      expect(await runNumericSpeechCommand({ command: "set", service: f.dependencies.numericSpeech, projectId,
        ...request, expectedRevision: 3 })).toMatchObject({ ok: true, data: { status: "saved", revision: 4 } });
      await assertStage("generate-audio", []);
      expect([f.audioFactoryCalls, f.audioCalls, f.alignmentCalls]).toEqual([0, 0, 0]);
    } finally { await f.cleanup(); }
  }, 30000);

  it("reports the recorded plan's expected words with measured mismatch and bounded playback", async () => {
    const f = await pacingShellFixture({ scriptText: {
      hook: reviewedMismatchSource,
    } });
    const { client, projectId } = f;
    try {
      const state = await client.readNumericSpeech(projectId);
      if (state.status !== "ready") throw new Error(JSON.stringify(state));
      const entry = state.expressions.find(row => row.expression.text === "point")!;
      expect(await client.setNumericPronunciation(projectId, { actor: "operator", expectedRevision: state.revision,
        expressionId: entry.expression.expressionId, binding: entry.bindings["new-synthesis"], mode: "new-synthesis",
        reviewedWording: { kind: "spoken", text: "Point" } })).toMatchObject({ status: "saved" });
      expect(await client.generateNarration(projectId)).toMatchObject({ status: "succeeded" });
      await expect(client.generateSubtitleTiming(projectId)).rejects.toMatchObject({ statusCode: 409, payload: { status: "blocked" } });
      const issues = (await client.readNarrationPreview(projectId)).stage?.issues;
      const mismatch = issues?.find(issue => issue.segmentId === "script-hook" && issue.conflict?.observedText.includes("bright"));
      expect(mismatch, JSON.stringify(issues)).toMatchObject({ expectedSpokenText: "Point", audioPreviewId: expect.any(String),
        conflict: { approvedText: expect.stringContaining("point"), observedText: expect.stringContaining("bright") } });
      expect(mismatch?.wordingReview).toBeUndefined();
      const clip = await client.readCaptionWarningAudio(projectId, mismatch!.audioPreviewId!);
      expect(Buffer.from(await clip.arrayBuffer()).toString("ascii", 0, 4)).toBe("RIFF");
      await expect(client.acceptCaptionWording!(projectId, mismatch!.audioPreviewId!)).rejects.toMatchObject({ statusCode: 409 });
    } finally { await f.cleanup(); }
  }, 30000);
});
