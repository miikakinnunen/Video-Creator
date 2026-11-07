// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../../src/frontend/App.js";
import { ShellApiError } from "../../src/frontend/api-client.js";
import { findProjectResumeButton, findWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { captionShellFixture } from "./fixtures/caption-shell-fixture.js";

async function openNarration() {
  fireEvent.click(await findProjectResumeButton("Caption service verification"));
  fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
  await screen.findByRole("region", { name: "Narration workflow status" });
  await settled();
}
const summary = () => within(screen.getByRole("region", { name: "Narration workflow status" }));
async function settled() {
  await waitFor(() => expect(screen.getByRole("button", { name: "Refresh readiness" }).hasAttribute("disabled")).toBe(false));
  // Numeric source reads use the narration activation barrier. Finish the
  // mounted read before this sequential workflow starts another mutation.
  await waitFor(() => expect(screen.queryByText("Loading pronunciation…")).toBeNull());
}

describe("caption recovery through startup, typed routes and mounted App", () => {
  it("retains current failure after reload/retry and recovers to export then timeline guidance", async () => {
    const fixture = await captionShellFixture();
    let view: ReturnType<typeof render> | undefined;
    try {
      const { client, projectId } = fixture;
      expect(await client.generateNarration(projectId)).toMatchObject({ status: "succeeded", stage: { recommendedNextAction: "generate-timing" } });
      expect(await client.readNarrationPreview(projectId)).toMatchObject({ stage: { timing: { status: "missing" }, recommendedNextAction: "generate-timing" } });
      fixture.setDense(true);
      view = render(<App apiClient={client} />);
      await openNarration();
      expect(summary().getByText("Next action: Generate speech timing")).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Regenerate script-hook" }));
      await waitFor(() => expect(summary().getByText(/Regenerate segment succeeded at/)).toBeTruthy());
      await settled();
      fireEvent.click(screen.getByRole("button", { name: "Generate subtitle timing" }));
      expect(await screen.findByText("Subtitle generation is blocked.", {}, { timeout: 10_000 })).toBeTruthy();
      await settled();
      expect(summary().getByText(/Earlier successful action: Regenerate segment/)).toBeTruthy();
      expect(summary().queryByText(/Generate timing succeeded/)).toBeNull();
      expect(summary().getByText("Next action: Review caption failure")).toBeTruthy();
      expect(summary().getByText("Segment: script-hook")).toBeTruthy();
      expect(summary().getByText(/Cue: cue-script-hook-/)).toBeTruthy();
      expect(summary().getByText(/Available display time: at most 0\.0\d+ seconds\./)).toBeTruthy();
      expect(summary().getByText("Required display time: 1.1 seconds.")).toBeTruthy();
      expect((await screen.findByRole("link", { name: "Review caption failure" })).getAttribute("href")).toBe("#caption-failure-review");
      await waitFor(() => expect(fixture.requests.filter(request => request.url.endsWith("/narration/timing") && request.status === 409)).toHaveLength(1));
      await settled();
      const blocked = fixture.requests.filter(request => request.url.endsWith("/narration/timing") && request.status === 409);
      expect(blocked[0].payload).toMatchObject({ status: "blocked", stage: { readiness: { status: "blocked" }, recommendedNextAction: "review-caption-failure" } });
      const dashboard = await act(async () => client.openProject(projectId));
      expect(dashboard.readiness.find(card => card.stageId === "narration_subtitles")).toMatchObject({ status: "blocked", summary: "Review caption failure details before retrying subtitle timing." });

      // Fresh dependency graph + fresh mount, preserving only on-disk project evidence.
      view.unmount();
      await fixture.restart();
      view = render(<App apiClient={client} />);
      await openNarration();
      expect(await screen.findByText("Subtitle generation is blocked.", {}, { timeout: 10_000 })).toBeTruthy();
      expect(summary().queryByText(/succeeded at/)).toBeNull();
      const retry = screen.getByRole("button", { name: "Retry subtitle timing" });
      expect(retry.hasAttribute("disabled")).toBe(false);
      expect(screen.getByRole("button", { name: "Export subtitles" }).hasAttribute("disabled")).toBe(true);
      fireEvent.click(retry);
      await waitFor(() => expect(fixture.requests.filter(request => request.url.endsWith("/narration/timing") && request.status === 409)).toHaveLength(2));
      await settled();
      expect(summary().getByText("Subtitle generation is blocked.")).toBeTruthy();
      expect(summary().queryByText(/Generate timing succeeded/)).toBeNull();
      await act(async () => {
        await expect(client.exportSubtitles(projectId)).rejects.toBeInstanceOf(ShellApiError);
        await expect(client.generateProductionTimeline(projectId)).rejects.toBeInstanceOf(ShellApiError);
      });

      fixture.setDense(false);
      const callsBeforeRecovery = fixture.audioCalls;
      fireEvent.click(screen.getByRole("button", { name: "Retry subtitle timing" }));
      // This includes timing publication and authoritative workflow refresh.
      // Use the same bounded wait as the other production operations here.
      await waitFor(() => expect(summary().getByText("Next action: Export subtitles")).toBeTruthy(), { timeout: 10_000 });
      await settled();
      expect(summary().queryByText("Subtitle generation is blocked.")).toBeNull();
      await waitFor(() => expect(screen.queryByRole("link", { name: "Review caption failure" })).toBeNull());
      fireEvent.click(screen.getByRole("button", { name: "Export subtitles" }));
      await waitFor(() => expect(summary().getByText("Next action: Generate production timeline")).toBeTruthy(), { timeout: 10_000 });
      await settled();
      fireEvent.click(screen.getByRole("button", { name: "Generate production timeline" }));
      await waitFor(() => expect(summary().getByText("Next action: Prepare successor package")).toBeTruthy(), { timeout: 10_000 });
      await settled();
      const recovered = await act(async () => client.openProject(projectId));
      expect(recovered.readiness.find(card => card.stageId === "narration_subtitles")?.status).toBe("completed");
      expect(fixture.audioCalls).toBe(callsBeforeRecovery);
      expect(fixture.requests.every(request => [200, 201, 409].includes(request.status)),
        JSON.stringify(fixture.requests.filter(request => ![200, 201, 409].includes(request.status)), null, 2)).toBe(true);
    } finally {
      view?.unmount();
      await fixture.cleanup();
    }
  }, 60_000);
});
