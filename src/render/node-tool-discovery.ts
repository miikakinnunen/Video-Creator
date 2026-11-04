/** Discovery only: render commands and output probing retain their own policies. */
import { spawn } from "node:child_process";
import type { RenderToolVersionCommand, RenderToolVersionCommandResult } from "./production-render-tool-adapters.js";

export const toolDiscoveryBudgetMs = 5_000;
export interface ToolDiscoveryOptions {
  readonly timeoutMs: number;
  readonly signal?: AbortSignal;
}
export class ToolDiscoveryFailure extends Error {
  constructor(readonly reason: "timeout" | "cancelled", readonly budgetMs?: number, readonly elapsedMs?: number) {
    super(`Tool discovery ${reason}`);
  }
}

/** Resolves/rejects after close, including pipe closure and child reaping. */
export function runToolDiscovery(input: RenderToolVersionCommand, options: ToolDiscoveryOptions): Promise<RenderToolVersionCommandResult> {
  const budgetMs = Math.min(toolDiscoveryBudgetMs, options.timeoutMs);
  if (options.signal?.aborted) return Promise.reject(new ToolDiscoveryFailure("cancelled", budgetMs, 0));
  if (budgetMs <= 0) return Promise.reject(new ToolDiscoveryFailure("timeout", budgetMs, 0));
  const started = performance.now();
  return new Promise((resolve, reject) => {
    const child = spawn(input.command, [...input.args], { shell: false, detached: process.platform !== "win32", stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    let failure: Error | undefined;
    const terminate = () => {
      if (process.platform !== "win32" && child.pid !== undefined) {
        try { process.kill(-child.pid, "SIGKILL"); return; } catch { /* Direct-child fallback. */ }
      }
      child.kill("SIGKILL");
    };
    const fail = (reason: "timeout" | "cancelled") => {
      failure ??= new ToolDiscoveryFailure(reason, budgetMs, Math.max(0, performance.now() - started));
      terminate();
    };
    const cancel = () => fail("cancelled");
    const timer = setTimeout(() => fail("timeout"), budgetMs);
    // Retain execFile's previous bounded output behavior without resolving before close.
    const collect = (stream: "stdout" | "stderr", chunk: string) => {
      if (stream === "stdout") stdout += chunk; else stderr += chunk;
      if (Buffer.byteLength(stdout) > 1_048_576 || Buffer.byteLength(stderr) > 1_048_576) {
        failure ??= new Error("Tool discovery output exceeded its limit");
        terminate();
      }
    };
    child.stdout.setEncoding("utf8").on("data", chunk => collect("stdout", chunk));
    child.stderr.setEncoding("utf8").on("data", chunk => collect("stderr", chunk));
    child.once("error", error => { failure ??= error; });
    child.once("close", code => {
      clearTimeout(timer);
      options.signal?.removeEventListener("abort", cancel);
      if (failure) reject(failure);
      else resolve({ exitCode: code ?? 1, stdout, stderr });
    });
    options.signal?.addEventListener("abort", cancel, { once: true });
    if (options.signal?.aborted) cancel();
  });
}
