// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { readdir, rename } from "node:fs/promises";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { findProjectResumeButton, findWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

it.each(["current", "obsolete", "ineligible", "unavailable"] as const)("handles the %s sentence-break review in Narration", async reply => {
  const f = await pacingShellFixture({
    scriptText: { hook: "Kaysing watched the sky. One bright light. Particles reveal the pattern." },
    measuredFirstPhrase: { "script-hook": reply === "ineligible" ? ["Cacing", "watched", "the", "sky,", "sky", "one", "light."]
      : ["Cacing", "watched", "the", "sky,", "one", "bright", "light."] }
  });
  let view: ReturnType<typeof render> | undefined;
  try {
    await f.client.generateNarration(f.projectId);
    await expect(f.client.generateSubtitleTiming(f.projectId)).rejects.toMatchObject({ statusCode: 409 });
    const stage = (await f.client.readNarrationPreview(f.projectId)).stage;
    const preview = stage?.issues.find(issue => issue.sentenceBreakReview);
    vi.stubGlobal("URL", class extends URL {
      static createObjectURL = () => "blob:sentence-break-review";
      static revokeObjectURL = () => {};
    });
    let respond!: (result: { status: "accepted" }) => void;
    const response = new Promise<{ status: "accepted" }>(resolve => { respond = resolve; });
    const accept = vi.fn<NonNullable<typeof f.client.acceptCaptionWording>>(reply === "current" ? f.client.acceptCaptionWording! : () => response);
    view = render(<App apiClient={{ ...f.client, acceptCaptionWording: accept }} />);
    fireEvent.click(await findProjectResumeButton("Caption service verification"));
    fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
    const blockers = within(await screen.findByRole("region", { name: "Narration blockers" }));
    if (reply === "ineligible") {
      expect((await blockers.findByText("Speech recognition:", { selector: "strong" })).parentElement?.querySelector("mark")?.textContent).toBe("Cacing");
      expect(blockers.queryByRole("button", { name: "Confirm wording and sentence break" })).toBeNull();
      expect(screen.getByRole("button", { name: "Retry subtitle timing" })).toBeTruthy();
      expect(screen.getByRole("button", { name: "Regenerate script-hook" })).toBeTruthy();
      return;
    }
    expect(await blockers.findByText("Cacing watched the sky, one", { selector: "p" })).toBeTruthy();
    expect(blockers.getAllByText("Kaysing watched the sky. One", { selector: "p" })).toHaveLength(1);
    const confirm = blockers.getByRole("button", { name: "Confirm wording and sentence break" });
    expect(confirm).toHaveProperty("disabled", true);
    expect(blockers.queryByRole("button", { name: "Accept approved wording" })).toBeNull();
    if (reply === "unavailable") {
      const folder = (await readdir(f.root, { withFileTypes: true })).find(entry => entry.isDirectory())!.name;
      const wav = join(f.root, folder, stage!.segments.find(segment => segment.segmentId === "script-hook")!.audioArtifactRef!);
      await rename(wav, wav + ".missing");
      fireEvent.click(blockers.getByRole("button", { name: "Listen to original audio" }));
      expect(await blockers.findByText(/Could not load the original audio/)).toBeTruthy();
      expect(confirm).toHaveProperty("disabled", true);
      expect(screen.getByRole("button", { name: "Retry subtitle timing" })).toBeTruthy();
      expect(screen.getByRole("button", { name: "Regenerate script-hook" })).toBeTruthy();
      return;
    }
    fireEvent.click(blockers.getByRole("button", { name: "Listen to original audio" }));
    const audio = await blockers.findByLabelText("Original narration excerpt");
    let start = 1;
    Object.defineProperties(audio, {
      played: { get: () => ({ length: 1, start: () => start, end: () => 2 }) },
      duration: { value: 2 }
    });
    fireEvent.ended(audio);
    expect(confirm).toHaveProperty("disabled", true);
    expect(accept).not.toHaveBeenCalled();

    start = 0;
    fireEvent.ended(audio);
    expect(confirm).toHaveProperty("disabled", false);
    fireEvent.click(confirm);
    expect(accept).toHaveBeenCalledWith(f.projectId, preview?.audioPreviewId, expect.objectContaining({ decision: "wording-and-sentence-break" }));
    if (reply === "obsolete") {
      fireEvent.click(await findWorkflowTab("Script"));
      await screen.findByRole("tab", { name: /^3 Script /, selected: true });
      expect(accept.mock.calls[0][2]?.signal?.aborted).toBe(true);
      await act(async () => { respond({ status: "accepted" }); await response; });
      expect(screen.queryByText(/Wording and sentence break saved/)).toBeNull();
    } else {
      expect(await blockers.findByText(/Wording and sentence break saved.*Refresh captions from existing alignment/)).toBeTruthy();
      expect(screen.getByRole("button", { name: "Export subtitles" })).toHaveProperty("disabled", true);
    }
  } finally { view?.unmount(); vi.unstubAllGlobals(); await f.cleanup(); }
}, 60_000);
