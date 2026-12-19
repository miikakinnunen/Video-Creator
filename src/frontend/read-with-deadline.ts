import { renderInspectionBudgetMs } from "../shared/render-read-budgets.js";

export const workflowReadDelayMs = 750;
export const lightWorkflowReadBudgetMs = 30_000;
export const backgroundDashboardReadBudgetMs = 12 * 60_000;
// Dashboard and production workflow reads can await the full server inspection.
export const inspectionWorkflowReadBudgetMs = renderInspectionBudgetMs + 15_000;

/** The browser stopped waiting for a read whose scope was still current. */
export class ReadDeadlineError extends Error {
  constructor() {
    super("The read timed out.");
    this.name = "ReadDeadlineError";
  }
}

interface DelayedReadFeedback {
  readonly delayMs: number;
  readonly onDelayed: () => void;
}

/** Bounds a request even when its transport ignores the abort signal. */
export async function readWithDeadline<T>(
  read: (signal: AbortSignal) => Promise<T>,
  lifetime: AbortSignal,
  budgetMs: number,
  feedback?: DelayedReadFeedback
): Promise<T> {
  const deadline = new AbortController();
  const signal = AbortSignal.any([lifetime, deadline.signal]);
  const timer = setTimeout(() => deadline.abort(new ReadDeadlineError()), budgetMs);
  const delayed = feedback === undefined ? undefined : setTimeout(() => {
    if (!signal.aborted) feedback.onDelayed();
  }, feedback.delayMs);
  let onAbort: (() => void) | undefined;
  try {
    return await new Promise((resolve, reject) => {
      signal.throwIfAborted();
      onAbort = () => reject(signal.reason);
      signal.addEventListener("abort", onAbort, { once: true });
      Promise.resolve().then(() => {
        signal.throwIfAborted();
        return read(signal);
      }).then(resolve, reject);
    });
  } finally {
    clearTimeout(timer);
    clearTimeout(delayed);
    if (onAbort !== undefined) signal.removeEventListener("abort", onAbort);
  }
}
