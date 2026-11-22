import { traceInspection } from "../diagnostics/read-inspection.js";
import type { PacedTimelineGeneration } from "./paced-timeline-generation.js";
/**
 * Orchestrates production timeline generation and reads over injected current
 * input and persistence boundaries. It does not construct startup adapters,
 * expose project layouts, register routes, or own renderer/UI integration.
 */
import { allocateProductionTimelineSpans, type ProductionTimelineNonSpeechInput } from "./timeline-allocation.js";
import { validateProductionTimelineCoverage } from "./timeline-coverage.js";
import type { ScenePacingPolicyOverride, ScenePacingPolicy } from "./scene-pacing-policy.js";
import type { ProductionTimelineCurrentInputs, ProductionTimelineInputReader, ProductionTimelineProjectInput } from "./timeline-input-reader.js";
import type { ProductionTimelinePersistence, ReadPersistedProductionTimelineResult } from "./timeline-persistence.js";
import {
  productionTimelineActivePath,
  productionTimelineSchemaVersion,
  type ProductionTimelineFile,
  type ProductionTimelineIssue,
  type ProductionTimelineReadinessResult,
  type ProductionTimelineValidationResult
} from "./index.js";

export interface ProductionTimelineServiceDependencies {
  readonly pacingGeneration?: PacedTimelineGeneration;
  /** Selected by the production runtime; absent only on legacy injected-service consumers. */
  readonly pacingPolicy?: ScenePacingPolicy;
  /** Reads durable blockers against the same current inputs used for readiness. */
  readonly readPacingBlockers?: (input: ProductionTimelineProjectInput, current: ProductionTimelineCurrentInputs) => Promise<readonly ProductionTimelineIssue[]>;
  readonly now: () => string;
  readonly precision: number;
  readonly toleranceSeconds: number;
  readonly inputReader: ProductionTimelineInputReader;
  readonly persistence: ProductionTimelinePersistence;
}

export interface GenerateProductionTimelineInput extends ProductionTimelineProjectInput {
  readonly nonSpeech: readonly ProductionTimelineNonSpeechInput[];
  readonly pacingPolicyOverride?: ScenePacingPolicyOverride;
  /** Cancels independent acoustic inference before any successor activation. */
  readonly signal?: AbortSignal;
}

export type GenerateProductionTimelineResult =
  | { readonly status: "generated"; readonly timeline: ProductionTimelineFile }
  | { readonly status: "blocked"; readonly issues: readonly ProductionTimelineIssue[] };

export interface ProductionTimelineService {
  generate(input: GenerateProductionTimelineInput): Promise<GenerateProductionTimelineResult>;
  read(input: ProductionTimelineProjectInput): Promise<ReadPersistedProductionTimelineResult>;
  validate(input: ProductionTimelineProjectInput): Promise<ProductionTimelineValidationResult>;
  readiness(input: ProductionTimelineProjectInput): Promise<ProductionTimelineReadinessResult>;
}

/** Creates timeline orchestration over injected current-input and persistence boundaries. */
export function createProductionTimelineService(dependencies: ProductionTimelineServiceDependencies): ProductionTimelineService {
  const readCurrent = (input: ProductionTimelineProjectInput) => traceInspection("timeline.inputReader.read", () => dependencies.inputReader.read(input));
  const readAndVerify = async (input: ProductionTimelineProjectInput) => {
    const persisted = await traceInspection("timeline.persistence.read", async () => dependencies.persistence.read(input));
    if ((persisted.status === "current" || persisted.status === "stale") && persisted.timeline.pacing?.schemaVersion === 5 && !dependencies.pacingGeneration)
      return { persisted, issues: [{ code: "pacing-regeneration-required" as const, message: "Recovery pacing requires the current production runtime's native and saved-review readers. Restore production startup before checking readiness." }] };
    if ((persisted.status === "current" || persisted.status === "stale") && persisted.timeline.pacing && dependencies.pacingGeneration) {
      const issues = await traceInspection("timeline.pacingGeneration.verify", async () => dependencies.pacingGeneration!.verify(input));
      return { persisted, issues };
    }
    return { persisted, issues: [] };
  };
  const readPersisted = async (input: ProductionTimelineProjectInput): Promise<ReadPersistedProductionTimelineResult> => {
    const result = await readAndVerify(input);
    return result.issues.length ? { status: "invalid", issues: result.issues } : result.persisted;
  };
  const validateCurrent = async (input: ProductionTimelineProjectInput, currentInputs?: Awaited<ReturnType<typeof readCurrent>>): Promise<{
    readonly persisted: ReadPersistedProductionTimelineResult;
    readonly validation: ProductionTimelineValidationResult;
  }> => {
    // Read current inputs before native verification so changed source timing
    // remains stale authority, rather than being relabelled corrupt output.
    const persisted = await traceInspection("timeline.persistence.read", async () => dependencies.persistence.read(input));
    if (persisted.status === "missing") {
      return { persisted, validation: { valid: false, issues: [{ code: "missing-timeline", message: "Production timeline has not been generated." }] } };
    }
    if (persisted.status === "invalid") return { persisted, validation: { valid: false, issues: persisted.issues } };
    const current = currentInputs ?? await readCurrent(input);
    if (current.status === "blocked") return { persisted, validation: { valid: false, issues: current.issues } };
    if (persisted.timeline.pacing) {
      const issues = dependencies.pacingGeneration ? await traceInspection("timeline.pacingGeneration.verify", () => dependencies.pacingGeneration!.verify(input, current.value))
        : persisted.timeline.pacing.schemaVersion === 5 ? [{ code: "pacing-regeneration-required" as const,
          message: "Current native and saved-review readers are required for recovery pacing readiness." }] : [];
      if (issues.length) return {
        persisted: issues.every(i => i.code === "pacing-regeneration-required" || i.code === "invalid-pacing-plan") ? persisted : { status: "invalid", issues },
        validation: { valid: false, issues },
      };
    }
    return { persisted, validation: validateProductionTimelineCoverage(persisted.timeline, current.value, { pacingPolicy: dependencies.pacingPolicy }) };
  };

  return {
    async generate(input) {
      if (dependencies.pacingGeneration) return dependencies.pacingGeneration.generate(input);
      if (input.pacingPolicyOverride !== undefined) return { status: "blocked", issues: [{ code: "invalid-pacing-policy", message: "Pacing overrides require production runtime dependencies. Use the runtime-backed timeline command, then regenerate the timeline." }] };
      const current = await dependencies.inputReader.read(input);
      if (current.status === "blocked") return current;
      const allocation = allocateProductionTimelineSpans({ inputs: current.value, nonSpeech: input.nonSpeech, precision: dependencies.precision });
      if (allocation.status === "blocked") return allocation;
      const timestamp = dependencies.now();
      const spokenSections = current.value.editorial.scriptSections.filter((section) => section.text.trim().length > 0);
      const timeline: ProductionTimelineFile = {
        schemaVersion: productionTimelineSchemaVersion,
        projectId: input.projectId,
        inputs: {
          scriptApproval: current.value.editorial.scriptApproval,
          storyboardApproval: current.value.editorial.storyboardApproval,
          narration: current.value.narration.identity,
          speechTiming: current.value.speechTiming.identity,
          captions: current.value.captions.identity
        },
        spans: allocation.spans,
        coverage: {
          sceneCount: new Set(current.value.editorial.storyboardScenes.map((scene) => scene.sceneId)).size,
          scriptSectionCount: spokenSections.length,
          narrationSegmentCount: current.value.narration.segments.length,
          audioArtifactCount: new Set(current.value.narration.segments.map((segment) => segment.audioArtifactRef)).size,
          captionCueCount: current.value.captions.cues.length,
          spokenDurationSeconds: allocation.spokenDurationSeconds,
          nonSpeechDurationSeconds: allocation.nonSpeechDurationSeconds,
          totalDurationSeconds: allocation.totalDurationSeconds,
          toleranceSeconds: dependencies.toleranceSeconds
        },
        versionHistory: [],
        createdAt: timestamp,
        updatedAt: timestamp
      };
      const validation = validateProductionTimelineCoverage(timeline, current.value, { pacingPolicy: dependencies.pacingPolicy });
      if (!validation.valid) return { status: "blocked", issues: validation.issues };
      const saved = await dependencies.persistence.save({ projectId: input.projectId, timeline });
      return saved.status === "saved"
        ? { status: "generated", timeline: saved.timeline }
        : { status: "blocked", issues: saved.status === "not-found" ? [{ code: "persistence-failed", message: "Timeline project was not found." }] : saved.issues };
    },

    read(input) {
      return readPersisted(input);
    },

    async validate(input) {
      return (await validateCurrent(input)).validation;
    },

    async readiness(input) {
      const current = dependencies.readPacingBlockers && await readCurrent(input);
      if (current?.status === "ready" && dependencies.readPacingBlockers) {
        const issues = await dependencies.readPacingBlockers(input, current.value);
        if (issues.length) return { status: "blocked", issues };
      }
      const { persisted, validation } = await traceInspection("timeline.validateCurrent", () => validateCurrent(input, current));
      if (persisted.status === "missing" || persisted.status === "invalid") return { status: "blocked", issues: validation.issues };
      if (persisted.status === "stale") {
        const staleIssue: ProductionTimelineIssue = {
          code: "input-hash-mismatch",
          field: `inputs.${persisted.stale.changedInput}`,
          message: `Production timeline is stale after ${persisted.stale.changedInput} changed.`
        };
        return { status: "stale", timeline: persisted.timeline, issues: validation.valid ? [staleIssue] : [staleIssue, ...validation.issues] };
      }
      if (!validation.valid) return { status: "stale", timeline: persisted.timeline, issues: validation.issues };
      if (persisted.timeline.pacing && (persisted.timeline.pacing.productionCaptions === undefined
        || persisted.timeline.pacing.sourceRanges.some((range) => range.derivedMedia === undefined))) {
        return { status: "blocked", issues: [{ code: "invalid-pacing-plan", field: "pacing", message: "Pacing is planned but derived media or production captions are missing. Regenerate the coordinated production successor before preparing a package." }] };
      }
      return {
        status: "ready",
        timeline: persisted.timeline,
        artifactRef: productionTimelineActivePath,
        summary: persisted.timeline.coverage,
        issues: []
      };
    }
  };
}
