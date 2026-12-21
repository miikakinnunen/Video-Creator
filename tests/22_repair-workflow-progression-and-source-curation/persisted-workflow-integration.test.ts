/** Exercises default domain wiring and persistence; only external search/speech/alignment are deterministic. */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { createLocalShellServer } from "../../src/backend/index.js";
import { createLocalShellServerDependencies, type LocalShellServerDependencyOptions } from "../../src/backend/start.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import type { ShellArtifactSummaryDto, ShellStageId, ShellSourceWorkflowReadModelDto } from "../../src/shared/index.js";
import type { NarrationProviderFactory } from "../../src/narration/narration-subtitle-service.js";
import type { SpeechTimingAdapter } from "../../src/narration/speech-alignment-adapter.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture, createReviewFlagFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";

// The speech boundary returns real PCM fixtures, not a claim that a model ran.
const narrationProviderFactory: NarrationProviderFactory = {
  async create(providerId) {
    return { providerId, async generateSegment(input) {
      const durationSeconds = Math.max(3, Math.ceil(input.text.split(/\s+/).length / 2));
      const sampleRate = 24_000;
      const audio = Buffer.alloc(44 + durationSeconds * sampleRate * 2);
      audio.write("RIFF", 0); audio.writeUInt32LE(audio.length - 8, 4); audio.write("WAVEfmt ", 8);
      audio.writeUInt32LE(16, 16); audio.writeUInt16LE(1, 20); audio.writeUInt16LE(1, 22);
      audio.writeUInt32LE(sampleRate, 24); audio.writeUInt32LE(sampleRate * 2, 28);
      audio.writeUInt16LE(2, 32); audio.writeUInt16LE(16, 34); audio.write("data", 36); audio.writeUInt32LE(audio.length - 44, 40);
      const audioArtifactRef = `artifacts/narration/audio/${input.segmentId}.wav`;
      await mkdir(dirname(join(input.projectPath, audioArtifactRef)), { recursive: true });
      await writeFile(join(input.projectPath, audioArtifactRef), audio);
      return { status: "generated", providerId, audioArtifactRef, durationSeconds, timingQuality: "exact", warnings: [],
        providerMetadata: { schemaVersion: 1, id: providerId, version: "pcm-test-fixture" },
        media: { kind: "verified-audio", artifactRef: audioArtifactRef, durationSeconds,
          container: "wav", codec: "pcm_s16le", sampleRate, channels: 1, byteSize: audio.length } };
    } };
  }
};
const speechTimingAdapter: SpeechTimingAdapter = {
  async align(input) {
    const words = input.approvedText.trim().split(/\s+/);
    return { status: "aligned", segment: { segmentId: input.segmentId, audioArtifactRef: input.audioArtifactRef,
      inputAudioHash: input.inputAudioHash, durationSeconds: input.durationSeconds,
      phrases: [{ phraseId: `${input.segmentId}-phrase`, text: input.approvedText, startSeconds: 0,
        endSeconds: input.durationSeconds, confidence: 1, provenance: "forced-aligned",
        words: words.map((text, index) => ({ wordId: `${input.segmentId}-word-${index}`, text,
          startSeconds: index * input.durationSeconds / words.length,
          endSeconds: (index + 1) * input.durationSeconds / words.length,
          confidence: 1, provenance: "forced-aligned" })) }] } };
  }
};

it("curates discovered sources and progresses persisted editorial and narration state across dependency-graph restarts", async () => {
  const temporary = await createTempWorkspace();
  let sequence = 0;
  let searchRequests = 0;
  const options: LocalShellServerDependencyOptions = {
    workspaceRoot: temporary.rootPath, environment: { BRAVE_SEARCH_API_KEY: "test-search-key" }, createId: () => `source-${++sequence}`,
    narrationProviderFactory, speechTimingAdapter,
    fetch: async (url) => {
      expect(String(url)).toContain("api.search.brave.com/res/v1/web/search");
      searchRequests++;
      return Response.json({ web: { results: [1, 2, 3, 4].map((index) => ({ url: `https://example.com/transit/${index}`, title: `Evidence ${index}` })) } });
    }
  };
  let server = createLocalShellServer(createLocalShellServerDependencies(options));
  const statuses: number[] = [];
  const client = createShellApiClient({ fetch: async (url, init) => {
    const response = await server.inject({ method: (init?.method ?? "GET") as "GET" | "POST", url,
      ...(init?.body === undefined ? {} : { payload: String(init.body), headers: { "content-type": "application/json" } }) });
    statuses.push(response.statusCode);
    return new Response(response.body, { status: response.statusCode, headers: { "content-type": "application/json" } });
  } });
  async function restart() {
    await server.close();
    server = createLocalShellServer(createLocalShellServerDependencies(options));
  }
  async function assertStage(projectId: string, stageId: ShellStageId) {
    const dashboard = await client.openProject(projectId);
    expect(dashboard).toMatchObject({ selectedStage: stageId, project: { lastValidStage: stageId } });
    expect(await client.resumeProject(projectId, {})).toMatchObject({ stageId });
    expect(await client.readReadiness(projectId)).toMatchObject({ readiness: dashboard.readiness });
    expect((await client.listProjects()).projects.find((project) => project.projectId === projectId)).toEqual(dashboard.project);
    return dashboard;
  }
  try {
    const { project } = await client.createProject({ source: { kind: "topic", value: "Transit recovery regression" } });
    const projectId = project.projectId;
    await client.discoverSources(projectId, {});
    const discovered = await client.readSourceIssues(projectId) as Extract<ShellSourceWorkflowReadModelDto, { status: "ready" }>;
    expect(discovered.sources).toHaveLength(4);
    for (const index of [1, 2, 3]) {
      await client.pasteSourceText(projectId, `source-${index}`, "Council members approved a transit budget, increasing frequency and maintenance for core bus routes in the next fiscal year.");
    }
    await client.approveSourceReadiness(projectId, { approver: "operator" });
    const before = await client.readSourceIssues(projectId) as Extract<ShellSourceWorkflowReadModelDto, { status: "ready" }>;
    expect(await client.removeSource(projectId, "source-4")).toMatchObject({ status: "updated", source: { sourceId: "source-4", status: "removed", origin: { kind: "provider" } } });
    const removed = await client.readSourceIssues(projectId) as Extract<ShellSourceWorkflowReadModelDto, { status: "ready" }>;
    expect(removed).toMatchObject({ approval: { status: "stale" }, readiness: { pendingCount: 0, activeSourceIds: ["source-1", "source-2", "source-3"] } });
    expect(removed.sources.slice(0, 3)).toEqual(before.sources.slice(0, 3));
    await restart();
    expect(await client.readSourceIssues(projectId)).toEqual(removed);
    await client.captureSources(projectId, {});
    expect(searchRequests).toBe(1);
    expect(await client.readSourceIssues(projectId)).toMatchObject({ sources: removed.sources,
      readiness: removed.readiness, approval: { status: "stale" } });
    await assertStage(projectId, "sources");
    const sourceApproval = await client.approveSourceReadiness(projectId, { approver: "operator" });
    const sourceCollectionHash = (sourceApproval.result as { approval: { collectionHash: string } }).approval.collectionHash;
    await assertStage(projectId, "research_brief");
    const fixture = createArtifactSetFixture({ projectId, sourceCollectionHash, reviewFlags: [
      createReviewFlagFixture({ flagId: "wording", artifactKind: "research_brief" }),
      createReviewFlagFixture({ flagId: "grounding", artifactKind: "source_claims_map", kind: "ungrounded_claim" })
    ] });
    // Use a fully spoken script for the complete narration handoff regression.
    const script = { ...fixture.script, sections: fixture.script.sections.map((section) => section.kind === "competing_interpretations"
      ? { ...section, text: "The proposal balances frequent service with maintenance needs.", claimIds: ["claim-1"], absenceReason: undefined } : section) };
    const artifactSet = { ...fixture, script, storyboard: { ...fixture.storyboard, scenes: fixture.storyboard.scenes.map((scene) => ({
      ...scene, scriptSectionIds: script.sections.map((section) => section.kind), narration: script.sections.map((section) => section.text).join(" ")
    })) } };
    const imported = await client.importArtifacts(projectId, { source: "manual-json", artifactSet });
    expect(imported, JSON.stringify(imported)).toMatchObject({ status: "imported" });
    const blocked = await assertStage(projectId, "research_brief");
    expect(blocked.readiness.find((card) => card.stageId === "research_brief")?.status).toBe("blocked");
    await restart();
    await assertStage(projectId, "research_brief");
    const first = await client.resolveReviewFlag!(projectId, "wording", { notes: "Wording verified." });
    expect(first.approvals.find((approval) => approval.stage === "research_brief")?.canApprove).toBe(false);
    const final = await client.resolveReviewFlag!(projectId, "grounding", { notes: "Source evidence verified." });
    expect(final.artifactVersion).toBe(first.artifactVersion + 1);
    expect(final.approvals.find((approval) => approval.stage === "research_brief")?.canApprove).toBe(true);
    await restart();
    const review = await client.readActiveArtifacts(projectId) as { artifacts: ShellArtifactSummaryDto[] };
    expect(review.artifacts[0]?.reviewFlags?.map((flag) => flag.resolution.notes)).toEqual(["Wording verified.", "Source evidence verified."]);
    for (const [stage, next] of [["research_brief", "script"], ["script", "storyboard"], ["storyboard", "narration_subtitles"]] as const) {
      const active = await client.readActiveArtifacts(projectId) as { artifacts: ShellArtifactSummaryDto[] };
      const metadata = active.artifacts.find((artifact) => artifact.stageId === stage)!;
      expect(await client.approveStage(projectId, { stage, artifactVersion: metadata.artifactVersion!, artifactHash: metadata.artifactHash!, approver: "operator" })).toMatchObject({ status: "approved" });
      await assertStage(projectId, next);
      await restart();
      await assertStage(projectId, next);
      expect(await client.readActiveArtifacts(projectId)).toMatchObject({
        approvals: expect.arrayContaining([expect.objectContaining({
          stage, status: "current", artifactVersion: metadata.artifactVersion, artifactHash: metadata.artifactHash
        })])
      });
    }
    expect(await client.generateNarration(projectId)).toMatchObject({ status: "succeeded", stage: { recommendedNextAction: "generate-timing" } });
    expect(await client.generateSubtitleTiming(projectId)).toMatchObject({ status: "succeeded", stage: { recommendedNextAction: "export-subtitles" } });
    expect(await client.exportSubtitles(projectId)).toMatchObject({ status: "succeeded", stage: { recommendedNextAction: "generate-timeline" } });
    const timeline = await client.generateProductionTimeline(projectId);
    expect(timeline).toMatchObject({ status: "succeeded", stage: { recommendedNextAction: "prepare-package" } });
    const ready = await assertStage(projectId, "render");
    expect(ready.readiness.find((card) => card.stageId === "narration_subtitles")?.status).toBe("completed");
    await restart();
    expect((await assertStage(projectId, "render")).readiness).toEqual(ready.readiness);
    const { approvals } = createLocalShellServerDependencies(options);
    expect(await approvals!.invalidateApproval({ projectId, stage: "storyboard",
      reason: "artifact-edited", invalidatedBy: "operator", invalidatedAt: new Date().toISOString(),
      detail: "Review updated storyboard evidence."
    })).toMatchObject({ status: "invalidated" });
    const pacingRecovery = await assertStage(projectId, "storyboard");
    expect(pacingRecovery.readiness.find((card) => card.stageId === "narration_subtitles")).toMatchObject({
      issues: expect.arrayContaining([expect.objectContaining({ code: "stale-storyboard-approval" })]),
      recoveryDestinations: [{ ownerStageId: "storyboard", section: "editorial-approval" }]
    });
    expect(await client.readSourceIssues(projectId)).toMatchObject({ sources: expect.arrayContaining([expect.objectContaining({ sourceId: "source-4", status: "removed" })]) });
    expect(statuses[0]).toBe(201);
    expect(statuses.slice(1).every((status) => status === 200)).toBe(true);
  } finally {
    await server.close();
    await temporary.cleanup();
  }
}, 180_000);
