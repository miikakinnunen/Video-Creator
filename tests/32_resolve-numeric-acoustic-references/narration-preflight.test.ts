import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createNarrationSubtitleService } from "../../src/narration/narration-subtitle-service.js";
import { createMockTtsProvider } from "../../src/narration/mock-tts-provider.js";
import type { NumericSpeechCurrentReader, NumericSpeechCurrentSnapshot } from "../../src/narration/numeric-speech-current.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech } from "../../src/shared/numeric-speech.js";
import { createScriptArtifactFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createActiveApprovalFixture } from "../07_approval-workflow/fixtures/approval-fixtures.js";
import { narrationFixtureNow } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";

const roots: string[] = [];
afterEach(async () => { await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true }))); });

async function fixture(withReader = false) {
  const root = await mkdtemp(join(tmpdir(), "numeric-preflight-")); roots.push(root);
  const workspace = createWorkspaceService({ workspaceRoot: root, idGenerator: randomUUID, now: () => narrationFixtureNow });
  const project = await workspace.createProject({ source: { kind: "topic", value: "Numeric generation" } });
  let script = createScriptArtifactFixture();
  const snapshot: NumericSpeechCurrentSnapshot = { policy: NUMERIC_SPEECH_POLICY, documentRevision: 0 };
  let current: Awaited<ReturnType<NumericSpeechCurrentReader["readCurrent"]>> = { status: "ready", snapshot };
  const adapter = createMockTtsProvider();
  const generate = vi.fn(adapter.generateSegment);
  const create = vi.fn(async () => ({ ...adapter, generateSegment: generate }));
  const service = createNarrationSubtitleService({ workspace, now: () => narrationFixtureNow, createId: randomUUID,
    scriptReader: { readApprovedScript: async () => ({ status: "read", script, metadata: {
      stage: "script", artifactId: "script", artifactVersion: 1, artifactHash: "sha256:script-v1" } }) },
    approvalReader: { readScriptApproval: async () => ({ status: "current", approval: createActiveApprovalFixture("script") }) },
    providerSelection: { loadTtsProviderId: async () => "mock-tts" }, providerFactory: { create },
    ...(withReader ? { numericSpeechReader: { readCurrent: async () => current } } : {}) });
  return { project, service, generate, create,
    setCurrent(value: typeof current) { current = value; },
    setText(first: string, second = "Ordinary words stay unchanged.") {
      script = { ...script, sections: script.sections.map((s, i) => ({ ...s, text: i === 0 ? first : i === 1 ? second : "Unchanged text." })) };
    } };
}

describe("requested narration numeric preflight", () => {
  it("sends exact composed text to the selected provider while retaining all display text", async () => {
    const f = await fixture();
    const display = "  At 12 years old, in 1989: 12.5% — exactly.\n";
    f.setText(display);
    const result = await f.service.generateNarration(f.project);
    expect(result.status).toBe("generated");
    expect(f.create).toHaveBeenCalledWith("mock-tts");
    expect(f.generate.mock.calls.map(([input]) => input.text)).toEqual([
      "  At twelve years old, in nineteen eighty nine: twelve point five percent — exactly.\n",
      "Ordinary words stay unchanged.", ...Array(4).fill("Unchanged text.") ]);
    if (result.status !== "generated") throw new Error(JSON.stringify(result));
    expect(result.state.segments[0].text).toBe(display);
    expect((await f.service.readPreview(f.project)).status).toBe("ready");
    expect(JSON.parse(await readFile(join(f.project.projectPath, "artifacts/narration/active.json"), "utf8")).segments[0].text).toBe(display);
  });

  it.each(["$12.50", "03/04/1989", "1e6"])("blocks the entire batch for %s before provider calls and preserves prior files", async expression => {
    const f = await fixture();
    f.setText("Original passage.");
    expect((await f.service.generateNarration(f.project)).status).toBe("generated");
    const activePath = join(f.project.projectPath, "artifacts/narration/active.json");
    const before = await readFile(activePath);
    const state = JSON.parse(before.toString());
    const audio = await Promise.all(state.segments.map((s: { audioArtifactRef: string }) => readFile(join(f.project.projectPath, s.audioArtifactRef))));
    f.generate.mockClear();
    f.setText("First valid 12.", `Later ${expression} needs recovery.`);
    const result = await f.service.generateNarration(f.project);
    expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({
      code: expression === "1e6" ? "numeric-expression-unsupported" : "numeric-pronunciation-required",
      segmentId: "script-context", expression, range: { start: 6, end: 6 + expression.length },
      expressionId: expect.stringMatching(/^numeric-expression-v1:/) })] });
    expect(f.generate).not.toHaveBeenCalled();
    expect(await readFile(activePath)).toEqual(before);
    expect(await Promise.all(state.segments.map((s: { audioArtifactRef: string }) => readFile(join(f.project.projectPath, s.audioArtifactRef))))).toEqual(audio);
  });

  it("preflights only a requested segment and retains other generated metadata and files", async () => {
    const f = await fixture(); f.setText("Original 12.");
    const first = await f.service.generateNarration(f.project);
    if (first.status !== "generated") throw new Error(JSON.stringify(first));
    const other = first.state.segments.slice(1);
    const bytes = await Promise.all(other.map(s => readFile(join(f.project.projectPath, s.audioArtifactRef!))));
    f.generate.mockClear(); f.setText("Changed 21st.", "Unrequested $12.50.");
    const result = await f.service.generateSegment({ projectId: f.project.projectId, segmentId: "script-hook" });
    expect(result.status).toBe("generated");
    expect(f.generate).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ segmentId: "script-hook", text: "Changed twenty first." }));
    if (result.status !== "generated") throw new Error(JSON.stringify(result));
    expect(result.state.segments.slice(1)).toEqual(other);
    expect(await Promise.all(other.map(s => readFile(join(f.project.projectPath, s.audioArtifactRef!))))).toEqual(bytes);
  });

  it.each(["year", "currency", "date", "custom"])("uses current saved %s synthesis intent", async mode => {
    const f = await fixture(true);
    const text = mode === "currency" ? "Pay $12.50." : mode === "date" ? "On 03/04/1989." : "Value 1989.";
    f.setText(text);
    const expression = parseNumericSpeech(text, { policy: NUMERIC_SPEECH_POLICY, sourceId: "script-hook" }).expressions[0];
    const choice = { choiceId: "chosen", revision: 1, expressionId: expression.expressionId,
      customText: mode === "currency" ? "twelve dollars and fifty cents" : mode === "date" ? "March fourth nineteen eighty nine" : "nineteen eighty nine",
      ...(mode === "currency" ? { interpretation: { currency: "USD" as const } } : mode === "date" ? { interpretation: { dateOrder: "month-day" as const } }
        : mode === "custom" ? { interpretation: { numberMode: "year" as const } } : {}) };
    const selected = mode === "year" && expression.status === "parsed"
      ? { choiceId: "chosen", revision: 1, expressionId: expression.expressionId,
        ...expression.readings.filter(r => r.interpretation?.numberMode === "year").map(r => ({ readingId: r.readingId, interpretation: r.interpretation }))[0] }
      : choice;
    f.setCurrent({ status: "ready", snapshot: { policy: NUMERIC_SPEECH_POLICY, documentRevision: 2,
      newSynthesisChoices: { "script-hook": [selected] } } });
    const result = await f.service.generateSegment({ projectId: f.project.projectId, segmentId: "script-hook" });
    expect(result.status).toBe("generated");
    expect(f.generate).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: mode === "currency" ? "Pay twelve dollars and fifty cents."
      : mode === "date" ? "On March fourth nineteen eighty nine." : "Value nineteen eighty nine." }));
  });

  it("propagates blocked current choices without provider execution", async () => {
    const f = await fixture(true); f.setText("Value 12.");
    f.setCurrent({ status: "blocked", issues: [{ code: "numeric-choice-stale", segmentId: "script-hook", message: "Reload current choices." }] });
    expect(await f.service.generateNarration(f.project)).toMatchObject({ status: "blocked", issues: [{ code: "numeric-choice-stale" }] });
    expect(f.generate).not.toHaveBeenCalled();
  });

  it.each(["policy", "revision", "meaning", "stale-expression"])("blocks invalid current %s before generation", async invalid => {
    const f = await fixture(true); f.setText("Value 12.");
    const expression = parseNumericSpeech("Value 12.", { policy: NUMERIC_SPEECH_POLICY, sourceId: "script-hook" }).expressions[0];
    f.setCurrent({ status: "ready", snapshot: {
      policy: invalid === "policy" ? "unknown-policy" as typeof NUMERIC_SPEECH_POLICY : NUMERIC_SPEECH_POLICY,
      documentRevision: invalid === "revision" ? -1 : 0,
      ...(invalid === "meaning" || invalid === "stale-expression" ? { newSynthesisChoices: { "script-hook": [{
        choiceId: "choice", revision: 1, expressionId: invalid === "stale-expression" ? "wrong-expression" : expression.expressionId,
        customText: "thirteen" }] } } : {}) } });
    expect(await f.service.generateNarration(f.project)).toMatchObject({ status: "blocked", issues: expect.arrayContaining([
      expect.objectContaining({ code: invalid === "meaning" ? "numeric-semantic-conflict" : "numeric-choice-stale" })]) });
    expect(f.generate).not.toHaveBeenCalled();
  });
});
