import { describe, expect, it } from "vitest";
import {
  parseFfmpegBlackdetectOutput,
  parseFfmpegEbur128Output,
  parseFfmpegFreezedetectOutput,
  parseFfprobeQualityOutput
} from "../../src/index.js";
import {
  blackdetectCapturedOutputs,
  ebur128CapturedOutputs,
  ffprobeCapturedOutputs,
  freezedetectCapturedOutputs
} from "./fixtures/quality-media-parser-fixtures.js";

describe("public quality media-output parsers", () => {
  it.each([
    [ffprobeCapturedOutputs[0], { durationSeconds: 24.8, sizeBytes: 12_345_678, width: 1920, height: 1080, fps: 30 }],
    [ffprobeCapturedOutputs[1], { durationSeconds: 25.025, sizeBytes: 7_654_321, width: 1280, height: 720, fps: 30000 / 1001 }]
  ])("parses supported FFprobe metadata variations", (captured, expected) => {
    expect(parseFfprobeQualityOutput(captured)).toMatchObject({
      status: "parsed",
      value: {
        ...expected,
        streams: [
          expect.objectContaining({ index: 0, type: "video" }),
          expect.objectContaining({ index: 1, type: "audio" })
        ]
      }
    });
  });

  it.each([
    [blackdetectCapturedOutputs[0], [{ startSeconds: 0, endSeconds: 0.12, durationSeconds: 0.12 }, { startSeconds: 8.4, endSeconds: 8.72, durationSeconds: 0.32 }]],
    [blackdetectCapturedOutputs[1], [{ startSeconds: 2, endSeconds: 2.3, durationSeconds: 0.3 }]]
  ])("parses supported blackdetect variations", (captured, spans) => {
    expect(parseFfmpegBlackdetectOutput(captured)).toEqual({ status: "parsed", value: { spans } });
  });

  it.each([
    [freezedetectCapturedOutputs[0], [{ startSeconds: 8.2, endSeconds: 8.9, durationSeconds: 0.7 }]],
    [freezedetectCapturedOutputs[1], [{ startSeconds: 10, endSeconds: 11.75, durationSeconds: 1.75 }]]
  ])("parses supported freezedetect variations", (captured, spans) => {
    expect(parseFfmpegFreezedetectOutput(captured)).toEqual({ status: "parsed", value: { spans } });
  });

  it.each([
    [ebur128CapturedOutputs[0], { integratedLoudnessLufs: -16.2, truePeakDbtp: -1.4 }],
    [ebur128CapturedOutputs[1], { integratedLoudnessLufs: -15.8, truePeakDbtp: -1.1 }]
  ])("parses supported EBU R128 summary variations", (captured, value) => {
    expect(parseFfmpegEbur128Output(captured)).toEqual({ status: "parsed", value });
  });

  it("returns a typed parse failure instead of partial measurements", () => {
    expect(parseFfprobeQualityOutput("not-json")).toMatchObject({ status: "unsupported-output", parser: "ffprobe" });
    expect(parseFfmpegFreezedetectOutput("freeze_start: 4")).toMatchObject({ status: "unsupported-output", parser: "freezedetect" });
    expect(parseFfmpegEbur128Output("Integrated loudness unavailable")).toMatchObject({ status: "unsupported-output", parser: "ebur128" });
  });
});
