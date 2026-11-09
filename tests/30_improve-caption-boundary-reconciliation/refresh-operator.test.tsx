// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../../src/frontend/App.js";
import { findProjectResumeButton, findWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

describe("caption refresh operator control", () => {
  it("offers explicit refresh with cache recovery and succeeds without invoking speech models", async () => {
    const f = await pacingShellFixture({ substituteWord: "sentence-start" });
    let timingAction: Promise<unknown> | undefined;
    const client = { ...f.client, generateSubtitleTiming: (...args: Parameters<typeof f.client.generateSubtitleTiming>) => {
      const result = f.client.generateSubtitleTiming(...args);
      timingAction = result;
      return result;
    } };
    let view: ReturnType<typeof render> | undefined;
    try {
      await f.client.generateNarration(f.projectId);
      view = render(<App apiClient={client} />);
      fireEvent.click(await findProjectResumeButton("Caption service verification"));
      fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
      await screen.findByRole("region", { name: "Narration workflow status" });
      await waitFor(() => expect(screen.getByRole("button", { name: "Refresh readiness" }).hasAttribute("disabled")).toBe(false));
      const refresh = screen.getByRole("button", { name: "Refresh captions from existing alignment" });
      expect(screen.getByText(/If alignment is missing or stale/)).toBeTruthy();
      const before = [f.audioCalls, f.alignmentCalls];
      fireEvent.click(refresh);
      await screen.findByText(/Cached caption refresh requires current raw alignment/);
      expect([f.audioCalls, f.alignmentCalls]).toEqual(before);
      fireEvent.click(screen.getByRole("button", { name: "Generate subtitle timing" }));
      // The real six-segment timing action may exceed the DOM query's 1 s
      // default. Assert its result, then require the UI to show that result.
      expect(timingAction).toBeDefined();
      await act(async () => { expect(await timingAction).toMatchObject({ status: "succeeded" }); });
      await screen.findByText("Next action: Export subtitles");
      await waitFor(() => expect(refresh.hasAttribute("disabled")).toBe(false));
      const calls = [f.audioCalls, f.alignmentCalls];
      fireEvent.click(refresh);
      await waitFor(() => expect(f.requests.filter(r => r.url.endsWith("/narration/timing"))).toHaveLength(3));
      await waitFor(() => expect(refresh.hasAttribute("disabled")).toBe(false));
      expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
      expect(f.requests.filter(r => r.url.endsWith("/narration/timing")).map(r => r.status)).toEqual([409, 200, 200]);
    } finally { view?.unmount(); await f.cleanup(); }
  }, 20_000);
});
