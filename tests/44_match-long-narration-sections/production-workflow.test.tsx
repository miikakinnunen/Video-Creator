// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { App } from "../../src/frontend/App.js";
import type { SpeechTimingFile } from "../../src/narration/index.js";
import type { PacingUnitTiming } from "../../src/timeline/scene-pacing-plan.js";
import { findProjectResumeButton, findWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";
import { longSection } from "./fixtures.js";
import { segmentId } from "./runtime-fixture.js";

const firstScene = "They tracked all the first seven weeks.";
const measuredOpening = "They tracked all the 1st seven weeks.";

function dialogue(bytes: string): string {
  return bytes.trim().split(/\r?\n\r?\n/u).flatMap(block => {
    const lines = block.split(/\r?\n/u);
    const clock = lines.findIndex(line => line.includes("-->"));
    return clock < 0 ? [] : lines.slice(clock + 1);
  }).join(" ");
}

it("publishes grouped speech and complete long-section evidence from mounted Narration through the production timeline", async () => {
  const secondScene = longSection().words.map(word => word.replace("marker", "")).join(" ");
  const approved = `${firstScene} ${secondScene}`;
  const source = measuredTiming(`${measuredOpening} ${secondScene}`, .25, .4).segments[0];
  const phrases = source.phrases.map(phrase => ({
    ...phrase,
    startSeconds: .31,
    endSeconds: source.durationSeconds + .65,
    words: phrase.words!.map((word, index) => {
      const offset = index < 7 ? .31 : .65;
      return { ...word, startSeconds: word.startSeconds + offset, endSeconds: word.endSeconds + offset };
    }),
  }));
  const f = await pacingShellFixture({
    scriptText: { hook: approved }, sceneNarration: { hook: [firstScene, secondScene] },
    measuredSections: { [segmentId]: { durationSeconds: source.durationSeconds + 1, phrases } },
    speechEdgeModelDirectory: "/tmp/video-creator-deliberately-missing-acoustic-model",
  });
  let view: ReturnType<typeof render> | undefined;
  try {
    const { client, projectId } = f;
    const readApproval = () => f.dependencies.approvals.readApproval({ projectId, stage: "script" });
    const approval = await readApproval();
    const preparation = await client.readNumericSpeechPreparation(projectId);
    if (preparation.status !== "ready") throw new Error(JSON.stringify(preparation));
    const expression = preparation.unresolved.find(item => item.segmentId === segmentId)!.expression;
    const suggestion = preparation.reviewOptions[expression.expressionId].grouping?.suggestion;
    if (!suggestion) throw new Error("Missing long fixture group");
    const saved = await client.saveNumericSpeechReviewBatch(projectId, {
      actor: "operator", expectedRevision: preparation.revision, snapshotToken: preparation.snapshot.snapshotToken,
      mutationId: "long-production-grouping", items: [{ segmentId, expressionId: expression.expressionId,
        choice: { kind: "grouped", range: suggestion.range, grouping: suggestion.grouping } }],
    });
    expect(saved.status).toBe("saved");
    const project = await f.dependencies.workspace.loadProject({ projectId });
    if (project.status !== "loaded") throw new Error("Missing long fixture project");
    const { projectPath } = project.snapshot;
    const file = (name: string) => join(projectPath, "artifacts/narration", name);
    const read = (name: string) => readFile(file(name), "utf8");
    const action = async (label: string, route: string) => {
      const start = f.requests.length;
      const button = await screen.findByRole("button", { name: label }, { timeout: 20_000 });
      await waitFor(() => expect(button).toHaveProperty("disabled", false), { timeout: 120_000 });
      fireEvent.click(button);
      const result = () => f.requests.slice(start).find(request => request.method === "POST" && request.url.endsWith(route));
      await waitFor(() => expect(result()).toBeDefined(), { timeout: 120_000 });
      const request = result()!;
      expect(request.status, JSON.stringify(request.status === 409 ? (request.payload as { issues: unknown }).issues : undefined)).toBe(200);
    };

    view = render(<App apiClient={client} />);
    fireEvent.click(await findProjectResumeButton("Caption service verification"));
    fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
    await action("Generate narration", "/narration/generate");
    await action("Generate subtitle timing", "/narration/timing");
    const raw = await read("speech-alignment-raw.json");
    const timing: SpeechTimingFile = JSON.parse(raw);
    const measured = timing.segments.find(row => row.segmentId === segmentId)!;
    const measuredWords = measured.phrases[0].words!;
    const audioPath = join(projectPath, measured.audioArtifactRef);
    const audio = await readFile(audioPath);
    const counts = [f.audioCalls, f.alignmentCalls];
    await action("Refresh captions from existing alignment", "/narration/timing");
    await action("Export subtitles", "/narration/export");
    await action("Generate production timeline", "/narration/timeline");
    view.unmount();
    view = undefined;

    const timeline = JSON.parse(await readFile(join(projectPath, "artifacts/production-timeline/active.json"), "utf8")) as
      import("../../src/timeline/index.js").ProductionTimelineFile;
    const productionCaptions = timeline.pacing?.productionCaptions;
    if (!productionCaptions) throw new Error("Missing production captions");
    const sourceRich = JSON.parse(await read("subtitles.json"));
    expect(sourceRich.cues.filter((cue: { segmentId: string }) => cue.segmentId === segmentId)
      .map((cue: { text: string }) => cue.text).join(" ").replace(/\s+/gu, " ")).toBe(approved);
    expect(sourceRich.reconciliation.windowedCorrespondence.sections).toEqual([
      expect.objectContaining({ segmentId, seams: [{ approved: 607, observed: 607 }, { approved: 1207, observed: 1207 }],
        largestGrid: 369_664, totalGrid: 821_466 }),
    ]);
    expect(sourceRich.reconciliation.numericAuthority.groups).toContainEqual(expect.objectContaining({
      displayText: "first seven weeks.", referenceText: "FIRST SEVEN WEEKS",
      sourceWordIds: measuredWords.slice(4, 7).map(word => word.wordId),
      sourcePhraseIds: [measured.phrases[0].phraseId],
      startSeconds: measuredWords[4].startSeconds, endSeconds: measuredWords[6].endSeconds,
    }));
    const productionRichPath = join(projectPath, productionCaptions.richJsonArtifactRef);
    const productionRich = await readFile(productionRichPath, "utf8");
    const productionUnits = (JSON.parse(productionRich).cues as { segmentId: string; unitTiming?: readonly PacingUnitTiming[] }[])
      .filter(cue => cue.segmentId === segmentId).flatMap(cue => cue.unitTiming ?? []);
    expect(productionUnits.flatMap(unit => unit.sourceWordIds)).toEqual(measuredWords.map(word => word.wordId));
    const byId = new Map(measuredWords.map(word => [word.wordId, word]));
    for (const unit of productionUnits) {
      expect(unit.originalStartSeconds).toBe(byId.get(unit.sourceWordIds[0])?.startSeconds);
      expect(unit.originalEndSeconds).toBe(byId.get(unit.sourceWordIds.at(-1)!)?.endSeconds);
    }
    for (const [extension, productionPath] of [["srt", productionCaptions.srtArtifactRef], ["vtt", productionCaptions.vttArtifactRef]]) {
      expect(dialogue(await read(`subtitles.${extension}`))).toContain(approved);
      expect(dialogue(await readFile(join(projectPath, productionPath), "utf8"))).toContain(approved);
    }

    await f.restart();
    expect(await f.dependencies.timeline.readiness({ projectId })).toMatchObject({ status: "ready", timeline: { version: timeline.version } });
    expect(await readFile(productionRichPath, "utf8")).toBe(productionRich);
    expect(await readApproval()).toEqual(approval);
    expect(await read("speech-alignment-raw.json")).toBe(raw);
    expect((await readFile(audioPath)).equals(audio)).toBe(true);
    expect([f.audioCalls, f.alignmentCalls]).toEqual(counts);

    // Keep every word and caption match intact while making display allocation impossible.
    const crowded = measuredWords.map((word, index) => index >= 7 && index < 130
      ? { ...word, startSeconds: 4 + index / 1000, endSeconds: 4.0005 + index / 1000 } : word);
    const nextRaw = { ...timing, segments: timing.segments.map(row => row.segmentId === segmentId
      ? { ...row, phrases: [{ ...measured.phrases[0], words: crowded }] } : row) };
    await writeFile(file("speech-alignment-raw.json"), JSON.stringify(nextRaw));
    expect((await f.dependencies.timeline.readiness({ projectId })).status).not.toBe("ready");
    await expect(client.generateSubtitleTiming(projectId, { alignmentMode: "reuse-current" })).rejects.toMatchObject({
      statusCode: 409, payload: { issues: expect.arrayContaining([expect.objectContaining({ code: "caption-timing-unsatisfied" })]) },
    });
    expect(await readFile(productionRichPath, "utf8")).toBe(productionRich);
    expect((await f.dependencies.timeline.readiness({ projectId })).status).not.toBe("ready");
    expect([f.audioCalls, f.alignmentCalls]).toEqual(counts);
  } finally { view?.unmount(); await f.cleanup(); }
}, 480_000);
