/** Finish unaffected mounted revoke/restart checks after the real semantic
 * boundary blocker. Does not claim successful pacing or an approved package. */
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { chromium, expect } from '@playwright/test';
import { createServer } from 'vite';
import { createLocalShellServerDependencies } from '../../../../src/backend/start.ts';
import { createLocalShellServer } from '../../../../src/backend/server.ts';
import { createShellApiClient } from '../../../../src/frontend/api-client.ts';
assert.equal(process.env.NODE_ENV, 'test');
const out = resolve('openspec/changes/resolve-numeric-acoustic-references/evidence');
const frozen = JSON.parse(await readFile(join(out, 'task-56-legacy-result.json'), 'utf8'));
const packageMode = process.argv.includes('--package');
const packageProof = packageMode ? JSON.parse(await readFile(join(out, 'task-56-package-result.json'), 'utf8')) : undefined;
const savedRevision = packageMode ? 20 : 18;
const hash = (b: Uint8Array) => 'sha256:' + createHash('sha256').update(b).digest('hex');
const report: any = { status: 'RUNNING', checks: [], calls: { synthesis: 0, recognition: 0 } };
const options = { workspaceRoot: frozen.root,
  narrationProviderFactory: { async create() { report.calls.synthesis++; throw new Error('Unexpected synthesis'); } },
  speechTimingAdapter: { async align() { report.calls.recognition++; throw new Error('Unexpected recognition'); } } };
let dependencies: any, server: any, client: any, browser: any, vite: any;
async function start() { dependencies = createLocalShellServerDependencies(options); server = createLocalShellServer(dependencies);
  const address = await server.listen({ host: '127.0.0.1', port: 0 }); client = createShellApiClient({ baseUrl: address }); return address; }
const projectId = frozen.projectId;
async function blocked(label: string) {
  const workflow = await client.readProductionWorkflow(projectId);
  assert.equal(workflow.packageRequest.state, 'blocked'); assert.equal(workflow.packageReadiness.state, 'blocked');
  assert.equal((await client.readRenderPreflight(projectId)).status, 'blocked');
  assert.notEqual((await dependencies.renderPackages.resolveExecutionInput({ projectId })).status, 'ready');
  report.checks.push({ label, workflow, renderer: 'blocked' });
}
try {
  const address = await start();
  const before: any = await client.readNumericSpeech(projectId); assert.equal(before.status, 'ready'); assert.ok([savedRevision, savedRevision + 1].includes(before.revision));
  report.resumedRevision = before.revision;
  const stage = await client.readNarrationReadiness(projectId); report.beforeStage = stage;
  if (packageMode && before.revision === savedRevision) {
    assert.equal((await dependencies.renderPackages.resolveExecutionInput({ projectId })).status, 'ready');
    report.checks.push({ label: 'actual approved legacy package remains executable before revoke' });
  } else if (!packageMode) await blocked('resolved wording leaves actual independent unsafe-scene-boundary blocking package/render');
  vite = await createServer({ configFile: resolve('vite.config.ts'), server: { host: '127.0.0.1', port: 0,
    proxy: { '^/api(?:/|$)': { target: address, changeOrigin: true } } } });
  await vite.listen(); browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } }); page.setDefaultTimeout(30000);
  await page.goto(vite.resolvedUrls.local[0]);
  await page.getByRole('article').filter({ has: page.getByRole('button', { name: /^Resume / }) }).first().getByRole('button', { name: /^Resume / }).click();
  await page.getByRole('tab', { name: /Narration & Subtitles/ }).click();
  const panel = page.getByRole('region', { name: 'Numeric pronunciation', exact: true });
  const article = panel.getByRole('region', { name: 'Saved pronunciation decisions' }).getByRole('article').filter({ hasText: 'script-hook · 1989' });
  if (before.revision === savedRevision) {
    await article.getByLabel('Revocation reason').fill('Task 5.6 explicit listening re-review');
    await article.getByRole('button', { name: 'Revoke pronunciation' }).click();
  }
  await expect(article.getByText('revoked', { exact: true })).toBeVisible({ timeout: 30000 });
  await expect(panel.getByRole('button', { name: 'Reload pronunciation state' })).toBeEnabled({ timeout: 30000 });
  await page.screenshot({ path: join(out, packageMode ? 'task-56-package-revoked.png' : 'task-56-revoked-desktop.png'), fullPage: true });
  const after: any = await client.readNumericSpeech(projectId); assert.equal(after.status, 'ready'); assert.equal(after.revision, savedRevision + 1);
  assert.deepEqual(after.history.slice(0, savedRevision), before.history.slice(0, savedRevision));
  assert.equal(after.decisions.find((d: any) => d.decision.segmentId === 'script-hook' && d.decision.expression.text === '1989').status, 'revoked');
  await blocked('mounted revoke retains immutable history and blocks downstream authority');
  await browser.close(); browser = undefined; await vite.close(); vite = undefined; await server.close(); await start();
  const restarted: any = await client.readNumericSpeech(projectId); assert.equal(restarted.status, 'ready'); assert.equal(restarted.revision, savedRevision + 1);
  assert.deepEqual(restarted.history, after.history); await blocked('revocation and blocked package/render survive default backend restart');
  for (const f of frozen.freeze.files.filter((f: any) => !f.path.endsWith('/active.json')))
    assert.equal(hash(await readFile(join(frozen.projectPath, f.path))), f.hash, f.path);
  const editorial = await dependencies.artifacts.loadActiveArtifactSet({ projectId }); assert.equal(editorial.status, 'loaded');
  for (const key of ['researchBrief', 'script', 'storyboard', 'sourceClaimsMap']) assert.deepEqual(editorial.artifactSet[key], frozen.artifactSet[key]);
  if (packageMode) for (const f of packageProof.package.files) assert.equal(hash(await readFile(join(frozen.projectPath, f.path))), f.hash, f.path);
  report.finalNumeric = restarted; assert.deepEqual(report.calls, { synthesis: 0, recognition: 0 }); report.status = packageMode ? 'PASS' : 'PASS_PARTIAL_ACCEPTANCE';
} catch (e) { report.status = 'FAIL'; report.error = String(e); report.stack = e instanceof Error ? e.stack : undefined; process.exitCode = 1;
  const pages = browser?.contexts().flatMap((c: any) => c.pages()) ?? [];
  for (const [i, page] of pages.entries()) {
    report.browserText = await page.locator('body').innerText().catch(() => 'unavailable');
    await page.screenshot({ path: join(out, `task-56-revoke-failure-${i}.png`) }).catch(() => {});
  }
}
finally { await browser?.close(); await vite?.close(); await server?.close();
  await writeFile(join(out, packageMode ? 'task-56-package-revoke-result.json' : 'task-56-revoke-result.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ status: report.status, error: report.error, checks: report.checks.map((c: any) => c.label), calls: report.calls })); }
