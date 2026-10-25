import { describe, expect, it } from "vitest";
import { createNodeNarrationProcessExecutor } from "../../src/narration/narration-process.js";

describe("bounded acoustic worker transport", () => {
  it("terminates oversized stdout and stderr before retaining unbounded process output", async () => {
    const executor = createNodeNarrationProcessExecutor();
    for (const stream of ["stdout", "stderr"]) {
      const result = await executor.execute({ executable: process.execPath,
        args: ["-e", `process.${stream}.write('x'.repeat(5 * 1024 * 1024)); setTimeout(() => {}, 10000)`],
        stdin: "", timeoutMs: 2000 });
      expect(result.status, `${stream}: ${JSON.stringify(result).slice(0, 400)}`).toBe("exited");
      if (result.status !== "exited") throw new Error(result.status);
      expect(result.exitCode).not.toBe(0);
      expect(Buffer.byteLength(result.stdout) + Buffer.byteLength(result.stderr)).toBeLessThanOrEqual(4 * 1024 * 1024);
    }
  });
});
