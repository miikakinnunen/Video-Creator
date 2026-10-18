/**
 * Validates the self-contained manifest contract. It does not trust producer
 * validation, inspect files, compare current upstream state, or persist data.
 */
import {
  renderPackageMemberRoles,
  renderPackageSchemaId,
  renderPackageSchemaVersion,
  type RenderPackageIssue,
  type RenderPackageManifest,
  type RenderPackageValidationResult
} from "./index.js";

import { canonicalPackageInputPath } from "../production-workflow/render-package-visual-authorization.js";

const hashPattern = /^sha256:[a-f0-9]{64}$/u;

/** Validates structural shape and cross-field invariants for schema v1. */
export function validateRenderPackageManifest(value: unknown): RenderPackageValidationResult {
  if (!isRecord(value)) {
    return invalid([issue("malformed-field", "manifest", "Render-package manifest must be an object")]);
  }
  if (value.schemaId !== renderPackageSchemaId || value.schemaVersion !== renderPackageSchemaVersion) {
    return invalid([
      issue(
        "unsupported-schema",
        "schemaId",
        `Render-package schema must be ${renderPackageSchemaId} with version ${renderPackageSchemaVersion}`,
        "regenerate-render-package"
      )
    ]);
  }

  const issues: RenderPackageIssue[] = [];
  requireString(value, "projectId", issues);
  requireString(value, "packageId", issues);
  requirePositiveInteger(value, "packageVersion", issues);
  requireHash(value, "packageHash", issues);
  requireString(value, "packageRoot", issues);
  requireTimestamp(value, "createdAt", issues);
  requireTimestamp(value, "updatedAt", issues);
  validateGenerator(value.generator, issues);
  validateUpstream(value.upstream, issues);
  validateRenderSettings(value.renderSettings, issues);
  validateMembers(value.members, issues);
  validateOrderedTracks(value.audioTracks, "audioTracks", "trackId", issues);
  validateOrderedTracks(value.captions, "captions", "captionId", issues);
  validateCompositionFiles(value.compositionFiles, issues);
  validateGeneratedVisuals(value.generatedVisuals, issues);
  validateFrozenMedia(value.frozenMedia, issues);
  validateSceneImageUses(value, issues);
  validatePreviews(value.previews, issues);
  validateQualityReview(value, issues);
  validateStringArray(value.attributionRefs, "attributionRefs", issues);
  validateWarnings(value.warnings, issues);
  validateProducerValidation(value.validation, issues);

  if (isRecord(value.renderSettings) && isRecord(value.upstream) && isRecord(value.upstream.productionTimeline)) {
    const renderDuration = value.renderSettings.durationMs;
    const timelineDuration = value.upstream.productionTimeline.durationMs;
    if (typeof renderDuration === "number" && typeof timelineDuration === "number" && renderDuration !== timelineDuration) {
      issues.push(
        issue(
          "inconsistent-render-contract",
          "renderSettings.durationMs",
          "Render duration must equal the bound production timeline duration"
        )
      );
    }
  }

  validateReferenceClosure(value, issues);
  return issues.length === 0
    ? { valid: true, manifest: value as unknown as RenderPackageManifest, issues: [] }
    : invalid(issues);
}

function validateGenerator(value: unknown, issues: RenderPackageIssue[]): void {
  if (!isRecord(value)) {
    issues.push(issue("malformed-field", "generator", "generator must be an object"));
    return;
  }
  requireString(value, "skillId", issues, "generator.");
  requireString(value, "skillVersion", issues, "generator.");
}

function validateUpstream(value: unknown, issues: RenderPackageIssue[]): void {
  if (!isRecord(value)) {
    issues.push(issue("malformed-field", "upstream", "upstream must be an object"));
    return;
  }
  for (const field of ["storyboardApproval", "productionTimeline", "narration", "captions", "visualMaterialization", "assetRegistry"] as const) {
    const identity = value[field];
    if (!isRecord(identity)) {
      issues.push(issue("malformed-field", `upstream.${field}`, `${field} identity must be an object`));
      continue;
    }
    requireString(identity, "artifactId", issues, `upstream.${field}.`);
    requirePositiveInteger(identity, "artifactVersion", issues, `upstream.${field}.`);
    requireHash(identity, "artifactHash", issues, `upstream.${field}.`);
    if (field === "storyboardApproval") {
      requireString(identity, "approvalId", issues, `upstream.${field}.`);
      requireTimestamp(identity, "approvedAt", issues, `upstream.${field}.`);
    }
    if (field === "productionTimeline") {
      requirePositiveNumber(identity, "durationMs", issues, `upstream.${field}.`);
    }
  }
}

function validateRenderSettings(value: unknown, issues: RenderPackageIssue[]): void {
  if (!isRecord(value)) {
    issues.push(issue("malformed-field", "renderSettings", "renderSettings must be an object"));
    return;
  }
  requireString(value, "entrypoint", issues, "renderSettings.");
  requirePositiveInteger(value, "width", issues, "renderSettings.");
  requirePositiveInteger(value, "height", issues, "renderSettings.");
  requirePositiveNumber(value, "fps", issues, "renderSettings.");
  requirePositiveNumber(value, "durationMs", issues, "renderSettings.");
  requireString(value, "background", issues, "renderSettings.");
  if (!(["replace", "mix", "mute"] as const).includes(value.audioMixPolicy as never)) {
    issues.push(issue("malformed-field", "renderSettings.audioMixPolicy", "audioMixPolicy must be replace, mix, or mute"));
  }
}

function validateMembers(value: unknown, issues: RenderPackageIssue[]): void {
  if (!Array.isArray(value) || value.length === 0) {
    issues.push(issue("malformed-field", "members", "members must be a non-empty array"));
    return;
  }
  const seen = new Set<string>();
  value.forEach((member, index) => {
    const prefix = `members.${index}.`;
    if (!isRecord(member)) {
      issues.push(issue("malformed-field", `members.${index}`, "member must be an object"));
      return;
    }
    requireString(member, "path", issues, prefix);
    requireString(member, "mediaType", issues, prefix);
    requireNonNegativeInteger(member, "byteSize", issues, prefix);
    requireHash(member, "contentHash", issues, prefix);
    if (!renderPackageMemberRoles.includes(member.role as never)) {
      issues.push(issue("malformed-field", `${prefix}role`, "member role is unsupported"));
    }
    if (typeof member.path === "string") {
      if (seen.has(member.path)) {
        issues.push(issue("duplicate-package-member", `${prefix}path`, `Member path ${member.path} is duplicated`));
      }
      seen.add(member.path);
    }
  });
}

function validateOrderedTracks(
  value: unknown,
  field: "audioTracks" | "captions",
  identityField: "trackId" | "captionId",
  issues: RenderPackageIssue[]
): void {
  if (!Array.isArray(value)) {
    issues.push(issue("malformed-field", field, `${field} must be an array`));
    return;
  }
  const identities = new Set<string>();
  value.forEach((track, index) => {
    const prefix = `${field}.${index}.`;
    if (!isRecord(track)) {
      issues.push(issue("malformed-field", `${field}.${index}`, "track must be an object"));
      return;
    }
    requireString(track, identityField, issues, prefix);
    requireString(track, "path", issues, prefix);
    if (track.order !== index) {
      issues.push(issue("inconsistent-render-contract", `${prefix}order`, `${field} order must be contiguous from zero`));
    }
    const identity = track[identityField];
    if (typeof identity === "string") {
      if (identities.has(identity)) {
        issues.push(issue("duplicate-track-identity", `${prefix}${identityField}`, `${identityField} ${identity} is duplicated`));
      }
      identities.add(identity);
    }
    if (field === "audioTracks") {
      if (typeof track.gainDb !== "number" || !Number.isFinite(track.gainDb)) {
        issues.push(issue("malformed-field", `${prefix}gainDb`, "gainDb must be finite"));
      }
    } else {
      if (track.format !== "srt" && track.format !== "vtt") {
        issues.push(issue("malformed-field", `${prefix}format`, "caption format must be srt or vtt"));
      }
      requireString(track, "language", issues, prefix);
    }
  });
}

function validateCompositionFiles(value: unknown, issues: RenderPackageIssue[]): void {
  validateStringArray(value, "compositionFiles", issues, true);
}

function validateGeneratedVisuals(value: unknown, issues: RenderPackageIssue[]): void {
  validateIdentityObjects(value, "generatedVisuals", "declarationId", issues, (item, prefix) => {
    requireHash(item, "declarationHash", issues, prefix);
    requireOptionalString(item, "path", issues, prefix);
  });
}

function validateFrozenMedia(value: unknown, issues: RenderPackageIssue[]): void {
  validateIdentityObjects(value, "frozenMedia", "assetId", issues, (item, prefix) => {
    requireString(item, "path", issues, prefix);
  });
}

function validateSceneImageUses(manifest: Record<string, unknown>, issues: RenderPackageIssue[]): void {
  if (manifest.sceneImageUses === undefined) return;
  if (!Array.isArray(manifest.sceneImageUses)) {
    issues.push(issue("malformed-field", "sceneImageUses", "sceneImageUses must be an array"));
    return;
  }
  const scenes = new Set<string>();
  const requirements = new Set<string>();
  manifest.sceneImageUses.forEach((use, index) => {
    const field = `sceneImageUses.${index}`;
    if (!isRecord(use)) { issues.push(issue("malformed-field", field, "Image use must be an object")); return; }
    for (const key of ["sceneId", "requirementId", "assetId", "path"]) requireString(use, key, issues, `${field}.`);
    requireHash(use, "contentHash", issues, `${field}.`);
    if (use.fit !== "contain" && use.fit !== "cover") issues.push(issue("malformed-field", `${field}.fit`, "Image fit must be contain or cover"));
    for (const [key, seen] of [["sceneId", scenes], ["requirementId", requirements]] as const) {
      const id = use[key];
      if (typeof id === "string") {
        if (seen.has(id)) issues.push(issue("inconsistent-render-contract", `${field}.${key}`, `Duplicate image use for ${key} ${id}`));
        seen.add(id);
      }
    }
    const path = use.path;
    if (typeof path !== "string" || !canonicalPackageInputPath(path) || typeof manifest.packageRoot !== "string" || !path.startsWith(`${manifest.packageRoot}/`)) {
      issues.push(issue("unsafe-member-path", `${field}.path`, "Image path must be a normalized contained package member"));
    }
    const member = Array.isArray(manifest.members) ? manifest.members.find((m) => isRecord(m) && m.path === path) : undefined;
    const frozen = Array.isArray(manifest.frozenMedia) && manifest.frozenMedia.some((m) => isRecord(m) && m.path === path && m.assetId === use.assetId);
    if (!isRecord(member) || member.role !== "frozen-media" || !String(member.mediaType).startsWith("image/") || member.contentHash !== use.contentHash || !frozen) {
      issues.push(issue("inconsistent-render-contract", field, `Image use ${String(use.sceneId)}/${String(use.requirementId)} must reference matching frozen image bytes and asset identity`));
    }
  });
}

function validatePreviews(value: unknown, issues: RenderPackageIssue[]): void {
  validateIdentityObjects(value, "previews", "previewId", issues, (item, prefix) => {
    requireString(item, "path", issues, prefix);
    if (!(["snapshot", "video", "contact-sheet"] as const).includes(item.kind as never)) {
      issues.push(issue("malformed-field", `${prefix}kind`, "preview kind is unsupported"));
    }
    if (item.timelineMs !== undefined && (!Number.isInteger(item.timelineMs) || (item.timelineMs as number) < 0)) {
      issues.push(issue("malformed-field", `${prefix}timelineMs`, "timelineMs must be a non-negative integer"));
    }
  });
}

function validateQualityReview(manifest: Record<string, unknown>, issues: RenderPackageIssue[]): void {
  if (manifest.qualityReview === undefined) return;
  if (!isRecord(manifest.qualityReview)) {
    issues.push(issue("malformed-field", "qualityReview", "qualityReview must be an object"));
    return;
  }
  const review = manifest.qualityReview;
  const sceneIds = validateRoleIdentities(review.sceneRoles, "qualityReview.sceneRoles", "sceneId", issues);
  const visualRequirementIds = new Set<string>();
  if (!Array.isArray(review.visualRequirementRoles) || review.visualRequirementRoles.length === 0) {
    issues.push(issue("malformed-field", "qualityReview.visualRequirementRoles", "visualRequirementRoles must be a non-empty array"));
  } else {
    review.visualRequirementRoles.forEach((candidate, index) => {
      const field = `qualityReview.visualRequirementRoles.${index}`;
      if (!isRecord(candidate)) {
        issues.push(issue("malformed-field", field, "visual requirement role must be an object"));
        return;
      }
      requireString(candidate, "visualRequirementId", issues, `${field}.`);
      requireString(candidate, "sceneId", issues, `${field}.`);
      requireString(candidate, "role", issues, `${field}.`);
      if (typeof candidate.visualRequirementId === "string") visualRequirementIds.add(candidate.visualRequirementId);
      if (typeof candidate.sceneId === "string" && !sceneIds.has(candidate.sceneId)) {
        issues.push(issue("inconsistent-render-contract", `${field}.sceneId`, "visual requirement references an unknown scene"));
      }
    });
  }

  const captionIds = new Set(Array.isArray(manifest.captions)
    ? manifest.captions.flatMap((caption) => isRecord(caption) && typeof caption.captionId === "string" ? [caption.captionId] : [])
    : []);
  if (!Array.isArray(review.captionRegions) || review.captionRegions.length === 0) {
    issues.push(issue("malformed-field", "qualityReview.captionRegions", "captionRegions must be a non-empty array"));
  } else {
    review.captionRegions.forEach((candidate, index) => {
      const field = `qualityReview.captionRegions.${index}`;
      if (!isRecord(candidate)) {
        issues.push(issue("malformed-field", field, "caption region must be an object"));
        return;
      }
      requireString(candidate, "regionId", issues, `${field}.`);
      requireString(candidate, "captionId", issues, `${field}.`);
      if (typeof candidate.captionId === "string" && !captionIds.has(candidate.captionId)) {
        issues.push(issue("inconsistent-render-contract", `${field}.captionId`, "caption region references an unknown caption"));
      }
      const bounds = isRecord(candidate.bounds) ? candidate.bounds : undefined;
      if (bounds === undefined || !isNormalizedBounds(bounds)) {
        issues.push(issue("malformed-field", `${field}.bounds`, "caption bounds must fit within normalized frame coordinates"));
      }
    });
  }

  const memberPaths = new Set(Array.isArray(manifest.members)
    ? manifest.members.flatMap((member) => isRecord(member) && typeof member.path === "string" ? [member.path] : [])
    : []);
  const assetIds = new Set(Array.isArray(manifest.frozenMedia)
    ? manifest.frozenMedia.flatMap((asset) => isRecord(asset) && typeof asset.assetId === "string" ? [asset.assetId] : [])
    : []);
  const attributionIds = new Set<string>();
  if (!Array.isArray(review.attributions)) {
    issues.push(issue("malformed-field", "qualityReview.attributions", "attributions must be an array"));
  } else {
    review.attributions.forEach((candidate, index) => {
      const field = `qualityReview.attributions.${index}`;
      if (!isRecord(candidate)) {
        issues.push(issue("malformed-field", field, "attribution identity must be an object"));
        return;
      }
      requireString(candidate, "attributionId", issues, `${field}.`);
      requireString(candidate, "memberPath", issues, `${field}.`);
      if (typeof candidate.attributionId === "string") attributionIds.add(candidate.attributionId);
      if (typeof candidate.memberPath === "string" && !memberPaths.has(candidate.memberPath)) {
        issues.push(issue("missing-member-reference", `${field}.memberPath`, "attribution references an undeclared member", "repair-render-package-manifest", candidate.memberPath));
      }
      if (!Array.isArray(candidate.assetIds) || candidate.assetIds.some((assetId) => typeof assetId !== "string" || !assetIds.has(assetId))) {
        issues.push(issue("inconsistent-render-contract", `${field}.assetIds`, "attribution references an unknown frozen asset"));
      }
    });
  }

  const durationMs = isRecord(manifest.renderSettings) && typeof manifest.renderSettings.durationMs === "number"
    ? manifest.renderSettings.durationMs
    : undefined;
  if (!Array.isArray(review.reviewPoints) || review.reviewPoints.length === 0) {
    issues.push(issue("malformed-field", "qualityReview.reviewPoints", "reviewPoints must be a non-empty array"));
  } else {
    review.reviewPoints.forEach((candidate, index) => {
      const field = `qualityReview.reviewPoints.${index}`;
      if (!isRecord(candidate)) {
        issues.push(issue("malformed-field", field, "review point must be an object"));
        return;
      }
      requireString(candidate, "reviewPointId", issues, `${field}.`);
      requireString(candidate, "role", issues, `${field}.`);
      if (!Number.isInteger(candidate.timestampMs) || (candidate.timestampMs as number) < 0 || durationMs === undefined || (candidate.timestampMs as number) > durationMs) {
        issues.push(issue("inconsistent-render-contract", `${field}.timestampMs`, "review timestamp must be within the canonical timeline"));
      }
      if (typeof candidate.sceneId !== "string" || !sceneIds.has(candidate.sceneId)) {
        issues.push(issue("inconsistent-render-contract", `${field}.sceneId`, "review point references an unknown scene"));
      }
      if (typeof candidate.visualRequirementId !== "string" || !visualRequirementIds.has(candidate.visualRequirementId)) {
        issues.push(issue("inconsistent-render-contract", `${field}.visualRequirementId`, "review point references an unknown visual requirement"));
      }
      validateKnownReferences(candidate.expectedEvidenceMemberPaths, memberPaths, `${field}.expectedEvidenceMemberPaths`, "member", issues);
      validateKnownReferences(candidate.attributionIds, attributionIds, `${field}.attributionIds`, "attribution", issues);
    });
  }
}

function validateRoleIdentities(
  value: unknown,
  field: string,
  identityField: string,
  issues: RenderPackageIssue[]
): Set<string> {
  const identities = new Set<string>();
  if (!Array.isArray(value) || value.length === 0) {
    issues.push(issue("malformed-field", field, `${field} must be a non-empty array`));
    return identities;
  }
  value.forEach((candidate, index) => {
    if (!isRecord(candidate)) {
      issues.push(issue("malformed-field", `${field}.${index}`, "role identity must be an object"));
      return;
    }
    requireString(candidate, identityField, issues, `${field}.${index}.`);
    requireString(candidate, "role", issues, `${field}.${index}.`);
    if (typeof candidate[identityField] === "string") identities.add(candidate[identityField] as string);
  });
  return identities;
}

function validateKnownReferences(
  value: unknown,
  known: ReadonlySet<string>,
  field: string,
  kind: string,
  issues: RenderPackageIssue[]
): void {
  if (!Array.isArray(value) || value.length === 0) {
    issues.push(issue("malformed-field", field, `${field} must be a non-empty array`));
    return;
  }
  value.forEach((reference, index) => {
    if (typeof reference !== "string" || !known.has(reference)) {
      issues.push(issue("inconsistent-render-contract", `${field}.${index}`, `review point references an unknown ${kind}`));
    }
  });
}

function isNormalizedBounds(value: Record<string, unknown>): boolean {
  const { x, y, width, height } = value;
  return [x, y, width, height].every((coordinate) => typeof coordinate === "number" && Number.isFinite(coordinate))
    && (x as number) >= 0
    && (y as number) >= 0
    && (width as number) > 0
    && (height as number) > 0
    && (x as number) + (width as number) <= 1
    && (y as number) + (height as number) <= 1;
}

function validateWarnings(value: unknown, issues: RenderPackageIssue[]): void {
  if (!Array.isArray(value)) {
    issues.push(issue("malformed-field", "warnings", "warnings must be an array"));
    return;
  }
  value.forEach((warning, index) => {
    const prefix = `warnings.${index}.`;
    if (!isRecord(warning)) {
      issues.push(issue("malformed-field", `warnings.${index}`, "warning must be an object"));
      return;
    }
    requireString(warning, "code", issues, prefix);
    requireString(warning, "message", issues, prefix);
    if (warning.severity !== "info" && warning.severity !== "warning") {
      issues.push(issue("malformed-field", `${prefix}severity`, "warning severity must be info or warning"));
    }
  });
}

function validateProducerValidation(value: unknown, issues: RenderPackageIssue[]): void {
  if (!isRecord(value) || (value.status !== "valid" && value.status !== "invalid") || !Array.isArray(value.issues)) {
    issues.push(issue("malformed-field", "validation", "validation must contain a supported status and issues array"));
  }
}

function validateReferenceClosure(manifest: Record<string, unknown>, issues: RenderPackageIssue[]): void {
  if (!Array.isArray(manifest.members)) return;
  const memberPaths = new Set(
    manifest.members.flatMap((member) => (isRecord(member) && typeof member.path === "string" ? [member.path] : []))
  );
  const references: { readonly path: unknown; readonly field: string }[] = [];
  if (isRecord(manifest.renderSettings)) {
    references.push({ path: manifest.renderSettings.entrypoint, field: "renderSettings.entrypoint" });
  }
  collectStringReferences(manifest.compositionFiles, "compositionFiles", references);
  collectObjectPathReferences(manifest.audioTracks, "audioTracks", references);
  collectObjectPathReferences(manifest.captions, "captions", references);
  collectObjectPathReferences(manifest.frozenMedia, "frozenMedia", references);
  collectObjectPathReferences(manifest.previews, "previews", references);
  collectObjectPathReferences(manifest.generatedVisuals, "generatedVisuals", references, true);
  collectStringReferences(manifest.attributionRefs, "attributionRefs", references);

  for (const reference of references) {
    if (typeof reference.path === "string" && !memberPaths.has(reference.path)) {
      issues.push(
        issue(
          "missing-member-reference",
          reference.field,
          `Referenced path ${reference.path} is absent from the member inventory`,
          "repair-render-package-manifest",
          reference.path
        )
      );
    }
  }
}

function collectStringReferences(value: unknown, field: string, target: { path: unknown; field: string }[]): void {
  if (!Array.isArray(value)) return;
  value.forEach((path, index) => target.push({ path, field: `${field}.${index}` }));
}

function collectObjectPathReferences(
  value: unknown,
  field: string,
  target: { path: unknown; field: string }[],
  optional = false
): void {
  if (!Array.isArray(value)) return;
  value.forEach((item, index) => {
    if (isRecord(item) && (!optional || item.path !== undefined)) {
      target.push({ path: item.path, field: `${field}.${index}.path` });
    }
  });
}

function validateIdentityObjects(
  value: unknown,
  field: string,
  identityField: string,
  issues: RenderPackageIssue[],
  validate: (item: Record<string, unknown>, prefix: string) => void
): void {
  if (!Array.isArray(value)) {
    issues.push(issue("malformed-field", field, `${field} must be an array`));
    return;
  }
  const identities = new Set<string>();
  value.forEach((item, index) => {
    const prefix = `${field}.${index}.`;
    if (!isRecord(item)) {
      issues.push(issue("malformed-field", `${field}.${index}`, `${field} item must be an object`));
      return;
    }
    requireString(item, identityField, issues, prefix);
    if (typeof item[identityField] === "string") {
      const identity = item[identityField] as string;
      if (identities.has(identity)) {
        issues.push(issue("duplicate-track-identity", `${prefix}${identityField}`, `${identityField} ${identity} is duplicated`));
      }
      identities.add(identity);
    }
    validate(item, prefix);
  });
}

function validateStringArray(value: unknown, field: string, issues: RenderPackageIssue[], requireNonEmpty = false): void {
  if (!Array.isArray(value) || (requireNonEmpty && value.length === 0) || value.some((entry) => typeof entry !== "string" || entry.length === 0)) {
    issues.push(issue("malformed-field", field, `${field} must be ${requireNonEmpty ? "a non-empty" : "an"} array of strings`));
  }
}

function requireString(record: Record<string, unknown>, field: string, issues: RenderPackageIssue[], prefix = ""): void {
  if (typeof record[field] !== "string" || record[field].length === 0) {
    issues.push(issue("malformed-field", `${prefix}${field}`, `${prefix}${field} must be a non-empty string`));
  }
}

function requireOptionalString(record: Record<string, unknown>, field: string, issues: RenderPackageIssue[], prefix = ""): void {
  if (record[field] !== undefined && (typeof record[field] !== "string" || record[field].length === 0)) {
    issues.push(issue("malformed-field", `${prefix}${field}`, `${prefix}${field} must be a non-empty string when supplied`));
  }
}

function requirePositiveInteger(record: Record<string, unknown>, field: string, issues: RenderPackageIssue[], prefix = ""): void {
  if (!Number.isInteger(record[field]) || (record[field] as number) <= 0) {
    issues.push(issue("malformed-field", `${prefix}${field}`, `${prefix}${field} must be a positive integer`));
  }
}

function requireNonNegativeInteger(record: Record<string, unknown>, field: string, issues: RenderPackageIssue[], prefix = ""): void {
  if (!Number.isInteger(record[field]) || (record[field] as number) < 0) {
    issues.push(issue("malformed-field", `${prefix}${field}`, `${prefix}${field} must be a non-negative integer`));
  }
}

function requirePositiveNumber(record: Record<string, unknown>, field: string, issues: RenderPackageIssue[], prefix = ""): void {
  if (typeof record[field] !== "number" || !Number.isFinite(record[field]) || (record[field] as number) <= 0) {
    issues.push(issue("malformed-field", `${prefix}${field}`, `${prefix}${field} must be a positive finite number`));
  }
}

function requireHash(record: Record<string, unknown>, field: string, issues: RenderPackageIssue[], prefix = ""): void {
  if (typeof record[field] !== "string" || !hashPattern.test(record[field])) {
    issues.push(issue("malformed-field", `${prefix}${field}`, `${prefix}${field} must be a SHA-256 identity`));
  }
}

function requireTimestamp(record: Record<string, unknown>, field: string, issues: RenderPackageIssue[], prefix = ""): void {
  if (typeof record[field] !== "string" || Number.isNaN(Date.parse(record[field]))) {
    issues.push(issue("malformed-field", `${prefix}${field}`, `${prefix}${field} must be an ISO timestamp`));
  }
}

function issue(
  code: RenderPackageIssue["code"],
  field: string,
  message: string,
  recovery: RenderPackageIssue["recovery"] = "repair-render-package-manifest",
  memberPath?: string
): RenderPackageIssue {
  return { code, field, message, recovery, ...(memberPath === undefined ? {} : { memberPath }) };
}

function invalid(issues: readonly RenderPackageIssue[]): RenderPackageValidationResult {
  return { valid: false, issues };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
