/**
 * Verifies the public TypeScript/worker process protocol with injected process
 * execution. It does not launch Python or inspect generated media.
 */
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { createNodeNarrationProcessExecutor, executeNarrationWorker } from "../../src/narration/narration-process.js";
import type { NarrationProcessExecutor } from "../../src/narration/narration-process.js";

describe("narration process protocol", () => {
  it("sends a versioned request through an injected executor and contains temporary output", async () => {
    const temporaryRoot = await mkdtemp(join(tmpdir(), "video-creator-process-protocol-"));
    const requests: unknown[] = [];
    const executor: NarrationProcessExecutor = {
      execute: async (input) => {
        requests.push(JSON.parse(input.stdin));
        return {
          status: "exited",
          exitCode: 0,
          stdout: JSON.stringify({
            schemaVersion: 1,
            requestId: "request-1",
            status: "completed",
            outputFile: "segment.wav",
            provider: { id: "kokoro-local", version: "0.5.0", model: "kokoro-v1.0.int8", voice: "af_heart", speed: 1 }
          }),
          stderr: "diagnostic text that must not enter the public result"
        };
      }
    };

    try {
      const result = await executeNarrationWorker(
        {
          requestId: "request-1",
          operation: "synthesize",
          payload: { text: "A measured narration clock.", language: "en-us", voice: "af_heart", speed: 1 },
          temporaryRoot,
          timeoutMs: 30_000
        },
        { executable: "python", workerPath: "worker.py", executor }
      );

      expect(result).toMatchObject({
        status: "completed",
        response: { schemaVersion: 1, requestId: "request-1", outputFile: "segment.wav" }
      });
      expect(requests).toEqual([
        expect.objectContaining({
          schemaVersion: 1,
          requestId: "request-1",
          operation: "synthesize",
          outputDirectory: expect.stringMatching(/narration-worker-/)
        })
      ]);
      expect(JSON.stringify(result)).not.toContain("diagnostic text");
      expect(result.status === "completed" ? result.absoluteOutputPath.startsWith(temporaryRoot) : false).toBe(true);
    } finally {
      await rm(temporaryRoot, { recursive: true, force: true });
    }
  });

  it.each([
    ["timed-out", { status: "timed-out", stderr: "secret timeout detail" }, "worker-timeout"],
    ["cancelled", { status: "cancelled", stderr: "secret cancellation detail" }, "worker-cancelled"],
    ["failed", { status: "exited", exitCode: 2, stdout: "", stderr: "secret traceback" }, "worker-failed"]
  ] as const)("maps %s execution to a safe typed issue", async (_case, execution, expectedCode) => {
    const temporaryRoot = await mkdtemp(join(tmpdir(), "video-creator-process-failure-"));

    try {
      const result = await executeNarrationWorker(
        {
          requestId: "request-failure",
          operation: "synthesize",
          payload: { text: "Text", language: "en-us", voice: "af_heart", speed: 1 },
          temporaryRoot,
          timeoutMs: 25
        },
        { executable: "python", workerPath: "worker.py", executor: { execute: async () => execution } }
      );

      expect(result).toMatchObject({ status: "failed", issue: { code: expectedCode } });
      expect(JSON.stringify(result)).not.toContain("secret");
    } finally {
      await rm(temporaryRoot, { recursive: true, force: true });
    }
  });

  it("rejects a worker response that escapes its disposable output directory", async () => {
    const temporaryRoot = await mkdtemp(join(tmpdir(), "video-creator-process-escape-"));

    try {
      const result = await executeNarrationWorker(
        {
          requestId: "request-escape",
          operation: "synthesize",
          payload: { text: "Text", language: "en-us", voice: "af_heart", speed: 1 },
          temporaryRoot,
          timeoutMs: 1_000
        },
        {
          executable: "python",
          workerPath: "worker.py",
          executor: {
            execute: async () => ({
              status: "exited",
              exitCode: 0,
              stdout: JSON.stringify({
                schemaVersion: 1,
                requestId: "request-escape",
                status: "completed",
                outputFile: "../escaped.wav"
              }),
              stderr: ""
            })
          }
        }
      );

      expect(result).toMatchObject({ status: "failed", issue: { code: "worker-output-escaped" } });
    } finally {
      await rm(temporaryRoot, { recursive: true, force: true });
    }
  });

  it("enforces timeout and cancellation in the concrete Node process executor", async () => {
    const executor = createNodeNarrationProcessExecutor();
    const timedOut = await executor.execute({
      executable: process.execPath,
      args: ["-e", "setTimeout(() => {}, 10_000)"],
      stdin: "",
      timeoutMs: 10
    });
    const controller = new AbortController();
    const cancelledPromise = executor.execute({
      executable: process.execPath,
      args: ["-e", "setTimeout(() => {}, 10_000)"],
      stdin: "",
      timeoutMs: 5_000,
      signal: controller.signal
    });
    controller.abort();

    expect(timedOut).toMatchObject({ status: "timed-out" });
    await expect(cancelledPromise).resolves.toMatchObject({ status: "cancelled" });
  });
});
