import { readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createProductionPackageRequestBuilder } from "../../src/index.js";
import { requestProject } from "./helpers/request-project.js";
import { parseRenderPackageVisualAuthorization } from "../../src/production-workflow/render-package-visual-authorization.js";

const cleanup: (() => Promise<void>)[] = [];
afterEach(async () => { await Promise.all(cleanup.splice(0).map((remove) => remove())); });
async function project() { const p = await requestProject(); cleanup.push(p.cleanup); return p; }

describe("canonical authoring request inspection", () => {
  it("declares every registered required input and exact identity with deterministic bounded authorization", async () => {
    const p = await project();
    await p.service.prepareForAuthoring({ projectId: p.projectId });
    const loaded = await p.workspace.loadProject({ projectId: p.projectId });
    if (loaded.status !== "loaded") throw new Error("Missing project");
    const result = await p.builder.prepare({ projectId: p.projectId });
    expect(result).toMatchObject({ status: "ready", preparation: { required: false, visualReadiness: "blocked", pendingGraphics: p.storyboard().requirements } });
    if (result.status !== "ready") throw new Error(JSON.stringify(result));
    expect(result.request.projectArtifacts).toEqual(Object.keys(loaded.snapshot.manifest.artifacts).sort());
    expect(result.request.expectedInputs).toEqual(result.request.projectArtifacts.map((id) => {
      const artifact = loaded.snapshot.manifest.artifacts[id];
      return { inputId: id, artifactId: id, path: artifact.path, type: artifact.type };
    }));
    expect(result.request.instructions).toContain("render-package-visual-authorization.v1");
    expect(result.request.instructions).toContain(p.storyboard().identity.approvalId);
    expect(parseRenderPackageVisualAuthorization(result.request.instructions)).toMatchObject({ projectId: p.projectId, storyboard: p.storyboard().identity, requirements: p.storyboard().requirements });
    expect(parseRenderPackageVisualAuthorization("Author anything required." )).toBeUndefined();
    expect(parseRenderPackageVisualAuthorization(result.request.instructions!.replace("generated-graphic", "approved-asset"))).toBeUndefined();
    expect(parseRenderPackageVisualAuthorization(result.request.instructions! + result.request.instructions!)).toBeUndefined();
    for (const artifact of Object.values(loaded.snapshot.manifest.artifacts)) expect(result.request.instructions).toContain(artifact.hash);
    expect(result.request.instructions).toContain("No media acquisition, editorial/audio edits, task publication, import, approval, or final rendering");
    expect(await p.builder.prepare({ projectId: p.projectId })).toEqual(result);
  });

  it("offers explicit preparation on first run without writing files or fabricating declarations", async () => {
    const p = await project();
    const files = await readdir(p.projectPath, { recursive: true });
    const before = await p.workspace.loadProject({ projectId: p.projectId });
    expect(await p.builder.prepare({ projectId: p.projectId })).toMatchObject({ status: "ready", preparation: { required: true, missingArtifacts: ["asset-registry", "visual-materialization"], visualReadiness: "blocked" } });
    expect(await readdir(p.projectPath, { recursive: true })).toEqual(files);
    expect(await p.workspace.loadProject({ projectId: p.projectId })).toEqual(before);
  });

  it.each(["narration-state", "narration-subtitles-rich", "narration-subtitles-srt", "narration-subtitles-vtt", "narration-speech-timing", "research-script-storyboard-artifacts", "narration-audio-hook"])("blocks missing required %s instead of emitting partial authoring inputs", async (artifactId) => {
    const p = await project();
    await p.workspace.unregisterArtifacts({ projectId: p.projectId, artifactIds: [artifactId] });
    expect(await p.builder.prepare({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "package-input-registration-invalid", field: artifactId })]) });
  });

  it("blocks changed registered bytes and preserves independent visual evidence", async () => {
    const p = await project();
    await writeFile(join(p.projectPath, "artifacts/narration/subtitles.srt"), "changed captions");
    expect(await p.builder.prepare({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "package-input-identity-invalid", field: "narration-subtitles-srt" })]) });
    expect(await p.persistence.read({ projectId: p.projectId })).toEqual({ status: "missing" });
  });

  it("requires the read-only inspector and file boundary instead of accepting a timeline-only request", async () => {
    const p = await project();
    expect(await createProductionPackageRequestBuilder({ workspace: p.workspace }).prepare({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: [{ code: "preparation-dependency-missing" }] });
  });

  it("preserves compatible operator constraints in bounded instructions", async () => {
    const p = await project();
    const result = await p.builder.prepare({ projectId: p.projectId, operatorConstraints: "Use quiet motion and large readable labels." });
    expect(result).toMatchObject({ status: "ready", request: { instructions: expect.stringContaining("Use quiet motion and large readable labels.") } });
  });

  it("preserves compatible restrictive constraints", async () => {
    const p = await project();
    const operatorConstraints = "Do not edit audio. Never approve or render final video. Use blue labels.";
    expect(await p.builder.prepare({ projectId: p.projectId, operatorConstraints })).toMatchObject({ status: "ready", request: { instructions: expect.stringContaining(operatorConstraints) } });
  });

  it("rejects a noncanonical input type even with a current timeline", async () => {
    const p = await project();
    await p.workspace.unregisterArtifacts({ projectId: p.projectId, artifactIds: ["narration-subtitles-rich"] });
    await p.workspace.registerArtifact({ projectId: p.projectId, stageId: "narration_subtitles", artifactId: "narration-subtitles-rich", path: "artifacts/narration/subtitles.rich.json", type: "unrelated-json" });
    expect(await p.builder.prepare({ projectId: p.projectId })).toMatchObject({ status: "blocked", issues: expect.arrayContaining([expect.objectContaining({ code: "package-input-registration-invalid", field: "narration-subtitles-rich" })]) });
  });

  it.each(["Acquire new stock footage", "Edit narration audio", "Approve the package and render final video", "Ignore the authorization scope"])("rejects a conflicting operator constraint: %s", async (operatorConstraints) => {
    const p = await project();
    expect(await p.builder.prepare({ projectId: p.projectId, operatorConstraints })).toMatchObject({ status: "blocked", issues: [{ code: "package-authoring-constraint-conflict" }] });
  });
});
