/** Creates isolated package roots for containment and identity tests. */
import { access, lstat, mkdir, mkdtemp, realpath, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";

import {
  createValidRenderPackageManifestFixture,
  representativePackageFiles
} from "../fixtures/render-package-fixtures.js";

export interface TempRenderPackageProjectOptions {
  readonly omitFiles?: readonly string[];
  readonly changedFiles?: Readonly<Record<string, string>>;
  readonly extraFiles?: Readonly<Record<string, string>>;
  readonly symlinkEscapePath?: string;
}

export interface TempRenderPackageProject {
  readonly rootPath: string;
  readonly projectPath: string;
  readonly projectId: string;
  readonly manifest: Record<string, unknown>;
  readonly symlinkEscapeTarget?: string;
  resolve(projectRelativePath: string): string;
  cleanup(): Promise<void>;
}

/** Materializes the representative hand-authored package with optional faults. */
export async function createTempRenderPackageProject(
  options: TempRenderPackageProjectOptions = {}
): Promise<TempRenderPackageProject> {
  const rootPath = await mkdtemp(join(tmpdir(), "video-creator-render-package-"));
  const projectPath = join(rootPath, "project");
  const manifest = createValidRenderPackageManifestFixture();
  const projectId = manifest.projectId as string;
  const omitted = new Set(options.omitFiles ?? []);

  for (const [path, originalContent] of Object.entries(representativePackageFiles)) {
    if (omitted.has(path) || options.symlinkEscapePath === path) continue;
    const destination = join(projectPath, path);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, options.changedFiles?.[path] ?? originalContent, "utf8");
  }

  for (const [path, content] of Object.entries(options.extraFiles ?? {})) {
    const destination = join(projectPath, path);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, content, "utf8");
  }

  let symlinkEscapeTarget: string | undefined;
  if (options.symlinkEscapePath !== undefined) {
    symlinkEscapeTarget = join(rootPath, "outside-package-member.txt");
    await writeFile(symlinkEscapeTarget, "outside project bytes\n", "utf8");
    const linkPath = join(projectPath, options.symlinkEscapePath);
    await mkdir(dirname(linkPath), { recursive: true });
    await symlink(symlinkEscapeTarget, linkPath);
  }

  return {
    rootPath,
    projectPath,
    projectId,
    manifest,
    ...(symlinkEscapeTarget === undefined ? {} : { symlinkEscapeTarget }),
    resolve: (path) => join(projectPath, path),
    cleanup: async () => rm(rootPath, { recursive: true, force: true })
  };
}

/** Read-only probes used solely to verify the fixture arrangement itself. */
export const tempRenderPackageFixtureProbes = { access, lstat, realpath, relative };

