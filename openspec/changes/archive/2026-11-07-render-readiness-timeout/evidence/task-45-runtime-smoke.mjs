/** Disposable verification harness. No render starts; synthetic prior-output metadata is not encoder proof. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
const root = process.cwd();
process.env.NODE_ENV = 'test';
const require = createRequire(join(root, 'package.json'));
const { chromium, expect } = require('@playwright/test');
const load = relative => import(pathToFileURL(join(root, relative)).href);
const { createServer } = await import(pathToFileURL(require.resolve('vite')).href);
const { defaultProject } = await load('tests/23_repair-render-package-input-preparation/helpers/default-project.ts');
const { prepareRequest, recordAllGraphics, structuralPackage, seal } = await load('tests/23_repair-render-package-input-preparation/helpers/persisted-package.ts');
const { createLocalShellServerDependencies } = await load('src/backend/start.ts');
const { createLocalShellServer } = await load('src/backend/server.ts');
const { createShellApiClient } = await load('src/frontend/api-client.ts');
const { createStoryboardRendererDependenciesFixture } = await load('tests/10_storyboard-renderer-output/fixtures/render-fixtures.ts');
const { createProjectLocalRenderAttemptRepository } = await load('src/render/project-local-render-attempt-repository.ts');
const evidence = await mkdtemp(join(tmpdir(), 'readiness-task45-browser-'));
console.log(`Evidence: ${evidence}`);
const report = { checks: [], requests: [], responses: [], limitations: [
  'Search, PCM speech/alignment and tool availability use existing deterministic boundaries.',
  'Prior successful-output metadata is seeded through public persistence/registration; no playable-media or encoder proof is claimed.',
  'No render-start operation is invoked. The workload is disposable and is not representative performance proof.'
] };
function deferred() { let resolve; const promise = new Promise(yes => { resolve = yes; }); return { promise, resolve }; }
let project, server, vite, browser, page, diskGate, dashboardGate;
const dashboardGates = [];
const cleanupFinished = new Set();
const cleanupWaiters = new Map();
const activeCleanups = new Set();
let latestDiskRequest;
async function waitForCleanup(requestId) {
  assert.equal(typeof requestId, 'string');
  if (!cleanupFinished.has(requestId)) {
    const waiter = deferred(); cleanupWaiters.set(requestId, waiter);
    let timer;
    try {
      await Promise.race([waiter.promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Inspection cleanup did not settle')), 15_000); })]);
    } finally { clearTimeout(timer); cleanupWaiters.delete(requestId); }
  }
  await new Promise(resolve => setImmediate(resolve));
}
const check = (name, details = {}) => { report.checks.push({ name, ...details }); console.log(`PASS ${name}`); };
try {
  process.env.NODE_ENV = 'test';
  project = await defaultProject();
  const task = await prepareRequest(project);
  const { current } = await recordAllGraphics(project.projectPath, task.requestPath);
  await structuralPackage(project, current);
  const sealed = await seal(project.projectPath);
  assert.equal(sealed.status, 'created');
  const projectId = project.projectId, taskId = task.request.taskId;
  report.projectId = projectId; report.taskId = taskId;
  console.log('Disposable package sealed');
  // Seed only durable fixture evidence; the application never executes an encoder.
  const outputRef = 'artifacts/render/outputs/prior-fixture.mp4';
  await mkdir(join(project.projectPath, 'artifacts/render/outputs'), { recursive: true });
  await writeFile(join(project.projectPath, outputRef), 'Synthetic prior output metadata fixture; not encoded media.');
  assert.equal((await project.runtime().workspace.registerArtifact({ projectId, stageId: 'outputs', artifactId: 'render-video-current', path: outputRef, type: 'render-video' })).status, 'registered');
  const repository = createProjectLocalRenderAttemptRepository({ projectLocator: { resolveProjectPath: async () => project.projectPath } });
  assert.equal((await repository.createAttempt({ projectId, attempt: {
    attemptId: 'seeded-prior-attempt', status: 'succeeded', completedAt: '2026-11-05T00:00:00Z', blockingIssues: [], warnings: [],
    successfulOutputs: [{ artifactId: 'render-video-current', artifactRef: outputRef, renderedAt: '2026-11-05T00:00:00Z', sourceStoryboardVersion: 1, sourceStoryboardHash: 'fixture-storyboard', subtitleArtifactRefs: [] }]
  } })).status, 'created');
  await repository.appendLog({ projectId, attemptId: 'seeded-prior-attempt', entry: { timestamp: '2026-11-05T00:00:00Z', stage: 'promotion', level: 'info', message: 'Seeded prior-output fixture remains inspectable.' } });
  await project.server().close();
  const tools = createStoryboardRendererDependenciesFixture();
  const runtime = createLocalShellServerDependencies({ ...project.options, renderRuntimeOverrides: {
    inspectionDiagnostics: { onEvent(event) {
      if (event.operation === 'parent-tool.disk' && event.event === 'started') latestDiskRequest = event.requestId;
      if (event.operation === 'parent-tool.disk' && event.event === 'started' && diskGate) diskGate.requestId = event.requestId;
      if (event.operation === 'inspection-cleanup' && event.event === 'started') activeCleanups.add(event.requestId);
      if (event.operation === 'inspection-cleanup' && event.event === 'settled') {
        activeCleanups.delete(event.requestId);
        cleanupFinished.add(event.requestId); cleanupWaiters.get(event.requestId)?.resolve();
      }
    } }, toolAdapters: {
    hyperframes: tools.hyperframes, browser: tools.browser, ffmpeg: tools.ffmpeg, ffprobe: tools.ffprobe,
    disk: { async check(input) {
      const gate = diskGate;
      if (gate) { gate.entered.resolve(); if (await gate.result.promise === 'fail') throw new Error('Controlled disk inspection failure'); }
      return tools.disk.check(input);
    } }
  } } });
  server = createLocalShellServer(runtime);
  const backend = await server.listen({ host: '127.0.0.1', port: 0 });
  const client = createShellApiClient({ baseUrl: backend });
  const canonicalBefore = await client.openProject(projectId);
  report.beforeProjection = { selectedStage: canonicalBefore.selectedStage, lastValidStage: canonicalBefore.project.lastValidStage, stages: canonicalBefore.project.stages };
  vite = await createServer({ configFile: join(root, 'vite.config.ts'), server: { port: 0, strictPort: false }, logLevel: 'error' });
  await vite.listen();
  const frontend = `http://127.0.0.1:${vite.httpServer.address().port}`;
  browser = await chromium.launch({ headless: true });
  page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.setDefaultTimeout(20_000);
  const pageErrors = []; page.on('pageerror', error => pageErrors.push(error.message));
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname.startsWith('/api/')) report.requests.push({ method: request.method(), path: url.pathname, query: url.search, body: request.postData() });
  });
  page.on('response', response => { const url = new URL(response.url()); if (url.pathname.startsWith('/api/')) report.responses.push({ path: url.pathname, status: response.status() }); });
  await page.route('**/api/**', async route => {
    const request = route.request(), url = new URL(request.url());
    const gate = dashboardGate;
    if (gate && request.method() === 'GET' && url.pathname === `/api/projects/${projectId}`) { gate.entered.resolve(); await gate.result.promise; }
    try { await route.continue({ url: `${backend}${url.pathname}${url.search}` }); } catch (error) { if (!page.isClosed()) throw error; }
  });
  await page.goto(`${frontend}/?packageTaskId=${encodeURIComponent(taskId)}`);
  await page.getByRole('article', { name: 'Graphics authoring first run' }).getByRole('button').click();
  async function stage(label) {
    await expect(page.getByRole('tablist', { name: 'Production steps', includeHidden: true })).toBeAttached();
    const tab = page.getByRole('tab', { name: new RegExp(`^[0-9]+ ${label} `) });
    await expect(tab).toBeAttached();
    if (!await tab.isVisible()) await page.locator('.vc-workflow-disclosure > summary').click();
    await tab.click(); await expect(tab).toHaveAttribute('aria-selected', 'true');
  }
  await stage('Render');
  const start = page.getByRole('button', { name: 'Start render', exact: true });
  const importButton = page.getByRole('button', { name: 'Import render package', exact: true });
  await expect(importButton).toBeEnabled();
  await expect(page.getByRole('combobox', { name: 'Render package handoff' })).toHaveValue(taskId);
  await expect(page.getByRole('region', { name: 'Previous successful technical renders' })).toContainText(outputRef);
  const member = join(project.projectPath, 'render-package/index.html');
  const original = await readFile(member);
  await writeFile(member, Buffer.concat([original, Buffer.from('\n<!-- controlled member tamper -->')]));
  let responseWait = page.waitForResponse(r => r.url().endsWith('/production-workflow/package/import') && r.request().method() === 'POST');
  await importButton.click();
  let response = await responseWait, result = await response.json();
  assert.equal(response.status(), 200); assert.equal(result.status, 'invalid');
  await expect(page.getByText('render-package/index.html', { exact: true }).first()).toBeVisible();
  await expect(page.getByRole('region', { name: 'Saved package action' })).toHaveCount(0);
  await expect(start).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Refresh Render', exact: true })).toBeEnabled();
  await page.screenshot({ path: join(evidence, 'domain-failure.png'), fullPage: true });
  check('HTTP 200 domain-invalid import retains exact selected-task/member recovery and prior output', { status: result.status, httpStatus: response.status() });
  await writeFile(member, original);
  // The domain-failure recovery starts a generic dashboard/stage refresh.
  // Let that read settle before assigning the controlled tool gate to the
  // post-save inspection rather than an older request's discovery work.
  await page.waitForLoadState('networkidle');

  function hold() {
    diskGate = { entered: deferred(), result: deferred() };
    dashboardGate = { entered: deferred(), result: deferred() }; dashboardGates.push(dashboardGate);
    return { disk: diskGate, dashboard: dashboardGate };
  }
  async function failInspection(gates, label) {
    await expect(page.getByRole('region', { name: 'Saved package action' })).toContainText(`${label}. Checking render readiness`);
    let gateTimer;
    try {
      await Promise.race([gates.disk.entered.promise, new Promise((_, reject) => { gateTimer = setTimeout(() => reject(new Error(`Controlled disk check did not start after ${label}`)), 15_000); })]);
    } finally { clearTimeout(gateTimer); }
    await expect(start).toBeDisabled();
    await expect(page.getByRole('region', { name: 'Previous successful technical renders' })).toContainText(outputRef);
    await page.screenshot({ path: join(evidence, `${label.startsWith('Package') ? 'import' : 'approval'}-checking.png`), fullPage: true });
    const narrowResponse = page.waitForResponse(r => r.url().includes('/production-workflow/package-readiness'));
    diskGate = undefined; gates.disk.result.resolve('fail');
    const response = await narrowResponse, dto = await response.json();
    assert.equal(response.status(), 200);
    assert.equal(dto.render.preflight.data.status, 'blocked');
    assert(dto.render.preflight.data.blockingIssues.some(issue => issue.code === 'inspection-check-failed' && issue.check === 'disk'));
    await expect(page.getByRole('region', { name: 'Saved package action' })).toContainText(`${label}. Readiness refresh failed`);
    await expect(page.getByRole('button', { name: 'Retry readiness check', exact: true })).toBeEnabled();
    await expect(start).toBeDisabled();
    check(`${label}: acknowledgment before pending dashboard/check, then named read-only failure`, { httpStatus: 200, preflight: dto.render.preflight.data.status, code: 'inspection-check-failed', check: 'disk' });
    await waitForCleanup(gates.disk.requestId);
    check('Failed inspection cleanup actually settled before fresh retry', { requestId: gates.disk.requestId });
  }
  async function retryReadiness(expectedReady, savedAction = true) {
    const before = report.requests.length;
    const narrow = page.waitForResponse(r => r.url().includes('/production-workflow/package-readiness'));
    await page.getByRole('button', { name: 'Retry readiness check', exact: true }).click();
    const response = await narrow, dto = await response.json();
    await expect(page.getByRole('region', { name: savedAction ? 'Saved package action' : 'Render readiness check' })).toContainText('Readiness refreshed');
    const requests = report.requests.slice(before);
    assert.equal(requests.length, 1); assert.equal(requests[0].method, 'GET');
    assert(requests[0].path.endsWith('/production-workflow/package-readiness'));
    assert.equal(new URLSearchParams(requests[0].query).get('packageTaskId'), taskId);
    assert.equal(dto.render.preflight.data.status, expectedReady ? 'ready' : 'blocked');
    if (expectedReady) { await expect(start).toBeEnabled(); assert.equal(dto.render.preflight.data.renderPackage.approvalId, dto.packageApproval.value.approvalId); assert.equal('projectId' in dto.packageApproval.value, false); }
    else await expect(start).toBeDisabled();
    check('Retry performs exactly one narrow GET and no mutation/dashboard/full-stage read', { ready: expectedReady, packageVersion: dto.packageReadiness.value.identity.packageVersion });
    await waitForCleanup(latestDiskRequest);
    return dto;
  }
  let gates = hold();
  responseWait = page.waitForResponse(r => r.url().endsWith('/production-workflow/package/import') && r.request().method() === 'POST');
  await importButton.click(); response = await responseWait; result = await response.json();
  assert.equal(response.status(), 200); assert.equal(result.status, 'imported');
  await failInspection(gates, 'Package imported');
  await retryReadiness(false);
  const importDashboard = page.waitForResponse(r => r.request().method() === 'GET' && new URL(r.url()).pathname === `/api/projects/${projectId}`);
  gates.dashboard.result.resolve(); dashboardGate = undefined;
  await (await importDashboard).finished();
  await Promise.all([...activeCleanups].map(waitForCleanup));
  await expect(page.getByRole('button', { name: 'Approve current render package', exact: true })).toBeEnabled();

  gates = hold();
  responseWait = page.waitForResponse(r => r.url().endsWith('/production-workflow/package/approve') && r.request().method() === 'POST');
  await page.getByRole('button', { name: 'Approve current render package', exact: true }).click();
  response = await responseWait; result = await response.json();
  assert.equal(response.status(), 200); assert.equal(result.status, 'approved');
  await failInspection(gates, 'Approval saved');
  const ready = await retryReadiness(true);
  assert.equal(ready.packageReadiness.value.identity.packageHash, sealed.packageHash);
  await page.screenshot({ path: join(evidence, 'approval-ready.png'), fullPage: true });
  await stage('Sources');
  const approvalDashboard = page.waitForResponse(r => r.request().method() === 'GET' && new URL(r.url()).pathname === `/api/projects/${projectId}`);
  gates.dashboard.result.resolve(); dashboardGate = undefined;
  await (await approvalDashboard).finished();
  await expect(page.getByRole('tab', { name: /^[0-9]+ Sources / })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('region', { name: 'Saved package action' })).toHaveCount(0);
  await stage('Render');
  await expect(page.getByRole('combobox', { name: 'Render package handoff' })).toHaveValue(taskId);
  await expect(page.getByRole('button', { name: 'Refresh Render', exact: true })).toBeEnabled();
  await Promise.all([...activeCleanups].map(waitForCleanup));
  if (await page.getByRole('button', { name: 'Retry readiness check', exact: true }).isVisible()) {
    await expect(start).toBeDisabled();
    await retryReadiness(true, false);
    await expect(page.getByRole('region', { name: 'Saved package action' })).toHaveCount(0);
    check('Reopened busy inspection retries read-only without inventing saved-action feedback');
  }
  await expect(start).toBeEnabled();
  await expect(page.getByRole('combobox', { name: 'Render package handoff' })).toHaveValue(taskId);
  assert.equal(new URL(page.url()).searchParams.get('packageTaskId'), taskId);
  const canonicalAfter = await client.openProject(projectId);
  report.afterProjection = { selectedStage: canonicalAfter.selectedStage, lastValidStage: canonicalAfter.project.lastValidStage, stages: canonicalAfter.project.stages };
  assert.deepEqual(await readFile(member), original);
  const imports = report.requests.filter(r => r.method === 'POST' && r.path.endsWith('/production-workflow/package/import'));
  const approvals = report.requests.filter(r => r.method === 'POST' && r.path.endsWith('/production-workflow/package/approve'));
  assert.equal(imports.length, 2); assert.equal(approvals.length, 1);
  assert.equal(report.requests.filter(r => r.method === 'POST' && /package\/request|render\/start/.test(r.path)).length, 0);
  const approvalBody = JSON.parse(approvals[0].body);
  assert.equal(approvalBody.packageHash, sealed.packageHash); assert.equal(approvalBody.packageVersion, sealed.packageVersion);
  assert.deepEqual(pageErrors, []);
  check('Late dashboard preserves explicit tab/task; reloaded current readiness enables only exact approved package; no duplicate mutations or render starts', { imports: 2, validImports: 1, domainInvalidImports: 1, approvals: 1, requestCreation: 0, renderStarts: 0, browserErrors: pageErrors.length });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(start).toBeEnabled();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  await page.screenshot({ path: join(evidence, 'narrow-ready.png'), fullPage: true });
  check('Narrow viewport retains enabled exact-package Start without document overflow');
  report.status = 'passed';
} catch (error) {
  report.status = 'failed'; report.error = error.stack;
  if (page && !page.isClosed()) { await page.screenshot({ path: join(evidence, 'failure.png'), fullPage: true }).catch(() => {}); await writeFile(join(evidence, 'failure-page.txt'), await page.locator('body').innerText().catch(() => '')); }
  throw error;
} finally {
  diskGate?.result.resolve('good'); for (const gate of dashboardGates) gate.result.resolve();
  await browser?.close(); await vite?.close(); await server?.close(); await project?.cleanup();
  report.cleanup = { browserClosed: true, frontendClosed: true, backendClosed: true, disposableWorkspaceRemoved: true };
  await writeFile(join(evidence, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`Report: ${join(evidence, 'report.json')}`);
}
