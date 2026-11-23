import { describe, expect, it } from "vitest";
import { planScenePacing } from "../../src/index.js";
import { boundaryReviewId } from "../../src/timeline/boundary-preview-reader.js";
import { createAcousticPacingFixture } from "../29_add-natural-scene-pauses/fixtures/acoustic-pacing-fixture.js";

describe("bounded acoustic recovery diagnostics through pacing", () => {
  it.each(["outgoing", "incoming"] as const)("keeps low interior %s scores blocked and identifies that side without inventing endpoint proof", async side => {
    const f = createAcousticPacingFixture(), before = structuredClone(f.inputs);
    f.changeEvidence(e => {
      for (const crop of e.boundaries[0].crops) crop[side].characterProbabilities[3] = .1;
    });
    const result = await planScenePacing(f);
    expect(result).toMatchObject({ status: "blocked", issues: expect.arrayContaining([
      { code: "unsafe-scene-boundary", sceneId: side === "outgoing" ? "scene-3" : "scene-4",
        boundaryId: boundaryReviewId({ outgoingSceneId: "scene-3", incomingSceneId: "scene-4" }),
        boundarySceneIds: ["scene-3", "scene-4"],
        segmentId: "script-context", message: expect.any(String),
        scriptSectionId: "context", boundaryDiagnostic: expect.objectContaining({
          code: "lexical-uncertainty", affected: [expect.objectContaining({ side,
            sceneId: side === "outgoing" ? "scene-3" : "scene-4", wordIds: expect.any(Array) })],
        }) },
      expect.objectContaining({ boundaryDiagnostic: expect.objectContaining({ code: "weak-endpoint-support",
        affected: [expect.objectContaining({ side })] }) }),
    ]) });
    expect(f.inputs).toEqual(before);
  });

  it.each(["outgoing", "incoming"] as const)("reports %s crop disagreement separately from lexical uncertainty", async side => {
    const f = createAcousticPacingFixture();
    f.changeEvidence(e => { e.boundaries[0].crops[1][side][side === "outgoing" ? "endSeconds" : "startSeconds"] += .041; });
    const result = await planScenePacing(f);
    expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({
      sceneId: side === "outgoing" ? "scene-3" : "scene-4",
      boundaryDiagnostic: expect.objectContaining({ code: "crop-disagreement", affected: [expect.objectContaining({ side })] }),
    })] });
  });

  it("retains both distinct failed words and stable source-bound diagnostic identities", async () => {
    const f = createAcousticPacingFixture();
    f.changeEvidence(e => { for (const c of e.boundaries[0].crops) { c.outgoing.characterProbabilities[3] = .1; c.incoming.characterProbabilities[3] = .1; } });
    const a = await planScenePacing(f), b = await planScenePacing(f);
    expect(a).toEqual(b);
    if (a.status !== "blocked") throw new Error("expected lexical rejection");
    const diagnostics = a.issues.map(i => (i as any).boundaryDiagnostic);
    expect(diagnostics).toHaveLength(4);
    expect(new Set(diagnostics.map(d => d.diagnosticId)).size).toBe(4);
    expect(diagnostics.filter(d => d.code === "lexical-uncertainty").map(d => d.affected[0].side)).toEqual(["outgoing", "incoming"]);
    const changedHash = `sha256:${"f".repeat(64)}`;
    (f.inputs.narration.segments[0] as any).inputAudioHash = changedHash;
    (f.inputs.speechTiming.segments[0] as any).inputAudioHash = changedHash;
    const changed = await planScenePacing(f);
    if (changed.status !== "blocked") throw new Error("expected current source lexical rejection");
    expect(changed.issues.every(i => i.boundaryDiagnostic && !diagnostics.some(d => d.diagnosticId === i.boundaryDiagnostic!.diagnosticId))).toBe(true);
  });

  it.each(["speech", "ambiguous", "displaced"] as const)("preserves the blocked %s outcome with its distinct native-cut cause", async kind => {
    const f = createAcousticPacingFixture();
    f.samples.fill(.2);
    if (kind === "speech") f.samples.fill(0, 1900, 1980);
    if (kind === "ambiguous") {
      f.samples.fill(0, 2440, 2490); f.samples.fill(0, 2500, 2550);
      f.changeEvidence(e => { for (const c of e.boundaries[0].crops) { c.outgoing.endSeconds = 2.3; c.incoming.startSeconds = 2.57; } });
    }
    if (kind === "displaced") {
      f.samples.fill(0, 2751, 2800);
      f.changeEvidence(e => { for (const c of e.boundaries[0].crops) { c.outgoing.endSeconds = 2.65; c.incoming.startSeconds = 2.82; } });
    }
    const result = await planScenePacing(f);
    expect(result).toMatchObject({ status: "blocked", issues: expect.arrayContaining([
      expect.objectContaining({ boundaryDiagnostic: expect.objectContaining({
        code: kind === "speech" ? "detected-speech" : kind === "ambiguous" ? "ambiguous-quiet-intervals" : "excessive-displacement",
      }) }),
    ]) });
  });

  it("reports one bounded failure when noise contains only subminimum quiet fragments", async () => {
    const f = createAcousticPacingFixture();
    for (let i = 0; i < f.samples.length; i++) f.samples[i] = i % 2 ? 0 : .2;
    const result = await planScenePacing(f);
    expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({
      boundaryDiagnostic: expect.objectContaining({ code: "no-quiet-interval" }),
    })] });
  });
});
