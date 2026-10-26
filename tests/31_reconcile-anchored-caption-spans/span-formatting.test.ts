import { describe, expect, it } from "vitest";
import { formatCaptionCues } from "../../src/narration/caption-formatter.js";
import { defaultCaptionFormatterOptions } from "../../src/narration/caption-policy.js";
import { generateSubtitleExportBundle } from "../../src/narration/subtitle-export-bundle.js";
import { reconcileScriptSpeechTimingV3 } from "../../src/narration/script-word-reconciliation-v3.js";
import type { EffectiveCaptionSegment, EffectiveReplacementCaptionUnit } from "../../src/narration/index.js";
import { approvedSegments, measuredTiming } from "./fixtures.js";

const span: EffectiveReplacementCaptionUnit = { kind: "replacement-span", unitId: "u", spanId: "span", segmentId: "s", text: "bright distant stars",
  approvedRange: { tokenStart: 0, tokenEnd: 3, characterStart: 0, characterEnd: 20 }, sourceWordIds: ["w"], sourcePhraseIds: ["p"], startSeconds: .5, endSeconds: 1.5 };
const format = (segments: readonly EffectiveCaptionSegment[], options = defaultCaptionFormatterOptions) =>
  formatCaptionCues(segments, options);

describe("effective caption-unit allocation and synchronized publication", () => {
  it("wraps a replacement across lines while keeping its timed unit intact", () => {
    const result = format([{ segmentId: "s", durationSeconds: 3, units: [span] }], { ...defaultCaptionFormatterOptions, maxCharactersPerLine: 14 });
    expect(result.status).toBe("formatted");
    if (result.status !== "formatted") return;
    expect(result.cues).toHaveLength(1);
    expect(result.cues[0]).toMatchObject({ text: span.text, lines: ["bright distant", "stars"], unitIds: ["u"], replacementSpanIds: ["span"], sourceWordIds: ["w"], phraseIds: ["p"] });
    const exports = generateSubtitleExportBundle(result.cues, { totalAudioDurationSeconds: 3 });
    expect(exports.status).toBe("generated");
    if (exports.status === "generated") {
      expect(exports.srt).toContain("bright distant\nstars");
      expect(exports.vtt).toContain("bright distant\nstars");
      expect(JSON.parse(exports.richJson).cues[0].replacementSpanIds).toEqual(["span"]);
    }
  });

  it("preserves approved wording/punctuation and every effective ID through one cue stream", () => {
    const approved = "Two people pass him by, but a Samaritan stops.";
    const reconciled = reconcileScriptSpeechTimingV3({ timing: measuredTiming("Two people pass him by to Samaritan stops."), approvedSegments: approvedSegments(approved) });
    expect(reconciled.status).toBe("resolved");
    if (reconciled.status !== "resolved") return;
    const result = format(reconciled.effectiveSegments!);
    expect(result.status).toBe("formatted");
    if (result.status !== "formatted") return;
    expect(result.cues.map(c => c.text).join(" ")).toBe(approved);
    expect(result.cues.flatMap(c => (c as any).unitIds)).toEqual(reconciled.effectiveSegments![0].units.map(u => u.unitId));
    const replacement = reconciled.effectiveSegments![0].units.find(u => u.kind === "replacement-span")!;
    expect(result.cues.filter(c => (c as any).unitIds.includes(replacement.unitId))).toHaveLength(1);
    const exports = generateSubtitleExportBundle(result.cues, { totalAudioDurationSeconds: 4 });
    expect(exports.status).toBe("generated");
  });

  it.each(["layout", "speed"])("reports exact indivisible-span evidence for an impossible %s allocation", constraint => {
    const unit = constraint === "layout" ? { ...span, text: "unbreakablewordtoolong" } : span;
    const options = constraint === "layout" ? { ...defaultCaptionFormatterOptions, maxCharactersPerLine: 10 } : defaultCaptionFormatterOptions;
    const result = format([{ segmentId: "s", durationSeconds: constraint === "speed" ? .3 : 3,
      units: [{ ...unit, startSeconds: 0, endSeconds: .3 }] }], options);
    expect(result.status).toBe("failed");
    if (result.status !== "failed") return;
    expect(result.issues[0]).toMatchObject({ replacementSpanId: "span", sourceStartSeconds: 0, sourceEndSeconds: .3 });
    expect(result.issues[0].message).toContain(unit.text);
    expect(result.issues[0].message).toContain("Indivisible replacement");
  });

  it("keeps the legacy measured-word allocation byte-equivalent for ordinary words", () => {
    const timing = measuredTiming("These careful observers watch the stars tonight.");
    const reconciled = reconcileScriptSpeechTimingV3({ timing, approvedSegments: approvedSegments("These careful observers watch the stars tonight.") });
    expect(reconciled.status).toBe("resolved");
    if (reconciled.status !== "resolved") return;
    const legacy = formatCaptionCues(timing.segments, defaultCaptionFormatterOptions), effective = format(reconciled.effectiveSegments!);
    expect(effective.status).toBe("formatted");
    if (effective.status !== "formatted" || legacy.status !== "formatted") return;
    expect(effective.cues.map(({ unitIds: _u, sourceWordIds: _w, replacementSpanIds: _s, ...cue }: any) => cue)).toEqual(legacy.cues);
  });
});
