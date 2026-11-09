import { afterEach, describe, expect, it } from "vitest";
import { readFile, writeFile, rm, mkdir, readdir, symlink, chmod, truncate } from "node:fs/promises";
import { join } from "node:path";
import { createBoundaryReviewService } from "../../src/timeline/boundary-review-service.js";
import { createBoundaryReviewStorage } from "../../src/timeline/boundary-review-storage.js";
import { boundaryReviewDocumentPath } from "../../src/shared/boundary-review-contracts.js";
import { inspectBoundaryReviewDocument } from "../../src/timeline/boundary-contract-validation.js";
import { createNativeReviewFixture } from "./fixtures/native-review-fixture.js";
import { legacyFixture, hash, seal } from "./fixtures/recovery-contract-fixture.js";
import { createBoundaryPreviewReader } from "../../src/timeline/boundary-preview-reader.js";
import { boundaryReviewStorageLimits } from "../../src/timeline/boundary-review-storage.js";
import type { BoundaryReviewDocumentV2, BoundaryReviewEventV2 } from "../../src/shared/boundary-review-contracts.js";
import { createHash } from "node:crypto";

const roots: string[] = [];
afterEach(async () => { for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true }); });
async function fixture(two = false) {
  const f = await createNativeReviewFixture(two); roots.push(f.root);
  // Existing narration journals require an independently identifiable project.
  await writeFile(join(f.root, "project.json"), JSON.stringify({ projectId: "p" }));
  let id = 0;
  const storage = createBoundaryReviewStorage({ resolveProject: async (projectId: string) => projectId === "p" ? f.root : undefined });
  const dependencies = { previewReader: f.reader, storage, now: () => "2026-11-09T12:00:00.000Z", createId: () => `review-${++id}` };
  const service = createBoundaryReviewService(dependencies);
  const target = { projectId: "p", boundaryId: f.boundaryId };
  const state = await service.readBoundaryReview(target);
  expect(state.status).toBe("ready");
  if (state.status !== "ready") throw new Error(JSON.stringify(state));
  const input = { ...target, expectedRevision: state.revision, expectedBindingHash: state.binding.bindingHash,
    candidateId: state.candidates[0].candidateId, previewPairId: state.previews[0].previewPairId,
    listeningConfirmed: true as const, actor: "operator", note: "Listened to original and proposed passage at the marked point." };
  return { ...f, service, storage, dependencies, target, state, input, path: join(f.root, boundaryReviewDocumentPath) };
}

describe("durable explicit boundary listening authority", () => {
  it.each([false, true])("confirms exact native previews, reloads and revokes without activating successors; join=%s", async two => {
    const f = await fixture(two);
    expect(f.state.revision).toBe(0);
    await expect(readFile(f.path)).rejects.toMatchObject({ code: "ENOENT" });
    const original = await Promise.all(f.source.inputs.narration.segments.map(s => readFile(join(f.root, s.audioArtifactRef))));
    const saved = await f.service.confirmBoundaryReview(f.input);
    expect(saved).toMatchObject({ status: "saved", ...f.target, bindingHash: f.input.expectedBindingHash,
      revision: 1, nextAction: "generate-timeline", decision: { action: "confirm", schemaVersion: 2,
        candidate: f.state.candidates[0], previews: f.state.previews[0], listeningConfirmed: true,
        judgment: { speechEdgeAuthority: "operator-listening", modelUncertainty: ["lexical-confidence", "model-endpoints", "model-anchors"] } } });
    const doc = JSON.parse(await readFile(f.path, "utf8"));
    expect(inspectBoundaryReviewDocument(doc, "p").status).toBe("compatible");
    const restarted = createBoundaryReviewService(f.dependencies);
    const loaded = await restarted.readBoundaryReview(f.target);
    expect(loaded).toMatchObject({ status: "ready", revision: 1, decisions: [{ state: "saved" }] });
    const revoked = await restarted.revokeBoundaryReview({ ...f.target, expectedBindingHash: f.input.expectedBindingHash,
      expectedRevision: 1, decisionId: doc.history[0].decisionId, actor: "operator", reason: "Withdraw listening judgment." });
    expect(revoked).toMatchObject({ status: "revoked", revision: 2, nextAction: "generate-timeline" });
    const history = JSON.parse(await readFile(f.path, "utf8"));
    expect(history.history[0]).toEqual(doc.history[0]);
    expect(history.history[1]).toMatchObject({ previousHash: doc.history[0].hash, targetDecisionId: doc.history[0].decisionId });
    expect(inspectBoundaryReviewDocument(history, "p").status).toBe("compatible");
    expect(await restarted.readBoundaryReview(f.target)).toMatchObject({ status: "ready", revision: 2, decisions: [{ state: "revoked" }] });
    expect(await Promise.all(f.source.inputs.narration.segments.map(s => readFile(join(f.root, s.audioArtifactRef))))).toEqual(original);
    expect(await readdir(join(f.root, "artifacts/production-timeline"))).toEqual(["boundary-reviews.json"]);
    expect(JSON.parse(await readFile(join(f.root, "project.json"), "utf8"))).toEqual({ projectId: "p" });
  });
  it.each(["listening", "note", "actor", "force", "path", "frame", "revision", "binding", "candidate", "preview"])("rejects invalid or stale %s without creating authority", async kind => {
    const f = await fixture(), request: any = { ...f.input };
    if (kind === "listening") request.listeningConfirmed = false;
    if (kind === "note") request.note = " ";
    if (kind === "actor") request.actor = " ";
    if (["force", "path", "frame"].includes(kind)) request[kind] = kind === "force" ? true : 0;
    if (kind === "revision") request.expectedRevision = 1;
    if (kind === "binding") request.expectedBindingHash = hash("obsolete");
    if (kind === "candidate") request.candidateId = "obsolete";
    if (kind === "preview") request.previewPairId = "obsolete";
    expect(await f.service.confirmBoundaryReview(request)).toMatchObject({ status: "blocked" });
    await expect(readFile(f.path)).rejects.toMatchObject({ code: "ENOENT" });
  });
  it("serializes competing mutations with one winning expected revision", async () => {
    const f = await fixture();
    const results = await Promise.all([f.service.confirmBoundaryReview(f.input), createBoundaryReviewService(f.dependencies).confirmBoundaryReview(f.input)]);
    expect(results.filter(r => r.status === "saved")).toHaveLength(1);
    expect(results.filter(r => r.status === "blocked")).toHaveLength(1);
    expect(results.find(r => r.status === "blocked")).toMatchObject({ reason: "conflict" });
    expect(JSON.parse(await readFile(f.path, "utf8")).history).toHaveLength(1);
    expect(await f.service.confirmBoundaryReview(f.input)).toMatchObject({ status: "blocked", reason: "conflict" });
  });
  it.each(["corrupt", "unsupported", "legacy", "symlink"])("preserves %s authority rather than initializing over it", async kind => {
    const f = await fixture(); await mkdir(join(f.root, "artifacts/production-timeline"), { recursive: true });
    const data = kind === "corrupt" ? "{bad" : JSON.stringify(kind === "legacy" ? legacyFixture().document : { schemaVersion: 99 });
    if (kind === "symlink") { await writeFile(join(f.root, "unrelated.json"), data); await symlink(join(f.root, "unrelated.json"), f.path); }
    else await writeFile(f.path, data);
    expect(await f.service.confirmBoundaryReview(f.input)).toMatchObject({ status: "blocked" });
    expect(await readFile(f.path, "utf8")).toBe(data);
  });
  it("retains literal valid V1 history on read and refuses to relabel it for append", async () => {
    const f = await fixture(), legacy = legacyFixture();
    const { bindingHash: _old, ...base } = legacy.binding;
    const bound = { ...base, projectId: "p", boundaryId: f.boundaryId };
    const binding = { ...bound, bindingHash: hash(bound) };
    const { hash: _eventHash, ...e } = legacy.event;
    const event = seal({ ...e, projectId: "p", boundaryId: f.boundaryId, binding, bindingHash: binding.bindingHash,
      candidate: { ...e.candidate, bindingHash: binding.bindingHash } });
    const doc = seal({ schemaVersion: 1, projectId: "p", revision: 1, history: [event] });
    expect(inspectBoundaryReviewDocument(doc, "p").status).toBe("compatible");
    await mkdir(join(f.root, "artifacts/production-timeline"), { recursive: true });
    const bytes = JSON.stringify(doc); await writeFile(f.path, bytes);
    expect(await f.service.readBoundaryReview(f.target)).toMatchObject({ status: "ready", revision: 1,
      decisions: [{ state: "stale", decision: event }], history: [event] });
    expect(await f.service.confirmBoundaryReview({ ...f.input, expectedRevision: 1 })).toMatchObject({ status: "blocked", reason: "conflict" });
    expect(await readFile(f.path, "utf8")).toBe(bytes);
  });
  it.each(["crop", "speech", "missing-runtime", "changed-source"])("revalidates and rejects newly unsafe or unavailable %s at confirmation", async kind => {
    const f = await fixture();
    if (kind === "changed-source") (f.source.inputs.editorial as any).scriptApproval.artifactHash = hash("changed");
    if (kind === "speech") f.mutate(e => { for (const c of e.boundaries[0].crops) {
      c.outgoing.endSeconds = 2.2; c.outgoing.originalSupport.endSeconds = 2.2; c.outgoing.intersectedSupport.endSeconds = 2.2;
    } });
    if (kind === "crop") f.mutate(e => { e.boundaries[0].crops[1].incoming.startSeconds += .05;
      e.boundaries[0].crops[1].incoming.originalSupport.startSeconds += .05; e.boundaries[0].crops[1].incoming.intersectedSupport.startSeconds += .05; });
    const unavailable = createBoundaryPreviewReader({ readCurrent: f.readCurrent, speechEdgeProvider: {
      verify: async () => ({ status: "blocked", issues: [{ code: "pacing-tool-unavailable", message: "Pinned runtime unavailable." }] }) } });
    const service = kind === "missing-runtime" ? createBoundaryReviewService({ ...f.dependencies, previewReader: unavailable }) : f.service;
    const result = await service.confirmBoundaryReview(f.input);
    expect(result).toMatchObject({ status: "blocked" });
    if (kind === "missing-runtime") expect(result).toMatchObject({ issues: [expect.objectContaining({ code: "runtime-unavailable" })] });
    await expect(readFile(f.path)).rejects.toMatchObject({ code: "ENOENT" });
  });
  it("rechecks sources at the final barrier and rolls back the provisional confirmation", async () => {
    const f = await fixture(); let calls = 0;
    // One provider call to prepare, one before publication, one before commit.
    f.mutate(() => { if (++calls === 3) (f.source.inputs.editorial as any).scriptApproval.artifactHash = hash("source-race"); });
    expect(await f.service.confirmBoundaryReview(f.input)).toMatchObject({ status: "blocked", reason: "conflict" });
    expect(calls).toBe(3);
    await expect(readFile(f.path)).rejects.toMatchObject({ code: "ENOENT" });
    const journal = await latestJournal(f.root);
    expect(journal.value.status).toBe("rolled-back");
  });
  it.each(["before", "during", "after-write"])("cancels %s confirmation and preserves prior history", async when => {
    const f = await fixture(), controller = new AbortController(); let calls = 0;
    if (when === "before") controller.abort();
    else f.mutate(() => { if (++calls === (when === "during" ? 1 : 3)) controller.abort(); });
    expect(await f.service.confirmBoundaryReview({ ...f.input, signal: controller.signal })).toMatchObject({ status: "blocked", reason: "cancelled" });
    await expect(readFile(f.path)).rejects.toMatchObject({ code: "ENOENT" });
    await expect(readFile(join(f.root, ".narration-mutation.lock/owner.json"))).rejects.toMatchObject({ code: "ENOENT" });
  });
  it("supersedes only this boundary and rejects old or already-revoked targets", async () => {
    const f = await fixture();
    const first = await f.service.confirmBoundaryReview(f.input);
    const second = await f.service.confirmBoundaryReview({ ...f.input, expectedRevision: 1 });
    if (first.status !== "saved" || second.status !== "saved") throw new Error(JSON.stringify([first, second]));
    const revoke = { ...f.target, expectedBindingHash: f.input.expectedBindingHash, expectedRevision: 2,
      actor: "operator", reason: "Withdraw", decisionId: first.decision.decisionId };
    expect(await f.service.revokeBoundaryReview(revoke)).toMatchObject({ status: "blocked", reason: "conflict" });
    expect(await f.service.revokeBoundaryReview({ ...revoke, decisionId: second.decision.decisionId })).toMatchObject({ status: "revoked", revision: 3 });
    expect(await f.service.revokeBoundaryReview({ ...revoke, expectedRevision: 3, decisionId: second.decision.decisionId })).toMatchObject({ status: "blocked", reason: "conflict" });
    expect(JSON.parse(await readFile(f.path, "utf8")).history).toHaveLength(3);
  });
  it("keeps pause-only review reusable but requires the current proposed preview for a new confirmation", async () => {
    const f = await fixture(); expect((await f.service.confirmBoundaryReview(f.input)).status).toBe("saved");
    const previewReader = createBoundaryPreviewReader({ readCurrent: f.readCurrent, speechEdgeProvider: f.provider, policy: { scenePauseSeconds: .9 } });
    const service = createBoundaryReviewService({ ...f.dependencies, previewReader });
    const changed = await service.readBoundaryReview(f.target);
    expect(changed).toMatchObject({ status: "ready", revision: 1, decisions: [{ state: "saved" }] });
    if (changed.status !== "ready") throw new Error(JSON.stringify(changed));
    expect(changed.binding).toEqual(f.state.binding); expect(changed.candidates).toEqual(f.state.candidates);
    expect(changed.previews[0].previewPairId).not.toBe(f.input.previewPairId);
    expect(await service.confirmBoundaryReview({ ...f.input, expectedRevision: 1 })).toMatchObject({ status: "blocked", reason: "conflict" });
  });
  it("allows explicit revocation of a stale confirmation against the new current source binding", async () => {
    const f = await fixture(), first = await f.service.confirmBoundaryReview(f.input);
    if (first.status !== "saved") throw new Error(JSON.stringify(first));
    (f.source.inputs.editorial as any).scriptApproval.artifactHash = hash("new-approved-source");
    const state = await f.service.readBoundaryReview(f.target);
    expect(state).toMatchObject({ status: "ready", decisions: [{ state: "stale" }] });
    if (state.status !== "ready") throw new Error(JSON.stringify(state));
    expect(await f.service.revokeBoundaryReview({ ...f.target, expectedRevision: 1, expectedBindingHash: state.binding.bindingHash,
      decisionId: first.decision.decisionId, actor: "operator", reason: "Withdraw stale judgment." })).toMatchObject({ status: "revoked", revision: 2 });
  });
  it.each([false, true])("read-only reads block interrupted journals, explicit mutation recovers then appends; prior history=%s", async prior => {
    const f = await fixture();
    if (prior) expect((await f.service.confirmBoundaryReview(f.input)).status).toBe("saved");
    const revision = prior ? 1 : 0;
    const before = prior ? await readFile(f.path) : undefined;
    expect((await f.service.confirmBoundaryReview({ ...f.input, expectedRevision: revision })).status).toBe("saved");
    const journal = await latestJournal(f.root);
    journal.value.status = "pending";
    await mkdir(join(journal.directory, "staging"));
    await writeFile(journal.path, JSON.stringify(journal.value));
    const interruptedBytes = await readFile(f.path), pendingBytes = await readFile(journal.path);
    const restarted = createBoundaryReviewService(f.dependencies);
    expect(await restarted.readBoundaryReview(f.target)).toMatchObject({ status: "blocked" });
    expect(await f.storage.read("p")).toMatchObject({ status: "blocked" });
    expect(await readFile(f.path)).toEqual(interruptedBytes); expect(await readFile(journal.path)).toEqual(pendingBytes);
    expect(await restarted.confirmBoundaryReview({ ...f.input, expectedRevision: revision })).toMatchObject({ status: "saved", revision: revision + 1 });
    const recovered = JSON.parse(await readFile(f.path, "utf8"));
    expect(recovered.history).toHaveLength(revision + 1);
    if (before) expect(recovered.history[0]).toEqual(JSON.parse(before.toString()).history[0]);
    expect(JSON.parse(await readFile(journal.path, "utf8")).status).toBe("rolled-back");
    await expect(readdir(join(journal.directory, "staging"))).rejects.toMatchObject({ code: "ENOENT" });
  });
  it("preserves divergent newer review bytes and blocks recovery rather than rolling them back", async () => {
    const f = await fixture(); expect((await f.service.confirmBoundaryReview(f.input)).status).toBe("saved");
    const journal = await latestJournal(f.root); journal.value.status = "pending";
    await writeFile(journal.path, JSON.stringify(journal.value));
    const newer = Buffer.from(`${await readFile(f.path, "utf8")} `); await writeFile(f.path, newer);
    expect(await f.service.confirmBoundaryReview(f.input)).toMatchObject({ status: "blocked" });
    expect(await readFile(f.path)).toEqual(newer); expect(JSON.parse(await readFile(journal.path, "utf8")).status).toBe("pending");
  });
  it("fails actionably on unwritable review storage without losing prior authority", async () => {
    const f = await fixture(); expect((await f.service.confirmBoundaryReview(f.input)).status).toBe("saved");
    const before = await readFile(f.path), directory = join(f.root, "artifacts/production-timeline");
    await chmod(directory, 0o500);
    try { expect(await f.service.confirmBoundaryReview({ ...f.input, expectedRevision: 1 })).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "storage-failed" })] }); }
    finally { await chmod(directory, 0o700); }
    expect(await readFile(f.path)).toEqual(before);
    expect(await f.service.confirmBoundaryReview({ ...f.input, expectedRevision: 1 })).toMatchObject({ status: "saved", revision: 2 });
  });
  it("bounds document reads before parsing oversized authority", async () => {
    const f = await fixture(); await mkdir(join(f.root, "artifacts/production-timeline"), { recursive: true });
    await writeFile(f.path, "{}"); await truncate(f.path, boundaryReviewStorageLimits.maximumDocumentBytes + 1);
    expect(await f.storage.read("p")).toMatchObject({ status: "blocked", reason: "unavailable" });
  });
  it.each(["first-check", "final-check", "actual-bytes"])("CAS checks %s and retains the previous confirmation", async kind => {
    const f = await fixture(); expect((await f.service.confirmBoundaryReview(f.input)).status).toBe("saved");
    const before = await readFile(f.path), old = JSON.parse(before.toString()) as BoundaryReviewDocumentV2;
    const { hash: _hash, ...priorEvent } = old.history[0];
    const nextEvent = seal({ ...priorEvent, revision: 2, decisionId: "next", previousHash: old.history[0].hash }) as BoundaryReviewEventV2;
    const document = seal({ schemaVersion: 2 as const, projectId: "p", revision: 2, history: [...old.history, nextEvent] });
    let checks = 0;
    const result = await f.storage.withMutation("p", async () => {
      const appended = await f.storage.append({ projectId: "p", expectedRevision: 1,
        expectedDocumentBytesHash: `sha256:${createHash("sha256").update(before).digest("hex")}`, document,
        revalidate: async () => {
          checks++;
          if (kind === "actual-bytes" && checks === 1) await writeFile(f.path, `${before.toString()} `);
          return kind === "actual-bytes" || checks !== (kind === "first-check" ? 1 : 2);
        } });
      if (appended.status === "blocked") return appended;
      return { status: "saved", ...f.target, bindingHash: f.input.expectedBindingHash, revision: 2, decision: nextEvent, nextAction: "generate-timeline" };
    });
    expect(result).toMatchObject({ status: "blocked", reason: "conflict" });
    expect(await readFile(f.path, "utf8")).toBe(before.toString() + (kind === "actual-bytes" ? " " : ""));
    expect((await f.service.readBoundaryReview(f.target))).toMatchObject({ status: "ready", revision: 1 });
  });
  it("permits only one append attempt per mutation scope, including simultaneous attempts", async () => {
    const f = await fixture(); expect((await f.service.confirmBoundaryReview(f.input)).status).toBe("saved");
    const snapshot = await f.storage.read("p");
    if (snapshot.status !== "read" || snapshot.document?.schemaVersion !== 2) throw new Error(JSON.stringify(snapshot));
    const { hash: _hash, ...base } = snapshot.document.history[0];
    const decision = seal({ ...base, revision: 2, decisionId: "next", previousHash: snapshot.document.history[0].hash });
    const document = seal({ schemaVersion: 2 as const, projectId: "p", revision: 2, history: [...snapshot.document.history, decision] });
    const append = { projectId: "p", expectedRevision: 1, expectedDocumentBytesHash: snapshot.documentBytesHash, document, revalidate: async () => true };
    expect(await f.storage.append(append)).toMatchObject({ status: "blocked", reason: "conflict" });
    const result = await f.storage.withMutation("p", async () => {
      const outcomes = await Promise.all([f.storage.append(append), f.storage.append(append)]);
      expect(outcomes.filter(r => r.status === "saved")).toHaveLength(1);
      expect(outcomes.filter(r => r.status === "blocked")).toHaveLength(1);
      return { status: "saved", ...f.target, bindingHash: f.input.expectedBindingHash, revision: 2, decision, nextAction: "generate-timeline" };
    });
    expect(result).toMatchObject({ status: "saved", revision: 2 });
    expect(JSON.parse(await readFile(f.path, "utf8")).revision).toBe(2);
  });
  it("keeps review reads and previews unchanged while another mutation owns the project", async () => {
    const f = await fixture(); let enter!: () => void, release!: () => void;
    const entered = new Promise<void>(resolve => { enter = resolve; });
    const waiting = new Promise<void>(resolve => { release = resolve; });
    const operation = f.storage.withMutation("p", async () => {
      enter(); await waiting;
      return { status: "blocked", reason: "cancelled", issues: [] };
    });
    await entered;
    try {
      expect(await f.service.readBoundaryReview(f.target)).toMatchObject({ status: "blocked" });
      expect(await f.service.readBoundaryAudio({ ...f.target, expectedBindingHash: f.input.expectedBindingHash,
        previewId: f.state.previews[0].original.previewId })).toMatchObject({ status: "blocked" });
      expect(await f.service.confirmBoundaryReview(f.input)).toMatchObject({ status: "blocked", reason: "conflict" });
      await expect(readFile(f.path)).rejects.toMatchObject({ code: "ENOENT" });
    } finally { release(); await operation; }
  });
});

async function latestJournal(root: string) {
  const directory = join(root, "artifacts/narration/transactions");
  const entries = await readdir(directory);
  const journals = await Promise.all(entries.map(async id => {
    const path = join(directory, id, "journal.json");
    return { path, directory: join(directory, id), value: JSON.parse(await readFile(path, "utf8")) };
  }));
  if (journals.length === 1) return journals[0];
  // The most recent append is the journal whose allowed bytes match the current
  // authority, independent of UUID ordering or filesystem modification time.
  const current = `sha256:${createHash("sha256").update(await readFile(join(root, boundaryReviewDocumentPath))).digest("hex")}`;
  const latest = journals.find(j => j.value.status === "committed" && j.value.documents.some((d: any) => d.path === boundaryReviewDocumentPath && d.allowed.at(-1) === current));
  if (!latest) throw new Error("No committed journal matches current review bytes.");
  return latest;
}
