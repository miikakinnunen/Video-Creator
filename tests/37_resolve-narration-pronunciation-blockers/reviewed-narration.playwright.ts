import { expect, test, type Locator, type Page } from "@playwright/test";
import type { FastifyInstance } from "fastify";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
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

test("publishes approved captions with configured Kokoro and faster-whisper", async ({ page }) => {
  test.skip(process.env.VIDEO_CREATOR_REVIEWED_NARRATION_SMOKE !== "1", "Requires the pinned local speech runtime.");
  test.setTimeout(240_000);
  process.env.NODE_ENV = "test";
  const { pacingShellFixture } = await import("../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js");
  const { createLocalShellServer } = await import("../../src/backend/server.js");
  const directory = await mkdtemp(join(tmpdir(), "reviewed-speech-workers-"));
  const traceFile = join(directory, "requests.jsonl");
  const wrapper = join(directory, "python");
  const python = process.env.NARRATION_PYTHON ?? resolve("runtime/narration/.venv/bin/python");
  const mission = "The team studied missions sixteen and seventeen.";
  const date = "The launch was July twenty fourth.";
  const ordinary = "The crew returns safely.";
  try {
    // Capture only speech and operation before forwarding the identical bytes
    // to the pinned interpreter. Runtime verification still runs normally.
    await writeFile(wrapper, `#!${python}
import json, os, subprocess, sys
args = [${JSON.stringify(python)}, *sys.argv[1:]]
if os.path.basename(sys.argv[1]) not in ("kokoro_worker.py", "alignment_worker.py"):
    os.execv(args[0], args)
request = sys.stdin.buffer.read()
message = json.loads(request)
with open(${JSON.stringify(traceFile)}, "a") as log:
    log.write(json.dumps({"operation": message["operation"], "text": message["payload"]["text"]}) + "\\n")
sys.exit(subprocess.run(args, input=request).returncode)
`, { mode: 0o700 });
    await writeFile(traceFile, "");
    const f = await pacingShellFixture({ realSpeechPython: wrapper,
      scriptText: { hook: mission, context: date, timeline: ordinary, why_it_matters: ordinary,
        competing_interpretations: ordinary, grounded_conclusion: ordinary },
    });
    const server = createLocalShellServer(f.dependencies);
    const drain = await routeShell(page, () => server);
    try {
      page.setDefaultTimeout(15_000);
      await page.goto("/");
      const panel = await openNarration(page);
      const full = page.getByRole("button", { name: "Generate narration", exact: true });
      await expect(full).toBeDisabled();
      const literal = panel.getByRole("group", { name: /Pronunciation script-hook/ });
      const custom = panel.getByRole("group", { name: /Pronunciation script-context/ });
      await expect(literal.locator("mark")).toHaveText(reviewedPhrases.missionNumbers.phrase);
      await expect(custom.locator("mark")).toHaveText(reviewedPhrases.date.phrase);
      await press(literal.getByRole("button", { name: "Save pronunciation" }));
      await expect(literal.getByText("Pronunciation saved")).toBeVisible();
      await expect(full).toBeDisabled();
      await custom.getByRole("radio", { name: "Set spoken wording" }).check();
      await custom.getByRole("textbox", { name: "Spoken wording" }).fill(reviewedPhrases.date.spoken);
      await press(custom.getByRole("button", { name: "Save pronunciation" }));
      await expect(full).toBeEnabled();
      expect(await readFile(traceFile, "utf8")).toBe("");

      const run = async (control: Locator, operation: string) => {
        const [response] = await Promise.all([
          page.waitForResponse(response => response.request().method() === "POST"
            && new URL(response.url()).pathname.endsWith(operation), { timeout: 180_000 }),
          press(control),
        ]);
        if (!response.ok()) throw new Error(JSON.stringify((await response.json()).issues));
        expect(await response.json()).toMatchObject({ status: "succeeded" });
      };
      await run(full, "/narration/generate");
      await run(page.getByRole("button", { name: "Generate subtitle timing", exact: true }), "/narration/timing");
      await run(page.getByRole("button", { name: "Export subtitles", exact: true }), "/narration/export");
      const trace = (await readFile(traceFile, "utf8")).trim().split("\n").map(line => JSON.parse(line) as { operation: string; text: string });
      expect(trace.filter(entry => entry.operation === "synthesize").map(entry => entry.text)).toEqual([
        mission, date.replace(reviewedPhrases.date.phrase, reviewedPhrases.date.spoken), ordinary, ordinary, ordinary, ordinary,
      ]);
      expect(trace.filter(entry => entry.operation === "align").map(entry => entry.text)).toEqual([
        mission, date, ordinary, ordinary, ordinary, ordinary,
      ]);
      const project = await f.dependencies.workspace.loadProject!({ projectId: f.projectId });
      if (project.status !== "loaded") throw new Error(JSON.stringify(project));
      const path = (name: string) => join(project.snapshot.projectPath, "artifacts/narration", name);
      const rich = JSON.parse(await readFile(path("subtitles.json"), "utf8"));
      for (const phrase of [reviewedPhrases.missionNumbers.phrase, reviewedPhrases.date.phrase]) {
        expect(rich.cues.map((cue: { text: string }) => cue.text).join(" ").replace(/\s+/gu, " ")).toContain(phrase);
        for (const extension of ["srt", "vtt"])
          expect((await readFile(path(`subtitles.${extension}`), "utf8")).replace(/\s+/gu, " ")).toContain(phrase);
      }
      const raw = JSON.parse(await readFile(path("speech-alignment-raw.json"), "utf8"));
      expect(raw.provenance).toMatchObject({ model: "Systran/faster-whisper-tiny.en" });
    } finally {
      try { await drain(); await server.close(); } finally { await f.cleanup(); }
    }
  } finally { await rm(directory, { recursive: true, force: true }); }
});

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
    const asWritten = card.getByRole("radio", { name: "Use wording as written" });
    await expect(asWritten).toBeEnabled();
    await press(asWritten, "ArrowDown");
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
    await expect(blockers.locator("mark").filter({ hasText: /^point$/ })).toBeVisible();
    await expect(blockers.getByText("Expected spoken wording: point", { exact: true })).toBeVisible();
    await expect(blockers.locator("mark").filter({ hasText: /^bright$/ })).toBeVisible();
    await press(blockers.getByRole("button", { name: "Listen to original audio" }));
    await expect(blockers.getByLabel("Original narration excerpt")).toBeVisible();
    await expect(blockers.getByRole("button", { name: "Accept approved wording" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Export subtitles", exact: true })).toBeDisabled();
  } finally {
    try { await drain(); await server.close(); } finally { await fixture.cleanup(); }
  }
});
