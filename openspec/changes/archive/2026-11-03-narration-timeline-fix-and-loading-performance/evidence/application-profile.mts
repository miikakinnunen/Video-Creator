/** Task 5.2: repeatable same-snapshot pre-change/current application measurements.
 * Parent probes HTTP health independently of the application's Node event loop.
 * Source trees, data and sockets are disposable. No inference or live writes. */
import assert from 'node:assert/strict';
import { fork, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { setTimeout as delay } from 'node:timers/promises';
import { createHash } from 'node:crypto';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
const repository = process.cwd();
const output = resolve(process.argv[2] ?? '/tmp/narration-application-profile');
const temporary = await mkdtemp('/tmp/narration-profile-');
const revision = '6a46a266add943fce2716224d4580010cad35938';
const snapshot = join(temporary, 'snapshot');
const results: unknown[] = [];
await mkdir(output, { recursive: true });
try {
  await cp('/mnt/e/Video_Projects/story-of-jesus', snapshot, { recursive: true });
  const manifest = JSON.parse(await readFile(join(snapshot, 'project.json'), 'utf8'));
  const numeric = await readFile(join(snapshot, 'artifacts/narration/numeric-speech.json'));
  const doc = JSON.parse(numeric.toString());
  const raw = JSON.parse(await readFile(join(snapshot, 'artifacts/narration/speech-alignment-raw.json'), 'utf8'));
  const journals = (await readdir(join(snapshot, 'artifacts/narration/transactions'))).length;
  for (const label of ['before', 'after']) {
    const source = join(temporary, label), workspace = join(source, 'workspace');
    await mkdir(source);
    if (label === 'before') {
      const { stdout } = await promisify(execFile)('git', ['archive', revision, 'src', 'package.json'], { encoding: 'buffer', maxBuffer: 32 * 1024 * 1024 });
      const tar = join(temporary, 'source.tar'); await writeFile(tar, stdout);
      await promisify(execFile)('tar', ['-xf', tar, '-C', source]);
    } else {
      await cp(join(repository, 'src'), join(source, 'src'), { recursive: true });
      await cp(join(repository, 'package.json'), join(source, 'package.json'));
    }
    await symlink(join(repository, 'node_modules'), join(source, 'node_modules'));
    await cp(snapshot, join(workspace, 'story-of-jesus'), { recursive: true });
    // Fixed second manifest, no domain data or private live writes.
    await mkdir(join(workspace, 'sibling'));
    await writeFile(join(workspace, 'sibling/project.json'), JSON.stringify({ schemaVersion: 1, manifestVersion: 1,
      projectId: 'profile-sibling', title: 'Profile sibling', source: { kind: 'topic', value: 'Profile sibling' },
      createdAt: manifest.createdAt, updatedAt: manifest.updatedAt, stages: {}, artifacts: {}, approvals: {} }));
    const spawnedAt = performance.now();
    const child = fork(resolve('openspec/changes/narration-timeline-fix-and-loading-performance/evidence/application-profile-worker.mts'),
      [source, workspace, manifest.projectId], { execArgv: ['--import', 'tsx'], env: { ...process.env, NODE_ENV: 'test' }, silent: true });
    let stderr = ''; child.stderr!.on('data', chunk => { stderr += chunk; });
    let nextId = 0;
    const waiting = new Map<number, { resolve(value: any): void; reject(error: Error): void }>();
    const ready = new Promise<any>((resolveReady, reject) => {
      child.on('message', (message: any) => {
        if (message.event === 'ready') resolveReady(message);
        else { const pending = waiting.get(message.id); waiting.delete(message.id); if (message.error) pending?.reject(new Error(message.error)); else pending?.resolve(message.result); }
      });
      child.on('exit', code => { if (code) reject(new Error(`Worker exit ${code}: ${stderr}`)); });
    });
    const rpc = (action: string, path?: string) => new Promise<any>((resolve, reject) => { const id = ++nextId; waiting.set(id, { resolve, reject }); child.send({ id, action, path }); });
    let vite: Awaited<ReturnType<typeof createServer>> | undefined;
    let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
    try {
      const startup = await ready, processToReadyMs = performance.now() - spawnedAt;
      const address = startup.address;
      const samples: unknown[] = [];
      const health: unknown[] = [];
      async function request(name: string, path: string) {
        const start = performance.now(); const response = await fetch(`${address}${path}`); const value = await response.json();
        const sample = { name, milliseconds: performance.now() - start, httpStatus: response.status, resultStatus: value.status, projectCount: value.projects?.length };
        assert.equal(response.status, 200, JSON.stringify(value)); samples.push(sample); console.log(label, JSON.stringify(sample)); return value;
      }
      async function withHealth(name: string, operation: () => Promise<unknown>) {
        let done = false;
        const probes: number[] = [];
        const probing = (async () => { while (!done) { const start = performance.now(); const response = await fetch(`${address}/api/health`); assert.equal(response.status, 200); await response.text(); probes.push(performance.now() - start); await delay(100); } })();
        try { return await operation(); } finally { done = true; await probing; health.push({ name, count: probes.length, milliseconds: probes, maxMs: Math.max(...probes) }); }
      }
      await rpc('profile-start');
      await request('idle-health', '/api/health');
      const ui = await withHealth('numeric', () => request('numeric', `/api/projects/${manifest.projectId}/narration/numeric-speech`));
      assert.equal(ui.status, 'ready');
      const compact = await rpc('current'); assert.equal(compact.status, 'ready'); samples.push({ name: 'compact', ...compact });
      await withHealth('canonical-list', () => request('canonical-list', '/api/projects'));
      await withHealth('open', () => request('open', `/api/projects/${manifest.projectId}`));
      if (label === 'after') await withHealth('discovery', () => request('discovery', '/api/projects/discovery'));
      await rpc('profile-stop', join(output, `${label}-application.cpuprofile`));
      // Browser initial-card time is measured from page navigation on a ready
      // backend; Vite compilation/navigation remains included and separately scoped.
      vite = await createServer({ configFile: resolve('vite.config.ts'), root: join(source, 'src/frontend'),
        cacheDir: join(source, '.vite'), server: { port: 0, proxy: { '^/api(?:/|$)': { target: address, changeOrigin: true } } } });
      await vite.listen();
      browser = await chromium.launch({ channel: 'chrome', headless: true });
      const page = await browser.newPage(); page.setDefaultTimeout(180_000);
      const paths: string[] = []; page.on('request', request => { const path = new URL(request.url()).pathname; if (path.startsWith('/api/')) paths.push(path); });
      const browserAt = performance.now(); await page.goto(vite.resolvedUrls!.local[0]);
      await page.getByRole('article', { name: manifest.title, exact: true }).getByRole('button').waitFor();
      const cardsMs = performance.now() - browserAt;
      assert.deepEqual(paths, [label === 'before' ? '/api/projects' : '/api/projects/discovery']);
      await browser.close(); browser = undefined; await vite.close(); vite = undefined;
      await rpc('journals');
      const heavyUi = await withHealth('111-journal-numeric', () => request('111-journal-numeric', `/api/projects/${manifest.projectId}/narration/numeric-speech`));
      assert.equal(heavyUi.status, 'ready');
      const heavyCompact = await rpc('current'); assert.equal(heavyCompact.status, 'ready'); samples.push({ name: '111-journal-compact', ...heavyCompact });
      assert.deepEqual(await readFile(join(workspace, 'story-of-jesus/artifacts/narration/numeric-speech.json')), numeric);
      results.push({ label, revision: label === 'before' ? revision : 'current source snapshot', processToReadyMs, startup, samples, health, browser: { cardsMs, paths }, journalsBefore: journals, journalsHeavy: journals + 100 });
      await writeFile(join(output, 'application-latency.json'), JSON.stringify({ node: process.version, workload: {
        projectId: manifest.projectId, segments: raw.segments.length, historyEvents: doc.history.length, numericDocumentBytes: numeric.length,
        numericDocumentHash: createHash('sha256').update(numeric).digest('hex'), journals, rawWordCounts: raw.segments.map(s => s.phrases.reduce((n, p) => n + (p.words?.length ?? 0), 0)) },
        methodology: 'One sequential sample per operation per version over byte-identical copied snapshot plus fixed sibling. Local Linux filesystem, warm OS caches; process cold is not machine/disk cold. Transparent recovery timing and V8 sampling affect results. 100 real no-op committed journals added via public activation, no inference. Health probes run in independent parent, 100ms between completed probes. Browser includes cold Vite compilation on ready backend. No SLA, production load, or cut-safety claim. Existing instrumented micro profiles provide deterministic work/identity evidence.', results }, null, 2));
    } finally {
      await browser?.close(); await vite?.close();
      if (child.connected) await rpc('close');
      await new Promise<void>(resolveExit => { if (child.exitCode !== null) resolveExit(); else child.once('exit', () => resolveExit()); });
    }
  }
  console.log('PASS comparable before/after HTTP, startup/image recovery, browser cards, health and journal-heavy reads', output);
} finally { await rm(temporary, { recursive: true, force: true }); }
