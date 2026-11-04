/** Disposable default production graph; only external search/speech/alignment are deterministic. */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { createLocalShellServer } from "../../../src/backend/server.js";
import { createLocalShellServerDependencies, type LocalShellServerDependencyOptions } from "../../../src/backend/start.js";
import { createShellApiClient } from "../../../src/frontend/api-client.js";
import type { NarrationProviderFactory } from "../../../src/narration/narration-subtitle-service.js";
import type { SpeechTimingAdapter } from "../../../src/narration/speech-alignment-adapter.js";
import type { ShellArtifactSummaryDto } from "../../../src/shared/index.js";
import type { ProductionWorkflowService } from "../../../src/production-workflow/production-workflow-service.js";
import type { VisualRequirement } from "../../../src/artifacts/index.js";
import { createTempWorkspace } from "../../01_project-workspace-manifest/helpers/temp-workspace.js";
import { createArtifactSetFixture } from "../../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
// The speech boundary returns real PCM fixtures, not a claim that a model ran.
function fixtureNarrationProvider(audible = false): NarrationProviderFactory { return {
  async create(providerId) {
    return { providerId, async generateSegment(input) {
      const durationSeconds = Math.max(3, Math.ceil(input.text.split(/\s+/).length / 2));
      const sampleRate = 24_000;
      const audio = Buffer.alloc(44 + durationSeconds * sampleRate * 2);
      audio.write("RIFF", 0); audio.writeUInt32LE(audio.length - 8, 4); audio.write("WAVEfmt ", 8);
      audio.writeUInt32LE(16, 16); audio.writeUInt16LE(1, 20); audio.writeUInt16LE(1, 22);
      audio.writeUInt32LE(sampleRate, 24); audio.writeUInt32LE(sampleRate * 2, 28);
      audio.writeUInt16LE(2, 32); audio.writeUInt16LE(16, 34); audio.write("data", 36); audio.writeUInt32LE(audio.length - 44, 40);
      // Optional 0.5s marker lies inside aligned speech, preserving verified
      // 0.31s head/tail quiet for default scene pacing at section joins.
      if (audible) for (let sample = Math.round(0.31 * sampleRate); sample < Math.round(0.81 * sampleRate); sample++) {
        audio.writeInt16LE(Math.round(6000 * Math.sin(sample * 2 * Math.PI * 440 / sampleRate)), 44 + sample * 2);
      }
      const audioArtifactRef = `artifacts/narration/audio/${input.segmentId}.wav`;
      await mkdir(dirname(join(input.projectPath, audioArtifactRef)), { recursive: true });
      await writeFile(join(input.projectPath, audioArtifactRef), audio);
      return { status: "generated", providerId, audioArtifactRef, durationSeconds, timingQuality: "exact", warnings: [],
        providerMetadata: { schemaVersion: 1, id: providerId, version: "pcm-test-fixture" },
        media: { kind: "verified-audio", artifactRef: audioArtifactRef, durationSeconds,
          container: "wav", codec: "pcm_s16le", sampleRate, channels: 1, byteSize: audio.length } };
    } };
  }
}; }
const speechTimingAdapter: SpeechTimingAdapter = {
  async align(input) {
    const words = input.approvedText.trim().split(/\s+/);
    return { status: "aligned", segment: { segmentId: input.segmentId, audioArtifactRef: input.audioArtifactRef,
      inputAudioHash: input.inputAudioHash, durationSeconds: input.durationSeconds,
      phrases: [{ phraseId: `${input.segmentId}-phrase`, text: input.approvedText, startSeconds: 0.31,
        endSeconds: input.durationSeconds - 0.31, confidence: 1, provenance: "forced-aligned",
        words: words.map((text, index) => ({ wordId: `${input.segmentId}-word-${index}`, text,
          startSeconds: 0.31 + index * (input.durationSeconds - 0.62) / words.length,
          endSeconds: 0.31 + (index + 1) * (input.durationSeconds - 0.62) / words.length,
          confidence: 1, provenance: "forced-aligned" })) }] } };
  }
};

export async function defaultProject(optionsForFixture: { readonly visualRequirements?: readonly VisualRequirement[]; readonly audibleNarrationFixture?: boolean; readonly hookText?: string } = {}) {
  const temporary = await createTempWorkspace();
  let sequence = 0;
  const options: LocalShellServerDependencyOptions = {
    workspaceRoot: temporary.rootPath, environment: { BRAVE_SEARCH_API_KEY: "test-key" }, createId: () => `source-${++sequence}`,
    narrationProviderFactory: fixtureNarrationProvider(optionsForFixture.audibleNarrationFixture), speechTimingAdapter,
    fetch: async () => Response.json({ web: { results: [1, 2, 3].map((i) => ({ url: `https://example.com/transit/${i}`, title: `Evidence ${i}` })) } })
  };
  let runtime = createLocalShellServerDependencies(options);
  let server = createLocalShellServer(runtime);
  const statuses: number[] = [];
  const client = createShellApiClient({ fetch: async (url, init) => {
    const response = await server.inject({ method: (init?.method ?? "GET") as "GET" | "POST", url,
      ...(init?.body === undefined ? {} : { payload: String(init.body), headers: { "content-type": "application/json" } }) });
    statuses.push(response.statusCode);
    return new Response(response.body, { status: response.statusCode, headers: { "content-type": "application/json" } });
  } });
  const cleanup = async () => { await server.close(); await temporary.cleanup(); };
  try {
    const { project } = await client.createProject({ source: { kind: "topic", value: "Graphics authoring first run" } });
    const projectId = project.projectId;
    await client.discoverSources(projectId, {});
    for (const i of [1, 2, 3]) await client.pasteSourceText(projectId, `source-${i}`, "Council members approved funding for more frequent buses in the next fiscal year.");
    const sourceApproval = await client.approveSourceReadiness(projectId, { approver: "operator" });
    const sourceCollectionHash = (sourceApproval.result as { approval: { collectionHash: string } }).approval.collectionHash;
    const fixture = createArtifactSetFixture({ projectId, sourceCollectionHash });
    const script = { ...fixture.script, sections: fixture.script.sections.map((section) => section.kind === "hook" && optionsForFixture.hookText
      ? { ...section, text: optionsForFixture.hookText }
      : section.kind === "competing_interpretations"
      ? { ...section, text: "The proposal balances frequent service with maintenance needs.", claimIds: ["claim-1"], absenceReason: undefined } : section) };
    const artifactSet = { ...fixture, script, storyboard: { ...fixture.storyboard, scenes: script.sections.map((section, index) => ({
      ...fixture.storyboard.scenes[0], sceneId: `scene-${index + 1}`, order: index + 1,
      scriptSectionIds: [section.kind], narration: section.text,
      startSeconds: index * 2, endSeconds: (index + 1) * 2,
      visualDescription: "Approved original graphic", visualRequirement: optionsForFixture.visualRequirements?.[index] ?? { requirementId: `graphic-${index + 1}`, kind: "generated-graphic" as const, brief: "Approved original graphic" }
    })) } };
    const imported = await client.importArtifacts(projectId, { source: "manual-json", artifactSet });
    if ((imported as { status?: string }).status !== "imported") throw new Error(JSON.stringify(imported));
    for (const stage of ["research_brief", "script", "storyboard"] as const) {
      const active = await client.readActiveArtifacts(projectId) as { artifacts: ShellArtifactSummaryDto[] };
      const metadata = active.artifacts.find((artifact) => artifact.stageId === stage)!;
      const approved = await client.approveStage(projectId, { stage, artifactVersion: metadata.artifactVersion!, artifactHash: metadata.artifactHash!, approver: "operator" });
      if ((approved as { status?: string }).status !== "approved") throw new Error(JSON.stringify(approved));
    }
    for (const action of [client.generateNarration, client.generateSubtitleTiming, client.exportSubtitles, client.generateProductionTimeline]) {
      const result = await action(projectId);
      if (result.status !== "succeeded") throw new Error(JSON.stringify(result));
    }
    const loaded = await runtime.workspace.loadProject!({ projectId });
    if (loaded.status !== "loaded") throw new Error("Project missing");
    return { projectId, projectPath: loaded.snapshot.projectPath, client, statuses, options, cleanup,
      runtime: () => runtime, server: () => server,
      async serveWorkflow(overrides: Partial<ProductionWorkflowService>) {
        await server.close();
        // Closing a server permanently stops its read services. Rebuild them
        // before applying the focused mutation override to the replacement.
        runtime = createLocalShellServerDependencies(options);
        server = createLocalShellServer({ ...runtime, productionWorkflow: { ...runtime.productionWorkflow, ...overrides } });
      },
      async restart() { await server.close(); runtime = createLocalShellServerDependencies(options); server = createLocalShellServer(runtime); }
    };
  } catch (error) { await cleanup(); throw error; }
}
