import { randomUUID } from "node:crypto";
import { readFile, rename } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createNumericSpeechRuntime } from "../../src/narration/numeric-speech-runtime.js";
import { numericSpeechDocumentPath } from "../../src/narration/numeric-speech-service.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

type Fixture = Awaited<ReturnType<typeof pacingShellFixture>>;
const originalHook = "They counted fifty-two seven-day weeks.";
const editedHook = "They counted thirty-four five-day weeks.";
const timeline = "At that point the account changes.";

async function readArtifacts(f: Fixture) {
  const active = await f.dependencies.artifacts!.loadActiveArtifactSet!({ projectId: f.projectId });
  if (active.status !== "loaded" || !active.artifactSet.version) throw new Error("Missing active fixture artifacts");
  return { set: active.artifactSet, version: active.artifactSet.version };
}

async function editHook(f: Fixture) {
  const { set, version } = await readArtifacts(f);
  const scene = set.storyboard.scenes.find(row => row.scriptSectionIds.includes("hook") && row.narration.includes("fifty-two"));
  if (!scene) throw new Error("Missing linked hook fixture scene");
  expect(await f.client.editArtifact(f.projectId, {
    stageId: "storyboard", kind: "linked_scene_narration", path: scene.sceneId, expectedVersion: version,
    value: { narration: scene.narration.replace("fifty-two seven-day", "thirty-four five-day"),
      sections: [{ kind: "hook", text: editedHook }] },
  })).toMatchObject({ status: "edited" });
}

describe("new-synthesis preparation source", () => {
  it("keeps approval storage absent when a readable script has no approvals", async () => {
    const f = await pacingShellFixture({ scriptText: { hook: originalHook } });
    try {
      const { projectId } = f;
      const project = await f.dependencies.workspace.loadProject!({ projectId });
      if (project.status !== "loaded") throw new Error("Missing fixture project");
      const path = join(project.snapshot.projectPath, "approvals/approval-workflow/state.json");
      await rename(path, path + ".fixture-backup");
      const service = f.dependencies.numericSpeech!;
      expect(await service.readNumericSpeechPreparation({ projectId })).toMatchObject({
        status: "ready", snapshot: { approval: "pending" },
      });
      await expect(readFile(path)).rejects.toMatchObject({ code: "ENOENT" });
    } finally { await f.cleanup(); }
  });

  it("reads exact edited sections and decision revision during pending approval without authorizing production", async () => {
    const f = await pacingShellFixture({ scriptText: { hook: originalHook, timeline } });
    try {
      const { projectId } = f;
      const service = f.dependencies.numericSpeech!;
      const project = await f.dependencies.workspace.loadProject!({ projectId });
      if (project.status !== "loaded") throw new Error("Missing fixture project");
      const projectPath = project.snapshot.projectPath;
      const approvalPath = join(projectPath, "approvals/approval-workflow/state.json");
      const decisionPath = join(projectPath, numericSpeechDocumentPath);
      const old = await service.readNumericSpeechPreparation({ projectId });
      expect(old).toMatchObject({ status: "ready", revision: 0, snapshot: { approval: "current",
        segments: expect.arrayContaining([{ segmentId: "script-hook", text: originalHook }]),
      } });
      await expect(readFile(decisionPath)).rejects.toMatchObject({ code: "ENOENT" });

      const choices = await f.client.readNumericSpeech(projectId);
      if (choices.status !== "ready") throw new Error("Missing original pronunciation choices");
      const point = choices.expressions.find(row => row.expression.text === "point")!;
      const saved = await f.client.setNumericPronunciation(projectId, {
        expectedRevision: choices.revision, expressionId: point.expression.expressionId, binding: point.bindings["new-synthesis"],
        mode: "new-synthesis", reviewedWording: { kind: "as-written" }, actor: "operator",
      });
      expect(saved).toMatchObject({ status: "saved", revision: 1 });
      await editHook(f);
      const metadata = await f.dependencies.artifacts!.readApprovalMetadata!({ projectId, stage: "script" });
      if (metadata.status !== "available") throw new Error("Missing pending script metadata");
      const [approvalBytes, decisionBytes] = await Promise.all([readFile(approvalPath), readFile(decisionPath)]);
      const pending = await service.readNumericSpeechPreparation({ projectId });
      expect(pending).toMatchObject({ status: "ready", revision: 1, snapshot: { approval: "pending",
        artifactVersion: metadata.metadata.artifactVersion, artifactHash: metadata.metadata.artifactHash,
        snapshotToken: expect.stringMatching(/^sha256:[a-f0-9]{64}$/),
        segments: expect.arrayContaining([{ segmentId: "script-hook", text: editedHook }, { segmentId: "script-timeline", text: timeline }]),
      } });
      expect(pending).not.toEqual(old);
      expect(await service.readNumericSpeechPreparation({ projectId })).toEqual(pending);
      expect(await service.readCurrent({ projectId })).toMatchObject({ status: "blocked" });
      expect(await service.readNumericPronunciationPreview({
        projectId, expressionId: point.expression.expressionId, binding: point.bindings["new-synthesis"],
      })).toMatchObject({ status: "blocked" });
      await expect(f.client.generateNarration(projectId)).rejects.toMatchObject({ payload: { status: "blocked" } });
      expect([f.audioFactoryCalls, f.audioCalls, f.alignmentCalls]).toEqual([0, 0, 0]);
      expect(await readFile(approvalPath)).toEqual(approvalBytes);
      expect(await readFile(decisionPath)).toEqual(decisionBytes);

      expect(await f.client.approveStage(projectId, {
        stage: "script", artifactVersion: metadata.metadata.artifactVersion,
        artifactHash: metadata.metadata.artifactHash, approver: "operator",
      })).toMatchObject({ status: "approved" });
      const approved = await service.readNumericSpeechPreparation({ projectId });
      expect(approved).toMatchObject({ status: "ready", revision: 1, snapshot: { approval: "current",
        artifactHash: metadata.metadata.artifactHash,
      } });
      if (approved.status !== "ready" || pending.status !== "ready") throw new Error("Expected both snapshots");
      expect(approved.snapshot.snapshotToken).not.toBe(pending.snapshot.snapshotToken);
    } finally { await f.cleanup(); }
  });

  it("rejects a mixed preparation read when an editorial write replaces the source during the read", async () => {
    const f = await pacingShellFixture({ scriptText: { hook: originalHook } });
    try {
      const { projectId, dependencies } = f;
      let replaced = false;
      const runtime = createNumericSpeechRuntime({
        workspace: { loadProject: dependencies.workspace.loadProject! },
        artifacts: {
          readApprovalMetadata: dependencies.artifacts!.readApprovalMetadata!,
          async loadActiveArtifactSet(input) {
            const result = await dependencies.artifacts!.loadActiveArtifactSet!(input);
            if (!replaced) { replaced = true; await editHook(f); }
            return result;
          },
        },
        approvals: { readApproval: dependencies.approvals!.readApproval! },
        createId: randomUUID, now: () => "2026-12-14T06:00:00Z",
      });
      expect(await runtime.readNumericSpeechPreparation({ projectId })).toMatchObject({ status: "blocked", reason: "conflict" });
      expect(await runtime.readNumericSpeechPreparation({ projectId })).toMatchObject({ status: "ready",
        snapshot: { approval: "pending", segments: expect.arrayContaining([{ segmentId: "script-hook", text: editedHook }]) },
      });
    } finally { await f.cleanup(); }
  });
});
