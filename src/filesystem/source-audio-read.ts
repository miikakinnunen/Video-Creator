/** Streams original source identities without allocating a whole WAV. Explicit
 * review preparation scopes byte ceilings and cancellation across existing
 * timing/numeric readers; ordinary reads retain their previous size policy. */
import { AsyncLocalStorage } from "node:async_hooks";
import { constants, type Stats } from "node:fs";
import { open, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { StringDecoder } from "node:string_decoder";
import { containedProjectFile } from "./contained-project-files.js";

export class SourceAudioReadError extends Error {
  constructor(readonly kind: "limit" | "stale" | "invalid", message: string) { super(message); }
}
interface Scope { maximumBytes: number; signal?: AbortSignal; accepting: boolean; pending: Set<Promise<unknown>>; failure?: unknown }
const policies = new AsyncLocalStorage<Scope>();
/** Native PCM readers inherit cancellation/ceilings during source preparation. */
export function sourceAudioReadPolicy(): Readonly<{ maximumBytes: number; signal?: AbortSignal }> | undefined { return policies.getStore(); }
const identity = (s: Stats) => [s.dev, s.ino, s.size, s.mtimeMs, s.ctimeMs].join(":");

/** No completed cache crosses calls. Even when an upstream reader translates a
 * file error into a generic blocker, the scope retains its specific failure. */
export async function withSourceAudioReadPolicy<T>(policy: { readonly maximumBytes: number; readonly signal?: AbortSignal }, operation: () => Promise<T>): Promise<T> {
  if (!Number.isSafeInteger(policy.maximumBytes) || policy.maximumBytes <= 0) throw new SourceAudioReadError("limit", "Source byte ceiling must be a positive safe integer.");
  const parent = policies.getStore();
  const signal = parent?.signal && policy.signal ? AbortSignal.any([parent.signal, policy.signal]) : policy.signal ?? parent?.signal;
  const scope: Scope = { maximumBytes: Math.min(parent?.maximumBytes ?? Infinity, policy.maximumBytes), signal, accepting: true, pending: new Set() };
  return policies.run(scope, async () => {
    let result: T;
    try { signal?.throwIfAborted(); result = await operation(); }
    finally {
      scope.accepting = false;
      await Promise.allSettled([...scope.pending]);
    }
    signal?.throwIfAborted();
    if (scope.failure) throw scope.failure;
    return result;
  });
}

/** Native binary SHA-256 and the existing UTF-8-decoded workspace registration
 * hash remain distinct. The incremental decoder preserves split characters. */
export function readSourceAudioIdentity(root: string, artifactRef: string, maximumBytes = Infinity): Promise<{ inputAudioHash: string; registrationHash: string }> {
  const scope = policies.getStore();
  const run = async () => {
    if (scope && !scope.accepting) throw new SourceAudioReadError("stale", "Source preparation already settled.");
    const signal = scope?.signal, limit = Math.min(scope?.maximumBytes ?? Infinity, maximumBytes);
    signal?.throwIfAborted();
    const path = await containedProjectFile(root, artifactRef);
    const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    try {
      signal?.throwIfAborted();
      const before = await file.stat();
      if (!before.isFile()) throw new SourceAudioReadError("invalid", "Original audio must be a contained regular file.");
      if (before.size > limit) throw new SourceAudioReadError("limit", `Original audio exceeds the ${limit}-byte source limit.`);
      const binary = createHash("sha256"), registered = createHash("sha256"), decoder = new StringDecoder("utf8"), chunk = Buffer.alloc(65536);
      let position = 0;
      for (;;) {
        signal?.throwIfAborted();
        const { bytesRead } = await file.read(chunk, 0, Math.min(chunk.length, limit - position + 1), position);
        if (!bytesRead) break;
        position += bytesRead;
        if (position > limit) throw new SourceAudioReadError("limit", "Original audio grew beyond its source byte limit.");
        const bytes = chunk.subarray(0, bytesRead);
        binary.update(bytes); registered.update(decoder.write(bytes));
      }
      registered.update(decoder.end()); signal?.throwIfAborted();
      const after = await file.stat(), current = await stat(await containedProjectFile(root, artifactRef));
      if (identity(before) !== identity(after) || identity(before) !== identity(current)) throw new SourceAudioReadError("stale", "Original audio changed during source preparation.");
      return { inputAudioHash: `sha256:${binary.digest("hex")}`, registrationHash: `sha256:${registered.digest("hex")}` };
    } finally { await file.close(); }
  };
  const work = run().catch(error => { if (scope && !scope.failure) scope.failure = error; throw error; });
  if (scope) {
    scope.pending.add(work);
    void work.then(() => scope.pending.delete(work), () => scope.pending.delete(work));
  }
  return work;
}
