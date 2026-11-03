import { traceInspection } from "../diagnostics/read-inspection.js";
/**
 * Composes current upstream and member reads over injected boundaries. It does
 * not decide readiness, mutate package versions, or resolve approval state.
 */
import { validateCurrentSceneImageUses } from "./scene-image-uses.js";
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
        traceInspection("package-inputs.upstreamReader.readCurrent", async () => dependencies.upstreamReader.readCurrent(input.projectId)),
        traceInspection("package-inputs.memberValidator.validate", async () => dependencies.memberValidator.validate({ projectPath: input.projectPath, manifest: input.manifest }))
      ]);
      if (upstream.status === "blocked") return { status: "blocked", issues: upstream.issues };
      const imageIssues = validateCurrentSceneImageUses(input.manifest, upstream.sceneImages);
      if (imageIssues.length > 0) return { status: "blocked", issues: imageIssues };
      if (upstream.pacing && memberValidation.valid && input.manifest.upstream.productionTimeline.artifactHash === upstream.identities.productionTimeline.artifactHash) {
        if (!dependencies.pacingInspector) return { status: "blocked", issues: [{ code: "missing-upstream-input", field: "pacingInspector", message: "Configure actual paced composition inspection before importing or rendering this package.", recovery: "regenerate-render-package" }] };
        const issues = await traceInspection("package-inputs.pacingInspector.inspect", async () => dependencies.pacingInspector!.inspect({ manifest: input.manifest, members: memberValidation.members, pacing: upstream.pacing! }));
        if (issues.length) return { status: "blocked", issues };
      }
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

