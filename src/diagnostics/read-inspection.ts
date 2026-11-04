/** Request-local, opt-in inspection telemetry. Tracks real settlement even after
 * its caller stops waiting; it does not cancel, cache or authorize domain reads.
 * Domain modules supply constant operation names, never content or file paths. */
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { inspectionCheck } from "../render/render-inspection.js";

export interface InspectionDiagnosticEvent {
  readonly requestId: string;
  readonly projectId: string;
  readonly packageIdentity?: { readonly packageId: string; readonly packageVersion: number; readonly packageHash: string };
  readonly spanId: number;
  readonly parentSpanId?: number;
  readonly operation: string;
  readonly event: "started" | "settled";
  readonly outcome?: "fulfilled" | "rejected";
  readonly elapsedMs: number;
  readonly cancelled: boolean;
  readonly invocations: Readonly<Record<string, number>>;
  readonly outstanding: readonly { readonly spanId: number; readonly operation: string }[];
}

export interface InspectionDiagnostics {
  readonly onEvent: (event: InspectionDiagnosticEvent) => void;
  /** Monotonic milliseconds; defaults to performance.now(). */
  readonly now?: () => number;
  /** Observation only; cancellation ownership belongs to inspection orchestration. */
  readonly signal?: AbortSignal;
}

type State = {
  requestId: string;
  projectId: string;
  diagnostics: InspectionDiagnostics;
  now: () => number;
  sequence: number;
  invocations: Record<string, number>;
  outstanding: Map<number, string>;
  packageIdentity?: InspectionDiagnosticEvent["packageIdentity"];
  cancelled?: boolean;
};
const scope = new AsyncLocalStorage<{ state: State; parentSpanId?: number }>();

/** Rebase a trusted worker's nested spans into the owning request's diagnostics. */
export function createInspectionDiagnosticRelay(): {
  onEvent(event: InspectionDiagnosticEvent): void;
  clear(): void;
  cancel(): void;
} | undefined {
  const context = scope.getStore();
  if (!context) return undefined;
  const ids = new Map<number, number>();
  const counts: Record<string, number> = {};
  const outstanding = new Set<number>();
  const clear = () => {
    for (const previous of outstanding) context.state.outstanding.delete(previous);
    outstanding.clear();
  };
  return { clear, cancel() { context.state.cancelled = true; }, onEvent(event) {
    const { state } = context;
    const id = (remote: number) => {
      let local = ids.get(remote);
      if (local === undefined) { local = ++state.sequence; ids.set(remote, local); }
      return local;
    };
    clear();
    for (const span of event.outstanding) {
      const local = id(span.spanId);
      outstanding.add(local); state.outstanding.set(local, span.operation);
    }
    for (const [operation, count] of Object.entries(event.invocations)) {
      state.invocations[operation] = (state.invocations[operation] ?? 0) + count - (counts[operation] ?? 0);
      counts[operation] = count;
    }
    if (event.packageIdentity) state.packageIdentity = event.packageIdentity;
    try {
      state.diagnostics.onEvent({ ...event, requestId: state.requestId, projectId: state.projectId,
        spanId: id(event.spanId), parentSpanId: event.parentSpanId === undefined ? context.parentSpanId : id(event.parentSpanId),
        cancelled: event.cancelled || state.cancelled === true || (state.diagnostics.signal?.aborted ?? false),
        invocations: { ...state.invocations },
        outstanding: [...state.outstanding].map(([spanId, operation]) => ({ spanId, operation })) });
    } catch { /* An observer cannot affect inspection. */ }
  } };
}

/** Starts an independent diagnostic scope, including for overlapping requests. */
export function inspectRead<T>(projectId: string, diagnostics: InspectionDiagnostics | undefined, operation: () => Promise<T>): Promise<T> {
  if (!diagnostics) return operation();
  const state: State = { projectId, requestId: randomUUID(), diagnostics, now: diagnostics.now ?? (() => performance.now()), sequence: 0, invocations: {}, outstanding: new Map() };
  return scope.run({ state }, () => traceInspection("preflight", operation));
}

/** Instruments a nested read only when an enclosing inspection opted in. */
export async function traceInspection<T>(operation: string, read: () => Promise<T>): Promise<T> {
  return inspectionCheck(operation, () => traceDiagnostic(operation, read));
}

/** Telemetry for a boundary already owned by inspectionCheck; adds no second check. */
export async function traceDiagnostic<T>(operation: string, read: () => Promise<T>): Promise<T> {
  const context = scope.getStore();
  if (!context) return read();
  const { state, parentSpanId } = context;
  const spanId = ++state.sequence, started = state.now();
  state.invocations[operation] = (state.invocations[operation] ?? 0) + 1;
  state.outstanding.set(spanId, operation);
  const emit = (event: "started" | "settled", outcome?: "fulfilled" | "rejected") => {
    // Telemetry consumers cannot alter validation outcomes. No exception text,
    // returned domain object or path is ever copied into the public event.
    try {
      state.diagnostics.onEvent({ requestId: state.requestId, projectId: state.projectId,
        ...(state.packageIdentity ? { packageIdentity: { ...state.packageIdentity } } : {}),
        spanId, ...(parentSpanId === undefined ? {} : { parentSpanId }), operation, event,
        ...(outcome ? { outcome } : {}), elapsedMs: state.now() - started,
        cancelled: state.cancelled === true || (state.diagnostics.signal?.aborted ?? false),
        invocations: { ...state.invocations },
        outstanding: [...state.outstanding].map(([id, name]) => ({ spanId: id, operation: name })) });
    } catch { /* Diagnostics must not turn a successful read into a failure. */ }
  };
  emit("started");
  try {
    const value = await scope.run({ state, parentSpanId: spanId }, read);
    state.outstanding.delete(spanId);
    emit("settled", "fulfilled");
    return value;
  } catch (error) {
    state.outstanding.delete(spanId);
    emit("settled", "rejected");
    throw error;
  }
}

/** Attach only a package identity independently obtained by the domain reader. */
export function inspectedPackage(identity: NonNullable<InspectionDiagnosticEvent["packageIdentity"]>): void {
  const context = scope.getStore();
  if (context) context.state.packageIdentity = { packageId: identity.packageId, packageVersion: identity.packageVersion, packageHash: identity.packageHash };
}
