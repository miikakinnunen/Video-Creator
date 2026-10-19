/** Owns an attempt-local execution view of an approved package. It verifies
 * source bytes and lowers document URLs for HyperFrames' root-based compiler;
 * it never authors or changes the approved package, media, timing or approval.
 */
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { copyFile, lstat, mkdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, posix, relative, resolve, sep } from "node:path";
import { parse, parseFragment, serialize, type DefaultTreeAdapterTypes as Html } from "parse5";
import cssValues from "postcss-value-parser";
import { init, parse as parseModule } from "es-module-lexer";
import type { RenderPackageExecutionInput } from "../render-package/index.js";
import type { RenderAttemptWorkspace } from "./storyboard-renderer-service.js";

export interface PreparedRenderPackageExecution {
  readonly cwd: string;
  readonly entrypoint: string;
  readonly diagnosticsPath: string;
  /** Removes only this preparer's execution directory; source-bound diagnostic evidence remains. */
  cleanup(): Promise<void>;
}
export interface RenderPackageExecutionPreparer {
  prepare(input: { readonly package: RenderPackageExecutionInput; readonly workspace: RenderAttemptWorkspace }): Promise<PreparedRenderPackageExecution>;
}

/** Creates the filesystem boundary used after approved-input revalidation and before command launch. */
export function createRenderPackageExecutionPreparer(): RenderPackageExecutionPreparer {
  return {
    async prepare({ package: input, workspace }) {
      const sourceRoot = resolve(input.packageRoot);
      const attemptRoot = resolve(workspace.attemptDirectory);
      const workRoot = resolve(workspace.compositionDirectory);
      if (!inside(attemptRoot, workRoot) || workRoot === attemptRoot || inside(sourceRoot, workRoot) || inside(workRoot, sourceRoot)) {
        throw new Error("Unsafe execution workspace. Restore a separate contained render attempt directory and retry.");
      }
      await safePath(attemptRoot, workRoot);
      const cwd = join(workRoot, "package-execution");
      await mkdir(cwd); // Exclusive ownership: never overwrite or remove another execution view.
      const owner = await lstat(cwd);
      const cleanup = async () => {
        await safePath(attemptRoot, workRoot);
        const current = await lstat(cwd).catch(error => { if (error.code === "ENOENT") return undefined; throw error; });
        if (current === undefined) return;
        if (current.isSymbolicLink() || current.dev !== owner.dev || current.ino !== owner.ino) throw new Error("Execution directory ownership changed. Inspect the render attempt before cleanup.");
        await rm(cwd, { recursive: true });
      };
      try {
        const entrypoint = normalized(input.entrypoint);
        const declaredEntry = input.renderSettings.entrypoint;
        const prefix = declaredEntry.slice(0, -entrypoint.length).replace(/\/$/, "");
        if (posix.join(prefix, entrypoint) !== declaredEntry) throw new Error("Unsafe package entrypoint identity. Restore the approved manifest and retry.");
        const sources = new Map<string, RenderPackageExecutionInput["members"][number]>();
        for (const member of input.members) {
          const path = normalized(posix.relative(prefix, member.path));
          if (sources.has(path)) throw new Error(`Duplicate declared execution member ${path}. Restore the approved package.`);
          const source = resolve(sourceRoot, path);
          await safePath(sourceRoot, source);
          if (await realpath(source) !== await realpath(member.resolvedProjectPath)) throw new Error(`Unsafe source identity for ${path}. Restore the declared package member.`);
          sources.set(path, member);
          const destination = join(cwd, path);
          await mkdir(dirname(destination), { recursive: true });
          await copyFile(source, destination);
          const copied = await identity(destination);
          if (copied.contentHash !== member.contentHash || copied.byteSize !== member.byteSize) {
            throw new Error(`Package member changed: ${member.path}. Restore the exact approved bytes or import and approve a successor package.`);
          }
        }
        if (!sources.has(entrypoint)) throw new Error("The approved entrypoint is not a declared package member. Restore the package manifest.");
        const transformations = [];
        await init;
        const templateEntry = (await readFile(join(cwd, entrypoint), "utf8")).trimStart().startsWith("<template");
        const pending = [entrypoint, ...(templateEntry && sources.has("index.html") ? ["index.html"] : [])];
        const visited = new Set<string>();
        while (pending.length > 0) {
          const path = pending.shift()!;
          if (visited.has(path)) continue;
          visited.add(path);
          const member = sources.get(path);
          if (member === undefined || !/\.html?$/i.test(path)) throw new Error(`Sub-composition ${path} is not a declared HTML member. Restore the package.`);
          const text = await readFile(join(cwd, path), "utf8");
          const lowered = lowerDocument(text, path, new Set(sources.keys()), child => pending.push(child));
          await writeFile(join(cwd, path), lowered);
          transformations.push({ path, sourceHash: member.contentHash, executionHash: digest(Buffer.from(lowered)) });
        }
        // Render from a root-level entry to match HyperFrames' serving/compiler
        // base. All copied HTML references now name exact package-root members.
        let launchEntry = sources.has("index.html") ? "__video_creator_execution.html" : "index.html";
        while (sources.has(launchEntry)) launchEntry = `_${launchEntry}`;
        if (templateEntry) {
          if (!sources.has("index.html")) throw new Error("Template entrypoint requires a declared root index.html host. Restore its approved host or regenerate a standalone package.");
          launchEntry = entrypoint;
        }
        else await copyFile(join(cwd, entrypoint), join(cwd, launchEntry));
        const diagnosticsPath = join(workRoot, "package-execution.json");
        await writeFile(diagnosticsPath, JSON.stringify({ schemaId: "render-package-execution.v1", source: {
          projectId: input.projectId, packageId: input.packageId, packageVersion: input.packageVersion,
          packageHash: input.packageHash, approvalId: input.approvalId, entrypoint
        }, entrypoint: launchEntry, members: [...sources].map(([path, member]) => ({ path, contentHash: member.contentHash, byteSize: member.byteSize })), transformations }, null, 2), { flag: "wx" });
        return { cwd, entrypoint: launchEntry, diagnosticsPath, cleanup };
      } catch (error) { await cleanup(); throw error; }
    }
  };
}

function lowerDocument(source: string, sourcePath: string, members: ReadonlySet<string>, composition: (path: string) => void): string {
  const document = source.trimStart().startsWith("<template") ? parseFragment(source) : parse(source);
  const url = (value: string, module = false): string => {
    if (value === "" || value.startsWith("#")) return value;
    if (/^(?:[a-z][a-z\d+.-]*:|\/|\\)/i.test(value)) throw new Error(`Unsafe execution reference ${value} in ${sourcePath}. Freeze and declare package-local media before rendering.`);
    const parsed = new URL(value, `https://package.invalid/${sourcePath}`);
    // URL normalizes traversal, so check it independently before using pathname.
    const barePath = decodeURIComponent(value.split(/[?#]/, 1)[0]);
    const path = normalized(posix.join(posix.dirname(sourcePath), barePath));
    if (!members.has(path)) throw new Error(`Reference ${value} in ${sourcePath} is not a declared package member. Restore or regenerate the approved package.`);
    return `${module ? "./" : ""}${path.split("/").map(encodeURIComponent).join("/")}${parsed.search}${parsed.hash}`;
  };
  const css = (value: string) => {
    const parsed = cssValues(value);
    parsed.walk(node => {
      if (node.type === "function" && node.value.toLowerCase() === "url") {
        const argument = node.nodes.filter(n => n.type !== "space" && n.type !== "comment");
        if (argument.length !== 1 || !["word", "string"].includes(argument[0].type)) throw new Error(`Unsafe CSS URL in ${sourcePath}. Use a declared local URL.`);
        argument[0].value = url(argument[0].value);
        return false;
      }
    });
    // CSS @import string form is a document-relative stylesheet reference too.
    for (let i = 0; i < parsed.nodes.length; i++) {
      if (parsed.nodes[i].type !== "word" || parsed.nodes[i].value !== "@import") continue;
      const next = parsed.nodes.slice(i + 1).find(n => n.type !== "space" && n.type !== "comment");
      if (next?.type === "string") next.value = url(next.value);
    }
    return parsed.toString();
  };
  const walk = (node: Html.Node) => {
    if ("tagName" in node) {
      if (node.tagName === "base") throw new Error(`An explicit base URL in ${sourcePath} needs package regeneration with declared relative references.`);
      for (const attribute of node.attrs) {
        if (["src", "href", "poster", "data-composition-src"].includes(attribute.name)) attribute.value = url(attribute.value);
        if (attribute.name === "data-composition-src") composition(decodeURIComponent(attribute.value.split(/[?#]/, 1)[0]));
        if (attribute.name === "style") attribute.value = css(attribute.value);
      }
      if (node.tagName === "style") for (const child of node.childNodes) if (child.nodeName === "#text") (child as Html.TextNode).value = css((child as Html.TextNode).value);
      if (node.tagName === "script" && node.attrs.some(a => a.name === "type" && a.value === "module") && !node.attrs.some(a => a.name === "src")) {
        for (const child of node.childNodes) if (child.nodeName === "#text") {
          const text = child as Html.TextNode;
          const imports = parseModule(text.value)[0];
          for (const item of [...imports].reverse()) {
            if (item.d === -2) continue; // import.meta is not a member reference.
            if (item.n === undefined) throw new Error(`Dynamic module reference in ${sourcePath} cannot be frozen. Use a declared literal module URL.`);
            const path = url(item.n, true);
            text.value = text.value.slice(0, item.s) + (item.d >= 0 ? JSON.stringify(path) : path) + text.value.slice(item.e);
          }
        }
      }
    }
    if ("childNodes" in node) for (const child of node.childNodes) walk(child);
    if ("content" in node) walk((node as Html.Template).content);
  };
  walk(document);
  return serialize(document);
}

function normalized(path: string): string {
  const value = posix.normalize(path);
  if (value === "." || value === ".." || value.startsWith("../") || value.startsWith("/") || value.includes("\\") || value.includes("\0")) throw new Error("Unsafe package path outside containment. Restore the declared package and retry.");
  return value;
}
function inside(root: string, path: string) {
  const value = relative(root, path);
  return value === "" || (!isAbsolute(value) && value !== ".." && !value.startsWith(`..${sep}`));
}
async function safePath(root: string, path: string) {
  if (!inside(root, path)) throw new Error("Unsafe package path outside containment.");
  let current = resolve(root);
  for (const part of ["", ...relative(root, path).split(sep).filter(Boolean)]) {
    current = join(current, part);
    if ((await lstat(current)).isSymbolicLink()) throw new Error(`Unsafe symlink in render execution path. Restore contained regular package files and attempt storage.`);
  }
}
function digest(bytes: Uint8Array) { return `sha256:${createHash("sha256").update(bytes).digest("hex")}`; }
async function identity(path: string) {
  const hash = createHash("sha256"); let byteSize = 0;
  for await (const chunk of createReadStream(path)) { hash.update(chunk); byteSize += chunk.length; }
  return { byteSize, contentHash: `sha256:${hash.digest("hex")}` };
}
