import { createHash } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { createRefinedTimelineFixture } from "../29_add-natural-scene-pauses/fixtures/refined-timeline.js";
import { resolvePacingWordTiming } from "../../src/timeline/pacing-derived-timing.js";
import { validatePacingCoverage } from "../../src/timeline/pacing-validation.js";
import { hashSceneSpeechEdgeEvidence, resolveSceneAcousticBoundary } from "../../src/timeline/scene-acoustic-boundaries.js";
import { runReadInspection } from "../../src/diagnostics/read-inspection-operation.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { canonicalIdentity } from "../../src/visual-materialization/scene-image-authority.js";
import { hashText } from "../../src/schemas/manifest-serialization.js";
import { multiBoundaryFixture } from "./fixtures/multi-boundary.js";

afterEach(() => vi.restoreAllMocks());

it.each(["coverage", "captions"])("%s prepares each complete scene context once per validation call across several refined boundaries", async consumer => {
  const f = await multiBoundaryFixture();
  expect(f.timeline.pacing!.boundaries).toHaveLength(2);
  const prototype = Object.getPrototypeOf(createHash("sha256")), update = prototype.update;
  let contexts = 0;
  vi.spyOn(prototype, "update").mockImplementation(function (this: unknown, value: unknown, ...args: unknown[]) {
    if (typeof value === "string" && value.includes('"sourceStartSeconds":') && value.includes('"referenceAuthority":')) contexts++;
    return update.call(this, value, ...args);
  });
  const validate = () => consumer === "captions"
    ? expect(resolvePacingWordTiming(f.inputs, f.timeline.pacing!)).toMatchObject({ status: "resolved" })
    : expect(validatePacingCoverage(f.timeline, f.inputs)).toEqual([]);
  validate();
  expect(contexts).toBe(4);
  validate();
  expect(contexts).toBe(8); // independent acceptance on the next public call
});

it.each(["shape", "hash", "binding", "reference", "crop", "confidence", "quiet", "order", "source"])("coverage and captions reject changed %s after prior successful inspection validation", async change => {
  const f = await createRefinedTimelineFixture(), plan = f.timeline.pacing! as any;
  await runReadInspection("scene-project", async () => {
    expect(validatePacingCoverage(f.timeline, f.inputs)).toEqual([]);
    expect(resolvePacingWordTiming(f.inputs, plan)).toMatchObject({ status: "resolved" });
    const evidence = plan.acousticEvidence;
    if (change === "shape") evidence.boundaries[0].crops.pop();
    if (change === "hash") evidence.evidenceHash = "tampered";
    if (change === "binding") evidence.bindingHash = "tampered";
    if (change === "reference") {
      evidence.referenceAuthority.groups[0].referenceText = "CHANGED";
      const { authorityHash: _, ...base } = evidence.referenceAuthority;
      evidence.referenceAuthority.authorityHash = hashText(canonicalIdentity(base));
    }
    if (change === "crop") evidence.boundaries[0].crops[0].contextHash = "tampered";
    if (change === "confidence") evidence.boundaries[0].crops[0].outgoing.characterProbabilities.fill(.01);
    if (change === "quiet") plan.boundaries[0].acousticDecision.quietStart.frame = plan.boundaries[0].acousticDecision.quietEnd.frame;
    if (change === "order") (f.inputs.speechTiming.segments[0].phrases![0].words as any[]).reverse();
    if (change === "source") (f.inputs.speechTiming.segments[0].phrases![0].words![0] as any).text = "OTHER";
    if (change !== "hash") {
      const { evidenceHash: _, ...base } = evidence;
      evidence.evidenceHash = hashSceneSpeechEdgeEvidence(base);
      for (const b of plan.boundaries) if (b.acousticDecision?.method === "ctc-refined") b.acousticDecision.evidenceHash = evidence.evidenceHash;
    }
    expect(validatePacingCoverage(f.timeline, f.inputs).length).toBeGreaterThan(0);
    expect(resolvePacingWordTiming(f.inputs, plan)).toMatchObject({ status: "blocked" });
  });
});

it("standalone acoustic boundary resolution revalidates source/evidence on every call", async () => {
  const f = await createRefinedTimelineFixture(), plan = f.timeline.pacing! as any;
  const semantic = matchSceneSpeechBoundaries(f.inputs);
  if (semantic.status !== "matched") throw new Error("Expected matched boundary");
  const decision = plan.boundaries[0].acousticDecision;
  const input = { inputs: f.inputs, boundary: semantic.boundaries[0], boundaries: semantic.boundaries, evidence: plan.acousticEvidence,
    quietRuns: [{ start: decision.quietStart, end: decision.quietEnd, incomplete: false }] };
  expect(resolveSceneAcousticBoundary(input)).toMatchObject({ status: "verified" });
  plan.acousticEvidence.boundaries[0].crops[0].incoming.characterProbabilities.fill(.01);
  const { evidenceHash: _, ...base } = plan.acousticEvidence;
  plan.acousticEvidence.evidenceHash = hashSceneSpeechEdgeEvidence(base);
  expect(resolveSceneAcousticBoundary(input)).toMatchObject({ status: "blocked" });
});

it("coverage reports a stale extra boundary without indexing beyond its prepared source", async () => {
  const f = await createRefinedTimelineFixture(), plan = f.timeline.pacing! as any;
  plan.boundaries.push(structuredClone(plan.boundaries[0]));
  expect(validatePacingCoverage(f.timeline, f.inputs).length).toBeGreaterThan(0);
});
