import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming, serializeSpeechTiming } from "../../src/index.js";
import { approvedSegments, measuredTiming } from "./fixtures.js";

const captured = JSON.parse(readFileSync(new URL("./fixtures/story-of-jesus-zero-support.json", import.meta.url), "utf8"));
describe("versioned following-word support for missing indefinite articles", () => {
  it("repairs the real zero-gap article while retaining original measurements and whole support", () => {
    const base = measuredTiming("unused");
    const timing = { ...base, segments: [captured.rawSegment] };
    const input = { timing, approvedSegments: [{ segmentId: captured.rawSegment.segmentId, text: captured.approvedText }] };
    const before = serializeSpeechTiming(timing);
    const result = reconcileScriptSpeechTiming(input);
    expect(result.status).toBe("resolved"); if (result.status !== "resolved") return;
    const unit = result.effectiveSegments![0].units.find(u => u.text === "a neighbor,");
    expect(unit).toMatchObject({ kind: "replacement-span", startSeconds: 13.98, endSeconds: 14.26,
      sourceWordIds: ["word-script-why-it-matters-6-2"] });
    expect(unit).not.toHaveProperty("words"); expect(unit).not.toHaveProperty("confidence");
    expect(result.timing.segments).toEqual(timing.segments);
    expect(serializeSpeechTiming(timing)).toBe(before);
    expect(result.timing.reconciliation).toMatchObject({ policy: { missingArticleSupport: "following-measured-word-v1" } });
    expect(resolveReconciledSpeechTiming({ ...input, timing: JSON.parse(serializeSpeechTiming(result.timing)) })).toEqual(result);
    const old = JSON.parse(serializeSpeechTiming(result.timing)); delete old.reconciliation.policy.missingArticleSupport;
    expect(resolveReconciledSpeechTiming({ ...input, timing: old }).status).toBe("blocked");
  });
  it.each(["a", "an"])("bundles missing %s without dropping script tokens or duplicating the following word", article => {
    const observed = "We carefully watched neighbor through these precise instruments today.";
    const approved = observed.replace("neighbor", `${article} neighbor`);
    const timing = measuredTiming(observed, .5, .5);
    const result = reconcileScriptSpeechTiming({ timing, approvedSegments: approvedSegments(approved) });
    expect(result.status).toBe("resolved"); if (result.status !== "resolved") return;
    const units = result.effectiveSegments![0].units;
    expect(units.map(u => u.text).join(" ")).toBe(approved);
    expect(units.filter(u => u.sourceWordIds.includes("w3"))).toHaveLength(1);
    expect(units.find(u => u.text === `${article} neighbor`)).toMatchObject({ kind: "replacement-span", startSeconds: 1.5, endSeconds: 2 });
  });
  it.each(["the", "not", "bright", "a small"])("does not absorb unsupported missing %s", omission => {
    const observed = "We carefully watched neighbor through these precise instruments today.";
    expect(reconcileScriptSpeechTiming({ timing: measuredTiming(observed, .5, .5),
      approvedSegments: approvedSegments(observed.replace("neighbor", `${omission} neighbor`)) }).status).toBe("blocked");
  });
  it.each(["short context", "protected follower", "sentence edge", "zero word support", "long word support"])("rejects unsafe article absorption: %s", kind => {
    let observed = "We carefully watched neighbor through these precise instruments today.";
    let approved = observed.replace("neighbor", "a neighbor");
    if (kind === "short context") { observed = "See neighbor today."; approved = "See a neighbor today."; }
    if (kind === "protected follower") { observed = observed.replace("neighbor", "12"); approved = observed.replace("12", "a 12"); }
    if (kind === "sentence edge") approved = observed.replace("neighbor", "a. Neighbor");
    const timing = JSON.parse(serializeSpeechTiming(measuredTiming(observed, .5, .5)));
    if (kind === "zero word support") timing.segments[0].phrases[0].words![3] = { ...timing.segments[0].phrases[0].words![3], endSeconds: 1.5 };
    if (kind === "long word support") {
      const words = timing.segments[0].phrases[0].words!;
      for (let i = 3; i < words.length; i++) words[i] = { ...words[i], startSeconds: words[i].startSeconds + (i > 3 ? 3 : 0), endSeconds: words[i].endSeconds + 3 };
      timing.segments[0] = { ...timing.segments[0], durationSeconds: timing.segments[0].durationSeconds + 3,
        phrases: [{ ...timing.segments[0].phrases[0], endSeconds: timing.segments[0].phrases[0].endSeconds + 3, words }] };
    }
    expect(reconcileScriptSpeechTiming({ timing, approvedSegments: approvedSegments(approved) }).status).toBe("blocked");
  });
  it("does not widen non-article repair context across a bundled original word", () => {
    const timing = measuredTiming("We carefully watched self-giving luminous through these instruments today.");
    const result = reconcileScriptSpeechTiming({ timing,
      approvedSegments: approvedSegments("We carefully watched self-giving bright stars through these instruments today.") });
    expect(result.status).toBe("blocked");
  });
  it("rejects unknown article policies and altered absorbed support", () => {
    const input = { timing: { ...measuredTiming("unused"), segments: [captured.rawSegment] },
      approvedSegments: [{ segmentId: captured.rawSegment.segmentId, text: captured.approvedText }] };
    const result = reconcileScriptSpeechTiming(input);
    expect(result.status).toBe("resolved"); if (result.status !== "resolved") return;
    for (const mutation of ["policy", "missing-policy", "support", "identity"]) {
      const changed = JSON.parse(serializeSpeechTiming(result.timing));
      if (mutation === "policy") changed.reconciliation.policy.missingArticleSupport = "unknown";
      if (mutation === "missing-policy") delete changed.reconciliation.policy;
      if (mutation === "support") changed.reconciliation.replacements[0].startSeconds -= .1;
      if (mutation === "identity") changed.reconciliation.replacements[0].sourceWordIds = ["fabricated"];
      expect(resolveReconciledSpeechTiming({ ...input, timing: changed }).status).toBe("blocked");
    }
  });
  it("keeps an unaffected absent-marker v3 proof readable without upgrading it", () => {
    const input = { timing: measuredTiming("Two people pass him by to Samaritan stops."),
      approvedSegments: approvedSegments("Two people pass him by, but a Samaritan stops.") };
    const generated = reconcileScriptSpeechTiming(input);
    expect(generated.status).toBe("resolved"); if (generated.status !== "resolved") return;
    const old = JSON.parse(serializeSpeechTiming(generated.timing)); delete old.reconciliation.policy.missingArticleSupport;
    const bytes = serializeSpeechTiming(old);
    expect(resolveReconciledSpeechTiming({ ...input, timing: old }).status).toBe("resolved");
    expect(serializeSpeechTiming(old)).toBe(bytes);
  });
});
