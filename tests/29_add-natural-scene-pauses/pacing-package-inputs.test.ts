import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { defaultProject } from "../23_repair-render-package-input-preparation/helpers/default-project.js";
import { prepareRequest, producer, recordAllGraphics, structuralPackage, seal } from "../23_repair-render-package-input-preparation/helpers/persisted-package.js";

it("prepares registered immutable chunks and exposes the canonical pacing clock to the real producer", async () => {
  const p = await defaultProject();
  try {
    const ready = await p.runtime().timeline.readiness({ projectId: p.projectId });
    if (ready.status !== "ready" || !ready.timeline.pacing) throw new Error("Missing paced timeline");
    const plan = ready.timeline.pacing;
    const originals = await Promise.all([...new Set(plan.sourceRanges.map(r => r.sourceAudioArtifactRef))].map(async path =>
      [path, await readFile(join(p.projectPath, path))] as const));
    const task = await prepareRequest(p);
    for (const range of plan.sourceRanges) {
      expect(task.request.expectedInputs).toContainEqual(expect.objectContaining({
        path: range.derivedMedia!.artifactRef, type: "paced-narration-audio"
      }));
    }
    const loaded = await p.runtime().workspace.loadProject({ projectId: p.projectId });
    if (loaded.status !== "loaded") throw new Error("Missing project");
    for (const range of plan.sourceRanges) expect(Object.values(loaded.snapshot.manifest.artifacts))
      .toContainEqual(expect.objectContaining({ path: range.derivedMedia!.artifactRef, type: "paced-narration-audio" }));
    const inspected = (await producer(p.projectPath, task.requestPath)).data;
    if (inspected.status !== "current") throw new Error(JSON.stringify(inspected));
    expect(inspected.status).toBe("current");
    expect(inspected.pacing).toEqual(plan);
    if (!inspected.pacing) throw new Error("Missing producer pacing snapshot");
    expect(inspected.pacing.sceneVisibility[0].endSeconds).toBe(plan.boundaries[0].visualSwitchSeconds);
    expect(inspected.pacing.productionCaptions).toEqual(ready.timeline.inputs.captions);
    for (const [path, bytes] of originals) expect(await readFile(join(p.projectPath, path))).toEqual(bytes);
  } finally { await p.cleanup(); }
}, 30_000);

it("explicit regeneration upgrades an existing paced successor with missing chunk registrations", async () => {
  const p = await defaultProject();
  try {
    const manifestPath = join(p.projectPath, "project.json");
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    for (const [id, value] of Object.entries(manifest.artifacts) as [string, { type: string }][]) if (value.type === "paced-narration-audio") delete manifest.artifacts[id];
    await writeFile(manifestPath, JSON.stringify(manifest));
    expect((await p.client.generateProductionTimeline(p.projectId)).status).toBe("succeeded");
    expect((await prepareRequest(p)).request.expectedInputs.some(i => i.type === "paced-narration-audio")).toBe(true);
  } finally { await p.cleanup(); }
}, 30_000);

it.each(["audio", "captions"])("finalization refuses source-clock substitution of %s and preserves the prior manifest", async kind => {
  const p = await defaultProject();
  try {
    const task = await prepareRequest(p);
    const { current } = await recordAllGraphics(p.projectPath, task.requestPath);
    const { draft, timeline } = await structuralPackage(p, current);
    await seal(p.projectPath);
    const before = await readFile(join(p.projectPath, "render-package/manifest.json"));
    const target = kind === "audio" ? draft.audioTracks[0].path : draft.captions[0].path;
    const original = kind === "audio" ? timeline.pacing!.sourceRanges.at(-1)!.sourceAudioArtifactRef : "artifacts/narration/subtitles.vtt";
    await writeFile(join(p.projectPath, target), await readFile(join(p.projectPath, original)));
    await expect(seal(p.projectPath)).rejects.toMatchObject({ stderr: expect.stringContaining("pacing") });
    expect(await readFile(join(p.projectPath, "render-package/manifest.json"))).toEqual(before);
  } finally { await p.cleanup(); }
// Includes the complete graphics and package-sealing subprocess sequence.
}, 90_000);
