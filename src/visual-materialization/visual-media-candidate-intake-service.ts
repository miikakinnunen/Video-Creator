/**
 * Owns safe candidate orchestration across staged media, registry identity,
 * intended usage, and visual-materialization state. Storage activation is an
 * injected transaction boundary and caller results never expose local paths.
 */
import type {
  ApprovalStatus,
  AssetAttribution,
  AssetRecord,
  AssetRegistry,
  AssetSourceReference,
  AssetType,
  AssetWarning,
  RightsStatus
} from "../assets/index.js";
import { validateAssetRegistry } from "../assets/asset-registry.js";
import type { VisualMaterializationAssetFileInput, VisualMaterializationStoryboardInput } from "./materialization-input-reader.js";
import type {
  LocalVisualMediaCandidate,
  PreparedVisualMedia,
  VisualMediaCandidateIssue,
  VisualMediaCandidateStore
} from "./media-candidate-store.js";
import {
  visualMaterializationServiceName,
  visualMaterializationServiceVersion,
  type ImagePresentation,
  type VisualMaterializationEntry,
  type VisualMaterializationFile,
  type VisualMaterializationIssue
} from "./index.js";
import { imageRequirementIssue, isImagePresentation } from "./image-fulfillment-policy.js";
import { validateVisualMaterialization } from "./visual-materialization.js";
import { canonicalIdentity, createSceneImageExpectedIdentity, sceneImageConflict, type SceneImageExpected } from "./scene-image-authority.js";

export type VisualMediaCandidate = LocalVisualMediaCandidate | { readonly kind: "remote-url"; readonly url: string };

export interface ResolveVisualMediaAssetMetadata {
  readonly type: AssetType;
  readonly sourceReference?: AssetSourceReference;
  readonly attribution?: AssetAttribution;
  readonly rightsStatus?: RightsStatus;
  readonly rightsNotes?: string;
  readonly approvalStatus?: ApprovalStatus;
  readonly clipLengthSeconds?: number;
}

export interface ResolveVisualMediaCandidateInput {
  readonly projectId: string;
  readonly sceneId: string;
  readonly requirementId: string;
  readonly candidate: VisualMediaCandidate;
  readonly asset: ResolveVisualMediaAssetMetadata;
  readonly replaceAssetId?: string;
}

/** Operator image path; generic media intake retains its existing behavior. */
export interface ResolveSceneImageCandidateInput extends ResolveVisualMediaCandidateInput {
  readonly presentation: ImagePresentation;
  readonly expected: SceneImageExpected;
}

export interface MaterializedVisualAssetIdentity {
  readonly assetId: string;
  readonly contentHash: string;
  readonly byteSize: number;
  readonly mediaType: string;
}

export type ResolveVisualMediaCandidateResult =
  | { readonly status: "materialized" | "unchanged"; readonly asset: MaterializedVisualAssetIdentity; readonly materialization: VisualMaterializationFile }
  | { readonly status: "rejected"; readonly issue: VisualMediaCandidateIssue }
  | { readonly status: "blocked" | "invalid"; readonly issues: readonly VisualMaterializationIssue[] }
  | { readonly status: "failed"; readonly issue: VisualMediaCandidateIssue };

export type ReadVisualMaterializationIntakeResult =
  | {
      readonly status: "ready";
      readonly projectPath: string;
      readonly storyboard: VisualMaterializationStoryboardInput;
      readonly registry: AssetRegistry;
      readonly materialization?: VisualMaterializationFile;
      /** Explicit absence for first-image state; no read-time initialization. */
      readonly registryHash?: string | "absent";
      readonly activationIdentity?: VisualIntakeActivationIdentity;
      readonly assetFiles?: readonly VisualMaterializationAssetFileInput[];
    }
  | { readonly status: "blocked"; readonly issues: readonly VisualMaterializationIssue[] };

export type ActivateVisualMaterializationIntakeResult =
  | { readonly status: "activated"; readonly materialization?: VisualMaterializationFile }
  | { readonly status: "blocked"; readonly issues: readonly VisualMaterializationIssue[]; readonly preservePreparedMedia?: boolean }
  | { readonly status: "failed"; readonly issue: VisualMediaCandidateIssue };

/** Internal snapshot, never a client-asserted file identity. The commit adapter
 * must validate this again under the shared lease before promotion/writes. */
export interface VisualIntakeActivationIdentity {
  readonly storyboard: VisualMaterializationStoryboardInput["identity"];
  readonly documents: Readonly<Record<string, string | "absent">>;
}

export interface VisualMaterializationIntakeRepository {
  read(input: { readonly projectId: string }): Promise<ReadVisualMaterializationIntakeResult>;
  activate(input: {
    readonly projectId: string;
    readonly registry: AssetRegistry;
    readonly materialization: VisualMaterializationFile;
    readonly media: PreparedVisualMedia;
    readonly expected?: VisualIntakeActivationIdentity;
  }): Promise<ActivateVisualMaterializationIntakeResult>;
}

export interface VisualMaterializationCandidateIntakeDependencies {
  readonly now: () => string;
  readonly createAssetId: () => string;
  readonly mediaStore: VisualMediaCandidateStore;
  readonly repository: VisualMaterializationIntakeRepository;
}

export interface VisualMaterializationCandidateIntakeService {
  resolveCandidate(input: ResolveVisualMediaCandidateInput): Promise<ResolveVisualMediaCandidateResult>;
}

export interface SceneImageCandidateIntakeService extends VisualMaterializationCandidateIntakeService {
  resolveImageCandidate(input: ResolveSceneImageCandidateInput): Promise<ResolveVisualMediaCandidateResult>;
}

export function createVisualMaterializationCandidateIntakeService(
  dependencies: VisualMaterializationCandidateIntakeDependencies
): SceneImageCandidateIntakeService {
  return {
    resolveCandidate: input => resolveCandidate(input),
    resolveImageCandidate: async input => {
      if (!isImagePresentation(input.presentation)) return { status: "invalid", issues: [{ code: "malformed-field", field: "presentation", message: "Choose contain (Fit) or cover (Fill)." }] };
      return resolveCandidate(input, input.presentation, input.expected);
    }
  };

  async function resolveCandidate(input: ResolveVisualMediaCandidateInput, presentation?: ImagePresentation, expected?: SceneImageExpected): Promise<ResolveVisualMediaCandidateResult> {

    const current = await dependencies.repository.read({ projectId: input.projectId });
    if (current.status === "blocked") return current;
    if (presentation !== undefined && (expected === undefined || canonicalIdentity(expected) !== canonicalIdentity(createSceneImageExpectedIdentity(current, input)))) return sceneImageConflict();
    if (current.materialization !== undefined &&
        (current.materialization.projectId !== input.projectId || Object.entries(current.materialization.storyboard).some(([key, value]) => current.storyboard.identity[key as keyof typeof current.storyboard.identity] !== value))) {
      return { status: "blocked", issues: [{ code: "stale-storyboard", message: "Review visual assignments after storyboard reapproval before attaching media. Existing assignments were preserved.", recovery: "rematerialize-current-storyboard" }] };
    }
    const requirement = current.storyboard.requirements.find(
      (candidate) => candidate.sceneId === input.sceneId && candidate.requirementId === input.requirementId
    );
    if (requirement === undefined) {
      return {
        status: "invalid",
        issues: [{ code: "unknown-requirement", sceneId: input.sceneId, requirementId: input.requirementId, message: "Scene requirement is not current" }]
      };
    }
    if (presentation !== undefined && requirement.kind !== "supplied-image" && requirement.kind !== "source-capture" && requirement.kind !== "approved-asset") {
      return { status: "invalid", issues: [{ code: "image-requirement-mismatch", sceneId: input.sceneId, requirementId: input.requirementId, message: "Change visual to image and reapprove the storyboard before attachment.", recovery: "resolve-visual-requirement" }] };
    }
    if (input.candidate.kind === "remote-url") {
      return {
        status: "rejected",
        issue: {
          code: "candidate-inspection-failed",
          reason: "remote-only",
          message: "A remote URL may be retained as metadata but cannot satisfy visual readiness without frozen local bytes.",
          recovery: "supply-readable-media"
        }
      };
    }

    const prepared = await dependencies.mediaStore.prepare({ projectPath: current.projectPath, candidate: input.candidate });
    if (prepared.status === "rejected") return prepared;
    let observedFiles = current.assetFiles;
    if (presentation !== undefined) {
      const latest = await dependencies.repository.read({ projectId: input.projectId });
      if (latest.status !== "ready" || canonicalIdentity(expected) !== canonicalIdentity(createSceneImageExpectedIdentity(latest, input)) ||
          canonicalIdentity(current.activationIdentity) !== canonicalIdentity(latest.activationIdentity)) {
        await prepared.media.discard();
        return sceneImageConflict();
      }
      observedFiles = latest.assetFiles;
    }
    const usage = { sceneId: input.sceneId, requirementId: input.requirementId };
    const approvedAssetId = presentation !== undefined && requirement.definition?.kind === "approved-asset" ? requirement.definition.assetId : undefined;
    const existing = approvedAssetId === undefined ? findReusableAsset(current.registry, prepared.media, input) : current.registry.assets[approvedAssetId];
    if (presentation !== undefined && requirement.kind === "approved-asset" &&
        (existing === undefined || existing.contentHash !== prepared.media.contentHash || !sameMetadata(existing, input.asset))) {
      await prepared.media.discard();
      return { status: "invalid", issues: [{ code: "image-requirement-mismatch", sceneId: input.sceneId, requirementId: input.requirementId, message: "Approved asset bytes and metadata must match the exact approved identity.", recovery: "inspect-registered-asset" }] };
    }
    const asset = existing ?? createAsset(dependencies, prepared.media, input);
    if (presentation !== undefined) {
      const issue = imageRequirementIssue(requirement, asset);
      if (issue !== undefined) {
        await prepared.media.discard();
        return { status: "invalid", issues: [issue] };
      }
    }
    const intendedUsages = hasUsage(asset, usage) ? asset.intendedUsages : [...asset.intendedUsages, usage];
    const updatedAsset: AssetRecord = presentation !== undefined && hasUsage(asset, usage) ? asset : { ...asset, intendedUsages, updatedAt: dependencies.now() };
    const existingEntry = current.materialization?.entries.find(
      (entry) => entry.sceneId === input.sceneId && entry.requirementId === input.requirementId
    );
    if (
      existing !== undefined &&
      existingEntry?.status === "fulfilled" &&
      existingEntry.fulfillment.kind === "registered-asset" &&
      existingEntry.fulfillment.assetId === existing.assetId &&
      existingEntry.fulfillment.contentHash === existing.contentHash &&
      hasUsage(existing, usage) &&
      (presentation === undefined || (existingEntry.fulfillment.presentation?.fit ?? "contain") === presentation.fit)
    ) {
      await prepared.media.discard();
      if (presentation !== undefined && observedFiles !== undefined) {
        const file = observedFiles.find(item => item.assetId === existing.assetId);
        if (file?.status !== "verified" || file.contentHash !== existing.contentHash || file.byteSize !== existing.byteSize) return { status: "blocked", issues: [{ code: "asset-file-hash-mismatch", assetId: existing.assetId, sceneId: input.sceneId, requirementId: input.requirementId, message: "Registered image bytes are missing, unsafe or changed. Restore the exact registered image, then refresh and retry; unchanged assignment could not be verified.", recovery: "restore-registered-asset" }] };
      }
      return { status: "unchanged", asset: publicIdentity(existing, prepared.media.mediaType), materialization: current.materialization! };
    }

    const registry: AssetRegistry = presentation !== undefined && updatedAsset === existing ? current.registry : {
      ...current.registry,
      assets: { ...current.registry.assets, [updatedAsset.assetId]: updatedAsset },
      updatedAt: dependencies.now()
    };
    const registryValidation = validateAssetRegistry(registry);
    if (!registryValidation.valid) {
      await prepared.media.discard();
      return { status: "invalid", issues: registryValidation.issues.map((message) => ({ code: "malformed-field", message })) };
    }

    const entry: VisualMaterializationEntry = {
      sceneId: input.sceneId,
      requirementId: input.requirementId,
      status: "fulfilled",
      fulfillment: { kind: "registered-asset", assetId: updatedAsset.assetId, contentHash: updatedAsset.contentHash, ...(presentation === undefined ? {} : { presentation }) },
      context: {
        attributionRefs: attributionReferences(updatedAsset),
        rightsWarningRefs: updatedAsset.warnings.map((warning) => `${warning.code}:${warning.assetId}`),
        assumptions: []
      }
    };
    const materialization = createMaterialization(current.storyboard, current.materialization, input.projectId, entry, dependencies.now());
    const materializationValidation = validateVisualMaterialization(materialization, {
      expectedRequirements: current.storyboard.requirements.map(({ sceneId, requirementId }) => ({ sceneId, requirementId })),
      ...(current.materialization?.version === undefined ? {} : { previousValidVersion: current.materialization.version })
    });
    if (!materializationValidation.valid) {
      await prepared.media.discard();
      return { status: "invalid", issues: materializationValidation.issues };
    }

    const activated = await dependencies.repository.activate({
      projectId: input.projectId,
      registry: registryValidation.registry,
      materialization: materializationValidation.materialization,
      media: prepared.media,
      ...(current.activationIdentity === undefined ? {} : { expected: current.activationIdentity })
    });
    if (activated.status !== "activated") {
      if (activated.status === "blocked" && activated.preservePreparedMedia) await prepared.media.discard();
      else await prepared.media.rollback();
      return activated;
    }
    return {
      status: "materialized",
      asset: publicIdentity(updatedAsset, prepared.media.mediaType),
      materialization: activated.materialization ?? materializationValidation.materialization
    };
  }
}

function findReusableAsset(
  registry: AssetRegistry,
  media: PreparedVisualMedia,
  input: ResolveVisualMediaCandidateInput
): AssetRecord | undefined {
  if (input.replaceAssetId !== undefined) {
    const replaced = registry.assets[input.replaceAssetId];
    if (replaced !== undefined && replaced.contentHash === media.contentHash && sameMetadata(replaced, input.asset)) return replaced;
    return undefined;
  }
  return Object.values(registry.assets).find(
    (asset) => asset.contentHash === media.contentHash && sameMetadata(asset, input.asset)
  );
}

function createAsset(
  dependencies: VisualMaterializationCandidateIntakeDependencies,
  media: PreparedVisualMedia,
  input: ResolveVisualMediaCandidateInput
): AssetRecord {
  const assetId = dependencies.createAssetId();
  const timestamp = dependencies.now();
  const rightsStatus = input.asset.rightsStatus ?? "unknown";
  const approvalStatus = input.asset.approvalStatus ?? "needs-review";
  const warnings = assetWarnings(assetId, rightsStatus, approvalStatus, input.asset.rightsNotes);
  return {
    assetId,
    type: input.asset.type,
    reference: media.reference,
    contentHash: media.contentHash,
    byteSize: media.byteSize,
    mediaType: media.mediaType,
    intendedUsages: [{ sceneId: input.sceneId, requirementId: input.requirementId }],
    ...(input.asset.sourceReference === undefined ? {} : { sourceReference: input.asset.sourceReference }),
    ...(input.asset.attribution === undefined ? {} : { attribution: input.asset.attribution }),
    rightsStatus,
    ...(input.asset.rightsNotes === undefined ? {} : { rightsNotes: input.asset.rightsNotes }),
    approvalStatus,
    ...(input.asset.clipLengthSeconds === undefined ? {} : { clipLengthSeconds: input.asset.clipLengthSeconds }),
    warnings,
    createdAt: timestamp,
    updatedAt: timestamp
  };
}

function createMaterialization(
  storyboard: VisualMaterializationStoryboardInput,
  existing: VisualMaterializationFile | undefined,
  projectId: string,
  changed: VisualMaterializationEntry,
  timestamp: string
): VisualMaterializationFile {
  const entries = storyboard.requirements.map(({ sceneId, requirementId }) => {
    if (sceneId === changed.sceneId && requirementId === changed.requirementId) return changed;
    return existing?.entries.find((entry) => entry.sceneId === sceneId && entry.requirementId === requirementId) ?? {
      sceneId,
      requirementId,
      status: "unresolved" as const,
      issue: { code: "fulfillment-required" as const, message: "A frozen asset or composition declaration is required", recovery: "resolve-visual-requirement" as const }
    };
  });
  return {
    schemaVersion: 1,
    projectId,
    generator: { service: visualMaterializationServiceName, version: visualMaterializationServiceVersion },
    storyboard: storyboard.identity,
    entries,
    versionHistory: existing?.versionHistory ?? [],
    createdAt: existing?.createdAt ?? timestamp,
    updatedAt: timestamp
  };
}

function sameMetadata(asset: AssetRecord, metadata: ResolveVisualMediaAssetMetadata): boolean {
  return asset.type === metadata.type &&
    JSON.stringify(asset.sourceReference) === JSON.stringify(metadata.sourceReference) &&
    JSON.stringify(asset.attribution) === JSON.stringify(metadata.attribution) &&
    asset.rightsStatus === (metadata.rightsStatus ?? "unknown") &&
    asset.rightsNotes === metadata.rightsNotes &&
    asset.approvalStatus === (metadata.approvalStatus ?? "needs-review") &&
    asset.clipLengthSeconds === metadata.clipLengthSeconds;
}

function hasUsage(asset: AssetRecord, usage: { readonly sceneId: string; readonly requirementId: string }): boolean {
  return asset.intendedUsages.some(
    (candidate) => candidate.sceneId === usage.sceneId && candidate.requirementId === usage.requirementId
  );
}

function publicIdentity(asset: AssetRecord, mediaType: string): MaterializedVisualAssetIdentity {
  return { assetId: asset.assetId, contentHash: asset.contentHash, byteSize: asset.byteSize, mediaType };
}

function attributionReferences(asset: AssetRecord): string[] {
  return [asset.attribution?.url, asset.sourceReference?.url, asset.sourceReference?.sourceId].filter(
    (value): value is string => value !== undefined
  );
}

function assetWarnings(assetId: string, rightsStatus: RightsStatus, approvalStatus: ApprovalStatus, notes?: string): AssetWarning[] {
  const warnings: AssetWarning[] = [];
  if (rightsStatus === "unknown" || rightsStatus === "unclear") {
    warnings.push({ code: "rights-unclear", assetId, message: notes === undefined ? "Asset rights require review." : `Asset rights require review: ${notes}`, severity: "warning" });
  }
  if (rightsStatus === "rights-sensitive" && approvalStatus !== "manual-fair-use-candidate") {
    warnings.push({ code: "rights-sensitive", assetId, message: notes === undefined ? "Asset is rights-sensitive." : `Asset is rights-sensitive: ${notes}`, severity: "warning" });
  }
  if (approvalStatus === "needs-review") {
    warnings.push({ code: "unapproved", assetId, message: "Asset requires operator review.", severity: "warning" });
  }
  return warnings;
}
