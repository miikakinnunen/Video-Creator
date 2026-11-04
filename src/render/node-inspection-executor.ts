import { Worker } from "node:worker_threads";
import { InspectionCheckFailure, inspectionTools, type InspectionTool, type RenderInspectionExecutor } from "./render-inspection.js";
import type { RenderPreflightResult } from "./index.js";

const bootstrap = `
const { workerData, parentPort } = require('node:worker_threads');
(async () => {
  const { register } = await import('tsx/esm/api');
  register();
  const jobs = new Map();
  let sequence = 0;
  parentPort.on('message', message => {
    const job = jobs.get(message.id);
    if (!job) return;
    jobs.delete(message.id);
    if (message.type === 'tool-result') job.resolve(message.value);
    else job.reject(new Error('Parent tool check failed'));
  });
  const { runInspection } = await import(workerData.moduleUrl);
  const result = await runInspection(workerData.input, {
    progress: checks => parentPort.postMessage({ type: 'progress', checks }),
    partial: evidence => parentPort.postMessage({ type: 'partial', evidence }),
    diagnostic: workerData.diagnostics ? event => parentPort.postMessage({ type: 'diagnostic', event }) : undefined,
    checkTool: tool => new Promise((resolve, reject) => {
      const id = ++sequence;
      jobs.set(id, { resolve, reject });
      parentPort.postMessage({ type: 'tool', tool, id });
    })
  });
  parentPort.postMessage({ type: 'result', result });
})().catch(() => parentPort.postMessage({ type: 'failure' }));
`;

/** Internal trusted worker entry, never accepted from HTTP input. */
export function createNodeInspectionExecutor(options: { readonly moduleUrl: URL; readonly configuration?: unknown }): RenderInspectionExecutor {
  return { start(input, hooks) {
    const worker = new Worker(bootstrap, { eval: true,
      workerData: { moduleUrl: options.moduleUrl.href, input: { ...input, configuration: options.configuration }, diagnostics: hooks.diagnostic !== undefined },
      env: process.env
    });
    let resolve!: (value: RenderPreflightResult) => void;
    let reject!: (error: Error) => void;
    const result = new Promise<RenderPreflightResult>((yes, no) => { resolve = yes; reject = no; });
    const failure = () => reject(new InspectionCheckFailure("inspection-worker"));
    let exited = false;
    const exit = new Promise<void>(done => worker.once("exit", () => { exited = true; failure(); done(); }));
    worker.on("error", failure);
    worker.on("message", message => {
      if (message.type === "result") resolve(message.result);
      else if (message.type === "failure") failure();
      else if (message.type === "progress") hooks.progress(message.checks);
      else if (message.type === "partial") hooks.partial(message.evidence);
      else if (message.type === "diagnostic") hooks.diagnostic?.(message.event);
      else if (message.type === "tool" && inspectionTools.includes(message.tool)) {
        void hooks.checkTool(message.tool as InspectionTool).then(value => {
          if (!exited) worker.postMessage({ type: "tool-result", id: message.id, value });
        }, error => {
          reject(error);
          if (!exited) worker.postMessage({ type: "tool-failure", id: message.id });
        }).catch(failure);
      }
    });
    let stopping: Promise<void> | undefined;
    return { result, stop() {
      stopping ??= (async () => { if (!exited) await worker.terminate(); await exit; })();
      return stopping;
    } };
  } };
}
