/** Internal read orchestration. A renderer constructs the scope; callers cannot
 * supply authority or cache keys. Only identical service reads within one pass
 * share work. A fresh pass discards those results; pure preparation can survive
 * only after comparing fresh actual input. Completion/cancellation disables reuse
 * even for async descendants. Persistent results and mutation authority are not owned here. */
import { AsyncLocalStorage } from "node:async_hooks";
import { isDeepStrictEqual } from "node:util";
import { currentInspection, inspectionCheckpoint } from "../render/render-inspection.js";

interface Inspection {
  readonly projectId: string;
  active: boolean;
  readonly barriers: Map<object, Promise<() => Promise<boolean>>>;
  readonly preparations: Map<object, Map<string, { input: unknown; value: unknown }>>;
}
interface Pass {
  readonly inspection: Inspection;
  readonly reads: Map<object, Promise<unknown>>;
}
const scope = new AsyncLocalStorage<Pass>();
const pureScope = new AsyncLocalStorage<Pick<Inspection, "active" | "preparations">>();

/** Ordinary domain operations may share detached pure preparation without
 * creating an authority/read cache or an inspection barrier scope. */
export async function withReadPreparation<T>(read: () => Promise<T>): Promise<T> {
  if (scope.getStore()?.inspection.active || pureScope.getStore()?.active) return read();
  const preparation = { active: true, preparations: new Map() };
  try { return await pureScope.run(preparation, read); }
  finally { preparation.active = false; preparation.preparations.clear(); }
}

/** Always constructs independent authority, including for nested public preflights. */
export async function runReadInspection<T>(projectId: string, read: () => Promise<T>): Promise<T> {
  const inspection: Inspection = { projectId, active: true, barriers: new Map(), preparations: new Map() };
  const clear = () => { inspection.active = false; inspection.preparations.clear(); };
  const signal = currentInspection()?.signal;
  signal?.addEventListener("abort", clear, { once: true });
  try { inspectionCheckpoint(); return await scope.run({ inspection, reads: new Map() }, read); }
  finally { clear(); signal?.removeEventListener("abort", clear); }
}

/** Internal pure preparation only. A module-private token and semantic role
 * retain one detached actual input, never a claimed hash or completed readiness.
 * Callers must keep retained values private and independently validate acceptance.
 * Fresh passes reread evidence before this exact comparison; nested inspections
 * and late descendants cannot borrow another operation's preparation. */
export function reuseInspectionPreparation<I, T>(key: object, role: string, input: I, prepare: (snapshot: I) => T, retain: (value: T) => boolean = () => true): T {
  inspectionCheckpoint();
  const inspection = scope.getStore()?.inspection ?? pureScope.getStore();
  const detach = (): I => (Buffer.isBuffer(input) ? Buffer.from(input) : structuredClone(input)) as I;
  if (!inspection?.active) return prepare(detach());
  let entries = inspection.preparations.get(key);
  if (!entries) { entries = new Map(); inspection.preparations.set(key, entries); }
  const existing = entries.get(role);
  if (existing && (Buffer.isBuffer(existing.input) && Buffer.isBuffer(input)
    ? existing.input.equals(input) : isDeepStrictEqual(existing.input, input))) return existing.value as T;
  // Replace rather than accumulating historical variants, including on failure.
  entries.delete(role);
  const snapshot = detach();
  const value = prepare(snapshot);
  inspectionCheckpoint();
  if (inspection.active && retain(value)) entries.set(role, { input: snapshot, value });
  return value;
}

/** Keep before/after authority guards while replacing all reusable read evidence. */
export function freshInspectionPass<T>(read: () => Promise<T>): Promise<T> {
  const pass = scope.getStore();
  return pass ? scope.run({ inspection: pass.inspection, reads: new Map() }, read) : read();
}

/** Keys are private service instances, never caller-supplied hashes/revisions.
 * The read itself still performs its complete current evidence validation. */
export function shareInspectionRead<T>(projectId: string, key: object, read: () => Promise<T>): Promise<T> {
  inspectionCheckpoint();
  const pass = scope.getStore();
  if (!pass?.inspection.active || pass.inspection.projectId !== projectId) return read();
  const existing = pass.reads.get(key);
  if (existing) return existing as Promise<T>;
  const pending = Promise.resolve().then(read);
  pass.reads.set(key, pending);
  return pending;
}

/** Captures a real initial authority stamp once and retains its fresh verifier
 * across passes. Outside an inspection no extra guard or reuse is introduced. */
export async function retainInspectionBarrier(projectId: string, key: object, capture: () => Promise<() => Promise<boolean>>): Promise<void> {
  const pass = scope.getStore();
  if (!pass?.inspection.active || pass.inspection.projectId !== projectId) return;
  let barrier = pass.inspection.barriers.get(key);
  if (!barrier) {
    barrier = Promise.resolve().then(capture);
    pass.inspection.barriers.set(key, barrier);
  }
  await barrier;
}

/** Runs after the final domain pass; failed or changed authority cannot be ready. */
export async function verifyInspectionBarriers(): Promise<boolean> {
  inspectionCheckpoint();
  const pass = scope.getStore();
  if (!pass?.inspection.active) return false;
  for (const barrier of pass.inspection.barriers.values()) {
    inspectionCheckpoint();
    if (!await (await barrier)()) return false;
  }
  return true;
}
