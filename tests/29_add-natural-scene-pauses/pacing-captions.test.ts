import { describe, expect, it } from "vitest";
import { hashNumericProductionAuthority } from "../../src/timeline/numeric-reference-authority.js";
import { formatPacedCaptions, planScenePacing } from "../../src/index.js";
import { createPacingFixture } from "./fixtures/pacing-fixtures.js";
async function setup(gapSeconds = 0.62) {
  const f = createPacingFixture({ gapSeconds, sampleRate: 48000, channels: 2 });
  const inputs = {
    ...f.inputs,
    narration: {
      ...f.inputs.narration,
      segments: [
        {
          ...f.inputs.narration.segments[0],
          sampleRate: f.sampleRate,
          channels: f.channels,
        },
      ],
    },
    speechTiming: {
      ...f.inputs.speechTiming,
      segments: [{ ...f.inputs.speechTiming.segments[0], phrases: f.phrases }],
    },
  };
  const planned = await planScenePacing({
    inputs,
    pcmReader: {
      async readFrames(r) {
        return {
          status: "read",
          samples: new Float32Array((r.endFrame - r.startFrame) * r.channels),
        };
      },
    },
  });
  if (planned.status !== "planned") throw new Error(JSON.stringify(planned));
  return { inputs, plan: planned.plan };
}
function time(s: string) {
  const [h, m, sec] = s.replace(",", ".").split(":").map(Number);
  return h * 3600 + m * 60 + sec;
}
function intervals(text: string) {
  return [
    ...text.matchAll(
      /(\d\d:\d\d:\d\d[.,]\d{3}) --> (\d\d:\d\d:\d\d[.,]\d{3})/g,
    ),
  ].map((m) => [time(m[1]), time(m[2])]);
}
describe("boundary-aware production caption successors", () => {
  it.each([0.62, 1.2])(
    "regroups source cues through the canonical clock (natural gap %s)",
    async (gap) => {
      const f = await setup(gap);
      // A source display group can bridge the two selected scenes; use alignment, not the old grouping.
      f.inputs = {
        ...f.inputs,
        captions: {
          ...f.inputs.captions,
          cues: [
            {
              cueId: "old-crossing-cue",
              segmentId: "script-context",
              startSeconds: 0,
              endSeconds: 4 + gap,
            },
          ],
        },
      };
      const result = formatPacedCaptions(f);
      expect(result.status).toBe("formatted");
      if (result.status !== "formatted")
        throw new Error(JSON.stringify(result));
      const rich = JSON.parse(result.exports.richJson);
      expect(
        rich.cues.flatMap((c: { sourceWordIds: string[] }) => c.sourceWordIds),
      ).toEqual(result.plan.captionMappings.flatMap((c) => c.sourceWordIds));
      const expected = result.cues.map((c) => [c.startSeconds, c.endSeconds]);
      expect(
        rich.cues.map((c: { startSeconds: number; endSeconds: number }) => [
          c.startSeconds,
          c.endSeconds,
        ]),
      ).toEqual(expected);
      expect(intervals(result.exports.srt)).toEqual(expected);
      expect(intervals(result.exports.vtt)).toEqual(expected);
      expect(result.cues.map((c) => c.text).join(" ")).toBe(
        f.inputs.narration.segments[0].text,
      );
      expect(
        result.plan.captionMappings.flatMap((c) => c.sourceWordIds),
      ).toEqual(
        f.inputs.speechTiming.segments[0].phrases.flatMap((p) =>
          p.words!.map((w) => w.wordId),
        ),
      );
      expect(result.plan.captionMappings.map((c) => c.cueId)).toEqual(
        result.cues.map((c) => c.cueId),
      );
      for (const [i, cue] of result.cues.entries()) {
        const mapped = result.plan.captionMappings[i];
        const scene = result.plan.sceneVisibility.find(
          (s) => s.sceneId === mapped.sceneId,
        )!;
        expect(cue.startSeconds).toBeGreaterThanOrEqual(
          scene.startSeconds - 1e-7,
        );
        expect(cue.endSeconds).toBeLessThanOrEqual(scene.endSeconds + 1e-7);
        expect(
          cue.text.length / (cue.endSeconds - cue.startSeconds),
        ).toBeLessThanOrEqual(20);
        for (const silence of result.plan.insertedSilences)
          expect(
            cue.startSeconds >= silence.endSeconds ||
              cue.endSeconds <= silence.startSeconds,
          ).toBe(true);
        const words = f.inputs.speechTiming.segments[0].phrases
          .flatMap((p) => p.words!)
          .filter((w) => mapped.sourceWordIds.includes(w.wordId));
        expect(
          Math.abs(
            cue.startSeconds -
              (words[0].startSeconds +
                (mapped.sceneId === "scene-4" ? Math.max(0, 1 - gap) : 0)),
          ),
        ).toBeLessThanOrEqual(0.301);
      }
      expect(f.plan.captionMappings).toEqual([]); // pure successor, source plan untouched
      expect(formatPacedCaptions(f)).toEqual(result);
    },
  );
  it("splits a single aligned phrase at the selected scene boundary", async () => {
    const f = await setup();
    const phrases = f.inputs.speechTiming.segments[0].phrases;
    const combined = {
      ...phrases[0],
      text: phrases.map((p) => p.text).join(" "),
      endSeconds: phrases[1].endSeconds,
      words: phrases.flatMap((p) => p.words!),
    };
    f.inputs.speechTiming.segments[0].phrases = [combined];
    const planned = await planScenePacing({
      inputs: f.inputs,
      pcmReader: {
        async readFrames(r) {
          return {
            status: "read",
            samples: new Float32Array((r.endFrame - r.startFrame) * r.channels),
          };
        },
      },
    });
    if (planned.status !== "planned") throw new Error(JSON.stringify(planned));
    const result = formatPacedCaptions({ ...f, plan: planned.plan });
    expect(result.status).toBe("formatted");
    if (result.status !== "formatted") throw new Error(JSON.stringify(result));
    expect(
      new Set(result.plan.captionMappings.map((c) => c.sceneId)).size,
    ).toBe(2);
    expect(
      result.plan.captionMappings.every(
        (c) => c.sourcePhraseIds.join() === combined.phraseId,
      ),
    ).toBe(true);
    expect(result.plan.captionMappings.flatMap((c) => c.sourceWordIds)).toEqual(
      combined.words.map((w) => w.wordId),
    );
  });
  it("returns structured scene/segment recovery for impossible readability without output", async () => {
    const f = await setup();
    const phrases = f.inputs.speechTiming.segments[0].phrases;
    f.inputs.speechTiming.segments[0].phrases = [
      {
        ...phrases[0],
        words: phrases[0].words!.map((w) => ({ ...w, text: "a".repeat(100) })),
      },
      phrases[1],
    ];
    expect(formatPacedCaptions(f)).toMatchObject({
      status: "blocked",
      issues: [
        {
          code: "pacing-caption-formatting-failed",
          sceneId: "scene-3",
          segmentId: "script-context",
          message: expect.stringMatching(/caption|word/i),
        },
      ],
    });
    expect(formatPacedCaptions(f)).not.toHaveProperty("exports");
  });
  it("does not invent word provenance for phrase-only alignment", async () => {
    const f = await setup();
    f.inputs.speechTiming.segments[0].phrases =
      f.inputs.speechTiming.segments[0].phrases.map((p) => ({
        ...p,
        words: undefined,
      }));
    // Test missing-word safety independently of the earlier source-freshness gate.
    expect(formatPacedCaptions({ ...f, plan: { ...f.plan, numericAuthorityHash: hashNumericProductionAuthority(f.inputs) } })).toMatchObject({
      status: "blocked",
      issues: [
        {
          code: "pacing-caption-formatting-failed",
          message: expect.stringMatching(/word/i),
        },
      ],
    });
  });
});
