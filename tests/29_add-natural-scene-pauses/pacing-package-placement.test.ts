import { createHash } from "node:crypto";
import { readFile, writeFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { hashRenderPackageManifest, type RenderPackageManifest } from "../../src/index.js";
import { defaultProject } from "../23_repair-render-package-input-preparation/helpers/default-project.js";
import { prepareRequest, recordAllGraphics, structuralPackage, seal } from "../23_repair-render-package-input-preparation/helpers/persisted-package.js";

it("checks actual paced placements on import and preserves approved history and retry", async () => {
  const p = await defaultProject();
  try {
    const task = await prepareRequest(p);
    const { current } = await recordAllGraphics(p.projectPath, task.requestPath);
    await structuralPackage(p, current);
    const first = await seal(p.projectPath);
    const originalManifest = await readFile(join(p.projectPath, "render-package/manifest.json"));
    const refs = ["render-package/manifest.json", "render-package/report.md"];
    expect(((await p.client.importProductionPackage(p.projectId, { taskId: task.request.taskId, outputRefs: refs })) as { status: string }).status).toBe("imported");
    expect(((await p.client.approveStage(p.projectId, { stage: "render_package", artifactVersion: first.packageVersion, artifactHash: first.packageHash, approver: "operator" })) as { status: string }).status).toBe("approved");
    const active = await p.runtime().renderPackages!.readState({ projectId: p.projectId });
    if (active.status !== "active") throw new Error("Missing approved package");
    const approvedBytes = await Promise.all(active.manifest.members.map(async m => [m.path, await readFile(join(p.projectPath, m.path))] as const));
    const { timeline } = await structuralPackage(p, current, { prefix: "render-package/successor", retainedMembers: active.manifest.members });
    await seal(p.projectPath);
    const manifestPath = join(p.projectPath, "render-package/manifest.json");
    const candidate = JSON.parse(await readFile(manifestPath, "utf8")) as RenderPackageManifest;
    const entry = join(p.projectPath, candidate.renderSettings.entrypoint);
    const html = await readFile(entry, "utf8");
    const plan = timeline.pacing!;
    const firstRange = plan.sourceRanges[0];
    const firstScene = plan.sceneVisibility[0];
    const cue = plan.captionMappings[0];
    const mutations = [
      html.replace(`data-source-range-id="${firstRange.rangeId}"`, `data-source-range-id="missing-range"`),
      html.replace(`data-start="${firstRange.productionStartSeconds}" data-duration="${firstRange.productionEndSeconds-firstRange.productionStartSeconds}"`, `data-start="0.1" data-duration="${firstRange.productionEndSeconds-firstRange.productionStartSeconds}"`),
      html.replace(`data-duration="${firstScene.endSeconds-firstScene.startSeconds}" data-track-index="1"`, `data-duration="${firstScene.endSeconds-firstScene.startSeconds-0.1}" data-track-index="1"`),
      html.replace(`data-cue-id="${cue.cueId}"`, `data-cue-id="forged"`),
      html.replace(`id="caption-${cue.cueId}" data-cue-id="${cue.cueId}" class="clip caption" data-start="${cue.startSeconds}"`, `id="caption-${cue.cueId}" data-cue-id="${cue.cueId}" class="clip caption" data-start="${cue.startSeconds+0.05}"`),
      html.replace(`class="clip scene"`, `class="scene"`),
      html.replace(`<audio `, `<div><audio `).replace(`</audio>`, `</audio></div>`),
      html.replace(`data-track-index="10"`, `data-media-start="0.1" data-track-index="10"`),
      html.replace(`</body>`, `<script>document.getElementById("audio-${firstRange.rangeId}").dataset.start = "1";</script></body>`),
      html.replace(`data-track-index="10"`, "")
    ];
    for (const changed of mutations) {
      expect(changed).not.toBe(html);
      await writeFile(entry, changed);
      const members = await Promise.all(candidate.members.map(async member => {
        const bytes = await readFile(join(p.projectPath, member.path));
        return { ...member, byteSize: bytes.length, contentHash: `sha256:${createHash("sha256").update(bytes).digest("hex")}` };
      }));
      const manifest = { ...candidate, members };
      const sealed = { ...manifest, packageHash: hashRenderPackageManifest(manifest) };
      await writeFile(manifestPath, JSON.stringify(sealed));
      expect(await p.runtime().renderPackages!.validateCandidate({ projectId: p.projectId, projectPath: p.projectPath, manifest: sealed })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ recovery: "regenerate-render-package" })]) });
      const result = await p.client.importProductionPackage(p.projectId, { taskId: task.request.taskId, outputRefs: refs });
      expect(result).toMatchObject({ status: "invalid", issues: expect.arrayContaining([expect.objectContaining({ code: "pacing-placement-mismatch" })]) });
      expect(await p.runtime().renderPackages!.readState({ projectId: p.projectId })).toEqual(active);
    }
    for (const [path, bytes] of approvedBytes) expect(await readFile(join(p.projectPath, path))).toEqual(bytes);
    // Preserve the established exhaustive-inventory gate: remove only this
    // test's rejected candidate files before retrying the approved version.
    await rm(join(p.projectPath, "render-package/successor"), { recursive: true });
    await writeFile(manifestPath, originalManifest);
    expect((await p.runtime().renderPackages!.resolveExecutionInput({ projectId: p.projectId })).status).toBe("ready");
  } finally { await p.cleanup(); }
// Covers the full import, approval, rejection and retry workflow.
}, 120_000);
