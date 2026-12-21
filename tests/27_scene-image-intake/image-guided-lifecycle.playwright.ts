import { copyFile, mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";

test("changes an already-rendered graphic to an image through review and reconciliation, then renders a preserved successor", async ({ page }) => {
  test.skip(process.env.VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF !== "1", "Opt-in real production renderer acceptance");
  test.setTimeout(600_000);
  page.setDefaultTimeout(15_000);
  page.setDefaultNavigationTimeout(30_000);
  process.env.NODE_ENV = "test";
  const { defaultProject } = await import("../23_repair-render-package-input-preparation/helpers/default-project.js");
  const { createShellApiClient } = await import("../../src/frontend/api-client.js");
  const { prepareRequest, recordAllGraphics, producer, structuralPackage, seal, runFile } = await import("../23_repair-render-package-input-preparation/helpers/persisted-package.js");
  const p = await defaultProject({ audibleNarrationFixture: true, visualRequirements: [{ kind: "supplied-image", requirementId: "image-1", brief: "Preserved portrait image" }] });
  const evidence = await mkdtemp("/tmp/scene-image-guided-proof-");
  console.info(`Guided lifecycle evidence: ${evidence}`);
  try {
    const backend = await p.server().listen({ host: "127.0.0.1", port: 0 });
    const client = createShellApiClient({ baseUrl: backend });
    const firstScene = (await client.readSceneVisuals!(p.projectId)).scenes[0];
    expect(await client.attachSceneImage!(p.projectId, { sceneId: firstScene.sceneId, requirementId: firstScene.requirementId, expected: firstScene.expected!,
      presentation: { fit: "contain" }, asset: { type: "uploaded-asset" } }, new Blob([new Uint8Array(await readFile(resolve("tests/27_scene-image-intake/fixtures/oriented.jpg"))) ]))).toMatchObject({ status: "materialized" });
    const firstTask = await prepareRequest(p);
    const firstCurrent = (await recordAllGraphics(p.projectPath, firstTask.requestPath)).current;
    await structuralPackage(p, firstCurrent);
    const first = await seal(p.projectPath);
    const outputRefs = ["render-package/manifest.json", "render-package/report.md"];
    expect(await client.importProductionPackage(p.projectId, { taskId: firstTask.request.taskId, outputRefs })).toMatchObject({ status: "imported" });
    expect(await client.approveStage(p.projectId, { stage: "render_package", artifactVersion: first.packageVersion, artifactHash: first.packageHash, approver: "operator" })).toMatchObject({ status: "approved" });
    const render = async (name: string) => {
      const renderer = p.runtime().renderer!;
      const started = await renderer.startRender!({ projectId: p.projectId });
      expect(started, JSON.stringify(started)).toMatchObject({ status: "started" });
      await expect.poll(async () => (await renderer.readStatus!({ projectId: p.projectId })).status, { timeout: 300_000, intervals: [1000] }).toMatch(/succeeded|failed|blocked/);
      const state = await renderer.readStatus!({ projectId: p.projectId });
      await writeFile(join(evidence, `${name}-status.json`), JSON.stringify(state, null, 2));
      expect(state, JSON.stringify(state)).toMatchObject({ status: "succeeded" });
      const output = state.outputs.find(o => o.attemptId === (started.status === "started" ? started.attempt.attemptId : ""))!;
      expect(output).toBeDefined();
      const path = join(p.projectPath, output.artifactRef);
      await copyFile(path, join(evidence, `${name}.mp4`));
      const logs = await renderer.readLogs!({ projectId: p.projectId });
      const diagnosticsPath = logs.entries.map(entry => /source evidence: (.+)$/.exec(entry.message)?.[1]).find(Boolean)!;
      expect(diagnosticsPath).toBeDefined();
      const diagnostics = JSON.parse(await readFile(diagnosticsPath, "utf8"));
      expect(diagnostics).toMatchObject({ schemaId: "render-package-execution.v1", source: { packageHash: state.attempt!.renderPackage!.packageHash } });
      await copyFile(diagnosticsPath, join(evidence, `${name}-execution.json`));
      expect(await readdir(dirname(diagnosticsPath))).not.toContain("package-execution");
      return { path, bytes: await readFile(path), output };
    };
    const firstVideo = await render("before");
    console.info("Initial render complete; verifying saved materialization");
    const active = await p.runtime().renderPackages!.readState({ projectId: p.projectId });
    if (active.status !== "active") throw new Error("Missing initial package");
    const oldMembers = await Promise.all(active.manifest.members.map(async m => ({ path: m.path, bytes: await readFile(join(p.projectPath, m.path)) })));
    const prior = await client.readSceneVisuals!(p.projectId);
    expect(prior.scenes.every(s => s.readiness === "ready")).toBe(true);
    await page.route("**/api/**", async route => {
      const url = new URL(route.request().url());
      await route.continue({ url: `${backend}${url.pathname}${url.search}` });
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    console.info("Opening disposable project in the browser");
    await page.goto("/");
    await page.getByRole("button", { name: /^(Open project$|Resume )/ }).first().click();
    await stage(page, "Storyboard");
    const panel = page.getByRole("region", { name: "Scene image intent" });
    await panel.getByLabel("Scene for image intent").selectOption("scene-2");
    await panel.getByRole("button", { name: "Change visual to image", exact: true }).click();
    await panel.getByLabel("Image brief").fill("Use the operator's wide RGB panels as the scene visual");
    await panel.getByRole("button", { name: "Review image intent", exact: true }).click();
    await page.screenshot({ path: join(evidence, "intent-review.png") });
    await panel.getByRole("button", { name: "Save image intent", exact: true }).click();
    await expect(panel.getByText(/Image intent saved/)).toBeVisible();
    await expect(panel.getByLabel("Choose a static image")).toBeDisabled();
    for (const [label, approvalStage] of [["Research Brief", "research_brief"], ["Script", "script"], ["Storyboard", "storyboard"]] as const) {
      await stage(page, label);
      const response = page.waitForResponse(r => r.url().endsWith("/approvals") && r.request().method() === "POST");
      await page.getByRole("button", { name: `Approve ${label}`, exact: true }).click();
      expect((await (await response).json()).status).toBe("approved");
      await expect.poll(async () => (await p.runtime().approvals.readApproval({ projectId: p.projectId, stage: approvalStage })).status).toBe("current");
      await expect(page.getByRole("status").filter({ hasText: /^Loading / })).toHaveCount(0);
    }
    await stage(page, "Storyboard");
    await panel.getByRole("button", { name: "Review visual assignments", exact: true }).click();
    await expect(panel.getByLabel("Carry forward scene-2")).toHaveCount(0);
    await panel.getByRole("button", { name: "Select all eligible scenes" }).click();
    for (const n of [1, 3, 4, 5, 6]) await expect(panel.getByLabel(`Carry forward scene-${n}`)).toBeChecked();
    await page.screenshot({ path: join(evidence, "reconciliation-review.png") });
    await panel.getByRole("button", { name: "Confirm reviewed assignments", exact: true }).click();
    await expect(panel.getByText(/Visual assignments saved/)).toBeVisible();
    const reconciled = await client.readSceneVisuals!(p.projectId);
    expect(reconciled.scenes[0].assignment).toEqual(prior.scenes[0].assignment);
    expect(reconciled.scenes[1].readiness).toBe("unresolved");
    const ledger = await p.runtime().sceneImages.readState({ projectId: p.projectId });
    await writeFile(join(evidence, "reconciled-state.json"), JSON.stringify(ledger, null, 2));
    await panel.getByLabel("Scene for image intent").selectOption("scene-2");
    await panel.getByLabel("Choose a static image").setInputFiles(resolve("tests/27_scene-image-intake/fixtures/three-panels.png"));
    await panel.getByRole("button", { name: "Attach image", exact: true }).click();
    await expect(panel.getByText(/Image attached and saved/)).toBeVisible();
    await page.screenshot({ path: join(evidence, "image-saved.png") });
    for (const action of [client.generateNarration, client.generateSubtitleTiming, client.exportSubtitles, client.generateProductionTimeline]) {
      expect((await action(p.projectId)).status).toBe("succeeded");
    }
    const successor = await prepareRequest(p);
    expect(successor.request.taskId).not.toBe(firstTask.request.taskId);
    const current = (await producer(p.projectPath, successor.requestPath)).data;
    if (current.status !== "current") throw new Error(JSON.stringify(current));
    expect(current.pendingGraphics).toEqual([]);
    expect(current.sceneImages).toHaveLength(2);
    const built = await structuralPackage(p, current, { prefix: `render-package/${successor.request.taskId}`, retainedMembers: active.manifest.members });
    // Reuse a retained sibling image/audio member alongside the newly copied
    // child image. Both layouts are valid within the same approved package.
    const siblingImage = active.manifest.sceneImageUses![0];
    const use = built.draft.sceneImageUses!.find(image => image.sceneId === siblingImage.sceneId)!;
    const copiedImage = use.path;
    built.draft.sceneImageUses = built.draft.sceneImageUses!.map(image => image.sceneId === use.sceneId ? { ...image, path: siblingImage.path } : image);
    built.draft.frozenMedia = built.draft.frozenMedia.map(image => image.assetId === use.assetId ? { ...image, path: siblingImage.path } : image);
    const entryPath = join(p.projectPath, built.draft.renderSettings.entrypoint);
    let html = await readFile(entryPath, "utf8");
    html = html.replace(`src="media/${copiedImage.split("/").at(-1)}"`, `src="../media/${siblingImage.path.split("/").at(-1)}"`);
    const siblingAudio = active.manifest.audioTracks[0].path;
    html = html.replace(`src="audio/${siblingAudio.split("/").at(-1)}"`, `src="../audio/${siblingAudio.split("/").at(-1)}"`);
    built.draft.audioTracks = built.draft.audioTracks.map((track, index) => index === 0 ? { ...track, path: siblingAudio } : track);
    await writeFile(entryPath, html);
    await writeFile(join(p.projectPath, "producer-work/draft.json"), JSON.stringify(built.draft));
    const sealed = await seal(p.projectPath);
    expect(await client.importProductionPackage(p.projectId, { taskId: successor.request.taskId, outputRefs })).toMatchObject({ status: "imported" });
    expect(await client.approveStage(p.projectId, { stage: "render_package", artifactVersion: sealed.packageVersion, artifactHash: sealed.packageHash, approver: "operator" })).toMatchObject({ status: "approved" });
    const successorVideo = await render("after");
    expect(await readFile(firstVideo.path)).toEqual(firstVideo.bytes);
    for (const m of oldMembers) expect(await readFile(join(p.projectPath, m.path))).toEqual(m.bytes);
    for (const [n, span] of built.sceneSpans.entries()) await runFile("ffmpeg", ["-v", "error", "-ss", String((span.start + span.end) / 2), "-i", successorVideo.path,
      "-frames:v", "1", join(evidence, `after-scene-${n + 1}.png`)]);
    const pixel = await sharp(join(evidence, "after-scene-2.png")).extract({ left: 640, top: 300, width: 1, height: 1 }).removeAlpha().raw().toBuffer();
    expect(pixel[1], "The newly attached RGB image must actually appear in the successor video").toBeGreaterThan(120);
    expect(pixel[0]).toBeLessThan(80);
    const retainedPixel = await sharp(join(evidence, "after-scene-1.png")).extract({ left: 640, top: 100, width: 1, height: 1 }).removeAlpha().raw().toBuffer();
    expect(retainedPixel[0], "The preserved sibling portrait image must also appear").toBeGreaterThan(180);
    expect(retainedPixel[1]).toBeLessThan(100);
    const audioPath = join(evidence, "after-audio.f32");
    await runFile("ffmpeg", ["-v", "error", "-i", successorVideo.path, "-vn", "-ac", "1", "-ar", "24000", "-f", "f32le", audioPath]);
    const audio = await readFile(audioPath);
    const rms = (time: number) => {
      const start = Math.round(time * 24000); let sum = 0;
      for (let i = start; i < start + 2400; i++) sum += audio.readFloatLE(i * 4) ** 2;
      return Math.sqrt(sum / 2400);
    };
    for (const span of built.timeline.spans) if (span.kind === "spoken") {
      expect(rms(span.startSeconds + 0.1), `Audio marker at ${span.startSeconds}`).toBeGreaterThan(0.03);
      expect(rms(span.startSeconds + 1), `Silence after marker at ${span.startSeconds}`).toBeLessThan(0.01);
    }
    await writeFile(join(evidence, "successor-timing.json"), JSON.stringify(built.sceneSpans, null, 2));
    await copyFile(join(p.projectPath, "render-package/manifest.json"), join(evidence, "successor-manifest.json"));
    expect(await p.runtime().renderPackages!.readVersion({ projectId: p.projectId, packageVersion: first.packageVersion })).toMatchObject({ status: "found" });
  } catch (error) {
    await page.screenshot({ path: join(evidence, "failure.png") });
    await writeFile(join(evidence, "failure-page.txt"), await page.locator("body").innerText());
    await writeFile(join(evidence, "failure-visuals.json"), JSON.stringify(await p.runtime().sceneImages.readState({ projectId: p.projectId }), null, 2));
    throw error;
  } finally { await page.close(); await p.cleanup(); }
});

async function stage(page: Page, label: string) {
  await expect(page.getByRole("tablist", { name: "Production steps", includeHidden: true })).toBeAttached();
  const tab = page.getByRole("tab", { name: new RegExp(`^[0-9]+ ${label} `) });
  if (!await tab.isVisible()) await page.locator(".vc-workflow-disclosure > summary").click();
  await tab.click();
  await expect(tab).toHaveAttribute("aria-selected", "true");
}
