import { expect, test, type Locator, type Page } from "@playwright/test";
import { createLocalShellServer } from "../../src/backend/server.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

async function press(control: Locator) {
  await control.focus();
  await control.press("Enter");
}

type Fixture = Awaited<ReturnType<typeof pacingShellFixture>>;

async function connectBrowser(page: Page, fixture: Fixture) {
  const server = createLocalShellServer(fixture.dependencies);
  const requests = new Set<Promise<void>>();
  const statuses: { method: string; path: string; status: number; body?: unknown }[] = [];
  await page.route("**/api/**", async route => {
    const request = route.request();
    const url = new URL(request.url());
    const pending = (async () => {
      const response = await server.inject({ method: request.method() as "GET" | "POST" | "DELETE", url: url.pathname + url.search,
        headers: request.headers(), payload: request.postDataBuffer() ?? undefined });
      statuses.push({ method: request.method(), path: url.pathname, status: response.statusCode,
        ...(request.method() === "POST" ? { body: request.postDataJSON() } : {}) });
      await route.fulfill({ status: response.statusCode, body: response.rawPayload,
        headers: Object.fromEntries(Object.entries(response.headers).map(([name, value]) => [name, String(value)])) });
    })();
    requests.add(pending);
    try { await pending; } finally { requests.delete(pending); }
  });

  return { statuses, async close() {
    try {
      if (!page.isClosed()) await page.unrouteAll({ behavior: "wait" });
      await Promise.allSettled(requests);
    } finally {
      try { await server.close(); } finally { await fixture.cleanup(); }
    }
  } };
}

async function goToNarration(page: Page) {
  const tab = page.getByRole("tab", { name: /Narration & Subtitles/ });
  if (!await tab.isVisible()) await press(page.locator(".vc-workflow-disclosure > summary"));
  await press(tab);

  return page.getByRole("region", { name: "Numeric pronunciation" });
}

async function openNarration(page: Page) {
  await page.goto("/");
  await press(page.getByRole("button", { name: /^(Open project|Resume )/ }));
  return goToNarration(page);
}

test("reviews grouped speech by keyboard without horizontal overflow while approval is pending", async ({ page }) => {
  test.setTimeout(60_000);
  process.env.NODE_ENV = "test";
  page.setDefaultTimeout(10_000);
  const fixture = await pacingShellFixture({ scriptText: {
    hook: "They counted fifty-two seven-day weeks. The first seven weeks were quiet.",
    context: "The story continues.",
  } });
  const { statuses, close } = await connectBrowser(page, fixture);
  try {
    const { projectId } = fixture;
    const active = await fixture.dependencies.artifacts!.loadActiveArtifactSet!({ projectId });
    if (active.status !== "loaded" || !active.artifactSet.version) throw new Error("Missing fixture artifact version");
    const scene = active.artifactSet.storyboard.scenes.find(row => row.narration === "story continues.");
    if (!scene) throw new Error("Missing fixture scene");
    expect(await fixture.client.editArtifact(projectId, {
      stageId: "storyboard", kind: "linked_scene_narration", path: scene.sceneId, expectedVersion: active.artifactSet.version,
      value: { narration: "story continues here.", sections: [{ kind: "context", text: "The story continues here." }] },
    })).toMatchObject({ status: "edited" });

    await page.setViewportSize({ width: 390, height: 844 });
    const reviews = await openNarration(page);
    await expect(reviews.getByText("Script approval is pending. You can save reviews now.")).toBeVisible();
    for (const [label, expected] of [["fifty-two seven", "fifty-two seven-day weeks"], ["first seven", "first seven weeks"]]) {
      const row = reviews.getByRole("group", { name: `Review ${label}`, exact: true });
      await press(row.getByRole("button", { name: "Review phrase" }));
      await expect(row.locator("output")).toHaveText(expected);
      await press(row.getByRole("button", { name: "Use wording as written" }));
    }
    const sizes = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(sizes.content).toBe(sizes.viewport);
    await press(reviews.getByRole("button", { name: "Save 2 reviews" }));
    await expect(reviews.getByText("2 reviews saved.")).toBeVisible();
    await expect(reviews.getByText("Checking workflow readiness…")).toHaveCount(0);
    await expect(reviews.getByRole("group", { name: "Review first seven", exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Generate narration", exact: true })).toBeDisabled();
    expect(statuses.filter(row => row.method === "POST")).toMatchObject([{
      method: "POST", path: `/api/projects/${projectId}/narration/numeric-speech/preparation`, status: 200,
    }]);
    expect([fixture.audioFactoryCalls, fixture.audioCalls, fixture.alignmentCalls]).toEqual([0, 0, 0]);
  } finally { await close(); }
});

test("links two ineligible phrases to their scenes and guides one approval pass after both edits", async ({ page }) => {
  test.setTimeout(60_000);
  process.env.NODE_ENV = "test";
  page.setDefaultTimeout(10_000);
  const fixture = await pacingShellFixture({ scriptText: {
    hook: "They counted fifty-two seven-day wonders.",
    context: "The first seven marvels were quiet.",
    timeline: "At that point the account changes.",
  } });
  const { statuses, close } = await connectBrowser(page, fixture);
  try {
    const { client, projectId } = fixture;
    const before = await client.readNumericSpeech(projectId);
    if (before.status !== "ready") throw new Error("Missing approved pronunciation state");
    const point = before.expressions.find(row => row.expression.text === "point")!;
    expect(await client.setNumericPronunciation(projectId, {
      mode: "new-synthesis", actor: "operator", expectedRevision: before.revision, expressionId: point.expression.expressionId,
      binding: point.bindings["new-synthesis"], reviewedWording: { kind: "as-written" },
    })).toMatchObject({ status: "saved" });

    const edits = [
      { phrase: "fifty-two seven", scene: "Scene 2 Narration", before: "counted fifty-two seven-day wonders.",
        after: "counted fifty-two wonders in seven days." },
      { phrase: "first seven", scene: "Scene 4 Narration", before: "first seven marvels were quiet.", after: "seven marvels were quiet." },
    ];
    let reviews = await openNarration(page);
    for (const edit of edits) {
      const row = reviews.getByRole("group", { name: `Review ${edit.phrase}`, exact: true });
      await press(row.getByRole("button", { name: "Edit linked Storyboard narration" }));
      const editor = page.getByRole("textbox", { name: edit.scene, exact: true });
      await expect(editor).toBeFocused();
      await expect(editor).toHaveValue(edit.before);
      await editor.fill(edit.after);
      await expect(page.getByText("Finish the linked edits before reviewing the pending approvals.")).toBeVisible();
      const saved = page.waitForResponse(response => response.request().method() === "POST" && response.url().endsWith("/artifacts/edit"));
      await press(page.getByRole("button", { name: "Save narration and script" }));
      expect((await saved).status()).toBe(200);
      reviews = await goToNarration(page);
      await expect(reviews.getByRole("group", { name: `Review ${edit.phrase}`, exact: true })).toHaveCount(0);
    }
    const approvalWrites = () => statuses.filter(row => row.method === "POST" && row.path.endsWith("/approvals"));
    expect(approvalWrites()).toHaveLength(0);
    await expect(reviews.getByRole("region", { name: "Preparation decisions" }).getByText(/point.*saved/)).toBeVisible();

    for (const [label, stage] of [["Research Brief", "research_brief"], ["Script", "script"], ["Storyboard", "storyboard"]]) {
      await press(page.getByRole("button", { name: `Review ${label} approval`, exact: true }));
      const controls = page.getByRole("region", { name: "Approval controls" });
      await expect(controls).toBeFocused();
      const written = page.waitForResponse(response => response.request().method() === "POST" && response.url().endsWith("/approvals"));
      await press(controls.getByRole("button", { name: `Approve ${label}`, exact: true }));
      expect((await written).status()).toBe(200);
      await expect.poll(() => approvalWrites().filter(row => (row.body as { stage?: string }).stage === stage).length).toBe(1);
      reviews = await goToNarration(page);
      await expect(page.getByRole("button", { name: `Review ${label} approval`, exact: true })).toHaveCount(0);
    }
    expect(approvalWrites()).toHaveLength(3);
    const after = await client.readNumericSpeechPreparation(projectId);
    expect(after).toMatchObject({ status: "ready", snapshot: { approval: "current" }, unresolved: [],
      decisions: [{ status: "saved", decision: { expression: { text: "point" } } }] });
  } finally { await close(); }
});
