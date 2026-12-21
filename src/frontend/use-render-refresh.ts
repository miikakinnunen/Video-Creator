import { useEffect, useRef, useState } from "react";
import { readWithDeadline } from "./read-with-deadline.js";
import { workflowReadErrorMessage } from "./workflow-read-error.js";

interface RenderRefreshRead {
  readonly isCurrent: () => boolean;
  readonly read: (signal: AbortSignal, mayPublish: () => boolean) => Promise<void>;
}

interface RenderRefreshState {
  readonly scope: object;
  readonly phase: "checking" | "failed";
  readonly message?: string;
  readonly isCurrent: () => boolean;
}

/** Runs and retries one read for a terminal attempt and its relevant view. */
export function useRenderRefresh(scope: object | undefined, budgetMs: number, begin: () => RenderRefreshRead) {
  const beginRead = useRef(begin);
  beginRead.current = begin;
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState<RenderRefreshState>();

  useEffect(() => {
    if (scope === undefined) return;
    const lifetime = new AbortController();
    const { isCurrent, read } = beginRead.current();
    const ownsRead = () => !lifetime.signal.aborted && isCurrent();
    setState({ scope, phase: "checking", isCurrent: ownsRead });
    void readWithDeadline(
      (signal) => read(signal, () => !signal.aborted && ownsRead()), lifetime.signal, budgetMs
    ).then(() => {
      if (ownsRead()) setState(undefined);
    }, (error: unknown) => {
      if (ownsRead()) setState({
        scope, phase: "failed", isCurrent: ownsRead,
        message: workflowReadErrorMessage(error)
      });
    });
    return () => lifetime.abort();
  }, [scope, budgetMs, retryCount]);

  const status = state !== undefined && state.scope === scope && state.isCurrent() ? state : undefined;
  return {
    phase: status?.phase,
    message: status?.message,
    retry: () => { if (status?.phase === "failed") setRetryCount((count) => count + 1); }
  };
}
