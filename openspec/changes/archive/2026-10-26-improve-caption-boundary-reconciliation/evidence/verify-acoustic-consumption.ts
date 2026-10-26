/** Public compatibility probe; no acoustic acceptance policy is changed or evaluated here. */
import assert from "node:assert/strict";
import { createPacingFixture } from "../../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-fixtures.js";
import { timingFixture } from "../../../../../tests/30_improve-caption-boundary-reconciliation/fixtures.js";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming } from "../../../../../src/narration/script-word-reconciliation.js";
import { hashSpeechTiming } from "../../../../../src/narration/speech-timing.js";
import { matchSceneSpeechBoundaries } from "../../../../../src/timeline/scene-speech-boundaries.js";
import { createSpeechEdgeContexts } from "../../../../../src/timeline/speech-edge-contexts.js";
import { sceneSpeechEdgeReference } from "../../../../../src/timeline/scene-acoustic-boundaries.js";
import { planScenePacing } from "../../../../../src/timeline/scene-pacing-planner.js";

const results = [];
for (const [name, observed] of [["Meitner", "Mightner"], ["Schrödinger", "Schrodinger"], ["猫", "猫"], ["1935", "1935"]]) {
  const f = createPacingFixture();
  const source = f.inputs.narration.segments[0];
  const replace = (text: string, replacement: string) => text.replace("fringes", replacement);
  const approved = replace(source.text, name);
  const raw = { ...timingFixture("unused"), segments: [{ ...timingFixture("unused").segments[0],
    segmentId: source.segmentId, audioArtifactRef: source.audioArtifactRef, inputAudioHash: source.inputAudioHash,
    durationSeconds: source.durationSeconds, phrases: f.phrases.map(p => ({ ...p, text: replace(p.text, observed),
      words: p.words!.map(w => ({ ...w, text: replace(w.text, observed) })) })) }] };
  const scripts = [{ segmentId: source.segmentId, text: approved }];
  const corrected = reconcileScriptSpeechTiming({ timing: raw, approvedSegments: scripts });
  assert.equal(corrected.status, "resolved");
  if (corrected.status !== "resolved") throw new Error(JSON.stringify(corrected));
  const effective = resolveReconciledSpeechTiming({ timing: JSON.parse(JSON.stringify(corrected.timing)), approvedSegments: scripts });
  assert.equal(effective.status, "resolved");
  if (effective.status !== "resolved") throw new Error(JSON.stringify(effective));
  const inputs = { ...f.inputs,
    editorial: { ...f.inputs.editorial, scriptSections: f.inputs.editorial.scriptSections.map(s => ({ ...s, text: approved })),
      storyboardScenes: f.inputs.editorial.storyboardScenes.map(s => ({ ...s, narration: replace(s.narration!, name) })) },
    narration: { ...f.inputs.narration, segments: [{ ...source, text: approved, sampleRate: f.sampleRate, channels: f.channels }] },
    speechTiming: { ...f.inputs.speechTiming, identity: { ...f.inputs.speechTiming.identity, hash: hashSpeechTiming(corrected.timing) },
      reconciliation: corrected.timing.reconciliation, segments: effective.segments } };
  const before = structuredClone(inputs);
  const matched = matchSceneSpeechBoundaries(inputs);
  assert.equal(matched.status, "matched");
  if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
  if (["猫", "1935"].includes(name)) {
    assert.throws(() => createSpeechEdgeContexts(inputs, matched.boundaries), new RegExp(`unsupported reference “${name}” in segment script-context`));
    results.push({ name, result: "unsupported-reference", segmentId: source.segmentId });
  } else {
    const expected = name === "Schrödinger" ? "SCHRODINGER" : "MEITNER";
    const contexts = createSpeechEdgeContexts(inputs, matched.boundaries);
    assert(contexts[0].crops[0].groups.some(g => g.referenceText === expected && g.wordIds.includes("word-1-7")));
    assert.equal(sceneSpeechEdgeReference(inputs, source.segmentId, "word-1-7"), expected);
    const planned = await planScenePacing({ inputs, pcmReader: { async readFrames(r) {
      return { status: "read", samples: new Float32Array((r.endFrame - r.startFrame) * r.channels).fill(.2) };
    } } });
    assert.equal(planned.status, "blocked");
    if (planned.status !== "blocked") throw new Error("Caption correction authorized a noisy cut");
    assert(planned.issues.some(i => i.code === "unsafe-scene-boundary"));
    results.push({ name, algorithmVersion: corrected.timing.reconciliation!.algorithmVersion, encodedReference: expected,
      wordId: "word-1-7", noisyCut: planned.status, issues: planned.issues.map(i => i.code) });
  }
  assert.deepEqual(inputs, before);
  assert.equal(raw.segments[0].phrases[0].words[6].text, `${observed}.`);
}
console.log(JSON.stringify({ status: "passed", results, originalMeasurementsUnchanged: true,
  remainingOwner: "improve-acoustic-boundary-recovery" }));
