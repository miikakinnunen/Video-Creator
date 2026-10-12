/** Isolated producer evaluation inputs; source/speech are clearly synthetic test boundaries. */
import { chromium } from "playwright";
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { createProductionVisualRuntime, runRenderPackageVisualCommand, type VisualRequirement } from "../../../src/index.js";
import { defaultProject } from "./default-project.js";

export async function prepareProducerEvaluationProjects() {
  const { stdout } = await promisify(execFile)(process.execPath, [resolve("node_modules/hyperframes/dist/cli.js"), "browser", "path"]);
  const browser = await chromium.launch({ executablePath: stdout.trim(), headless: true, args: ["--no-sandbox"] });
  const results: { caseId: string; projectPath: string; requestPath: string; projectId: string }[] = [];
  try {
    for (const caseId of ["typography-only", "generated-diagram", "source-screenshot", "mixed-media"]) {
      const requirements: VisualRequirement[] = Array.from({ length: 6 }, (_, index) => {
        const base = { requirementId: `graphic-${index + 1}`, brief: "Show a three-stage causal flow using only the supplied labels: Input, Process, Result." };
        if (caseId === "typography-only") return { ...base, kind: "typography-only", text: "One verified statement" };
        if (caseId === "source-screenshot") return { ...base, kind: "source-capture", brief: "Frame the approved local synthetic source capture and highlight the cited funding statement.", sourceRefs: [{ sourceId: "source-1" }] };
        if (caseId === "mixed-media" && index === 0) return { ...base, kind: "approved-asset", brief: "Use the approved synthetic source image as an evidence layer.", assetId: "eval-source-asset" };
        return { ...base, kind: "generated-graphic" };
      });
      const p = await defaultProject({ visualRequirements: requirements });
      const services = p.runtime();
      try {
        if (caseId === "source-screenshot" || caseId === "mixed-media") {
          const visual = createProductionVisualRuntime({ workspace: services.workspace, artifacts: services.artifacts, approvals: services.approvals,
            now: () => new Date().toISOString(), createId: () => "eval-source-asset", projectLocator: { resolve: async (input) => input.projectId === p.projectId ? { status: "ready", projectPath: p.projectPath } : { status: "not-found" } }
          });
          await visual.assets.ensureAssetRegistry({ projectId: p.projectId });
          const prepared = await visual.materialization.prepareForAuthoring({ projectId: p.projectId });
          if (prepared.status !== "saved") throw new Error(JSON.stringify(prepared));
          const path = "assets/evaluation/source.png";
          await mkdir(join(p.projectPath, "assets/evaluation"), { recursive: true });
          const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
          await page.setContent('<html><body style="margin:0;padding:70px;background:#f4efe4;color:#172a36;font:28px Arial"><div style="font-size:18px;letter-spacing:4px">SYNTHETIC LOCAL SOURCE FIXTURE</div><h1 style="font-size:58px">Council service memo</h1><p>Approved funding statement</p><div style="border-left:8px solid #b64028;padding:24px;background:#fff">Council members approved funding for more frequent buses in the next fiscal year.</div><p style="font-size:20px">Evaluation input only. No external page or real-world source capture is claimed.</p></body></html>');
          await page.screenshot({ path: join(p.projectPath, path) }); await page.close();
          const bytes = await readFile(join(p.projectPath, path));
          const usages = requirements.flatMap((requirement, index) => requirement.kind === "source-capture" || requirement.kind === "approved-asset" ? [{ sceneId: `scene-${index + 1}`, requirementId: requirement.requirementId }] : []);
          const registered = await visual.assets.registerAsset({ projectId: p.projectId, type: "source-page-capture", reference: { kind: "project-file", path }, contentHash: `sha256:${createHash("sha256").update(bytes).digest("hex")}`, byteSize: bytes.length, mediaType: "image/png", intendedUsages: usages,
            sourceReference: { sourceId: "source-1" }, rightsStatus: "user-provided", approvalStatus: "approved", attribution: { text: "Synthetic evaluation capture by Video Creator fixture", license: "Evaluation fixture" }
          });
          if (registered.status !== "registered") throw new Error(JSON.stringify(registered));
          // Existing asset registration updates registry bytes; ensuring the
          // registry republishes its current workspace identity before handoff.
          const refreshedRegistry = await visual.assets.ensureAssetRegistry({ projectId: p.projectId });
          if (refreshedRegistry.status !== "ready") throw new Error(JSON.stringify(refreshedRegistry));
          const saved = await visual.persistence.save({ projectId: p.projectId, materialization: { ...prepared.materialization, entries: prepared.materialization.entries.map((entry) => usages.some((usage) => usage.sceneId === entry.sceneId && usage.requirementId === entry.requirementId) ? {
            sceneId: entry.sceneId, requirementId: entry.requirementId, status: "fulfilled", fulfillment: { kind: "registered-asset", assetId: registered.asset.assetId, contentHash: registered.asset.contentHash }, context: { attributionRefs: ["Synthetic evaluation capture"], rightsWarningRefs: [], assumptions: ["Synthetic input; no real-world source capture is claimed."] }
          } : entry) } });
          if (saved.status !== "saved") throw new Error(JSON.stringify(saved));
        }
        const workflow = await p.client.readProductionWorkflow(p.projectId);
        if (workflow.packageRequest.state !== "available") throw new Error(JSON.stringify(workflow.packageRequest));
        const created = await p.client.createProductionPackageRequest(p.projectId, { request: workflow.packageRequest.value });
        if (created.status !== "created") throw new Error(JSON.stringify(created));
        const loaded = await services.workspace.loadProject({ projectId: p.projectId });
        if (loaded.status !== "loaded") throw new Error("Missing evaluation project");
        const requestPath = loaded.snapshot.manifest.artifacts[`agent-handoff-${created.request.taskId}-request`].path;
        const inspected = await runRenderPackageVisualCommand({ projectPath: p.projectPath, requestPath, operation: "inspect" });
        if (!inspected.ok) throw new Error(JSON.stringify(inspected));
        await writeFile(join(p.projectPath, "evaluation-input.json"), JSON.stringify({ caseId, syntheticSourceAndSpeech: true, labels: ["Input", "Process", "Result"], producerInspection: inspected }, null, 2));
        results.push({ caseId, projectPath: p.projectPath, requestPath, projectId: p.projectId });
      } finally { await p.server().close(); }
    }
  } finally { await browser.close(); }
  return results;
}

if (process.argv[1]?.endsWith("producer-evaluation-projects.ts")) {
  const results = await prepareProducerEvaluationProjects();
  await writeFile("/tmp/repair-render-package-evaluation-projects.json", JSON.stringify(results, null, 2));
  process.stdout.write(JSON.stringify(results));
  // All test-owned servers and the fixture browser have been closed. Startup
  // imports may retain worker handles; the standalone fixture runner is done.
  process.exit(0);
}
