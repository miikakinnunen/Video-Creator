/** Validate existing path components before project I/O. Incremental directory
 * creation rejects a symlinked ancestor before any contained write. */
import { lstat, mkdir, readFile, realpath } from "node:fs/promises";
import { isAbsolute, join, relative, resolve } from "node:path";

export async function containedProjectFile(root: string, path: string, createParents = false): Promise<string> {
  const absoluteRoot = resolve(root);
  if (await realpath(absoluteRoot) !== absoluteRoot) throw new Error("Use the real project root");
  if (isAbsolute(path) || path.split("/").some(part => part === ".." || part === "." || !part)) throw new Error("Unsafe project path");
  const absolute = resolve(absoluteRoot, path);
  const child = relative(absoluteRoot, absolute);
  if (!child || child.startsWith("..") || isAbsolute(child)) throw new Error("Unsafe project path");
  let current = absoluteRoot;
  const parts = child.split("/");
  for (let index = 0; index < parts.length; index++) {
    current = join(current, parts[index]);
    try {
      const details = await lstat(current);
      if (details.isSymbolicLink() || (index < parts.length - 1 && !details.isDirectory())) throw new Error("Unsafe project path component");
    } catch (error) {
      if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
      if (createParents && current !== absolute) {
        try { await mkdir(current); }
        catch (creationError) {
          if (!(creationError instanceof Error && "code" in creationError && creationError.code === "EEXIST")) throw creationError;
          // A concurrent upload may create this parent after lstat. Accept only
          // the same safe directory shape, never a link installed in that gap.
          const concurrent = await lstat(current);
          if (concurrent.isSymbolicLink() || !concurrent.isDirectory()) throw new Error("Unsafe concurrent project path component");
        }
      }
    }
  }
  return absolute;
}

export async function readContainedProjectFile(root: string, path: string): Promise<Buffer | undefined> {
  const absolute = await containedProjectFile(root, path);
  try { return await readFile(absolute); }
  catch (error) { if (error instanceof Error && "code" in error && error.code === "ENOENT") return undefined; throw error; }
}
