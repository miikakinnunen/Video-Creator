/**
 * Owns the versioned JSON process boundary shared by narration synthesis and
 * speech alignment workers. It does not spawn processes directly, inspect
 * media, promote artifacts, or select providers; callers inject execution.
 */
import { mkdtemp } from "node:fs/promises";
import { spawn } from "node:child_process";
import { isAbsolute, join, relative, resolve } from "node:path";


/** Current TypeScript/Python narration worker protocol version. */
export const narrationProcessSchemaVersion = 1;

/** Operations supported by the shared worker envelope. */
export type NarrationProcessOperation = "synthesize" | "align" | "verify-scene-edges";

/** Acoustic adapter owns the context schema; transport only carries JSON. */
export interface NarrationAcousticPayload {
  readonly modelDirectory: string;
  readonly sources: readonly { readonly segmentId: string; readonly audioFile: string; readonly inputAudioHash: string;
    readonly sampleRate: number; readonly channels: number; readonly frameCount: number; readonly offsetSeconds: number }[];
  readonly contexts: readonly unknown[];
}

/** JSON-compatible synthesis request body. */
export interface NarrationSynthesisPayload {
  /** Approved text to synthesize. */
  readonly text: string;
  /** Portable language identifier such as `en-us`. */
  readonly language: string;
  /** Voice identity from the configured catalog. */
  readonly voice: string;
  /** Positive speech-rate multiplier. */
  readonly speed: number;
  /** Machine-local Kokoro model path used only for process execution. */
  readonly modelPath?: string;
  /** Machine-local voice catalog path used only for process execution. */
  readonly voicesPath?: string;
  /** Portable model identity persisted instead of the machine path. */
  readonly modelIdentity?: string;
}

/** JSON-compatible alignment request body. */
export interface NarrationAlignmentPayload {
  /** Input audio path supplied to the local worker. */
  readonly audioFile: string;
  /** Approved lexical reference for divergence checks. */
  readonly text: string;
  /** Alignment language identifier. */
  readonly language: string;
  /** Machine-local pinned alignment model directory used only by the worker. */
  readonly modelPath?: string;
  /** Portable pinned model identity persisted in timing provenance. */
  readonly modelIdentity?: string;
}

/** Request accepted by the TypeScript narration worker boundary. */
export interface ExecuteNarrationWorkerInput {
  /** Stable caller-generated identity echoed by the worker. */
  readonly requestId: string;
  /** Worker operation to execute. */
  readonly operation: NarrationProcessOperation;
  /** Operation-specific JSON payload. */
  readonly payload: NarrationSynthesisPayload | NarrationAlignmentPayload | NarrationAcousticPayload;
  /** Disposable root beneath which one isolated worker directory is created. */
  readonly temporaryRoot: string;
  /** Hard process execution limit in milliseconds. */
  readonly timeoutMs: number;
  /** Optional caller cancellation signal passed through to execution. */
  readonly signal?: AbortSignal;
}

/** Versioned request serialized to worker stdin. */
export interface NarrationWorkerRequest extends Omit<ExecuteNarrationWorkerInput, "temporaryRoot" | "timeoutMs" | "signal"> {
  /** Protocol version required on both sides of the process boundary. */
  readonly schemaVersion: typeof narrationProcessSchemaVersion;
  /** Isolated absolute output directory owned by this invocation. */
  readonly outputDirectory: string;
}

/** Portable provider provenance returned after synthesis. */
export interface NarrationWorkerProviderMetadata {
  /** Stable application provider identity. */
  readonly id: string;
  /** Installed provider package version. */
  readonly version: string;
  /** Portable model identity without a machine path. */
  readonly model: string;
  /** Voice identity used for synthesis. */
  readonly voice: string;
  /** Speech-rate multiplier used for synthesis. */
  readonly speed: number;
}

/** Successful versioned response parsed from worker stdout. */
export interface NarrationWorkerCompletedResponse {
  /** Protocol version echoed by the worker. */
  readonly schemaVersion: typeof narrationProcessSchemaVersion;
  /** Request identity echoed by the worker. */
  readonly requestId: string;
  /** Successful worker response discriminant. */
  readonly status: "completed";
  /** Relative output file constrained to the invocation directory. */
  readonly outputFile: string;
  /** Provider provenance returned for synthesis requests. */
  readonly provider?: NarrationWorkerProviderMetadata;
  /** Operation-specific structured data returned for alignment. */
  readonly data?: unknown;
}

/** Process invocation supplied to the injected system boundary. */
export interface NarrationProcessExecutionInput {
  /** Configured executable, normally the pinned Python interpreter. */
  readonly executable: string;
  /** Worker path passed as the only executable argument. */
  readonly args: readonly string[];
  /** One JSON request serialized to stdin. */
  readonly stdin: string;
  /** Hard timeout in milliseconds. */
  readonly timeoutMs: number;
  /** Caller cancellation signal. */
  readonly signal?: AbortSignal;
}

/** Sanitized outcome returned by the injected process executor. */
export type NarrationProcessExecutionResult =
  | { readonly status: "exited"; readonly exitCode: number; readonly stdout: string; readonly stderr: string }
  | { readonly status: "timed-out"; readonly stderr?: string }
  | { readonly status: "cancelled"; readonly stderr?: string };

/** Injectable boundary that owns child-process lifecycle and byte transport. */
export interface NarrationProcessExecutor {
  /** Execute one bounded worker process and return captured streams. */
  execute(input: NarrationProcessExecutionInput): Promise<NarrationProcessExecutionResult>;
}

/**
 * Create the concrete Node child-process lifecycle adapter.
 *
 * @returns Executor that enforces timeout/cancellation and captures worker bytes.
 */
export function createNodeNarrationProcessExecutor(): NarrationProcessExecutor {
  return {
    execute(input) {
      if (input.signal?.aborted) return Promise.resolve({ status: "cancelled" as const });
      return new Promise((resolveExecution) => {
        const child = spawn(input.executable, [...input.args], { stdio: ["pipe", "pipe", "pipe"] });
        let stdout = "";
        let stderr = "";
        let settled = false;
        let capturedBytes = 0;
        let stopped: NarrationProcessExecutionResult | undefined;

        const finish = (result: NarrationProcessExecutionResult) => {
          if (settled) return;
          settled = true;
          clearTimeout(timeout);
          input.signal?.removeEventListener("abort", cancel);
          resolveExecution(result);
        };
        const terminate = () => {
          if (!child.killed) child.kill("SIGKILL");
        };
        const cancel = () => {
          stopped = { status: "cancelled", stderr };
          terminate();
        };
        const timeout = setTimeout(() => {
          stopped = { status: "timed-out", stderr };
          terminate();
        }, input.timeoutMs);

        // Bound captured bytes while streaming, before JSON parsing or adapter checks.
        const capture = (chunk: string, stream: "stdout" | "stderr") => {
          if (stopped) return;
          const bytes = Buffer.byteLength(chunk);
          if (capturedBytes + bytes > 4 * 1024 * 1024) {
            stopped = { status: "exited", exitCode: 1, stdout: "", stderr: "" };
            terminate();
            return;
          }
          capturedBytes += bytes;
          if (stream === "stdout") stdout += chunk;
          else stderr += chunk;
        };
        child.stdout.setEncoding("utf8");
        child.stderr.setEncoding("utf8");
        child.stdout.on("data", (chunk: string) => capture(chunk, "stdout"));
        child.stderr.on("data", (chunk: string) => capture(chunk, "stderr"));
        child.stdin.on("error", () => { /* An exited worker can close stdin early. */ });
        child.once("error", () => finish({ status: "exited", exitCode: 1, stdout, stderr }));
        // Wait for process/stream closure before callers remove owned worker files.
        child.once("close", (exitCode) => finish(stopped ?? { status: "exited", exitCode: exitCode ?? 1, stdout, stderr }));
        input.signal?.addEventListener("abort", cancel, { once: true });
        if (input.signal?.aborted) cancel();
        child.stdin.end(input.stdin);
      });
    }
  };
}

/** Dependencies required to invoke a configured narration worker. */
export interface NarrationWorkerDependencies {
  /** Configured Python executable. */
  readonly executable: string;
  /** Repository-owned worker path. */
  readonly workerPath: string;
  /** Injected process lifecycle boundary. */
  readonly executor: NarrationProcessExecutor;
}

/** Stable public failure codes that never contain worker stderr. */
export type NarrationWorkerIssueCode =
  | "worker-timeout"
  | "worker-cancelled"
  | "worker-failed"
  | "worker-response-invalid"
  | "worker-output-escaped";

/** Safe process-boundary failure returned to narration services. */
export interface NarrationWorkerIssue {
  /** Stable caller-facing failure code. */
  readonly code: NarrationWorkerIssueCode;
  /** Safe summary without subprocess stderr or machine paths. */
  readonly message: string;
}

/** Result returned by the shared process boundary. */
export type ExecuteNarrationWorkerResult =
  | {
      /** Successful execution discriminant. */
      readonly status: "completed";
      /** Validated worker response. */
      readonly response: NarrationWorkerCompletedResponse;
      /** Absolute contained output path for the next injected media boundary. */
      readonly absoluteOutputPath: string;
      /** Invocation directory retained for caller-owned promotion and cleanup. */
      readonly temporaryDirectory: string;
    }
  | {
      /** Safe failure discriminant. */
      readonly status: "failed";
      /** Actionable, sanitized process issue. */
      readonly issue: NarrationWorkerIssue;
    };

/**
 * Execute one versioned narration worker request through an injected executor.
 *
 * @param input - Operation, payload, timeout, cancellation, and disposable root.
 * @param dependencies - Configured executable/worker plus process executor.
 * @returns Validated contained output or a safe typed failure.
 */
export async function executeNarrationWorker(
  input: ExecuteNarrationWorkerInput,
  dependencies: NarrationWorkerDependencies
): Promise<ExecuteNarrationWorkerResult> {
  const temporaryDirectory = await mkdtemp(join(resolve(input.temporaryRoot), "narration-worker-"));
  const request: NarrationWorkerRequest = {
    schemaVersion: narrationProcessSchemaVersion,
    requestId: input.requestId,
    operation: input.operation,
    payload: input.payload,
    outputDirectory: temporaryDirectory
  };
  const execution = await dependencies.executor.execute({
    executable: dependencies.executable,
    args: [dependencies.workerPath],
    stdin: JSON.stringify(request),
    timeoutMs: input.timeoutMs,
    signal: input.signal
  });

  if (execution.status === "timed-out") {
    return failed("worker-timeout", "Narration worker exceeded its configured time limit.");
  }
  if (execution.status === "cancelled") {
    return failed("worker-cancelled", "Narration worker was cancelled before completion.");
  }
  if (execution.exitCode !== 0) {
    return failed("worker-failed", "Narration worker failed; verify the local runtime configuration and retry.");
  }

  const response = parseCompletedResponse(execution.stdout, input.requestId);
  if (response === undefined) {
    return failed("worker-response-invalid", "Narration worker returned an invalid versioned response.");
  }
  const absoluteOutputPath = resolve(temporaryDirectory, response.outputFile);
  const relativeOutputPath = relative(temporaryDirectory, absoluteOutputPath);
  if (isAbsolute(response.outputFile) || relativeOutputPath.startsWith("..") || isAbsolute(relativeOutputPath)) {
    return failed("worker-output-escaped", "Narration worker output escaped its disposable directory.");
  }

  return { status: "completed", response, absoluteOutputPath, temporaryDirectory };
}

function parseCompletedResponse(stdout: string, requestId: string): NarrationWorkerCompletedResponse | undefined {
  try {
    const value = JSON.parse(stdout) as Partial<NarrationWorkerCompletedResponse>;
    if (
      value.schemaVersion !== narrationProcessSchemaVersion ||
      value.requestId !== requestId ||
      value.status !== "completed" ||
      typeof value.outputFile !== "string" ||
      value.outputFile.length === 0
    ) {
      return undefined;
    }
    return value as NarrationWorkerCompletedResponse;
  } catch {
    return undefined;
  }
}

function failed(code: NarrationWorkerIssueCode, message: string): ExecuteNarrationWorkerResult {
  return { status: "failed", issue: { code, message } };
}
