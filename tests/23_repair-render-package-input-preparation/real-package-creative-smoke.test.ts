/** Opt-in real browser proof. Synthetic editorial/silent PCM are disclosed, never operator data. */
import { access, copyFile, mkdir, mkdtemp, readFile, readdir, rm, statfs, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, it, onTestFinished } from "vitest";
import { createProductionRenderToolAdapters } from "../../src/index.js";
import { defaultProject } from "./helpers/default-project.js";
import { prepareRequest, recordAllGraphics, runFile, seal, structuralPackage } from "./helpers/persisted-package.js";

const smoke = process.env.VIDEO_CREATOR_PACKAGE_CREATIVE_SMOKE === "1" ? it : it.skip;
const cli = resolve("node_modules/hyperframes/dist/cli.js");

smoke.each(["first-run", "legacy-recovery"])("proves %s graphics authoring with real HyperFrames checks and frozen browser snapshots", async (mode) => {
  const p = await defaultProject(); onTestFinished(p.cleanup);
  const evidenceRoot = await mkdtemp(join(tmpdir(), `video-creator-package-creative-${mode}-`));
  const toolRun = async (command: string, args: readonly string[]) => {
    try {
      const r = await runFile(command, [...args], { maxBuffer: 10_000_000, timeout: 90_000 });
      return { exitCode: 0, stdout: r.stdout, stderr: r.stderr };
    } catch (error) {
      const r = error as { code?: number; stdout?: string; stderr?: string; message: string };
      return { exitCode: typeof r.code === "number" ? r.code : 1, stdout: r.stdout ?? "", stderr: r.stderr || r.message };
    }
  };
  const tools = createProductionRenderToolAdapters({ repositoryRoot: resolve("."), resolveProjectPath: async () => p.projectPath,
    managedBrowserCommand: { command: process.execPath, args: [cli, "browser", "path"] }, browserCandidates: () => [],
    pathExists: async (path) => { try { await access(path); return true; } catch { return false; } },
    run: (input) => toolRun(input.command === cli ? process.execPath : input.command, input.command === cli ? [cli, ...input.args] : input.args),
    availableDiskBytes: async (path) => { const s = await statfs(path); return s.bavail * s.bsize; }, minimumDiskBytes: 10_000_000
  });
  const checks = await Promise.all(Object.values(tools).map((tool) => tool.check({ projectId: p.projectId })));
  await writeFile(join(evidenceRoot, "tools.json"), JSON.stringify(checks, null, 2));
  for (const check of checks) expect(check, JSON.stringify(check)).toMatchObject({ status: "available" });
  let legacy: { requestPath: string; statusPath: string; requestBytes: Buffer; statusBytes: Buffer } | undefined;
  if (mode === "legacy-recovery") {
    const workflow = await p.client.readProductionWorkflow(p.projectId);
    if (workflow.packageRequest.state !== "available") throw new Error(JSON.stringify(workflow));
    const created = await p.runtime().handoffs!.createTaskRequest({ projectId: p.projectId, request: {
      ...workflow.packageRequest.value, instructions: "Legacy timeline-only request", projectArtifacts: ["production-timeline"],
      expectedInputs: workflow.packageRequest.value.expectedInputs.filter((input) => input.artifactId === "production-timeline")
    } });
    if (created.status !== "created") throw new Error(JSON.stringify(created));
    const loaded = await p.runtime().workspace.loadProject({ projectId: p.projectId });
    if (loaded.status !== "loaded") throw new Error("Missing project");
    const requestPath = loaded.snapshot.manifest.artifacts[`agent-handoff-${created.request.taskId}-request`].path;
    legacy = { requestPath, statusPath: created.request.statusRef, requestBytes: await readFile(join(p.projectPath, requestPath)), statusBytes: await readFile(join(p.projectPath, created.request.statusRef)) };
    const files = await readdir(p.projectPath, { recursive: true });
    const blocked = await toolRun(process.execPath, [resolve("scripts/render-package-visuals.mjs"), "--project", p.projectPath, "--request", requestPath, "--operation", "inspect"]);
    expect(blocked.exitCode).toBe(1);
    expect(JSON.parse(blocked.stderr)).toMatchObject({ data: { issues: [{ code: "visual-producer-authorization-missing", recovery: "refresh-package-request" }] } });
    expect(await readdir(p.projectPath, { recursive: true })).toEqual(files);
    expect(files).not.toContain("artifacts/visual-materialization/active.json");
    expect(files).not.toContain("assets/asset-registry.json");
    await writeFile(join(evidenceRoot, "legacy-blocked.json"), blocked.stderr);
  }
  const task = await prepareRequest(p);
  await p.restart();
  const { initial, current } = await recordAllGraphics(p.projectPath, task.requestPath);
  expect(initial.pendingGraphics).toHaveLength(6);
  expect(current).toMatchObject({ visualReadiness: "ready", pendingGraphics: [] });
  const built = await structuralPackage(p, current);
  const candidate = join(p.projectPath, "render-package");
  const htmlPath = join(candidate, "index.html");
  const headlines = ["A vote. A shorter wait?", "Service + maintenance", "Next fiscal year", "Less waiting on core routes", "Balance the priorities", "Implementation decides"];
  let i = 0;
  const html = (await readFile(htmlPath, "utf8")).replace(/<h1>.*?<\/h1>/g, () => `<h1>${headlines[i++]}</h1><div class="route" aria-label="Funding to service to rider impact"><span>Funding</span><b>→</b><span>Service</span><b>→</b><span>Riders</span></div>`)
    .replace("</style>", `.scene{background:radial-gradient(ellipse at 90% 0%,#344c58 0%,#172a36 65%)}h1{font-size:70px;margin:45px 0 35px;font-family:Georgia,serif;max-width:1060px}.route{display:flex;align-items:center;gap:30px;font-size:28px}.route span{padding:18px 24px;border:2px solid #f0b65c}.route b{color:#f0b65c;font-size:40px}.label{font-size:20px}</style>`);
  await writeFile(htmlPath, html);
  const duration = built.draft.renderSettings.durationMs / 1000;
  const times = [0, ...built.sceneSpans.map(({ start, end }) => (start + end) / 2), duration - 0.05, duration];
  const commands: { args: string[]; exitCode: number; stdout: string; stderr: string }[] = [];
  for (const args of [["lint", candidate, "--json"], ["validate", candidate, "--json"], ["inspect", candidate, "--at", times.join(","), "--json"],
    ["snapshot", candidate, "--at", times.join(","), "--no-end", "--describe", "false", "--output", join(evidenceRoot, "snapshots"), "--json"]]) {
    const result = await toolRun(process.execPath, [cli, ...args]); commands.push({ args, ...result });
    await writeFile(join(evidenceRoot, "commands.json"), JSON.stringify(commands, null, 2));
    expect(result.exitCode, `${args[0]}: ${result.stdout} ${result.stderr}`).toBe(0);
  }
  const snapshots = (await readdir(join(evidenceRoot, "snapshots"))).filter((path) => path.endsWith(".png")).sort();
  expect(snapshots.length).toBeGreaterThanOrEqual(times.length);
  await rm(join(p.projectPath, "render-package/previews/structural.svg"));
  const draft = { ...built.draft,
    members: built.draft.members.filter((member) => member.path !== "render-package/previews/structural.svg"),
    previews: snapshots.map((file, index) => ({ previewId: `browser-${index}`, kind: "snapshot", path: `render-package/previews/${file}`, timelineMs: Math.round(times[index]! * 1000) })),
    qualityReview: { ...built.draft.qualityReview, reviewPoints: built.draft.qualityReview.reviewPoints.map((point, index) => ({ ...point, expectedEvidenceMemberPaths: [`render-package/previews/${snapshots[index + 1]}`] })) }
  };
  for (const file of snapshots) {
    await copyFile(join(evidenceRoot, "snapshots", file), join(p.projectPath, "render-package/previews", file));
    draft.members.push({ path: `render-package/previews/${file}`, role: "preview", mediaType: "image/png" });
  }
  await writeFile(join(p.projectPath, "render-package/report.md"), `Real HyperFrames lint/validate/inspect and ${snapshots.length} browser PNGs. Synthetic local sources and silent PCM; no real TTS. Static original layouts with timed scenes/captions, no motion claim. Evidence: ${evidenceRoot}. No package approval or final render.\n`);
  await writeFile(join(p.projectPath, "producer-work/draft.json"), JSON.stringify(draft));
  const sealed = await seal(p.projectPath);
  expect(await p.client.importProductionPackage(p.projectId, { taskId: task.request.taskId, outputRefs: ["render-package/manifest.json", "render-package/report.md"] })).toMatchObject({ status: "imported" });
  const workflow = await p.client.readProductionWorkflow(p.projectId, task.request.taskId);
  expect(workflow).toMatchObject({ packageReadiness: { state: "available" }, packageApproval: { state: "empty" }, technicalRender: { state: "empty" } });
  if (legacy !== undefined) {
    expect(await readFile(join(p.projectPath, legacy.requestPath))).toEqual(legacy.requestBytes);
    expect(await readFile(join(p.projectPath, legacy.statusPath))).toEqual(legacy.statusBytes);
  }
  await copyFile(join(p.projectPath, "render-package/manifest.json"), join(evidenceRoot, "manifest.json"));
  await copyFile(htmlPath, join(evidenceRoot, "composition.html"));
  await writeFile(join(evidenceRoot, "summary.json"), JSON.stringify({ mode, projectId: p.projectId, taskId: task.request.taskId, times, snapshots, current, sealed, syntheticSourceAndSpeech: true, approved: false, rendered: false }, null, 2));
  console.log(`Creative smoke evidence: ${evidenceRoot}`);
}, 180_000);
