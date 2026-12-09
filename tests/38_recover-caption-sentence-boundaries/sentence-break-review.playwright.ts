import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createLocalShellServer } from "../../src/backend/server.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

async function openNarration(page: Page) {
  await page.getByRole("button", { name: /^(Open project|Resume )/ }).click();
  await page.getByRole("tab", { name: /Narration & Subtitles/ }).click();
}

test("plays, saves, reloads and publishes a measured sentence-break review", async ({ page }) => {
  test.setTimeout(60_000);
  const fixture = await pacingShellFixture({
    scriptText: { hook: "Kaysing watched the sky. One bright light. Particles reveal the pattern." },
    measuredFirstPhrase: { "script-hook": ["Cacing", "watched", "the", "sky,", "one", "bright", "light."] }
  });
  const server = createLocalShellServer(fixture.dependencies);
  const pending = new Set<Promise<void>>();
  let closing = false;
  try {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route("**/api/**", async route => {
      if (closing) return route.abort();
      const request = route.request();
      const url = new URL(request.url());
      const forward = async () => {
        const response = await server.inject({ url: url.pathname + url.search, method: request.method() as "GET" | "POST",
          headers: request.headers(), payload: request.postDataBuffer() ?? undefined });
        await route.fulfill({ status: response.statusCode, body: response.rawPayload,
          headers: Object.fromEntries(Object.entries(response.headers).map(([name, value]) => [name, String(value)])) });
      };
      const response = forward();
      pending.add(response);
      try { await response; } finally { pending.delete(response); }
    });
    const post = (suffix: string) => page.waitForResponse(response => response.request().method() === "POST"
      && new URL(response.url()).pathname.endsWith(suffix));
    await page.goto("/");
    await openNarration(page);
    const generation = post("/narration/generate");
    await page.getByRole("button", { name: "Generate narration", exact: true }).click();
    expect((await generation).status()).toBe(200);
    const timing = post("/narration/timing");
    await page.getByRole("button", { name: "Generate subtitle timing", exact: true }).click();
    expect((await timing).status()).toBe(409);

    const blocker = page.getByRole("region", { name: "Narration blockers" });
    await expect(blocker.getByText("Observed passage: Cacing watched the sky, one")).toBeVisible();
    await expect(blocker.getByText("Proposed passage: Kaysing watched the sky. One")).toBeVisible();
    const confirm = blocker.getByRole("button", { name: "Confirm wording and sentence break" });
    await expect(confirm).toBeDisabled();
    const excerpt = page.waitForResponse(response => response.url().includes("/narration/caption-warning-audio/"));
    await blocker.getByRole("button", { name: "Listen to original audio" }).click();
    expect((await excerpt).headers()["content-type"]).toMatch(/^audio\/wav/u);
    const audio = blocker.getByLabel("Original narration excerpt");
    await audio.evaluate(async element => { await (element as HTMLAudioElement).play(); });
    await expect(confirm).toBeEnabled();
    const save = post("/accept");
    await confirm.click();
    expect((await save).status()).toBe(200);
    await expect(blocker.getByText(/Wording and sentence break saved.*Refresh captions from existing alignment/)).toBeVisible();

    await page.reload();
    await openNarration(page);
    await expect(blocker.getByText(/Wording and sentence break saved/)).toBeVisible();
    const calls = [fixture.audioCalls, fixture.alignmentCalls];
    const refresh = post("/narration/timing");
    await page.getByRole("button", { name: "Refresh captions from existing alignment" }).click();
    const refreshed = await refresh;
    expect(refreshed.request().postDataJSON()).toEqual({ alignmentMode: "reuse-current" });
    expect(refreshed.status()).toBe(200);
    const exported = post("/narration/export");
    await page.getByRole("button", { name: "Export subtitles", exact: true }).click();
    expect((await exported).status()).toBe(200);
    await expect(page.getByRole("button", { name: "Generate production timeline" })).toBeEnabled();
    expect([fixture.audioCalls, fixture.alignmentCalls]).toEqual(calls);

    const workspace = await fixture.dependencies.workspace.loadProject!({ projectId: fixture.projectId });
    if (workspace.status !== "loaded") throw new Error("Missing browser smoke workspace");
    const json = JSON.parse(await readFile(join(workspace.snapshot.projectPath, "artifacts/narration/subtitles.json"), "utf8"));
    expect(json.cues.map((cue: { text: string }) => cue.text).join(" ").replace(/\s+/gu, " ")).toContain("Kaysing watched the sky. One bright light.");
    expect(json.reconciliation.replacements).toContainEqual(expect.objectContaining({ confirmedSentenceBreak: expect.any(Object) }));
  } finally {
    closing = true;
    await Promise.allSettled(pending);
    try { await server.close(); } finally { await fixture.cleanup(); }
  }
});
