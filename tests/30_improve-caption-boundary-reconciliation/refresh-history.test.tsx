// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { App } from "../../src/frontend/App.js";
import { findProjectResumeButton, findWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

describe("caption refresh history and listening warnings", () => {
  it("preserves successful history, labels failed refresh honestly and retains warnings across exports and restart", async () => {
    const wait = { timeout: 30_000 };
    const f = await pacingShellFixture({ substituteWord: "sentence-start" });
    let view: ReturnType<typeof render> | undefined;
    try {
      await f.client.generateNarration(f.projectId);
      await f.client.generateSubtitleTiming(f.projectId);
      await f.client.exportSubtitles(f.projectId);
      await f.client.generateProductionTimeline(f.projectId);
      const folder = (await readdir(f.root, { withFileTypes: true })).find(p => p.isDirectory())!.name;
      const project = join(f.root, folder), narration = join(project, "artifacts/narration");
      const state = JSON.parse(await readFile(join(narration, "active.json"), "utf8"));
      const previousCaptions = await Promise.all(["json", "srt", "vtt"].map(format => readFile(join(narration, `subtitles.${format}`), "utf8")));
      const timingBytes = await readFile(join(narration, "speech-timing.json"), "utf8");
      const rawBytes = await readFile(join(narration, "speech-alignment-raw.json"), "utf8");
      const calls = [f.audioCalls, f.alignmentCalls];
      view = render(<App apiClient={f.client} />);
      fireEvent.click(await findProjectResumeButton("Caption service verification", wait));
      fireEvent.click(await findWorkflowTab("Narration & Subtitles", wait));
      await screen.findByRole("region", { name: "Narration workflow status" }, wait);
      const summary = () => within(screen.getByRole("region", { name: "Narration workflow status" }));
      const refresh = await screen.findByRole("button", { name: "Refresh captions from existing alignment" }, wait);
      await waitFor(() => expect(refresh.hasAttribute("disabled")).toBe(false), wait);
      fireEvent.click(refresh);
      await summary().findByText("Next action: Export subtitles", undefined, wait);
      await waitFor(() => expect(refresh.hasAttribute("disabled")).toBe(false), wait);
      const refreshedBytes = await readFile(join(narration, "active.json"), "utf8");
      const refreshed = JSON.parse(refreshedBytes);
      expect(refreshed.version.version).toBeGreaterThan(state.version.version);
      expect(refreshed.exports).toEqual([]);
      expect(refreshed.warnings.filter((w: any) => w.code === "script-word-reconciled")).toHaveLength(6);
      expect((await f.dependencies.timeline!.readiness({ projectId: f.projectId })).status).not.toBe("ready");
      for (const [index, format] of ["json", "srt", "vtt"].entries()) {
        expect(await readFile(join(narration, "versions", `v${state.version.version}`, `subtitles.${format}`), "utf8")).toBe(previousCaptions[index]);
      }
      const archivedTiming = await Promise.all((await readdir(join(narration, "timing-history"))).map(name => readFile(join(narration, "timing-history", name), "utf8")));
      expect(archivedTiming).toContain(timingBytes);
      const stale = JSON.parse(timingBytes); stale.segments[0].inputAudioHash = "sha256:superseded";
      await writeFile(join(narration, "speech-timing.json"), JSON.stringify(stale));
      const staleRaw = JSON.parse(rawBytes); staleRaw.segments[0].inputAudioHash = "sha256:superseded";
      await writeFile(join(narration, "speech-alignment-raw.json"), JSON.stringify(staleRaw));
      fireEvent.click(refresh);
      await waitFor(() => expect(f.requests.filter(r => r.url.endsWith("/narration/timing")).at(-1)?.status).toBe(409), wait);
      expect(await summary().findByText("Caption refresh is blocked.", undefined, wait)).toBeTruthy();
      expect(summary().getByText(/Earlier successful action: Generate timing/)).toBeTruthy();
      expect(summary().queryByText(/^Generate timing succeeded/)).toBeNull();
      expect(summary().getAllByText(/listening review is required/)).toHaveLength(6);
      expect(await readFile(join(narration, "active.json"), "utf8")).toBe(refreshedBytes);
      expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
      view.unmount(); view = undefined;
      await f.restart();
      const blocked = await f.client.readNarrationPreview(f.projectId);
      expect(blocked.stage!.readiness.status).not.toBe("ready");
      expect(blocked.stage!.warnings.filter(w => w.code === "script-word-reconciled")).toHaveLength(6);
      await writeFile(join(narration, "speech-timing.json"), timingBytes);
      await writeFile(join(narration, "speech-alignment-raw.json"), rawBytes);
      await f.client.exportSubtitles(f.projectId);
      await f.client.generateProductionTimeline(f.projectId);
      await f.restart();
      const ready = await f.client.readNarrationPreview(f.projectId);
      expect(ready.stage!.recommendedNextAction).toBe("prepare-package");
      expect(ready.stage!.warnings.filter(w => w.code === "script-word-reconciled")).toHaveLength(6);
      expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
    } finally { view?.unmount(); await f.cleanup(); }
  }, 240_000);
});
