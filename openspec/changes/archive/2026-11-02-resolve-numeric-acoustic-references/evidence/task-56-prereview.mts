/** Read-only browser playback plus semantic/stale-source rejection. No listening
 * confirmation or successful pronunciation save is automated in this stage. */
import assert from 'node:assert/strict';
import { readFile, writeFile, cp, mkdtemp, rm } from 'node:fs/promises';
import { join, resolve, basename } from 'node:path';
import { createHash } from 'node:crypto';
import { chromium, expect } from '@playwright/test';
import { createServer } from 'vite';
import { createLocalShellServerDependencies } from '../../../../src/backend/start.ts';
import { createLocalShellServer } from '../../../../src/backend/server.ts';
import { createShellApiClient } from '../../../../src/frontend/api-client.ts';
import { runNumericSpeechCommand } from '../../../../src/entrypoint/numeric-speech-command.ts';
assert.equal(process.env.NODE_ENV, 'test');
const out = resolve('openspec/changes/resolve-numeric-acoustic-references/evidence');
const frozen = JSON.parse(await readFile(join(out, 'task-56-legacy-result.json'), 'utf8'));
assert.equal(frozen.status, 'PREPARED_AWAITING_LISTENING');
const hash = (b: Uint8Array) => 'sha256:' + createHash('sha256').update(b).digest('hex');
const report: any = { status: 'RUNNING', requests: [], checks: [], errors: [], calls: { synthesis: 0, recognition: 0 } };
const options = (root: string) => ({ workspaceRoot: root,
  narrationProviderFactory: { async create() { report.calls.synthesis++; throw new Error('Unexpected synthesis in legacy recovery'); } },
  speechTimingAdapter: { async align() { report.calls.recognition++; throw new Error('Unexpected ASR in legacy recovery'); } } });
const dependencies = createLocalShellServerDependencies(options(frozen.root));
const server = createLocalShellServer(dependencies);
let browser: any, vite: any, raceServer: any, raceRoot: string | undefined;
try {
  const address = await server.listen({ host: '127.0.0.1', port: 0 });
  const client = createShellApiClient({ baseUrl: address });
  const state: any = await client.readNumericSpeech(frozen.projectId); assert.equal(state.status, 'ready');
  const year = state.expressions.find((e: any) => e.segmentId === 'script-hook' && e.expression.text === '1989');
  assert.equal((await runNumericSpeechCommand({ command: 'read', service: dependencies.numericSpeech!, projectId: frozen.projectId })).ok, true);
  const wrong: any = await client.setNumericPronunciation(frozen.projectId, { expectedRevision: 0, expressionId: year.expression.expressionId,
    binding: year.bindings['existing-audio'], mode: 'existing-audio', customText: 'nineteen ninety nine',
    interpretation: { numberMode: 'year' }, listeningConfirmed: false, actor: 'task56-negative' });
  assert.equal(wrong.status, 'blocked'); assert.ok(wrong.issues.some((i: any) => i.code === 'numeric-semantic-conflict'));
  report.checks.push({ scenario: 'different numeric meaning rejected through real HTTP/client', result: wrong });
  await assert.rejects(client.setNumericPronunciation(frozen.projectId, { expectedRevision: 99, expressionId: year.expression.expressionId,
    binding: year.bindings['existing-audio'], mode: 'existing-audio', customText: 'nineteen eighty nine', listeningConfirmed: false,
    actor: 'task56-negative' }), (e: any) => e.statusCode === 409 && e.payload.reason === 'conflict');
  report.checks.push({ scenario: 'obsolete decision revision rejected', httpStatus: 409 });
  // Isolate intentional registration tampering from the frozen listening fixture.
  raceRoot = await mkdtemp('/tmp/numeric56-source-race-');
  await cp(frozen.projectPath, join(raceRoot, basename(frozen.projectPath)), { recursive: true });
  raceServer = createLocalShellServer(createLocalShellServerDependencies(options(raceRoot)));
  const raceAddress = await raceServer.listen({ host: '127.0.0.1', port: 0 });
  const raceClient = createShellApiClient({ baseUrl: raceAddress });
  const before: any = await raceClient.readNumericSpeech(frozen.projectId);
  const raceYear = before.expressions.find((e: any) => e.expression.expressionId === year.expression.expressionId);
  const manifestPath = join(raceRoot, basename(frozen.projectPath), 'project.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  manifest.artifacts['narration-audio-script-hook'].hash = 'sha256:' + 'f'.repeat(64);
  await writeFile(manifestPath, JSON.stringify(manifest));
  await assert.rejects(raceClient.readNumericPronunciationPreview(frozen.projectId, { expressionId: year.expression.expressionId,
    binding: raceYear.bindings['existing-audio'] }), (e: any) => e.statusCode === 409 && e.payload.reason === 'conflict');
  await assert.rejects(raceClient.setNumericPronunciation(frozen.projectId, { expectedRevision: before.revision,
    expressionId: year.expression.expressionId, binding: raceYear.bindings['existing-audio'], mode: 'existing-audio',
    customText: 'nineteen eighty nine', listeningConfirmed: false, actor: 'task56-negative' }),
    (e: any) => e.statusCode === 409 && e.payload.reason === 'conflict');
  report.checks.push({ scenario: 'registration/source replacement after read rejects old preview and mutation', httpStatus: 409, isolated: true });
  vite = await createServer({ configFile: resolve('vite.config.ts'), server: { host: '127.0.0.1', port: 0,
    proxy: { '^/api(?:/|$)': { target: address, changeOrigin: true } } } });
  await vite.listen();
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('pageerror', (e: any) => report.errors.push(e.message));
  page.on('response', (r: any) => { if (r.url().includes('/numeric-speech')) report.requests.push({ method: r.request().method(), status: r.status(), path: new URL(r.url()).pathname }); });
  await page.goto(vite.resolvedUrls.local[0]);
  await page.getByRole('article').filter({ has: page.getByRole('button', { name: /^Resume / }) }).first().getByRole('button', { name: /^Resume / }).click();
  await page.getByRole('tab', { name: /Narration & Subtitles/ }).click();
  const panel = page.getByRole('region', { name: 'Numeric pronunciation', exact: true });
  const form = panel.getByRole('group', { name: 'Pronunciation script-hook 3–7', exact: true });
  await expect(form).toBeVisible();
  await form.getByLabel('Purpose', { exact: true }).selectOption('existing-audio');
  await expect(form.getByRole('button', { name: 'Save pronunciation', exact: true })).toBeDisabled();
  await expect(form.getByLabel('I listened and the recording uses these words')).toBeDisabled();
  await form.getByRole('button', { name: 'Load recording preview' }).click();
  const audio = form.getByLabel('Original recording preview');
  await expect(audio).toBeVisible();
  await audio.evaluate(async (el: HTMLAudioElement) => { await el.play(); });
  await expect(form.getByLabel('I listened and the recording uses these words')).toBeEnabled({ timeout: 10000 });
  await expect(form.getByRole('button', { name: 'Save pronunciation', exact: true })).toBeDisabled();
  await page.screenshot({ path: join(out, 'task-56-desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await form.getByLabel('Spoken reading', { exact: true }).focus();
  await form.getByLabel('Spoken reading', { exact: true }).selectOption('custom');
  await form.getByLabel('Custom spoken words').fill('nineteen eighty nine');
  await expect(form.getByRole('button', { name: 'Save pronunciation', exact: true })).toBeDisabled();
  const overflow = await panel.evaluate((el: HTMLElement) => ({ client: el.clientWidth, scroll: el.scrollWidth, right: el.getBoundingClientRect().right, width: innerWidth }));
  assert.ok(overflow.scroll <= overflow.client + 1 && overflow.right <= overflow.width, JSON.stringify(overflow));
  await form.screenshot({ path: join(out, 'task-56-narrow.png') });
  report.checks.push({ scenario: 'mounted desktop/narrow keyboard/custom entry and native preview playback; no blind confirmation/save', overflow });
  const current: any = await client.readNumericSpeech(frozen.projectId); assert.equal(current.revision, 0); assert.deepEqual(current.history, []);
  for (const entry of frozen.freeze.files) assert.equal(hash(await readFile(join(frozen.projectPath, entry.path))), entry.hash, entry.path);
  assert.deepEqual(report.calls, { synthesis: 0, recognition: 0 }); assert.deepEqual(report.errors, []);
  report.status = 'PASS_AWAITING_HUMAN_LISTENING';
} catch (e) { report.status = 'FAIL'; report.error = String(e); report.stack = e instanceof Error ? e.stack : undefined; process.exitCode = 1; }
finally {
  await browser?.close(); await vite?.close(); await raceServer?.close(); await server.close();
  if (raceRoot) await rm(raceRoot, { recursive: true, force: true });
  await writeFile(join(out, 'task-56-prereview-result.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ status: report.status, error: report.error, checks: report.checks.map((c: any) => c.scenario), calls: report.calls }));
}
