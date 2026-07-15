/**
 * Owns materialization state orchestration over injected current-input and
 * persistence boundaries. Candidate file intake and runtime commands are later owners.
 */
import type {
  VisualMaterializationInputReader,
  VisualMaterializationProjectInput,
  VisualMaterializationStoryboardRequirementInput
} from "./materialization-input-reader.js";
import type {
  ReadPersistedVisualMaterializationResult,
  SaveVisualMaterializationResult,
  VisualMaterializationPersistence
} from "./materialization-persistence.js";
import { deriveVisualMaterializationReadiness } from "./materialization-readiness.js";
import {
  visualMaterializationServiceName,
  visualMaterializationServiceVersion,
  type VisualCompositionDeclaration,
  type VisualMaterializationEntry,
  type VisualMaterializationEntryContext,
  type VisualMaterializationFile,
  type VisualMaterializationIssue,
  type VisualMaterializationIssueCode,
  type VisualMaterializationReadinessResult,
  type VisualMaterializationRecoveryAction,
  type VisualMaterializationValidationResult
} from "./index.js";
import {
  hashVisualCompositionDeclaration,
  validateVisualMaterialization
} from "./visual-materialization.js";

export interface VisualMaterializationServiceDependencies {
  readonly now: () => string;
  readonly inputReader: VisualMaterializationInputReader;
  readonly persistence: VisualMaterializationPersistence;
}

export interface VisualMaterializationEntryMutationInput extends VisualMaterializationProjectInput {
  readonly sceneId: string;
  readonly requirementId: string;
}

export interface RecordCompositionDeclarationInput extends VisualMaterializationEntryMutationInput {
  readonly declaration: VisualCompositionDeclaration;
  readonly context?: VisualMaterializationEntryContext;
}

export interface RecordUnresolvedVisualInput extends VisualMaterializationEntryMutationInput {
  readonly message: string;
}

export interface RecordFailedVisualInput extends VisualMaterializationEntryMutationInput {
  readonly code: VisualMaterializationIssueCode;
  readonly message: string;
  readonly recovery: VisualMaterializationRecoveryAction;
}

export type VisualMaterializationMutationResult =
  | SaveVisualMaterializationResult
  | { readonly status: "blocked"; readonly issues: readonly VisualMaterializationIssue[] }
  | { readonly status: "invalid"; readonly issues: readonly VisualMaterializationIssue[] };

export interface VisualMaterializationService {
  readState(input: VisualMaterializationProjectInput): Promise<VisualMaterializationReadinessResult>;
  recordCompositionDeclaration(input: RecordCompositionDeclarationInput): Promise<VisualMaterializationMutationResult>;
  recordUnresolved(input: RecordUnresolvedVisualInput): Promise<VisualMaterializationMutationResult>;
  recordFailure(input: RecordFailedVisualInput): Promise<VisualMaterializationMutationResult>;
  validate(input: VisualMaterializationProjectInput & { readonly materialization: VisualMaterializationFile }): Promise<VisualMaterializationValidationResult>;
}

export function createVisualMaterializationService(
  dependencies: VisualMaterializationServiceDependencies
): VisualMaterializationService {
  return {
    async readState(input) {
      const [current, persisted] = await Promise.all([dependencies.inputReader.read(input), dependencies.persistence.read(input)]);
      if (current.status === "blocked") return { status: "blocked", issues: current.issues, warnings: [] };
      if (persisted.status === "invalid") return { status: "blocked", issues: persisted.issues, warnings: [] };
      return deriveVisualMaterializationReadiness({
        ...current.value,
        ...(persisted.status === "current" ? { materialization: persisted.materialization } : {})
      });
    },

    async recordCompositionDeclaration(input) {
      return mutate(dependencies, input, (requirement) => {
        if (requirement.kind !== "typography-only" && requirement.kind !== "generated-graphic") {
          return {
            issue: {
              code: "invalid-composition-declaration" as const,
              sceneId: input.sceneId,
              requirementId: input.requirementId,
              declarationId: input.declaration.declarationId,
              message: `Requirement kind ${requirement.kind} cannot use composition-generated fulfillment`,
              recovery: "resolve-visual-requirement" as const
            }
          };
        }
        return {
          entry: {
            sceneId: input.sceneId,
            requirementId: input.requirementId,
            status: "fulfilled",
            fulfillment: {
              kind: "composition-generated",
              declaration: input.declaration,
              declarationHash: hashVisualCompositionDeclaration(input.declaration)
            },
            ...(input.context === undefined ? {} : { context: input.context })
          }
        };
      });
    },

    async recordUnresolved(input) {
      return mutate(dependencies, input, () => ({
        entry: {
          sceneId: input.sceneId,
          requirementId: input.requirementId,
          status: "unresolved",
          issue: { code: "fulfillment-required", message: input.message, recovery: "resolve-visual-requirement" }
        }
      }));
    },

    async recordFailure(input) {
      return mutate(dependencies, input, () => ({
        entry: {
          sceneId: input.sceneId,
          requirementId: input.requirementId,
          status: "failed",
          issue: { code: input.code, message: input.message, recovery: input.recovery }
        }
      }));
    },

    async validate(input) {
      const current = await dependencies.inputReader.read(input);
      if (current.status === "blocked") return { valid: false, issues: current.issues };
      return validateVisualMaterialization(input.materialization, {
        expectedRequirements: current.value.storyboard.requirements.map(({ sceneId, requirementId }) => ({ sceneId, requirementId })),
        previousValidVersion: input.materialization.version
      });
    }
  };
}

async function mutate(
  dependencies: VisualMaterializationServiceDependencies,
  input: VisualMaterializationEntryMutationInput,
  create: (requirement: VisualMaterializationStoryboardRequirementInput) => {
    readonly entry?: VisualMaterializationEntry;
    readonly issue?: VisualMaterializationIssue;
  }
): Promise<VisualMaterializationMutationResult> {
  const [current, persisted] = await Promise.all([dependencies.inputReader.read(input), dependencies.persistence.read(input)]);
  if (current.status === "blocked") return { status: "blocked", issues: current.issues };
  if (persisted.status === "invalid") return { status: "invalid", issues: persisted.issues };
  const requirement = current.value.storyboard.requirements.find(
    (candidate) => candidate.sceneId === input.sceneId && candidate.requirementId === input.requirementId
  );
  if (requirement === undefined) {
    return {
      status: "invalid",
      issues: [{ code: "unknown-requirement", sceneId: input.sceneId, requirementId: input.requirementId, message: "Scene requirement is not current" }]
    };
  }
  const created = create(requirement);
  if (created.issue !== undefined) return { status: "invalid", issues: [created.issue] };
  if (created.entry === undefined) return { status: "invalid", issues: [{ code: "malformed-field", message: "Entry mutation produced no state" }] };

  const timestamp = dependencies.now();
  const existing = persisted.status === "current" ? persisted.materialization : undefined;
  const entries = current.value.storyboard.requirements.map(({ sceneId, requirementId }) => {
    if (sceneId === input.sceneId && requirementId === input.requirementId) return created.entry!;
    return existing?.entries.find((entry) => entry.sceneId === sceneId && entry.requirementId === requirementId) ?? unresolvedEntry(sceneId, requirementId);
  });
  const candidate: VisualMaterializationFile = {
    schemaVersion: 1,
    projectId: input.projectId,
    generator: { service: visualMaterializationServiceName, version: visualMaterializationServiceVersion },
    storyboard: current.value.storyboard.identity,
    entries,
    versionHistory: existing?.versionHistory ?? [],
    createdAt: existing?.createdAt ?? timestamp,
    updatedAt: timestamp
  };
  const validation = validateVisualMaterialization(candidate, {
    expectedRequirements: current.value.storyboard.requirements.map(({ sceneId, requirementId }) => ({ sceneId, requirementId })),
    previousValidVersion: existing?.version
  });
  if (!validation.valid) return { status: "invalid", issues: validation.issues };
  return dependencies.persistence.save({ projectId: input.projectId, materialization: validation.materialization });
}

function unresolvedEntry(sceneId: string, requirementId: string): VisualMaterializationEntry {
  return {
    sceneId,
    requirementId,
    status: "unresolved",
    issue: {
      code: "fulfillment-required",
      message: "A frozen asset or composition declaration is required",
      recovery: "resolve-visual-requirement"
    }
  };
}
