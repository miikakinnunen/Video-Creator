import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const script = resolve("tests/26_align-caption-quality-contracts/verify-caption-media-copy.ts");
function invoke(args: string[], env = process.env): Promise<{ code: number; stdout: string }> {
  return new Promise(resolve => execFile(process.execPath, ["--import", "tsx", script, ...args],
    { env, timeout: 15_000 }, (error, stdout) => resolve({ code: error === null ? 0 : Number(error.code), stdout: String(stdout) })));
}
describe("opt-in disposable caption media command", () => {
  it("skips without opt-in and explains the source-directory invocation", async () => {
    const result = await invoke([]);
    expect(result.code).toBe(2);
    expect(JSON.parse(result.stdout)).toMatchObject({ status: "skipped", executed: false, setupDocument: "docs/narration-runtime.md" });
    expect(result.stdout).toContain("--source-directory");
  });
  it("reports an unavailable source without treating it as real-media proof", async () => {
    const directory = await mkdtemp(join(tmpdir(), "caption-source-absent-"));
    try {
      const result = await invoke(["--run", "--source-directory", join(directory, "absent")]);
      expect(result.code).toBe(2);
      expect(JSON.parse(result.stdout)).toMatchObject({ status: "unavailable", executed: false, code: "source-unavailable" });
    } finally { await rm(directory, { recursive: true, force: true }); }
  });
  it("reports missing existing Python runtime with actionable setup and no project copy", async () => {
    const directory = await mkdtemp(join(tmpdir(), "caption-runtime-absent-"));
    try {
      const result = await invoke(["--run", "--source-directory", directory], { ...process.env, NARRATION_PYTHON: join(directory, "missing-python") });
      expect(result.code).toBe(2);
      const report = JSON.parse(result.stdout);
      expect(report).toMatchObject({ status: "unavailable", executed: false, code: "runtime-unavailable", setupDocument: "docs/narration-runtime.md" });
      expect(report.remediation).toContain("verify:narration-runtime");
      expect(report.copy).toBeUndefined();
    } finally { await rm(directory, { recursive: true, force: true }); }
  });
  it("offers help without executing media operations", async () => {
    const result = await invoke(["--help"]);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain("--run --source-directory");
  });
});
