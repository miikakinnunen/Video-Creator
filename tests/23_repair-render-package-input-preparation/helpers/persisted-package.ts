/** Structural package fixture: real supplied bytes and clock; SVG previews are not creative proof. */
import { execFile } from "node:child_process";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { promisify } from "node:util";
import type { CurrentRenderPackageVisualInputs } from "../../../src/production-workflow/render-package-visual-producer.js";
import type { RenderPackageManifest, RenderPackageMember } from "../../../src/index.js";
import type { defaultProject } from "./default-project.js";

export const runFile = promisify(execFile);
export const visualLauncher = resolve("scripts/render-package-visuals.mjs");
export const finalizer = resolve(".codex/skills/video-render-package/scripts/finalize-manifest.ts");
export async function producer(projectPath: string, requestPath: string, operation = "inspect", declarationPath?: string) {
  const result = await runFile(process.execPath, [visualLauncher, "--project", projectPath, "--request", requestPath, "--operation", operation,
    ...(declarationPath === undefined ? [] : ["--declaration", declarationPath])], { cwd: "/tmp", env: { PATH: process.env.PATH, HOME: process.env.HOME } });
  return JSON.parse(result.stdout) as { ok: true; data: CurrentRenderPackageVisualInputs | { status: "saved" | "unchanged"; current: CurrentRenderPackageVisualInputs } };
}

export async function prepareRequest(p: Awaited<ReturnType<typeof defaultProject>>) {
  const workflow = await p.client.readProductionWorkflow(p.projectId);
  if (workflow.packageRequest.state !== "available") throw new Error(JSON.stringify(workflow.packageRequest));
  const created = await p.client.createProductionPackageRequest(p.projectId, { request: workflow.packageRequest.value });
  if (created.status !== "created") throw new Error(JSON.stringify(created));
  const loaded = await p.runtime().workspace.loadProject({ projectId: p.projectId });
  if (loaded.status !== "loaded") throw new Error("Missing project");
  return { request: created.request, requestPath: loaded.snapshot.manifest.artifacts[`agent-handoff-${created.request.taskId}-request`].path };
}

export async function recordAllGraphics(projectPath: string, requestPath: string) {
  const initial = (await producer(projectPath, requestPath)).data as CurrentRenderPackageVisualInputs;
  for (const graphic of initial.pendingGraphics) {
    const declarationPath = `producer-work/${graphic.requirementId}.json`;
    await mkdir(join(projectPath, "producer-work"), { recursive: true });
    await writeFile(join(projectPath, declarationPath), JSON.stringify({ ...graphic, declaration: {
      declarationId: `${graphic.requirementId}-layout`, kind: "layout", sourceRefs: [], dataIdentities: [],
      parameters: { title: "Approved original graphic", sceneId: graphic.sceneId }
    } }));
    await producer(projectPath, requestPath, "record-composition", declarationPath);
    const refreshed = (await producer(projectPath, requestPath)).data as CurrentRenderPackageVisualInputs;
    if (refreshed.status !== "current") throw new Error(JSON.stringify(refreshed));
  }
  return { initial, current: (await producer(projectPath, requestPath)).data as CurrentRenderPackageVisualInputs };
}

export async function structuralPackage(p: Awaited<ReturnType<typeof defaultProject>>, current: CurrentRenderPackageVisualInputs, successor?: { readonly prefix: string; readonly retainedMembers: RenderPackageManifest["members"] }) {
  const localPath = (path: string) => successor === undefined ? path : path.replace(/^render-package\//u, `${successor.prefix}/`);
  const timelineResult = await p.runtime().timeline.readiness({ projectId: p.projectId });
  const editorial = await p.runtime().artifacts.loadActiveArtifactSet({ projectId: p.projectId });
  if (timelineResult.status !== "ready" || editorial.status !== "loaded") throw new Error("Missing current editorial/timeline");
  const timeline = timelineResult.timeline;
  const members: Pick<RenderPackageMember, "path" | "role" | "mediaType">[] = [];
  const put = async (path: string, content: string, role: RenderPackageMember["role"], mediaType: string) => {
    await mkdir(dirname(join(p.projectPath, localPath(path))), { recursive: true }); await writeFile(join(p.projectPath, localPath(path)), content);
    members.push({ path, role, mediaType });
  };
  const copy = async (source: string, path: string, role: RenderPackageMember["role"], mediaType: string) => {
    await mkdir(dirname(join(p.projectPath, localPath(path))), { recursive: true }); await copyFile(join(p.projectPath, source), join(p.projectPath, localPath(path)));
    members.push({ path, role, mediaType });
  };
  const audioTracks: RenderPackageManifest["audioTracks"][number][] = [];
  const clips: string[] = [];
  const audio = timeline.pacing ? timeline.pacing.sourceRanges.map(range => ({
    id: range.rangeId, path: range.derivedMedia!.artifactRef, start: range.productionStartSeconds, end: range.productionEndSeconds
  })) : timeline.spans.flatMap(span => span.kind === "spoken" ? [{ id: span.segmentId, path: span.audioArtifactRef, start: span.startSeconds, end: span.endSeconds }] : []);
  for (const item of audio) {
    const path = `render-package/audio/${item.id}.wav`;
    await copy(item.path, path, "audio", "audio/wav");
    audioTracks.push({ trackId: item.id, order: audioTracks.length, path, gainDb: 0 });
    clips.push(`<audio id="audio-${item.id}" class="clip" data-source-range-id="${item.id}" src="audio/${item.id}.wav" data-start="${item.start}" data-duration="${item.end - item.start}" data-track-index="10"></audio>`);
  }
  await copy(timeline.inputs.captions.vttArtifactRef, "render-package/captions/en.vtt", "captions", "text/vtt");
  const rich = JSON.parse(await readFile(join(p.projectPath, timeline.inputs.captions.richJsonArtifactRef), "utf8"));
  const escape = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
  const sceneImageUses: NonNullable<RenderPackageManifest["sceneImageUses"]>[number][] = [];
  const frozenMedia: RenderPackageManifest["frozenMedia"][number][] = [];
  for (const image of current.sceneImages) {
    const extension = image.sourcePath.split(".").at(-1)!;
    const path = `render-package/media/${image.assetId}.${extension}`;
    if (!frozenMedia.some((member) => member.assetId === image.assetId)) {
      await copy(image.sourcePath, path, "frozen-media", image.mediaType);
      frozenMedia.push({ assetId: image.assetId, path });
    }
    sceneImageUses.push({ sceneId: image.sceneId, requirementId: image.requirementId, assetId: image.assetId, contentHash: image.contentHash, path, fit: image.fit });
  }
  const scenes = editorial.artifactSet.storyboard.scenes;
  const sceneSpans = scenes.map((scene) => {
    const spans = timeline.spans.filter((span) => span.kind === "spoken" && span.sceneId === scene.sceneId);
    const visible = timeline.pacing?.sceneVisibility.find(s => s.sceneId === scene.sceneId);
    return { scene, start: visible?.startSeconds ?? Math.min(...spans.map((span) => span.startSeconds)), end: visible?.endSeconds ?? Math.max(...spans.map((span) => span.endSeconds)) };
  });
  for (const { scene, start, end } of sceneSpans) {
    const image = sceneImageUses.find((image) => image.sceneId === scene.sceneId);
    const content = image === undefined ? `<p class="label">TRANSIT / SYNTHETIC TEST FIXTURE</p><h1>${escape(scene.narration)}</h1>` :
      `<img src="${escape(image.path.slice("render-package/".length))}" alt="${escape(scene.visualDescription)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:${image.fit};object-position:center;image-orientation:from-image" />`;
    clips.push(`<section id="${scene.sceneId}" data-scene-id="${scene.sceneId}" class="clip scene" data-start="${start}" data-duration="${end - start}" data-track-index="1">${content}</section>`);
  }
  for (const cue of rich.cues) clips.push(`<div id="caption-${cue.cueId}" data-cue-id="${cue.cueId}" class="clip caption" data-start="${cue.startSeconds}" data-duration="${cue.endSeconds - cue.startSeconds}" data-track-index="20">${escape(cue.text)}</div>`);
  const duration = current.identities.productionTimeline.durationMs / 1000;
  await put("render-package/index.html", `<!doctype html><html lang="en"><head><meta charset="UTF-8"><title>Structural transit fixture</title><style>
    html,body{margin:0;width:1280px;height:720px;overflow:hidden;font-family:Arial,sans-serif;color:#f4efe4;background:#172a36}
    #root{position:relative;width:1280px;height:720px;overflow:hidden}.scene{position:absolute;inset:0;background:#172a36;padding:70px;box-sizing:border-box}
    .label{font-size:20px;letter-spacing:3px;color:#f0b65c}h1{margin:40px 0;max-width:1120px;font-size:48px;line-height:1.18}
    .caption{position:absolute;left:128px;top:540px;width:1024px;padding:20px;box-sizing:border-box;background:#0a131b;color:white;font-size:28px;text-align:center}
    </style></head><body><div id="root" data-composition-id="persisted-fixture" data-start="0" data-width="1280" data-height="720" data-duration="${duration}">${clips.join("\n")}</div><script>window.__timelines=window.__timelines||{};window.__timelines["persisted-fixture"]={current:0,duration(){return ${duration};},time(value){if(value===undefined)return this.current;this.current=Number(value)||0;return this;},seek(value){return this.time(value);},totalTime(value){return this.time(value);},play(){return this;},pause(){return this;}};</script></body></html>`, "composition-entrypoint", "text/html");
  await put("render-package/previews/structural.svg", '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><text x="80" y="100">Structural fixture only; no browser creative proof</text></svg>', "preview", "image/svg+xml");
  await put("render-package/attribution.md", "Synthetic local source and silent PCM speech fixtures; approved test graphics.\n", "attribution", "text/markdown");
  await put("render-package/report.md", "Structural integration fixture only. Browser creative proof is a separate opt-in smoke. No real TTS, approval or render.\n", "report", "text/markdown");
  const draft = {
    schemaId: "video-render-package.v1", schemaVersion: 1, projectId: p.projectId, packageId: "persisted-first-run", packageRoot: "render-package",
    generator: { skillId: "video-render-package", skillVersion: "test-fixture" }, upstream: current.identities,
    renderSettings: { entrypoint: "render-package/index.html", width: 1280, height: 720, fps: 30, durationMs: duration * 1000, background: "#172a36", audioMixPolicy: "replace" },
    audioTracks, captions: [{ captionId: "captions-en", order: 0, path: "render-package/captions/en.vtt", format: "vtt", language: "en" }],
    compositionFiles: ["render-package/index.html"], generatedVisuals: [], frozenMedia,
    ...(sceneImageUses.length === 0 ? {} : { sceneImageUses }),
    previews: [{ previewId: "structural", kind: "snapshot", path: "render-package/previews/structural.svg", timelineMs: 1000 }],
    qualityReview: {
      captionRegions: [{ regionId: "main", captionId: "captions-en", bounds: { x: 0.1, y: 0.75, width: 0.8, height: 0.2 } }],
      sceneRoles: scenes.map((scene) => ({ sceneId: scene.sceneId, role: sceneImageUses.some((use) => use.sceneId === scene.sceneId) ? "supplied-image" : "original-graphic" })),
      visualRequirementRoles: scenes.map((scene) => ({ sceneId: scene.sceneId, visualRequirementId: scene.visualRequirement.requirementId, role: sceneImageUses.some((use) => use.sceneId === scene.sceneId) ? "supplied-image" : "original-graphic" })),
      attributions: [{ attributionId: "synthetic", memberPath: "render-package/attribution.md", assetIds: frozenMedia.map((media) => media.assetId) }],
      reviewPoints: sceneSpans.map(({ scene, start, end }) => ({ reviewPointId: scene.sceneId, sceneId: scene.sceneId, visualRequirementId: scene.visualRequirement.requirementId,
        timestampMs: Math.round((start + end) * 500), role: "representative-frame", expectedEvidenceMemberPaths: ["render-package/previews/structural.svg"], attributionIds: ["synthetic"] }))
    }, attributionRefs: ["render-package/attribution.md"], warnings: [], validation: { status: "valid", issues: [] }, members
  };
  const remap = (value: unknown): unknown => typeof value === "string" ? localPath(value) : Array.isArray(value) ? value.map(remap) :
    value !== null && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, remap(item)])) : value;
  const candidate = remap(draft) as typeof draft;
  // Immutable historical member bytes stay in the exhaustive inventory. New
  // composition/media paths belong to this successor's directory.
  if (successor !== undefined) candidate.members = [...successor.retainedMembers, ...candidate.members];
  await writeFile(join(p.projectPath, "producer-work/draft.json"), JSON.stringify(candidate));
  return { draft: candidate, timeline, sceneSpans };
}

export async function seal(projectPath: string) {
  const result = await runFile(process.execPath, ["--import", "tsx", finalizer, "--project", projectPath, "--draft", "producer-work/draft.json", "--output", "render-package/manifest.json"], { cwd: resolve(".") });
  return JSON.parse(result.stdout) as { status: string; packageVersion: number; packageHash: string };
}
