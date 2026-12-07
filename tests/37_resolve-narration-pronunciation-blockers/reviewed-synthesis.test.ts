import { createHash, randomUUID } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createFfprobeMediaInspector } from "../../src/narration/media-inspector.js";
import { createNarrationSubtitleService } from "../../src/narration/narration-subtitle-service.js";
import { createNumericSpeechService } from "../../src/narration/numeric-speech-service.js";
import type { ReviewedWording } from "../../src/shared/numeric-speech.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createScriptArtifactFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createActiveApprovalFixture } from "../07_approval-workflow/fixtures/approval-fixtures.js";
import { narrationFixtureNow } from "../09_narration-subtitle-pipeline/fixtures/narration-fixtures.js";
import { reviewedPhrases } from "./fixtures.js";

const roots: string[] = [];
afterEach(async () => { await Promise.all(roots.splice(0).map(path => rm(path, { recursive: true, force: true }))); });
const hookId = "script-hook", contextId = "script-context";
const hookText = reviewedPhrases.verb.source;
const contextText = `${reviewedPhrases.date.source} There were 12 items.`;
const spokeContext = "Launch was July twenty-fourth. There were twelve items.";

function wav(sample: number) {
  const bytes = Buffer.alloc(4844);
  bytes.write("RIFF"); bytes.writeUInt32LE(4836, 4); bytes.write("WAVEfmt ", 8);
  bytes.writeUInt32LE(16, 16); bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(1, 22); bytes.writeUInt32LE(24000, 24);
  bytes.writeUInt32LE(48000, 28); bytes.writeUInt16LE(2, 32); bytes.writeUInt16LE(16, 34);
  bytes.write("data", 36); bytes.writeUInt32LE(4800, 40); bytes.writeInt16LE(sample, 44);
  return bytes;
}

async function fixture() {
  const workspaceRoot = await mkdtemp(join(tmpdir(), "reviewed-synthesis-")); roots.push(workspaceRoot);
  const now = () => narrationFixtureNow;
  const workspace = createWorkspaceService({ workspaceRoot, idGenerator: randomUUID, now });
  const project = await workspace.createProject({ source: { kind: "topic", value: "Reviewed synthesis" } });
  const approval = { ...createActiveApprovalFixture("script") };
  const artifact = createScriptArtifactFixture();
  const script = { ...artifact, sections: artifact.sections.map((section, index) => ({
    ...section, text: index === 0 ? hookText : index === 1 ? contextText : "Unchanged text.",
  })) };
  const metadata = { stage: "script" as const, artifactId: "script", artifactVersion: 1, artifactHash: "sha256:script-v1" };
  const numeric = createNumericSpeechService({ now, createId: randomUUID, sourceReader: { readCurrent: async () => ({
    ...project, scriptApproval: { ...metadata, approvalId: approval.approvalId, approvedAt: approval.approvedAt },
    segments: script.sections.map(section => ({ segmentId: `script-${section.kind.replaceAll("_", "-")}`, text: section.text })),
  }) } });
  let sample = 0;
  const generate = vi.fn(async (input: { projectPath: string; segmentId: string; text: string }) => {
    const audioArtifactRef = `artifacts/narration/audio/${input.segmentId}.wav`;
    const path = join(input.projectPath, audioArtifactRef);
    const bytes = wav(sample++);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes);
    return { status: "generated" as const, providerId: "kokoro-local", audioArtifactRef, durationSeconds: .1,
      providerMetadata: { schemaVersion: 1 as const, id: "kokoro-local", model: "fixture", voice: "fixture" },
      timingQuality: "exact" as const, warnings: [], media: { kind: "verified-audio" as const, artifactRef: audioArtifactRef,
        container: "wav", codec: "pcm_s16le", sampleRate: 24000, channels: 1, byteSize: bytes.length, durationSeconds: .1 } };
  });
  const createProvider = vi.fn(async () => ({ providerId: "kokoro-local", generateSegment: generate }));
  const mediaInspector = createFfprobeMediaInspector({ probe: async path => ({ status: "probed", container: "wav", codec: "pcm_s16le",
    sampleRate: 24000, channels: 1, durationSeconds: .1, byteSize: (await readFile(path)).length }) });
  const service = (activeWorkspace = workspace) => createNarrationSubtitleService({ workspace: activeWorkspace, now, createId: randomUUID,
    scriptReader: { readApprovedScript: async () => ({ status: "read", script, metadata }) },
    approvalReader: { readScriptApproval: async () => ({ status: "current", approval }) },
    providerSelection: { loadTtsProviderId: async () => "kokoro-local" }, providerFactory: { create: createProvider },
    numericSpeechReader: numeric, mediaInspector });
  const review = async (segmentId: string, reviewedWording: ReviewedWording) => {
    const state = await numeric.readNumericSpeech(project);
    if (state.status !== "ready") throw new Error(JSON.stringify(state));
    const entry = state.expressions.find(e => e.segmentId === segmentId && e.expression.status === "unsupported")!;
    const result = await numeric.setNumericPronunciation({ ...project, expectedRevision: state.revision, expressionId: entry.expression.expressionId,
      binding: entry.bindings["new-synthesis"], mode: "new-synthesis", actor: "operator", reviewedWording });
    if (result.status !== "saved") throw new Error(JSON.stringify(result));
    return result;
  };
  return { project, workspace, service, review, generate, createProvider,
    read: (ref: string) => readFile(join(project.projectPath, ref)),
    generateSegment: (segmentId: string) => service().generateSegment({ ...project, segmentId }),
  };
}

describe("reviewed synthesis and audio activation", () => {
  it("blocks the full requested batch while one phrase remains unresolved and permits an independently reviewed segment", async () => {
    const f = await fixture();
    await f.review(hookId, { kind: "as-written" });
    expect(await f.service().generateNarration(f.project)).toMatchObject({ status: "blocked", issues: [
      expect.objectContaining({ segmentId: contextId, expression: reviewedPhrases.date.phrase }),
    ] });
    expect(f.createProvider).not.toHaveBeenCalled();
    expect(await f.generateSegment(hookId)).toMatchObject({ status: "generated" });
    expect(f.generate).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ segmentId: hookId, text: hookText }));
  });

  it("atomically publishes exact reviewed provider requests and both original and spoken ranges", async () => {
    const f = await fixture();
    const literal = await f.review(hookId, { kind: "as-written" });
    const custom = await f.review(contextId, { kind: "spoken", text: reviewedPhrases.date.spoken });
    const result = await f.service().generateNarration(f.project);
    if (result.status !== "generated") throw new Error(JSON.stringify(result));
    expect(f.generate.mock.calls.map(([input]) => input.text).slice(0, 2)).toEqual([hookText, spokeContext]);
    const loaded = JSON.parse((await f.read("artifacts/narration/active.json")).toString());
    expect((await f.service().readPreview(f.project)).status).toBe("ready");
    for (const [index, saved] of [literal, custom].entries()) {
      const { decision } = saved;
      const segment = loaded.segments[index];
      const audio = await f.read(segment.audioArtifactRef);
      const inputAudioHash = `sha256:${createHash("sha256").update(audio).digest("hex")}`;
      expect(segment.speechPlan).toMatchObject({ schemaVersion: 2, inputAudioHash, providerRequestText: index ? spokeContext : hookText,
        plan: { schemaVersion: 2, displayText: index ? contextText : hookText } });
      const plan = segment.speechPlan.plan;
      const map = plan.sourceMap.find((entry: { expressionId: string }) => entry.expressionId === decision.expression.expressionId);
      expect(map).toMatchObject({ displayRange: decision.expression.range, reviewedWording: decision.reviewedWording,
        spokenText: decision.spokenText, choice: { choiceId: decision.decisionId, revision: decision.revision } });
      expect(plan.displayText.slice(map.displayRange.start, map.displayRange.end)).toBe(decision.expression.text);
      expect(plan.spokenText.slice(map.spokenRange.start, map.spokenRange.end)).toBe(decision.spokenText);
    }
  });

  it("stales only the changed plan, keeps history, and rolls back a failed successor activation", async () => {
    const f = await fixture();
    await f.review(hookId, { kind: "as-written" });
    await f.review(contextId, { kind: "as-written" });
    const initial = await f.service().generateNarration(f.project);
    if (initial.status !== "generated") throw new Error(JSON.stringify(initial));
    const path = "artifacts/narration/active.json";
    const previousAudio = initial.state.segments[1].audioArtifactRef!;
    const bytes = await f.read(previousAudio);
    const audioBefore = f.generate.mock.calls.length;
    await f.review(contextId, { kind: "spoken", text: reviewedPhrases.date.spoken });
    expect(await f.service().readReadiness(f.project)).toMatchObject({ status: "stale", issues: [
      expect.objectContaining({ code: "numeric-choice-stale", segmentId: contextId }),
    ] });
    expect(f.generate).toHaveBeenCalledTimes(audioBefore);
    expect(await f.generateSegment(hookId)).toMatchObject({ status: "generated" });
    const before = await f.read(path), manifest = await f.read("project.json");
    const failingWorkspace = { ...f.workspace, registerArtifact: async (input: Parameters<typeof f.workspace.registerArtifact>[0]) => {
      const result = await f.workspace.registerArtifact(input);
      if (input.artifactId === `narration-audio-${contextId}`) throw new Error("Interrupted reviewed plan registration");
      return result;
    } };
    expect(await f.service(failingWorkspace).generateSegment({ ...f.project, segmentId: contextId })).toMatchObject({ status: "blocked" });
    expect(await f.read(path)).toEqual(before);
    expect(await f.read("project.json")).toEqual(manifest);
    expect(await f.read(previousAudio)).toEqual(bytes);
    expect(await f.generateSegment(contextId)).toMatchObject({ status: "generated", state: { segments: [
      JSON.parse(before.toString()).segments[0], expect.objectContaining({ speechPlan: expect.objectContaining({ providerRequestText: spokeContext }) }),
      ...JSON.parse(before.toString()).segments.slice(2),
    ] } });
    expect(await f.read(previousAudio)).toEqual(bytes);
  });
});
