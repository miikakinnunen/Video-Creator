/** Authorized completion-time diagnostic: both full passes, copied current sources,
 * 120-second parent/worker ceiling, unchanged real discovery and default HTTP.
 * No CPU sampling, production policy edits, mutation or render calls. */
import { cp, mkdir, readFile, readdir, writeFile, symlink } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { platform, release, cpus } from 'node:os';
import { pathToFileURL } from 'node:url';
import type { InspectionDiagnosticEvent } from '../../../../src/diagnostics/read-inspection.js';
import { renderInspectionBudgetMs } from '../../../../src/render/render-inspection.js';
import { toolDiscoveryBudgetMs } from '../../../../src/render/node-tool-discovery.js';

if (process.env.NODE_ENV !== 'test') throw new Error('Set NODE_ENV=test before startup imports.');
if (renderInspectionBudgetMs !== 15_000 || toolDiscoveryBudgetMs !== 5_000) throw new Error('Normal inspection/discovery policy changed.');
const output = resolve(process.argv[2]), snapshot = resolve(process.argv[3]);
await mkdir(output, { recursive: false });
const projectPath = join(output, 'workspace/story-of-jesus');
await cp(snapshot, projectPath, { recursive: true, force: false, errorOnExist: true });
const baseline = JSON.parse(await readFile(new URL('./preservation-baseline.json', import.meta.url), 'utf8'));
async function verify(root: string) {
  const files = new Map<string, { bytes: number; sha256: string }>();
  async function visit(prefix = '') {
    for (const entry of await readdir(join(root, prefix), { withFileTypes: true })) {
      const path = join(prefix, entry.name);
      if (entry.isDirectory()) await visit(path);
      else if (entry.isFile()) {
        const bytes = await readFile(join(root, path));
        files.set(path, { bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
      } else throw new Error('Unexpected non-file workload member: ' + path);
    }
  }
  await visit();
  if (files.size !== baseline.files.length) throw new Error('Workload inventory changed.');
  for (const expected of baseline.files) {
    const actual = files.get(expected.path);
    if (!actual || actual.bytes !== expected.bytes || actual.sha256 !== expected.sha256) throw new Error('Workload differs: ' + expected.path);
  }
  return { root, files: files.size, bytes: baseline.files.reduce((n: number, f: any) => n + f.bytes, 0), changedOrMissing: [], extra: [] };
}
const live = '/mnt/e/Video_Projects/story-of-jesus';
const before = { copy: await verify(projectPath), snapshot: await verify(snapshot), live: await verify(live) };
const repositoryRoot = process.cwd(), runtimeRoot = join(output, 'runtime');
const sourceManifest = JSON.parse(await readFile(new URL('./profiles/task-64/source-manifest.json', import.meta.url), 'utf8'));
async function verifySources(root: string, patched = false) {
  for (const [path, hash] of Object.entries(sourceManifest)) {
    let bytes = await readFile(join(root, path));
    if (patched && path === 'src/render/render-inspection.ts') bytes = Buffer.from(bytes.toString().replace('renderInspectionBudgetMs = 120_000;', 'renderInspectionBudgetMs = 15_000;'));
    if (createHash('sha256').update(bytes).digest('hex') !== hash) throw new Error('Source mismatch: ' + path);
  }
  return { files: Object.keys(sourceManifest).length, matches: true };
}
await verifySources(repositoryRoot);
await mkdir(runtimeRoot);
await cp(join(repositoryRoot, 'src'), join(runtimeRoot, 'src'), { recursive: true });
await cp(join(repositoryRoot, 'package.json'), join(runtimeRoot, 'package.json'));
await symlink(join(repositoryRoot, 'node_modules'), join(runtimeRoot, 'node_modules'));
const policyPath = join(runtimeRoot, 'src/render/render-inspection.ts');
const original = await readFile(policyPath, 'utf8');
if (original.split('renderInspectionBudgetMs = 15_000;').length !== 2) throw new Error('Unexpected diagnostic policy source');
const patched = original.replace('renderInspectionBudgetMs = 15_000;', 'renderInspectionBudgetMs = 120_000;');
await writeFile(policyPath, patched);
await verifySources(runtimeRoot, true);
const { createLocalShellServerDependencies } = await import(pathToFileURL(join(runtimeRoot, 'src/backend/start.ts')).href);
const { createLocalShellServer } = await import(pathToFileURL(join(runtimeRoot, 'src/backend/server.ts')).href);
const copiedPolicy = await import(pathToFileURL(policyPath).href);
if (copiedPolicy.renderInspectionBudgetMs !== 120_000) throw new Error('Diagnostic clock not loaded');
const projectId = '5d7f64e1-bea1-4a01-8c25-4e99a5111e9a';
const records = new Map<string, any>();
let activeLabel = '';
const diagnostics = { onEvent(event: InspectionDiagnosticEvent) {
  let record = records.get(event.requestId);
  if (!record) records.set(event.requestId, record = { requestId: event.requestId, label: activeLabel, operations: {} });
  record.invocations = event.invocations; record.outstanding = event.outstanding; record.cancelled = event.cancelled;
  if (event.packageIdentity) record.packageIdentity = event.packageIdentity;
  if (event.event === 'settled') {
    if (['package-readiness', 'package-member-validation', 'timeline-validation', 'activation-barriers', 'inspection-cleanup'].includes(event.operation)) {
      (record.completedSpans ??= []).push({ operation: event.operation, elapsedMs: event.elapsedMs, outcome: event.outcome });
      console.log(JSON.stringify({ event: 'completed-span', operation: event.operation, elapsedMs: event.elapsedMs, outcome: event.outcome }));
    }
    const item = record.operations[event.operation] ??= { calls: 0, elapsedMs: 0, maxMs: 0, rejected: 0 };
    item.calls++; item.elapsedMs += event.elapsedMs; item.maxMs = Math.max(item.maxMs, event.elapsedMs);
    if (event.outcome === 'rejected') item.rejected++;
  }
} };
const report: any = { measuredAt: new Date().toISOString(), revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  trackedDiffSha256: createHash('sha256').update(execFileSync('git', ['diff', '--binary', '--', 'src'])).digest('hex'),
  node: process.version, platform: platform(), kernel: release(), cpu: cpus()[0]?.model, snapshot, projectPath,
  policy: { inspectionBudgetMs: renderInspectionBudgetMs, discoveryBudgetMs: toolDiscoveryBudgetMs, overrides: true, diagnosticOnly: true, effectiveInspectionBudgetMs: 120_000, clientObservationBudgetMs: 135_000, cpuSampling: false },
  hyperframes: JSON.parse(await readFile('node_modules/hyperframes/package.json', 'utf8')).version,
  before, sourceManifest, sourcePatches: [{ path: 'src/render/render-inspection.ts', originalSha256: createHash('sha256').update(original).digest('hex'), diagnosticSha256: createHash('sha256').update(patched).digest('hex'), purpose: '120s parent and inner worker deadline; all other source bytes match' }], runtimeRoot, results: [], cleanup: {}, sessions: [], actualBackend: { port: 5174, accessible: false, runningRevision: null } };
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
const save = () => writeFile(join(output, 'measurement.json'), JSON.stringify({ ...report, records: [...records.values()] }, null, 2) + '\n');
async function session(instrumented: boolean, run: (address: string) => Promise<void>) {
  const dependencies = createLocalShellServerDependencies({ workspaceRoot: join(output, 'workspace'), repositoryRoot,
    ...(instrumented ? { renderRuntimeOverrides: { inspectionDiagnostics: diagnostics } } : {}) });
  const server = createLocalShellServer(dependencies);
  const state: any = { instrumented, health: [] }; report.sessions.push(state);
  let done = false, health: Promise<void> | undefined;
  try {
    state.address = await server.listen({ host: '127.0.0.1', port: 0 });
    console.log(JSON.stringify({ event: 'listening', instrumented, address: state.address }));
    health = (async () => { while (!done) {
      const at = performance.now();
      try { const r = await fetch(state.address + '/api/health', { signal: AbortSignal.timeout(2_000) }); await r.text(); state.health.push({ status: r.status, elapsedMs: performance.now() - at }); } catch { /* shutdown/observation only */ }
      await sleep(250);
    } })();
    await run(state.address);
  } finally {
    done = true; await health;
    const at = performance.now(); await server.close();
    state.serverCloseMs = performance.now() - at; state.serverClosed = true;
    try { await fetch(state.address + '/api/health', { signal: AbortSignal.timeout(1_000) }); state.listenerClosed = false; }
    catch { state.listenerClosed = true; }
    state.maxHealthMs = Math.max(0, ...state.health.map((h: any) => h.elapsedMs));
    await save();
    console.log(JSON.stringify({ event: 'closed', instrumented, serverCloseMs: state.serverCloseMs, listenerClosed: state.listenerClosed }));
  }
}
async function read(address: string, label: string, abandonMs?: number) {
  activeLabel = label;
  const at = performance.now(), cpu = process.cpuUsage(), controller = new AbortController();
  // Client observation ceiling is separate from and longer than normal runtime policy.
  const timer = setTimeout(() => controller.abort(), abandonMs ?? 135_000);
  try {
    const response = await fetch(address + `/api/projects/${projectId}/render/preflight`, { signal: controller.signal });
    const value = await response.json();
    const result = { label, elapsedMs: performance.now() - at, httpStatus: response.status, value, parentCpu: process.cpuUsage(cpu) };
    report.results.push(result);
    console.log(JSON.stringify({ event: 'response', label, elapsedMs: result.elapsedMs, httpStatus: response.status, status: value.status,
      package: value.renderPackage && { packageId: value.renderPackage.packageId, packageVersion: value.renderPackage.packageVersion,
        packageHash: value.renderPackage.packageHash, approvalId: value.renderPackage.approvalId },
      issues: value.blockingIssues?.map((i: any) => ({ code: i.code, check: i.check, budgetMs: i.budgetMs })) }));
  } catch (error) {
    report.results.push({ label, elapsedMs: performance.now() - at, abandoned: controller.signal.aborted, requestedAbandonMs: abandonMs,
      error: (error as Error).name, parentCpu: process.cpuUsage(cpu) });
    if (!controller.signal.aborted || abandonMs === undefined) throw error;
    console.log(JSON.stringify({ event: 'abandoned', label, elapsedMs: performance.now() - at }));
  } finally { clearTimeout(timer); await save(); }
}
async function settle(label: string, owner = label) {
  const at = performance.now();
  for (;;) {
    const own = [...records.values()].filter(r => r.label === owner);
    if (own.some(r => r.operations['inspection-cleanup']?.calls) && [...records.values()].every(r => !r.outstanding?.length)) break;
    if (performance.now() - at > 60_000) throw new Error('Actual cleanup exceeded observation ceiling; leave admission unresolved.');
    await sleep(25);
  }
  await sleep(50); // allow the admission-release continuation, without probing it
  report.cleanup[label] = { waitAfterResponseMs: performance.now() - at,
    outstanding: [...records.values()].flatMap(r => r.outstanding ?? []),
    cleanupSpans: [...records.values()].filter(r => r.label === owner).map(r => r.operations['inspection-cleanup']) };
  await save(); console.log(JSON.stringify({ event: 'settled', label, ...report.cleanup[label] }));
}
try {
  await session(true, async address => {
    await read(address, 'completion-diagnostic'); await settle('completion-diagnostic');
  });
} catch (error) { report.failure = (error as Error).message; process.exitCode = 1; }
finally {
  try { report.after = { copy: await verify(projectPath), snapshot: await verify(snapshot), live: await verify(live) };
    report.sourcesAfter = { repository: await verifySources(repositoryRoot), diagnostic: await verifySources(runtimeRoot, true) }; } catch (error) { report.preservationFailure = (error as Error).message; process.exitCode = 1; }
  await save(); console.log(JSON.stringify({ event: 'finished', failure: report.failure, preservationFailure: report.preservationFailure,
    responses: report.results.map((r: any) => ({ label: r.label, elapsedMs: r.elapsedMs, status: r.value?.status, abandoned: r.abandoned })) }));
}
