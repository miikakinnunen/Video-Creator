// @vitest-environment jsdom
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../../src/frontend/App.js";
import {
  findProjectResumeButton,
  findWorkflowTab,
} from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { pacingShellFixture } from "./fixtures/pacing-shell-fixture.js";

async function open(wait?: { timeout: number }) {
  fireEvent.click(
    await findProjectResumeButton("Caption service verification"),
  );
  // Reopening a produced project awaits authoritative native/source validation.
  fireEvent.click(await screen.findByRole("tab", { name: /^\d+ Narration & Subtitles / }, wait ?? { timeout: 5000 }));
  await screen.findByRole("region", { name: "Narration workflow status" }, wait);
  await waitFor(() =>
    expect(
      screen
        .getByRole("button", { name: "Refresh readiness" })
        .hasAttribute("disabled"),
    ).toBe(false),
    wait ?? { timeout: 5000 });
}
const summary = () =>
  within(screen.getByRole("region", { name: "Narration workflow status" }));

describe("paced narration workflow through startup, typed client and mounted UI", () => {
  it("shows effective policy and mapped production exports with successor package guidance", async () => {
    const wait = { timeout: 30_000 };
    const f = await pacingShellFixture();
    let view: ReturnType<typeof render> | undefined;
    try {
      await f.client.generateNarration(f.projectId);
      await f.client.generateSubtitleTiming(f.projectId);
      await f.client.exportSubtitles(f.projectId);
      view = render(<App apiClient={f.client} />);
      await open(wait);
      expect(
        await summary().findByText(
          "Scene pause: 1 seconds; visual lead-in: 0.4 seconds.",
          undefined,
          wait,
        ),
      ).toBeTruthy();
      fireEvent.click(
        screen.getByRole("button", { name: "Generate production timeline" }),
      );
      await waitFor(
        () =>
          expect(
            summary().getByText("Next action: Prepare successor package"),
          ).toBeTruthy(),
        wait,
      );
      const preview = await act(async () =>
        f.client.readNarrationPreview(f.projectId),
      );
      expect(preview.stage).toMatchObject({
        pacing: { status: "current", policy: { scenePauseSeconds: 1 } },
        recommendedNextAction: "prepare-package",
      });
      expect(
        preview
          .stage!.artifacts.filter((a) => a.kind.startsWith("subtitle-"))
          .every((a) =>
            a.artifactRef?.includes("production-timeline/captions/"),
          ),
      ).toBe(true);
      view.unmount();
      await f.restart();
      view = render(<App apiClient={f.client} />);
      await open(wait);
      expect(
        await summary().findByText("Next action: Prepare successor package", undefined, wait),
      ).toBeTruthy();
      view.unmount();
      f.setPolicy(1.2);
      await f.restart();
      const stale = await f.client.readNarrationPreview(f.projectId);
      expect(stale.stage).toMatchObject({
        pacing: { status: "stale", policy: { scenePauseSeconds: 1.2 } },
        readiness: { status: "stale" },
        recommendedNextAction: "generate-timeline",
      });
      const calls = [f.audioCalls, f.alignmentCalls];
      view = render(<App apiClient={f.client} />);
      await open(wait);
      fireEvent.click(
        screen.getByRole("button", { name: "Generate production timeline" }),
      );
      await waitFor(
        () =>
          expect(
            summary().getByText("Next action: Prepare successor package"),
          ).toBeTruthy(),
        wait,
      );
      expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
      fireEvent.click(
        await screen.findByRole("button", {
          name: "Prepare successor package",
        }, wait),
      );
      await waitFor(() =>
        expect(
          screen
            .getByRole("tab", { name: /Render/ })
            .getAttribute("aria-selected"),
        ).toBe("true"),
        wait,
      );
    } finally {
      view?.unmount();
      await f.cleanup();
    }
  }, 240_000);
  it("retains scene-specific failure across restart/reload and clears it after corrected alignment and retry", async () => {
    const wait = { timeout: 30_000 };
    const f = await pacingShellFixture({ speechEdgeModelDirectory: "/tmp/video-creator-deliberately-missing-acoustic-model" });
    let view: ReturnType<typeof render> | undefined;
    try {
      await f.client.generateNarration(f.projectId);
      f.setUnsafe(true);
      await f.client.generateSubtitleTiming(f.projectId);
      await f.client.exportSubtitles(f.projectId);
      view = render(<App apiClient={f.client} />);
      await open();
      fireEvent.click(
        screen.getByRole("button", { name: "Generate production timeline" }),
      );
      // The unsafe gap requires an acoustic check. Missing setup remains a hard
      // blocker even when an inconclusive measurement could permit omission.
      await waitFor(
        () => expect(summary().getByText("Scene pacing is blocked.")).toBeTruthy(),
        { timeout: 10_000 },
      );
      expect(summary().getByText("Scene:", { selector: "strong" }).parentElement?.textContent).toBe("Scene: scene-1");
      const failed = f.requests
        .filter((r) => r.url.endsWith("/narration/timeline"))
        .at(-1)!;
      expect(failed).toMatchObject({
        status: 409,
        payload: {
          stage: {
            pacing: { status: "blocked" },
            recommendedNextAction: "review-pacing-failure",
          },
        },
      });
      view.unmount();
      await f.restart();
      view = render(<App apiClient={f.client} />);
      await open();
      expect(
        await summary().findByText("Scene pacing is blocked."),
      ).toBeTruthy();
      fireEvent.click(
        screen.getByRole("button", { name: "Retry production timeline" }),
      );
      await waitFor(
        () => expect(
          f.requests.filter((r) => r.url.endsWith("/narration/timeline")),
        ).toHaveLength(2),
        { timeout: 10_000 },
      );
      const calls = f.audioCalls;
      f.setUnsafe(false);
      await act(async () => {
        await f.client.generateSubtitleTiming(f.projectId);
        await f.client.exportSubtitles(f.projectId);
      });
      view.unmount();
      view = render(<App apiClient={f.client} />);
      await open();
      fireEvent.click(
        screen.getByRole("button", {
          name: /Generate production timeline|Retry production timeline/,
        }),
      );
      const completedAttempts = () => f.requests.filter(r => r.url.endsWith("/narration/timeline"));
      await waitFor(
        () => expect(completedAttempts()).toHaveLength(3),
        wait,
      );
      expect(completedAttempts().at(-1)).toMatchObject({
        status: 200,
        payload: {
          status: "succeeded",
          stage: {
            pacing: { status: "current" },
            recommendedNextAction: "prepare-package",
          },
        },
      });
      expect(await summary().findByText("Next action: Prepare successor package", undefined, wait)).toBeTruthy();
      expect(summary().queryByText("Scene pacing is blocked.")).toBeNull();
      expect(f.audioCalls).toBe(calls);
    } finally {
      view?.unmount();
      await f.cleanup();
    }
  }, 90_000);
});
