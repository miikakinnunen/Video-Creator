/**
 * Owns the minimal scriptable command entry point for render-package lifecycle
 * operations. It does not parse process argv, expose persistence layout, or
 * construct production workspace dependencies; callers inject those through
 * the package service boundary.
 */
import { createRenderPackageService } from "../render-package/render-package-service.js";
import type {
  RenderPackageCandidateInput,
  RenderPackageServiceDependencies
} from "../render-package/index.js";

/** Command result returned by the scriptable render-package entry point. */
export interface RenderPackageCommandResult {
  readonly ok: boolean;
  readonly code: string;
  readonly data?: unknown;
}

/** Shared dependency bundle accepted by every render-package command. */
export interface RenderPackageCommandDependenciesInput {
  readonly dependencies: RenderPackageServiceDependencies;
}

/** Input accepted by the scriptable render-package command entry point. */
export type RenderPackageCommandInput =
  | (RenderPackageCommandDependenciesInput & RenderPackageCandidateInput & {
      readonly command: "validate-candidate" | "import-candidate";
    })
  | (RenderPackageCommandDependenciesInput & {
      readonly command: "read-state" | "check-readiness" | "read-approval-metadata" | "resolve-execution-input";
      readonly projectId: string;
    })
  | (RenderPackageCommandDependenciesInput & {
      readonly command: "read-version";
      readonly projectId: string;
      readonly packageVersion: number;
    });

/** Runs one package lifecycle operation through injected public boundaries. */
export async function runRenderPackageCommand(
  input?: RenderPackageCommandInput
): Promise<RenderPackageCommandResult> {
  if (input === undefined) return { ok: false, code: "command-not-provided" };

  const service = createRenderPackageService(input.dependencies);
  switch (input.command) {
    case "validate-candidate":
      return ok("render-package-candidate-validated", await service.validateCandidate(input));
    case "import-candidate":
      return ok("render-package-candidate-imported", await service.importCandidate(input));
    case "read-state":
      return ok("render-package-state-read", await service.readState(input));
    case "read-version":
      return ok("render-package-version-read", await service.readVersion(input));
    case "check-readiness":
      return ok("render-package-readiness-checked", await service.checkReadiness(input));
    case "read-approval-metadata":
      return ok("render-package-approval-metadata-read", await service.readApprovalMetadata(input));
    case "resolve-execution-input":
      return ok("render-package-execution-input-resolved", await service.resolveExecutionInput(input));
    default:
      return {
        ok: false,
        code: "command-not-recognized",
        data: { command: (input as { readonly command?: string }).command }
      };
  }
}

function ok(code: string, data: unknown): RenderPackageCommandResult {
  return { ok: true, code, data };
}
