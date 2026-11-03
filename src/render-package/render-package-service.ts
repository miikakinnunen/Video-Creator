import { traceInspection } from "../diagnostics/read-inspection.js";
import { retainInspectionBarrier, shareInspectionRead } from "../diagnostics/read-inspection-operation.js";
import { narrationActivationStamp } from "../narration/narration-activation.js";
/**
 * Coordinates package validation, activation, freshness, approval metadata,
 * and frozen execution input without exposing persistence layout.
 */
import {
  renderPackageArtifactId,
  type RenderPackageCandidateInput,
  type RenderPackageIdentity,
  type RenderPackageIssue,
  type RenderPackageReadinessResult,
  type RenderPackageService,
  type RenderPackageServiceDependencies
} from "./index.js";
import { hashRenderPackageManifest } from "./render-package-hashing.js";
import { validateRenderPackageManifest } from "./render-package-manifest.js";
import { deriveRenderPackageReadiness } from "./render-package-readiness.js";

/** Creates the deep package lifecycle service over injected capability reads. */
export function createRenderPackageService(
  dependencies: RenderPackageServiceDependencies
): RenderPackageService {
  const readinessKey = {};
  const activationKey = {};
  const validateCandidate = async (input: RenderPackageCandidateInput): Promise<RenderPackageReadinessResult> => {
    const structural = validateRenderPackageManifest(input.manifest);
    if (!structural.valid) return blocked(structural.issues);
    if (input.projectId !== input.manifest.projectId) {
      return blocked([
        {
          code: "malformed-field",
          field: "projectId",
          message: "Candidate projectId does not match the requested project",
          recovery: "repair-render-package-manifest"
        }
      ]);
    }
    const computedHash = hashRenderPackageManifest(input.manifest);
    if (computedHash !== input.manifest.packageHash) {
      return blocked([
        {
          code: "package-hash-mismatch",
          field: "packageHash",
          message: "Declared package hash does not match canonical semantic content",
          recovery: "regenerate-render-package",
          expectedIdentity: computedHash,
          actualIdentity: input.manifest.packageHash
        }
      ]);
    }
    const read = await dependencies.inputReader.read({
      projectId: input.projectId,
      projectPath: input.projectPath,
      identity: identityOf(input.manifest),
      manifest: input.manifest
    });
    return read.status === "blocked" ? blocked(read.issues) : deriveRenderPackageReadiness(read.value);
  };

  const checkReadiness = (projectId: string): Promise<RenderPackageReadinessResult> => shareInspectionRead(projectId, readinessKey, async () => {
    const state = await traceInspection("package.persistence.readState", async () => dependencies.persistence.readState({ projectId }));
    if (state.status !== "active") {
      return blocked([
        {
          code: "package-not-ready",
          message: state.status === "missing" ? "No active render package is available" : "The latest package activation failed",
          recovery: state.status === "missing" ? "import-render-package" : "inspect-failed-package-attempt"
        }
      ]);
    }
    const located = await traceInspection("package.projectLocator.resolve", async () => dependencies.projectLocator.resolve({ projectId }));
    if (located.status === "not-found") {
      return blocked([
        {
          code: "package-not-ready",
          message: "The render-package project could not be located",
          recovery: "import-render-package"
        }
      ]);
    }
    await retainInspectionBarrier(projectId, activationKey, async () => {
      const input = { projectId, projectPath: located.projectPath };
      const before = await narrationActivationStamp(input);
      return async () => {
        const after = await narrationActivationStamp(input);
        return before.status === "ready" && after.status === "ready" && before.identity === after.identity;
      };
    });
    const read = await traceInspection("package.inputReader.read", async () => dependencies.inputReader.read({
      projectId,
      projectPath: located.projectPath,
      identity: state.identity,
      manifest: state.manifest
    }));
    return read.status === "blocked" ? blocked(read.issues, state.identity) : deriveRenderPackageReadiness(read.value);
  });

  return {
    validateCandidate,

    async importCandidate(input) {
      const readiness = await validateCandidate(input);
      if (readiness.status !== "ready") return { status: "rejected", issues: readiness.issues };
      return dependencies.persistence.activate({
        projectId: input.projectId,
        manifest: input.manifest,
        ...(input.candidateRef === undefined ? {} : { candidateRef: input.candidateRef })
      });
    },

    rollbackImport: (input) => dependencies.persistence.rollbackActivation(input),

    readState: (input) => dependencies.persistence.readState(input),
    readVersion: (input) => dependencies.persistence.readVersion(input),
    checkReadiness: (input) => checkReadiness(input.projectId),

    async readApprovalMetadata(input) {
      const readiness = await traceInspection("package.checkReadiness", async () => checkReadiness(input.projectId));
      if (readiness.status !== "ready") return { status: "blocked", issues: readiness.issues };
      return {
        status: "ready",
        metadata: {
          ...readiness.identity,
          artifactId: renderPackageArtifactId,
          previews: readiness.manifest.previews,
          warnings: readiness.warnings
        }
      };
    },

    async resolveExecutionInput(input) {
      const readiness = await traceInspection("package.checkReadiness", async () => checkReadiness(input.projectId));
      if (readiness.status !== "ready") return { status: "blocked", issues: readiness.issues };
      const approval = await traceInspection("package.approvalReader.readCurrent", async () => dependencies.approvalReader.readCurrent({
        ...readiness.identity,
        artifactId: renderPackageArtifactId
      }));
      if (
        approval.status !== "current" ||
        approval.packageVersion !== readiness.identity.packageVersion ||
        approval.packageHash !== readiness.identity.packageHash
      ) {
        const status = approval.status === "current" ? "stale" : approval.status;
        return { status: "blocked", issues: [approvalIssue(status)] };
      }
      return {
        status: "ready",
        input: {
          ...readiness.identity,
          packageRoot: readiness.manifest.packageRoot,
          entrypoint: readiness.manifest.renderSettings.entrypoint,
          renderSettings: readiness.manifest.renderSettings,
          members: readiness.members,
          timelineIdentity: readiness.manifest.upstream.productionTimeline,
          storyboardIdentity: readiness.manifest.upstream.storyboardApproval,
          approvalId: approval.approvalId
        }
      };
    }
  };
}

function identityOf(manifest: RenderPackageCandidateInput["manifest"]): RenderPackageIdentity {
  return {
    projectId: manifest.projectId,
    packageId: manifest.packageId,
    packageVersion: manifest.packageVersion,
    packageHash: manifest.packageHash
  };
}

function blocked(
  issues: readonly RenderPackageIssue[],
  identity?: RenderPackageIdentity
): Extract<RenderPackageReadinessResult, { readonly status: "blocked" }> {
  return { status: "blocked", ...(identity === undefined ? {} : { identity }), issues, warnings: [] };
}

function approvalIssue(status: "missing" | "stale" | "invalidated" | "superseded"): RenderPackageIssue {
  const code = status === "missing" ? "package-approval-missing" :
    status === "stale" ? "package-approval-stale" :
      status === "invalidated" ? "package-approval-invalidated" : "package-approval-superseded";
  return {
    code,
    message: `Render-package approval is ${status}`,
    recovery: "approve-render-package"
  };
}
