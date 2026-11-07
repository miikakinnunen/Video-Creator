/** Task 5.1: real read-only HTTP measurement on a verified disposable copy.
 * Default tools, worker and budgets are retained. No mutation or render route
 * is called. Telemetry settlement includes worker exit and parent tool cleanup.
 */
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { platform, release, cpus } from 'node:os';
import type { InspectionDiagnosticEvent } from '../../../../src/diagnostics/read-inspection.js';

if (process.env.NODE_ENV !== 'test') throw new Error('Set NODE_ENV=test before startup imports.');
const output = resolve(process.argv[2]);
const snapshot = resolve(process.argv[3]);
const workspace = join(output, 'workspace');
await mkdir(output, { recursive: false });
await cp(snapshot, join(workspace, 'story-of-jesus'), { recursive: true, force: false, errorOnExist: true });
const { createLocalShellServerDependencies } = await import('../../../../src/backend/start.js');
const { createLocalShellServer } = await import('../../../../src/backend/server.js');
const projectId = '5d7f64e1-bea1-4a01-8c25-4e99a5111e9a';
const records = new Map<string, any>();
const timeline: any[] = [];
let activeLabel = '';
const diagnostics = { onEvent(event: InspectionDiagnosticEvent) {
  let record = records.get(event.requestId);
  if (!record) records.set(event.requestId, record = { requestId: event.requestId, label: activeLabel, operations: {}, startedAt: performance.now() });
  record.invocations = event.invocations;
  record.outstanding = event.outstanding;
  record.cancelled = event.cancelled;
  record.lastEventAt = performance.now();
  if (event.packageIdentity) record.packageIdentity = event.packageIdentity;
  if (event.event === 'settled') {
    const item = record.operations[event.operation] ??= { calls: 0, elapsedMs: 0, maxMs: 0, rejected: 0 };
    item.calls++; item.elapsedMs += event.elapsedMs; item.maxMs = Math.max(item.maxMs, event.elapsedMs);
    if (event.outcome === 'rejected') item.rejected++;
  }
  if (['preflight', 'inspection-cleanup'].includes(event.operation)) timeline.push({ at: performance.now(), ...event });
} };
const dependencies = createLocalShellServerDependencies({ workspaceRoot: workspace, renderRuntimeOverrides: { inspectionDiagnostics: diagnostics } });
const server = createLocalShellServer(dependencies);
const report: any = {
  measuredAt: new Date().toISOString(), revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  node: process.version, platform: platform(), kernel: release(), cpu: cpus()[0]?.model,
  nodeEnv: process.env.NODE_ENV, workspace, snapshot,
  policy: { inspectionBudgetMs: 15_000, discoveryBudgetMs: 5_000, overrides: false },
  hyperframes: JSON.parse(await readFile('node_modules/hyperframes/package.json', 'utf8')).version,
  results: [], health: [], cleanup: {},
};
let done = false;
let healthLoop: Promise<void> | undefined;
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
async function save() {
  await writeFile(join(output, 'measurement.json'), JSON.stringify({ ...report, records: [...records.values()], timeline }, null, 2) + '\n');
}
async function settle(label: string) {
  const started = performance.now();
  while ([...records.values()].some(r => r.outstanding?.length)) {
    if (performance.now() - started > 60_000) throw new Error('Actual cleanup exceeded observation ceiling; admission must remain unresolved.');
    await sleep(50);
  }
  // Let the admission-release continuation run after diagnostic cleanup.
  await sleep(50);
  const value = { label, observedAt: performance.now(), waitAfterResponseMs: performance.now() - started,
    outstanding: [...records.values()].flatMap(r => r.outstanding ?? []),
    cleanupSpans: [...records.values()].filter(r => r.operations['inspection-cleanup']).length };
  report.cleanup[label] = value;
  console.log(JSON.stringify({ event: 'settled', ...value }));
  await save();
}
try {
  const address = await server.listen({ host: '127.0.0.1', port: 0 });
  report.address = address;
  console.log(JSON.stringify({ event: 'listening', address }));
  healthLoop = (async () => { while (!done) {
    const at = performance.now();
    try { const res = await fetch(address + '/api/health'); await res.text(); report.health.push({ elapsedMs: performance.now() - at, status: res.status }); } catch { /* shutdown */ }
    await sleep(250);
  } })();
  async function read(label: string, abandonMs?: number) {
    activeLabel = label;
    const started = performance.now(), cpu = process.cpuUsage();
    const controller = new AbortController();
    const timer = abandonMs === undefined ? undefined : setTimeout(() => controller.abort(), abandonMs);
    try {
      const response = await fetch(address + `/api/projects/${projectId}/render/preflight`, { signal: controller.signal });
      const value = await response.json();
      const result = { label, elapsedMs: performance.now() - started, httpStatus: response.status, value, cpu: process.cpuUsage(cpu) };
      report.results.push(result);
      console.log(JSON.stringify({ event: 'response', label, elapsedMs: result.elapsedMs, httpStatus: response.status, status: value.status,
        issues: value.blockingIssues?.map((issue: any) => ({ code: issue.code, check: issue.check, budgetMs: issue.budgetMs })), tools: value.tools }));
    } catch (error) {
      report.results.push({ label, elapsedMs: performance.now() - started, abandoned: controller.signal.aborted, error: (error as Error).name, cpu: process.cpuUsage(cpu) });
      if (!controller.signal.aborted) throw error;
    } finally { clearTimeout(timer); }
    await save();
  }
  await read('baseline');
  await settle('baseline');
  const first = read('overlap-owner');
  await sleep(250);
  await read('overlap-contender');
  await first;
  await settle('overlap');
  await read('disconnect', 2_000);
  await settle('disconnect');
  // A fresh graph after both deadline and disconnect proves admission releases;
  // it is deliberately bounded by the unchanged default policy again.
  await read('fresh-after-cleanup');
  await settle('fresh-after-cleanup');
} catch (error) {
  report.failure = (error as Error).message;
  process.exitCode = 1;
} finally {
  done = true;
  await healthLoop;
  const at = performance.now();
  await server.close();
  report.cleanup.serverCloseMs = performance.now() - at;
  report.cleanup.serverClosed = true;
  if (report.address) {
    try { await fetch(report.address + '/api/health'); report.cleanup.listenerClosed = false; }
    catch { report.cleanup.listenerClosed = true; }
  }
  report.maxHealthMs = Math.max(...report.health.map((h: any) => h.elapsedMs));
  await save();
  console.log(JSON.stringify({ event: 'finished', failure: report.failure, maxHealthMs: report.maxHealthMs, cleanup: report.cleanup }));
}
