/**
 * Streams project-local package bytes into SHA-256 identities and resolves
 * real paths before returning them. It does not validate manifest semantics.
 */
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readdir, realpath, stat } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";

import type {
  RenderPackageFileInspector,
  RenderPackageMemberInspectionInput,
  RenderPackageMemberInspectionResult
} from "./index.js";

/** Creates the local streaming adapter injected at validation boundaries. */
export function createNodeRenderPackageFileInspector(): RenderPackageFileInspector {
  return {
    async inspectMember(input) {
      const lexical = lexicalPaths(input);
      if (lexical === undefined) {
        return unsafe(input.path, "Member path is absolute or escapes the declared package root");
      }

      try {
        const [projectRealPath, packageRealPath, memberRealPath] = await Promise.all([
          realpath(lexical.projectPath),
          realpath(lexical.packagePath),
          realpath(lexical.memberPath)
        ]);
        if (!isContained(projectRealPath, packageRealPath) || !isContained(packageRealPath, memberRealPath)) {
          return unsafe(input.path, "Member real path escapes the project or declared package root");
        }
        const metadata = await stat(memberRealPath);
        if (!metadata.isFile()) {
          return { status: "failed", path: input.path, message: "Package member is not a regular file" };
        }
        const identity = await hashFile(memberRealPath);
        return {
          status: "verified",
          member: {
            path: input.path,
            resolvedProjectPath: memberRealPath,
            byteSize: identity.byteSize,
            contentHash: identity.contentHash
          }
        };
      } catch (error) {
        const code = isNodeError(error) ? error.code : undefined;
        return code === "ENOENT"
          ? { status: "missing", path: input.path, message: "Package member does not exist" }
          : { status: "failed", path: input.path, message: errorMessage(error) };
      }
    },

    async listPackageFiles(input) {
      const projectPath = resolve(input.projectPath);
      if (isAbsolute(input.packageRoot) || !isContained(projectPath, resolve(projectPath, input.packageRoot))) {
        throw new Error("Package root is absolute or escapes the project");
      }
      const packagePath = resolve(projectPath, input.packageRoot);
      const [projectRealPath, packageRealPath] = await Promise.all([realpath(projectPath), realpath(packagePath)]);
      if (!isContained(projectRealPath, packageRealPath)) {
        throw new Error("Package root real path escapes the project");
      }
      const files: string[] = [];
      await walk(packagePath, files);
      return files
        .map((file) => relative(projectPath, file).split(sep).join("/"))
        .sort((left, right) => left.localeCompare(right));
    }
  };
}

function lexicalPaths(input: RenderPackageMemberInspectionInput):
  | { readonly projectPath: string; readonly packagePath: string; readonly memberPath: string }
  | undefined {
  if (isAbsolute(input.packageRoot) || isAbsolute(input.path)) return undefined;
  const projectPath = resolve(input.projectPath);
  const packagePath = resolve(projectPath, input.packageRoot);
  const memberPath = resolve(projectPath, input.path);
  if (!isContained(projectPath, packagePath) || !isContained(packagePath, memberPath)) return undefined;
  return { projectPath, packagePath, memberPath };
}

async function hashFile(path: string): Promise<{ readonly byteSize: number; readonly contentHash: string }> {
  const hash = createHash("sha256");
  let byteSize = 0;
  for await (const chunk of createReadStream(path)) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    byteSize += bytes.byteLength;
    hash.update(bytes);
  }
  return { byteSize, contentHash: `sha256:${hash.digest("hex")}` };
}

async function walk(directory: string, files: string[]): Promise<void> {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await walk(path, files);
    else files.push(path);
  }
}

function isContained(root: string, candidate: string): boolean {
  const path = relative(root, candidate);
  return path === "" || (!path.startsWith(`..${sep}`) && path !== ".." && !isAbsolute(path));
}

function unsafe(path: string, message: string): RenderPackageMemberInspectionResult {
  return { status: "unsafe", path, message };
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Package member inspection failed";
}

