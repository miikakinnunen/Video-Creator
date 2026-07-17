/** Captured, sanitized outputs from the supported FFprobe/FFmpeg output families. */

export const ffprobeCapturedOutputs = [
  JSON.stringify({
    streams: [
      { index: 0, codec_type: "video", codec_name: "h264", width: 1920, height: 1080, avg_frame_rate: "30/1", duration: "24.800000" },
      { index: 1, codec_type: "audio", codec_name: "aac", sample_rate: "48000", channels: 2, duration: "24.800000" }
    ],
    format: { duration: "24.800000", size: "12345678" }
  }),
  JSON.stringify({
    streams: [
      { index: 0, codec_type: "video", codec_name: "hevc", width: 1280, height: 720, r_frame_rate: "30000/1001" },
      { index: 1, codec_type: "audio", codec_name: "opus", sample_rate: 48000, channels: 2 }
    ],
    format: { duration: 25.025, size: 7654321 }
  })
] as const;

export const blackdetectCapturedOutputs = [
  "[blackdetect @ 0x1] black_start:0 black_end:0.12 black_duration:0.12\n[blackdetect @ 0x1] black_start:8.4 black_end:8.72 black_duration:0.32",
  "[blackdetect @ 0x2] black_start: 2.000 black_end: 2.300 black_duration: 0.300"
] as const;

export const freezedetectCapturedOutputs = [
  "[freezedetect @ 0x1] lavfi.freezedetect.freeze_start: 8.2\n[freezedetect @ 0x1] lavfi.freezedetect.freeze_duration: 0.7\n[freezedetect @ 0x1] lavfi.freezedetect.freeze_end: 8.9",
  "[freezedetect @ 0x2] freeze_start: 10.000\n[freezedetect @ 0x2] freeze_end: 11.750\n[freezedetect @ 0x2] freeze_duration: 1.750"
] as const;

export const ebur128CapturedOutputs = [
  "[Parsed_ebur128_0 @ 0x1] Summary:\n  Integrated loudness:\n    I:         -16.2 LUFS\n  True peak:\n    Peak:       -1.4 dBFS",
  "[Parsed_ebur128_0 @ 0x2] Summary:\n  Integrated loudness:\n    I: -15.8 LUFS\n  True peak: -1.1 dBTP"
] as const;
