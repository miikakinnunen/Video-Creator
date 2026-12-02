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
      expect(await summary.findByText("Observed: not")).toBeTruthy();
      expect(within(summary.getByText("Observed: not").closest("div")!).getByText("Approved: bright and")).toBeTruthy();
      expect(summary.getByText(/Original anchors:/)).toBeTruthy();
      expect(summary.getByText(/Earlier successful action:/)).toBeTruthy();
      expect(summary.queryByText(/^Generate timing succeeded/)).toBeNull();
      expect(screen.getAllByText("Observed: not")).toHaveLength(1);
      view!.unmount(); view = undefined;
      await f.restart();
      const reloaded = await mount();
      expect(await reloaded.findByText("Next action: Review caption failure")).toBeTruthy();
      expect(reloaded.getByText("Observed: not")).toBeTruthy();
      expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
      if (previewId) {
        await f.client.regenerateNarrationSegment(f.projectId, raw.segments[0].segmentId);
        await expect(f.client.readCaptionWarningAudio(f.projectId, previewId)).rejects.toMatchObject({ statusCode: 409 });
      }
    } finally { view?.unmount(); vi.unstubAllGlobals(); await f.cleanup(); }
  }, 30_000);
});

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
