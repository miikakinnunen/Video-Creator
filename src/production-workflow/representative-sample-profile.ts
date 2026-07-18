/**
 * Public contract for one pinned representative production proof.
 *
 * The validator is layout-free and side-effect-free: callers supply the
 * current immutable package and asset-registry evidence. Loading project
 * files, rendering, assessment, and baseline decisions belong to later
 * orchestration boundaries.
 */
import { validateAssetRegistry } from "../assets/asset-registry.js";
import type { AssetRegistry } from "../assets/index.js";
import type {
  RenderPackageManifest,
  RenderPackageQualityReviewDeclaration,
  RenderPackageUpstreamIdentities
} from "../render-package/index.js";
import { validateRenderPackageManifest } from "../render-package/render-package-manifest.js";

/** Stable schema identifier for persisted representative sample profiles. */
export const representativeSampleProfileSchemaId = "representative-sample-profile.v1" as const;

/** Stable project identity used by the pinned representative production proof. */
export const representativeSampleProjectId = "8e3a31e8-3a7d-4ffc-b736-84b1e51b2957" as const;

/** Visual roles that every v1 representative production proof must cover. */
export const representativeSampleSceneRoles = [
  "kinetic-typography",
  "generated-diagram-or-timeline",
  "approved-frozen-media"
] as const;

export type RepresentativeSampleSceneRole = (typeof representativeSampleSceneRoles)[number];

/** One exact sample scene and its deterministic review point. */
export interface RepresentativeSampleScene {
  readonly sceneId: string;
  readonly visualRequirementId: string;
  readonly role: RepresentativeSampleSceneRole;
  readonly startMs: number;
  readonly endMs: number;
  readonly reviewTimestampMs: number;
  readonly frozenAssetIds: readonly string[];
}

/** Frozen identity and attribution expected from the current package/registry. */
export interface RepresentativeSampleFrozenAsset {
  readonly assetId: string;
  readonly contentHash: string;
  readonly attributionId: string;
}

/** Versioned project-local definition of the representative sample. */
export interface RepresentativeSampleProfile {
  readonly schemaId: typeof representativeSampleProfileSchemaId;
  readonly schemaVersion: 1;
  readonly profileId: string;
  readonly projectId: string;
  readonly title: string;
  readonly durationMs: number;
  readonly expectedUpstream: RenderPackageUpstreamIdentities;
  readonly scenes: readonly RepresentativeSampleScene[];
  readonly frozenAssets: readonly RepresentativeSampleFrozenAsset[];
}

export const representativeSampleIssueCodes = [
  "sample-profile-invalid",
  "sample-package-invalid",
  "sample-asset-registry-invalid",
  "sample-project-drift",
  "sample-duration-out-of-range",
  "sample-scene-role-missing",
  "sample-scene-contract-drift",
  "sample-input-drift",
  "sample-frozen-asset-missing",
  "sample-frozen-asset-drift",
  "sample-frozen-asset-unapproved",
  "sample-attribution-missing"
] as const;

export type RepresentativeSampleIssueCode = (typeof representativeSampleIssueCodes)[number];

export interface RepresentativeSampleIssue {
  readonly code: RepresentativeSampleIssueCode;
  readonly message: string;
  readonly recovery: "regenerate-sample-package" | "restore-sample-input" | "review-sample-asset";
  readonly field?: string;
  readonly sceneId?: string;
  readonly assetId?: string;
}

export type RepresentativeSampleInputValidationResult =
  | {
      readonly status: "ready";
      readonly profile: RepresentativeSampleProfile;
      readonly package: RenderPackageManifest;
      readonly assetRegistry: AssetRegistry;
    }
  | { readonly status: "blocked"; readonly issues: readonly RepresentativeSampleIssue[] };

/** Validates a pinned sample against current immutable package and asset evidence. */
export function validateRepresentativeSampleInputs(input: {
  readonly profile: unknown;
  readonly manifest: unknown;
  readonly assetRegistry: unknown;
}): RepresentativeSampleInputValidationResult {
  const profileResult = validateProfile(input.profile);
  if (!profileResult.valid) return blocked(profileResult.issues);

  const packageResult = validateRenderPackageManifest(input.manifest);
  if (!packageResult.valid) {
    return blocked([issue(
      "sample-package-invalid",
      "The representative sample package is not a valid video-render-package.v1 manifest.",
      "regenerate-sample-package",
      "manifest"
    )]);
  }

  const registryResult = validateAssetRegistry(input.assetRegistry);
  if (!registryResult.valid) {
    return blocked([issue(
      "sample-asset-registry-invalid",
      "The representative sample asset registry is invalid.",
      "restore-sample-input",
      "assetRegistry"
    )]);
  }

  const profile = profileResult.profile;
  const manifest = packageResult.manifest;
  const assetRegistry = registryResult.registry;
  const issues: RepresentativeSampleIssue[] = [];

  if (manifest.projectId !== profile.projectId || assetRegistry.projectId !== profile.projectId) {
    issues.push(issue(
      "sample-project-drift",
      "The package, asset registry, and representative profile must identify the same project.",
      "restore-sample-input",
      "projectId"
    ));
  }

  if (
    profile.durationMs < 20_000 ||
    profile.durationMs > 30_000 ||
    manifest.renderSettings.durationMs !== profile.durationMs ||
    manifest.upstream.productionTimeline.durationMs !== profile.durationMs
  ) {
    issues.push(issue(
      "sample-duration-out-of-range",
      "The representative sample and package clock must agree on a duration from 20 to 30 seconds.",
      "regenerate-sample-package",
      "durationMs"
    ));
  }

  for (const role of representativeSampleSceneRoles) {
    if (!profile.scenes.some((scene) => scene.role === role)) {
      issues.push(issue(
        "sample-scene-role-missing",
        `The representative sample must include the ${role} scene role.`,
        "regenerate-sample-package",
        "scenes"
      ));
    }
  }

  if (!sameJson(profile.expectedUpstream, manifest.upstream)) {
    issues.push(issue(
      "sample-input-drift",
      "The package upstream identities differ from the pinned representative sample inputs.",
      "restore-sample-input",
      "expectedUpstream"
    ));
  }

  verifySceneContracts(profile, manifest.qualityReview, issues);
  verifyFrozenAssets(profile, manifest, assetRegistry, issues);

  return issues.length > 0
    ? blocked(issues)
    : { status: "ready", profile, package: manifest, assetRegistry };
}

type ProfileValidationResult =
  | { readonly valid: true; readonly profile: RepresentativeSampleProfile }
  | { readonly valid: false; readonly issues: readonly RepresentativeSampleIssue[] };

function validateProfile(value: unknown): ProfileValidationResult {
  if (!isRecord(value)) return invalidProfile("profile must be an object", "profile");
  if (value.schemaId !== representativeSampleProfileSchemaId || value.schemaVersion !== 1) {
    return invalidProfile(`profile must use ${representativeSampleProfileSchemaId}`, "schemaId");
  }

  for (const field of ["profileId", "projectId", "title"] as const) {
    if (!isNonEmptyString(value[field])) return invalidProfile(`${field} must be a non-empty string`, field);
  }
  if (!isInteger(value.durationMs)) return invalidProfile("durationMs must be an integer", "durationMs");
  if (!isRecord(value.expectedUpstream)) return invalidProfile("expectedUpstream must be an object", "expectedUpstream");
  if (!Array.isArray(value.scenes) || value.scenes.length < 2 || value.scenes.length > 3) {
    return invalidProfile("scenes must contain two or three entries", "scenes");
  }
  if (!Array.isArray(value.frozenAssets) || value.frozenAssets.length === 0) {
    return invalidProfile("frozenAssets must contain at least one identity", "frozenAssets");
  }

  const sceneIds = new Set<string>();
  for (const [index, scene] of value.scenes.entries()) {
    const field = `scenes.${index}`;
    if (!isRecord(scene)) return invalidProfile(`${field} must be an object`, field);
    if (!isNonEmptyString(scene.sceneId) || !isNonEmptyString(scene.visualRequirementId)) {
      return invalidProfile(`${field} must identify a scene and visual requirement`, field);
    }
    if (sceneIds.has(scene.sceneId)) return invalidProfile(`${field}.sceneId must be unique`, `${field}.sceneId`);
    sceneIds.add(scene.sceneId);
    if (!representativeSampleSceneRoles.includes(scene.role as RepresentativeSampleSceneRole)) {
      return invalidProfile(`${field}.role is unsupported`, `${field}.role`);
    }
    if (![scene.startMs, scene.endMs, scene.reviewTimestampMs].every(isInteger)) {
      return invalidProfile(`${field} timing fields must be integers`, field);
    }
    if (
      (scene.startMs as number) < 0 ||
      (scene.endMs as number) <= (scene.startMs as number) ||
      (scene.reviewTimestampMs as number) < (scene.startMs as number) ||
      (scene.reviewTimestampMs as number) >= (scene.endMs as number)
    ) {
      return invalidProfile(`${field} timing must be ordered and contain its review point`, field);
    }
    if (!Array.isArray(scene.frozenAssetIds) || scene.frozenAssetIds.some((assetId) => !isNonEmptyString(assetId))) {
      return invalidProfile(`${field}.frozenAssetIds must be a string array`, `${field}.frozenAssetIds`);
    }
  }

  for (const [index, asset] of value.frozenAssets.entries()) {
    const field = `frozenAssets.${index}`;
    if (!isRecord(asset)) return invalidProfile(`${field} must be an object`, field);
    if (!isNonEmptyString(asset.assetId) || !isHash(asset.contentHash) || !isNonEmptyString(asset.attributionId)) {
      return invalidProfile(`${field} must contain assetId, SHA-256 contentHash, and attributionId`, field);
    }
  }

  return { valid: true, profile: value as unknown as RepresentativeSampleProfile };
}

function verifySceneContracts(
  profile: RepresentativeSampleProfile,
  review: RenderPackageQualityReviewDeclaration | undefined,
  issues: RepresentativeSampleIssue[]
): void {
  if (review === undefined) {
    issues.push(issue(
      "sample-scene-contract-drift",
      "The representative sample package must declare structured quality-review scenes.",
      "regenerate-sample-package",
      "manifest.qualityReview"
    ));
    return;
  }

  for (const scene of profile.scenes) {
    const sceneRole = review.sceneRoles.find((candidate) => candidate.sceneId === scene.sceneId);
    const visualRole = review.visualRequirementRoles.find((candidate) =>
      candidate.sceneId === scene.sceneId && candidate.visualRequirementId === scene.visualRequirementId
    );
    const reviewPoint = review.reviewPoints.find((candidate) =>
      candidate.sceneId === scene.sceneId &&
      candidate.visualRequirementId === scene.visualRequirementId &&
      candidate.timestampMs === scene.reviewTimestampMs
    );
    if (sceneRole?.role !== scene.role || visualRole?.role !== scene.role || reviewPoint === undefined) {
      issues.push({
        ...issue(
          "sample-scene-contract-drift",
          `Package quality-review evidence does not match pinned scene ${scene.sceneId}.`,
          "regenerate-sample-package",
          "manifest.qualityReview"
        ),
        sceneId: scene.sceneId
      });
    }
  }
}

function verifyFrozenAssets(
  profile: RepresentativeSampleProfile,
  manifest: RenderPackageManifest,
  registry: AssetRegistry,
  issues: RepresentativeSampleIssue[]
): void {
  for (const pinned of profile.frozenAssets) {
    const media = manifest.frozenMedia.find((candidate) => candidate.assetId === pinned.assetId);
    const member = media === undefined ? undefined : manifest.members.find((candidate) => candidate.path === media.path);
    const asset = registry.assets[pinned.assetId];
    if (media === undefined || member === undefined || asset === undefined) {
      issues.push(assetIssue(
        "sample-frozen-asset-missing",
        "The pinned frozen sample asset is missing from the package, member inventory, or asset registry.",
        "restore-sample-input",
        pinned.assetId
      ));
      continue;
    }
    if (pinned.contentHash !== member.contentHash || pinned.contentHash !== asset.contentHash) {
      issues.push(assetIssue(
        "sample-frozen-asset-drift",
        "Frozen sample asset bytes differ from the pinned package and registry identity.",
        "restore-sample-input",
        pinned.assetId
      ));
    }
    if (asset.approvalStatus !== "approved") {
      issues.push(assetIssue(
        "sample-frozen-asset-unapproved",
        "The frozen sample asset requires explicit approval before production proof.",
        "review-sample-asset",
        pinned.assetId
      ));
    }
    const attribution = manifest.qualityReview?.attributions.find((candidate) =>
      candidate.attributionId === pinned.attributionId && candidate.assetIds.includes(pinned.assetId)
    );
    if (asset.attribution === undefined || attribution === undefined) {
      issues.push(assetIssue(
        "sample-attribution-missing",
        "The frozen sample asset requires registry and package attribution evidence.",
        "review-sample-asset",
        pinned.assetId
      ));
    }
  }
}

function invalidProfile(message: string, field: string): ProfileValidationResult {
  return { valid: false, issues: [issue("sample-profile-invalid", message, "regenerate-sample-package", field)] };
}

function issue(
  code: RepresentativeSampleIssueCode,
  message: string,
  recovery: RepresentativeSampleIssue["recovery"],
  field?: string
): RepresentativeSampleIssue {
  return { code, message, recovery, ...(field === undefined ? {} : { field }) };
}

function assetIssue(
  code: RepresentativeSampleIssueCode,
  message: string,
  recovery: RepresentativeSampleIssue["recovery"],
  assetId: string
): RepresentativeSampleIssue {
  return { code, message, recovery, assetId };
}

function blocked(issues: readonly RepresentativeSampleIssue[]): RepresentativeSampleInputValidationResult {
  return { status: "blocked", issues };
}

function sameJson(left: unknown, right: unknown): boolean {
  return JSON.stringify(sortJson(left)) === JSON.stringify(sortJson(right));
}

function sortJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortJson);
  if (!isRecord(value)) return value;
  return Object.fromEntries(Object.entries(value).sort(([left], [right]) => left.localeCompare(right)).map(
    ([key, child]) => [key, sortJson(child)]
  ));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value);
}

function isHash(value: unknown): value is string {
  return typeof value === "string" && /^sha256:[a-f0-9]{64}$/u.test(value);
}
