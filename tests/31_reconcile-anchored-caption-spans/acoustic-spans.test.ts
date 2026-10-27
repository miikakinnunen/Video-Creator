import { describe, expect, it } from "vitest";
import { spanTimelineFixture } from "./span-timeline-fixtures.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { createSpeechEdgeContexts } from "../../src/timeline/speech-edge-contexts.js";
import { sceneSpeechEdgeReference, sceneSpeechEdgeBindingHash, hashSceneSpeechEdgeEvidence, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime, validateSceneSpeechEdgeEvidence, resolveSceneAcousticBoundary } from "../../src/timeline/scene-acoustic-boundaries.js";

function semantic(inputs: ReturnType<typeof spanTimelineFixture>["inputs"]) {
  const result = matchSceneSpeechBoundaries(inputs);
  if (result.status !== "matched") throw new Error(JSON.stringify(result));
  return result.boundaries;
}

describe("independent acoustic consumers of whole replacement support", () => {
  it.each([
    [undefined, undefined],
    ["These careful observers followed the bright stars.", "These careful observers followed the luminous."],
    ["We carefully watched the bright stars through these instruments today.", "We carefully watched the stars through these instruments today."],
  ])("builds original-ID contexts and validates independent evidence for %s", (approved, observed) => {
    const f = spanTimelineFixture(approved, observed);
    const original = structuredClone(f.inputs);
    const boundaries = semantic(f.inputs), b = boundaries[0];
    const contexts = createSpeechEdgeContexts(f.inputs, boundaries);
    const span = f.resolved.effectiveSegments![0].units.find(u => u.kind === "replacement-span")!;
    if (span.sourceWordIds.length) expect(contexts[0].crops[0].groups).toContainEqual(expect.objectContaining({ referenceText: span.text.replace(/[^\p{L}\s]/gu, "").toUpperCase(), wordIds: span.sourceWordIds }));
    const evidenceBase = { schemaVersion: 1 as const, algorithmVersion: 2 as const,
      bindingHash: sceneSpeechEdgeBindingHash(f.inputs, boundaries), model: sceneSpeechEdgeModel, runtime: sceneSpeechEdgeRuntime,
      boundaries: [{ outgoingSceneId: b.outgoingSceneId, incomingSceneId: b.incomingSceneId,
        crops: contexts[0].crops.map(c => {
          const outgoing = sceneSpeechEdgeReference(f.inputs, b.outgoingSegmentId, b.outgoingWordId!)!;
          const incoming = sceneSpeechEdgeReference(f.inputs, b.incomingSegmentId, b.incomingWordId!)!;
          return { paddingSeconds: c.paddingSeconds, contextHash: c.contextHash,
            outgoing: { wordId: b.outgoingWordId!, referenceText: outgoing, startSeconds: b.sourceSpeechEndSeconds - .2, endSeconds: b.sourceSpeechEndSeconds, characterProbabilities: Array(outgoing.replaceAll(" ", "").length).fill(.99) },
            incoming: { wordId: b.incomingWordId!, referenceText: incoming, startSeconds: b.sourceNextSpeechSeconds, endSeconds: b.sourceNextSpeechSeconds + .2, characterProbabilities: Array(incoming.replaceAll(" ", "").length).fill(.99) } };
        }) }] };
    const evidence = { ...evidenceBase, evidenceHash: hashSceneSpeechEdgeEvidence(evidenceBase) };
    expect(validateSceneSpeechEdgeEvidence(evidence, f.inputs, boundaries)).toBe(true);
    const quiet = { start: { segmentId: "s", frame: Math.round((b.sourceSpeechEndSeconds + .03) * 1000) }, end: { segmentId: "s", frame: Math.round((b.sourceNextSpeechSeconds - .03) * 1000) }, incomplete: false };
    // Incoming acoustic edge can precede its approximate recognition start;
    // quiet still needs complete native support and the existing guards.
    for (const c of evidence.boundaries[0].crops) c.incoming.startSeconds -= .03;
    const { evidenceHash: _, ...base } = evidence;
    const sealed = { ...base, evidenceHash: hashSceneSpeechEdgeEvidence(base) };
    expect(resolveSceneAcousticBoundary({ inputs: f.inputs, boundary: b, boundaries, evidence: sealed, quietRuns: [quiet] }).status).toBe("verified");
    expect(resolveSceneAcousticBoundary({ inputs: f.inputs, boundary: b, boundaries, evidence: sealed, quietRuns: [] }).status).toBe("blocked");
    expect(validateSceneSpeechEdgeEvidence({ ...sealed, bindingHash: "stale" }, f.inputs, boundaries)).toBe(false);
    expect(f.inputs).toEqual(original);
  });


  it("cannot turn a replacement's original ID into an internal measured cut", () => {
    const f = spanTimelineFixture("These careful observers followed the bright stars.", "These careful observers followed the luminous.");
    const boundaries = semantic(f.inputs);
    const b = { ...boundaries[0], sourceSpeechEndSeconds: boundaries[0].sourceSpeechEndSeconds - .1 };
    expect(() => createSpeechEdgeContexts(f.inputs, [b])).toThrow(/indivisible|support/i);
  });

  it("reports the scene and indivisible span when no compatible complete-thought cut exists", () => {
    const f = spanTimelineFixture();
    const mutable = f.inputs as any;
    mutable.editorial.storyboardScenes[0].narration = "Two people pass him by, but";
    mutable.editorial.storyboardScenes[1].narration = `a Samaritan stops. ${f.second}`;
    // A third scene needs the remainder, preventing displacement of scene 1
    // to the only existing completed thought.
    mutable.editorial.storyboardScenes.push({ ...mutable.editorial.storyboardScenes[1], sceneId: "scene-5", order: 5, narration: f.second });
    mutable.editorial.storyboardScenes[1].narration = "a Samaritan stops.";
    const result = matchSceneSpeechBoundaries(f.inputs);
    expect(result.status).toBe("blocked");
    if (result.status !== "blocked") return;
    expect(result.issues[0]).toMatchObject({ sceneId: "scene-3", segmentId: "s" });
    expect(result.issues[0].message).toContain(f.resolved.timing.reconciliation!.schemaVersion === 2 ? f.resolved.timing.reconciliation!.replacements[0].spanId : "missing span");
  });
});
