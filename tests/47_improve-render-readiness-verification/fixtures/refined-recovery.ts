import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pcmWaveHeader } from "../../../src/filesystem/pcm-wave.js";
import { reconcileScriptSpeechTiming } from "../../../src/narration/script-word-reconciliation.js";
import { createPacingMediaAdapter } from "../../../src/timeline/pacing-media-adapter.js";
import { prepareOriginalSpeechEvidence } from "../../../src/timeline/original-speech-evidence.js";
import { hashSceneSpeechEdgeEvidence, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime } from "../../../src/timeline/scene-acoustic-boundaries.js";
import { planScenePacing } from "../../../src/timeline/scene-pacing-planner.js";
import { createSpeechEdgeContexts } from "../../../src/timeline/speech-edge-contexts.js";
import type { ProductionTimelineCurrentInputs } from "../../../src/timeline/timeline-input-reader.js";
import { createPacingFixture } from "../../29_add-natural-scene-pauses/fixtures/pacing-fixtures.js";
import { measuredTiming } from "../../31_reconcile-anchored-caption-spans/fixtures.js";

export async function refinedRecoveryFixture(projectPath: string, sceneCount: number) {
  const projectId = "p";
  const base = createPacingFixture();
  const texts = ["Alpha.", "Beta.", "Gamma.", "Delta.", "Epsilon."].slice(0, sceneCount);
  const text = texts.join(" ");
  const sampleRate = 1_000;
  const data = Buffer.alloc(sceneCount * sampleRate * 2);
  for (let frame = 0; frame < sceneCount * sampleRate; frame++) {
    const offset = frame % sampleRate;
    if (frame < sampleRate || offset < 100 || offset >= 400) data.writeInt16LE(6500, frame * 2);
  }
  const bytes = Buffer.concat([pcmWaveHeader(data.length, sampleRate, 1), data]);
  const segment = { ...base.inputs.narration.segments[0], text, sampleRate, channels: 1, durationSeconds: sceneCount,
    audioArtifactRef: "audio.wav", inputAudioHash: `sha256:${createHash("sha256").update(bytes).digest("hex")}` };
  await writeFile(join(projectPath, segment.audioArtifactRef), bytes);
  const phrases = texts.map((word, index) => ({
    ...base.phrases[0], phraseId: `phrase-${index}`, text: word, startSeconds: index, endSeconds: index + 1,
    words: [{ ...base.phrases[0].words![0], wordId: `word-${index}`, text: word, startSeconds: index, endSeconds: index + 1 }]
  }));
  const timingSegment = { ...segment, phrases };
  const segments = [timingSegment];
  const resolved = reconcileScriptSpeechTiming({ timing: { ...measuredTiming(text), segments },
    approvedSegments: [{ segmentId: segment.segmentId, text }] });
  if (resolved.status !== "resolved") throw new Error(JSON.stringify(resolved));
  const original = prepareOriginalSpeechEvidence({ projectId, timing: resolved.timing, segments });
  if (original.status !== "ready") throw new Error(original.message);
  const inputs: ProductionTimelineCurrentInputs = {
    editorial: { ...base.inputs.editorial, scriptSections: [{ kind: "context", text, claimIds: [] }],
      storyboardScenes: texts.map((narration, index) => ({ ...base.inputs.editorial.storyboardScenes[0],
        sceneId: `scene-${index}`, order: index + 1, narration, startSeconds: index, endSeconds: index + 1 })) },
    narration: { ...base.inputs.narration, segments: [segment] },
    speechTiming: { ...base.inputs.speechTiming, segments, reconciliation: resolved.timing.reconciliation,
      effectiveCaptionSegments: resolved.effectiveSegments, originalEvidence: original.evidence },
    captions: { ...base.inputs.captions, cues: phrases.map(({ phraseId, startSeconds, endSeconds }) =>
      ({ cueId: phraseId, segmentId: segment.segmentId, startSeconds, endSeconds })) }
  };
  const review = {};
  const planned = await planScenePacing({ inputs, pcmReader: createPacingMediaAdapter({ projectPath }),
    recovery: { projectId, review, readBoundaryCandidates: async () => { throw new Error("Expected an automatic refined cut"); } },
    speechEdgeProvider: { async verify(request) {
      const contexts = createSpeechEdgeContexts(request.inputs, request.boundaries);
      function word(wordId: string, startSeconds: number, endSeconds: number) {
        const index = Number(wordId.split("-").at(-1));
        const referenceText = texts[index].slice(0, -1).toUpperCase();
        return { wordId, referenceText, startSeconds, endSeconds,
          originalSupport: { startSeconds, endSeconds }, intersectedSupport: { startSeconds, endSeconds },
          characterProbabilities: Array(referenceText.length).fill(.99) };
      }
      const evidence = { schemaVersion: 2 as const, algorithmVersion: 3 as const,
        referenceAuthority: contexts[0].referenceAuthority, bindingHash: request.bindingHash,
        model: sceneSpeechEdgeModel, runtime: sceneSpeechEdgeRuntime,
        boundaries: request.boundaries.map((boundary, index) => ({
          outgoingSceneId: boundary.outgoingSceneId, incomingSceneId: boundary.incomingSceneId,
          crops: contexts[index].crops.map(crop => ({ paddingSeconds: crop.paddingSeconds, contextHash: crop.contextHash,
            outgoing: word(boundary.outgoingWordId!, boundary.sourceSpeechEndSeconds - .1, boundary.sourceSpeechEndSeconds + .05),
            incoming: word(boundary.incomingWordId!, boundary.sourceNextSpeechSeconds + .45, boundary.sourceNextSpeechSeconds + .9) }))
        })) };
      return { status: "verified", evidence: { ...evidence, evidenceHash: hashSceneSpeechEdgeEvidence(evidence) } };
    } }
  });
  if (planned.status !== "planned" || planned.plan.schemaVersion !== 5) throw new Error(JSON.stringify(planned));
  return { source: { projectId, projectPath, inputs }, plan: planned.plan, review, bytes };
}
