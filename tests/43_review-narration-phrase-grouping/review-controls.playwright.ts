import { expect, test, type Locator, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createLocalShellServer } from "../../src/backend/server.js";
import type { NumericSpeechReviewItem } from "../../src/narration/numeric-speech-service.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

async function press(control: Locator) {
  await control.focus();
  await control.press("Enter");
}

type Fixture = Awaited<ReturnType<typeof pacingShellFixture>>;

async function connectBrowser(page: Page, fixture: Fixture) {
  let server = createLocalShellServer(fixture.dependencies);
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

  return { statuses, async restart() {
    await Promise.allSettled(requests);
    await server.close();
    await fixture.restart();
    server = createLocalShellServer(fixture.dependencies);
  }, async close() {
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

async function saveLegacyPoint(fixture: Fixture, segmentId: string) {
  const { client, projectId } = fixture;
  const state = await client.readNumericSpeech(projectId);
  if (state.status !== "ready") throw new Error("Missing approved pronunciation state");
  const row = state.expressions.find(row => row.segmentId === segmentId && row.expression.text === "point");
  if (!row) throw new Error(`Missing legacy point in ${segmentId}`);
  const result = await client.setNumericPronunciation(projectId, {
    mode: "new-synthesis", actor: "operator", expectedRevision: state.revision, expressionId: row.expression.expressionId,
    binding: row.bindings["new-synthesis"], reviewedWording: { kind: "as-written" },
  });
  if (result.status !== "saved") throw new Error(JSON.stringify(result));
  return result.decision;
}

test("saves grouped speech by keyboard, preserves current approvals and retains the reviews after restart", async ({ page }) => {
  test.setTimeout(60_000);
  process.env.NODE_ENV = "test";
  page.setDefaultTimeout(10_000);
  const fixture = await pacingShellFixture({ scriptText: {
    hook: "They counted fifty-two seven-day weeks. The first seven weeks were quiet.",
    context: "The story continues.",
    timeline: "At that point the account changes.",
  } });
  const { statuses, restart, close } = await connectBrowser(page, fixture);
  try {
    const { client, projectId } = fixture;
    const point = await saveLegacyPoint(fixture, "script-timeline");
    const project = await fixture.dependencies.workspace.loadProject!({ projectId });
    if (project.status !== "loaded") throw new Error("Missing fixture project");
    const approvals = join(project.snapshot.projectPath, "approvals/approval-workflow/state.json");
    const originalApprovals = await readFile(approvals);
    const stages = ["research_brief", "script", "storyboard"];

    await page.setViewportSize({ width: 390, height: 844 });
    let reviews = await openNarration(page);
    for (const [label, expected] of [["fifty-two seven", "fifty-two seven-day weeks"], ["first seven", "first seven weeks"]]) {
      const row = reviews.getByRole("group", { name: `Review ${label}`, exact: true });
      await press(row.getByRole("button", { name: "Review phrase" }));
      await expect(row.getByRole("status", { name: "Spoken preview" })).toHaveText(expected);
      await press(row.getByRole("button", { name: "Add phrase to batch" }));
    }
    const sizes = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(sizes.content).toBe(sizes.viewport);
    await press(reviews.getByRole("button", { name: "Save 2 reviews" }));
    await expect(reviews.getByText("2 reviews saved.")).toBeVisible();
    await expect(reviews.getByText("Checking workflow readiness…")).toHaveCount(0);
    await expect(reviews.getByRole("group", { name: "Review first seven", exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Generate narration", exact: true })).toBeEnabled();
    expect(statuses.filter(row => row.method === "POST")).toMatchObject([{
      method: "POST", path: `/api/projects/${projectId}/narration/numeric-speech/preparation`, status: 200,
    }]);
    expect(await readFile(approvals)).toEqual(originalApprovals);
    const currentStages = (await client.openProject(projectId)).readiness.filter(card => stages.includes(card.stageId));
    expect(currentStages.map(card => card.status)).toEqual(["completed", "completed", "completed"]);
    await restart();
    reviews = await openNarration(page);
    const decisions = reviews.getByRole("region", { name: "Preparation decisions" });
    await expect(decisions.getByText(/fifty-two seven.*saved/)).toBeVisible();
    await expect(decisions.getByText(/first seven.*saved/)).toBeVisible();
    expect(await client.readNumericSpeechPreparation(projectId)).toMatchObject({
      status: "ready", revision: 3, snapshot: { approval: "current" }, unresolved: [],
      decisions: expect.arrayContaining([expect.objectContaining({ status: "saved", decision: point })]),
    });
    expect([fixture.audioFactoryCalls, fixture.audioCalls, fixture.alignmentCalls]).toEqual([0, 0, 0]);
  } finally { await close(); }
});

test("links two ineligible phrases to their scenes and guides one approval pass after both edits", async ({ page }) => {
  test.setTimeout(60_000);
  process.env.NODE_ENV = "test";
  page.setDefaultTimeout(10_000);
  const fixture = await pacingShellFixture({ scriptText: {
    hook: "They counted fifty-two seven-day wonders. A hundred and eight chapters were missing.",
    context: "The first seven marvels were quiet. At this point nothing changes.",
    timeline: "At that point the account changes.",
    why_it_matters: "The first seven weeks were quiet.",
    competing_interpretations: "We scheduled thirty-four five-hour sessions.",
  } });
  const { statuses, restart, close } = await connectBrowser(page, fixture);
  try {
    const { client, projectId } = fixture;
    const stablePoint = await saveLegacyPoint(fixture, "script-timeline");
    const duplicatedPoint = await saveLegacyPoint(fixture, "script-context");
    const before = await client.readNumericSpeechPreparation(projectId);
    if (before.status !== "ready") throw new Error("Missing preparation snapshot");
    const items = before.unresolved.flatMap(({ segmentId, expression }) => {
      const suggestion = before.reviewOptions[expression.expressionId].grouping?.suggestion;
      return suggestion && segmentId !== "script-competing-interpretations" ? [{ segmentId, expressionId: expression.expressionId,
        choice: { kind: "grouped", range: suggestion.range, grouping: suggestion.grouping } } satisfies NumericSpeechReviewItem] : [];
    });
    const prepared = await client.saveNumericSpeechReviewBatch(projectId, {
      actor: "operator", mutationId: "editorial-continuity-seed", expectedRevision: before.revision, snapshotToken: before.snapshot.snapshotToken, items,
    });
    if (prepared.status !== "saved") throw new Error(JSON.stringify(prepared));
    expect(prepared.decisions).toHaveLength(2);
    const stableGroup = prepared.decisions.find(row => row.segmentId === "script-why-it-matters");
    const changedGroup = prepared.decisions.find(row => row.segmentId === "script-hook");
    if (!stableGroup || !changedGroup) throw new Error("Missing stable and edited grouped decisions");
    const project = await fixture.dependencies.workspace.loadProject!({ projectId });
    if (project.status !== "loaded") throw new Error("Missing fixture project");
    const approvals = join(project.snapshot.projectPath, "approvals/approval-workflow/state.json");
    const originalApprovals = await readFile(approvals);

    const edits = [
      { phrase: "fifty-two seven", scene: "Scene 2 Narration", before: "counted fifty-two seven-day wonders. A hundred and eight chapters were missing.",
        after: "counted fifty-two wonders in seven days. A hundred and nine chapters were missing." },
      { phrase: "first seven", scene: "Scene 4 Narration", before: "first seven marvels were quiet. At this point nothing changes.",
        after: "seven marvels were quiet. At this point nothing changes. At this point nothing changes." },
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
    expect(await readFile(approvals)).toEqual(originalApprovals);
    await expect(reviews.getByText("Script approval is pending. You can save reviews now.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Generate narration", exact: true })).toBeDisabled();
    await expect(reviews.getByRole("region", { name: "Preparation decisions" }).getByText(/point.*saved/)).toBeVisible();
    const pendingRow = reviews.getByRole("group", { name: "Review thirty-four five", exact: true });
    await press(pendingRow.getByRole("button", { name: "Review phrase" }));
    await press(pendingRow.getByRole("button", { name: "Add phrase to batch" }));
    await press(reviews.getByRole("button", { name: "Save 1 review" }));
    await expect(reviews.getByText("1 review saved.")).toBeVisible();
    expect(await readFile(approvals)).toEqual(originalApprovals);
    expect(approvalWrites()).toHaveLength(0);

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
    await restart();
    reviews = await openNarration(page);
    await expect(reviews.getByRole("group", { name: "Review hundred and nine", exact: true })).toBeVisible();
    await expect(reviews.getByRole("group", { name: "Review point", exact: true })).toHaveCount(2);
    await expect(reviews.getByRole("group", { name: "Review first seven", exact: true })).toHaveCount(0);
    const stages = ["research_brief", "script", "storyboard"];
    expect((await client.openProject(projectId)).readiness.filter(card => stages.includes(card.stageId)).map(card => card.status))
      .toEqual(["completed", "completed", "completed"]);
    const after = await client.readNumericSpeechPreparation(projectId);
    expect(after).toMatchObject({ status: "ready", revision: prepared.state.revision + 1, snapshot: { approval: "current" },
      unresolved: [
        { segmentId: "script-hook", expression: { text: "hundred and nine" } },
        { segmentId: "script-context", expression: { text: "point" } },
        { segmentId: "script-context", expression: { text: "point" } },
      ],
    });
    if (after.status !== "ready") throw new Error(JSON.stringify(after));
    for (const decision of [stablePoint, stableGroup])
      expect(after.decisions.find(row => row.decision.decisionId === decision.decisionId)).toMatchObject({ status: "saved", decision });
    for (const decision of [duplicatedPoint, changedGroup])
      expect(after.decisions.find(row => row.decision.decisionId === decision.decisionId)).toMatchObject({
        status: "stale", decision, issue: { code: "numeric-choice-stale" },
      });
    expect(after.decisions.find(row => row.decision.segmentId === "script-competing-interpretations")).toMatchObject({
      status: "saved", decision: { spokenText: "thirty-four five-hour sessions" },
    });
    expect([fixture.audioFactoryCalls, fixture.audioCalls, fixture.alignmentCalls]).toEqual([0, 0, 0]);
  } finally { await close(); }
});
