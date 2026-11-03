/** Internal read orchestration. A renderer constructs the scope; callers cannot
 * supply authority or cache keys. Only identical service reads within one pass
 * share work. A fresh pass discards those results, and completion disables reuse
 * even for async descendants. Persistent results and mutation authority are not owned here. */
import { AsyncLocalStorage } from "node:async_hooks";
import { inspectionCheckpoint } from "../render/render-inspection.js";

interface Inspection {
  readonly projectId: string;
  active: boolean;
  readonly barriers: Map<object, Promise<() => Promise<boolean>>>;
}
interface Pass {
  readonly inspection: Inspection;
  readonly reads: Map<object, Promise<unknown>>;
}
const scope = new AsyncLocalStorage<Pass>();

/** Always constructs independent authority, including for nested public preflights. */
export async function runReadInspection<T>(projectId: string, read: () => Promise<T>): Promise<T> {
  const inspection: Inspection = { projectId, active: true, barriers: new Map() };
  try { return await scope.run({ inspection, reads: new Map() }, read); }
  finally { inspection.active = false; }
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
