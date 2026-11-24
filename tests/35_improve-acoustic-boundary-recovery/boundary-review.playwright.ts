import { expect, test, type Locator } from "@playwright/test";

async function press(button: Locator) {
  await button.focus();
  await button.press("Enter");
}

test("reviews an omitted pause by keyboard and regenerates explicitly at narrow width", async ({ page }) => {
  test.setTimeout(120_000);
  process.env.NODE_ENV = "test";
  const { pacingShellFixture } = await import("../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js");
  const { createReviewablePacingRuntime } = await import("./fixtures/reviewable-pacing-runtime.js");
  const { createLocalShellServer } = await import("../../src/backend/server.js");
  const fixture = await pacingShellFixture({ reviewableBoundary: true });
  const { runtime } = await createReviewablePacingRuntime(fixture.root);
  const server = createLocalShellServer(runtime);
  try {
    await fixture.client.generateNarration(fixture.projectId);
    await fixture.client.generateSubtitleTiming(fixture.projectId);
    await fixture.client.exportSubtitles(fixture.projectId);
    const generated = await runtime.timeline.generate({ projectId: fixture.projectId, nonSpeech: [] });
    expect(generated.status).toBe("generated");
    const requests: { method: string; path: string; status: number }[] = [];
    await page.route("**/api/**", async route => {
      const request = route.request();
      const url = new URL(request.url());
      const response = await server.inject({ url: `${url.pathname}${url.search}`, method: request.method() as "GET" | "POST" | "DELETE",
        headers: request.headers(), payload: request.postDataBuffer() ?? undefined });
      requests.push({ method: request.method(), path: url.pathname, status: response.statusCode });
      const headers = Object.fromEntries(Object.entries(response.headers).map(([name, value]) => [name, String(value)]));
      await route.fulfill({ status: response.statusCode, body: response.rawPayload, headers });
    });
    await page.setViewportSize({ width: 390, height: 844 });
    page.setDefaultTimeout(15_000);
    async function openNarration() {
      await press(page.getByRole("button", { name: "Open project" }));
      const tab = page.getByRole("tab", { name: /Narration & Subtitles/ });
      if (!await tab.isVisible()) await press(page.locator(".vc-workflow-disclosure > summary"));
      await press(tab);
    }
    await page.goto("/");
    await openNarration();
    const trigger = page.getByRole("button", { name: /Review transition from scene-1 to scene-2/ });
    await expect(page.getByRole("region", { name: "Omitted scene pauses" })).toBeVisible();
    await press(trigger);
    const panel = page.getByRole("region", { name: "Transition listening review" });
    await expect(panel.getByRole("heading")).toBeFocused();
    await press(panel.getByRole("button", { name: "Continue without this added pause" }));
    await expect(trigger).toBeFocused();
    expect(requests.filter(row => row.method === "POST" && row.path.endsWith("/review"))).toHaveLength(0);

    const reopenedReview = page.waitForResponse(response =>
      response.request().method() === "GET" && new URL(response.url()).pathname.endsWith("/review") &&
      response.ok(), { timeout: 30_000 });
    await press(trigger);
    await reopenedReview;
    const save = panel.getByRole("button", { name: "Save listening confirmation" });
    await expect(save).toBeDisabled();
    for (const label of ["original", "proposed pause"]) {
      await press(panel.getByRole("button", { name: `Load ${label} audio` }));
      const audio = panel.getByLabel(`${label} playback`);
      await expect(audio).toBeVisible();
      await audio.evaluate(async (element: HTMLAudioElement) => { await element.play(); });
      await expect.poll(() => audio.evaluate((element: HTMLAudioElement) => element.currentTime)).toBeGreaterThan(0);
    }
    await panel.getByRole("textbox", { name: "Listening note" }).fill("Controlled browser fixture; original and proposed playback exercised.");
    const confirmation = panel.getByRole("checkbox", { name: /I listened to both clips/ });
    await confirmation.focus();
    await confirmation.press("Space");
    const previewReads = requests.filter(row => row.path.endsWith("/narration/preview")).length;
    await press(save);
    const feedback = page.getByRole("region", { name: "Boundary review result" });
    await expect(feedback.getByText(/Review saved.*revision 1/)).toBeVisible();
    const regenerate = page.getByRole("button", { name: "Generate production timeline" });
    await expect(regenerate).toBeEnabled();
    expect(requests.filter(row => row.path.endsWith("/narration/preview"))).toHaveLength(previewReads + 1);
    expect(requests.filter(row => row.method === "POST" && row.path.endsWith("/timeline"))).toHaveLength(0);
    await expect(page.getByRole("region", { name: "Omitted scene pauses" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Prepare successor package" })).toHaveCount(0);
    await press(panel.getByRole("button", { name: "Close review" }));
    await expect(trigger).toBeFocused();
    await press(feedback.locator("summary"));
    await expect(feedback.getByText(/preview pair/)).toBeVisible();
    const sizes = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(sizes.content).toBe(sizes.viewport);

    await page.reload();
    await openNarration();
    await press(trigger);
    await expect(panel.getByText(/Saved listening confirmation.*revision 1/)).toBeVisible();
    await expect(regenerate).toBeEnabled();
    await press(regenerate);
    await expect(page.getByRole("button", { name: "Prepare successor package" })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("Confirmed by operator listening", { exact: true })).toBeVisible();
    await expect(page.getByRole("region", { name: "Omitted scene pauses" })).toHaveCount(0);
    expect(requests.filter(row => row.method === "POST" && row.path.endsWith("/timeline")).map(row => row.status)).toEqual([200]);
    expect(requests.filter(row => row.method === "POST" && row.path.endsWith("/review")).map(row => row.status)).toEqual([200]);
    expect(requests.filter(row => row.path.endsWith("/audio")).map(row => row.status)).toEqual([200, 200]);
  } finally {
    try { await server.close(); }
    finally { try { await runtime.shutdown?.(); } finally { await fixture.cleanup(); } }
  }
});
