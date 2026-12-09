import { readFile, readdir, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

const approved = "Kaysing watched the sky. One bright light. Particles reveal the pattern.";
const measured = ["Cacing", "watched", "the", "sky,", "one", "bright", "light."];

async function reviewFixture(observed = measured) {
  const f = await pacingShellFixture({
    scriptText: { hook: approved },
    measuredFirstPhrase: { "script-hook": observed }
  });
  try {
    expect(await f.client.generateNarration(f.projectId)).toMatchObject({ status: "succeeded" });
    await expect(f.client.generateSubtitleTiming(f.projectId)).rejects.toMatchObject({ statusCode: 409 });
    const folder = (await readdir(f.root, { withFileTypes: true })).find(entry => entry.isDirectory())!.name;
    const narration = join(f.root, folder, "artifacts/narration");
    const rawPath = join(narration, "speech-alignment-raw.json");
    const raw = JSON.parse(await readFile(rawPath, "utf8"));
    const segment = raw.segments.find((row: { segmentId: string }) => row.segmentId === "script-hook");
    const wavPath = join(narration, "../..", segment.audioArtifactRef);
    const blocker = async () => {
      const { stage } = await f.client.readNarrationPreview(f.projectId);
      return stage?.issues.find(issue => issue.segmentId === "script-hook" && issue.conflict);
    };
    return { client: f.client, projectId: f.projectId, rawPath, wavPath, segment, blocker, narration,
      restart: f.restart, cleanup: f.cleanup, counts: () => [f.audioCalls, f.alignmentCalls] };
  } catch (error) {
    await f.cleanup();
    throw error;
  }
}

it("offers a review with one verified recording excerpt covering the mismatch and both sides of the break", async () => {
  const f = await reviewFixture();
  try {
    const issue = await f.blocker();
    expect(issue).toMatchObject({
      wordingReviewKind: "wording-and-sentence-break",
      wordingReview: "available",
      sentenceBreakReview: {
        observedPassage: "Cacing watched the sky, one",
        approvedPassage: "Kaysing watched the sky. One"
      }
    });
    const clip = Buffer.from(await (await f.client.readCaptionWarningAudio(f.projectId, issue!.audioPreviewId!)).arrayBuffer());
    const words = f.segment.phrases[0].words;
    const wav = await readFile(f.wavPath);
    const first = Math.max(0, Math.floor(words[0].startSeconds * 24000) - 24000);
    const last = Math.min((wav.length - 44) / 2, Math.ceil(words[4].endSeconds * 24000) + 24000);
    expect(clip.subarray(44)).toEqual(wav.subarray(44 + first * 2, 44 + last * 2));
    expect(await f.blocker()).toEqual(issue);
  } finally { await f.cleanup(); }
}, 60_000);

it("saves the typed decision once and applies the same measured break only on explicit cached refresh", async () => {
  const f = await reviewFixture();
  try {
    const issue = (await f.blocker())!;
    const previewId = issue.audioPreviewId!;
    const accept = f.client.acceptCaptionWording!;
    const decision = { decision: "wording-and-sentence-break" as const };
    const reviewPath = join(f.narration, "caption-wording-acceptances.json");
    const sourcePath = join(f.narration, "subtitles.json");
    const [raw, wav] = await Promise.all([readFile(f.rawPath), readFile(f.wavPath)]);
    const calls = f.counts();

    await expect(accept(f.projectId, previewId)).rejects.toMatchObject({ statusCode: 409 });
    const duplicates = await Promise.allSettled([accept(f.projectId, previewId, decision), accept(f.projectId, previewId, decision)]);
    expect(duplicates).toContainEqual({ status: "fulfilled", value: { status: "accepted" } });
    for (const result of duplicates) {
      if (result.status === "rejected") expect(result.reason).toMatchObject({ statusCode: 503 });
    }
    const saved = await readFile(reviewPath, "utf8");
    expect(await accept(f.projectId, previewId, decision)).toEqual({ status: "accepted" });
    expect(await readFile(reviewPath, "utf8")).toBe(saved);
    const document = JSON.parse(saved);
    expect(document).toMatchObject({ schemaVersion: 2, acceptances: [
      { acceptanceId: previewId, projectId: f.projectId, segmentId: f.segment.segmentId, ...decision,
        audioHash: f.segment.inputAudioHash, conflict: { sentenceBreakCandidate: issue.conflict!.sentenceBreakCandidate } }
    ] });
    expect(document.acceptances).toHaveLength(1);
    expect(await f.blocker()).toMatchObject({ wordingReview: "accepted" });
    await expect(readFile(sourcePath)).rejects.toMatchObject({ code: "ENOENT" });

    await f.restart();
    expect(await f.blocker()).toMatchObject({ wordingReview: "accepted" });
    document.acceptances[0].conflict.sentenceBreakCandidate.approvedCharacterIndex++;
    await writeFile(reviewPath, JSON.stringify(document));
    await expect(f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" }))
      .rejects.toMatchObject({ statusCode: 409 });
    await expect(readFile(sourcePath)).rejects.toMatchObject({ code: "ENOENT" });
    await writeFile(reviewPath, saved);

    const changed = JSON.parse(raw.toString("utf8"));
    changed.provenance.modelRevision = "different-alignment-revision";
    await writeFile(f.rawPath, JSON.stringify(changed));
    await expect(accept(f.projectId, previewId, decision)).rejects.toMatchObject({ statusCode: 409 });
    await expect(f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" }))
      .rejects.toMatchObject({ statusCode: 409 });
    expect(await readFile(reviewPath, "utf8")).toBe(saved);
    await writeFile(f.rawPath, raw);

    expect(await f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" }))
      .toMatchObject({ status: "succeeded" });
    await f.restart();
    expect(await f.client.exportSubtitles(f.projectId)).toMatchObject({ status: "succeeded" });
    const rich = JSON.parse(await readFile(sourcePath, "utf8"));
    expect(rich.reconciliation.replacements).toContainEqual(expect.objectContaining({
      approvedText: "Kaysing", wordingAcceptanceId: previewId, confirmedSentenceBreak: issue.conflict!.sentenceBreakCandidate
    }));
    for (const extension of ["srt", "vtt"]) {
      const delivery = await readFile(join(f.narration, `subtitles.${extension}`), "utf8");
      const dialogue = delivery.trim().split(/\r?\n\r?\n/u).flatMap(cue => {
        const lines = cue.split(/\r?\n/u);
        const timing = lines.findIndex(line => line.includes("-->"));
        return timing < 0 ? [] : lines.slice(timing + 1);
      });
      expect(dialogue.join(" ")).toContain("Kaysing watched the sky. One bright light.");
    }
    expect(await readFile(f.rawPath)).toEqual(raw);
    expect(await readFile(f.wavPath)).toEqual(wav);
    expect(f.counts()).toEqual(calls);
  } finally { await f.cleanup(); }
}, 60_000);

it("withdraws an unavailable excerpt and rejects its old preview after alignment changes", async () => {
  const f = await reviewFixture();
  try {
    const issue = await f.blocker();
    expect(issue?.audioPreviewId).toBeDefined();
    const wav = f.wavPath;
    await rename(wav, wav + ".missing");
    const unavailable = (await f.client.readNarrationPreview(f.projectId)).stage;
    expect(unavailable?.readiness.status).toBe("blocked");
    expect(unavailable?.issues.some(issue => issue.wordingReview === "available")).toBe(false);
    await expect(f.client.readCaptionWarningAudio(f.projectId, issue!.audioPreviewId!)).rejects.toMatchObject({ statusCode: 404 });
    await rename(wav + ".missing", wav);
    const raw = JSON.parse(await readFile(f.rawPath, "utf8"));
    raw.provenance.modelRevision = "different-alignment-revision";
    await writeFile(f.rawPath, JSON.stringify(raw));
    await expect(f.client.readCaptionWarningAudio(f.projectId, issue!.audioPreviewId!)).rejects.toMatchObject({ statusCode: 409 });
    expect((await f.blocker())?.sentenceBreakReview).toBeUndefined();
  } finally { await f.cleanup(); }
}, 60_000);

it("leaves an ambiguously placed break in ordinary caption recovery", async () => {
  const f = await reviewFixture(["Cacing", "watched", "the", "sky,", "sky", "one", "light."]);
  try {
    const issue = await f.blocker();
    expect(issue?.conflict).toBeDefined();
    expect(issue?.sentenceBreakReview).toBeUndefined();
    expect(issue?.wordingReviewKind).toBeUndefined();
  } finally { await f.cleanup(); }
}, 60_000);
