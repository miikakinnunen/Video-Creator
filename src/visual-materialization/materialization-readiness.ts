/**
 * Derives readiness from already-read current inputs. It is pure: it neither
 * inspects files nor mutates the ledger, registry, approvals, or timeline.
 */
import type { AssetRecord } from "../assets/index.js";
import type { VisualMaterializationCurrentInputs } from "./materialization-input-reader.js";
import {
  visualMaterializationActivePath,
  type CompositionGeneratedFulfillment,
  type RegisteredAssetFulfillment,
  type VisualMaterializationEntry,
  type VisualMaterializationFile,
  type VisualMaterializationIssue,
  type VisualMaterializationReadinessResult
} from "./index.js";
import {
  hashVisualCompositionDeclaration,
  hashVisualMaterialization,
  validateVisualMaterialization
} from "./visual-materialization.js";

export interface DeriveVisualMaterializationReadinessInput extends VisualMaterializationCurrentInputs {
  readonly materialization?: VisualMaterializationFile;
}

export function deriveVisualMaterializationReadiness(
  input: DeriveVisualMaterializationReadinessInput
): VisualMaterializationReadinessResult {
  const materialization = input.materialization;
  if (materialization === undefined) {
    return blocked([{ code: "missing-materialization", message: "No active visual materialization exists", recovery: "rematerialize-current-storyboard" }]);
  }

  const expectedRequirements = input.storyboard.requirements.map(({ sceneId, requirementId }) => ({ sceneId, requirementId }));
  const validation = validateVisualMaterialization(materialization, { expectedRequirements, previousValidVersion: materialization.version });
  const staleIssues: VisualMaterializationIssue[] = [];
  const blockingIssues: VisualMaterializationIssue[] = [];
  const warnings: VisualMaterializationIssue[] = [];

  compareStoryboardIdentity(materialization, input, staleIssues);
  if (!validation.valid) {
    for (const issue of validation.issues) {
      if (issue.code === "incomplete-scene-coverage" || issue.code === "unknown-requirement") staleIssues.push(issue);
      else blockingIssues.push(issue);
    }
  }
  if (materialization.version !== undefined && materialization.version.hash !== hashVisualMaterialization(materialization)) {
    blockingIssues.push({
      code: "materialization-hash-mismatch",
      field: "version.hash",
      expectedHash: materialization.version.hash,
      actualHash: hashVisualMaterialization(materialization),
      message: "Active visual materialization hash does not match its meaningful content",
      recovery: "rematerialize-current-storyboard"
    });
  }

  for (const entry of materialization.entries) {
    if (entry.status !== "fulfilled") {
      blockingIssues.push({
        code: entry.issue.code,
        message: entry.issue.message,
        recovery: entry.issue.recovery,
        sceneId: entry.sceneId,
        requirementId: entry.requirementId
      });
      continue;
    }
    if (entry.fulfillment.kind === "registered-asset") {
      validateRegisteredAsset(entry, entry.fulfillment, input, blockingIssues, warnings);
    } else {
      validateComposition(entry, entry.fulfillment, input, blockingIssues, warnings);
    }
  }

  if (staleIssues.length > 0) return { status: "stale", materialization, issues: deduplicateIssues(staleIssues), warnings: deduplicateIssues(warnings) };
  if (blockingIssues.length > 0) return blocked(deduplicateIssues(blockingIssues), deduplicateIssues(warnings), materialization.version);
  return { status: "ready", materialization, artifactRef: visualMaterializationActivePath, issues: [], warnings: deduplicateIssues(warnings) };
}

function compareStoryboardIdentity(
  materialization: VisualMaterializationFile,
  input: VisualMaterializationCurrentInputs,
  issues: VisualMaterializationIssue[]
): void {
  const stored = materialization.storyboard;
  const current = input.storyboard.identity;
  if (
    stored.artifactId !== current.artifactId ||
    stored.artifactVersion !== current.artifactVersion ||
    stored.artifactHash !== current.artifactHash
  ) {
    issues.push({ code: "stale-storyboard", message: "Materialization is bound to a different storyboard identity", recovery: "rematerialize-current-storyboard" });
  }
  if (stored.approvalId !== current.approvalId || stored.approvedAt !== current.approvedAt) {
    issues.push({ code: "stale-storyboard-approval", message: "Materialization is bound to a different storyboard approval", recovery: "refresh-storyboard-approval" });
  }
}

function validateRegisteredAsset(
  entry: VisualMaterializationEntry,
  fulfillment: RegisteredAssetFulfillment,
  input: VisualMaterializationCurrentInputs,
  issues: VisualMaterializationIssue[],
  warnings: VisualMaterializationIssue[]
): void {
  const context = { sceneId: entry.sceneId, requirementId: entry.requirementId, assetId: fulfillment.assetId } as const;
  const asset = input.registry.assets[fulfillment.assetId];
  if (asset === undefined) {
    issues.push({ code: "missing-asset", ...context, message: `Registered asset ${fulfillment.assetId} is missing`, recovery: "restore-registered-asset" });
    return;
  }
  if (!asset.intendedUsages.some((usage) => usage.sceneId === entry.sceneId && usage.requirementId === entry.requirementId)) {
    issues.push({ code: "asset-usage-mismatch", ...context, message: "Registered asset does not declare this scene requirement usage", recovery: "inspect-registered-asset" });
  }
  if (asset.contentHash !== fulfillment.contentHash) {
    issues.push({
      code: "asset-hash-mismatch",
      ...context,
      expectedHash: fulfillment.contentHash,
      actualHash: asset.contentHash,
      message: "Ledger and registry asset hashes differ",
      recovery: "inspect-registered-asset"
    });
  }
  validateAssetFile(asset, entry, fulfillment, input, issues);
  if (asset.rightsStatus !== "licensed" || asset.approvalStatus !== "approved" || asset.warnings.length > 0) {
    warnings.push({
      code: "rights-warning",
      ...context,
      message: rightsWarningMessage(asset)
    });
  }
}

function validateAssetFile(
  asset: AssetRecord,
  entry: VisualMaterializationEntry,
  fulfillment: RegisteredAssetFulfillment,
  input: VisualMaterializationCurrentInputs,
  issues: VisualMaterializationIssue[]
): void {
  const context = { sceneId: entry.sceneId, requirementId: entry.requirementId, assetId: fulfillment.assetId } as const;
  const file = input.assetFiles.find((candidate) => candidate.assetId === fulfillment.assetId);
  if (file === undefined || file.status !== "verified") {
    issues.push({ code: "missing-asset-file", ...context, message: file?.message ?? `Frozen file for ${fulfillment.assetId} is not verified`, recovery: "restore-registered-asset" });
    return;
  }
  if (file.contentHash !== fulfillment.contentHash || file.contentHash !== asset.contentHash) {
    issues.push({
      code: "asset-file-hash-mismatch",
      ...context,
      expectedHash: fulfillment.contentHash,
      actualHash: file.contentHash,
      message: "Current frozen file bytes differ from the ledger or registry identity",
      recovery: "inspect-registered-asset"
    });
  }
}

function validateComposition(
  entry: VisualMaterializationEntry,
  fulfillment: CompositionGeneratedFulfillment,
  input: VisualMaterializationCurrentInputs,
  issues: VisualMaterializationIssue[],
  warnings: VisualMaterializationIssue[]
): void {
  const requirement = input.storyboard.requirements.find(
    (candidate) => candidate.sceneId === entry.sceneId && candidate.requirementId === entry.requirementId
  );
  const actualHash = hashVisualCompositionDeclaration(fulfillment.declaration);
  if (actualHash !== fulfillment.declarationHash) {
    issues.push({
      code: "declaration-hash-mismatch",
      sceneId: entry.sceneId,
      requirementId: entry.requirementId,
      declarationId: fulfillment.declaration.declarationId,
      expectedHash: fulfillment.declarationHash,
      actualHash,
      message: "Composition declaration hash does not match its structured content",
      recovery: "correct-composition-declaration"
    });
  }
  if (requirement !== undefined && requirement.kind !== "typography-only" && requirement.kind !== "generated-graphic") {
    issues.push({
      code: "invalid-composition-declaration",
      sceneId: entry.sceneId,
      requirementId: entry.requirementId,
      declarationId: fulfillment.declaration.declarationId,
      message: `Requirement kind ${requirement.kind} cannot use composition-generated fulfillment`,
      recovery: "resolve-visual-requirement"
    });
  }
  if (entry.context !== undefined && entry.context.rightsWarningRefs.length > 0) {
    warnings.push({
      code: "rights-warning",
      sceneId: entry.sceneId,
      requirementId: entry.requirementId,
      declarationId: fulfillment.declaration.declarationId,
      message: `Composition review context requires operator attention (${entry.context.rightsWarningRefs.join(", ")}); no legal judgment is implied.`
    });
  }
}

function rightsWarningMessage(asset: AssetRecord): string {
  const details = asset.warnings.map((warning) => warning.message).join("; ");
  return details.length > 0
    ? details
    : `Asset ${asset.assetId} has rights status ${asset.rightsStatus} and approval status ${asset.approvalStatus}; no legal judgment is implied`;
}

function blocked(
  issues: readonly VisualMaterializationIssue[],
  warnings: readonly VisualMaterializationIssue[] = [],
  previousValidVersion?: VisualMaterializationFile["version"]
): VisualMaterializationReadinessResult {
  return { status: "blocked", issues, warnings, ...(previousValidVersion === undefined ? {} : { previousValidVersion }) };
}

function deduplicateIssues(issues: readonly VisualMaterializationIssue[]): VisualMaterializationIssue[] {
  const seen = new Set<string>();
  return issues.filter((issue) => {
    const key = JSON.stringify(issue);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
