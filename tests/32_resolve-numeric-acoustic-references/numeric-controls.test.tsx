// @vitest-environment jsdom
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import type { NumericSpeechReadState, MutateNumericSpeechResult } from "../../src/narration/numeric-speech-service.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech } from "../../src/shared/numeric-speech.js";
import { composeNumericSpeechPlan } from "../../src/narration/numeric-speech-plan.js";
import { composeNarrationStage } from "../../src/narration/narration-stage.js";
import { createNarrationStateFixture } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { findProjectResumeButton, findWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";

const created = vi.fn(() => "blob:current-preview"), revoked = vi.fn();
beforeEach(() => {
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: created });
  Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revoked });
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });
function deferred<T>() { let resolve!: (v: T) => void; const promise = new Promise<T>(r => { resolve = r; }); return { resolve, promise }; }
function state(text = "Recorded in 1989 with 12.5% growth.", audio = false): NumericSpeechReadState {
  return { status: "ready", revision: 0, decisions: [], history: [],
    plans: { s: composeNumericSpeechPlan({ segmentId: "s", displayText: text, documentRevision: 0, scriptApproval: createNarrationStateFixture().scriptApproval }) },
    expressions: parseNumericSpeech(text, { policy: NUMERIC_SPEECH_POLICY, sourceId: "s" }).expressions.map(expression => ({
      segmentId: "s", displayText: text, expression,
      bindings: { "new-synthesis": "new-binding", ...(audio ? { "existing-audio": "audio-binding" } : {}) },
      interpretationOptions: expression.status === "choice-required" ? expression.interpretationChoices.map(interpretation => ({ interpretation,
        expression: parseNumericSpeech(text, { policy: NUMERIC_SPEECH_POLICY, sourceId: "s", interpretations: [{ ...interpretation, range: expression.range }] }).expressions.find(e => e.expressionId === expression.expressionId)! })) : []
    })) };
}
function saved(read: NumericSpeechReadState, mode: "new-synthesis" | "existing-audio" = "new-synthesis"): MutateNumericSpeechResult {
  const decision = { decisionId: "decision", action: "set", expression: read.expressions[0].expression, segmentId: "s", mode,
    spokenText: "nineteen eighty nine", actor: "operator", revision: read.revision + 1 } as NumericSpeechReadState["history"][number];
  return { status: "saved", revision: read.revision + 1, decision,
    nextAction: mode === "new-synthesis" ? "regenerate-audio" : "refresh-cached-captions",
    state: { ...read, revision: read.revision + 1, history: [decision], decisions: [{ decision, status: "saved", revokeBinding: "fresh-revoke-binding" }] } };
}
function client(read = state(), overrides: Partial<ShellApiClient> = {}) {
  const project = { projectId: "project-1", folderName: "project-one", title: "Project One", source: { kind: "topic" as const, value: "numbers" }, updatedAt: "2026-10-30T08:00:00Z", lastValidStage: "research_brief", stages: [] };
  return { discoverProjects: vi.fn(async () => asProjectDiscovery(({ projects: [project], invalidProjects: [] }))),
    openProject: vi.fn(async () => ({ project, selectedStage: "research_brief", providers: { selections: {}, providers: [] }, readiness: [] })),
    readNarrationPreview: vi.fn(async () => ({ status: "blocked", issues: [] })),
    readNumericSpeech: vi.fn(async () => read),
    setNumericPronunciation: vi.fn(async () => saved(read)),
    revokeNumericPronunciation: vi.fn(async () => ({ status: "revoked", revision: 2, decision: {} , nextAction: "regenerate-audio", state: { ...read, revision: 2, decisions: [] } })),
    readNumericPronunciationPreview: vi.fn(async () => ({ status: "ready", bytes: new Uint8Array([1, 2]), expressionId: read.expressions[0].expression.expressionId, binding: "audio-binding", segmentId: "s" })),
    generateNarration: vi.fn(), generateSubtitleTiming: vi.fn(),
    ...overrides } as unknown as ShellApiClient;
}
const overrideDisclosure = { name: /Optional pronunciation overrides/ };
async function openOverrides() {
  fireEvent.click(await screen.findByRole("button", overrideDisclosure));
}
async function open(api: ShellApiClient, expandOverrides = true) {
  render(<App apiClient={api} />);
  fireEvent.click(await findProjectResumeButton("Project One"));
  fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
  const view = within(await screen.findByRole("region", { name: "Numeric pronunciation" }));
  await waitFor(() => expect(view.queryByText("Loading pronunciation…")).toBeNull());
  const disclosure = view.queryByRole("button", overrideDisclosure);
  if (expandOverrides && disclosure) fireEvent.click(disclosure);
  return view;
}
function card(index = 0) { return within(screen.getAllByRole("group", { name: /Pronunciation s/ })[index]); }

it("labels resolved wording as optional and allows timing generation without saving pronunciation", async () => {
  const read = state("One cat and two boxes.");
  const stage = composeNarrationStage({ projectId: "project-1",
    segments: [{ segmentId: "s", audioValidity: "verified", status: "generated", warnings: [] } as any],
    timing: { status: "missing", cueCount: 0 }, artifacts: [], warnings: [],
    issues: [{ code: "missing-timing", message: "Generate subtitle timing for current narration." }] });
  const api = client(read, {
    readNarrationPreview: vi.fn(async () => ({ status: "ready", segments: stage.segments, warnings: [], stage })) as never,
    generateSubtitleTiming: vi.fn(async () => ({ status: "blocked", issues: [], stage })) as never
  });
  await open(api, false);
  expect(screen.getByRole("button", { name: "Optional pronunciation overrides (2)" }).getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryAllByRole("group", { name: /Pronunciation s/ })).toHaveLength(0);
  expect(await screen.findByText("Next action: Generate speech timing")).toBeTruthy();
  const timing = screen.getByRole("button", { name: "Generate subtitle timing" });
  expect(timing.hasAttribute("disabled")).toBe(false);
  fireEvent.click(timing);
  await waitFor(() => expect(api.generateSubtitleTiming).toHaveBeenCalledExactlyOnceWith("project-1"));
  expect(api.setNumericPronunciation).not.toHaveBeenCalled();
  expect(api.generateNarration).not.toHaveBeenCalled();
});

it("keeps the only required interpretation visible above a long list of optional overrides", async () => {
  const user = userEvent.setup();
  const read = state(`${"One cat and two boxes. ".repeat(10)}It costs $12.50.`);
  await open(client(read), false);
  const disclosure = screen.getByRole("button", { name: "Optional pronunciation overrides (20)" });
  expect(screen.getAllByRole("group", { name: /Pronunciation s/ })).toHaveLength(1);
  expect(card().getByText("Action required: pronunciation review")).toBeTruthy();
  expect((card().getByRole("button", { name: "Save pronunciation" }) as HTMLButtonElement).disabled).toBe(true);
  disclosure.focus();
  await user.keyboard("{Enter}");
  expect(disclosure.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getAllByRole("group", { name: /Pronunciation s/ })).toHaveLength(21);
  expect(card(1).getByText("Optional pronunciation override")).toBeTruthy();
  await user.keyboard(" ");
  expect(disclosure.getAttribute("aria-expanded")).toBe("false");
  expect(screen.getAllByRole("group", { name: /Pronunciation s/ })).toHaveLength(1);
});

it("highlights an actual recording blocker for its exact occurrence despite a resolved synthesis plan", async () => {
  const read = state("One cat and one box.", true);
  const expression = read.expressions[1].expression;
  const issue = { code: "numeric-pronunciation-required", message: "Listen to this occurrence in the recording.", segmentId: "s", expressionId: expression.expressionId };
  const stage = composeNarrationStage({ projectId: "project-1",
    segments: [{ segmentId: "s", audioValidity: "verified", status: "generated", warnings: [] } as any],
    timing: { status: "missing", cueCount: 0 }, artifacts: [], warnings: [], issues: [issue] });
  const api = client(read, { readNarrationPreview: vi.fn(async () => ({ status: "ready", segments: stage.segments, warnings: [], stage })) as never });
  await open(api, false);
  expect(await screen.findByText("Next action: Review numeric speech")).toBeTruthy();
  const destination = screen.getByRole("link", { name: "Review numeric speech" }).getAttribute("href");
  expect(destination).toBe("#numeric-pronunciation");
  expect(document.querySelector(destination!)).toBe(screen.getByRole("region", { name: "Numeric pronunciation" }));
  expect(screen.getAllByRole("group", { name: /Pronunciation s/ })).toHaveLength(1);
  expect(card().getByText("Action required: pronunciation review")).toBeTruthy();
  expect(card().getByText(issue.message)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Generate subtitle timing" }).hasAttribute("disabled")).toBe(true);
});

it.each(["blocked", "ready"])("mounts spoken previews beside exact source before synthesis in %s Narration", async status => {
  const read = state(), api = client(read, { readNarrationPreview: vi.fn(async () => ({ status, segments: [], warnings: [], issues: [] })) as never });
  await open(api);
  expect(card().getByText("nineteen eighty nine", { selector: "output" })).toBeTruthy();
  expect(card(1).getByText("twelve point five percent", { selector: "output" })).toBeTruthy();
  expect(card().getByText(read.expressions[0].displayText, { selector: "p" })).toBeTruthy();
  expect(card().getByText(/year context/i)).toBeTruthy();
  expect(api.generateNarration).not.toHaveBeenCalled();
});

it("requires explicit interpretation, offers server readings and saves with source revision without synthesis", async () => {
  const read = state("Pay $12.50 on 03/04/1989."), api = client(read);
  await open(api);
  expect((card().getByRole("button", { name: "Save pronunciation" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.change(card().getByLabelText("Interpretation"), { target: { value: "0" } });
  expect(card().getByText("twelve dollars and fifty cents", { selector: "output" })).toBeTruthy();
  fireEvent.click(card().getByRole("button", { name: "Save pronunciation" }));
  await waitFor(() => expect(api.setNumericPronunciation).toHaveBeenCalledWith("project-1", expect.objectContaining({
    expressionId: read.expressions[0].expression.expressionId, binding: "new-binding", expectedRevision: 0,
    mode: "new-synthesis", interpretation: { currency: "USD" }, readingId: expect.any(String)
  }), expect.objectContaining({ signal: expect.any(AbortSignal) })));
  expect(await screen.findByText(/Explicitly regenerate audio for s/)).toBeTruthy();
  expect(api.generateNarration).not.toHaveBeenCalled(); expect(api.generateSubtitleTiming).not.toHaveBeenCalled();
});

it("keeps a custom draft when the server rejects changed meaning and exposes ordinary correction guidance", async () => {
  const api = client(state(), { setNumericPronunciation: vi.fn(async (): Promise<MutateNumericSpeechResult> => ({ status: "blocked", reason: "domain", issues: [
    { code: "numeric-semantic-conflict", message: "Reading must preserve the numeric value.", remediation: "Correct the script or recording if the actual number differs." }
  ] })) });
  await open(api);
  fireEvent.change(card().getByLabelText("Spoken reading"), { target: { value: "custom" } });
  fireEvent.change(card().getByLabelText("Custom spoken words"), { target: { value: "nineteen ninety" } });
  fireEvent.click(card().getByRole("button", { name: "Save pronunciation" }));
  expect(await screen.findByText("Reading must preserve the numeric value.")).toBeTruthy();
  expect((card().getByLabelText("Custom spoken words") as HTMLInputElement).value).toBe("nineteen ninety");
  expect(screen.getByText("Correct the script or recording if the actual number differs.")).toBeTruthy();
});

it("requires playback and explicit listening confirmation for original audio, then uses cached-refresh guidance", async () => {
  const read = state("Recorded in 1989.", true), api = client(read, { setNumericPronunciation: vi.fn(async () => saved(read, "existing-audio")) });
  const view = await open(api);
  fireEvent.change(card().getByLabelText("Purpose"), { target: { value: "existing-audio" } });
  expect((card().getByLabelText("I listened and the recording uses these words") as HTMLInputElement).disabled).toBe(true);
  fireEvent.click(card().getByRole("button", { name: "Load recording preview" }));
  const audio = await screen.findByLabelText("Original recording preview");
  expect((card().getByRole("button", { name: "Save pronunciation" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.ended(audio);
  fireEvent.click(card().getByLabelText("I listened and the recording uses these words"));
  fireEvent.click(card().getByRole("button", { name: "Save pronunciation" }));
  expect(await view.findByText(/Refresh source captions from cached timing/)).toBeTruthy();
  expect(api.setNumericPronunciation).toHaveBeenCalledWith("project-1", expect.objectContaining({ mode: "existing-audio", listeningConfirmed: true, binding: "audio-binding" }), expect.any(Object));
  expect(screen.getByText(/Pronunciation does not establish a safe cut/)).toBeTruthy();
  expect(api.generateSubtitleTiming).not.toHaveBeenCalled();
});

it("pauses hidden recording audio and keeps the optional draft and listening confirmation", async () => {
  const api = client(state("Recorded in 1989.", true));
  await open(api);
  fireEvent.change(card().getByLabelText("Purpose"), { target: { value: "existing-audio" } });
  fireEvent.change(card().getByLabelText("Spoken reading"), { target: { value: "custom" } });
  fireEvent.change(card().getByLabelText("Custom spoken words"), { target: { value: "nineteen eighty nine" } });
  fireEvent.click(card().getByRole("button", { name: "Load recording preview" }));
  const audio = await screen.findByLabelText("Original recording preview") as HTMLAudioElement;
  fireEvent.ended(audio);
  fireEvent.click(card().getByLabelText("I listened and the recording uses these words"));
  const pause = vi.spyOn(audio, "pause").mockImplementation(() => {});
  Object.defineProperty(audio, "paused", { value: false });

  const disclosure = screen.getByRole("button", overrideDisclosure);
  fireEvent.click(disclosure);
  expect(pause).toHaveBeenCalledOnce();
  expect(screen.queryByRole("group", { name: /Pronunciation s/ })).toBeNull();
  fireEvent.click(disclosure);
  expect((card().getByLabelText("Custom spoken words") as HTMLInputElement).value).toBe("nineteen eighty nine");
  expect((card().getByLabelText("I listened and the recording uses these words") as HTMLInputElement).checked).toBe(true);
  expect((card().getByRole("button", { name: "Save pronunciation" }) as HTMLButtonElement).disabled).toBe(false);
});

it("revokes a stale orphan using its fresh revoke binding and keeps history visible", async () => {
  const base = state(), result = saved(base); if (result.status === "blocked") throw new Error();
  const read = { ...result.state, expressions: [], decisions: result.state.decisions.map(d => ({ ...d, status: "stale" as const })) };
  const api = client(read);
  await open(api);
  expect(screen.getByText(/stale/i, { selector: "strong" })).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Revocation reason"), { target: { value: "Recheck recording" } });
  fireEvent.click(screen.getByRole("button", { name: "Revoke pronunciation" }));
  await waitFor(() => expect(api.revokeNumericPronunciation).toHaveBeenCalledWith("project-1", expect.objectContaining({ binding: "fresh-revoke-binding", expectedRevision: 1, reason: "Recheck recording" }), expect.any(Object)));
});

it("preserves a newer draft when a save finishes and guards obsolete reads", async () => {
  const read = state(), pending = deferred<MutateNumericSpeechResult>(), api = client(read, { setNumericPronunciation: vi.fn(() => pending.promise) });
  await open(api);
  fireEvent.click(card().getByRole("button", { name: "Save pronunciation" }));
  fireEvent.change(card().getByLabelText("Spoken reading"), { target: { value: "custom" } });
  fireEvent.change(card().getByLabelText("Custom spoken words"), { target: { value: "one thousand nine hundred eighty nine" } });
  await act(async () => pending.resolve(saved(read)));
  expect((card().getByLabelText("Custom spoken words") as HTMLInputElement).value).toBe("one thousand nine hundred eighty nine");
  expect(card().getByText("Draft", { selector: "strong" })).toBeTruthy();
});

it("cancels preview on navigation, ignores late media and disposes loaded URLs", async () => {
  const read = state("Recorded in 1989.", true), pending = deferred<any>();
  const api = client(read, { readNumericPronunciationPreview: vi.fn(() => pending.promise) });
  const { unmount } = render(<App apiClient={api} />);
  fireEvent.click(await findProjectResumeButton("Project One")); fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
  await screen.findByRole("region", { name: "Numeric pronunciation" });
  await waitFor(() => expect(screen.queryByText("Loading pronunciation…")).toBeNull());
  await openOverrides();
  fireEvent.change(card().getByLabelText("Purpose"), { target: { value: "existing-audio" } });
  fireEvent.click(card().getByRole("button", { name: "Load recording preview" }));
  const signal = (vi.mocked(api.readNumericPronunciationPreview).mock.calls[0][2] as { signal: AbortSignal }).signal;
  unmount();
  await act(async () => pending.resolve({ status: "ready", expressionId: read.expressions[0].expression.expressionId, binding: "audio-binding", bytes: new Uint8Array([1]) }));
  expect(signal.aborted).toBe(true); expect(created).not.toHaveBeenCalled();
});

it("supports keyboard reading selection and releases a loaded preview when purpose changes", async () => {
  const user = userEvent.setup(), read = state("Recorded in 1989.", true), api = client(read);
  const { unmount } = render(<App apiClient={api} />);
  fireEvent.click(await findProjectResumeButton("Project One")); fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
  await screen.findByRole("region", { name: "Numeric pronunciation" });
  await waitFor(() => expect(screen.queryByText("Loading pronunciation…")).toBeNull());
  await openOverrides();
  const select = card().getByLabelText("Spoken reading"); select.focus();
  await user.selectOptions(select, "custom");
  await user.type(card().getByLabelText("Custom spoken words"), "nineteen eighty nine");
  fireEvent.change(card().getByLabelText("Purpose"), { target: { value: "existing-audio" } });
  fireEvent.click(card().getByRole("button", { name: "Load recording preview" }));
  await screen.findByLabelText("Original recording preview");
  fireEvent.change(card().getByLabelText("Purpose"), { target: { value: "new-synthesis" } });
  expect(revoked).toHaveBeenCalledWith("blob:current-preview");
  unmount();
});

it("invalidates an in-flight save when source context refreshes and ignores its late result", async () => {
  const { NumericSpeechPanel } = await import("../../src/frontend/numeric-speech-panel.js");
  const read = state(), pending = deferred<MutateNumericSpeechResult>();
  const changed = vi.fn(async () => undefined), api = client(read, { setNumericPronunciation: vi.fn(() => pending.promise) });
  const props = { apiClient: api, projectId: "project-1", disabled: false, onChanged: changed };
  const { rerender } = render(<NumericSpeechPanel {...props} sourceVersion="before" />);
  await openOverrides();
  await waitFor(() => expect(screen.queryByText("Loading pronunciation…")).toBeNull());
  fireEvent.click(card().getByRole("button", { name: "Save pronunciation" }));
  const signal = vi.mocked(api.setNumericPronunciation).mock.calls[0][2]!.signal!;
  rerender(<NumericSpeechPanel {...props} sourceVersion="after" />);
  await waitFor(() => expect(signal.aborted).toBe(true));
  await act(async () => pending.resolve(saved(read)));
  expect(changed).not.toHaveBeenCalled();
  expect(screen.queryByText(/Explicitly regenerate audio for s/)).toBeNull();
});

it("keeps the latest read and draft when an older read resolves after reload", async () => {
  const { NumericSpeechPanel } = await import("../../src/frontend/numeric-speech-panel.js");
  const first = deferred<NumericSpeechReadState>(), second = deferred<NumericSpeechReadState>(), read = state();
  const api = client(read, { readNumericSpeech: vi.fn().mockResolvedValueOnce(read).mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise) });
  const props = { apiClient: api, projectId: "project-1", disabled: false, onChanged: async () => undefined };
  const { rerender } = render(<NumericSpeechPanel {...props} sourceVersion="one" />);
  await openOverrides();
  fireEvent.change(card().getByLabelText("Spoken reading"), { target: { value: "custom" } });
  fireEvent.change(card().getByLabelText("Custom spoken words"), { target: { value: "nineteen eighty nine" } });
  rerender(<NumericSpeechPanel {...props} sourceVersion="two" />);
  rerender(<NumericSpeechPanel {...props} sourceVersion="three" />);
  await act(async () => second.resolve({ ...read, revision: 2 }));
  await act(async () => first.resolve({ ...read, revision: 1, expressions: [] }));
  expect((card().getByLabelText("Custom spoken words") as HTMLInputElement).value).toBe("nineteen eighty nine");
  fireEvent.click(card().getByRole("button", { name: "Save pronunciation" }));
  await waitFor(() => expect(api.setNumericPronunciation).toHaveBeenCalledWith("project-1", expect.objectContaining({ expectedRevision: 2 }), expect.any(Object)));
});

it("clears obsolete playback when source bindings change and cannot confirm a missing preview", async () => {
  const { NumericSpeechPanel } = await import("../../src/frontend/numeric-speech-panel.js");
  const read = state("Recorded in 1989.", true), api = client(read);
  const props = { apiClient: api, projectId: "project-1", disabled: false, onChanged: async () => undefined };
  const { rerender } = render(<NumericSpeechPanel {...props} sourceVersion="before" />);
  await openOverrides();
  await waitFor(() => expect(screen.queryByText("Loading pronunciation…")).toBeNull());
  fireEvent.change(card().getByLabelText("Purpose"), { target: { value: "existing-audio" } });
  fireEvent.click(card().getByRole("button", { name: "Load recording preview" }));
  fireEvent.ended(await screen.findByLabelText("Original recording preview"));
  fireEvent.click(card().getByLabelText("I listened and the recording uses these words"));
  vi.mocked(api.readNumericSpeech).mockResolvedValue({ ...read, expressions: read.expressions.map(e => ({ ...e, bindings: { ...e.bindings, "existing-audio": "replacement" } })) });
  vi.mocked(api.readNumericPronunciationPreview).mockResolvedValue({ status: "blocked", reason: "unavailable", issues: [{ code: "numeric-preview-unavailable", message: "Original support unavailable." }] });
  rerender(<NumericSpeechPanel {...props} sourceVersion="after" />);
  await waitFor(() => expect(revoked).toHaveBeenCalledWith("blob:current-preview"));
  expect(screen.queryByLabelText("Original recording preview")).toBeNull();
  fireEvent.change(card().getByLabelText("Purpose"), { target: { value: "existing-audio" } });
  fireEvent.click(card().getByRole("button", { name: "Load recording preview" }));
  expect(await screen.findByText("Original support unavailable.")).toBeTruthy();
  expect((card().getByRole("button", { name: "Save pronunciation" }) as HTMLButtonElement).disabled).toBe(true);
});

it("blocks retries after a stale mutation and preserves the draft through a current reload", async () => {
  const api = client(state(), { setNumericPronunciation: vi.fn(async (): Promise<MutateNumericSpeechResult> => ({ status: "blocked", reason: "conflict", issues: [{ code: "numeric-choice-stale", message: "Revision changed." }] })) });
  await open(api);
  fireEvent.change(card().getByLabelText("Spoken reading"), { target: { value: "custom" } });
  fireEvent.change(card().getByLabelText("Custom spoken words"), { target: { value: "nineteen eighty nine" } });
  fireEvent.click(card().getByRole("button", { name: "Save pronunciation" }));
  await screen.findByText("Revision changed.");
  expect((card().getByRole("button", { name: "Save pronunciation" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Reload pronunciation state" }));
  await waitFor(() => expect((card().getByRole("button", { name: "Save pronunciation" }) as HTMLButtonElement).disabled).toBe(false));
  expect((card().getByLabelText("Custom spoken words") as HTMLInputElement).value).toBe("nineteen eighty nine");
});

it.each(["read", "save"])("ignores an obsolete project's %s response after navigating to another project", async operation => {
  const first = state(), next = state("Recorded in 2000."), pendingRead = deferred<NumericSpeechReadState>(), pendingSave = deferred<MutateNumericSpeechResult>();
  const api = client(first);
  const project = (projectId: string) => ({ projectId, folderName: projectId, title: projectId === "project-1" ? "Project One" : "Project Two", source: { kind: "topic" as const, value: "numbers" }, updatedAt: "2026-10-30T08:00:00Z", lastValidStage: "research_brief" as const, stages: [] });
  vi.mocked(api.discoverProjects).mockResolvedValue(asProjectDiscovery({ projects: [project("project-1"), project("project-2")], invalidProjects: [] }));
  vi.mocked(api.openProject).mockImplementation(async id => ({ project: project(id), selectedStage: "research_brief", providers: { selections: {}, providers: [] }, readiness: [] }));
  vi.mocked(api.readNumericSpeech).mockImplementation(async id => id === "project-2" ? next : operation === "read" ? pendingRead.promise : first);
  vi.mocked(api.setNumericPronunciation).mockReturnValue(pendingSave.promise);
  render(<App apiClient={api} />);
  fireEvent.click(await findProjectResumeButton("Project One")); fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
  if (operation === "save") {
    await openOverrides();
    await waitFor(() => expect(screen.queryByText("Loading pronunciation…")).toBeNull());
    fireEvent.click(card().getByRole("button", { name: "Save pronunciation" }));
  } else await screen.findByRole("region", { name: "Numeric pronunciation" });
  const signal = operation === "save" ? vi.mocked(api.setNumericPronunciation).mock.calls[0][2]?.signal
    : vi.mocked(api.readNumericSpeech).mock.calls[0][1]?.signal;
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  fireEvent.click(await findProjectResumeButton("Project Two")); fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
  await openOverrides();
  await screen.findByText("Recorded in 2000.", { selector: "p" });
  await act(async () => { pendingRead.resolve(first); pendingSave.resolve(saved(first)); });
  expect(signal?.aborted).toBe(true);
  expect(screen.queryByText("Recorded in 1989 with 12.5% growth.", { selector: "p" })).toBeNull();
  expect(screen.queryByText(/Explicitly regenerate audio for s/)).toBeNull();
});

it("holds further mutations until the successful save's workflow refresh completes", async () => {
  const { NumericSpeechPanel } = await import("../../src/frontend/numeric-speech-panel.js");
  const read = state(), refresh = deferred<unknown>(), api = client(read);
  const props = { apiClient: api, projectId: "project-1", disabled: false, onChanged: () => refresh.promise };
  const { rerender } = render(<NumericSpeechPanel {...props} sourceVersion="before" />);
  await openOverrides();
  await waitFor(() => expect(screen.queryByText("Loading pronunciation…")).toBeNull());
  fireEvent.click(card().getByRole("button", { name: "Save pronunciation" }));
  await screen.findByText(/Explicitly regenerate audio for s/);
  expect((card().getByRole("button", { name: "Save pronunciation" }) as HTMLButtonElement).disabled).toBe(true);
  rerender(<NumericSpeechPanel {...props} sourceVersion="refreshed" />);
  await act(async () => refresh.resolve(undefined));
  await waitFor(() => expect((card().getByRole("button", { name: "Save pronunciation" }) as HTMLButtonElement).disabled).toBe(false));
  expect(screen.queryByText(/Source context refreshed/)).toBeNull();
});

it("keeps explicit digit interpretation when switching an eligible alternative to custom wording", async () => {
  const read = state("Recorded 1989."), api = client(read);
  await open(api);
  const expression = read.expressions[0].expression;
  if (expression.status !== "parsed") throw new Error();
  const digits = expression.readings.find(r => r.interpretation?.numberMode === "digits")!;
  fireEvent.change(card().getByLabelText("Spoken reading"), { target: { value: digits.readingId } });
  fireEvent.change(card().getByLabelText("Spoken reading"), { target: { value: "custom" } });
  fireEvent.change(card().getByLabelText("Custom spoken words"), { target: { value: "one nine eight nine" } });
  fireEvent.click(card().getByRole("button", { name: "Save pronunciation" }));
  await waitFor(() => expect(api.setNumericPronunciation).toHaveBeenCalledWith("project-1", expect.objectContaining({ customText: "one nine eight nine", interpretation: { numberMode: "digits" } }), expect.any(Object)));
});

it("shows unsupported content recovery and disables invalid calendar interpretations", async () => {
  const read = state("Unsupported 1e3 on 13/04/1989."), api = client(read);
  await open(api);
  expect(card().getByText(/Correct unsupported script content/)).toBeTruthy();
  expect((card().getByRole("button", { name: "Save pronunciation" }) as HTMLButtonElement).disabled).toBe(true);
  const options = card(1).getByLabelText("Interpretation") as HTMLSelectElement;
  expect(options.options[1].disabled).toBe(true);
  expect(options.options[2].disabled).toBe(false);
  fireEvent.change(options, { target: { value: "1" } });
  expect(card(1).getByText("April thirteenth nineteen eighty nine", { selector: "output" })).toBeTruthy();
  expect(api.setNumericPronunciation).not.toHaveBeenCalled();
});
