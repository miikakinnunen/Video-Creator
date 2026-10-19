import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import * as api from "../../src/index.js";
import type { RenderPackageExecutionInput } from "../../src/index.js";
import type { RenderAttemptWorkspace } from "../../src/render/storyboard-renderer-service.js";

const hash = (bytes: Uint8Array) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
async function fixture(entrypoint = "nested/index.html") {
  const root = await mkdtemp("/tmp/package-execution-test-");
  const packageRoot = join(root, "render-package");
  const files: Record<string, string | Buffer> = {
    [entrypoint]: `<!doctype html><html><head><link rel="stylesheet" href="styles/main.css"><style>.panel{background-image:url('media/panels.png')}</style></head><body>
      <div data-composition-id="proof" data-start="0" data-duration="1" data-width="320" data-height="180">
      <img src="media/panels.png" alt="child"><audio src="../shared/tone.wav"></audio><div style="background:url('../shared/picture.png')"></div>
      <div data-composition-src="scenes/child.html"></div><a href="#anchor">Anchor</a></div>
      <script type="module">import { value } from '../shared/value.js'; window.proof = value;</script></body></html>`,
    "nested/media/panels.png": Buffer.from("child-image-bytes"),
    "nested/styles/main.css": ".panel{background:url('../media/panels.png')}",
    "nested/scenes/child.html": '<template><div data-composition-id="child"><img src="../../shared/picture.png"></div></template>',
    "shared/tone.wav": Buffer.from("exact-audio-bytes"),
    "shared/picture.png": Buffer.from("sibling-image-bytes"),
    "shared/value.js": "export const value = 42;",
    "history/unused.html": '<html><body><script type="module">import(unusedHistoricalSpecifier);</script></body></html>'
  };
  if (entrypoint === "index.html") files[entrypoint] = String(files[entrypoint]).replaceAll('media/panels.png', 'nested/media/panels.png').replaceAll('styles/main.css', 'nested/styles/main.css').replaceAll('../shared/', 'shared/').replaceAll('scenes/child.html', 'nested/scenes/child.html');
  const members = [];
  for (const [path, content] of Object.entries(files)) {
    const bytes = Buffer.from(content);
    const resolvedProjectPath = join(packageRoot, path);
    await mkdir(join(resolvedProjectPath, ".."), { recursive: true });
    await writeFile(resolvedProjectPath, bytes);
    members.push({ path: `render-package/${path}`, resolvedProjectPath, byteSize: bytes.length, contentHash: hash(bytes) });
  }
  const attemptDirectory = join(root, "attempt");
  await mkdir(join(attemptDirectory, "workspace"), { recursive: true });
  const workspace: RenderAttemptWorkspace = { attemptDirectory, compositionDirectory: join(attemptDirectory, "workspace"), temporaryVideoPath: join(attemptDirectory, "temporary/render.mp4") };
  const input: RenderPackageExecutionInput = { projectId: "project", packageId: "package", packageVersion: 2, packageHash: hash(Buffer.from("manifest")), approvalId: "approval-2",
    packageRoot, entrypoint, members,
    renderSettings: { entrypoint: `render-package/${entrypoint}`, width: 320, height: 180, fps: 24, durationMs: 1000, background: "#000000", audioMixPolicy: "replace" },
    timelineIdentity: { artifactId: "timeline", artifactVersion: 1, artifactHash: hash(Buffer.from("timeline")), durationMs: 1000 } };
  return { root, files, input, workspace, cleanup: () => rm(root, { recursive: true, force: true }) };
}

type Prepared = { cwd: string; entrypoint: string; diagnosticsPath: string; cleanup(): Promise<void> };
function preparer() {
  const factory = (api as unknown as { createRenderPackageExecutionPreparer?: () => { prepare(input: { package: RenderPackageExecutionInput; workspace: RenderAttemptWorkspace }): Promise<Prepared> } }).createRenderPackageExecutionPreparer;
  expect(factory, "The production renderer needs a public immutable package execution boundary").toBeTypeOf("function");
  return factory!();
}

it.each(["index.html", "nested/index.html"])("preserves child/sibling image, audio, CSS and module semantics from %s without changing approved bytes", async entrypoint => {
  const p = await fixture(entrypoint);
  try {
    const prepared = await preparer().prepare({ package: p.input, workspace: p.workspace });
    const html = await readFile(join(prepared.cwd, prepared.entrypoint), "utf8");
    expect(html).toContain('src="nested/media/panels.png"');
    expect(html).toContain('src="shared/tone.wav"');
    expect(html).toContain('href="nested/styles/main.css"');
    expect(html).toContain('href="#anchor"');
    expect(html).toContain("./shared/value.js");
    expect(html).toContain("url('shared/picture.png')");
    const subComposition = await readFile(join(prepared.cwd, "nested/scenes/child.html"), "utf8");
    expect(subComposition).toContain('src="shared/picture.png"');
    expect(subComposition.trimStart().startsWith("<template")).toBe(true);
    for (const [path, bytes] of Object.entries(p.files)) expect(await readFile(join(p.input.packageRoot, path))).toEqual(Buffer.from(bytes));
    for (const path of ["nested/media/panels.png", "shared/tone.wav", "shared/picture.png", "nested/styles/main.css", "shared/value.js", "history/unused.html"]) {
      expect(await readFile(join(prepared.cwd, path))).toEqual(Buffer.from(p.files[path]));
    }
    expect(JSON.parse(await readFile(prepared.diagnosticsPath, "utf8"))).toMatchObject({ schemaId: "render-package-execution.v1", source: { packageHash: p.input.packageHash, approvalId: "approval-2" } });
    await prepared.cleanup();
    await expect(readFile(join(prepared.cwd, prepared.entrypoint))).rejects.toMatchObject({ code: "ENOENT" });
    expect(JSON.parse(await readFile(prepared.diagnosticsPath, "utf8"))).toHaveProperty("source.packageHash", p.input.packageHash);
  } finally { await p.cleanup(); }
});

it.each(["changed-bytes", "symlink", "escape-reference", "undeclared-reference", "unsafe-destination"])("fails closed on %s and removes only its owned execution copy", async kind => {
  const p = await fixture();
  try {
    const file = join(p.input.packageRoot, "nested/media/panels.png");
    if (kind === "changed-bytes") await writeFile(file, "tampered");
    if (kind === "symlink") { await rm(file); await symlink(join(p.input.packageRoot, "shared/picture.png"), file); }
    if (kind === "unsafe-destination") {
      await rm(p.workspace.compositionDirectory, { recursive: true });
      await symlink(p.input.packageRoot, p.workspace.compositionDirectory);
    }
    if (kind === "escape-reference" || kind === "undeclared-reference") {
      const entry = p.input.members.find(m => m.resolvedProjectPath.endsWith(p.input.entrypoint))!;
      const bytes = Buffer.from(`<html><body><img src="${kind === "escape-reference" ? "../../outside.png" : "missing.png"}"></body></html>`);
      await writeFile(entry.resolvedProjectPath, bytes);
      Object.assign(entry, { byteSize: bytes.length, contentHash: hash(bytes) });
    }
    await expect(preparer().prepare({ package: p.input, workspace: p.workspace })).rejects.toThrow(/restore|unsafe|contain|declared|symlink|changed/i);
    expect((await readdir(p.workspace.attemptDirectory, { recursive: true })).filter(path => path.includes("package-execution"))).toEqual([]);
    expect(await readFile(join(p.input.packageRoot, "shared/picture.png"))).toEqual(Buffer.from(p.files["shared/picture.png"]));
  } finally { await p.cleanup(); }
});
