/** Actual legacy-format replay lifecycle after the user listened to all three
 * exact native previews and replied "all are correct". No fake human acceptance.
 * Every section reuses those same recorded bytes under independent occurrence IDs. */
import assert from 'node:assert/strict';
import { readFile, writeFile, access, cp, mkdtemp, rm } from 'node:fs/promises';
import { join, resolve, basename } from 'node:path';
import { createHash } from 'node:crypto';
import { chromium, expect } from '@playwright/test';
import { createServer } from 'vite';
import { createLocalShellServerDependencies } from '../../../../src/backend/start.ts';
import { createLocalShellServer } from '../../../../src/backend/server.ts';
import { createShellApiClient } from '../../../../src/frontend/api-client.ts';
import { runNumericSpeechCommand } from '../../../../src/entrypoint/numeric-speech-command.ts';
import { prepareRequest, recordAllGraphics, structuralPackage, seal } from '../../../../tests/23_repair-render-package-input-preparation/helpers/persisted-package.ts';

assert.equal(process.env.NODE_ENV, 'test');
const out = resolve('openspec/changes/resolve-numeric-acoustic-references/evidence');
const frozen = JSON.parse(await readFile(join(out, 'task-56-legacy-result.json'), 'utf8'));
assert.equal(frozen.status, 'PREPARED_AWAITING_LISTENING');
const hash = (b: Uint8Array) => 'sha256:' + createHash('sha256').update(b).digest('hex');
const report: any = { status: 'RUNNING', listeningAcceptance: { statement: 'all are correct', date: '2026-10-31',
  scope: 'exact year/twelve/percent native application previews with full source supplied',
  previews: frozen.previews }, root: frozen.root, projectId: frozen.projectId, requests: [], checks: [], errors: [], calls: { synthesis: 0, recognition: 0 } };
const options = (root = frozen.root) => ({ workspaceRoot: root,
  narrationProviderFactory: { async create() { report.calls.synthesis++; throw new Error('Unexpected synthesis in legacy recovery'); } },
  speechTimingAdapter: { async align() { report.calls.recognition++; throw new Error('Unexpected ASR in legacy recovery'); } } });
let dependencies: any, server: any, client: any, address: string, port = 0, vite: any, browser: any;
let isolatedRoot: string | undefined, isolatedServer: any;
const projectId = frozen.projectId, projectPath = frozen.projectPath;
const successor = process.argv.includes('--successor');
const completeRevision = successor ? 20 : 18;
let editorialBaseline: any;
async function start() {
  dependencies = createLocalShellServerDependencies(options());
  server = createLocalShellServer(dependencies);
  address = await server.listen({ host: '127.0.0.1', port }); port = Number(new URL(address).port);
  client = createShellApiClient({ baseUrl: address, fetch: async (url, init) => {
    const r = await fetch(url, init); report.requests.push({ method: init?.method ?? 'GET', path: new URL(url).pathname, status: r.status }); return r;
  } });
}
async function restart() { await server.close(); await start(); }
const state = async () => { const s = await client.readNumericSpeech(projectId); assert.equal(s.status, 'ready', JSON.stringify(s)); return s; };
const succeeded = (r: any) => { assert.equal(r.status, 'succeeded', JSON.stringify(r)); return r; };
async function unchanged(includeActive = false) {
  for (const f of frozen.freeze.files.filter((f: any) => includeActive || !f.path.endsWith('/active.json')))
    assert.equal(hash(await readFile(join(projectPath, f.path))), f.hash, f.path);
  const editorial = await dependencies.artifacts.loadActiveArtifactSet({ projectId });
  assert.equal(editorial.status, 'loaded');
  if (editorialBaseline) assert.deepEqual(editorial.artifactSet, editorialBaseline);
  else {
    // Setup's artifactSet is the pre-import envelope; import owns version/time
    // metadata. Compare complete content, then freeze the actual saved envelope.
    for (const key of ['projectId', 'researchBrief', 'script', 'storyboard', 'sourceClaimsMap'])
      assert.deepEqual(editorial.artifactSet[key], frozen.artifactSet[key], key);
    editorialBaseline = structuredClone(editorial.artifactSet);
    report.editorialBaseline = editorialBaseline;
  }
}
async function blockedProduction(label: string) {
  const workflow = await client.readProductionWorkflow(projectId);
  assert.equal(workflow.packageRequest.state, 'blocked', JSON.stringify(workflow.packageRequest));
  assert.equal(workflow.packageReadiness.state, 'blocked', JSON.stringify(workflow.packageReadiness));
  assert.equal((await client.readNarrationRenderPreflight(projectId)).status, 'blocked');
  assert.equal((await client.readRenderPreflight(projectId)).status, 'blocked');
  assert.notEqual((await dependencies.renderPackages.resolveExecutionInput({ projectId })).status, 'ready');
  report.checks.push({ scenario: label, workflow, renderer: 'blocked', narration: 'blocked', frozenExecution: 'blocked' });
}
async function openNarration(page: any) {
  await page.goto(vite.resolvedUrls.local[0]);
  await page.getByRole('article').filter({ has: page.getByRole('button', { name: /^Resume / }) }).first().getByRole('button', { name: /^Resume / }).click();
  await page.getByRole('tab', { name: /Narration & Subtitles/ }).click();
  const panel = page.getByRole('region', { name: 'Numeric pronunciation', exact: true });
  await expect(panel.getByRole('group').first()).toBeVisible(); return panel;
}
try {
  await start(); await unchanged(!successor);
  const resume = await state();
  assert.ok(resume.revision >= 0 && resume.revision <= completeRevision);
  report.resumedRevision = resume.revision;
  vite = await createServer({ configFile: resolve('vite.config.ts'), server: { host: '127.0.0.1', port: 0,
    proxy: { '^/api(?:/|$)': { target: address, changeOrigin: true } } } });
  await vite.listen(); browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(15000);
  page.on('pageerror', (e: any) => report.errors.push(e.message));
  page.on('response', (r: any) => { if (r.url().includes('/numeric-speech')) report.requests.push({ browser: true, method: r.request().method(), status: r.status(), path: new URL(r.url()).pathname }); });
  let panel = await openNarration(page);
  await page.setViewportSize({ width: 390, height: 844 });
  const initial = await state();
  for (const [index, entry] of initial.expressions.entries()) {
    const before = await state();
    const existing = before.decisions.find((d: any) => d.status === 'saved' && d.decision.mode === 'existing-audio' && d.decision.expression.expressionId === entry.expression.expressionId);
    if (existing) {
      const expected = entry.expression.text === '1989' ? 'nineteen eighty nine' : entry.expression.text === '12' ? 'twelve' : 'twelve point five percent';
      assert.equal(existing.decision.spokenText, expected); await unchanged(!successor); continue;
    }
    const form = panel.getByRole('group', { name: `Pronunciation ${entry.segmentId} ${entry.expression.range.start}–${entry.expression.range.end}`, exact: true });
    await expect(panel.getByText('Loading pronunciation…')).toHaveCount(0);
    await form.getByLabel('Purpose', { exact: true }).selectOption('existing-audio');
    const spoken = entry.expression.text === '1989' ? 'nineteen eighty nine' : entry.expression.text === '12' ? 'twelve' : 'twelve point five percent';
    if (index === 0) {
      await form.getByLabel('Spoken reading', { exact: true }).selectOption('custom');
      await form.getByLabel('Custom spoken words').fill(spoken);
    } else {
      const reading = entry.expression.readings.find((r: any) => r.spokenText === spoken); assert.ok(reading);
      await form.getByLabel('Spoken reading', { exact: true }).selectOption(reading.readingId);
    }
    await form.getByRole('button', { name: 'Load recording preview' }).click();
    const audio = form.getByLabel('Original recording preview'); await expect(audio).toBeVisible();
    await audio.evaluate(async (el: HTMLAudioElement) => { await el.play(); });
    const confirmation = form.getByLabel('I listened and the recording uses these words');
    await expect(confirmation).toBeEnabled({ timeout: 10000 }); await confirmation.check();
    await expect(form.getByRole('button', { name: 'Save pronunciation', exact: true })).toBeEnabled();
    await form.getByRole('button', { name: 'Save pronunciation', exact: true }).click();
    await expect(panel.getByText(/Refresh source captions from cached timing/)).toBeVisible({ timeout: 15000 });
    await expect(panel.getByRole('button', { name: 'Reload pronunciation state' })).toBeEnabled({ timeout: 15000 });
    const after = await state(); assert.equal(after.revision, before.revision + 1);
    const saved = after.decisions.find((d: any) => d.decision.expression.expressionId === entry.expression.expressionId);
    assert.equal(saved.status, 'saved'); assert.equal(saved.decision.spokenText, spoken); assert.equal(saved.decision.mode, 'existing-audio');
    await unchanged(!successor);
    console.log(JSON.stringify({ event: 'saved', index: index + 1, revision: after.revision, segmentId: entry.segmentId, expression: entry.expression.text }));
  }
  report.checks.push({ scenario: 'mounted listen/select/custom/save for 18 exact occurrence IDs, human-accepted same recorded bytes, raw/WAV/script/state unchanged', revision: (await state()).revision });
  await page.screenshot({ path: join(out, 'task-56-saved-narrow.png'), fullPage: true });
  await page.close(); await restart();
  assert.equal((await state()).revision, completeRevision); assert.equal((await state()).history.length, completeRevision); await unchanged(!successor);
  const restartedPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  restartedPage.on('pageerror', (e: any) => report.errors.push(e.message));
  panel = await openNarration(restartedPage);
  await expect(panel.getByRole('region', { name: 'Saved pronunciation decisions' }).getByRole('article')).toHaveCount(18);
  report.checks.push({ scenario: 'actual backend restart and mounted reload preserve all saved choices/history', revision: completeRevision });
  await restartedPage.close();
  succeeded(await client.generateSubtitleTiming(projectId, { alignmentMode: 'reuse-current' }));
  succeeded(await client.exportSubtitles(projectId)); await unchanged();
  const rich = JSON.parse(await readFile(join(projectPath, 'artifacts/narration/subtitles.json'), 'utf8'));
  const display = rich.cues.filter((c: any) => c.segmentId === 'script-hook').map((c: any) => c.text).join(' ');
  assert.equal(display, 'In 1989, the rate was 12.5% for 12 people.');
  const active = JSON.parse(await readFile(join(projectPath, 'artifacts/narration/active.json'), 'utf8'));
  assert.ok(active.segments.every((s: any) => !s.speechPlan), 'Recovery must never invent historical synthesis plans.');
  report.checks.push({ scenario: 'explicit cached refresh/export retains numeric display and original support without TTS/ASR or invented speech plans', display });
  const timeline = await client.generateProductionTimeline(projectId).catch((e: any) => e.payload);
  report.timelineGeneration = timeline;
  if (timeline.status !== 'succeeded') {
    // An actual independent cut failure is a valid negative, never a numeric
    // success or permission to weaken cut thresholds. Keep the task incomplete
    // if another unrelated prerequisite prevents observing the intended path.
    await blockedProduction('legacy wording resolved but independent production blocker remains');
    throw new Error('Inspect independent timeline blocker before finishing acceptance: ' + JSON.stringify(timeline));
  }
  const p: any = { projectId, projectPath, get client() { return client; }, runtime: () => dependencies };
  const task = await prepareRequest(p), graphics = await recordAllGraphics(projectPath, task.requestPath);
  const built = await structuralPackage(p, graphics.current); const sealed = await seal(projectPath);
  assert.equal((await client.importProductionPackage(projectId, { taskId: task.request.taskId,
    outputRefs: ['render-package/manifest.json', 'render-package/report.md'] })).status, 'imported');
  assert.equal((await client.approveStage(projectId, { stage: 'render_package', artifactVersion: sealed.packageVersion,
    artifactHash: sealed.packageHash, approver: 'task56-controlled-structural-acceptance' })).status, 'approved');
  assert.equal((await dependencies.renderPackages.resolveExecutionInput({ projectId })).status, 'ready');
  const packageState = await dependencies.renderPackages.readState({ projectId }); assert.equal(packageState.status, 'active');
  const frozenPackage: any[] = [];
  for (const ref of ['render-package/manifest.json', task.requestPath, ...packageState.manifest.members.map((m: any) => m.path)])
    frozenPackage.push({ path: ref, hash: hash(await readFile(join(projectPath, ref))) });
  report.package = { version: sealed.packageVersion, hash: sealed.packageHash, files: frozenPackage, pacing: built.timeline.pacing };
  await restart(); assert.equal((await dependencies.renderPackages.resolveExecutionInput({ projectId })).status, 'ready');
  report.checks.push({ scenario: 'real legacy source captions/pacing/prepared-imported-approved structural package execution input stays current across restart', packageHash: sealed.packageHash });

  // Independent no-quiet native-PCM acceptance runs on a separate explicitly
  // constructed copy in task-56-unsafe.mts; no storyboard/source rewrite here.
  // Revoke through the mounted browser, preserving the frozen package bytes.
  const revokePage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  revokePage.on('pageerror', (e: any) => report.errors.push(e.message));
  panel = await openNarration(revokePage);
  const decisions = panel.getByRole('region', { name: 'Saved pronunciation decisions' });
  const yearDecision = decisions.getByRole('article').filter({ hasText: 'script-hook · 1989' });
  await yearDecision.getByLabel('Revocation reason').fill('Task 5.6 explicit legacy re-review');
  await yearDecision.getByRole('button', { name: 'Revoke pronunciation' }).click();
  await expect(yearDecision.getByText('revoked', { exact: true })).toBeVisible();
  await expect(panel.getByRole('button', { name: 'Reload pronunciation state' })).toBeEnabled();
  await revokePage.screenshot({ path: join(out, 'task-56-revoked-desktop.png'), fullPage: true });
  await revokePage.close();
  const revoked = await state(); assert.equal(revoked.revision, completeRevision + 1); assert.equal(revoked.history.length, completeRevision + 1);
  await blockedProduction('mounted revoke makes prior ready legacy package/render stale before refresh');
  await restart(); await blockedProduction('revoked legacy authority stays blocked across backend restart');
  for (const entry of frozenPackage) assert.equal(hash(await readFile(join(projectPath, entry.path))), entry.hash, entry.path);
  await unchanged();
  assert.deepEqual(report.calls, { synthesis: 0, recognition: 0 }); assert.deepEqual(report.errors, []);
  report.finalNumeric = await state(); report.status = 'PASS';
} catch (e) { report.status = 'FAIL'; report.error = String(e); report.stack = e instanceof Error ? e.stack : undefined; process.exitCode = 1;
  const pages = browser?.contexts().flatMap((c: any) => c.pages()) ?? [];
  for (const [index, page] of pages.entries()) { report.browserText = await page.locator('body').innerText().catch(() => 'unavailable'); await page.screenshot({ path: join(out, `task-56-failure-${index}.png`) }).catch(() => {}); }
}
finally {
  await browser?.close(); await vite?.close(); await isolatedServer?.close(); await server?.close();
  if (isolatedRoot) await rm(isolatedRoot, { recursive: true, force: true });
  // Preserve this task's retained source until all acceptance/gates are durable.
  report.retainedRoot = frozen.root;
  await writeFile(join(out, 'task-56-recovery-result.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ status: report.status, error: report.error, checks: report.checks.map((c: any) => c.scenario), calls: report.calls }));
}
