import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createLocalShellServer } from "../../../src/backend/index.js";
import type { LocalShellServerDependencyOptions } from "../../../src/backend/start.js";
import { createShellApiClient } from "../../../src/frontend/api-client.js";
import { createArtifactSetFixture } from "../../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";

/** Production startup, routes and persistence; only external search/audio/alignment are injected. */
export async function captionShellFixture() {
  const { createLocalShellServerDependencies } = await import("../../../src/backend/start.js");
  const root = await mkdtemp(join(tmpdir(), "caption-mounted-shell-"));
  let sequence = 0;
  let dense = false;
  let audioCalls = 0;
  const duration = Math.round(4.0006 * 24000) / 24000;
  const options: LocalShellServerDependencyOptions = {
    workspaceRoot: root, environment: { BRAVE_SEARCH_API_KEY: "fixture-key" }, createId: () => `source-${++sequence}`,
    fetch: async () => Response.json({ web: { results: [1, 2, 3].map(index => ({ url: `https://example.com/${index}`, title: `Evidence ${index}` })) } }),
    narrationProviderFactory: { async create(providerId) { return { providerId, async generateSegment(input) {
      audioCalls++;
      const samples = Math.round(duration * 24000);
      const audio = Buffer.alloc(44 + samples * 2);
      audio.write("RIFF", 0); audio.writeUInt32LE(audio.length - 8, 4); audio.write("WAVEfmt ", 8);
      audio.writeUInt32LE(16, 16); audio.writeUInt16LE(1, 20); audio.writeUInt16LE(1, 22);
      audio.writeUInt32LE(24000, 24); audio.writeUInt32LE(48000, 28); audio.writeUInt16LE(2, 32); audio.writeUInt16LE(16, 34);
      audio.write("data", 36); audio.writeUInt32LE(audio.length - 44, 40);
      const audioArtifactRef = `artifacts/narration/audio/${input.segmentId}.wav`;
      await mkdir(dirname(join(input.projectPath, audioArtifactRef)), { recursive: true });
      await writeFile(join(input.projectPath, audioArtifactRef), audio);
      return { status: "generated", providerId, audioArtifactRef, durationSeconds: duration, timingQuality: "exact", warnings: [],
        providerMetadata: { schemaVersion: 1, id: providerId, version: "pcm-smoke" },
        media: { kind: "verified-audio", artifactRef: audioArtifactRef, durationSeconds: duration, container: "wav", codec: "pcm_s16le", sampleRate: 24000, channels: 1, byteSize: audio.length } };
    } }; } },
    speechTimingAdapter: { async align(input) {
      const words = input.approvedText.split(" ");
      return { status: "aligned", segment: { segmentId: input.segmentId, audioArtifactRef: input.audioArtifactRef,
        inputAudioHash: input.inputAudioHash, durationSeconds: input.durationSeconds,
        phrases: words.map((text, index) => {
          const startSeconds = dense ? duration - .02 * (words.length - index) : index * duration / words.length;
          const endSeconds = dense ? duration - .02 * (words.length - index - 1) : (index + 1) * duration / words.length;
          return { phraseId: `${input.segmentId}-${index}`, text, startSeconds, endSeconds, confidence: 1, provenance: "forced-aligned",
            words: [{ wordId: `${input.segmentId}-word-${index}`, text, startSeconds, endSeconds, confidence: 1, provenance: "forced-aligned" }] };
        }) } };
    } }
  };
  let dependencies = createLocalShellServerDependencies(options);
  let server = createLocalShellServer(dependencies);
  let closing = false;
  const pendingRequests = new Set<Promise<unknown>>();
  const requests: { method: string; url: string; status: number; payload: unknown }[] = [];
  const client = createShellApiClient({ fetch: async (url, init) => {
    if (closing) return Response.json({ status: "blocked" }, { status: 503 });
    const pending = Promise.resolve(server.inject({ method: (init?.method ?? "GET") as "GET" | "POST", url,
      ...(init?.body === undefined ? {} : { payload: String(init.body), headers: { "content-type": "application/json" } }) }));
    pendingRequests.add(pending);
    try {
    const response = await pending;
    requests.push({ method: init?.method ?? "GET", url, status: response.statusCode, payload: response.json() });
    return new Response(response.body, { status: response.statusCode, headers: { "content-type": "application/json" } });
    } finally { pendingRequests.delete(pending); }
  } });
  async function restart() {
    await server.close();
    dependencies = createLocalShellServerDependencies(options);
    server = createLocalShellServer(dependencies);
  }
  try {
    const { project } = await client.createProject({ source: { kind: "topic", value: "Caption service verification" } });
    const projectId = project.projectId;
    await client.discoverSources(projectId, {});
    for (const id of [1, 2, 3]) await client.pasteSourceText(projectId, `source-${id}`, "Council members approved funding for more frequent buses and maintenance in the next fiscal year.");
    const approval = await client.approveSourceReadiness(projectId, { approver: "smoke-operator" });
    const sourceCollectionHash = (approval.result as { approval: { collectionHash: string } }).approval.collectionHash;
    const base = createArtifactSetFixture({ projectId, sourceCollectionHash, reviewFlags: [] });
    // Intentional synthetic editorial input, imported and approved through normal operations.
    // Each pair exceeds a 42-character line, so all three words need three
    // lines. Ordered, nonoverlapping 20 ms words at the end cannot fit into
    // one two-line cue or separate readable cues within synchronization bounds.
    const script = { ...base.script, sections: base.script.sections.map(section => ({ ...section,
      text: "Electroencephalography. Counterrevolutionaries. Incomprehensibilities.", claimIds: ["claim-1"], absenceReason: undefined })) };
    const artifactSet = { ...base, script, storyboard: { ...base.storyboard, scenes: base.storyboard.scenes.map(scene => ({ ...scene,
      scriptSectionIds: script.sections.map(section => section.kind), narration: script.sections.map(section => section.text).join(" ") })) } };
    assert.equal((await client.importArtifacts(projectId, { source: "manual-json", artifactSet }) as { status: string }).status, "imported");
    for (const stage of ["research_brief", "script", "storyboard"] as const) {
      const active = await client.readActiveArtifacts(projectId) as { artifacts: { stageId: string; artifactVersion: number; artifactHash: string }[] };
      const artifact = active.artifacts.find(artifact => artifact.stageId === stage)!;
      assert.equal((await client.approveStage(projectId, { stage, artifactVersion: artifact.artifactVersion, artifactHash: artifact.artifactHash, approver: "smoke-operator" }) as { status: string }).status, "approved");
    }

    return { client, projectId, root, requests,
      setDense(value: boolean) { dense = value; },
      get dependencies() { return dependencies; },
      get audioCalls() { return audioCalls; },
      restart,
      async cleanup() {
        closing = true;
        await Promise.allSettled(pendingRequests);
        await server.close();
        await rm(root, { recursive: true, force: true });
      }
    };
  } catch (error) {
    await server.close(); await rm(root, { recursive: true, force: true }); throw error;
  }
}
