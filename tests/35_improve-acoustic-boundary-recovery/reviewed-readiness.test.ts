import { afterEach, describe, expect, it, vi } from "vitest";
import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createNativeReviewFixture } from "./fixtures/native-review-fixture.js";
import { createBoundaryReviewService } from "../../src/timeline/boundary-review-service.js";
import { createBoundaryReviewStorage } from "../../src/timeline/boundary-review-storage.js";
import { createBoundaryReviewReader } from "../../src/timeline/boundary-review-reader.js";
import { createPacedTimelineGeneration } from "../../src/timeline/paced-timeline-generation.js";
import { createProductionTimelineService } from "../../src/timeline/production-timeline-service.js";
import { freshInspectionPass, runReadInspection, verifyInspectionBarriers, withReadPreparation } from "../../src/diagnostics/read-inspection-operation.js";
import { boundaryReviewDocumentPath } from "../../src/shared/boundary-review-contracts.js";
import type { ProductionTimelineFile } from "../../src/timeline/index.js";
import { validateProductionTimelineCoverage } from "../../src/timeline/timeline-coverage.js";

const roots: string[] = [];
afterEach(async () => { for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true }); });

async function fixture({ two = false, hasQuiet = true, confirm = true, quietEndSeconds }: {
  two?: boolean; hasQuiet?: boolean; confirm?: boolean; quietEndSeconds?: number;
} = {}) {
  const f = await createNativeReviewFixture(two, 1, .62, hasQuiet, quietEndSeconds); roots.push(f.root);
  if (quietEndSeconds !== undefined) f.mutate(evidence => {
    for (const crop of evidence.boundaries[0].crops) crop.incoming.characterProbabilities.fill(.99);
  });
  await writeFile(join(f.root, "project.json"), JSON.stringify({ projectId: "p" }));
  const storage = createBoundaryReviewStorage({ resolveProject: async () => f.root });
  const documentReader = createBoundaryReviewReader({ resolveProject: async () => f.root });
  let id = 0;
  const review = createBoundaryReviewService({ previewReader: f.reader, storage,
    now: () => "2026-11-10T12:00:00.000Z", createId: () => `decision-${++id}` });
  if (confirm) {
    const current = await review.readBoundaryReview({ projectId: "p", boundaryId: f.boundaryId });
    if (current.status !== "ready") throw new Error(JSON.stringify(current));
    expect((await review.confirmBoundaryReview({ projectId: "p", boundaryId: f.boundaryId,
      expectedBindingHash: current.binding.bindingHash, expectedRevision: 0, candidateId: current.candidates[0].candidateId,
      previewPairId: current.previews[0].previewPairId, listeningConfirmed: true, actor: "test operator",
      note: "Simulated confirmation for currentness proof, no human listening claim." })).status).toBe("saved");
  }
  let timeline: ProductionTimelineFile | undefined, reads = 0, registeredReads = 0, inputReads = 0;
  const policy = { algorithmVersion: 5 as const, scenePauseSeconds: 1, sceneVisualLeadInSeconds: .4 };
  const inputReader = { read: async () => {
    inputReads++;
    return { status: "ready" as const, value: structuredClone(f.source.inputs) };
  } };
  const generation = createPacedTimelineGeneration({ inputReader, locateProject: async () => f.root, policy,
    now: () => "2026-11-10T12:00:00.000Z", boundarySources: { readCurrent: async () => {
      registeredReads++;
      return f.readCurrent();
    } },
    boundaryReviewDocuments: { read: async (projectId, signal) => { reads++; return documentReader.read(projectId, signal); } },
    createSpeechEdgeProvider: () => f.provider,
    publication: {
      recover: async () => ({ status: "recovered" }),
      publish: async input => {
        if (!await input.verifyCurrent()) return { status: "blocked", issues: [{ code: "pacing-publication-failed", message: "Current source changed." }] };
        timeline = input.timeline;
        return { status: "published", timeline };
      },
      inspect: async () => timeline ? { status: "ready", timeline, cues: [] } : { status: "missing" },
    },
  });
  const result = await withReadPreparation(() => generation.generate({ projectId: "p", nonSpeech: [] }));
  expect(result.status, JSON.stringify(result.status === "blocked" ? result.issues : [])).toBe("generated");
  const service = createProductionTimelineService({ inputReader, pacingGeneration: generation, pacingPolicy: policy,
    readPacingBlockers: async () => [],
    now: () => "2026-11-10T12:00:00.000Z", precision: 3, toleranceSeconds: .001,
    persistence: { read: async () => ({ status: "current", timeline: timeline! }),
      save: async () => { throw new Error("Inspection cannot save"); }, invalidate: async () => { throw new Error("Inspection cannot invalidate"); } } });
  reads = registeredReads = inputReads = 0;
  return { ...f, service, storage, review, timeline: () => timeline!, reads: () => reads,
    sourceReads: () => ({ inputReads, registeredReads }),
    documentPath: join(f.root, boundaryReviewDocumentPath) };
}

describe("current saved review authority inside readiness", () => {
  it("still inserts a pause when quiet ends within 200 ms of the incoming word", async () => {
    const f = await fixture({ two: true, confirm: false, quietEndSeconds: 2.41 });
    expect(f.timeline().pacing!.boundaries[0]).toMatchObject({
      recovery: { outcome: "automatic", evidence: { decision: { method: "ctc-refined" } } },
      insertedSilenceId: expect.any(String),
    });
  });

  it("publishes the original audio when quiet ends more than 200 ms before the incoming word", async () => {
    const f = await fixture({ two: true, confirm: false, quietEndSeconds: 2.39 });
    const timeline = f.timeline(), plan = timeline.pacing!;
    expect(plan).toMatchObject({ insertedSilences: [], boundaries: [{ recovery: {
      outcome: "pause-omitted", reason: "incoming-quiet-too-far", insertedFrames: 0,
    } }] });
    expect(plan.boundaries[0]).not.toHaveProperty("insertedSilenceId");
    const pcm = await Promise.all(plan.sourceRanges.map(async range => (await readFile(join(f.root, range.derivedMedia!.artifactRef))).subarray(44)));
    expect(Buffer.concat(pcm)).toEqual(f.pcm);
    expect((await f.service.readiness({ projectId: "p" })).status).toBe("ready");

    Object.assign(f.source.inputs.editorial.storyboardScenes[1], { narration: "Unrelated scene wording." });
    expect(await f.service.generate({ projectId: "p", nonSpeech: [] }))
      .toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "unsafe-scene-boundary" })] });
    expect(f.timeline()).toBe(timeline);
  });

  it("blocks an explicit editorial interval at an unresolved boundary and can regenerate without it", async () => {
    const f = await fixture();
    const previous = f.timeline();
    const boundary = previous.pacing!.boundaries[0];
    const current = await f.review.readBoundaryReview({ projectId: "p", boundaryId: f.boundaryId });
    const snapshot = await f.storage.read("p");
    if (current.status !== "ready" || snapshot.status !== "read") throw new Error("Expected current review");
    expect((await f.review.revokeBoundaryReview({ projectId: "p", boundaryId: f.boundaryId,
      expectedBindingHash: current.binding.bindingHash, expectedRevision: current.revision,
      decisionId: snapshot.document!.history[0].decisionId, actor: "test operator", reason: "Withdraw simulated confirmation." })).status).toBe("revoked");

    const result = await f.service.generate({ projectId: "p", nonSpeech: [{
      kind: "pause", spanId: "requested-pause", afterSceneId: boundary.outgoingSceneId, durationSeconds: .5, reason: "Editorial beat",
    }] });
    expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({
      code: "invalid-span-order", spanId: "requested-pause", sceneId: boundary.outgoingSceneId,
      message: expect.stringContaining("Remove or move"),
    })] });
    expect(f.timeline()).toBe(previous);

    const regenerated = await f.service.generate({ projectId: "p", nonSpeech: [] });
    expect(regenerated.status, JSON.stringify(regenerated.status === "blocked" ? regenerated.issues : [])).toBe("generated");
    expect(f.timeline().pacing).toMatchObject({ insertedSilences: [], boundaries: [{ recovery: {
      outcome: "pause-omitted", insertedFrames: 0, reason: "review-unconfirmed",
    } }] });
    expect((await f.service.readiness({ projectId: "p" })).status).toBe("ready");
  });

  it.each([false, true])("preserves every native sample with no eligible cut; two sources=%s", async two => {
    const f = await fixture({ two, hasQuiet: false, confirm: false });
    const timeline = f.timeline(), plan = timeline.pacing;
    if (plan?.schemaVersion !== 5) throw new Error("Expected current pacing");
    const [boundary] = plan.boundaries;
    expect(boundary.recovery).toMatchObject({ outcome: "pause-omitted", reason: "no-quiet-interval", targetSilenceSeconds: 1, insertedFrames: 0 });
    expect(boundary).not.toHaveProperty("insertedSilenceId");
    expect(boundary.visualSwitchSeconds).toBeCloseTo((boundary.productionSpeechEndSeconds + boundary.productionNextSpeechSeconds) / 2, 10);
    expect(plan.insertedSilences).toEqual([]);
    expect(plan.sourceRanges).toHaveLength(two ? 2 : 1);
    expect(plan.captionMappings.map(cue => cue.sceneId)).toEqual(expect.arrayContaining([boundary.outgoingSceneId, boundary.incomingSceneId]));
    const pcm = await Promise.all(plan.sourceRanges.map(async range => (await readFile(join(f.root, range.derivedMedia!.artifactRef))).subarray(44)));
    expect(Buffer.concat(pcm)).toEqual(f.pcm);
    const calls = vi.mocked(f.provider.verify).mock.calls.length;
    expect((await f.service.readiness({ projectId: "p" })).status).toBe("ready");
    expect(vi.mocked(f.provider.verify).mock.calls.length).toBe(calls);

    const forged = structuredClone(timeline);
    Object.assign(forged.pacing!.boundaries[0], { insertedSilenceId: "forged-insertion" });
    expect(validateProductionTimelineCoverage(forged, f.source.inputs).valid).toBe(false);
    const path = join(f.root, plan.sourceRanges[0].sourceAudioArtifactRef);
    await writeFile(path, Buffer.from("invalid source"));
    expect((await f.service.readiness({ projectId: "p" })).status).not.toBe("ready");
    expect((await f.service.generate({ projectId: "p", nonSpeech: [] })).status).toBe("blocked");
    expect(f.timeline()).toBe(timeline);
  });

  it("preserves the previous timeline when acoustic setup is unavailable", async () => {
    const f = await fixture({ confirm: false });
    const previous = f.timeline();
    vi.mocked(f.provider.verify).mockResolvedValueOnce({ status: "blocked", issues: [{
      code: "pacing-tool-unavailable", message: "Restore the pinned acoustic runtime.",
    }] });
    expect(await f.service.generate({ projectId: "p", nonSpeech: [] })).toMatchObject({ status: "blocked", issues: [
      { code: "pacing-tool-unavailable", message: "Restore the pinned acoustic runtime." },
    ] });
    expect(f.timeline()).toBe(previous);
  });

  it("shares reads only within a pass, rereads across fresh passes/barriers and the next operation, without inference or writes", async () => {
    const f = await fixture(), calls = vi.mocked(f.provider.verify).mock.calls.length;
    const bytes = await readFile(f.documentPath), audio = await readFile(join(f.root, f.source.inputs.narration.segments[0].audioArtifactRef));
    await runReadInspection("p", async () => {
      expect((await f.service.readiness({ projectId: "p" })).status).toBe("ready");
      expect(f.sourceReads()).toEqual({ inputReads: 1, registeredReads: 1 });
      const first = f.reads();
      expect((await f.service.readiness({ projectId: "p" })).status).toBe("ready");
      expect(f.reads()).toBe(first);
      await freshInspectionPass(async () => expect((await f.service.readiness({ projectId: "p" })).status).toBe("ready"));
      expect(f.reads()).toBeGreaterThan(first);
      const second = f.reads();
      expect(await verifyInspectionBarriers()).toBe(true);
      expect(f.reads()).toBeGreaterThan(second);
    });
    const completed = f.reads();
    expect((await f.service.readiness({ projectId: "p" })).status).toBe("ready");
    expect(f.reads()).toBeGreaterThan(completed);
    expect(vi.mocked(f.provider.verify).mock.calls.length).toBe(calls);
    expect(await readFile(f.documentPath)).toEqual(bytes);
    expect(await readFile(join(f.root, f.source.inputs.narration.segments[0].audioArtifactRef))).toEqual(audio);
  });

  it.each(["document", "source"])("rejects changed actual %s authority at a fresh pass and final barrier", async kind => {
    const f = await fixture(), calls = vi.mocked(f.provider.verify).mock.calls.length;
    await runReadInspection("p", async () => {
      expect((await f.service.readiness({ projectId: "p" })).status).toBe("ready");
      if (kind === "document") await writeFile(f.documentPath, Buffer.concat([await readFile(f.documentPath), Buffer.from("\n")]));
      else (f.source.inputs.editorial.scriptApproval as any).artifactHash = "changed-current-source";
      expect(await verifyInspectionBarriers()).toBe(false);
      await freshInspectionPass(async () => expect((await f.service.readiness({ projectId: "p" })).status).toBe("stale"));
    });
    expect((await f.service.readiness({ projectId: "p" })).status).toBe("stale");
    expect(vi.mocked(f.provider.verify).mock.calls.length).toBe(calls);
  });

  it("reports malformed review storage as a hard failure in readiness and generation", async () => {
    const f = await fixture();
    const previous = f.timeline();
    const calls = vi.mocked(f.provider.verify).mock.calls.length;
    await writeFile(f.documentPath, "{");

    const readiness = await f.service.readiness({ projectId: "p" });
    const generation = await f.service.generate({ projectId: "p", nonSpeech: [] });
    for (const result of [readiness, generation]) {
      expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({
        code: "pacing-storage-failed", message: expect.stringContaining("preserve"),
      })] });
    }
    expect(f.timeline()).toBe(previous);
    expect(await readFile(f.documentPath, "utf8")).toBe("{");
    expect(vi.mocked(f.provider.verify).mock.calls.length).toBe(calls);
  });
});
