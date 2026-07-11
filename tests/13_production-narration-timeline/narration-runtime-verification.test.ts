/**
 * Verifies the public offline narration-runtime command contract. It does not
 * exercise real model inference or depend on the developer's machine cache.
 */
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

describe("offline narration runtime verification", () => {
  it("reports actionable model, voice, and alignment recovery for an empty cache", async () => {
    const cacheRoot = await mkdtemp(join(tmpdir(), "video-creator-narration-empty-"));

    try {
      const result = spawnSync(
        "python3",
        ["scripts/verify_narration_runtime.py", "--cache-root", cacheRoot, "--json"],
        { cwd: process.cwd(), encoding: "utf8" }
      );
      const payload = JSON.parse(result.stdout) as {
        readonly status: string;
        readonly issues: ReadonlyArray<{
          readonly code: string;
          readonly setupDocument: string;
          readonly remediation: string;
        }>;
      };

      expect(result.status).toBe(1);
      expect(payload.status).toBe("blocked");
      expect(payload.issues.map((issue) => issue.code)).toEqual(
        expect.arrayContaining(["kokoro-model-missing", "kokoro-voices-missing", "alignment-model-missing"])
      );
      expect(payload.issues.every((issue) => issue.setupDocument === "docs/narration-runtime.md")).toBe(true);
      expect(payload.issues.every((issue) => issue.remediation.length > 0)).toBe(true);
      expect(result.stderr).toBe("");
    } finally {
      await rm(cacheRoot, { recursive: true, force: true });
    }
  });
});
