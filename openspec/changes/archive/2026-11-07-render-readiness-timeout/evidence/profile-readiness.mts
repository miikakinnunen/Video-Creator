/** Read-only route profiling against a disposable copy of the preserved snapshot.
 * Starts no renderer command and invokes no mutation endpoint. CPU profiles and
 * aggregate spans separate event-loop compute from elapsed dependency waiting. */
import { cp, mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { Session } from 'node:inspector/promises';
import { createLocalShellServerDependencies } from '../../../../src/backend/start.js';
import { createLocalShellServer } from '../../../../src/backend/server.js';
import type { InspectionDiagnosticEvent } from '../../../../src/diagnostics/read-inspection.js';

const output = resolve(process.argv[2] ?? '/tmp/readiness-profile');
const snapshot = resolve(process.argv[3] ?? '/tmp/render-readiness-captured/workspace/story-of-jesus');
const projectId = '5d7f64e1-bea1-4a01-8c25-4e99a5111e9a';
const workspace = join(output, 'workspace');
await mkdir(output, { recursive: true });
await cp(snapshot, join(workspace, 'story-of-jesus'), { recursive: true, force: false, errorOnExist: true });
const records = new Map<string, any>();
const finished = new Set<string>();
const diagnostics = { onEvent(event: InspectionDiagnosticEvent) {
  let record = records.get(event.requestId);
  if (!record) records.set(event.requestId, record = { projectId: event.projectId, operations: {}, startedAt: performance.now() });
  record.invocations = event.invocations;
  record.outstanding = event.outstanding;
  if (event.packageIdentity) record.packageIdentity = event.packageIdentity;
  if (event.event === 'settled') {
    const item = record.operations[event.operation] ??= { calls: 0, elapsedMs: 0, maxMs: 0, rejected: 0 };
    item.calls++; item.elapsedMs += event.elapsedMs; item.maxMs = Math.max(item.maxMs, event.elapsedMs);
    if (event.outcome === 'rejected') item.rejected++;
    if (event.operation === 'preflight') { record.elapsedMs = event.elapsedMs; finished.add(event.requestId); }
  }
}};
const dependencies = createLocalShellServerDependencies({ workspaceRoot: workspace, renderRuntimeOverrides: { inspectionDiagnostics: diagnostics } });
const server = createLocalShellServer(dependencies);
const session = new Session(); session.connect();
const results: any[] = [];
const health: number[] = [];
let done = false;
const started = performance.now();
const address = await server.listen({ host: '127.0.0.1', port: 0 });
console.log(JSON.stringify({ event: 'ready', address, listenToReadyMs: performance.now() - started, node: process.version }));
const healthLoop = (async () => {
  while (!done) {
    const at = performance.now();
    try { await (await fetch(address + '/api/health')).text(); health.push(performance.now() - at); } catch { /* shutdown */ }
    await new Promise(r => setTimeout(r, 250));
  }
})();
async function read(label: string, abandonMs = 90_000) {
  const at = performance.now(), controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), abandonMs);
  const cpu = process.cpuUsage();
  try {
    const response = await fetch(address + `/api/projects/${projectId}/render/preflight`, { signal: controller.signal });
    const value = await response.json();
    const result = { label, elapsedMs: performance.now() - at, httpStatus: response.status, status: value.status, blockingIssues: value.blockingIssues, tools: value.tools, cpu: process.cpuUsage(cpu) };
    results.push(result); console.log(JSON.stringify({ event: 'response', ...result }));
  } catch (error) {
    const result = { label, elapsedMs: performance.now() - at, abandoned: controller.signal.aborted, error: (error as Error).name, cpu: process.cpuUsage(cpu) };
    results.push(result); console.log(JSON.stringify({ event: 'response', ...result }));
  } finally { clearTimeout(timer); }
}
try {
  await session.post('Profiler.enable'); await session.post('Profiler.start');
  await read('baseline');
  // A caller deadline is not settlement. Keep observing the graph, without a
  // second request, until all root and nested spans have actually settled.
  const waitAt = performance.now();
  while ([...records.values()].some(r => r.outstanding.length) && performance.now() - waitAt < 300_000) {
    await new Promise(r => setTimeout(r, 1000));
    await writeFile(join(output, 'progress.json'), JSON.stringify([...records.entries()], null, 2));
  }
  const { profile } = await session.post('Profiler.stop');
  await writeFile(join(output, 'baseline.cpuprofile'), JSON.stringify(profile));
  await writeFile(join(output, 'baseline.json'), JSON.stringify({ results, records: [...records.entries()], health, maxHealthMs: Math.max(...health), settled: [...records.values()].every(r => !r.outstanding.length) }, null, 2));
  if ([...records.values()].some(r => r.outstanding.length)) throw new Error('Diagnostic settlement ceiling exceeded; no overlap attempted.');
  console.log(JSON.stringify({ event: 'baseline-settled', records: records.size, maxHealthMs: Math.max(...health) }));
  records.clear();
  await Promise.all([read('overlap-a'), read('overlap-b')]);
  while ([...records.values()].some(r => r.outstanding.length)) await new Promise(r => setTimeout(r, 1000));
  await writeFile(join(output, 'overlap.json'), JSON.stringify({ results: results.slice(1), records: [...records.entries()], health, maxHealthMs: Math.max(...health) }, null, 2));
  console.log(JSON.stringify({ event: 'overlap-settled', requests: records.size }));
} finally {
  done = true; await healthLoop; session.disconnect(); await server.close();
}
