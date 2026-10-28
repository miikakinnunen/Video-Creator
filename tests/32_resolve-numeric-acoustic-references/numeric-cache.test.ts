import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAcousticPacingFixture } from "../29_add-natural-scene-pauses/fixtures/acoustic-pacing-fixture.js";
import { resolveTimelineAcousticReferenceGroups } from "../../src/timeline/timeline-acoustic-reference-groups.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { sceneSpeechEdgeBindingHash } from "../../src/timeline/scene-acoustic-boundaries.js";
import { createSceneSpeechEdgeProvider } from "../../src/timeline/scene-speech-edge-provider.js";
import { planScenePacing } from "../../src/timeline/scene-pacing-planner.js";
import { NUMERIC_SPEECH_POLICY } from "../../src/shared/numeric-speech.js";

const roots: string[] = [];
afterEach(async () => { await Promise.all(roots.splice(0).map(p => rm(p, { recursive: true, force: true }))); });

describe("source-bound numeric evidence cache across restart and pause tuning", () => {
  it("reuses saved current evidence with zero worker calls and rejects a changed choice revision", async () => {
    const root = await mkdtemp(join(tmpdir(), "numeric-evidence-cache-")); roots.push(root);
    const f = createAcousticPacingFixture(), inputs: any = structuredClone(f.inputs);
    const replace = (s: string) => s.replace(/fringes/gi, "1989");
    inputs.editorial.scriptSections.forEach((s: any) => { s.text = replace(s.text); });
    inputs.editorial.storyboardScenes.forEach((s: any) => { s.narration = replace(s.narration); });
    inputs.narration.segments.forEach((s: any) => { s.text = replace(s.text); });
    inputs.speechTiming.segments[0].phrases.forEach((p: any) => { p.text = replace(p.text);
      p.words.forEach((w: any) => { w.text = replace(w.text); }); });
    const unresolved = resolveTimelineAcousticReferenceGroups(inputs);
    if (unresolved.status !== "blocked") throw new Error("Expected review");
    const issue = unresolved.issues.find(i => i.expression === "1989")!;
    const authority = { kind: "existing-audio-choice", schemaVersion: 1, policy: NUMERIC_SPEECH_POLICY,
      expressionId: issue.expressionId!, bindingHash: issue.bindingHash, authorityId: "saved-choice", revision: 1,
      spokenText: "nineteen eighty nine", interpretation: { numberMode: "year" }, listeningConfirmed: true };
    inputs.numericSpeechAuthorities = { "script-context": [authority] };
    const matched = matchSceneSpeechBoundaries(inputs);
    if (matched.status !== "matched") throw new Error(JSON.stringify(matched));
    f.changeEvidence(e => { for (const crop of e.boundaries[0].crops) {
      crop.outgoing.referenceText = "NINETEEN EIGHTY NINE";
      crop.outgoing.characterProbabilities = Array(crop.outgoing.referenceText.replaceAll(" ", "").length).fill(.99);
    } });
    const evidence = (await f.speechEdgeProvider.verify({ inputs, boundaries: matched.boundaries,
      bindingHash: sceneSpeechEdgeBindingHash(inputs, matched.boundaries) })).evidence;
    const path = join(root, "published-evidence.json"), frozen = JSON.stringify(evidence);
    await writeFile(path, frozen);
    const execute = vi.fn(async () => { throw new Error("Warm cache must not launch a worker"); });
    const provider = () => createSceneSpeechEdgeProvider({ projectPath: root, modelDirectory: join(root, "missing-model"),
      readCachedEvidence: async () => JSON.parse(await readFile(path, "utf8")), executor: { execute } });
    const first = await planScenePacing({ inputs, pcmReader: f.pcmReader, speechEdgeProvider: provider() });
    expect(first.status, JSON.stringify(first)).toBe("planned");
    const second = await planScenePacing({ inputs: structuredClone(inputs), pcmReader: f.pcmReader,
      speechEdgeProvider: provider(), policy: { scenePauseSeconds: 1.2, sceneVisualLeadInSeconds: .3 } });
    expect(second.status, JSON.stringify(second)).toBe("planned");
    if (first.status !== "planned" || second.status !== "planned") throw new Error("Expected plans");
    expect(second.plan.acousticEvidence?.evidenceHash).toBe(first.plan.acousticEvidence?.evidenceHash);
    expect(second.plan.numericAuthorityHash).toBe(first.plan.numericAuthorityHash);
    expect(second.plan.policyHash).not.toBe(first.plan.policyHash);
    const changed = { ...inputs, numericSpeechAuthorities: { "script-context": [{ ...authority, revision: 2 }] } };
    expect(await planScenePacing({ inputs: changed, pcmReader: f.pcmReader, speechEdgeProvider: provider() }))
      .toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "pacing-tool-unavailable" })] });
    expect(await readFile(path, "utf8")).toBe(frozen);
    expect(execute).not.toHaveBeenCalled();
  });
});
