import { expect, it, vi } from "vitest";
import { observeWorkflowRead, type WorkflowReadLog } from "../../src/backend/workflow-read-diagnostics.js";
import { traceDiagnostic } from "../../src/diagnostics/read-inspection.js";
import { createBoundedWorkflowReads } from "../../src/production-workflow/bounded-workflow-reads.js";

function deferredResult() {
  let resolve!: (value: string) => void;
  const promise = new Promise<string>(finish => { resolve = finish; });
  return { promise, resolve };
}

it("reports outstanding work on a heartbeat and disconnect, then records late settlement", async () => {
  vi.useFakeTimers();
  try {
    const events: WorkflowReadLog[] = [];
    const client = new AbortController();
    const pending = deferredResult();
    const result = observeWorkflowRead("project", "dashboard", client.signal, event => events.push(event),
      () => traceDiagnostic("narration", () => pending.promise));

    await vi.advanceTimersByTimeAsync(60_000);
    client.abort();
    expect(events.filter(event => event.event === "waiting" || event.event === "client-disconnected")).toMatchObject([
      { event: "waiting", outstanding: [{ operation: "dashboard" }, { operation: "narration" }] },
      { event: "client-disconnected", cancelled: true, outstanding: [{ operation: "dashboard" }, { operation: "narration" }] }
    ]);

    pending.resolve("complete");
    await expect(result).resolves.toBe("complete");
    expect(events.at(-2)).toMatchObject({ operation: "narration", event: "settled", cancelled: true, outcome: "fulfilled" });
    expect(events.at(-1)).toMatchObject({ operation: "dashboard", event: "settled", outstanding: [] });
    expect(new Set(events.map(event => event.requestId)).size).toBe(1);
    expect(vi.getTimerCount()).toBe(0);
  } finally { vi.useRealTimers(); }
});

it("distinguishes overlapping backend work from a timeout and records actual completion", async () => {
  vi.useFakeTimers();
  try {
    const events: WorkflowReadLog[] = [];
    const client = new AbortController();
    const pending = deferredResult();
    const owner = createBoundedWorkflowReads({ budgetMs: 100, now: Date.now });
    const read = () => owner.request({ projectId: "project" }).read("package-inspection", () => pending.promise, failure => failure.code);
    const first = observeWorkflowRead("project", "dashboard", client.signal, event => events.push(event), read);
    await vi.advanceTimersByTimeAsync(0);
    await expect(observeWorkflowRead("project", "production-workflow", client.signal, event => events.push(event), read))
      .resolves.toBe("inspection-busy");
    await vi.advanceTimersByTimeAsync(100);
    await expect(first).resolves.toBe("inspection-timeout");
    expect(events.filter(event => event.event === "unavailable")).toMatchObject([
      { route: "production-workflow", operation: "package-inspection", code: "inspection-busy" },
      { route: "dashboard", operation: "package-inspection", code: "inspection-timeout" }
    ]);
    expect(events.at(-1)?.outstanding).toMatchObject([{ operation: "package-inspection" }]);
    pending.resolve("complete");
    await owner.shutdown();
    expect(events.at(-1)).toMatchObject({
      route: "dashboard", operation: "package-inspection", event: "settled", outcome: "fulfilled", outstanding: []
    });
  } finally { vi.useRealTimers(); }
});
