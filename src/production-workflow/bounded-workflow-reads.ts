/** A response deadline never releases ownership of an unsettled read. */
import { renderInspectionBudgetMs, type RenderInspectionPolicy } from "../render/render-inspection.js";
import { captureUnavailableReadReporter, traceDiagnostic } from "../diagnostics/read-inspection.js";

export interface WorkflowReadFailure {
  readonly state: "unavailable";
  readonly code: "inspection-timeout" | "inspection-busy" | "inspection-cancelled" | "inspection-check-failed";
  readonly check: string;
  readonly budgetMs: number;
  readonly elapsedMs: number;
  readonly recovery: "retry-readiness-check";
  readonly message: string;
}
/** A failed termination must retain admission; rejection alone is not exit proof. */
export class WorkflowCleanupUnconfirmed extends Error {}
export function createBoundedWorkflowReads(policy: RenderInspectionPolicy = {}) {
  const active = new Map<string, Promise<unknown>>();
  const shutdown = new AbortController();
  const now = policy.now ?? (() => performance.now());
  const budgetMs = policy.budgetMs ?? renderInspectionBudgetMs;
  if (!Number.isFinite(budgetMs) || budgetMs <= 0) throw new Error("Workflow inspection budget must be positive and finite.");
  return {
    async shutdown() {
      shutdown.abort();
      const results = await Promise.allSettled([...active.values()]);
      for (const result of results) if (result.status === "rejected" && result.reason instanceof WorkflowCleanupUnconfirmed) throw result.reason;
    },
    request(input: { readonly projectId: string; readonly signal?: AbortSignal }) {
      const started = now();
      const reportUnavailableRead = captureUnavailableReadReporter();
      const signal = input.signal ? AbortSignal.any([input.signal, shutdown.signal]) : shutdown.signal;
      return { async read<T>(check: string, read: (signal: AbortSignal) => Promise<T>, failure: (value: WorkflowReadFailure) => T, identity = check): Promise<T> {
        const key = `${input.projectId}\0${identity}`;
        const failed = (code: WorkflowReadFailure["code"]) => {
          const elapsedMs = Math.max(0, now() - started);
          reportUnavailableRead(check, code, elapsedMs);
          return failure({ state: "unavailable", code, check, budgetMs, elapsedMs, recovery: "retry-readiness-check",
            message: `${check}: ${code === "inspection-busy" ? "an earlier read is still checking or cleaning up" : code === "inspection-timeout" ? "inspection deadline exceeded" : code === "inspection-cancelled" ? "inspection cancelled" : "inspection failed"}. Retry the readiness check; no package mutation is needed.` });
        };
        if (signal.aborted) return failed("inspection-cancelled");
        const remaining = budgetMs - (now() - started);
        if (remaining <= 0) return failed("inspection-timeout");
        if (active.has(key)) return failed("inspection-busy");
        const controller = new AbortController();
        let finish!: (value: T) => void, responded = false;
        const result = new Promise<T>(resolve => { finish = resolve; });
        const respond = (value: T) => {
          if (responded) return;
          responded = true; clearTimeout(timer); signal.removeEventListener("abort", cancel); finish(value);
        };
        const fail = (code: WorkflowReadFailure["code"]) => { controller.abort(); respond(failed(code)); };
        const cancel = () => fail("inspection-cancelled");
        const timer = setTimeout(() => fail("inspection-timeout"), remaining);
        signal.addEventListener("abort", cancel, { once: true });
        const work = Promise.resolve().then(() => traceDiagnostic(check, () => {
          controller.signal.throwIfAborted();
          return read(controller.signal);
        }));
        active.set(key, work);
        void work.then(value => {
          active.delete(key);
          if (!responded) now() - started >= budgetMs ? fail("inspection-timeout") : respond(value);
        }, error => {
          if (!(error instanceof WorkflowCleanupUnconfirmed)) active.delete(key);
          if (!responded) fail("inspection-check-failed");
        });
        if (signal.aborted) cancel();
        return result;
      } };
    }
  };
}
