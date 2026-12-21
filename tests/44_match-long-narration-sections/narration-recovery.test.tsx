// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { findProjectResumeButton, findWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { segmentId, timingFixture } from "./runtime-fixture.js";

async function openNarration(view: ReturnType<typeof render>) {
  fireEvent.click(await findProjectResumeButton("Caption service verification"));
  fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
  return within(await view.findByRole("region", { name: "Narration blockers" }, { timeout: 20_000 }));
}

it("shows a localized partition failure and explains why unchanged cached refresh repeats it", async () => {
  const f = await timingFixture("repeated");
  let view: ReturnType<typeof render> | undefined;
  try {
    const { client, projectId } = f;
    await expect(client.generateSubtitleTiming(projectId)).rejects.toMatchObject({ statusCode: 409 });
    await f.restart();
    view = render(<App apiClient={client} />);
    const panel = await openNarration(view);

    expect(await panel.findByText(/Refreshing the same alignment will repeat this blocker/i)).toBeTruthy();
    expect(panel.getByText(segmentId, { exact: false })).toBeTruthy();
    expect(panel.getByText(/No safe window boundary/)).toBeTruthy();
    expect(panel.getByText(/Source support/)).toBeTruthy();
    expect(panel.queryByRole("button", { name: /accept approved wording|confirm wording/i })).toBeNull();
    expect(panel.getByText("Approved excerpt:").parentElement?.textContent).toMatch(/^Approved excerpt: reverberation.{1,226}…$/u);
    const calls = f.counts();

    const refresh = screen.getByRole("button", { name: "Refresh captions from existing alignment" });
    const requestCount = f.requests.length;
    fireEvent.click(refresh);
    await waitFor(() => {
      expect(f.requests.slice(requestCount)).toContainEqual(expect.objectContaining({
        method: "POST", url: expect.stringContaining("/narration/timing"), status: 409,
        payload: { status: "blocked", stage: expect.any(Object), issues: [expect.objectContaining({
          segmentId, partitionFailure: "unsupported-boundary", remediation: expect.stringMatching(/same alignment will repeat/i),
          conflict: expect.objectContaining({ approvedText: expect.stringMatching(/^.{1,239}…$/u) }),
        })] },
      }));
      expect((refresh as HTMLButtonElement).disabled).toBe(false);
    }, { timeout: 20_000 });
    expect(f.counts()).toEqual(calls);
  } finally { view?.unmount(); await f.cleanup(); }
}, 60_000);

it("keeps the existing listening, confirmation and cached refresh actions for a genuine wording conflict", async () => {
  const f = await timingFixture("wording-review");
  let view: ReturnType<typeof render> | undefined;
  vi.stubGlobal("URL", class extends URL {
    static createObjectURL = () => "blob:long-narration-review";
    static revokeObjectURL = () => {};
  });
  try {
    await expect(f.client.generateSubtitleTiming(f.projectId)).rejects.toMatchObject({ statusCode: 409 });
    const calls = f.counts();
    view = render(<App apiClient={f.client} />);
    const panel = await openNarration(view);
    expect(panel.queryByText(/Refreshing the same alignment will repeat this blocker/i)).toBeNull();
    fireEvent.click(panel.getByRole("button", { name: "Listen to original audio" }));
    fireEvent.ended(await panel.findByLabelText("Original narration excerpt", {}, { timeout: 20_000 }));
    fireEvent.click(panel.getByRole("button", { name: "Accept approved wording" }));
    expect(await panel.findByText(/Approved wording saved/, {}, { timeout: 20_000 })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Refresh captions from existing alignment" }));
    await waitFor(() => {
      expect(f.requests).toContainEqual(expect.objectContaining({
        method: "POST", url: expect.stringContaining("/narration/timing"), status: 200,
      }));
      expect(screen.queryByRole("button", { name: "Accept approved wording" })).toBeNull();
      expect(screen.getByRole("button", { name: "Export subtitles" })).toHaveProperty("disabled", false);
    }, { timeout: 20_000 });
    expect(f.counts()).toEqual(calls);
  } finally { view?.unmount(); vi.unstubAllGlobals(); await f.cleanup(); }
}, 60_000);

it("shows both passages and highlights an extra recognized word in a saved blocker", async () => {
  const f = await timingFixture("extra-word");
  let view: ReturnType<typeof render> | undefined;
  try {
    await expect(f.client.generateSubtitleTiming(f.projectId)).rejects.toMatchObject({ statusCode: 409 });
    await f.restart();
    view = render(<App apiClient={f.client} />);
    const panel = await openNarration(view);

    const recognized = (await panel.findByText("Speech recognition:")).parentElement!;
    const approved = panel.getByText("Approved script:").parentElement!;
    expect(recognized.textContent).toContain("humanity, As Azazel reveals metalworking.");
    expect(recognized.querySelector("mark")?.textContent).toBe("As");
    expect(approved.textContent).toContain("humanity. Azazel reveals metalworking.");
    expect(approved.querySelector("mark")?.textContent).toBe("");
    expect(panel.getAllByText("Speech recognition:")).toHaveLength(1);
    expect(panel.getByRole("button", { name: "Listen to original audio" })).toBeTruthy();
    expect(panel.queryByRole("button", { name: /accept approved wording|confirm wording/i })).toBeNull();
  } finally { view?.unmount(); await f.cleanup(); }
}, 60_000);
