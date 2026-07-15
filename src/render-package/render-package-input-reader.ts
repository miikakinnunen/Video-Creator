/**
 * Composes current upstream and member reads over injected boundaries. It does
 * not decide readiness, mutate package versions, or resolve approval state.
 */
import type {
  RenderPackageInputReader,
  RenderPackageInputReaderDependencies
} from "./index.js";

/** Creates a layout-free current-input reader for an already selected package. */
export function createRenderPackageInputReader(
  dependencies: RenderPackageInputReaderDependencies
): RenderPackageInputReader {
  return {
    async read(input) {
      const [upstream, memberValidation] = await Promise.all([
        dependencies.upstreamReader.readCurrent(input.projectId),
        dependencies.memberValidator.validate({ projectPath: input.projectPath, manifest: input.manifest })
      ]);
      if (upstream.status === "blocked") return { status: "blocked", issues: upstream.issues };
      return {
        status: "ready",
        value: {
          identity: input.identity,
          manifest: input.manifest,
          currentUpstream: upstream.identities,
          memberValidation
        }
      };
    }
  };
}

