/**
 * Owns the minimal scriptable visual-materialization command boundary. It
 * dispatches injected services and removes private persistence layout from
 * results; it does not parse argv, construct runtime adapters, or fetch media.
 */
import type {
  RecordCompositionDeclarationInput,
  RecordFailedVisualInput,
  RecordUnresolvedVisualInput,
  VisualMaterializationService
} from "../visual-materialization/visual-materialization-service.js";
import type { VisualMaterializationFile } from "../visual-materialization/index.js";
import type {
  ResolveVisualMediaCandidateInput,
  ResolveVisualMediaCandidateResult,
  VisualMaterializationCandidateIntakeService
} from "../visual-materialization/visual-media-candidate-intake-service.js";

export interface VisualMaterializationCommandDependencies {
  readonly service: VisualMaterializationService;
  readonly candidateIntake: VisualMaterializationCandidateIntakeService;
}

interface CommandDependenciesInput {
  readonly dependencies: VisualMaterializationCommandDependencies;
}

export type VisualMaterializationCommandInput =
  | (CommandDependenciesInput & { readonly command: "resolve-candidate" } & ResolveVisualMediaCandidateInput)
  | (CommandDependenciesInput & { readonly command: "prepare-for-authoring"; readonly projectId: string })
  | (CommandDependenciesInput & { readonly command: "read-state"; readonly projectId: string })
  | (CommandDependenciesInput & { readonly command: "record-composition" } & RecordCompositionDeclarationInput)
  | (CommandDependenciesInput & { readonly command: "record-unresolved" } & RecordUnresolvedVisualInput)
  | (CommandDependenciesInput & { readonly command: "record-failure" } & RecordFailedVisualInput)
  | (CommandDependenciesInput & {
      readonly command: "validate";
      readonly projectId: string;
      readonly materialization: VisualMaterializationFile;
    });

export interface VisualMaterializationCommandResult {
  readonly ok: boolean;
  readonly code: string;
  readonly data?: unknown;
}

export async function runVisualMaterializationCommand(
  input?: VisualMaterializationCommandInput
): Promise<VisualMaterializationCommandResult> {
  if (input === undefined) return { ok: false, code: "command-not-provided" };

  switch (input.command) {
    case "prepare-for-authoring": {
      const result = await input.dependencies.service.prepareForAuthoring(input);
      return result.status === "saved" || result.status === "unchanged"
        ? success("visual-authoring-prepared", result)
        : { ok: false, code: `visual-authoring-${result.status}`, data: sanitize(result) };
    }
    case "resolve-candidate": {
      const result = await input.dependencies.candidateIntake.resolveCandidate(input);
      return candidateResult(result);
    }
    case "read-state":
      return success("visual-materialization-read", await input.dependencies.service.readState(input));
    case "record-composition":
      return compositionResult(await input.dependencies.service.recordCompositionDeclaration(input));
    case "record-unresolved":
      return success("visual-unresolved-recorded", await input.dependencies.service.recordUnresolved(input));
    case "record-failure":
      return success("visual-failure-recorded", await input.dependencies.service.recordFailure(input));
    case "validate":
      return success("visual-materialization-validated", await input.dependencies.service.validate(input));
  }
}

function compositionResult(
  result: Awaited<ReturnType<VisualMaterializationService["recordCompositionDeclaration"]>>
): VisualMaterializationCommandResult {
  if (result.status === "saved" || result.status === "unchanged") {
    return success("visual-composition-recorded", result);
  }
  return { ok: false, code: `visual-composition-${result.status}`, data: sanitize(result) };
}

function candidateResult(result: ResolveVisualMediaCandidateResult): VisualMaterializationCommandResult {
  if (result.status === "materialized" || result.status === "unchanged") {
    return {
      ok: true,
      code: result.status === "materialized" ? "visual-candidate-materialized" : "visual-candidate-unchanged",
      data: {
        status: result.status,
        asset: result.asset,
        materialization: portableMaterializationIdentity(result.materialization)
      }
    };
  }
  const code =
    result.status === "rejected"
      ? "visual-candidate-rejected"
      : result.status === "blocked"
        ? "visual-candidate-blocked"
        : result.status === "invalid"
          ? "visual-candidate-invalid"
          : "visual-candidate-failed";
  return { ok: false, code, data: sanitize(result) };
}

function portableMaterializationIdentity(materialization: VisualMaterializationFile): unknown {
  return {
    schemaVersion: materialization.schemaVersion,
    projectId: materialization.projectId,
    storyboard: materialization.storyboard,
    ...(materialization.version === undefined
      ? {}
      : { version: { version: materialization.version.version, hash: materialization.version.hash } })
  };
}

function success(code: string, data: unknown): VisualMaterializationCommandResult {
  return { ok: true, code, data: sanitize(data) };
}

function sanitize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sanitize);
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, child]) => {
      if (key === "artifactRef") return [];
      if (typeof child === "string" && isPrivateStorageReference(child)) return [];
      return [[key, sanitize(child)]];
    })
  );
}

function isPrivateStorageReference(value: string): boolean {
  return value.startsWith("artifacts/visual-materialization/") || value.startsWith("assets/media/");
}
