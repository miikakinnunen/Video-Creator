import { expect, test, type Locator, type Page } from "@playwright/test";
import type { FastifyInstance } from "fastify";
import { reviewedMismatchSource, reviewedPhrases } from "./fixtures.js";

async function press(control: Locator, key = "Enter") {
  await control.focus();
  await control.press(key);
}

async function openNarration(page: Page) {
  await press(page.getByRole("button", { name: /^(Open project|Resume )/ }));
  const tab = page.getByRole("tab", { name: /Narration & Subtitles/ });
  if (!await tab.isVisible()) await press(page.locator(".vc-workflow-disclosure > summary"));
  await press(tab);
  return page.getByRole("region", { name: "Numeric pronunciation" });
}

async function routeShell(page: Page, getServer: () => FastifyInstance) {
  const pending = new Set<Promise<unknown>>();
  let closing = false;
  await page.route("**/api/**", async route => {
    if (closing) return route.abort();
    const request = route.request();
    const url = new URL(request.url());
    const response = (async () => {
      const received = await getServer().inject({ url: `${url.pathname}${url.search}`, method: request.method() as "GET" | "POST" | "DELETE",
        headers: request.headers(), payload: request.postDataBuffer() ?? undefined });
      const headers = Object.fromEntries(Object.entries(received.headers).map(([name, value]) => [name, String(value)]));
      await route.fulfill({ status: received.statusCode, body: received.rawPayload, headers });
    })();
    pending.add(response);
    try { await response; } finally { pending.delete(response); }
  });
  return async () => { closing = true; await Promise.allSettled(pending); };
}

test("reviews and revokes an exact rejected phrase by keyboard at a narrow width", async ({ page }) => {
  test.setTimeout(60_000);
  process.env.NODE_ENV = "test";
  const { pacingShellFixture } = await import("../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js");
  const { createLocalShellServer } = await import("../../src/backend/server.js");
  const fixture = await pacingShellFixture({ scriptText: { hook: reviewedPhrases.date.source } });
  const server = createLocalShellServer(fixture.dependencies);
  const drain = await routeShell(page, () => server);
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    page.setDefaultTimeout(12_000);
    await page.goto("/");
    const panel = await openNarration(page);
    const card = panel.getByRole("group", { name: /Pronunciation script-hook/ });
    await expect(card.locator("mark")).toHaveText(reviewedPhrases.date.phrase);
    await expect(card.locator("output")).toHaveText(reviewedPhrases.date.phrase);
    await press(card.getByRole("radio", { name: "Use wording as written" }), "ArrowDown");
    await expect(card.getByRole("radio", { name: "Set spoken wording" })).toBeChecked();
    await card.getByRole("textbox", { name: "Spoken wording" }).fill(reviewedPhrases.date.spoken);
    await expect(card.locator("output")).toHaveText(reviewedPhrases.date.spoken);
    const sizes = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(sizes.content).toBe(sizes.viewport);
    await press(card.getByRole("button", { name: "Save pronunciation" }));
    await expect(card.getByText("Pronunciation saved")).toBeVisible();
    const decisions = panel.getByRole("region", { name: "Saved pronunciation decisions" });
    await decisions.getByRole("textbox", { name: "Revocation reason" }).fill("Review again");
    const revoke = decisions.getByRole("button", { name: "Revoke pronunciation" });
    await expect(revoke).toBeEnabled();
    await press(revoke);
    await expect(decisions.getByText("revoked", { exact: true })).toBeVisible();
    await expect(card.getByText("Action required: pronunciation review")).toBeVisible();
    expect([fixture.audioFactoryCalls, fixture.audioCalls, fixture.alignmentCalls]).toEqual([0, 0, 0]);
  } finally {
    try { await drain(); await server.close(); } finally { await fixture.cleanup(); }
  }
});

test("generates a reviewed segment while another is blocked, then offers full generation after reload and review", async ({ page }) => {
  test.setTimeout(60_000);
  process.env.NODE_ENV = "test";
  const { pacingShellFixture } = await import("../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js");
  const { createLocalShellServer } = await import("../../src/backend/server.js");
  const fixture = await pacingShellFixture({ scriptText: { hook: reviewedMismatchSource, context: reviewedPhrases.date.source } });
  let server = createLocalShellServer(fixture.dependencies);
  const drain = await routeShell(page, () => server);
  try {
    page.setDefaultTimeout(12_000);
    await page.goto("/");
    let panel = await openNarration(page);
    const full = page.getByRole("button", { name: "Generate narration", exact: true });
    await expect(full).toBeDisabled();
    const saveHook = panel.getByRole("group", { name: /Pronunciation script-hook/ }).getByRole("button", { name: "Save pronunciation" });
    await expect(saveHook).toBeEnabled();
    await press(saveHook);
    await expect(panel.getByRole("group", { name: /Pronunciation script-hook/ }).getByText("Pronunciation saved")).toBeVisible();
    expect(fixture.audioCalls).toBe(0);
    await expect(full).toBeDisabled();
    await expect(page.getByRole("button", { name: "Generate script-context", exact: true })).toBeDisabled();
    const segment = page.getByRole("button", { name: "Generate script-hook", exact: true });
    await expect(segment).toBeEnabled();
    await press(segment);
    await expect(page.getByRole("button", { name: "Regenerate script-hook", exact: true })).toBeVisible();
    expect(fixture.audioCalls).toBe(1);
    const previousServer = server;
    await fixture.restart();
    server = createLocalShellServer(fixture.dependencies);
    await previousServer.close();
    await page.reload();
    panel = await openNarration(page);
    await expect(panel.getByRole("group", { name: /Pronunciation script-hook/ }).getByText("Pronunciation saved")).toBeVisible();
    const context = panel.getByRole("group", { name: /Pronunciation script-context/ });
    await expect(context.getByText("Action required: pronunciation review")).toBeVisible();
    const custom = context.getByRole("radio", { name: "Set spoken wording" });
    await expect(custom).toBeEnabled();
    await press(custom, "Space");
    await context.getByRole("textbox", { name: "Spoken wording" }).fill(reviewedPhrases.date.spoken);
    await press(context.getByRole("button", { name: "Save pronunciation" }));
    await expect(full).toBeEnabled();
    expect(fixture.audioCalls).toBe(1);
    await press(full);
    await expect(page.getByRole("button", { name: "Generate subtitle timing", exact: true })).toBeEnabled();
    expect(fixture.audioCalls).toBe(7);
    expect(fixture.alignmentCalls).toBe(0);
    const literal = context.getByRole("radio", { name: "Use wording as written" });
    await expect(literal).toBeEnabled();
    await press(literal, "Space");
    await press(context.getByRole("button", { name: "Save pronunciation" }));
    await expect(page.getByRole("link", { name: "Regenerate script-context", exact: true })).toBeVisible();
    expect(fixture.audioCalls).toBe(7);
    await press(page.getByRole("button", { name: "Regenerate script-context", exact: true }));
    await expect(page.getByRole("button", { name: "Generate subtitle timing", exact: true })).toBeEnabled();
    expect(fixture.audioCalls).toBe(8);
    await press(page.getByRole("button", { name: "Generate subtitle timing", exact: true }));
    const blockers = page.getByRole("region", { name: "Narration blockers" });
    await expect(blockers.getByText(`Approved: ${reviewedPhrases.date.source}`, { exact: true })).toBeVisible();
    await expect(blockers.getByText(`Expected spoken wording: ${reviewedPhrases.date.phrase}`, { exact: true })).toBeVisible();
    await expect(blockers.getByText("Observed: Light creates the bright and dark fringes. Particles reveal the pattern.", { exact: true })).toBeVisible();
    await press(blockers.getByRole("button", { name: "Listen to original audio" }));
    await expect(blockers.getByLabel("Original narration excerpt")).toBeVisible();
    await expect(blockers.getByRole("button", { name: "Accept approved wording" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Export subtitles", exact: true })).toBeDisabled();
  } finally {
    try { await drain(); await server.close(); } finally { await fixture.cleanup(); }
  }
});
