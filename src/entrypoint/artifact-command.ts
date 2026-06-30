/**
 * Owns the minimal scriptable command entry point for research/script/storyboard
 * artifact operations. It does not parse process argv, inspect artifact file
 * layout, invoke AI tools, or construct workspace/source/handoff dependencies;
 * callers inject those through the artifact service boundary.
 */
import { validateArtifactSet } from "../artifacts/artifact-set.js";
import {
  createResearchScriptStoryboardArtifactService,
  type ArtifactProjectInput,
  type EditArtifactInput,
  type ImportArtifactSetFromHandoffInput,
  type ImportArtifactSetInput,
  type LookupClaimSourcesInput,
  type ResearchScriptStoryboardArtifactDependencies
} from "../artifacts/research-script-storyboard-artifact-service.js";
import type { ArtifactKind } from "../artifacts/index.js";

/** Command result returned by the scriptable artifact entry point. */
export interface ArtifactCommandResult {
  /** Whether the command was recognized and completed. */
  readonly ok: boolean;
  /** Machine-readable result or error identifier. */
  readonly code: string;
  /** Structured operation-specific response data. */
  readonly data?: unknown;
}

/** Shared dependency bundle accepted by commands that call the artifact service. */
export interface ArtifactCommandDependenciesInput {
  /** Injected artifact service dependencies. */
  readonly dependencies: ResearchScriptStoryboardArtifactDependencies;
}

/** Input accepted by artifact validation commands that do not need service dependencies. */
export interface ValidateArtifactCommandInput {
  /** Validates an artifact-set-shaped value without persisting it. */
  readonly command: "validate";
  /** Candidate artifact set or malformed value to validate. */
  readonly artifactSet: unknown;
  /** Optional known project source IDs used to validate source references. */
  readonly knownSourceIds?: readonly string[];
}

/** Input accepted by the scriptable artifact command entry point. */
export type ArtifactCommandInput =
  | (ArtifactCommandDependenciesInput & {
      /** Imports or saves a supplied complete artifact set as active. */
      readonly command: "import" | "save";
    } & ImportArtifactSetInput)
  | (ArtifactCommandDependenciesInput & {
      /** Imports a complete artifact set from an injected handoff result reader. */
      readonly command: "import-from-handoff";
    } & ImportArtifactSetFromHandoffInput)
  | (ArtifactCommandDependenciesInput & {
      /** Loads the active artifact set without exposing file layout. */
      readonly command: "load";
    } & ArtifactProjectInput)
  | (ArtifactCommandDependenciesInput & {
      /** Applies a supported inline artifact edit. */
      readonly command: "edit";
    } & EditArtifactInput)
  | (ArtifactCommandDependenciesInput & {
      /** Resolves a review flag by writing supported resolution notes. */
      readonly command: "resolve-review-flag";
      /** Stable project identifier to operate on. */
      readonly projectId: string;
      /** Stable review flag identifier to resolve. */
      readonly flagId: string;
      /** Artifact kind associated with the review flag. */
      readonly artifactKind: ArtifactKind;
      /** Human or agent resolution note. */
      readonly notes: string;
    })
  | (ArtifactCommandDependenciesInput & {
      /** Resolves a claim to project source records and evidence references. */
      readonly command: "lookup-claim-sources";
    } & LookupClaimSourcesInput)
  | (ArtifactCommandDependenciesInput & {
      /** Reads artifact readiness for downstream stages. */
      readonly command: "readiness";
    } & ArtifactProjectInput)
  | ValidateArtifactCommandInput;

/**
 * Runs an artifact command through the scriptable artifact entry point.
 *
 * @param input - Command and command-specific data.
 * @returns Structured operation result.
 */
export async function runArtifactCommand(input?: ArtifactCommandInput): Promise<ArtifactCommandResult> {
  if (input === undefined) {
    return {
      ok: false,
      code: "command-not-provided"
    };
  }

  switch (input.command) {
    case "validate":
      return ok(
        "artifact-set-validated",
        validateArtifactSet(input.artifactSet, {
          ...(input.knownSourceIds === undefined ? {} : { knownSourceIds: input.knownSourceIds })
        })
      );
    case "import":
    case "save":
      return ok("artifact-set-imported", await serviceFor(input).importArtifactSet(input));
    case "import-from-handoff":
      return ok("artifact-set-imported-from-handoff", await serviceFor(input).importFromHandoff(input));
    case "load":
      return ok("artifact-set-loaded", await serviceFor(input).loadActiveArtifactSet(input));
    case "edit":
      return ok("artifact-set-edited", await serviceFor(input).editArtifact(input));
    case "resolve-review-flag":
      return ok(
        "artifact-review-flag-resolved",
        await serviceFor(input).editArtifact({
          projectId: input.projectId,
          edit: {
            field: "review_flag_resolution_notes",
            artifactKind: input.artifactKind,
            path: input.flagId,
            value: input.notes
          }
        })
      );
    case "lookup-claim-sources":
      return ok("artifact-claim-sources-looked-up", await serviceFor(input).lookupClaimSources(input));
    case "readiness":
      return ok("artifact-readiness-read", await serviceFor(input).readReadiness(input));
    default:
      return {
        ok: false,
        code: "command-not-recognized",
        data: {
          command: (input as { readonly command?: string }).command
        }
      };
  }
}

function serviceFor(input: ArtifactCommandDependenciesInput) {
  return createResearchScriptStoryboardArtifactService(input.dependencies);
}

function ok(code: string, data: unknown): ArtifactCommandResult {
  return {
    ok: true,
    code,
    data
  };
}
