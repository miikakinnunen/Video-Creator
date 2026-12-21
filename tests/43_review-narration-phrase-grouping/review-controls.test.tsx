// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { ShellApiError, type ShellApiClient } from "../../src/frontend/api-client.js";
import { NumericSpeechPanel } from "../../src/frontend/numeric-speech-panel.js";
import type { NumericSpeechPreparationState, SaveNumericSpeechReviewBatchResult } from "../../src/narration/numeric-speech-service.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech, reviewRejectedNumericPhrase } from "../../src/shared/numeric-speech.js";

const hook = "They counted fifty-two seven-day weeks. The first seven weeks were quiet.";
const context = "At that point the account changes. In the usual chapter numbering, there are a hundred and eight chapters.";

afterEach(cleanup);

function preparation(revision: number, approval: "current" | "pending" = "pending", remove: readonly string[] = []) {
  const segments = [{ segmentId: "script-hook", text: hook }, { segmentId: "script-context", text: context }];
  const unresolved = segments.flatMap(({ segmentId, text }) =>
    parseNumericSpeech(text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segmentId }).expressions
      .filter(expression => !remove.includes(expression.text)).map(expression => ({ segmentId, expression })));
  const reviewOptions = Object.fromEntries(unresolved.map(({ segmentId, expression }) => {
    const text = segments.find(row => row.segmentId === segmentId)!.text;
    const candidate = reviewRejectedNumericPhrase({ text, expressionId: expression.expressionId,
      options: { policy: NUMERIC_SPEECH_POLICY, sourceId: segmentId } });
    return [expression.expressionId, {
      ...(candidate.status === "ready" && candidate.suggestion ? { grouping: candidate } : {}),
      ...(expression.text === "point" ? { reviewedWording: { asWritten: "point" } } : {}),
    }];
  }));
  return {
    status: "ready", revision,
    snapshot: { approval, snapshotToken: `script-${approval}`, artifactId: "script", artifactVersion: 1, artifactHash: "script-hash",
      artifactSetHash: "bundle", segments },
    decisions: [], unresolved, reviewOptions,
  } satisfies NumericSpeechPreparationState;
}

function clientFor(initial: NumericSpeechPreparationState) {
  const readNumericSpeechPreparation = vi.fn<ShellApiClient["readNumericSpeechPreparation"]>().mockResolvedValue(initial);
  const saveNumericSpeechReviewBatch = vi.fn<ShellApiClient["saveNumericSpeechReviewBatch"]>();
  const apiClient = { readNumericSpeechPreparation, saveNumericSpeechReviewBatch, readNumericSpeech: async () => ({
    status: "blocked", reason: "unavailable", issues: [],
  }) } as unknown as ShellApiClient;
  return { apiClient, readNumericSpeechPreparation, saveNumericSpeechReviewBatch };
}

function mountedProps(apiClient: ShellApiClient, state: NumericSpeechPreparationState) {
  return { apiClient, projectId: "project-a", disabled: false, onChanged: vi.fn(async () => ({} as unknown)),
    sourceVersion: state.snapshot.snapshotToken,
    preparation: { revision: state.revision, approval: state.snapshot.approval, unresolved: state.unresolved } };
}

async function press(user: ReturnType<typeof userEvent.setup>, control: HTMLElement) {
  control.focus();
  await user.keyboard("{Enter}");
}

async function stageGrouping(user: ReturnType<typeof userEvent.setup>, name: string) {
  const row = within(await screen.findByRole("group", { name }));
  await press(user, row.getByRole("button", { name: "Review phrase" }));
  await press(user, row.getByRole("button", { name: "Add phrase to batch" }));
}

it("reviews via keyboard, previews exact grouping, and keeps an unsubmitted draft after a committed batch and failed workflow read", async () => {
  const user = userEvent.setup();
  const initial = preparation(0);
  const after = preparation(2, "pending", ["fifty-two seven", "point"]);
  const { apiClient, saveNumericSpeechReviewBatch } = clientFor(initial);
  saveNumericSpeechReviewBatch.mockImplementation(async (_projectId, body) => ({
    status: "saved", committedRevision: 2, mutationId: body.mutationId, decisions: [], state: after,
  }));
  const props = mountedProps(apiClient, initial);
  props.onChanged.mockRejectedValueOnce(new Error("Fixture workflow refresh failed")).mockResolvedValueOnce({});
  const { rerender } = render(<NumericSpeechPanel {...props} />);

  expect(await screen.findByText("Script approval is pending. You can save reviews now.")).toBeTruthy();
  const chapters = within(await screen.findByRole("group", { name: "Review hundred and eight" }));
  await press(user, chapters.getByRole("button", { name: "Review phrase" }));
  expect(chapters.getByText("How the app interpreted the highlighted phrase", { selector: "dt" })).toBeTruthy();
  expect(chapters.getByText("A count of 108 chapters")).toBeTruthy();
  expect(chapters.getByRole("status", { name: "Spoken preview" }).textContent).toBe("a hundred and eight chapters");
  const modifier = within(await screen.findByRole("group", { name: "Review fifty-two seven" }));
  await press(user, modifier.getByRole("button", { name: "Review phrase" }));
  expect(modifier.getByText("Script context")).toBeTruthy();
  expect(modifier.getByText("fifty-two seven-day weeks", { selector: "mark" })).toBeTruthy();
  expect(modifier.getByRole("status", { name: "Spoken preview" }).textContent).toBe("fifty-two seven-day weeks");
  await user.click(modifier.getByText("Adjust highlighted words"));
  const start = modifier.getByRole("combobox", { name: "Start word" });
  await user.selectOptions(start, within(start).getByRole("option", { name: "counted" }));
  expect((modifier.getByRole("button", { name: "Add phrase to batch" }) as HTMLButtonElement).disabled).toBe(true);
  expect(modifier.queryByRole("status", { name: "Spoken preview" })).toBeNull();
  await press(user, modifier.getByRole("button", { name: "Restore suggested phrase" }));
  expect(modifier.getByRole("status", { name: "Spoken preview" }).textContent).toBe("fifty-two seven-day weeks");
  expect(modifier.getByText("52 weeks, each with 7 days")).toBeTruthy();
  await press(user, modifier.getByRole("button", { name: "Add phrase to batch" }));
  expect(screen.getByRole("checkbox", { name: "Include fifty-two seven-day weeks" })).toBeTruthy();
  await stageGrouping(user, "Review first seven");

  const point = within(screen.getByRole("group", { name: "Review point" }));
  await press(user, point.getByRole("button", { name: "Add to batch" }));
  const remaining = screen.getByRole("checkbox", { name: "Include first seven weeks" });
  await user.click(remaining);
  await press(user, screen.getByRole("button", { name: "Save 2 reviews" }));

  expect(await screen.findByText(/2 reviews saved/)).toBeTruthy();
  expect(screen.getByText("Current workflow readiness could not be checked.")).toBeTruthy();
  expect(screen.getByRole("group", { name: "Review first seven" })).toBeTruthy();
  expect((screen.getByRole("checkbox", { name: "Include first seven weeks" }) as HTMLInputElement).checked).toBe(false);
  expect(saveNumericSpeechReviewBatch).toHaveBeenCalledWith("project-a", expect.objectContaining({ expectedRevision: 0,
    snapshotToken: initial.snapshot.snapshotToken, items: [
      expect.objectContaining({ choice: expect.objectContaining({ kind: "grouped" }) }),
      expect.objectContaining({ choice: { kind: "wording", wording: { kind: "as-written" } } }),
    ] }), expect.anything());
  rerender(<NumericSpeechPanel {...props} disabled />);
  const retry = screen.getByRole("button", { name: "Retry workflow readiness" }) as HTMLButtonElement;
  expect(retry.disabled).toBe(false);
  await press(user, retry);
  await waitFor(() => expect(props.onChanged).toHaveBeenCalledTimes(2));
  expect(saveNumericSpeechReviewBatch).toHaveBeenCalledTimes(1);
});

it("retains a staged review across conflict and a new approval snapshot, and ignores a late save from the previous project", async () => {
  const user = userEvent.setup();
  const initial = preparation(0);
  const refreshed = preparation(1, "current");
  const { apiClient, readNumericSpeechPreparation, saveNumericSpeechReviewBatch } = clientFor(initial);
  saveNumericSpeechReviewBatch.mockRejectedValueOnce(new ShellApiError("fixture", 409, {
    status: "blocked", reason: "conflict", issues: [{ code: "numeric-choice-stale", message: "Load the current decision revision." }],
  }));
  let resolveSave!: (result: SaveNumericSpeechReviewBatchResult) => void;
  saveNumericSpeechReviewBatch.mockImplementationOnce(() => new Promise(resolve => { resolveSave = resolve; }));
  const props = mountedProps(apiClient, initial);
  const { rerender } = render(<NumericSpeechPanel {...props} />);
  await stageGrouping(user, "Review first seven");
  await press(user, screen.getByRole("button", { name: "Save 1 review" }));
  expect(await screen.findByText("Load the current decision revision.")).toBeTruthy();
  expect((screen.getByRole("button", { name: "Save 1 review" }) as HTMLButtonElement).disabled).toBe(true);
  readNumericSpeechPreparation.mockResolvedValue(refreshed);
  await press(user, screen.getByRole("button", { name: "Reload reviews" }));
  const save = screen.getByRole("button", { name: "Save 1 review" }) as HTMLButtonElement;
  await waitFor(() => expect(save.disabled).toBe(false));
  await press(user, save);
  await waitFor(() => expect(saveNumericSpeechReviewBatch).toHaveBeenCalledTimes(2));
  const pendingRequest = saveNumericSpeechReviewBatch.mock.calls[1][1];
  expect(pendingRequest).toMatchObject({ expectedRevision: 1, snapshotToken: refreshed.snapshot.snapshotToken });
  rerender(<NumericSpeechPanel {...props} projectId="project-b" />);
  await act(async () => resolveSave({ status: "saved", mutationId: pendingRequest.mutationId,
    committedRevision: 2, decisions: [], state: preparation(2, "current", ["first seven"]) }));
  expect(saveNumericSpeechReviewBatch.mock.calls[1][2]?.signal?.aborted).toBe(true);
  expect(screen.queryByText(/review saved/)).toBeNull();
  expect(props.onChanged).not.toHaveBeenCalled();
  expect(await screen.findByRole("group", { name: "Review first seven" })).toBeTruthy();
  expect(screen.queryByRole("checkbox", { name: "Include first seven weeks" })).toBeNull();
});
