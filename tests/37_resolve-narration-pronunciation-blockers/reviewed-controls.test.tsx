// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { NumericSpeechPanel } from "../../src/frontend/numeric-speech-panel.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import { composeNumericSpeechPlan } from "../../src/narration/numeric-speech-plan.js";
import type { MutateNumericSpeechResult, NumericPronunciationDecision, NumericSpeechReadState } from "../../src/narration/numeric-speech-service.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech, type ReviewedWording } from "../../src/shared/numeric-speech.js";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { reviewedPhrases } from "./fixtures.js";

afterEach(cleanup);
const scriptApproval = createNarrationStateFixture().scriptApproval;
function state(displayText: string, segmentId: string): NumericSpeechReadState {
  return { status: "ready", revision: 0, decisions: [], history: [],
    plans: { [segmentId]: composeNumericSpeechPlan({ segmentId, displayText, scriptApproval, documentRevision: 0 }) },
    expressions: parseNumericSpeech(displayText, { sourceId: segmentId, policy: NUMERIC_SPEECH_POLICY }).expressions.map(expression => ({
      segmentId, displayText, expression, interpretationOptions: [], bindings: { "new-synthesis": `${segmentId}-binding` },
      reviewedWording: { asWritten: expression.text },
    })) };
}
function saved(before: NumericSpeechReadState, wording: ReviewedWording): Exclude<MutateNumericSpeechResult, { status: "blocked" }> {
  const [entry] = before.expressions;
  const spokenText = wording.kind === "as-written" ? entry.expression.text : wording.text;
  const decision: NumericPronunciationDecision = { schemaVersion: 2, decisionId: "choice", action: "set", revision: 1,
    actor: "local-operator", createdAt: scriptApproval.approvedAt, previousHash: "previous", hash: "current", mode: "new-synthesis",
    source: { scriptApproval, text: entry.displayText }, binding: entry.bindings["new-synthesis"], segmentId: entry.segmentId,
    expression: entry.expression, reviewedWording: wording, spokenText };
  return { status: "saved", revision: 1, nextAction: "regenerate-audio", decision, state: { ...before, revision: 1, history: [decision],
    decisions: [{ decision, status: "saved", revokeBinding: "latest-revoke-binding" }], plans: { [entry.segmentId]: composeNumericSpeechPlan({
      segmentId: entry.segmentId, displayText: entry.displayText, scriptApproval, documentRevision: 1,
      choices: [{ expressionId: entry.expression.expressionId, choiceId: decision.decisionId, revision: 1, reviewedWording: wording }],
    }) } } };
}

it("keeps exact spoken and source previews, then sends a current bound save and revoke", async () => {
  const model = state(reviewedPhrases.date.source, "hook");
  const reviewedWording = { kind: "spoken", text: reviewedPhrases.date.spoken } as const;
  const result = saved(model, reviewedWording);
  const api = { readNumericSpeech: vi.fn(async () => model), setNumericPronunciation: vi.fn(async () => result),
    revokeNumericPronunciation: vi.fn(async () => ({ ...result, status: "revoked" as const, revision: 2,
      state: { ...model, revision: 2, history: result.state.history, decisions: result.state.decisions.map(entry => ({ ...entry, status: "revoked" as const })) } }))
  } as unknown as ShellApiClient;
  const onChanged = vi.fn(async () => {});
  render(<NumericSpeechPanel {...{ apiClient: api, projectId: "project", disabled: false, onChanged }} sourceVersion="initial" />);
  const card = within(await screen.findByRole("group", { name: /Pronunciation hook/ }));
  expect(card.getByText(reviewedPhrases.date.phrase, { selector: "mark" })).toBeTruthy();
  expect(card.getByRole("radio", { name: "Use wording as written" })).toBeTruthy();
  expect(card.getByText(reviewedPhrases.date.phrase, { selector: "output" })).toBeTruthy();
  fireEvent.click(card.getByRole("radio", { name: "Set spoken wording" }));
  const input = card.getByRole("textbox", { name: "Spoken wording" });
  fireEvent.change(input, { target: { value: reviewedPhrases.date.spoken } });
  expect(card.getByText(reviewedPhrases.date.spoken, { selector: "output" })).toBeTruthy();
  fireEvent.click(card.getByRole("button", { name: "Save pronunciation" }));
  await waitFor(() => expect(api.setNumericPronunciation).toHaveBeenCalledWith("project", expect.objectContaining({ reviewedWording,
    expectedRevision: 0, expressionId: model.expressions[0].expression.expressionId, binding: "hook-binding", mode: "new-synthesis" }), expect.anything()));
  const decisions = within(await screen.findByRole("region", { name: "Saved pronunciation decisions" }));
  expect(decisions.getByText("saved", { selector: "strong" })).toBeTruthy();
  fireEvent.change(decisions.getByRole("textbox", { name: "Revocation reason" }), { target: { value: "Review again" } });
  fireEvent.click(decisions.getByRole("button", { name: "Revoke pronunciation" }));
  expect(await decisions.findByText("revoked", { selector: "strong" })).toBeTruthy();
  expect(api.revokeNumericPronunciation).toHaveBeenCalledWith("project", expect.objectContaining({ expectedRevision: 1,
    binding: "latest-revoke-binding", reason: "Review again" }), expect.anything());
  expect(onChanged).toHaveBeenCalledTimes(2);
});

it("ignores a save from an earlier source and holds a stale revision until reload", async () => {
  const initial = state(reviewedPhrases.verb.source, "hook"), refreshed = state(reviewedPhrases.date.source, "context");
  let resolveSave!: (result: MutateNumericSpeechResult) => void;
  const pending = new Promise<MutateNumericSpeechResult>(resolve => { resolveSave = resolve; });
  const set = vi.fn().mockReturnValueOnce(pending).mockResolvedValue({ status: "blocked", reason: "conflict", issues: [
    { code: "numeric-choice-stale", message: "Reload current pronunciation to use the latest revision." },
  ] });
  const api = { readNumericSpeech: vi.fn().mockResolvedValueOnce(initial).mockResolvedValue(refreshed), setNumericPronunciation: set } as unknown as ShellApiClient;
  const onChanged = vi.fn(async () => {});
  const props = { apiClient: api, projectId: "project", disabled: false, onChanged };
  const { rerender } = render(<NumericSpeechPanel {...props} sourceVersion="before" />);
  fireEvent.click(await screen.findByRole("button", { name: "Save pronunciation" }));
  await waitFor(() => expect(set).toHaveBeenCalledTimes(1));
  rerender(<NumericSpeechPanel {...props} sourceVersion="after" />);
  const card = within(await screen.findByRole("group", { name: /Pronunciation context/ }));
  await act(async () => resolveSave(saved(initial, { kind: "as-written" })));
  expect(set.mock.calls[0][2].signal.aborted).toBe(true);
  expect(screen.queryByRole("group", { name: /Pronunciation hook/ })).toBeNull();
  expect(onChanged).not.toHaveBeenCalled();
  const save = card.getByRole("button", { name: "Save pronunciation" }) as HTMLButtonElement;
  fireEvent.click(save);
  expect(await screen.findByText("Reload current pronunciation to use the latest revision.")).toBeTruthy();
  expect(save.disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Reload pronunciation state" }));
  await waitFor(() => expect(save.disabled).toBe(false));
});

it("surfaces saved wording when a refresh finds a blocker for its exact occurrence", async () => {
  const model = state(reviewedPhrases.date.source, "hook");
  const result = saved(model, { kind: "as-written" });
  const apiClient = { readNumericSpeech: vi.fn(async () => result.state) } as unknown as ShellApiClient;
  const props = { apiClient, projectId: "project", disabled: false, onChanged: async () => {} };
  const { rerender } = render(<NumericSpeechPanel {...props} sourceVersion="before" />);
  expect(await screen.findByRole("button", { name: "Optional pronunciation overrides (1)" })).toBeTruthy();
  expect(screen.queryByRole("group", { name: /Pronunciation hook/ })).toBeNull();

  const issue = { code: "numeric-pronunciation-required", message: "Review this wording against the recording.",
    segmentId: "hook", expressionId: model.expressions[0].expression.expressionId };
  rerender(<NumericSpeechPanel {...props} sourceVersion="after" issues={[issue]} />);
  const card = within(await screen.findByRole("group", { name: /Pronunciation hook/ }));
  expect(card.getByText("Action required: pronunciation review")).toBeTruthy();
  expect(card.getByText(issue.message)).toBeTruthy();
  await waitFor(() => expect(screen.queryByText("Loading pronunciation…")).toBeNull());
});
