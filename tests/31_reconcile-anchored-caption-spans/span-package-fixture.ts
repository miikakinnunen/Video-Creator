import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect } from "vitest";
import { defaultProject } from "../23_repair-render-package-input-preparation/helpers/default-project.js";
import { prepareRequest, producer, recordAllGraphics, structuralPackage, seal } from "../23_repair-render-package-input-preparation/helpers/persisted-package.js";

/** Synthetic speech plus real default services, producer, freezer and approval. */
export async function spanPackageFixture() {
  const p = await defaultProject();
  try {
    const priorTask = await prepareRequest(p);
    const priorRequestBytes = await readFile(join(p.projectPath, priorTask.requestPath));
    const priorVisuals = await recordAllGraphics(p.projectPath, priorTask.requestPath);
    await structuralPackage(p, priorVisuals.current);
    const priorSeal = await seal(p.projectPath);
    const outputRefs = ["render-package/manifest.json", "render-package/report.md"];
    expect(await p.client.importProductionPackage(p.projectId, { taskId: priorTask.request.taskId, outputRefs })).toMatchObject({ status: "imported" });
    expect(await p.client.approveStage(p.projectId, { stage: "render_package", artifactVersion: priorSeal.packageVersion, artifactHash: priorSeal.packageHash, approver: "operator" })).toMatchObject({ status: "approved" });
    const prior = await p.runtime().renderPackages!.readState({ projectId: p.projectId });
    if (prior.status !== "active") throw new Error(JSON.stringify(prior));
    const approvedBytes = await Promise.all(prior.manifest.members.map(async m => [m.path, await readFile(join(p.projectPath, m.path))] as const));
    const rawPath = join(p.projectPath, "artifacts/narration/speech-alignment-raw.json");
    const raw = JSON.parse(await readFile(rawPath, "utf8"));
    const phrase = raw.segments[0].phrases[0], words = phrase.words;
    const observed = words.slice(3, 5).map((w: any) => w.text).join(" ");
    words.splice(3, 2, { ...words[3], text: "luminous", endSeconds: words[4].endSeconds });
    phrase.text = words.map((w: any) => w.text).join(" ");
    await writeFile(rawPath, JSON.stringify(raw));
    await p.client.generateSubtitleTiming(p.projectId, { alignmentMode: "reuse-current" });
    await p.client.exportSubtitles(p.projectId);
    await p.client.generateProductionTimeline(p.projectId);
    expect((await p.runtime().renderPackages!.checkReadiness({ projectId: p.projectId })).status).not.toBe("ready");
    const oldWorkflow = await p.client.readProductionWorkflow(p.projectId, priorTask.request.taskId);
    expect(oldWorkflow.packageReadiness.state).toBe("blocked");
    await expect(producer(p.projectPath, priorTask.requestPath)).rejects.toMatchObject({ stderr: expect.stringMatching(/stale|current|changed/i) });
    const task = await prepareRequest(p);
    const { current } = await recordAllGraphics(p.projectPath, task.requestPath);
    const built = await structuralPackage(p, current, { prefix: "render-package/span-successor", retainedMembers: prior.manifest.members });
    const sealed = await seal(p.projectPath);
    expect(await p.client.importProductionPackage(p.projectId, { taskId: task.request.taskId, outputRefs })).toMatchObject({ status: "imported" });
    expect(await p.client.approveStage(p.projectId, { stage: "render_package", artifactVersion: sealed.packageVersion, artifactHash: sealed.packageHash, approver: "operator" })).toMatchObject({ status: "approved" });
    for (const [path, bytes] of approvedBytes) expect(await readFile(join(p.projectPath, path))).toEqual(bytes);
    const rich = JSON.parse(await readFile(join(p.projectPath, built.timeline.inputs.captions.richJsonArtifactRef), "utf8"));
    const corrected = rich.cues.find((c: any) => c.replacementSpanIds?.length);
    expect(corrected.text).toContain(observed);
    expect(corrected.text).not.toContain("luminous");
    const html = await readFile(join(p.projectPath, built.draft.renderSettings.entrypoint), "utf8");
    expect(html).toContain(corrected.text);
    expect(html).not.toContain("luminous");
    expect(await readFile(join(p.projectPath, built.draft.captions[0].path), "utf8")).toBe(await readFile(join(p.projectPath, built.timeline.inputs.captions.vttArtifactRef), "utf8"));
    return { p, task, built, rich, corrected, approvedBytes, priorTask, priorRequestBytes };
  } catch (error) { await p.cleanup(); throw error; }
}
