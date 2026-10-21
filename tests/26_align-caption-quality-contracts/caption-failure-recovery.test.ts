import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { formatCaptionCues } from "../../src/narration/caption-formatter.js";
import { validateNarrationState } from "../../src/narration/narration-state.js";
import { narrationCaptionFixture, timedSegment } from "./fixtures/narration-caption-fixture.js";

const limits = () => ({ maxCharactersPerLine: 42, maxLines: 2, maxCharactersPerSecond: 20,
  minimumCueDurationSeconds: 0.4, maximumCueDurationSeconds: 7, safeGapSeconds: 0.04 });
const captionFiles = ["subtitles.json", "subtitles.srt", "subtitles.vtt"];

describe("durable caption failure and recovery", () => {
  it("returns cue/segment-linked synchronization evidence without inventing a dense-speech duration deficit", () => {
    const result = formatCaptionCues([timedSegment("Twenty characters!!!", 0.5)], limits());
    expect(result).toMatchObject({ status: "failed", issues: [expect.objectContaining({
      code: "timing-limits-unsatisfied", cueId: expect.any(String), segmentId: "script-hook",
      message: expect.stringContaining("synchronization window"),
      remediation: expect.stringContaining("upstream")
    })] });
    if (result.status !== "failed") throw new Error("Expected synchronization failure");
    expect(result.issues[0].measuredDurationSeconds).toBeUndefined();
    expect(result.issues[0].requiredDurationSeconds).toBeUndefined();
  });

  it("blocks after restart, preserves successful history and source audio, and clears failure only after regeneration", async () => {
    const options = limits();
    const fixture = await narrationCaptionFixture([timedSegment()], options);
    try {
      const audioPath = join(fixture.projectPath, fixture.state.segments[0].audioArtifactRef!);
      await mkdir(join(fixture.projectPath, "artifacts/narration/audio"), { recursive: true });
      await writeFile(audioPath, "unchanged-source-audio");
      expect((await fixture.service.generateSubtitleTiming(fixture.input)).status).toBe("generated");
      expect((await fixture.service.exportSubtitles(fixture.input)).status).toBe("exported");
      const before = JSON.parse(await readFile(join(fixture.projectPath, "artifacts/narration/active.json"), "utf8"));
      const bytes = await Promise.all(captionFiles.map((name) => readFile(join(fixture.projectPath, "artifacts/narration", name), "utf8")));
      options.maxCharactersPerSecond = 1;
      const failed = await fixture.service.generateSubtitleTiming(fixture.input);
      expect(failed).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "caption-timing-unsatisfied",
        cueId: expect.any(String), segmentId: "script-hook", measuredDurationSeconds: expect.any(Number),
        requiredDurationSeconds: expect.any(Number), remediation: expect.any(String) })] });
      const restarted = fixture.restart({ timelineReadiness: { readiness: async () => ({ status: "ready" }) } });
      expect(await restarted.readReadiness(fixture.input)).toMatchObject({ status: "blocked", subtitleExportRefs: [],
        issues: [expect.objectContaining({ code: "caption-timing-unsatisfied" })] });
      expect(await restarted.exportSubtitles(fixture.input)).toMatchObject({ status: "blocked" });
      expect(await restarted.readRenderPreflight(fixture.input)).toMatchObject({ status: "blocked" });
      const stage = await restarted.readStage(fixture.input);
      expect(stage.readiness.status).toBe("blocked");
      expect(stage.recommendedNextAction).toBe("review-caption-failure");
      expect(stage.artifacts.filter((artifact) => artifact.kind !== "production-timeline").every((artifact) => !artifact.current)).toBe(true);
      const archivePath = join(fixture.projectPath, `artifacts/narration/versions/v${before.version.version}`);
      expect(JSON.parse(await readFile(join(archivePath, "active.json"), "utf8"))).toEqual(before);
      for (const [index, name] of captionFiles.entries()) {
        expect(await readFile(join(archivePath, name), "utf8")).toBe(bytes[index]);
        expect(await readFile(join(fixture.projectPath, "artifacts/narration", name), "utf8")).toBe(bytes[index]);
      }
      const failedState = JSON.parse(await readFile(join(fixture.projectPath, "artifacts/narration/active.json"), "utf8"));
      expect(failedState.captionFormattingIssues).toEqual(failed.status === "blocked" ? failed.issues : []);
      expect(failedState.segments).toEqual(before.segments);
      options.maxCharactersPerSecond = 10;
      expect((await fixture.restart().readReadiness(fixture.input)).status).toBe("blocked");
      expect((await restarted.generateSubtitleTiming(fixture.input)).status).toBe("generated");
      expect((await restarted.exportSubtitles(fixture.input)).status).toBe("exported");
      expect((await fixture.restart().readReadiness(fixture.input)).status).toBe("ready");
      expect(await readFile(join(fixture.projectPath, "artifacts/narration/subtitles.json"), "utf8")).not.toBe(bytes[0]);
      expect(await readFile(audioPath, "utf8")).toBe("unchanged-source-audio");
      for (const [index, name] of captionFiles.entries()) expect(await readFile(join(archivePath, name), "utf8")).toBe(bytes[index]);
    } finally { await rm(fixture.root, { recursive: true, force: true }); }
  });

  it("persists exact final-export cue failures and does not write a ready SRT", async () => {
    const fixture = await narrationCaptionFixture([timedSegment()]);
    try {
      expect((await fixture.service.generateSubtitleTiming(fixture.input)).status).toBe("generated");
      const path = join(fixture.projectPath, "artifacts/narration/subtitles.json");
      const rich = JSON.parse(await readFile(path, "utf8"));
      rich.cues[0].endSeconds = rich.cues[0].startSeconds + 0.1;
      await writeFile(path, JSON.stringify(rich));
      expect(await fixture.service.exportSubtitles(fixture.input)).toMatchObject({ status: "blocked", issues: [{
        code: "caption-timing-unsatisfied", cueId: rich.cues[0].cueId, segmentId: "script-hook",
        measuredDurationSeconds: 0.1, requiredDurationSeconds: 1
      }] });
      expect((await fixture.restart().readReadiness(fixture.input)).status).toBe("blocked");
      await expect(readFile(join(fixture.projectPath, "artifacts/narration/subtitles.srt"))).rejects.toMatchObject({ code: "ENOENT" });
    } finally { await rm(fixture.root, { recursive: true, force: true }); }
  });

  it("blocks replacement when prior export history cannot be preserved", async () => {
    const options = limits();
    const fixture = await narrationCaptionFixture([timedSegment()], options);
    try {
      await fixture.service.generateSubtitleTiming(fixture.input);
      await fixture.service.exportSubtitles(fixture.input);
      const statePath = join(fixture.projectPath, "artifacts/narration/active.json");
      const state = await readFile(statePath, "utf8");
      const version = JSON.parse(state).version.version;
      const richPath = join(fixture.projectPath, "artifacts/narration/subtitles.json");
      const rich = await readFile(richPath, "utf8");
      await writeFile(join(fixture.projectPath, `artifacts/narration/versions/v${version}`), "snapshot-directory-collision");
      options.maxCharactersPerSecond = 10;
      expect(await fixture.service.generateSubtitleTiming(fixture.input)).toMatchObject({ status: "blocked",
        issues: [{ message: expect.stringContaining("preserve prior caption exports"), remediation: expect.stringContaining("versions") }] });
      expect(await readFile(statePath, "utf8")).toBe(state);
      expect(await readFile(richPath, "utf8")).toBe(rich);
    } finally { await rm(fixture.root, { recursive: true, force: true }); }
  });

  it("validates optional persisted formatting evidence instead of trusting malformed blockers", async () => {
    const fixture = await narrationCaptionFixture([timedSegment()]);
    try {
      expect(validateNarrationState(fixture.state).valid).toBe(true);
      for (const bad of ["invalid", [{}], [{ code: "caption-timing-unsatisfied", message: "bad", measuredDurationSeconds: -1 }]]) {
        expect(validateNarrationState({ ...fixture.state, captionFormattingIssues: bad }).valid).toBe(false);
      }
    } finally { await rm(fixture.root, { recursive: true, force: true }); }
  });
});
