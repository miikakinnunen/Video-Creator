/**
 * Owns atomic publication of inspected temporary video bytes into an
 * attempt-specific successful output. Workspace registration remains the
 * renderer service's active-pointer boundary.
 */
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, rename, rm } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";

import { renderVideoArtifactId } from "./index.js";
import type { RenderOutputPromoter } from "./storyboard-renderer-service.js";

export interface ProductionRenderOutputPromoterDependencies {
  readonly resolveProjectPath: (projectId: string) => Promise<string | undefined>;
  readonly createId: () => string;
}

/** Creates an attempt-specific copy-and-rename output promoter. */
export function createProductionRenderOutputPromoter(
  dependencies: ProductionRenderOutputPromoterDependencies
): RenderOutputPromoter {
  return {
    async promote(input) {
      if (!/^[a-zA-Z0-9_-]+$/.test(input.attemptId)) {
        throw new Error("Render attempt identity is unsafe for output promotion.");
      }
      const projectPath = await dependencies.resolveProjectPath(input.projectId);
      if (projectPath === undefined || !isContained(projectPath, input.workspace.temporaryVideoPath)) {
        throw new Error("Temporary render output is unavailable for promotion.");
      }
      const artifactRef = `artifacts/render/outputs/${input.attemptId}.mp4`;
      const destination = join(resolve(projectPath), artifactRef);
      const partial = join(dirname(destination), `.${input.attemptId}.${dependencies.createId()}.partial`);
      await mkdir(dirname(destination), { recursive: true });
      try {
        await copyFile(input.workspace.temporaryVideoPath, partial);
        await rename(partial, destination);
      } finally {
        await rm(partial, { force: true });
      }
      const bytes = await readFile(destination);
      return {
        artifactId: renderVideoArtifactId,
        artifactRef,
        outputHash: `sha256:${createHash("sha256").update(bytes).digest("hex")}`,
        sizeBytes: bytes.byteLength,
        renderedAt: input.completedAt,
        sourceStoryboardVersion: input.sourceStoryboardVersion,
        sourceStoryboardHash: input.sourceStoryboardHash,
        subtitleArtifactRefs: input.subtitleArtifactRefs
      };
    }
  };
}

function isContained(projectPath: string, candidatePath: string): boolean {
  const relativePath = relative(resolve(projectPath), resolve(candidatePath));
  return relativePath.length > 0 && !relativePath.startsWith("..") && !isAbsolute(relativePath);
}
