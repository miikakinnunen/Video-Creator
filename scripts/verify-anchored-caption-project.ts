/** Copy-only acceptance probe. Uses existing production operations; never calls TTS
 * or changes the source project. Retains the disposable copy for blocker inspection.
 */
import { createHash } from "node:crypto";
import { cp, mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { reconcileScriptSpeechTiming } from "../src/narration/script-word-reconciliation.js";
import { formatCaptionCues } from "../src/narration/caption-formatter.js";
import { defaultCaptionFormatterOptions } from "../src/narration/caption-policy.js";
import { tmpdir } from "node:os";

import { createLocalShellServer } from "../src/backend/index.js";
import { createShellApiClient } from "../src/frontend/api-client.js";

// Import dependency factories without starting the standalone listening server.
process.env.NODE_ENV = "test";
const { createLocalShellServerDependencies } = await import("../src/backend/start.js");

const source = resolve(process.argv[2] ?? "");
if (!process.argv[2]) throw new Error("Usage: tsx scripts/verify-anchored-caption-project.ts SOURCE_PROJECT [REPORT_JSON] [--reuse-current]");
const alignmentMode = process.argv[4] === "--reuse-current" ? "reuse-current" as const : "generate" as const;
const reportPath = resolve(process.argv[3] ?? "/tmp/anchored-caption-project-report.json");
async function hashes(root: string, prefix = ""): Promise<Record<string, string>> {
  const entries: Record<string, string> = {};
  for (const entry of await readdir(join(root, prefix), { withFileTypes: true })) {
    const path = join(prefix, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Acceptance source must contain regular files, not symlinks: ${path}`);
    if (entry.isDirectory()) Object.assign(entries, await hashes(root, path));
    else entries[path] = createHash("sha256").update(await readFile(join(root, path))).digest("hex");
  }
  return Object.fromEntries(Object.entries(entries).sort(([a], [b]) => a.localeCompare(b)));
}
const before = await hashes(source);
const root = await mkdtemp(join(tmpdir(), "anchored-real-project-"));
const projectPath = join(root, basename(source));
await cp(source, projectPath, { recursive: true, errorOnExist: true });
const manifest = JSON.parse(await readFile(join(projectPath, "project.json"), "utf8"));
const projectId = manifest.projectId;
const stateBefore = JSON.parse(await readFile(join(projectPath, "artifacts/narration/active.json"), "utf8"));
let ttsCalls = 0;
const dependencies = createLocalShellServerDependencies({ workspaceRoot: root,
  createId: () => `caption-acceptance-${crypto.randomUUID()}`,
  narrationProviderFactory: { create: async () => { ttsCalls++; throw new Error("Acceptance prohibits TTS"); } } });
const server = createLocalShellServer(dependencies);
const client = createShellApiClient({ fetch: async (url, init) => {
  const response = await server.inject({ method: (init?.method ?? "GET") as "GET" | "POST", url,
    ...(init?.body ? { payload: String(init.body), headers: { "content-type": "application/json" } } : {}) });
  return new Response(response.body, { status: response.statusCode, headers: { "content-type": "application/json" } });
} });
const results: Record<string, unknown> = {};
async function attempt(name: string, operation: () => Promise<unknown>) {
  try { results[name] = await operation(); }
  catch (error) { results[name] = error instanceof Error && "payload" in error ? error.payload : { error: String(error) }; }
  console.log(`Completed ${name}`);
}
try {
  await attempt("sourceTiming", () => client.generateSubtitleTiming(projectId, { alignmentMode }));
  await attempt("sourceExports", () => client.exportSubtitles(projectId));
  await attempt("pacing", () => client.generateProductionTimeline(projectId));
  await attempt("packagePreparation", async () => {
    const workflow = await client.readProductionWorkflow(projectId);
    return workflow.packageRequest.state === "available"
      ? client.createProductionPackageRequest(projectId, { request: workflow.packageRequest.value }) : workflow.packageRequest;
  });
  await attempt("renderPreflight", () => dependencies.renderer?.readPreflight?.({ projectId }) ?? Promise.resolve({ status: "unavailable", message: "Default renderer preflight is not configured." }));
  await attempt("reloadedStage", () => createLocalShellServerDependencies({ workspaceRoot: root }).narration.readStage({ projectId }));
  const copyAfter = await hashes(projectPath);
  const sourceAfter = await hashes(source);
  const originalUnchanged = JSON.stringify(before) === JSON.stringify(sourceAfter);
  const preservedInputs = Object.entries(before).filter(([path]) => path.endsWith(".wav") || path.startsWith("artifacts/") && !path.startsWith("artifacts/narration/"))
    .every(([path, hash]) => copyAfter[path] === hash);
  const raw = await readFile(join(projectPath, "artifacts/narration/speech-alignment-raw.json"), "utf8").then(JSON.parse).catch(() => undefined);
  const timing = await readFile(join(projectPath, "artifacts/narration/speech-timing.json"), "utf8").then(JSON.parse).catch(() => undefined);
  const sectionAnalysis = raw?.segments.map((segment: any) => {
    const approved = stateBefore.segments.find((s: any) => s.segmentId === segment.segmentId);
    const resolved = reconcileScriptSpeechTiming({ timing: { ...raw, segments: [segment] },
      approvedSegments: [{ segmentId: segment.segmentId, text: approved.text }] });
    if (resolved.status === "blocked") return { segmentId: segment.segmentId, status: "blocked", issues: resolved.issues };
    const formatted = formatCaptionCues(resolved.effectiveSegments ?? resolved.segments, defaultCaptionFormatterOptions);
    return { segmentId: segment.segmentId, status: "resolved", reconciliation: resolved.timing.reconciliation,
      formatting: formatted.status === "formatted" ? { status: "formatted", cueCount: formatted.cues.length } : formatted };
  });
  const report = { schemaVersion: 1, alignmentMode, sectionAnalysis, project: basename(source), projectId, sourceWavs: stateBefore.segments.map((s: any) => ({ segmentId: s.segmentId,
    path: s.audioArtifactRef, durationSeconds: s.durationSeconds, sha256: before[s.audioArtifactRef] })),
    originalUnchanged, preservedInputs, ttsCalls, rawSegments: raw?.segments.length ?? 0,
    replacements: timing?.reconciliation?.replacements ?? [], results,
    limitations: "Real local model recognition and strict pacing evidence; no human listening review. Blocked pacing cannot establish package/render readiness." };
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify({ reportPath, disposableProject: projectPath, originalUnchanged, preservedInputs, ttsCalls, rawSegments: report.rawSegments }));
  if (!originalUnchanged || !preservedInputs || ttsCalls) throw new Error("Acceptance modified protected inputs or called TTS");
} finally { await server.close(); }

