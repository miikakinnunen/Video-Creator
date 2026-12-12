/** Bounds a request even when its transport ignores the abort signal. */
export async function readWithDeadline<T>(
  read: (signal: AbortSignal) => Promise<T>,
  lifetime: AbortSignal,
  budgetMs: number
): Promise<T> {
  const deadline = new AbortController();
  const signal = AbortSignal.any([lifetime, deadline.signal]);
  const timer = setTimeout(() => deadline.abort(new Error("The read timed out.")), budgetMs);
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
    if (onAbort !== undefined) signal.removeEventListener("abort", onAbort);
  }
}
