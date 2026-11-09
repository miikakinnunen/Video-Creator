import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdtemp, writeFile, rm, open, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { withSourceAudioReadPolicy, readSourceAudioIdentity } from "../../src/filesystem/source-audio-read.js";
import { hashPcmFile } from "../../src/filesystem/pcm-wave.js";
import { createProductionTimelineInputReader } from "../../src/timeline/timeline-input-reader.js";
const roots: string[] = [];
afterEach(async () => { vi.restoreAllMocks(); for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true }); });
async function fixture() {
  const root = await mkdtemp(join(tmpdir(), "source-audio-read-")); roots.push(root);
  const bytes = Buffer.alloc(196611);
  for (let i = 0; i < bytes.length; i++) bytes[i] = i % 256;
  // A multi-byte character straddles the 64 KiB read boundary.
  Buffer.from("€").copy(bytes, 65535);
  await writeFile(join(root, "audio.wav"), bytes);
  const probe = await open(join(root, "audio.wav"));
  const prototype = Object.getPrototypeOf(probe); await probe.close();
  return { root, bytes, prototype };
}
const hash = (value: string | Buffer) => `sha256:${createHash("sha256").update(value).digest("hex")}`;
describe("bounded source preparation audio reads", () => {
  it("rejects oversized source before reading payload bytes", async () => {
    const f = await fixture(), read = vi.spyOn(f.prototype, "read");
    await expect(withSourceAudioReadPolicy({ maximumBytes: 1024 }, () => readSourceAudioIdentity(f.root, "audio.wav")))
      .rejects.toMatchObject({ kind: "limit" });
    expect(read).not.toHaveBeenCalled();
  });
  it("forwards cancellation during streaming and settles owned file work", async () => {
    const f = await fixture(), controller = new AbortController();
    const original = f.prototype.read;
    const read = vi.spyOn(f.prototype, "read").mockImplementationOnce(async function(this: unknown, ...args: unknown[]) {
      const value = await original.apply(this, args); controller.abort(); return value;
    });
    await expect(withSourceAudioReadPolicy({ maximumBytes: 300000, signal: controller.signal }, () => readSourceAudioIdentity(f.root, "audio.wav")))
      .rejects.toMatchObject({ name: "AbortError" });
    expect(read).toHaveBeenCalledTimes(1);
    // A new operation has no inherited cancellation or completed-read cache.
    expect((await readSourceAudioIdentity(f.root, "audio.wav")).inputAudioHash).toBe(hash(f.bytes));
  });
  it("retains distinct native and legacy UTF-8 registration hashes", async () => {
    const f = await fixture();
    expect(await withSourceAudioReadPolicy({ maximumBytes: f.bytes.length }, () => readSourceAudioIdentity(f.root, "audio.wav")))
      .toEqual({ inputAudioHash: hash(f.bytes), registrationHash: hash(f.bytes.toString("utf8")) });
  });
  it("does not impose the review-only size policy on subsequent ordinary reads", async () => {
    const f = await fixture();
    await expect(withSourceAudioReadPolicy({ maximumBytes: 1 }, () => readSourceAudioIdentity(f.root, "audio.wav"))).rejects.toMatchObject({ kind: "limit" });
    expect((await readSourceAudioIdentity(f.root, "audio.wav")).inputAudioHash).toBe(hash(f.bytes));
  });
  it("rejects symlink escapes without reading unrelated content", async () => {
    const f = await fixture(); await symlink(join(f.root, "audio.wav"), join(f.root, "linked.wav"));
    await expect(withSourceAudioReadPolicy({ maximumBytes: 300000 }, () => readSourceAudioIdentity(f.root, "linked.wav"))).rejects.toThrow();
  });
  it("cannot relax an outer byte ceiling through a nested reader policy", async () => {
    const f = await fixture();
    await expect(withSourceAudioReadPolicy({ maximumBytes: 1 }, () => withSourceAudioReadPolicy({ maximumBytes: 300000 },
      () => readSourceAudioIdentity(f.root, "audio.wav")))).rejects.toMatchObject({ kind: "limit" });
  });
  it("retains a typed size failure when an upstream reader catches it", async () => {
    const f = await fixture();
    await expect(withSourceAudioReadPolicy({ maximumBytes: 1 }, async () => {
      await readSourceAudioIdentity(f.root, "audio.wav").catch(() => undefined);
      return { status: "ready" };
    })).rejects.toMatchObject({ kind: "limit" });
  });
  it("forwards scoped cancellation into native PCM hashing without an explicit signal argument", async () => {
    const f = await fixture(), controller = new AbortController(), file = await open(join(f.root, "audio.wav"));
    const original = f.prototype.read;
    vi.spyOn(f.prototype, "read").mockImplementationOnce(async function(this: unknown, ...args: unknown[]) {
      const value = await original.apply(this, args); controller.abort(); return value;
    });
    try {
      await expect(withSourceAudioReadPolicy({ maximumBytes: 300000, signal: controller.signal }, () => hashPcmFile(file)))
        .rejects.toMatchObject({ name: "AbortError" });
    } finally { await file.close(); }
  });
  it("settles sibling production readers before surfacing a failed source branch", async () => {
    let release!: () => void, settled = false, siblingClosed = false;
    const wait = new Promise<void>(resolve => { release = resolve; });
    const blocked = async () => ({ status: "blocked" as const, issues: [] });
    const reader = createProductionTimelineInputReader({ editorial: { readCurrent: async () => { throw new Error("Source failure"); } },
      narration: { readCurrent: async () => { await wait; siblingClosed = true; return blocked(); } },
      speechTiming: { readCurrent: blocked }, captions: { readCurrent: blocked } });
    const pending = reader.read({ projectId: "p" });
    const observed = pending.then(() => { settled = true; }, () => { settled = true; });
    try { await new Promise(resolve => setImmediate(resolve)); expect(settled).toBe(false); }
    finally { release(); await observed; }
    await expect(pending).rejects.toThrow("Source failure"); expect(siblingClosed).toBe(true);
  });
});
