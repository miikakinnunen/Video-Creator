/** Owns response deadlines separately from actual read/process settlement. */
import { AsyncLocalStorage } from "node:async_hooks";
import type { RenderIssue, RenderPreflightResult, RenderProjectInput, RenderToolCheckResult } from "./index.js";
import { captureUnavailableReadReporter, createInspectionDiagnosticRelay, traceDiagnostic, type InspectionDiagnosticEvent } from "../diagnostics/read-inspection.js";
import type { RenderPackageReadinessResult } from "../render-package/index.js";
import type { ReadApprovalResult } from "../approvals/approval-workflow-service.js";
import { renderInspectionBudgetMs } from "../shared/render-read-budgets.js";

export { renderInspectionBudgetMs } from "../shared/render-read-budgets.js";

export interface RenderPackageInspectionResult {
  readonly preflight: RenderPreflightResult;
  readonly packageReadiness?: RenderPackageReadinessResult;
  readonly packageApproval?: ReadApprovalResult;
}
/** Internal worker payload. Public preflight deliberately strips domain evidence. */
export type RenderInspectionOutcome = RenderPreflightResult & {
  readonly packageInspection?: Omit<RenderPackageInspectionResult, "preflight">;
};

export interface RenderInspectionPolicy {
  readonly budgetMs?: number;
  readonly now?: () => number;
}
export interface RenderInspectionExecution {
  readonly result: Promise<RenderInspectionOutcome>;
  /** Resolves only after the worker exits. It must not merely detach a waiter. */
  stop(): Promise<void>;
}
export interface RenderInspectionExecutor {
  start(input: RenderProjectInput & { readonly budgetMs: number; readonly domainOnly?: boolean }, hooks: {
    readonly progress: (checks: readonly string[]) => void;
    readonly checkTool: (tool: InspectionTool) => Promise<RenderToolCheckResult>;
    readonly partial: (evidence: InspectionPartial) => void;
    readonly diagnostic?: (event: InspectionDiagnosticEvent) => void;
  }): RenderInspectionExecution;
}
export const inspectionTools = ["hyperframes", "browser", "ffmpeg", "ffprobe", "disk"] as const;
export type InspectionTool = typeof inspectionTools[number];
export type InspectionPartial = Pick<RenderPreflightResult, "blockingIssues" | "warnings" | "tools">;
interface InspectionState {
  readonly controller: AbortController;
  readonly now: () => number;
  readonly started: number;
  readonly budgetMs: number;
  readonly pending: Map<object, string>;
  readonly reads: Set<Promise<unknown>>;
  readonly tools: Map<string, RenderToolCheckResult>;
  readonly issues: RenderIssue[];
  readonly warnings: RenderIssue[];
  readonly onPartial?: (evidence: InspectionPartial) => void;
  workerPartial?: InspectionPartial;
  workerChecks: readonly string[];
}
const scope = new AsyncLocalStorage<InspectionState>();

export class InspectionCheckFailure extends Error {
  constructor(readonly check: string) { super("Inspection check failed"); }
}
export function inspectionCheckpoint(): void {
  const state = scope.getStore();
  if (state?.controller.signal.aborted) throw new InspectionCheckFailure("inspection-cancelled");
}
/** Also tracks uncancellable reads after the response has stopped waiting. */
export async function inspectionCheck<T>(name: string, read: () => Promise<T>): Promise<T> {
  const state = scope.getStore();
  if (!state) return read();
  inspectionCheckpoint();
  const key = {};
  state.pending.set(key, name);
  const pending = Promise.resolve().then(() => { inspectionCheckpoint(); return read(); });
  state.reads.add(pending);
  try {
    const value = await pending;
    inspectionCheckpoint();
    return value;
  } catch (error) {
    throw error instanceof InspectionCheckFailure ? error : new InspectionCheckFailure(name);
  } finally {
    state.pending.delete(key);
    state.reads.delete(pending);
  }
}
/** Supplies cancellation to expensive adapters without changing public domain APIs. */
export function currentInspection(): { readonly signal: AbortSignal; readonly remainingMs: number } | undefined {
  const state = scope.getStore();
  if (!state) return undefined;
  return { signal: state.controller.signal, remainingMs: Math.max(0, state.budgetMs - (state.now() - state.started)) };
}

export function beginRenderInspection(input: RenderProjectInput & { readonly signal?: AbortSignal }, options: {
  readonly policy?: RenderInspectionPolicy;
  readonly executor?: RenderInspectionExecutor;
  readonly read: () => Promise<RenderInspectionOutcome>;
  readonly checkTool: (tool: InspectionTool) => Promise<RenderToolCheckResult>;
  readonly onPartial?: (evidence: InspectionPartial) => void;
  readonly domainOnly?: boolean;
}): { readonly result: Promise<RenderInspectionOutcome>; readonly settled: Promise<void> } {
  const now = options.policy?.now ?? (() => performance.now());
  const budgetMs = options.policy?.budgetMs ?? renderInspectionBudgetMs;
  if (!Number.isFinite(budgetMs) || budgetMs <= 0) throw new Error("Inspection budget must be a positive finite number of milliseconds.");
  const state: InspectionState = { controller: new AbortController(), now, started: now(), budgetMs,
    pending: new Map(), reads: new Set(), tools: new Map(), issues: [], warnings: [],
    workerChecks: [], onPartial: options.onPartial };
  let execution: RenderInspectionExecution | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let finish!: (result: RenderInspectionOutcome) => void;
  let responded = false;
  const diagnostics = createInspectionDiagnosticRelay();
  const reportUnavailableRead = captureUnavailableReadReporter();
  const result = new Promise<RenderInspectionOutcome>(resolve => { finish = resolve; });
  const respond = (value: RenderInspectionOutcome) => {
    if (responded) return;
    responded = true;
    clearTimeout(timer);
    input.signal?.removeEventListener("abort", cancel);
    finish(value);
  };
  const fail = (code: "inspection-timeout" | "inspection-cancelled" | "inspection-check-failed", checks: readonly string[]) => {
    const elapsedMs = Math.max(0, now() - state.started);
    const failedChecks = [...new Set(checks.length ? checks : ["inspection"])];
    for (const check of failedChecks) reportUnavailableRead(check, code, elapsedMs);
    const issues: RenderIssue[] = failedChecks.map(check => ({
      code, check, severity: "blocking", recovery: "retry-readiness-check", budgetMs,
      elapsedMs,
      message: `${check}: ${code === "inspection-timeout" ? "inspection deadline exceeded" : code === "inspection-cancelled" ? "inspection cancelled" : "inspection failed"}. Retry the readiness check; no package mutation is needed.`
    }));
    diagnostics?.cancel();
    state.controller.abort();
    const partial = partialEvidence(state);
    respond({ status: "blocked", requiredAssetIds: [], subtitleArtifactRefs: [],
      ...partial, blockingIssues: [...partial.blockingIssues, ...issues] });
  };
  const unfinished = () => [...state.pending.values(), ...state.workerChecks];
  function cancel() { fail("inspection-cancelled", unfinished()); }
  if (input.signal?.aborted) {
    cancel();
    return { result, settled: Promise.resolve() };
  }
  input.signal?.addEventListener("abort", cancel, { once: true });
  timer = setTimeout(() => fail("inspection-timeout", unfinished()), budgetMs);
  const work = scope.run(state, async () => {
    if (!options.executor) return options.read();
    state.workerChecks = ["inspection-worker-startup"];
    execution = options.executor.start({ projectId: input.projectId, budgetMs, ...(options.domainOnly ? { domainOnly: true } : {}) }, {
      progress: checks => { if (!responded) state.workerChecks = checks; },
      partial: evidence => { if (!responded) state.workerPartial = evidence; },
      diagnostic: diagnostics?.onEvent,
      checkTool: tool => scope.run(state, async () => {
        const value = await inspectionCheck(tool, () => traceDiagnostic(`parent-tool.${tool}`, () => options.checkTool(tool)));
        state.tools.set(tool, value);
        return value;
      })
    });
    return execution.result;
  });
  // Every rejection is observed, including those arriving after timeout/disconnect.
  void work.then(value => {
    if (state.controller.signal.aborted) return;
    if (now() - state.started >= budgetMs) fail("inspection-timeout", unfinished());
    else respond(value);
  }, error => {
    if (!responded) fail("inspection-check-failed", [error instanceof InspectionCheckFailure ? error.check : options.executor ? "inspection-worker" : "inspection"]);
  });
  const cleanup = async () => {
    await execution?.stop();
    diagnostics?.clear();
    await work.catch(() => undefined);
    while (state.reads.size) await Promise.allSettled([...state.reads]);
  };
  const settled = result.then(() => options.executor ? traceDiagnostic("inspection-cleanup", cleanup) : cleanup());
  // Settlement stays usable by admission even when a caller has disconnected.
  void settled.catch(() => undefined);
  return { result, settled };
}

export function recordInspectionTool(name: string, value: RenderToolCheckResult): void {
  const state = scope.getStore();
  if (!state || state.controller.signal.aborted) return;
  state.tools.set(name, value);
  state.onPartial?.(partialEvidence(state));
}

export function recordInspectionIssues(issues: readonly RenderIssue[], warnings: readonly RenderIssue[] = []): void {
  const state = scope.getStore();
  if (!state || state.controller.signal.aborted) return;
  state.issues.push(...issues);
  state.warnings.push(...warnings);
  state.onPartial?.(partialEvidence(state));
}

function partialEvidence(state: InspectionState): InspectionPartial {
  const tools = [...state.tools.values()];
  const unique = <T>(values: readonly T[]): T[] => [...new Map(values.map(value => [JSON.stringify(value), value])).values()];
  return {
    blockingIssues: unique([...state.issues, ...tools.flatMap(value => value.status === "unavailable" ? [value.issue] : []), ...(state.workerPartial?.blockingIssues ?? [])]),
    warnings: unique([...state.warnings, ...(state.workerPartial?.warnings ?? [])]),
    tools: unique([...tools.map(value => value.availability), ...(state.workerPartial?.tools ?? [])])
  };
}
