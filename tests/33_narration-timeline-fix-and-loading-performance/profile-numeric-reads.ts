/** Baseline/after worker invoked by run-profile.mjs in a disposable source copy;
 * output directory and label are explicit so profiles are durable artifacts. */
import assert from "node:assert/strict";
import { Session } from "node:inspector/promises";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import { largeHistoryFixture } from "./large-history-fixture.js";
import { evidenceRuntimeFixture } from "./evidence-runtime-fixture.js";

const output = resolve(process.argv[2] ?? "/tmp/numeric-read-profile");
const label = process.argv[3] ?? "baseline";
assert.match(label, /^[a-z0-9-]+$/);
await mkdir(output, { recursive: true });
const session = new Session(); session.connect();
await session.post("Profiler.enable");
await session.post("Debugger.enable");
const sources = new Map<string, string>();
const samples: unknown[] = [];
const counters = globalThis as typeof globalThis & { __numericProfileCounts: Record<string, number> };
counters.__numericProfileCounts = {};

async function measure(name: string, operation: () => Promise<unknown>) {
  await session.post("Profiler.startPreciseCoverage", { callCount: true, detailed: true });
  await session.post("Profiler.start");
  counters.__numericProfileCounts = {};
  const start = performance.now();
  const result = await operation();
  const milliseconds = performance.now() - start;
  const { profile } = await session.post("Profiler.stop");
  const coverage = await session.post("Profiler.takePreciseCoverage");
  await session.post("Profiler.stopPreciseCoverage");
  const functions: { file: string; name: string; count: number; source: string;
    ranges: { startOffset: number; endOffset: number; count: number }[] }[] = [];
  const expressionExecutions: Record<string, number | null> = {};
  for (const script of coverage.result) {
    if (!/\/src\/(timeline\/(numeric-acoustic-references|timeline-acoustic-reference-groups)|narration\/(numeric-speech-service|numeric-speech-runtime|production-speech-timing-service|script-word-reconciliation.*|narration-activation)|visual-materialization\/scene-image-authority)\.ts$/.test(script.url)) continue;
    let source = sources.get(script.scriptId);
    if (!source) { source = (await session.post("Debugger.getScriptSource", { scriptId: script.scriptId })).scriptSource; sources.set(script.scriptId, source); }
    if (script.url.endsWith("/timeline/numeric-acoustic-references.ts")) {
      for (const expression of ["new Set(rawIds)", "rawIds.indexOf(id)", "input.sourceWords.filter(w=>w.phraseId===phraseId)"]) {
        const offset = source.indexOf(expression);
        const ranges = script.functions.flatMap(f => f.ranges).filter(r => offset >= r.startOffset && offset < r.endOffset)
          .sort((a, b) => (a.endOffset - a.startOffset) - (b.endOffset - b.startOffset));
        expressionExecutions[expression] = offset < 0 ? null : ranges[0]?.count ?? null;
      }
    }
    for (const fn of script.functions) {
      if (!fn.ranges[0].count) continue;
      functions.push({ file: script.url.split("/src/")[1], name: fn.functionName,
        count: fn.ranges[0].count,
        source: source.slice(fn.ranges[0].startOffset, Math.min(fn.ranges[0].endOffset, fn.ranges[0].startOffset + 240)),
        ranges: fn.ranges });
    }
  }
  const count = (name: string) => functions.filter(f => f.name === name).reduce((n, f) => n + f.count, 0);
  const callbacks = (fragment: string) => functions.filter(f => f.file === "timeline/numeric-acoustic-references.ts" && f.source.includes(fragment)).map(f => ({ source: f.source, count: f.count }));
  const sample = { name, milliseconds, resultStatus: (result as { status?: string })?.status,
    executionCounters: { ...counters.__numericProfileCounts },
    v8CoverageDiagnostics: { canonicalIdentity: count("canonicalIdentity"), recursiveCanonical: count("canonical"),
      resolver: count("resolveAcousticReferenceGroups"), preparation: count("prepareTimelineAcousticReferenceInputs"),
      binding: count("numericAcousticGroupBinding"), historyValidation: count("validDocument"),
      rawReconciliation: count("reconcileScriptSpeechTiming"), persistedEnvelopeValidation: count("resolveReconciledSpeechTiming"),
      wordIndexScans: callbacks("rawIds.indexOf"), phraseWordScans: callbacks("w.phraseId===phraseId"),
      phraseMembershipScans: callbacks("w.phraseId===id") },
    // Detailed V8 ranges retain group-loop execution counts, including the
    // invariant new Set(rawIds). Source excerpts make derivation inspectable.
    expressionExecutions, functions, cpuSamples: profile.samples?.length ?? 0 };
  samples.push(sample);
  await writeFile(join(output, `${label}-${name}.cpuprofile`), JSON.stringify(profile));
  console.log(JSON.stringify({ name, milliseconds, executionCounters: sample.executionCounters, cpuSamples: sample.cpuSamples }));
  return result;
}

try {
  console.log("Preparing 553-group / four-event service fixture (not timed)");
  const large = await largeHistoryFixture();
  try {
    const before = await large.bytes();
    let oracleUi: unknown, oracleCurrent: unknown;
    if (process.argv.includes("--compare-original")) {
      const oraclePath = new URL("../../src/narration/numeric-speech-service.oracle.ts", import.meta.url).href;
      const { createNumericSpeechService } = await import(oraclePath);
      const oracle = createNumericSpeechService({ sourceReader: { readCurrent: async () => structuredClone(large.source) },
        previewAvailability: { verify: async () => true }, now: () => "unused", createId: () => "unused" });
      oracleUi = await measure("oracle-ui", () => oracle.readNumericSpeech(large.input));
      oracleCurrent = await measure("oracle-current", () => oracle.readCurrent(large.input));
    }
    const ui = await measure("micro-ui", () => large.service.readNumericSpeech(large.input));
    const current = await measure("micro-current", () => large.service.readCurrent(large.input));
    assert.equal((ui as { status: string }).status, "ready");
    assert.equal((current as { status: string }).status, "ready");
    if (process.argv.includes("--assert-compact")) {
      assert.equal(counters.__numericProfileCounts.readState ?? 0, 0, "Compact authority must not construct UI state");
      assert.equal(counters.__numericProfileCounts.revokeBinding ?? 0, 0, "Compact authority must not construct UI revocation bindings");
      assert.equal(counters.__numericProfileCounts.validDocument, 1, "Equal actual document content validates once per read");
    }
    if (process.argv.includes("--compare-original")) {
      assert.deepEqual(ui, oracleUi, "UI bindings/history/plans must exactly match original on identical persisted input");
      assert.deepEqual(current, oracleCurrent, "Compact current authority must exactly match original");
      const counted = samples as { name?: string; executionCounters?: Record<string, number> }[];
      const counts = (name: string) => counted.find(s => s.name === name)!.executionCounters!;
      for (const [oldName, newName] of [["oracle-ui", "micro-ui"], ["oracle-current", "micro-current"]]) {
        const old = counts(oldName), next = counts(newName);
        assert.ok(next.canonical < old.canonical / 10, "Canonical traversal reduction");
        assert.equal(next.prepareAcousticReferenceResolver, 1, "One shared recorded evidence preparation");
        assert.equal(next.duplicateWordSet, 1, "Duplicate support validated once");
        assert.equal(next.wordIndexScan ?? 0, 0, "No repeated word-ID scans");
        assert.equal(next.phraseWordScan ?? 0, 0, "No repeated phrase-word scans");
        assert.ok(next.bindingPayloadBytes > 0 && next.bindingPayloadBytes < old.bindingPayloadBytes, "Full binding payload hashing remains but is shared");
      }
      console.log("Exact old/new UI and compact identity equality and deterministic work reductions passed");
    }
    assert.deepEqual(await large.bytes(), before);
    await writeFile(join(output, `${label}-micro-identities.json`), JSON.stringify({ ui, current }));
    samples.push({ workload: "micro", groups: 553, historyEvents: 4,
      documentBytes: before.length, journals: (await readdir(join(large.root, "artifacts/narration/transactions"))).length,
      boundaries: "Injected source and preview; real service persistence/history/activation, no WAV or app readiness I/O" });
  } finally { await large.cleanup(); }
  console.log("Preparing default application fixture (not timed)");
  const app = await evidenceRuntimeFixture();
  try {
    const before = await app.sourceBytes(), calls = app.calls();
    await measure("app-numeric", () => app.client.readNumericSpeech(app.projectId));
    await measure("app-current", () => app.numeric.readCurrent(app.input));
    await measure("app-timeline", () => app.dependencies.timeline.readiness(app.input));
    await measure("app-list", () => app.client.listProjects());
    if (process.argv.includes("--compare-original")) await measure("app-overlapping", () => Promise.all([
      app.client.readNumericSpeech(app.projectId), app.numeric.readCurrent(app.input), app.dependencies.timeline.readiness(app.input)
    ]));
    assert.deepEqual(await app.sourceBytes(), before); assert.deepEqual(app.calls(), calls);
    const document = JSON.parse(await readFile(app.path("numeric-speech.json"), "utf8"));
    samples.push({ workload: "application", segments: app.raw.segments.length,
      measuredWordsPerSegment: app.raw.segments[0].phrases.flatMap((p: { words: unknown[] }) => p.words).length,
      historyEvents: document.history.length,
      journals: (await readdir(app.path("transactions"))).length,
      boundaries: "Default backend/client via Fastify inject, real WAV/source/readiness/activation; synthetic external audio/alignment; no network/browser/cold startup" });
  } finally { await app.cleanup(); }
  await writeFile(join(output, `${label}-summary.json`), JSON.stringify({ label,
    node: process.version, instrumentation: "AST execution counters in disposable source copy are authoritative; V8 coverage is diagnostic only (observed undercount). Sampling CPU profiler and coverage enabled during each measured operation; single sample, no SLA",
    samples }, null, 2));
} finally { session.disconnect(); }
