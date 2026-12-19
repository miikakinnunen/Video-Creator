import { inspectRead, type InspectionDiagnosticEvent } from "../diagnostics/read-inspection.js";

export type WorkflowReadRoute = "dashboard" | "narration-preview" | "production-workflow" | "package-readiness";

export type WorkflowReadLog = Pick<InspectionDiagnosticEvent,
  "requestId" | "projectId" | "operation" | "elapsedMs" | "outstanding" | "outcome" | "code" | "cancelled"> & {
  readonly route: WorkflowReadRoute;
  readonly event: InspectionDiagnosticEvent["event"] | "waiting" | "client-disconnected";
  readonly spanId?: number;
  readonly parentSpanId?: number;
};

/** Observes the request without giving diagnostics ownership of domain cancellation. */
export async function observeWorkflowRead<T>(projectId: string, route: WorkflowReadRoute, signal: AbortSignal,
  log: (event: WorkflowReadLog) => void, read: () => Promise<T>): Promise<T> {
  const started = performance.now();
  let latest: InspectionDiagnosticEvent | undefined;
  function write(event: WorkflowReadLog): void {
    try { log(event); } catch { /* Logging cannot change the route response. */ }
  }
  function snapshot(event: "waiting" | "client-disconnected"): void {
    if (!latest) return;
    write({ requestId: latest.requestId, projectId, route, operation: route, event,
      elapsedMs: Math.round(performance.now() - started), outstanding: latest.outstanding, cancelled: signal.aborted });
  }
  const onDisconnect = () => snapshot("client-disconnected");
  signal.addEventListener("abort", onDisconnect, { once: true });
  const heartbeat = setInterval(() => snapshot("waiting"), 60_000);
  heartbeat.unref();
  try {
    return await inspectRead(projectId, { signal, onEvent: event => {
      const firstEvent = latest === undefined;
      latest = event;
      const { requestId, operation, spanId, parentSpanId, outstanding, outcome, code, cancelled } = event;
      if (spanId === 1 || parentSpanId === 1 || event.event === "unavailable" ||
          outcome === "rejected" || event.elapsedMs >= 1_000) {
        write({ requestId, projectId, route, operation, event: event.event, spanId, parentSpanId,
          elapsedMs: Math.round(event.elapsedMs), outstanding, outcome, code, cancelled });
      }
      if (firstEvent && signal.aborted) onDisconnect();
    } }, read, route);
  } finally {
    clearInterval(heartbeat);
    signal.removeEventListener("abort", onDisconnect);
  }
}
