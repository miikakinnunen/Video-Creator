import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createProductionSpeechTimingService } from "../../../src/narration/production-speech-timing-service.js";
import { createNarrationSubtitleService, narrationActivePath, type NarrationSubtitleServiceDependencies } from "../../../src/narration/narration-subtitle-service.js";
import { serializeNarrationState } from "../../../src/narration/narration-state.js";
import type { CaptionFormatterOptions } from "../../../src/narration/caption-formatter.js";
import type { SpeechTimingFile, SpeechTimingSegment } from "../../../src/narration/index.js";
import { createWorkspaceService } from "../../../src/workspace/workspace-service.js";
import { createScriptArtifactFixture } from "../../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createNarrationSegmentFixture, createNarrationStateFixture, narrationFixtureNow } from "../../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { createActiveApprovalFixture } from "../../07_approval-workflow/fixtures/approval-fixtures.js";

export function timedSegment(text = "Twenty characters!!!", durationSeconds = 3, startSeconds = 0.1): SpeechTimingSegment {
  return {
    segmentId: "script-hook", audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
    inputAudioHash: "sha256:audio", durationSeconds,
    phrases: [{ phraseId: "phrase-hook", text, startSeconds, endSeconds: startSeconds + 0.2,
      confidence: 1, provenance: "transcribed",
      words: text.split(" ").map((text, index) => ({ wordId: `word-${index}`, text,
        startSeconds: startSeconds + index * 0.1, endSeconds: startSeconds + index * 0.1 + 0.1,
        confidence: 1, provenance: "transcribed" })) }]
  };
}

/** Real workspace, narration service and timing orchestration; only audio/alignment are injected. */
export async function narrationCaptionFixture(segments: readonly SpeechTimingSegment[], options?: CaptionFormatterOptions) {
  const root = await mkdtemp(join(tmpdir(), "caption-contract-"));
  const workspace = createWorkspaceService({ workspaceRoot: root, idGenerator: () => "caption-contract", now: () => narrationFixtureNow });
  const project = await workspace.createProject({ source: { kind: "topic", value: "Caption contracts" } });
  const state = createNarrationStateFixture({ projectId: project.projectId, cues: [], exports: [],
    segments: segments.map((segment, index) => createNarrationSegmentFixture({
      segmentId: segment.segmentId, order: index + 1, text: segment.phrases.map((phrase) => phrase.text).join(" "),
      providerId: "kokoro-local", audioArtifactRef: segment.audioArtifactRef, durationSeconds: segment.durationSeconds,
      media: { kind: "verified-audio", artifactRef: segment.audioArtifactRef, durationSeconds: segment.durationSeconds,
        container: "wav", codec: "pcm_s16le", sampleRate: 24000, channels: 1, byteSize: 144044 }
    })) });
  await mkdir(join(project.projectPath, "artifacts/narration"), { recursive: true });
  await writeFile(join(project.projectPath, narrationActivePath), serializeNarrationState(state));
  let currentTiming: SpeechTimingFile | undefined;
  const timing = createProductionSpeechTimingService({ now: () => narrationFixtureNow,
    narrationReader: { readCurrent: async () => state }, audioHasher: { hash: async () => "sha256:audio" },
    alignment: { align: async (input) => ({ status: "aligned", segment: segments.find((segment) => segment.segmentId === input.segmentId)! }) },
    timingStore: { readCurrent: async () => currentTiming, writeCurrent: async value => { currentTiming = structuredClone(value); } },
    provenance: { engine: "test-alignment", model: "fixture", modelRevision: "1", language: "en" }
  });
  const restart = (overrides: Partial<NarrationSubtitleServiceDependencies> = {}) => createNarrationSubtitleService({ createId: () => "caption-id", now: () => narrationFixtureNow, workspace,
    scriptReader: { readApprovedScript: async () => ({ status: "read", script: createScriptArtifactFixture(),
      metadata: { stage: "script", artifactId: "script", artifactVersion: 1, artifactHash: "sha256:script-v1" } }) },
    approvalReader: { readScriptApproval: async () => ({ status: "current", approval: createActiveApprovalFixture("script") }) },
    providerSelection: { loadTtsProviderId: async () => "kokoro-local" },
    providerFactory: { create: async () => { throw new Error("Caption operations must preserve audio"); } },
    productionTiming: timing, ...(options === undefined ? {} : { captionFormatterOptions: options }), ...overrides });
  return { root, projectPath: project.projectPath, input: { projectId: project.projectId }, service: restart(), restart, state, workspace };
}
