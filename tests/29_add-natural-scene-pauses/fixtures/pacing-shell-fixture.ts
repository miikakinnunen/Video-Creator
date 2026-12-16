import { createPacingFixture } from "./pacing-fixtures.js";
import { defaultScenePacingPolicy } from "../../../src/timeline/scene-pacing-policy.js";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createLocalShellServer } from "../../../src/backend/index.js";
import type { LocalShellServerDependencyOptions } from "../../../src/backend/start.js";
import { createShellApiClient } from "../../../src/frontend/api-client.js";
import { createArtifactSetFixture } from "../../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import type { SpeechTimingSegment } from "../../../src/narration/index.js";

/** Production startup, routes and persistence; only external search/audio/alignment are injected. */
export async function pacingShellFixture(config: { substituteWord?: boolean | "sentence-start"; roundedDuration?: boolean; speechEdgeModelDirectory?: string; numeric?: boolean; numericAtEnd?: boolean; reviewableBoundary?: boolean; reviewableSegmentIds?: readonly string[]; generatedGraphics?: boolean; scriptText?: Readonly<Record<string, string>>; sceneNarration?: Readonly<Record<string, readonly [string, string]>>; measuredFirstPhrase?: Readonly<Record<string, readonly string[]>>; measuredSections?: Readonly<Record<string, Pick<SpeechTimingSegment, "durationSeconds" | "phrases">>>; zeroDurationWordId?: string; realSpeechPython?: string } = {}) {
  const { createLocalShellServerDependencies } =
    await import("../../../src/backend/start.js");
  const root = await mkdtemp(join(tmpdir(), "caption-mounted-shell-"));
  let sequence = 0;

  let audioCalls = 0;
  const providerRequests: { segmentId: string; text: string }[] = [];
  let audioFactoryCalls = 0;
  const fixture = createPacingFixture({ sampleRate: 24000 });
  const numericText = (text: string, spoken = false) => config.numeric
    ? config.numericAtEnd ? text.replace("pattern", spoken ? "twelve" : "12")
      : text.replace(" and ", spoken ? " twelve " : " 12 ") : text;
  const duration = config.roundedDuration ? 5.24 + 1 / 24000 : 5.24;
  let alignmentCalls = 0;
  let unsafe = false;
  let policy = defaultScenePacingPolicy;
  const options: LocalShellServerDependencyOptions = {
    workspaceRoot: root,
    ...(config.speechEdgeModelDirectory ? { speechEdgeOptions: { modelDirectory: config.speechEdgeModelDirectory } } : {}),
    environment: { BRAVE_SEARCH_API_KEY: "fixture-key" },
    createId: () => `source-${++sequence}`,
    fetch: async () =>
      Response.json({
        web: {
          results: [1, 2, 3].map((index) => ({
            url: `https://example.com/${index}`,
            title: `Evidence ${index}`,
          })),
        },
      }),
    narrationProviderFactory: {
      async create(providerId) {
        audioFactoryCalls++;
        return {
          providerId,
          async generateSegment(input) {
            audioCalls++;
            providerRequests.push({ segmentId: input.segmentId, text: input.text });
            const measured = config.measuredSections?.[input.segmentId];
            const segmentDuration = measured?.durationSeconds ?? duration;
            const samples = Math.round(segmentDuration * 24000);
            const audio = Buffer.alloc(44 + samples * 2);
            audio.write("RIFF", 0);
            audio.writeUInt32LE(audio.length - 8, 4);
            audio.write("WAVEfmt ", 8);
            audio.writeUInt32LE(16, 16);
            audio.writeUInt16LE(1, 20);
            audio.writeUInt16LE(1, 22);
            audio.writeUInt32LE(24000, 24);
            audio.writeUInt32LE(48000, 28);
            audio.writeUInt16LE(2, 32);
            audio.writeUInt16LE(16, 34);
            audio.write("data", 36);
            audio.writeUInt32LE(audio.length - 44, 40);
            if (measured && config.sceneNarration) {
              const signal = Buffer.from([0x40, 0x1f, 0xc0, 0xe0]);
              for (const phrase of measured.phrases) {
                for (const word of phrase.words ?? []) {
                  audio.fill(signal, 44 + Math.round(word.startSeconds * 24000) * 2, 44 + Math.round(word.endSeconds * 24000) * 2);
                }
              }
            } else {
              fixture.pcm.copy(audio, 44 + 7440 * 2);
            }
            if ((config.reviewableBoundary && input.segmentId === "script-hook") || config.reviewableSegmentIds?.includes(input.segmentId)) {
              for (let frame = Math.round(2.31 * 24000); frame < Math.round(2.93 * 24000); frame++)
                audio.writeInt16LE(frame >= Math.round(2.41 * 24000) && frame < Math.round(2.91 * 24000) ? 0 : 7000, 44 + frame * 2);
            }
            const audioArtifactRef = `artifacts/narration/audio/${input.segmentId}.wav`;
            await mkdir(dirname(join(input.projectPath, audioArtifactRef)), {
              recursive: true,
            });
            await writeFile(join(input.projectPath, audioArtifactRef), audio);
            return {
              status: "generated",
              providerId,
              audioArtifactRef,
              durationSeconds: config.roundedDuration ? Number(segmentDuration.toFixed(6)) : segmentDuration,
              timingQuality: "exact",
              warnings: [],
              providerMetadata: {
                schemaVersion: 1,
                id: providerId,
                version: "pcm-smoke",
              },
              media: {
                kind: "verified-audio",
                artifactRef: audioArtifactRef,
                durationSeconds: config.roundedDuration ? Number(segmentDuration.toFixed(6)) : segmentDuration,
                container: "wav",
                codec: "pcm_s16le",
                sampleRate: 24000,
                channels: 1,
                byteSize: audio.length,
              },
            };
          },
        };
      },
    },
    speechTimingAdapter: {
      async align(input) {
        alignmentCalls++;
        return {
          status: "aligned",
          segment: {
            segmentId: input.segmentId,
            audioArtifactRef: input.audioArtifactRef,
            inputAudioHash: input.inputAudioHash,
            durationSeconds: input.durationSeconds,
            phrases: config.measuredSections?.[input.segmentId]?.phrases ?? fixture.phrases.map((original, index) => {
              const shift = unsafe && index === 1 ? 0.61 : 0;
              const measured = index === 0 ? config.measuredFirstPhrase?.[input.segmentId] : undefined;
              if (measured) assert.equal(measured.length, original.words!.length);
              const phrase = {
                ...original,
                startSeconds: original.startSeconds - shift,
                endSeconds: original.endSeconds - shift,
                words: original.words!.map((w) => ({
                  ...w,
                  startSeconds: w.startSeconds - shift,
                  endSeconds: w.endSeconds - shift,
                })),
              };
              return {
                ...phrase,
                text: measured?.join(" ") ?? numericText(phrase.text, true),
                phraseId: `${input.segmentId}-${index}`,
                startSeconds: phrase.startSeconds + 0.31,
                endSeconds: phrase.endSeconds + 0.31,
                words: phrase.words!.map((word, wordIndex) => ({
                  ...word,
                  wordId: `${input.segmentId}-${word.wordId}`,
                  text: measured?.[wordIndex] ?? (config.numeric && (config.numericAtEnd ? word.text === "pattern." : word.text === "and") ? (config.numericAtEnd ? "twelve." : "twelve") : config.substituteWord === "sentence-start" && word.wordId === "word-1-1" ? "Lite"
                    : config.substituteWord === true && word.wordId === "word-1-3" ? "a" : word.text),
                  startSeconds: word.startSeconds + 0.31,
                  endSeconds: (config.zeroDurationWordId === `${input.segmentId}-${word.wordId}` ? word.startSeconds : word.endSeconds) + 0.31,
                })),
              };
            }),
          },
        };
      },
    },
  };
  const runtimeOptions: LocalShellServerDependencyOptions = config.realSpeechPython
    ? { ...options, environment: { ...process.env, ...options.environment, NARRATION_PYTHON: config.realSpeechPython },
      narrationProviderFactory: undefined, speechTimingAdapter: undefined }
    : options;
  let dependencies = createLocalShellServerDependencies({ ...runtimeOptions, pacingPolicy: policy });
  let server = createLocalShellServer(dependencies);
  let closing = false;
  const pendingRequests = new Set<Promise<unknown>>();
  const requests: {
    method: string;
    url: string;
    status: number;
    payload: unknown;
  }[] = [];
  const client = createShellApiClient({
    fetch: async (url, init) => {
      if (closing) return Response.json({ status: "blocked", issues: [{ code: "fixture-closed", message: "Runtime fixture is closing." }] }, { status: 503 });
      const pending = Promise.resolve(server.inject({
        method: (init?.method ?? "GET") as "GET" | "POST",
        url,
        ...(init?.body === undefined
          ? {}
          : {
              payload: String(init.body),
              headers: { "content-type": "application/json" },
            }),
      }));
      pendingRequests.add(pending);
      try {
        const response = await pending;
        const contentType = String(response.headers["content-type"] ?? "application/json");
        const isAudio = contentType.startsWith("audio/wav");
        requests.push({
          method: init?.method ?? "GET",
          url,
          status: response.statusCode,
          payload: isAudio ? undefined : response.json(),
        });
        const headers = new Headers({ "content-type": contentType });
        const numericPreview = response.headers["x-numeric-preview"];
        if (typeof numericPreview === "string") headers.set("x-numeric-preview", numericPreview);
        return new Response(isAudio ? new Uint8Array(response.rawPayload) : response.body, {
          status: response.statusCode,
          headers,
        });
      } finally { pendingRequests.delete(pending); }
    },
  });
  async function restart() {
    await server.close();
    dependencies = createLocalShellServerDependencies({
      ...runtimeOptions,
      pacingPolicy: policy,
    });
    server = createLocalShellServer(dependencies);
  }
  try {
    const { project } = await client.createProject({
      source: { kind: "topic", value: "Caption service verification" },
    });
    const projectId = project.projectId;
    await client.discoverSources(projectId, {});
    for (const id of [1, 2, 3])
      await client.pasteSourceText(
        projectId,
        `source-${id}`,
        "Council members approved funding for more frequent buses and maintenance in the next fiscal year.",
      );
    const approval = await client.approveSourceReadiness(projectId, {
      approver: "smoke-operator",
    });
    const sourceCollectionHash = (
      approval.result as { approval: { collectionHash: string } }
    ).approval.collectionHash;
    const base = createArtifactSetFixture({
      projectId,
      sourceCollectionHash,
      reviewFlags: [],
    });
    const script = {
      ...base.script,
      sections: base.script.sections.map((section) => ({
        ...section,
        text: config.scriptText?.[section.kind] ?? numericText(fixture.inputs.narration.segments[0].text),
        claimIds: ["claim-1"],
        absenceReason: undefined,
      })),
    };
    const artifactSet = {
      ...base,
      script,
      storyboard: {
        ...base.storyboard,
        scenes: script.sections.flatMap((section, i) => {
          const replacement = config.scriptText?.[section.kind];
          const split = replacement?.indexOf(" ") ?? -1;
          const lines = config.sceneNarration?.[section.kind] ?? (replacement !== undefined && split > 0
            ? [replacement.slice(0, split), replacement.slice(split + 1)] : fixture.phrases.map(phrase => numericText(phrase.text)));
          return lines.map((narration, j) => ({
            ...base.storyboard.scenes[0],
            sceneId: `scene-${i * 2 + j + 1}`,
            order: i * 2 + j + 1,
            startSeconds: i * duration + j * 2.62,
            endSeconds: i * duration + (j + 1) * 2.62,
            visualRequirement: {
              ...(config.generatedGraphics ? { kind: "generated-graphic" as const, brief: "Approved synthetic runtime proof graphic" } : base.storyboard.scenes[0].visualRequirement),
              requirementId: `visual-${i * 2 + j + 1}`,
            },
            scriptSectionIds: [section.kind],
            narration,
          }));
        }),
      },
    };
    const imported = (await client.importArtifacts(projectId, {
      source: "manual-json",
      artifactSet,
    })) as { status: string };
    assert.equal(imported.status, "imported", JSON.stringify(imported));
    for (const stage of ["research_brief", "script", "storyboard"] as const) {
      const active = (await client.readActiveArtifacts(projectId)) as {
        artifacts: {
          stageId: string;
          artifactVersion: number;
          artifactHash: string;
        }[];
      };
      const artifact = active.artifacts.find(
        (artifact) => artifact.stageId === stage,
      )!;
      assert.equal(
        (
          (await client.approveStage(projectId, {
            stage,
            artifactVersion: artifact.artifactVersion,
            artifactHash: artifact.artifactHash,
            approver: "smoke-operator",
          })) as { status: string }
        ).status,
        "approved",
      );
    }

    return {
      client,
      projectId,
      root,
      requests,
      providerRequests,

      get dependencies() {
        return dependencies;
      },
      get audioCalls() {
        return audioCalls;
      },
      get audioFactoryCalls() {
        return audioFactoryCalls;
      },
      get alignmentCalls() {
        return alignmentCalls;
      },
      setUnsafe(value: boolean) {
        unsafe = value;
      },
      setPolicy(seconds: number) {
        policy = { ...defaultScenePacingPolicy, scenePauseSeconds: seconds };
      },
      restart,
      async cleanup() {
        // Unmount may leave dashboard/readiness requests finishing. Drain their
        // storage work before deleting the disposable project, and reject late requests.
        closing = true;
        await Promise.allSettled(pendingRequests);
        await server.close();
        await rm(root, { recursive: true, force: true });
      },
    };
  } catch (error) {
    await server.close();
    await rm(root, { recursive: true, force: true });
    throw error;
  }
}
