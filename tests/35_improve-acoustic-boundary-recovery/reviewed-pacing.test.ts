import { afterEach, describe, expect, it, vi } from "vitest";
import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createNativeReviewFixture } from "./fixtures/native-review-fixture.js";
import { createBoundaryReviewService } from "../../src/timeline/boundary-review-service.js";
import { createBoundaryReviewStorage } from "../../src/timeline/boundary-review-storage.js";
import { planScenePacing } from "../../src/timeline/scene-pacing-planner.js";
import { createPacingMediaAdapter } from "../../src/timeline/pacing-media-adapter.js";
import { formatPacedCaptions } from "../../src/timeline/pacing-captions.js";
import { verifyRecoveryPacingPlan } from "../../src/timeline/recovery-pacing-reader.js";
import { boundaryReviewDocumentPath } from "../../src/shared/boundary-review-contracts.js";

const roots: string[] = [];
afterEach(async () => { for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true }); });

async function fixture(two: boolean) {
  const f = await createNativeReviewFixture(two); roots.push(f.root);
  await writeFile(join(f.root, "project.json"), JSON.stringify({ projectId: "p" }));
  const storage = createBoundaryReviewStorage({ resolveProject: async () => f.root });
  const service = createBoundaryReviewService({ previewReader: f.reader, storage,
    now: () => "2026-11-10T10:00:00.000Z", createId: (() => { let id = 0; return () => `review-${++id}`; })() });
  const current = await service.readBoundaryReview({ projectId: "p", boundaryId: f.boundaryId });
  if (current.status !== "ready") throw new Error(JSON.stringify(current));
  const saved = await service.confirmBoundaryReview({ projectId: "p", boundaryId: f.boundaryId,
    expectedBindingHash: current.binding.bindingHash, expectedRevision: current.revision,
    candidateId: current.candidates[0].candidateId, previewPairId: current.previews[0].previewPairId,
    listeningConfirmed: true, actor: "test operator", note: "Simulated listening for deterministic runtime proof." });
  expect(saved.status).toBe("saved");
  return { ...f, storage, service, current };
}

describe("explicit reviewed pacing", () => {
  it.each([false, true])("consumes current saved listening authority without fabricating model confidence; join=%s", async two => {
    const f = await fixture(two);
    const source = await Promise.all(f.source.inputs.narration.segments.map(s => readFile(join(f.root, s.audioArtifactRef))));
    const snapshot = await f.storage.read("p");
    if (snapshot.status !== "read") throw new Error("Expected saved review");
    const media = createPacingMediaAdapter({ projectPath: f.root });
    const result = await planScenePacing({ inputs: f.source.inputs, pcmReader: media, speechEdgeProvider: f.provider,
      recovery: { projectId: "p", review: snapshot,
        readBoundaryCandidates: (boundaryId: string) => f.reader.readBoundaryCandidates({ projectId: "p", boundaryId }) } } as any);
    expect(result.status).toBe("planned");
    if (result.status !== "planned") throw new Error(JSON.stringify(result));
    expect(result.plan).toMatchObject({ schemaVersion: 5, acceptancePolicy: "boundary-recovery-v2",
      reviewAuthority: { revision: 1, documentBytesHash: snapshot.documentBytesHash },
      boundaries: [{ recovery: { outcome: "operator-reviewed", evidence: { schemaVersion: 4,
        decision: { method: "operator-reviewed", judgment: { speechEdgeAuthority: "operator-listening" } } } } }] });
    expect(result.plan).not.toHaveProperty("acousticEvidence");
    const formatted = formatPacedCaptions({ inputs: f.source.inputs, plan: result.plan });
    expect(formatted.status).toBe("formatted");
    const produced = await media.materialize({ plan: result.plan });
    expect(produced.status).toBe("materialized");
    if (result.plan.schemaVersion !== 5) throw new Error("Expected current recovery plan");
    const calls = vi.mocked(f.provider.verify).mock.calls.length;
    const documentPath = join(f.root, boundaryReviewDocumentPath), originalDocument = await readFile(documentPath);
    expect(await verifyRecoveryPacingPlan({ source: f.source, plan: result.plan, review: snapshot })).toEqual([]);
    await writeFile(documentPath, Buffer.concat([originalDocument, Buffer.from("\n")]));
    const changed = await f.storage.read("p");
    if (changed.status !== "read") throw new Error("Expected changed actual bytes");
    expect(await verifyRecoveryPacingPlan({ source: f.source, plan: result.plan, review: changed })).not.toEqual([]);
    await writeFile(documentPath, originalDocument);
    const changedSource = structuredClone(f.source);
    (changedSource.inputs.editorial.scriptApproval as any).artifactHash = "changed-source";
    expect(await verifyRecoveryPacingPlan({ source: changedSource, plan: result.plan, review: snapshot })).not.toEqual([]);
    expect(vi.mocked(f.provider.verify).mock.calls.length).toBe(calls);
    const revoked = await f.service.revokeBoundaryReview({ projectId: "p", boundaryId: f.boundaryId,
      expectedBindingHash: f.current.binding.bindingHash, expectedRevision: 1,
      decisionId: snapshot.document!.history[0].decisionId, actor: "test operator", reason: "Withdraw simulated confirmation." });
    expect(revoked.status).toBe("revoked");
    const latest = await f.storage.read("p");
    if (latest.status !== "read") throw new Error("Expected revoked authority");
    const afterRevoke = vi.mocked(f.provider.verify).mock.calls.length;
    expect(await verifyRecoveryPacingPlan({ source: f.source, plan: result.plan, review: latest })).not.toEqual([]);
    expect(vi.mocked(f.provider.verify).mock.calls.length).toBe(afterRevoke);
    expect(await Promise.all(f.source.inputs.narration.segments.map(s => readFile(join(f.root, s.audioArtifactRef))))).toEqual(source);
  });
});
