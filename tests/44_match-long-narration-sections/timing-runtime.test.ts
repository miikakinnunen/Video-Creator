import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { segmentId, timingFixture } from "./runtime-fixture.js";

const refresh = { alignmentMode: "reuse-current" } as const;
const partition = expect.objectContaining({ code: "caption-correspondence-unresolved",
  segmentId, partitionFailure: "unsupported-boundary" });

it("publishes windowed timing from fresh recognition, refreshes the cache and validates the persisted proof after restart", async () => {
  const f = await timingFixture();
  try {
    expect(await f.client.generateSubtitleTiming(f.projectId)).toMatchObject({ status: "succeeded" });
    expect(f.alignmentCalls).toBeGreaterThan(0);
    const raw = await f.read("speech-alignment-raw.json");
    const timing = JSON.parse(await f.read("speech-timing.json"));
    const audioPath = join(f.projectPath, timing.segments[0].audioArtifactRef);
    const audio = await readFile(audioPath);
    expect(timing.segments).toEqual(JSON.parse(raw).segments);
    expect(timing.reconciliation.windowedCorrespondence).toMatchObject({ schemaVersion: 1,
      sections: [{ segmentId, seams: [{ approved: 600, observed: 600 }, { approved: 1200, observed: 1200 }] }] });
    const calls = f.counts();

    await f.restart();
    expect(await f.client.generateSubtitleTiming(f.projectId, refresh)).toMatchObject({ status: "succeeded" });
    expect(JSON.parse(await f.read("speech-timing.json"))).toEqual(timing);
    expect(await f.read("speech-alignment-raw.json")).toBe(raw);
    expect((await readFile(audioPath)).equals(audio)).toBe(true);
    expect(f.counts()).toEqual(calls);

    timing.reconciliation.windowedCorrespondence.sections[0].seams[0].observed++;
    await writeFile(f.file("speech-timing.json"), JSON.stringify(timing));
    await f.restart();
    expect(await f.client.readNarrationReadiness(f.projectId)).toMatchObject({
      status: "stale", issues: [expect.objectContaining({ message: expect.stringContaining("invalid anchored-span reconciliation") })],
    });
  } finally { await f.cleanup(); }
}, 60_000);

it("retains prior proof and caption bytes when cached evidence cannot support a complete partition", async () => {
  const f = await timingFixture();
  try {
    await f.client.generateSubtitleTiming(f.projectId);
    const raw = JSON.parse(await f.read("speech-alignment-raw.json"));
    const phrase = raw.segments[0].phrases[0];
    for (const word of phrase.words.slice(50)) word.text = "echo";
    phrase.text = phrase.words.map((word: { text: string }) => word.text).join(" ");
    const changed = JSON.stringify(raw);
    await writeFile(f.file("speech-alignment-raw.json"), changed);
    const [priorProof, priorCaptions] = await Promise.all([f.read("speech-timing.json"), f.read("subtitles.json")]);
    const calls = f.counts();

    await expect(f.client.generateSubtitleTiming(f.projectId, refresh)).rejects.toMatchObject({
      statusCode: 409, payload: { issues: [partition] },
    });
    expect(JSON.parse(await f.read("speech-caption-failure.json")).issues).toContainEqual(partition);
    expect(await f.read("speech-timing.json")).toBe(priorProof);
    expect(await f.read("subtitles.json")).toBe(priorCaptions);
    expect(await f.read("speech-alignment-raw.json")).toBe(changed);
    await f.restart();
    const stage = (await f.client.readNarrationPreview(f.projectId)).stage;
    expect(stage?.readiness.status).toBe("blocked");
    expect(stage?.artifacts.find(row => row.kind === "rich-captions")?.current).toBe(false);
    expect(f.counts()).toEqual(calls);
  } finally { await f.cleanup(); }
}, 60_000);

it("applies a saved source-bound wording review on cached refresh and rejects changed review evidence", async () => {
  const f = await timingFixture("wording-review");
  try {
    await expect(f.client.generateSubtitleTiming(f.projectId)).rejects.toMatchObject({ statusCode: 409 });
    const issue = (await f.client.readNarrationPreview(f.projectId)).stage?.issues.find(issue => issue.segmentId === segmentId);
    expect(issue).toMatchObject({ wordingReview: "available", audioPreviewId: expect.any(String),
      conflict: { approvedText: "Bright", observedText: "Distant", approvedRange: { tokenStart: 590, tokenEnd: 591 } } });
    expect(await f.client.acceptCaptionWording!(f.projectId, issue!.audioPreviewId!)).toEqual({ status: "accepted" });
    const saved = await f.read("caption-wording-acceptances.json"), raw = await f.read("speech-alignment-raw.json");
    const calls = f.counts();

    await f.restart();
    expect(await f.client.generateSubtitleTiming(f.projectId, refresh)).toMatchObject({ status: "succeeded" });
    expect(JSON.parse(await f.read("speech-timing.json")).reconciliation).toMatchObject({
      windowedCorrespondence: { sections: [{ segmentId, wordingReviewHash: expect.any(String) }] },
      replacements: [expect.objectContaining({ wordingAcceptanceId: issue!.audioPreviewId })],
    });
    expect(await f.read("caption-wording-acceptances.json")).toBe(saved);
    expect(await f.read("speech-alignment-raw.json")).toBe(raw);
    expect(f.counts()).toEqual(calls);
    await writeFile(f.file("caption-wording-acceptances.json"), JSON.stringify({ schemaVersion: 1, acceptances: [] }));
    await f.restart();
    expect((await f.client.readNarrationPreview(f.projectId)).stage?.readiness.status).toBe("blocked");
  } finally { await f.cleanup(); }
}, 60_000);

it("offers the existing-audio numeric preview for measured support in a long section", async () => {
  const f = await timingFixture("numeric");
  try {
    await f.client.generateSubtitleTiming(f.projectId);
    const state = await f.client.readNumericSpeech(f.projectId);
    if (state.status !== "ready") throw new Error(JSON.stringify(state));
    const expression = state.expressions.find(row => row.segmentId === segmentId);
    expect(expression?.bindings["existing-audio"]).toEqual(expect.any(String));
    expect(await f.client.readNumericPronunciationPreview(f.projectId, {
      expressionId: expression!.expression.expressionId, binding: expression!.bindings["existing-audio"]!,
    })).toMatchObject({ status: "ready", segmentId, startSeconds: 601 * .4, endSeconds: 601 * .4 + .25 });
  } finally { await f.cleanup(); }
}, 60_000);
