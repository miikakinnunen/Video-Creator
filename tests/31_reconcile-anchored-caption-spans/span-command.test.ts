import { describe, expect, it } from "vitest";
import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { runNarrationCommand } from "../../src/entrypoint/narration-command.js";
import { createProductionSpeechTimingService } from "../../src/narration/production-speech-timing-service.js";
import { narrationCaptionFixture } from "../26_align-caption-quality-contracts/fixtures/narration-caption-fixture.js";
import { createScriptArtifactFixture } from "../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { createActiveApprovalFixture } from "../07_approval-workflow/fixtures/approval-fixtures.js";
import { timingFixture } from "../30_improve-caption-boundary-reconciliation/fixtures.js";
import type { SpeechTimingFile } from "../../src/narration/index.js";

describe("typed anchored caption refresh command", () => {
  it("uses production reconciliation and caption storage without TTS or alignment", async () => {
    const approved = "Two people pass him by, but a Samaritan stops.";
    const base = timingFixture(approved);
    const segment = { ...base.segments[0], segmentId: "script-hook", audioArtifactRef: "artifacts/narration/audio/script-hook.wav" };
    const f = await narrationCaptionFixture([segment]);
    try {
      let calls = 0;
      let timing: SpeechTimingFile = { ...base, projectId: f.input.projectId, segments: [{ ...segment,
        phrases: segment.phrases.map(p => ({ ...p, text: "Two people pass him by to Samaritan stops.",
          words: p.words!.flatMap((w, i) => i === 5 ? [{ ...w, text: "to", endSeconds: p.words![6].endSeconds }] : i === 6 ? [] : [w]) })) }] };
      const productionTiming = createProductionSpeechTimingService({ now: () => f.state.updatedAt,
        narrationReader: { readCurrent: async () => f.state }, audioHasher: { hash: async () => "sha256:audio" },
        alignment: { align: async () => { calls++; throw new Error("command called alignment"); } },
        timingStore: { readCurrent: async () => timing, writeCurrent: async value => { timing = value; } }, provenance: base.provenance });
      const editorial = createScriptArtifactFixture();
      const result = await runNarrationCommand({ command: "timing", ...f.input, alignmentMode: "reuse-current", dependencies: {
        now: () => f.state.updatedAt, createId: () => "command-caption-successor", workspace: f.workspace,
        scriptReader: { readApprovedScript: async () => ({ status: "read", script: { ...editorial, sections: editorial.sections.map(s => s.kind === "hook" ? { ...s, text: approved } : s) },
          metadata: { stage: "script", artifactId: "script", artifactVersion: 1, artifactHash: "sha256:script-v1" } }) },
        approvalReader: { readScriptApproval: async () => ({ status: "current", approval: createActiveApprovalFixture("script") }) },
        providerSelection: { loadTtsProviderId: async () => "kokoro-local" },
        providerFactory: { create: async () => { calls++; throw new Error("command called TTS"); } }, productionTiming } });
      expect(result).toMatchObject({ ok: true, code: "subtitle-timing-generated", data: { status: "generated", warnings: [expect.objectContaining({ code: "script-word-reconciled",
        replacement: expect.objectContaining({ observedText: "to", approvedText: "but a", sourceWordIds: expect.any(Array) }) })] } });
      expect(calls).toBe(0);
      expect(timing.reconciliation).toMatchObject({ algorithmVersion: 3 });
      const captions = JSON.parse(await readFile(join(f.projectPath, "artifacts/narration/subtitles.json"), "utf8"));
      expect(captions.cues.map((c: { text: string }) => c.text).join(" ")).toContain(approved);
    } finally { await rm(f.root, { recursive: true, force: true }); }
  });
});
