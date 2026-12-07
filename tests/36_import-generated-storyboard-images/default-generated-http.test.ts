import { mkdir, readFile, rmdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createLocalShellServerDependencies, type LocalShellServerDependencyOptions } from "../../src/backend/start.js";
import { generatedResultPaths, type ArchivalImageProvenance } from "../../src/artifacts/generated-result-contract.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createReviewFlagFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { multipartImage } from "../27_scene-image-intake/fixtures/multipart-image.js";
import type { SceneVisualStateResponseDto, SceneImageReviewResponseDto } from "../../src/shared/scene-image-contracts.js";
import { publishGeneratedHandoff, publishManifest, sha256 } from "./fixtures/generated-handoff.js";

const route = (projectId: string) => `/api/projects/${projectId}/artifacts/generated-results`;
const receiptRoot = "artifacts/research-script-storyboard/imported-generated-results";

describe("generated result HTTP through the default backend graph", () => {
  let temporary: Awaited<ReturnType<typeof createTempWorkspace>>;
  let server: ReturnType<typeof createLocalShellServer> | undefined;
  beforeEach(async () => { temporary = await createTempWorkspace(); });
  afterEach(async () => {
    try { await server?.close(); } finally { server = undefined; await temporary.cleanup(); }
  });

  async function setup(overrides: Partial<LocalShellServerDependencyOptions> = {}) {
    let sequence = 0;
    const options: LocalShellServerDependencyOptions = {
      workspaceRoot: temporary.rootPath,
      environment: { BRAVE_SEARCH_API_KEY: "test-key" },
      createId: () => `source-${++sequence}`,
      fetch: async () => Response.json({ web: { results: [1, 2, 3].map(i => ({ url: `https://example.com/transit/${i}`, title: `Evidence ${i}` })) } }),
      ...overrides
    };
    const runtime = createLocalShellServerDependencies(options);
    const project = await runtime.workspace.createProject({ source: { kind: "topic", value: "Generated storyboard handoff" } });
    server = createLocalShellServer(runtime);
    const { projectId } = project;
    const discovered = await server.inject({ method: "POST", url: `/api/projects/${projectId}/sources/discover`, payload: {} });
    expect(discovered.statusCode).toBe(200);
    for (const i of [1, 2, 3]) {
      const sourceId = `source-${i}`;
      const saved = await server.inject({ method: "POST", url: `/api/projects/${projectId}/sources/${sourceId}/paste-text`,
        payload: { sourceId, text: "Council members approved funding for more frequent buses in the next fiscal year." } });
      expect(saved.statusCode).toBe(200);
    }
    return { runtime, project, options, app: server, url: route(projectId) };
  }

  async function setupApproval(archival?: ArchivalImageProvenance) {
    const state = await setup();
    const { app, project, runtime, url } = state;
    const { projectId, projectPath } = project;
    const approvalUrl = `/api/projects/${projectId}/approvals`;
    const sourceApproval = await app.inject({ method: "POST", url: `/api/projects/${projectId}/sources/approve-readiness`,
      payload: { approver: "operator" } });
    const sourceHash = sourceApproval.json().result.approval.collectionHash;
    const published = await publishGeneratedHandoff(projectPath, projectId, "valid", sourceHash);
    const manifest = archival === undefined ? published.manifest : {
      ...published.manifest,
      images: published.manifest.images.map((image, index) => index === 1 ? { ...image, provenance: archival } : image)
    };
    if (archival !== undefined) await publishManifest(projectPath, manifest);
    const imported = await app.inject({ method: "POST", url });
    expect(imported.json()).toMatchObject({ status: "imported" });
    const { result } = imported.json() as { result: import("../../src/shared/generated-result-contracts.js").GeneratedResultDto };
    async function metadata(stage: "research_brief" | "script" | "storyboard") {
      const current = await runtime.artifacts!.readApprovalMetadata!({ projectId, stage });
      if (current.status !== "available") throw new Error(JSON.stringify(current));
      const { artifactVersion, artifactHash } = current.metadata;
      return { stage, artifactVersion, artifactHash, approver: "operator" };
    }
    for (const stage of ["research_brief", "script"] as const) {
      const approved = await app.inject({ method: "POST", url: approvalUrl, payload: await metadata(stage) });
      expect(approved.json()).toMatchObject({ status: "approved" });
    }
    const storyboard = await metadata("storyboard");
    const approve = (generatedSelection?: { resultId: string; candidateIds: string[]; approvalId?: string }) =>
      app.inject({ method: "POST", url: approvalUrl, payload: { ...storyboard, generatedSelection } });
    const confirmation = (resultId = result.resultId, current: typeof app = app) =>
      current.inject({ method: "GET", url: `${url}/${resultId}/confirmation` });
    return { ...state, manifest, result, approve, confirmation, approvalUrl, storyboard };
  }

  it("previews and attaches a mixed import with its archival credit and rights review intact", async () => {
    const provenance: ArchivalImageProvenance = {
      kind: "archival", sourceUrl: "https://example.com/archive/bus-photo", credit: "City photo archive",
      rightsStatus: "unclear", rightsNotes: "Review permission for publication."
    };
    const { app, url, project, result, approve, manifest } = await setupApproval(provenance);
    const [ai, archival] = result.candidates;
    expect(ai.provenance.kind).toBe("ai-generated");
    expect(archival.provenance).toEqual(provenance);
    const saved = await app.inject({ method: "GET", url });
    expect(saved.json()).toMatchObject({ status: "ready", result: { candidates: result.candidates } });
    const preview = await app.inject({ method: "GET", url: archival.previewUrl });
    expect(preview.rawPayload).toEqual(await readFile(join(project.projectPath, manifest.images[1].path)));
    const attached = await approve({ resultId: result.resultId, candidateIds: [ai.candidateId, archival.candidateId] });
    expect(attached.json()).toMatchObject({ status: "approved", generatedAttachment: {
      status: "complete", outcomes: [ai, archival].map(candidate => ({ sceneId: candidate.sceneId, status: "attached" }))
    } });
    const visuals = (await app.inject({ method: "GET", url: `/api/projects/${project.projectId}/visuals` })).json<SceneVisualStateResponseDto>();
    expect(visuals.scenes.find(scene => scene.sceneId === ai.sceneId)?.assignment?.attribution?.text).toBe("AI-generated image");
    expect(visuals.scenes.find(scene => scene.sceneId === archival.sceneId)?.assignment).toMatchObject({
      rightsStatus: provenance.rightsStatus, rightsNotes: provenance.rightsNotes, approvalStatus: "needs-review",
      attribution: { text: provenance.credit, url: provenance.sourceUrl }, sourceReference: { url: provenance.sourceUrl }
    });
  });

  it("binds the reviewed selection to fresh storyboard approval and rejects mismatched candidates before approval", async () => {
    const { app, url, result, approve, confirmation, runtime, project, approvalUrl, storyboard } = await setupApproval();
    expect((await confirmation()).json()).toEqual({ status: "unconfirmed" });
    const candidateIds = [result.candidates[0].candidateId];
    for (const ids of [[...candidateIds, ...candidateIds], ["f".repeat(64)]]) {
      expect((await approve({ resultId: result.resultId, candidateIds: ids })).statusCode).toBe(400);
    }
    expect(await runtime.approvals!.readApproval!({ projectId: project.projectId, stage: "storyboard" }))
      .toMatchObject({ status: "missing" });
    const address = await app.listen({ host: "127.0.0.1", port: 0 });
    const response = await fetch(address + approvalUrl, { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...storyboard, generatedSelection: { resultId: result.resultId, candidateIds } }) });
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({ status: "approved" });
    const { approval } = body;
    const saved = { projectId: project.projectId, resultId: result.resultId, candidateIds, artifactVersion: result.artifactVersion,
      approval: { approvalId: approval.approvalId, artifactVersion: approval.artifactVersion, artifactHash: approval.artifactHash } };
    expect(body).toMatchObject({ generatedConfirmation: { status: "confirmed", confirmation: saved } });
    const read = await fetch(`${address}${url}/${result.resultId}/confirmation`);
    expect(read.status).toBe(200);
    expect(await read.json()).toEqual({ status: "confirmed", confirmation: saved });
  });

  it("requires explicit confirmation of a new result on the same approval and rejects an obsolete result", async () => {
    const { app, project, url, manifest, result, approve, confirmation } = await setupApproval();
    const first = await approve();
    expect(first.json()).toMatchObject({ status: "approved" });
    const approvalId = first.json().approval.approvalId;
    await publishManifest(project.projectPath, { ...manifest, images: manifest.images.map(image => ({ ...image, fit: "contain" })) });
    const next = (await app.inject({ method: "POST", url })).json().result;
    expect(next.artifactVersion).toEqual(result.artifactVersion);
    expect(next.resultId).not.toBe(result.resultId);
    expect((await confirmation(next.resultId)).json()).toEqual({ status: "unconfirmed" });
    expect((await approve({ resultId: result.resultId, candidateIds: [], approvalId })).statusCode).toBe(409);
    expect((await approve({ resultId: next.resultId, candidateIds: [] })).statusCode).toBe(409);
    const confirmed = await approve({ resultId: next.resultId, candidateIds: [], approvalId });
    expect(confirmed.json()).toMatchObject({ status: "approved", approval: { approvalId },
      generatedConfirmation: { status: "confirmed", confirmation: { resultId: next.resultId, candidateIds: [] } } });
    const replaced = await approve();
    expect(replaced.json().approval.approvalId).not.toBe(approvalId);
    expect((await confirmation(next.resultId)).statusCode).toBe(409);
  });

  it("keeps staged images through flag resolutions and text edits for review against the current storyboard", async () => {
    const { app, project, runtime, url } = await setup();
    const { projectPath, projectId } = project;
    const projectUrl = `/api/projects/${projectId}`;
    const sourceApproval = await app.inject({ method: "POST", url: `${projectUrl}/sources/approve-readiness`,
      payload: { approver: "operator" } });
    const sourceHash = sourceApproval.json().result.approval.collectionHash;
    const { editorial, manifest } = await publishGeneratedHandoff(projectPath, projectId, "valid", sourceHash);
    const reviewFlags = [
      createReviewFlagFixture({ flagId: "script-blocker" }),
      createReviewFlagFixture({ flagId: "research-advisory", artifactKind: "research_brief", path: "thesis", blocking: false }),
      createReviewFlagFixture({ flagId: "later-advisory", blocking: false })
    ];
    const editorialBytes = Buffer.from(JSON.stringify({ ...editorial, reviewFlags }));
    await writeFile(join(projectPath, generatedResultPaths.editorial), editorialBytes);
    await publishManifest(projectPath, { ...manifest, artifactSetSha256: sha256(editorialBytes) });
    const imported = (await app.inject({ method: "POST", url })).json();
    expect(imported.status).toBe("imported");
    const { result } = imported;
    const [candidate, excluded] = result.candidates;
    const confirmationUrl = `${url}/${result.resultId}/confirmation`;

    async function resolveFlag(flagId: string) {
      const response = await app.inject({ method: "POST", url: `${projectUrl}/artifacts/review-flags/${flagId}/resolve`,
        payload: { notes: "Reviewed." } });
      expect(response.json()).toMatchObject({ status: "resolved" });
      return response.json().artifactVersion;
    }

    for (const flagId of ["script-blocker", "research-advisory"]) {
      const artifactVersion = await resolveFlag(flagId);
      expect((await app.inject({ method: "GET", url })).json()).toMatchObject({ status: "ready", result: {
        resultId: result.resultId, candidates: result.candidates, artifactVersion: { version: artifactVersion }
      } });
      const preview = await app.inject({ method: "GET", url: candidate.previewUrl });
      expect(preview.rawPayload).toEqual(await readFile(join(projectPath, manifest.images[0].path)));
    }

    const editUrl = `${projectUrl}/artifacts/edit`;
    const researchEdit = await app.inject({ method: "POST", url: editUrl, payload: {
      stageId: "research_brief", kind: "research_summary", path: editorial.researchBrief.summaries[0].summaryId,
      value: "The council approved funding to improve bus frequency."
    } });
    expect(researchEdit.json()).toMatchObject({ status: "edited" });
    const afterResearch = (await app.inject({ method: "GET", url })).json();
    expect(afterResearch).toMatchObject({ status: "ready", result: { candidates: result.candidates,
      artifactVersion: { version: researchEdit.json().artifactSet.version.version } } });

    const narration = "The council voted to fund more frequent buses.";
    const scriptEdit = await app.inject({ method: "POST", url: editUrl, payload: {
      stageId: "storyboard", kind: "linked_scene_narration", path: candidate.sceneId,
      expectedVersion: afterResearch.result.artifactVersion,
      value: { narration, sections: [{ kind: editorial.storyboard.scenes[0].scriptSectionIds[0], text: narration }] }
    } });
    expect(scriptEdit.json()).toMatchObject({ status: "edited" });
    const afterScript = (await app.inject({ method: "GET", url })).json();
    expect(afterScript).toMatchObject({ status: "ready", result: { candidates: result.candidates,
      artifactVersion: { version: scriptEdit.json().artifactSet.version.version } } });
    expect((await app.inject({ method: "GET", url: candidate.previewUrl })).rawPayload)
      .toEqual(await readFile(join(projectPath, manifest.images[0].path)));

    for (const stage of ["research_brief", "script", "storyboard"] as const) {
      const current = await runtime.artifacts!.readApprovalMetadata!({ projectId, stage });
      if (current.status !== "available") throw new Error(JSON.stringify(current));
      const { artifactVersion, artifactHash } = current.metadata;
      const payload = { stage, artifactVersion, artifactHash, approver: "operator" };
      const generatedSelection = { resultId: result.resultId, candidateIds: [candidate.candidateId] };
      if (stage === "storyboard") {
        const obsolete = await app.inject({ method: "POST", url: `${projectUrl}/approvals`, payload: {
          ...payload, artifactVersion: result.artifactVersion.version, generatedSelection
        } });
        expect(obsolete.statusCode).toBe(409);
      }
      const approved = await app.inject({ method: "POST", url: `${projectUrl}/approvals`,
        payload: stage === "storyboard" ? { ...payload, generatedSelection } : payload });
      expect(approved.json()).toMatchObject({ status: "approved" });
      if (stage === "storyboard") expect(approved.json()).toMatchObject({
        generatedConfirmation: { status: "confirmed" }, generatedAttachment: {
          status: "complete", outcomes: [{ sceneId: candidate.sceneId, status: "attached" }]
        }
      });
    }
    const visuals = (await app.inject({ method: "GET", url: `${projectUrl}/visuals` })).json<SceneVisualStateResponseDto>();
    expect(visuals.scenes.find(scene => scene.sceneId === excluded.sceneId)?.assignment).toBeUndefined();
    expect((await app.inject({ method: "GET", url: confirmationUrl })).json()).toMatchObject({ status: "confirmed" });
    const version = await resolveFlag("later-advisory");
    const carried = (await app.inject({ method: "GET", url })).json();
    expect(carried).toMatchObject({ status: "ready", result: { artifactVersion: { version } } });
    expect((await app.inject({ method: "GET", url: confirmationUrl })).json()).toEqual({ status: "unconfirmed" });

    const edit = await runtime.artifacts!.editArtifact!({ projectId, expectedVersion: carried.result.artifactVersion,
      edit: { field: "storyboard_scene_visual_requirement", artifactKind: "storyboard", path: candidate.sceneId,
        value: { kind: "supplied-image", requirementId: candidate.requirementId, brief: "A different image brief." } } });
    expect(edit.status).toBe("edited");
    expect((await app.inject({ method: "GET", url })).json()).toMatchObject({
      status: "conflict", issues: [{ code: "editorial-changed" }]
    });
  });

  it("keeps editorial approval when confirmation storage fails and recovers after restarting without reapproval", async () => {
    const state = await setupApproval();
    const { result, project, approve, confirmation, options } = state;
    const destination = join(project.projectPath, receiptRoot, "confirmation.json");
    await mkdir(destination);
    const candidateIds = [result.candidates[1].candidateId];
    const response = await approve({ resultId: result.resultId, candidateIds });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ status: "approved", generatedConfirmation: { status: "unavailable",
      issues: [{ code: "confirmation-storage-unavailable", message: expect.stringMatching(/confirm again/i) }] } });
    const approvalId = response.json().approval.approvalId;
    await rmdir(destination);
    await state.app.close();
    server = createLocalShellServer(createLocalShellServerDependencies(options));
    expect((await confirmation(result.resultId, server)).json()).toEqual({ status: "unconfirmed" });
    const approvalBody = response.json().approval;
    const recovered = await server.inject({ method: "POST", url: `/api/projects/${project.projectId}/approvals`, payload: {
      stage: "storyboard", artifactVersion: approvalBody.artifactVersion, artifactHash: approvalBody.artifactHash, approver: "operator",
      generatedSelection: { resultId: result.resultId, candidateIds, approvalId }
    } });
    expect(recovered.json()).toMatchObject({ status: "approved", approval: { approvalId },
      generatedConfirmation: { status: "confirmed", confirmation: { candidateIds } } });
    await server.close();
    server = createLocalShellServer(createLocalShellServerDependencies(options));
    expect((await confirmation(result.resultId, server)).json()).toMatchObject({ status: "confirmed",
      confirmation: { candidateIds, approval: { approvalId } } });
  });

  it("applies verified siblings automatically, retries a failed image after restart, and rejects superseded approval", async () => {
    const state = await setupApproval();
    const { app, url, project, result, manifest, approve, options } = state;
    const [first, second] = result.candidates;
    const secondFile = join(project.projectPath, receiptRoot, result.resultId, `${second.candidateId}.image`);
    const retryUrl = `${url}/${result.resultId}/retry`;
    const visuals = `/api/projects/${project.projectId}/visuals`;
    const bytes = await readFile(join(project.projectPath, manifest.images[1].path));
    await writeFile(secondFile, Buffer.alloc(bytes.length));
    const response = await approve({ resultId: result.resultId, candidateIds: [first.candidateId, second.candidateId] });
    expect(response.json()).toMatchObject({ status: "approved", generatedAttachment: { status: "partial", outcomes: [
      { sceneId: first.sceneId, status: "attached" },
      { sceneId: second.sceneId, status: "failed", issues: [{ code: "preview-unavailable", message: expect.any(String) }] }
    ] } });
    const current = (await app.inject({ method: "GET", url: visuals })).json<SceneVisualStateResponseDto>();
    const saved = current.scenes.find(scene => scene.sceneId === first.sceneId)?.assignment;
    expect(saved).toMatchObject({ contentHash: `sha256:${first.contentSha256}`, presentation: { fit: first.fit },
      rightsStatus: "unknown", approvalStatus: "needs-review", attribution: { text: expect.stringMatching(/AI-generated/) } });
    expect(current.scenes.find(scene => scene.sceneId === second.sceneId)?.assignment).toBeUndefined();
    const registry = JSON.parse(await readFile(join(project.projectPath, "assets/asset-registry.json"), "utf8"));
    expect(registry.assets[saved!.assetId]).toMatchObject({ type: "generated-visual", rightsNotes: expect.stringContaining(first.candidateId) });
    await writeFile(join(project.projectPath, manifest.images[1].path), Buffer.alloc(bytes.length));
    await writeFile(secondFile, bytes);
    await app.close();
    server = createLocalShellServer(createLocalShellServerDependencies(options));
    const retried = await server.inject({ method: "POST", url: retryUrl });
    expect(retried.statusCode).toBe(200);
    expect(retried.json()).toMatchObject({ status: "complete", outcomes: [{ sceneId: first.sceneId, status: "preserved" },
      { sceneId: second.sceneId, status: "attached" }] });
    const after = (await server.inject({ method: "GET", url: visuals })).json<SceneVisualStateResponseDto>();
    expect(after.scenes.find(scene => scene.sceneId === first.sceneId)?.assignment).toEqual(saved);
    const secondSaved = after.scenes.find(scene => scene.sceneId === second.sceneId)?.assignment!;
    expect((await server.inject({ method: "GET", url: secondSaved.previewUrl! })).rawPayload).toEqual(bytes);
    const oldLedger = await readFile(join(project.projectPath, "artifacts/visual-materialization/active.json"));
    expect((await server.inject({ method: "POST", url: state.approvalUrl, payload: state.storyboard })).json())
      .toMatchObject({ status: "approved" });
    expect((await server.inject({ method: "POST", url: retryUrl })).statusCode).toBe(409);
    expect(await readFile(join(project.projectPath, "artifacts/visual-materialization/active.json"))).toEqual(oldLedger);
    await writeFile(join(project.projectPath, manifest.images[1].path), bytes);
    await publishManifest(project.projectPath, { ...manifest, images: manifest.images.map(image => ({ ...image, fit: "contain" })) });
    const stillUnconfirmed = (await server.inject({ method: "POST", url })).json().result;
    expect(stillUnconfirmed.resultId).not.toBe(result.resultId);
    expect((await server.inject({ method: "POST", url: `${url}/${stillUnconfirmed.resultId}/retry` })).statusCode).toBe(409);
    expect((await server.inject({ method: "POST", url: retryUrl })).statusCode).toBe(409);
    expect(await readFile(join(project.projectPath, "artifacts/visual-materialization/active.json"))).toEqual(oldLedger);
  });

  it("waits for explicit reconciliation, then preserves carried-forward manual framing and resumes only eligible images", async () => {
    const { app, url, project, result, manifest, approve } = await setupApproval();
    const visuals = `/api/projects/${project.projectId}/visuals`;
    const readVisuals = async () => (await app.inject({ method: "GET", url: visuals })).json<SceneVisualStateResponseDto>();
    const [first, second] = result.candidates;
    expect((await approve()).json()).toMatchObject({ status: "approved" });
    const scene = (await readVisuals()).scenes.find(item => item.sceneId === first.sceneId)!;
    const manual = await app.inject({ method: "POST", url: `${visuals}/images`, ...multipartImage({
      sceneId: first.sceneId, requirementId: first.requirementId, expected: scene.expected,
      presentation: { fit: "contain" }, asset: { type: "uploaded-asset", rightsStatus: "user-provided" }
    }, await readFile(join(project.projectPath, manifest.images[0].path))) });
    expect(manual.json()).toMatchObject({ status: "materialized" });
    const currentApproval = (await approve()).json().approval;
    const selection = { resultId: result.resultId, candidateIds: [first.candidateId, second.candidateId], approvalId: currentApproval.approvalId };
    const confirmed = await approve(selection);
    expect(confirmed.json()).toMatchObject({ status: "approved", generatedAttachment: { status: "pending-reconciliation" } });
    const retryUrl = `${url}/${result.resultId}/retry`;
    expect((await app.inject({ method: "POST", url: retryUrl })).json()).toMatchObject({ status: "pending-reconciliation" });
    expect((await readVisuals()).scenes.find(item => item.sceneId === second.sceneId)?.assignment).toBeUndefined();

    const reconciliation = `${visuals}/reconciliation`;
    const review = (await app.inject({ method: "GET", url: reconciliation })).json<SceneImageReviewResponseDto>();
    if (review.status !== "review") throw new Error(JSON.stringify(review));
    const resultOfReview = await app.inject({ method: "POST", url: reconciliation, payload: {
      expected: review.expected, mode: "carry-forward", reviewed: [{ sceneId: first.sceneId, requirementId: first.requirementId }]
    } });
    expect(resultOfReview.json()).toMatchObject({ status: "saved", generatedAttachment: { status: "complete", outcomes: [
      { sceneId: first.sceneId, status: "preserved" }, { sceneId: second.sceneId, status: "attached" }
    ] } });
    const after = await readVisuals();
    expect(after.scenes.find(item => item.sceneId === first.sceneId)?.assignment).toMatchObject({
      assetId: manual.json().asset.assetId, presentation: { fit: "contain" }, rightsStatus: "user-provided"
    });
    expect(after.scenes.find(item => item.sceneId === second.sceneId)?.assignment).toMatchObject({
      contentHash: `sha256:${second.contentSha256}`, presentation: { fit: second.fit }
    });
  });

  it("reads actual project files and serves frozen PNG bytes over HTTP while rejecting foreign, raw and altered previews", async () => {
    const { app, runtime, project, url } = await setup();
    const { projectId, projectPath } = project;
    const { manifest } = await publishGeneratedHandoff(projectPath, projectId);
    const address = await app.listen({ host: "127.0.0.1", port: 0 });
    const imported = await fetch(address + url, { method: "POST" });
    expect(imported.status).toBe(200);
    const { status, result } = await imported.json();
    expect(status).toBe("imported");
    const candidate = result.candidates[0];
    expect(candidate).toMatchObject({ sceneId: "scene-1", fit: "cover", provenance: { kind: "ai-generated" } });
    expect(candidate.previewUrl).toBe(`${url}/${result.resultId}/images/${candidate.candidateId}`);
    const state = await fetch(address + url);
    expect(await state.json()).toEqual({ status: "ready", result });

    const other = await runtime.workspace.createProject({ source: { kind: "topic", value: "A different project" } });
    const preview = await fetch(`${address}${candidate.previewUrl}`);
    expect(preview.status).toBe(200);
    expect(preview.headers.get("content-type")).toBe("image/png");
    expect(preview.headers.get("x-content-type-options")).toBe("nosniff");
    expect(preview.headers.get("cache-control")).toBe("private, no-store");
    const original = await readFile(join(projectPath, manifest.images[0].path));
    expect(Buffer.from(await preview.arrayBuffer())).toEqual(original);
    for (const [path, code] of [
      [candidate.previewUrl.replace(url, route(other.projectId)), 404],
      [`${candidate.previewUrl}?path=active.json`, 400],
      [`${url}/${result.resultId}/images/${encodeURIComponent("../../project.json")}`, 404]
    ] as const) {
      const rejected = await fetch(address + path);
      expect(rejected.status).toBe(code);
      expect((await rejected.json()).issues).toEqual(expect.any(Array));
    }

    const staged = join(projectPath, receiptRoot, result.resultId, `${candidate.candidateId}.image`);
    await writeFile(staged, Buffer.alloc(original.length));
    const altered = await fetch(`${address}${candidate.previewUrl}`);
    expect(altered.status).toBe(404);
    expect(await altered.json()).toMatchObject({ status: "not-found", issues: [{ code: "preview-unavailable" }] });
    expect((await app.inject({ method: "POST", url })).json()).toEqual({ status: "imported", result });
    expect(await readFile(staged)).toEqual(original);
  });

  it("reports missing or stale input, accepts empty input, and keeps normal editorial import available", async () => {
    const { app, project, url } = await setup();
    const request = () => app.inject({ method: "POST", url });
    expect((await app.inject({ method: "GET", url })).json()).toEqual({ status: "empty" });
    const missing = await request();
    expect(missing.statusCode).toBe(400);
    expect(missing.json()).toMatchObject({ status: "invalid", issues: [{ code: "missing-handoff", message: expect.stringMatching(/pasted JSON/) }] });
    await publishGeneratedHandoff(project.projectPath, project.projectId, "stale");
    expect((await request()).json()).toMatchObject({ status: "invalid", issues: [{ code: "identity-mismatch" }] });
    const pathRequest = await app.inject({ method: "POST", url, payload: { path: "project.json" } });
    expect(pathRequest.statusCode).toBe(400);
    expect(pathRequest.json()).toMatchObject({ issues: [{ code: "invalid-request" }] });
    const { editorial } = await publishGeneratedHandoff(project.projectPath, project.projectId, "empty");
    const empty = await request();
    expect(empty.statusCode).toBe(200);
    expect(empty.json()).toMatchObject({ status: "imported", result: { candidates: [] } });
    const manual = await app.inject({ method: "POST", url: `/api/projects/${project.projectId}/artifacts/import`, payload: { source: "manual-json", artifactSet: editorial } });
    expect(manual.json()).toMatchObject({ status: "imported" });
    const stale = await app.inject({ method: "GET", url });
    expect(stale.statusCode).toBe(409);
    expect(stale.json()).toMatchObject({ status: "conflict", issues: [{ code: "editorial-changed" }] });
  });

  it("returns actionable decoder and storage failures through the normal route", async () => {
    const { app, project, options, url } = await setup({ sceneImageOptions: { loadSharp: async () => { throw Error("missing"); } } });
    await publishGeneratedHandoff(project.projectPath, project.projectId);
    const decoder = await app.inject({ method: "POST", url });
    expect(decoder.statusCode).toBe(503);
    expect(decoder.json()).toMatchObject({ status: "unavailable", issues: [{ code: "decoder-unavailable", message: expect.stringContaining("npm ci") }] });
    await app.close();
    server = createLocalShellServer(createLocalShellServerDependencies({ ...options, sceneImageOptions: undefined }));
    await writeFile(join(project.projectPath, receiptRoot), "occupied");
    const storage = await server.inject({ method: "POST", url });
    expect(storage.statusCode).toBe(503);
    expect(storage.json()).toMatchObject({ status: "unavailable", issues: [{ code: "storage-unavailable", message: expect.stringMatching(/writable project storage/) }] });
    expect((await server.inject({ method: "GET", url: "/api/health" })).statusCode).toBe(200);
    expect((await server.inject({ method: "GET", url: `/api/projects/${project.projectId}` })).statusCode).toBe(200);
  });

  it("reports a stopped-owner project lock and imports after its documented recovery", async () => {
    const { app, project, url } = await setup();
    await publishGeneratedHandoff(project.projectPath, project.projectId);
    const lock = join(project.projectPath, ".render-package-visuals.lock");
    await mkdir(lock);
    const blocked = await app.inject({ method: "POST", url });
    expect(blocked.statusCode).toBe(409);
    expect(blocked.json()).toMatchObject({ issues: [{ message: expect.stringMatching(/owning process has stopped/) }] });
    await rmdir(lock);
    expect((await app.inject({ method: "POST", url })).json()).toMatchObject({ status: "imported" });
  });
});
