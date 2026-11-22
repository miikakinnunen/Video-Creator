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

const roots: string[] = [];
afterEach(async () => { for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true }); });

async function fixture() {
  const f = await createNativeReviewFixture(); roots.push(f.root);
  await writeFile(join(f.root, "project.json"), JSON.stringify({ projectId: "p" }));
  const storage = createBoundaryReviewStorage({ resolveProject: async () => f.root });
  const documentReader = createBoundaryReviewReader({ resolveProject: async () => f.root });
  let id = 0;
  const review = createBoundaryReviewService({ previewReader: f.reader, storage,
    now: () => "2026-11-10T12:00:00.000Z", createId: () => `decision-${++id}` });
  const current = await review.readBoundaryReview({ projectId: "p", boundaryId: f.boundaryId });
  if (current.status !== "ready") throw new Error(JSON.stringify(current));
  expect((await review.confirmBoundaryReview({ projectId: "p", boundaryId: f.boundaryId,
    expectedBindingHash: current.binding.bindingHash, expectedRevision: 0, candidateId: current.candidates[0].candidateId,
    previewPairId: current.previews[0].previewPairId, listeningConfirmed: true, actor: "test operator",
    note: "Simulated confirmation for currentness proof, no human listening claim." })).status).toBe("saved");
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
  expect((await withReadPreparation(() => generation.generate({ projectId: "p", nonSpeech: [] }))).status).toBe("generated");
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
