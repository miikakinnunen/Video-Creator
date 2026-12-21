// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { App } from "../../src/frontend/App.js";
import { findProjectResumeButton, findWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

describe("inspectable automatic caption replacements", () => {
  it.each(["ready", "blocked"])("shows one correction and precise durable recovery in the %s preview path", async path => {
    const f = await pacingShellFixture();
    let view: ReturnType<typeof render> | undefined;
    try {
      await f.client.generateNarration(f.projectId);
      await f.client.generateSubtitleTiming(f.projectId);
      const folder = (await readdir(f.root, { withFileTypes: true })).find(p => p.isDirectory())!.name;
      const rawPath = join(f.root, folder, "artifacts/narration/speech-alignment-raw.json");
      const raw = JSON.parse(await readFile(rawPath, "utf8"));
      const words = raw.segments[0].phrases[0].words;
      words.splice(3, 2, { ...words[3], text: "luminous", endSeconds: words[4].endSeconds });
      await writeFile(rawPath, JSON.stringify(raw));
      await f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" });
      const calls = [f.audioCalls, f.alignmentCalls];
      await f.restart();
      const readAudio = vi.fn(f.client.readCaptionWarningAudio);
      const client = { ...f.client, readCaptionWarningAudio: readAudio, readNarrationPreview: async (projectId: string) => {
        const r = await f.client.readNarrationPreview(projectId);
        return path === "blocked" ? { ...r, status: "blocked" as const, issues: [] } : r;
      } };
      async function mount() {
        view = render(<App apiClient={client} />);
        fireEvent.click(await findProjectResumeButton("Caption service verification"));
        fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
        return within(await screen.findByRole("region", { name: "Narration workflow status" }));
      }
      const summary = await mount();
      expect(await summary.findByText("Next action: Export subtitles")).toBeTruthy();
      expect(screen.getAllByText(/Intended caption corrected “luminous”/)).toHaveLength(1);
      const details = summary.getByText(/Intended caption corrected “luminous”/).closest("details");
      expect(details).not.toBeNull();
      fireEvent.click(within(details!).getByText(/Intended caption corrected/));
      expect(within(details!).getByText("Observed: luminous")).toBeTruthy();
      expect(within(details!).getByText("Approved: bright and")).toBeTruthy();
      expect(within(details!).getByText(/Source support:/)).toBeTruthy();
      expect(within(details!).getByText(/Original word IDs:/)).toBeTruthy();
      let previewId: string | undefined;
      if (path === "ready") {
        const createObjectURL = vi.fn(() => "blob:caption-excerpt"), revokeObjectURL = vi.fn();
        vi.stubGlobal("URL", class extends URL { static createObjectURL = createObjectURL; static revokeObjectURL = revokeObjectURL; });
        expect(readAudio).not.toHaveBeenCalled();
        fireEvent.click(await within(details!).findByRole("button", { name: "Listen to original audio" }));
        await within(details!).findByLabelText("Original narration excerpt");
        previewId = readAudio.mock.calls[0][1];
        const clip = Buffer.from(await (await readAudio.mock.results[0].value).arrayBuffer());
        expect(clip.toString("ascii", 0, 4)).toBe("RIFF");
        const source = await readFile(join(f.root, folder, raw.segments[0].audioArtifactRef));
        const rate = source.readUInt32LE(24), stride = source.readUInt16LE(32);
        const firstFrame = Math.max(0, Math.floor(words[3].startSeconds * rate) - rate);
        const lastFrame = Math.min((source.length - 44) / stride, Math.ceil(words[3].endSeconds * rate) + rate);
        expect(clip.subarray(44)).toEqual(source.subarray(44 + firstFrame * stride, 44 + lastFrame * stride));
        fireEvent.click(within(details!).getByText(/Intended caption corrected/));
        await waitFor(() => expect(revokeObjectURL).toHaveBeenCalledWith("blob:caption-excerpt"));
      }
      const refresh = screen.getByRole("button", { name: "Refresh captions from existing alignment" });
      await waitFor(() => expect(refresh.hasAttribute("disabled")).toBe(false));
      fireEvent.click(refresh);
      await summary.findByText(/^Generate timing succeeded/);
      await waitFor(() => expect(refresh.hasAttribute("disabled")).toBe(false));
      raw.segments[0].phrases[0].words[3].text = "not";
      await writeFile(rawPath, JSON.stringify(raw));
      fireEvent.click(refresh);
      await summary.findByText("Next action: Review caption failure");
      await waitFor(() => {
        expect(screen.getByRole("button", { name: "Refresh Narration & Subtitles" })).toHaveProperty("disabled", false);
      });
      const observed = await summary.findByText("not", { selector: "mark" });
      const blocker = within(observed.closest("article")!);
      expect(blocker.getByText("Approved script:", { selector: "strong" }).parentElement?.querySelector("mark")?.textContent).toBe("bright and");
      expect(summary.getByText(/Original anchors:/)).toBeTruthy();
      expect(summary.getByText(/Earlier successful action:/)).toBeTruthy();
      expect(summary.queryByText(/^Generate timing succeeded/)).toBeNull();
      expect(screen.getAllByText("not", { selector: "mark" })).toHaveLength(1);
      expect(blocker.queryByRole("button", { name: "Accept approved wording" })).toBeNull();
      const protectedIssue = (await f.client.readNarrationPreview(f.projectId)).stage?.issues
        .find(issue => issue.conflict?.observedText === "not");
      expect(protectedIssue?.audioPreviewId).toBeTruthy();
      await expect(f.client.acceptCaptionWording!(f.projectId, protectedIssue!.audioPreviewId!)).rejects.toMatchObject({ statusCode: 409 });
      const listen = await blocker.findByRole("button", { name: "Listen to original audio" });
      let blockedPreviewId: string | undefined;
      if (path === "ready") {
        fireEvent.click(listen);
        await blocker.findByLabelText("Original narration excerpt");
        blockedPreviewId = readAudio.mock.lastCall![1];
        const clip = Buffer.from(await (await readAudio.mock.results.at(-1)!.value).arrayBuffer());
        const source = await readFile(join(f.root, folder, raw.segments[0].audioArtifactRef));
        const rate = source.readUInt32LE(24), stride = source.readUInt16LE(32);
        const firstFrame = Math.max(0, Math.floor(words[3].startSeconds * rate) - rate);
        const lastFrame = Math.min((source.length - 44) / stride, Math.ceil(words[3].endSeconds * rate) + rate);
        expect(clip.subarray(44)).toEqual(source.subarray(44 + firstFrame * stride, 44 + lastFrame * stride));
        expect(summary.getByText("Next action: Review caption failure")).toBeTruthy();
        expect(screen.getByRole("button", { name: "Export subtitles" })).toHaveProperty("disabled", true);
      }
      view!.unmount(); view = undefined;
      await f.restart();
      const reloaded = await mount();
      expect(await reloaded.findByText("Next action: Review caption failure")).toBeTruthy();
      expect(within(reloaded.getByText("not", { selector: "mark" }).closest("article")!).getByRole("button", { name: "Listen to original audio" })).toBeTruthy();
      expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
      if (previewId && blockedPreviewId) {
        await f.client.regenerateNarrationSegment(f.projectId, raw.segments[0].segmentId);
        for (const id of [previewId, blockedPreviewId]) {
          await expect(f.client.readCaptionWarningAudio(f.projectId, id)).rejects.toMatchObject({ statusCode: 409 });
        }
      }
    } finally { view?.unmount(); vi.unstubAllGlobals(); await f.cleanup(); }
  }, 30_000);
});

it("saves a listening-confirmed caption mismatch and publishes it from original alignment after restart", async () => {
  const f = await pacingShellFixture();
  let view: ReturnType<typeof render> | undefined;
  try {
    await f.client.generateNarration(f.projectId);
    await f.client.generateSubtitleTiming(f.projectId);
    const folder = (await readdir(f.root, { withFileTypes: true })).find(entry => entry.isDirectory())!.name;
    const projectPath = join(f.root, folder), narrationPath = join(projectPath, "artifacts/narration");
    const rawPath = join(narrationPath, "speech-alignment-raw.json");
    const raw = JSON.parse(await readFile(rawPath, "utf8"));
    const phrase = raw.segments[0].phrases[0];
    phrase.words[0].text = "Light ma";
    phrase.words[1].text = "-kes";
    phrase.words[5].text = "dim";
    phrase.text = phrase.words.map((word: { text: string }) => word.text).join(" ");
    const original = JSON.stringify(raw);
    await writeFile(rawPath, original);
    const audio = join(projectPath, raw.segments[0].audioArtifactRef);
    const recorded = await readFile(audio);
    await expect(f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" }))
      .rejects.toMatchObject({ statusCode: 409 });
    const calls = [f.audioCalls, f.alignmentCalls];
    const preview = (await f.client.readNarrationPreview(f.projectId)).stage?.issues.find(issue => issue.wordingReview === "available");
    expect(preview?.conflict?.approvedText).toBe("creates");

    vi.stubGlobal("URL", class extends URL { static createObjectURL = () => "blob:caption-review"; static revokeObjectURL = () => {}; });
    view = render(<App apiClient={f.client} />);
    fireEvent.click(await findProjectResumeButton("Caption service verification"));
    fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
    const approved = await screen.findByText("creates", { selector: "mark" });
    const blocker = within(approved.closest("article")!);
    const accept = blocker.getByRole("button", { name: "Accept approved wording" });
    expect(accept).toHaveProperty("disabled", true);
    fireEvent.click(blocker.getByRole("button", { name: "Listen to original audio" }));
    const player = await blocker.findByLabelText("Original narration excerpt");
    expect(accept).toHaveProperty("disabled", true);
    fireEvent.ended(player);
    expect(accept).toHaveProperty("disabled", false);
    fireEvent.click(accept);
    await blocker.findByText(/Approved wording saved/);
    expect(screen.getByRole("button", { name: "Export subtitles" })).toHaveProperty("disabled", true);
    view.unmount(); view = undefined;

    await f.restart();
    expect((await f.client.readNarrationPreview(f.projectId)).stage?.issues)
      .toContainEqual(expect.objectContaining({ code: "missing-timing" }));
    await expect(f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" }))
      .resolves.toMatchObject({ status: "succeeded" });
    const published = JSON.parse(await readFile(join(narrationPath, "speech-timing.json"), "utf8"));
    expect(published.reconciliation.replacements).toContainEqual(expect.objectContaining({
      approvedText: "Light creates", observedText: "Light ma -kes", wordingAcceptanceId: preview?.audioPreviewId,
      sourceWordIds: [phrase.words[0].wordId, phrase.words[1].wordId],
      startSeconds: phrase.words[0].startSeconds, endSeconds: phrase.words[1].endSeconds,
      beforeAnchors: [], afterAnchors: []
    }));
    expect(await readFile(rawPath, "utf8")).toBe(original);
    expect(await readFile(audio)).toEqual(recorded);
    expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
    await f.restart();
    await expect(f.client.exportSubtitles(f.projectId)).resolves.toMatchObject({ status: "succeeded" });
    await expect(f.client.generateProductionTimeline(f.projectId)).resolves.toMatchObject({ status: "succeeded" });
    await expect(f.client.acceptCaptionWording!(f.projectId, preview!.audioPreviewId!)).rejects.toMatchObject({ statusCode: 409 });
  } finally { view?.unmount(); vi.unstubAllGlobals(); await f.cleanup(); }
}, 30_000);

it.each([
  { spoken: "twelve", recognized: "12-", config: { numeric: true } },
  { spoken: "eleven’s", recognized: "11's", config: {
    scriptText: { hook: "Light reveals Apollo eleven’s dark landing site. Particles reveal the pattern." },
    measuredFirstPhrase: { "script-hook": ["Light", "reveals", "Apollo", "eleven’s", "dark", "landing", "site."] }
  } }
])("offers an equivalent-number review for $recognized and refreshes the existing audio", async ({ spoken, recognized, config }) => {
  const f = await pacingShellFixture(config);
  let view: ReturnType<typeof render> | undefined;
  try {
    await f.client.generateNarration(f.projectId);
    await f.client.generateSubtitleTiming(f.projectId);
    const folder = (await readdir(f.root, { withFileTypes: true })).find(entry => entry.isDirectory())!.name;
    const narrationPath = join(f.root, folder, "artifacts/narration");
    const rawPath = join(narrationPath, "speech-alignment-raw.json");
    const raw = JSON.parse(await readFile(rawPath, "utf8"));
    const phrase = raw.segments[0].phrases[0];
    const word = phrase.words.find((source: { text: string }) => source.text === spoken);
    word.text = recognized;
    phrase.text = phrase.words.map((source: { text: string }) => source.text).join(" ");
    const rawText = JSON.stringify(raw);
    await writeFile(rawPath, rawText);
    await expect(f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" }))
      .rejects.toMatchObject({ statusCode: 409 });
    const calls = [f.audioCalls, f.alignmentCalls];

    vi.stubGlobal("URL", class extends URL { static createObjectURL = () => "blob:number-review"; static revokeObjectURL = () => {}; });
    view = render(<App apiClient={f.client} />);
    fireEvent.click(await findProjectResumeButton("Caption service verification"));
    fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
    const observed = await screen.findByText(recognized, { selector: "mark" });
    const blocker = within(observed.closest("article")!);
    const confirm = blocker.getByRole("button", { name: "Confirm equivalent number" });
    expect(confirm).toHaveProperty("disabled", true);
    fireEvent.click(blocker.getByRole("button", { name: "Listen to original audio" }));
    fireEvent.ended(await blocker.findByLabelText("Original narration excerpt"));
    fireEvent.click(confirm);
    await blocker.findByText(/Number equivalence confirmed/);
    view.unmount(); view = undefined;

    await f.restart();
    await expect(f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" }))
      .resolves.toMatchObject({ status: "succeeded" });
    await expect(f.client.exportSubtitles(f.projectId)).resolves.toMatchObject({ status: "succeeded" });
    expect(await readFile(rawPath, "utf8")).toBe(rawText);
    expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
  } finally { view?.unmount(); vi.unstubAllGlobals(); await f.cleanup(); }
}, 30_000);

it("ignores an obsolete timing response after leaving Narration", async () => {
  const f = await pacingShellFixture();
  let view: ReturnType<typeof render> | undefined;
  try {
    await f.client.generateNarration(f.projectId);
    await f.client.generateSubtitleTiming(f.projectId);
    const stage = (await f.client.readNarrationPreview(f.projectId)).stage!;
    let release!: (value: Awaited<ReturnType<typeof f.client.generateSubtitleTiming>>) => void;
    const response = new Promise<Awaited<ReturnType<typeof f.client.generateSubtitleTiming>>>(resolve => { release = resolve; });
    const openProject = vi.fn(f.client.openProject);
    const timing = vi.fn(() => response);
    view = render(<App apiClient={{ ...f.client, openProject, generateSubtitleTiming: timing }} />);
    fireEvent.click(await findProjectResumeButton("Caption service verification"));
    fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
    const refresh = await screen.findByRole("button", { name: "Refresh captions from existing alignment" });
    await waitFor(() => expect(refresh.hasAttribute("disabled")).toBe(false));
    fireEvent.click(refresh);
    await waitFor(() => expect(timing).toHaveBeenCalledTimes(1));
    fireEvent.click(await findWorkflowTab("Script"));
    await screen.findByRole("tab", { name: /^3 Script /, selected: true });
    const count = openProject.mock.calls.length;
    await act(async () => {
      release({ status: "blocked", issues: [{ code: "caption-correspondence-unresolved", message: "Obsolete caption conflict" }], stage });
      await response;
    });
    expect(openProject).toHaveBeenCalledTimes(count);
    expect(screen.queryByText("Obsolete caption conflict")).toBeNull();
    expect(screen.getByRole("tab", { name: /^3 Script /, selected: true })).toBeTruthy();
  } finally { view?.unmount(); await f.cleanup(); }
}, 20_000);
