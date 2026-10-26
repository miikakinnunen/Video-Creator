import { describe, expect, it } from "vitest";
import { rawCacheFixture } from "./raw-cache-fixtures.js";
import { reconcileScriptSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { approvedSegments, measuredTiming } from "./fixtures.js";

describe("durable source conflict and publication recovery", () => {
  it.each([false, true])("blocks unreadable source audio after restart (timing exists: %s)", async generated => {
    const f = rawCacheFixture("Two people pass him by, but a Samaritan stops.", "Two people pass him by to Samaritan stops.");
    if (generated) expect((await f.service().generate({ projectId: "p" })).status).toBe("generated");
    f.dependencies.audioHasher.hash = async () => { throw new Error("ENOENT: source WAV missing"); };
    expect(await f.service().readiness({ projectId: "p" })).toMatchObject({ status: "blocked",
      issues: [{ code: "missing-audio", segmentId: "s", message: expect.stringMatching(/restore|regenerate/i) }] });
    expect(f.calls()).toBe(generated ? 1 : 0);
  });

  it("persists exact original conflict, source bindings and recovery across restart", async () => {
    const f = rawCacheFixture("We carefully did not watch these stars through instruments today.", "We carefully did watch these stars through instruments today.");
    let failure: any;
    Object.assign(f.store, { readFailure: async () => failure, writeFailure: async (_input: unknown, value: unknown) => { failure = structuredClone(value); } });
    const result = await f.service().generate({ projectId: "p" });
    expect(result.status).toBe("blocked");
    expect(failure).toMatchObject({ schemaVersion: 1, projectId: "p", rawTimingHash: expect.any(String), approvedTextHash: expect.any(String),
      issues: [{ code: "caption-correspondence-unresolved", conflict: { approvedText: "not", observedText: "", approvedRange: { tokenStart: 3, tokenEnd: 4 },
        beforeAnchors: expect.any(Array), afterAnchors: expect.any(Array) } }] });
    const read = await f.service().readiness({ projectId: "p" });
    expect(read).toMatchObject({ status: "blocked", issues: failure.issues });
    expect(f.calls()).toBe(1);
  });

  it.each(["audio", "script"])("rechecks %s bindings before caching or publishing", async kind => {
    const f = rawCacheFixture("Two people pass him by, but a Samaritan stops.", "Two people pass him by to Samaritan stops.");
    if (kind === "audio") {
      let hashes = 0;
      f.dependencies.audioHasher.hash = async () => ++hashes === 1 ? "sha256:fixture-audio" : "sha256:changed";
    } else {
      const align = f.dependencies.alignment.align;
      f.dependencies.alignment.align = async () => { const result = await align(); f.state.segments[0].text = "Changed script."; return result; };
    }
    expect((await f.service().generate({ projectId: "p" })).status).toBe("blocked");
    expect(f.current()).toBeUndefined(); expect(f.rawCache()).toBeUndefined();
  });

  it("returns actionable storage recovery and keeps the raw journal after current publication fails", async () => {
    const f = rawCacheFixture("Two people pass him by, but a Samaritan stops.", "Two people pass him by to Samaritan stops.");
    f.store.writeCurrent = async () => { throw new Error("fixture current-store failure"); };
    const result = await f.service().generate({ projectId: "p" });
    expect(result).toMatchObject({ status: "blocked", issues: [{ code: "caption-storage-failed", message: expect.stringMatching(/write access.*artifacts\/narration/i) }] });
    expect(f.rawCache()).toEqual(f.raw);
    expect(f.current()).toBeUndefined();
    expect((await f.service().readiness({ projectId: "p" })).status).toBe("blocked");
  });

  it("does not present old successful timing as current after a newer unresolved raw attempt", async () => {
    const f = rawCacheFixture("Two people pass him by, but a Samaritan stops.", "Two people pass him by to Samaritan stops.");
    expect((await f.service().generate({ projectId: "p" })).status).toBe("generated");
    const before = structuredClone(f.current());
    (f.raw.segments[0].phrases[0].words![5] as any).text = "not";
    expect((await f.service().generate({ projectId: "p" })).status).toBe("blocked");
    expect(f.current()).toEqual(before);
    expect(await f.service().readiness({ projectId: "p" })).toMatchObject({ status: "blocked", issues: [{ conflict: { observedText: "not", approvedText: "but a" } }] });
  });

  it("rejects a source race during current timing activation and rechecks it on read", async () => {
    const f = rawCacheFixture("Two people pass him by, but a Samaritan stops.", "Two people pass him by to Samaritan stops.");
    const write = f.store.writeCurrent;
    f.store.writeCurrent = async timing => { await write(timing); f.state.segments[0].text = "The approved source changed."; };
    expect((await f.service().generate({ projectId: "p" })).status).toBe("blocked");
    expect((await f.service().readiness({ projectId: "p" })).status).not.toBe("ready");
  });

  it("uses additional original context within eight positions when the nearest four repeat", () => {
    const approved = "We carefully watch the bright stars through these instruments today. They quietly watch the bright stars through those instruments tomorrow.";
    const result = reconcileScriptSpeechTiming({ timing: measuredTiming(approved.replace("the bright", "the dim")), approvedSegments: approvedSegments(approved) });
    expect(result.status).toBe("resolved");
    if (result.status === "resolved") expect(result.timing.reconciliation!.corrections[0].contextWordIds.length).toBeGreaterThan(4);
  });
});
