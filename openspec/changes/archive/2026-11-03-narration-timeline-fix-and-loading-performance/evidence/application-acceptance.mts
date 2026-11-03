/** Repeatable task 5.1 acceptance. Uses default services, real HTTP/client/React,
 * a copied operator project and a controlled publication fixture. All writes and
 * browser artifacts belong to disposable /tmp workspaces; live bytes are hashed. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { chromium, expect as baseExpect } from '@playwright/test';
import { createServer } from 'vite';
import { createLocalShellServerDependencies } from '../../../../src/backend/start.ts';
import { createLocalShellServer } from '../../../../src/backend/server.ts';
import { createShellApiClient, ShellApiError } from '../../../../src/frontend/api-client.ts';
import { evidenceRuntimeFixture } from '../../../../tests/33_narration-timeline-fix-and-loading-performance/evidence-runtime-fixture.ts';

const expect = baseExpect.configure({ timeout: 90_000 });
const output = resolve(process.argv[2] ?? '/tmp/narration-application-acceptance.json');
const live = '/mnt/e/Video_Projects/story-of-jesus';
async function hashes(root: string): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  async function walk(part: string) {
    for (const entry of await readdir(join(root, part), { withFileTypes: true })) {
      const path = join(part, entry.name);
      if (entry.isDirectory()) await walk(path);
      else if (entry.isFile()) result[path] = createHash('sha256').update(await readFile(join(root, path))).digest('hex');
      else throw new Error(`Unsupported acceptance source entry: ${path}`);
    }
  }
  await walk(''); return result;
}
console.log('Hashing live source (read only)');
const liveBefore = await hashes(live);
console.log('Preparing controlled fixture');
const controlled = await evidenceRuntimeFixture();
const root = await mkdtemp('/tmp/narration-application-');
let backend: ReturnType<typeof createLocalShellServer> | undefined;
let vite: Awaited<ReturnType<typeof createServer>> | undefined;
let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
try {
  const real = join(root, 'story-of-jesus');
  await cp(live, real, { recursive: true });
  const fixture = join(root, 'controlled');
  await cp(controlled.projectPath, fixture, { recursive: true });
  const fixtureBefore = await hashes(fixture), realBefore = await hashes(real);
  const dependencies = createLocalShellServerDependencies({ workspaceRoot: root });
  const other = await dependencies.workspace.createProject({ source: { kind: 'topic', value: 'Acceptance sibling' } });
  const project = JSON.parse(await readFile(join(real, 'project.json'), 'utf8'));
  let workflowReads = 0;
  for (const [service, method] of [[dependencies.sources, 'readReadiness'], [dependencies.narration, 'readStage'], [dependencies.productionWorkflow, 'read']] as const) {
    const original = service[method].bind(service);
    service[method] = (...args: unknown[]) => { workflowReads++; return original(...args); };
  }
  backend = createLocalShellServer(dependencies);
  console.log('Starting default backend on disposable copies');
  const address = await backend.listen({ host: '127.0.0.1', port: 0 });
  const client = createShellApiClient({ baseUrl: address });
  vite = await createServer({ configFile: resolve('vite.config.ts'), server: {
    port: 0, proxy: { '^/api(?:/|$)': { target: address, changeOrigin: true } }
  } });
  await vite.listen();
  const frontend = vite.resolvedUrls!.local[0];
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(90_000);
  const api: { method: string; path: string; status: number }[] = [];
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { const url = new URL(response.url()); if (url.pathname.startsWith('/api/')) api.push({ method: response.request().method(), path: url.pathname, status: response.status() }); });
  const readCount = workflowReads;
  console.log('Opening browser', frontend);
  await page.goto(frontend);
  const realCard = page.getByRole('article', { name: project.title, exact: true });
  await expect(realCard.getByRole('button', { name: 'Open project', exact: true })).toBeVisible();
  await expect(realCard).toContainText('Workflow status pending');
  await expect(page.getByRole('article', { name: 'Acceptance sibling', exact: true })).toBeVisible();
  assert.equal(workflowReads, readCount, 'Initial cards cannot invoke domain workflow');
  assert.deepEqual(api.map(r => r.path), ['/api/projects/discovery']);
  await realCard.getByRole('button', { name: 'Open project', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Projects', exact: true })).toBeVisible();
  const dashboard = await client.openProject(project.projectId);
  await expect(page.getByRole('tab', { selected: true })).toContainText(dashboard.selectedStage === 'narration_subtitles' ? 'Narration' : dashboard.selectedStage.replaceAll('_', ' '), { ignoreCase: true });
  const numeric = await client.readNumericSpeech(project.projectId);
  assert.equal(numeric.status, 'ready');
  const generated = await client.generateProductionTimeline(project.projectId).catch(error => {
    if (error instanceof ShellApiError && error.statusCode === 409 && error.payload?.status === 'blocked') return error.payload;
    throw error;
  });
  const serialized = JSON.stringify(generated);
  assert.ok(!serialized.includes('numeric-choice-stale'), serialized);
  console.log('Copied project result', generated.status, serialized.slice(0, 1400));
  await page.getByRole('button', { name: 'Projects', exact: true }).click();
  await page.getByRole('article', { name: 'Acceptance sibling', exact: true }).getByRole('button', { name: 'Open project', exact: true }).click();
  await expect(page.getByRole('tab', { selected: true })).toContainText('Sources');
  await page.getByRole('button', { name: 'Projects', exact: true }).click();
  const fixtureManifest = JSON.parse(await readFile(join(fixture, 'project.json'), 'utf8'));
  await page.getByRole('article', { name: fixtureManifest.title, exact: true }).getByRole('button', { name: 'Open project', exact: true }).click();
  await expect(page.getByRole('tab', { selected: true })).toContainText('Narration');
  const publication = page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname === `/api/projects/${controlled.projectId}/narration/timeline`);
  await page.locator('#generate-production-timeline').click();
  const publishedResponse = await publication;
  assert.equal(publishedResponse.status(), 200);
  assert.equal((await publishedResponse.json()).status, 'succeeded');
  await expect.poll(async () => (await dependencies.timeline.readiness({ projectId: controlled.projectId })).status, { timeout: 90_000 }).toBe('ready');
  const timeline = await dependencies.timeline.readiness({ projectId: controlled.projectId });
  assert.equal(timeline.status, 'ready');
  assert.equal(timeline.timeline.coverage.sceneCount, 12);
  assert.equal((await dependencies.timeline.validate({ projectId: controlled.projectId })).valid, true);
  // Drain action refresh before closing the browser or measuring preservation.
  await expect(page.locator('#generate-production-timeline')).toBeDisabled();
  for (const [base, previous] of [[real, realBefore], [fixture, fixtureBefore]] as const) {
    const after = await hashes(base);
    for (const [path, hash] of Object.entries(previous)) {
      if (/^(artifacts\/narration\/(audio\/|numeric-speech\.json|speech-alignment-raw\.json)|artifacts\/research-script-storyboard\/)/.test(path)) assert.equal(after[path], hash, path);
    }
  }
  assert.deepEqual(await hashes(live), liveBefore, 'Live project must remain byte-identical');
  assert.deepEqual(errors, []);
  await mkdir(resolve(output, '..'), { recursive: true });
  await writeFile(output, JSON.stringify({ initialRequests: api.slice(0, 1), api, workflowReads,
    copiedProject: { projectId: project.projectId, selectedStage: dashboard.selectedStage, numericStatus: numeric.status, generation: generated },
    controlled: { coverage: timeline.timeline.coverage, sourcePreserved: true }, liveFilesPreserved: Object.keys(liveBefore).length,
    pageErrors: errors, limitations: 'Controlled audio/alignment are synthetic; real copy may retain independent acoustic/coverage prerequisites. No live writes or TTS/recognition requested by acceptance.' }, null, 2));
  console.log('PASS initial discovery-only browser cards, authoritative real/sibling/controlled open, browser timeline publication, immutable source/history/live project', output);
} finally {
  await browser?.close(); await vite?.close(); await backend?.close();
  await controlled.cleanup(); await rm(root, { recursive: true, force: true });
}
