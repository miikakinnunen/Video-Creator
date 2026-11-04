/** Trusted, read-only CPU isolation. Cancellation settles only after actual exit. */
import { Worker } from "node:worker_threads";
import { WorkflowCleanupUnconfirmed } from "./bounded-workflow-reads.js";
import type { ProductionInspectionConfiguration } from "../render/production-inspection-executor.js";
import type { WorkflowAuxiliaryInput, WorkflowAuxiliaryResult } from "./production-workflow-service.js";

const bootstrap = `
const { workerData, parentPort } = require('node:worker_threads');
(async () => {
  const { register } = await import('tsx/esm/api'); register();
  const { runWorkflowRead } = await import(workerData.moduleUrl);
  const value = await runWorkflowRead(workerData.input, workerData.configuration);
  parentPort.postMessage({ type: 'result', value });
})().catch(() => parentPort.postMessage({ type: 'failure' }));
`;
export function createProductionWorkflowAuxiliary(configuration: ProductionInspectionConfiguration,
  moduleUrl = new URL("./production-workflow-read-worker.ts", import.meta.url)) {
  return { async read(input: WorkflowAuxiliaryInput, signal: AbortSignal): Promise<WorkflowAuxiliaryResult> {
    signal.throwIfAborted();
    const worker = new Worker(bootstrap, { eval: true, workerData: { input, configuration, moduleUrl: moduleUrl.href } });
    let resolve!: (value: WorkflowAuxiliaryResult) => void, reject!: (error: Error) => void;
    const result = new Promise<WorkflowAuxiliaryResult>((yes, no) => { resolve = yes; reject = no; });
    const failed = () => reject(new Error("Workflow inspection failed. Restore readable current evidence and retry readiness."));
    const exit = new Promise<void>(done => worker.once("exit", () => { failed(); done(); }));
    worker.on("error", failed);
    worker.on("message", message => { if (message.type === "result") resolve(message.value); else failed(); });
    const cancel = () => { failed(); void worker.terminate().catch(failed); };
    signal.addEventListener("abort", cancel, { once: true });
    if (signal.aborted) cancel();
    try { return await result; }
    finally {
      signal.removeEventListener("abort", cancel);
      try { await worker.terminate(); await exit; }
      catch { throw new WorkflowCleanupUnconfirmed("Workflow worker exit could not be confirmed. Restart the local runtime before retrying readiness."); }
    }
  } };
}
