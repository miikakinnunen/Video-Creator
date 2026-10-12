/** Node bootstrap reports missing Node/tsx setup before loading production TypeScript. */
function fail(code, message) {
  process.stderr.write(`${JSON.stringify({ ok: false, code, data: { status: "blocked", issues: [{ code, message, recovery: "configure-producer-command" }] } })}\n`);
  process.exitCode = 1;
}
if (Number.parseInt(process.versions.node.split(".")[0], 10) < 22) {
  fail("visual-producer-runtime-unavailable", "Install Node >=22 using the repository .nvmrc, then run npm ci in the repository.");
} else {
  let tsImport;
  try { ({ tsImport } = await import("tsx/esm/api")); }
  catch { fail("visual-producer-runtime-unavailable", "Repository-installed tsx is missing. Run npm ci in the Video Creator repository, then npm run render-package:visuals -- --project <absolute-root> --request <request-path> --operation inspect."); }
  if (tsImport !== undefined) {
    try {
      const { runRenderPackageVisualCommand } = await tsImport("../src/index.ts", import.meta.url);
      const args = process.argv.slice(2);
      const flags = new Map();
      const allowed = new Set(["--project", "--request", "--operation", "--declaration"]);
      let invalid = false;
      for (let i = 0; i < args.length; i += 2) {
        if (!allowed.has(args[i]) || flags.has(args[i]) || args[i + 1] === undefined || args[i + 1].startsWith("--")) { invalid = true; break; }
        flags.set(args[i], args[i + 1]);
      }
      if (invalid || !flags.has("--project") || !flags.has("--request") || !flags.has("--operation")) {
        fail("visual-producer-command-invalid", "Use npm run render-package:visuals -- --project <root> --request <path> --operation inspect|record-composition [--declaration <contained-json>].");
      } else {
        const result = await runRenderPackageVisualCommand({ projectPath: flags.get("--project"), requestPath: flags.get("--request"), operation: flags.get("--operation"), ...(flags.has("--declaration") ? { declarationPath: flags.get("--declaration") } : {}) });
        (result.ok ? process.stdout : process.stderr).write(`${JSON.stringify(result)}\n`);
        process.exitCode = result.ok ? 0 : 1;
      }
    } catch (error) { fail("visual-producer-command-unavailable", `Restore the repository command and runtime setup: ${error instanceof Error ? error.message : String(error)}`); }
  }
}
