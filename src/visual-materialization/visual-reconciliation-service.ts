/**
 * Owns explicit review and rebinding of visual coverage after storyboard approval.
 * Historical evidence and current byte inspection are injected reads. Production
 * callers must run reconciliation under the shared project lock.
 * The expected hash rejects a ledger already changed at persistence read time;
 * the shared lock must exclude changes across the remaining asynchronous write.
 */
import { hashAssetRegistry } from "../assets/asset-registry.js";
import type { VisualRequirement } from "../artifacts/index.js";
import { imageRequirementIssue } from "./image-fulfillment-policy.js";
import type { VisualMaterializationCurrentInputs, VisualMaterializationInputReader, VisualMaterializationStoryboardInput, VisualMaterializationStoryboardRequirementInput } from "./materialization-input-reader.js";
import type { VisualMaterializationPersistence } from "./materialization-persistence.js";
import { deriveVisualMaterializationReadiness } from "./materialization-readiness.js";
import type { VisualMaterializationMutationResult } from "./visual-materialization-service.js";
import type { VisualMaterializationEntry, VisualMaterializationFile, VisualMaterializationIssue, VisualMaterializationRequirementIdentity, VisualMaterializationStoryboardIdentity } from "./index.js";
import { hashVisualMaterialization, validateVisualMaterialization } from "./visual-materialization.js";

export interface VisualReconciliationExpected {
  readonly storyboard: VisualMaterializationStoryboardIdentity;
  readonly materializationHash: string;
  readonly registryHash: string;
}

export interface VisualReconciliationReviewEntry extends VisualMaterializationRequirementIdentity {
  readonly canCarryForward: boolean;
  readonly reason: "unchanged-verified" | "requirement-changed" | "history-unavailable" | "fulfillment-unverified" | "unresolved";
  readonly issues: readonly VisualMaterializationIssue[];
}

export type VisualReconciliationReviewResult =
  | { readonly status: "review"; readonly expected: VisualReconciliationExpected; readonly historyAvailable: boolean; readonly entries: readonly VisualReconciliationReviewEntry[] }
  | { readonly status: "blocked"; readonly issues: readonly VisualMaterializationIssue[] };

export interface ReconcileVisualAssignmentsInput {
  readonly projectId: string;
  readonly expected: VisualReconciliationExpected;
  readonly mode: "carry-forward" | "reset";
  /** Explicitly confirmed scene/requirement pairs; omitted entries become unresolved. */
  readonly reviewed: readonly VisualMaterializationRequirementIdentity[];
}

export interface VisualReconciliationDependencies {
  readonly now: () => string;
  readonly inputReader: VisualMaterializationInputReader;
  readonly persistence: VisualMaterializationPersistence;
  readonly history: {
    /** Must resolve the exact historical artifact/version/hash, never current or fuzzy matches. */
    read(input: { readonly projectId: string; readonly identity: VisualMaterializationStoryboardIdentity }): Promise<
      | { readonly status: "available"; readonly storyboard: VisualMaterializationStoryboardInput }
      | { readonly status: "unavailable" }
    >;
  };
}

export interface VisualReconciliationService {
  review(input: { readonly projectId: string }): Promise<VisualReconciliationReviewResult>;
  reconcile(input: ReconcileVisualAssignmentsInput): Promise<VisualMaterializationMutationResult>;
}

type ReviewSnapshot = {
  readonly status: "ready";
  readonly current: VisualMaterializationCurrentInputs;
  readonly ledger: VisualMaterializationFile;
  readonly review: Extract<VisualReconciliationReviewResult, { status: "review" }>;
} | Extract<VisualReconciliationReviewResult, { status: "blocked" }>;

export function createVisualReconciliationService(dependencies: VisualReconciliationDependencies): VisualReconciliationService {
  return {
    async review(input) {
      const snapshot = await readReview(input.projectId);
      return snapshot.status === "blocked" ? snapshot : snapshot.review;
    },
    async reconcile(input) {
      const snapshot = await readReview(input.projectId);
      if (snapshot.status === "blocked") return snapshot;
      if (!same(input.expected, snapshot.review.expected)) return conflict();
      if ((input.mode !== "reset" && input.mode !== "carry-forward") || !Array.isArray(input.reviewed)) return invalid("Choose explicit reviewed carry-forward or reset.");
      if (input.mode === "carry-forward" && !snapshot.review.historyAvailable) return blocked("Historical storyboard evidence is unavailable. Restore it or explicitly reset current coverage to unresolved.");
      if (input.mode === "reset" && input.reviewed.length > 0) return invalid("Reset requires an empty carry-forward selection.");
      const selected = new Set<string>();
      for (const item of input.reviewed) {
        const key = identityKey(item);
        const reviewed = snapshot.review.entries.find(entry => identityKey(entry) === key);
        if (selected.has(key) || reviewed?.canCarryForward !== true) return invalid("Only distinct, unchanged and verified scene assignments from this review may carry forward.");
        selected.add(key);
      }
      const entries = snapshot.current.storyboard.requirements.map(requirement => {
        if (input.mode === "carry-forward" && selected.has(identityKey(requirement))) {
          return snapshot.ledger.entries.find(entry => identityKey(entry) === identityKey(requirement))!;
        }
        return unresolved(requirement);
      });
      const { version: _version, ...prior } = snapshot.ledger;
      const candidate: VisualMaterializationFile = { ...prior, storyboard: snapshot.current.storyboard.identity, entries, updatedAt: dependencies.now() };
      const validation = validateVisualMaterialization(candidate, { expectedRequirements: snapshot.current.storyboard.requirements });
      if (!validation.valid) return { status: "invalid", issues: validation.issues };
      // Re-read current authority and bytes after historical reads and operator choice.
      const latest = await readReview(input.projectId);
      if (latest.status === "blocked") return latest;
      if (!same(input.expected, latest.review.expected)) return conflict();
      for (const key of selected) {
        if (!latest.review.entries.some(entry => identityKey(entry) === key && entry.canCarryForward)) return conflict();
      }
      return dependencies.persistence.save({ projectId: input.projectId, materialization: candidate, expectedHash: input.expected.materializationHash });
    }
  };

  async function readReview(projectId: string): Promise<ReviewSnapshot> {
    try {
      const [inputs, persisted] = await Promise.all([dependencies.inputReader.read({ projectId }), dependencies.persistence.read({ projectId })]);
      if (inputs.status === "blocked") return inputs;
      if (persisted.status === "invalid") return { status: "blocked", issues: persisted.issues };
      if (persisted.status !== "current") return blocked("No prior visual ledger exists to review. Initialize current coverage through normal image attachment or preparation.");
      const ledger = persisted.materialization;
      if (ledger.projectId !== projectId || inputs.value.registry.projectId !== projectId) return blocked("Restore the correct project's registry and visual ledger before reviewing assignments.");
      const history = await dependencies.history.read({ projectId, identity: ledger.storyboard });
      const available = history.status === "available" && same(history.storyboard.identity, ledger.storyboard);
      const entries = inputs.value.storyboard.requirements.map(requirement => {
        const historical = available ? history.storyboard.requirements.find(entry => identityKey(entry) === identityKey(requirement)) : undefined;
        const entry = ledger.entries.find(item => identityKey(item) === identityKey(requirement));
        let reason: VisualReconciliationReviewEntry["reason"];
        let issues: readonly VisualMaterializationIssue[] = [];
        if (!available || !hasDefinition(historical) || !hasDefinition(requirement)) reason = "history-unavailable";
        else if (!same(historical.definition, requirement.definition)) reason = "requirement-changed";
        else if (entry?.status !== "fulfilled") reason = "unresolved";
        else {
          issues = verifyEntry(entry, requirement, inputs.value, ledger);
          reason = issues.length === 0 ? "unchanged-verified" : "fulfillment-unverified";
        }
        return { sceneId: requirement.sceneId, requirementId: requirement.requirementId, canCarryForward: reason === "unchanged-verified", reason, issues };
      });
      return { status: "ready", current: inputs.value, ledger, review: {
        status: "review", historyAvailable: available,
        expected: { storyboard: inputs.value.storyboard.identity, materializationHash: hashVisualMaterialization(ledger), registryHash: hashAssetRegistry(inputs.value.registry) }, entries
      } };
    } catch {
      return blocked("Visual review inputs could not be read. Restore project storage and current approval access, then retry.");
    }
  }
}

function verifyEntry(entry: VisualMaterializationEntry, requirement: VisualMaterializationStoryboardRequirementInput, current: VisualMaterializationCurrentInputs, ledger: VisualMaterializationFile): readonly VisualMaterializationIssue[] {
  const { version: _version, ...prior } = ledger;
  const readiness = deriveVisualMaterializationReadiness({ ...current, storyboard: { ...current.storyboard, requirements: [requirement] }, materialization: { ...prior, storyboard: current.storyboard.identity, entries: [entry] } });
  const issues = readiness.status === "ready" ? [] : [...readiness.issues];
  if (entry.status === "fulfilled" && entry.fulfillment.kind === "registered-asset") {
    const fulfillment = entry.fulfillment;
    const asset = current.registry.assets[fulfillment.assetId];
    const file = current.assetFiles.find(candidate => candidate.assetId === fulfillment.assetId);
    if (asset !== undefined && file?.status === "verified" && file.byteSize !== asset.byteSize) issues.push({ code: "asset-file-hash-mismatch", sceneId: entry.sceneId, requirementId: entry.requirementId, message: "Frozen byte size no longer matches the registered asset.", recovery: "inspect-registered-asset" });
    if (asset !== undefined && (asset.mediaType?.startsWith("image/") || requirement.kind === "supplied-image")) {
      const issue = imageRequirementIssue(requirement, asset);
      if (issue !== undefined) issues.push(issue);
    }
  }
  return issues;
}

function hasDefinition(requirement: VisualMaterializationStoryboardRequirementInput | undefined): requirement is VisualMaterializationStoryboardRequirementInput & { readonly definition: VisualRequirement } {
  return requirement?.definition !== undefined && requirement.definition.requirementId === requirement.requirementId && requirement.definition.kind === requirement.kind && requirement.definition.brief.trim().length > 0;
}

function unresolved(requirement: VisualMaterializationRequirementIdentity): VisualMaterializationEntry {
  return { sceneId: requirement.sceneId, requirementId: requirement.requirementId, status: "unresolved", issue: { code: "fulfillment-required", message: "Current visual requirement needs fulfillment after reviewed storyboard reconciliation.", recovery: "resolve-visual-requirement" } };
}

function identityKey(value: VisualMaterializationRequirementIdentity): string { return `${value.sceneId}\u0000${value.requirementId}`; }
function same(left: unknown, right: unknown): boolean { return JSON.stringify(sorted(left)) === JSON.stringify(sorted(right)); }
function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted);
  if (value !== null && typeof value === "object") return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => [key, sorted(item)]));
  return value;
}
function blocked(message: string): Extract<VisualReconciliationReviewResult, { status: "blocked" }> {
  return { status: "blocked", issues: [{ code: "stale-storyboard", message, recovery: "rematerialize-current-storyboard" }] };
}
function conflict(): Extract<VisualReconciliationReviewResult, { status: "blocked" }> {
  return { status: "blocked", issues: [{ code: "materialization-conflict", message: "Reviewed storyboard, approval, registry, bytes or ledger changed. Refresh visual assignments and review again; current state was preserved.", recovery: "rematerialize-current-storyboard" }] };
}
function invalid(message: string): VisualMaterializationMutationResult { return { status: "invalid", issues: [{ code: "malformed-field", message }] }; }
