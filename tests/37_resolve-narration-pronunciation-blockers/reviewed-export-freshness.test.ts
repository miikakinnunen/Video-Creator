import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { validateNarrationState } from "../../src/narration/narration-state.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { reviewedPhrases } from "./fixtures.js";

it.each(["changed", "revoked"] as const)("preserves previous reviewed evidence after restart while blocking %s intent from export", async action => {
  const phrase = reviewedPhrases.missionNumbers.phrase;
  const f = await pacingShellFixture({
    scriptText: { hook: `They tracked both missions ${phrase}. Particles reveal the pattern.` },
    measuredFirstPhrase: { "script-hook": ["They", "tracked", "both", "missions", "16", "and", "17."] },
  });
  try {
    const { client, projectId } = f;
    const readChoices = async () => {
      const state = await client.readNumericSpeech(projectId);
      if (state.status !== "ready") throw new Error(JSON.stringify(state));
      return state;
    };
    const state = await readChoices();
    const entry = state.expressions.find(row => row.expression.text === phrase)!;
    const request = { actor: "operator", expressionId: entry.expression.expressionId,
      binding: entry.bindings["new-synthesis"], mode: "new-synthesis" as const };
    expect(await client.setNumericPronunciation(projectId, { ...request, expectedRevision: state.revision,
      reviewedWording: { kind: "as-written" } })).toMatchObject({ status: "saved" });
    expect(await client.generateNarration(projectId)).toMatchObject({ status: "succeeded" });
    expect(await client.generateSubtitleTiming(projectId)).toMatchObject({ status: "succeeded" });
    expect(await client.exportSubtitles(projectId)).toMatchObject({ status: "succeeded" });
    const workspace = await f.dependencies.workspace.loadProject!({ projectId });
    if (workspace.status !== "loaded") throw new Error(JSON.stringify(workspace));
    const path = (ref: string) => join(workspace.snapshot.projectPath, ref);
    const narration = (name: string) => path(`artifacts/narration/${name}`);
    const first = validateNarrationState(JSON.parse(await readFile(narration("active.json"), "utf8")));
    if (!first.valid || !first.state.version) throw new Error("Missing current narration version");
    const original = first.state;
    const readApproval = () => f.dependencies.approvals!.readApproval!({ projectId, stage: "script" });
    const originalApproval = await readApproval();
    const exportNames = ["subtitles.json", "subtitles.srt", "subtitles.vtt"];
    const priorExports = await Promise.all(exportNames.map(name => readFile(narration(name))));
    const raw = await readFile(narration("speech-alignment-raw.json"));
    const wavPaths = original.segments.map(segment => path(segment.audioArtifactRef!));
    const wavs = await Promise.all(wavPaths.map(wav => readFile(wav)));
    const calls = [f.audioCalls, f.alignmentCalls];
    await f.restart();
    expect((await readChoices()).decisions[0].status).toBe("saved");
    expect(await client.generateSubtitleTiming(projectId, { alignmentMode: "reuse-current" })).toMatchObject({ status: "succeeded" });
    expect(await client.exportSubtitles(projectId)).toMatchObject({ status: "succeeded" });
    expect(await Promise.all(exportNames.map(name => readFile(narration(`versions/v${original.version!.version}/${name}`))))).toEqual(priorExports);

    const current = await readChoices();
    if (action === "changed") {
      expect(await client.setNumericPronunciation(projectId, { ...request, expectedRevision: current.revision,
        reviewedWording: { kind: "spoken", text: "Sixteen and seventeen" } })).toMatchObject({ status: "saved" });
    } else {
      expect(await client.revokeNumericPronunciation(projectId, { actor: request.actor, expressionId: request.expressionId,
        expectedRevision: current.revision, binding: current.decisions[0].revokeBinding!, reason: "Review again" })).toMatchObject({ status: "revoked" });
    }
    await f.restart();
    const invalidated = await client.readNarrationReadiness(projectId);
    expect(invalidated.stage?.issues).toContainEqual(expect.objectContaining({ code: "numeric-choice-stale", segmentId: "script-hook" }));
    expect.soft(invalidated.stage?.artifacts.find(artifact => artifact.kind === "subtitle-srt")?.current).toBe(false);
    const staleExport = { statusCode: 409, payload: { issues: expect.arrayContaining([
      expect.objectContaining({ code: "numeric-choice-stale", segmentId: "script-hook" }),
    ]) } };
    await expect(client.exportSubtitles(projectId)).rejects.toMatchObject(staleExport);
    await expect(client.generateSubtitleTiming(projectId, { alignmentMode: "reuse-current" })).rejects.toMatchObject(staleExport);
    expect(await readFile(narration("speech-alignment-raw.json"))).toEqual(raw);
    expect(await Promise.all(wavPaths.map(wav => readFile(wav)))).toEqual(wavs);
    expect(await readApproval()).toEqual(originalApproval);
    expect(await Promise.all(exportNames.map(name => readFile(narration(`versions/v${original.version!.version}/${name}`))))).toEqual(priorExports);
    expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
  } finally { await f.cleanup(); }
}, 40_000);
