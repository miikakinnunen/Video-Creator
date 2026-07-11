/**
 * Owns runtime serialization and hashing for project-local research/script/
 * storyboard artifact sets. It does not read or write files, perform service
 * persistence, resolve source records, or mutate workspace manifests.
 */
import { hashText } from "../schemas/manifest-serialization.js";
import {
  artifactKinds,
  artifactSetSchemaVersion,
  reviewFlagKinds,
  reviewFlagResolutionStatuses,
  scriptSectionKinds
} from "./index.js";
import type {
  ArtifactKind,
  ArtifactSetValidationFailure,
  ArtifactSetValidationResult,
  ArtifactSetVersion,
  ArtifactValidationIssue,
  ResearchScriptStoryboardArtifactSet,
  ScriptSectionKind
} from "./index.js";

/** Options accepted by artifact-set runtime validation. */
export interface ValidateArtifactSetOptions {
  /** Latest previous valid version retained when validation rejects a new value. */
  readonly previousValidVersion?: ArtifactSetVersion;
  /** Known project source IDs used to reject claim mappings to absent sources. */
  readonly knownSourceIds?: readonly string[];
}

/** JSON value shape accepted by deterministic artifact serialization. */
type JsonValue = null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue };

/**
 * Serializes an artifact set with deterministic object key ordering.
 *
 * @param artifactSet - Complete artifact set to serialize.
 * @returns Pretty-printed JSON ending with a newline for inspectable files.
 */
export function serializeArtifactSet(artifactSet: ResearchScriptStoryboardArtifactSet): string {
  return `${JSON.stringify(sortJsonValue(artifactSet), null, 2)}\n`;
}

/**
 * Serializes only meaningful artifact content and review state for hashing.
 *
 * @param artifactSet - Complete artifact set whose meaningful content should be serialized.
 * @returns Pretty-printed deterministic JSON with transient metadata removed.
 */
export function serializeArtifactSetMeaningfulContent(artifactSet: ResearchScriptStoryboardArtifactSet): string {
  return `${JSON.stringify(sortJsonValue(stripTransientHashFields(artifactSet)), null, 2)}\n`;
}

/**
 * Computes a stable SHA-256 hash for meaningful artifact content.
 *
 * @param artifactSet - Complete artifact set to hash.
 * @returns Hash string prefixed with the hash algorithm.
 */
export function hashArtifactSet(artifactSet: ResearchScriptStoryboardArtifactSet): string {
  return hashText(serializeArtifactSetMeaningfulContent(artifactSet));
}

/**
 * Validates an unknown value as a supported complete artifact set.
 *
 * @param value - Parsed JSON value to validate.
 * @param options - Optional preservation metadata for failed validation results.
 * @returns A validated artifact set or structured validation issues.
 */
export function validateArtifactSet(
  value: unknown,
  options: ValidateArtifactSetOptions = {}
): ArtifactSetValidationResult {
  if (!isRecord(value)) {
    return invalid([{ code: "malformed-field", message: "artifact set must be an object" }], options);
  }

  const issues: ArtifactValidationIssue[] = [];
  const legacyStoryboardNeedsLinks =
    value.schemaVersion === 1 &&
    isRecord(value.storyboard) &&
    Array.isArray(value.storyboard.scenes) &&
    value.storyboard.scenes.some((scene) => isRecord(scene) && !Array.isArray(scene.scriptSectionIds));

  if (value.schemaVersion !== artifactSetSchemaVersion) {
    issues.push({
      code: "unsupported-schema-version",
      field: "schemaVersion",
      message: `schemaVersion must be ${artifactSetSchemaVersion}`
    });
  }
  if (legacyStoryboardNeedsLinks) {
    issues.push({
      code: "legacy-storyboard-linkage-required",
      artifactKind: "storyboard",
      field: "storyboard.scenes",
      recovery: "add-script-section-links-and-reapprove-storyboard",
      message:
        "Legacy storyboard preserved for review: add ordered scriptSectionIds, import as schema 2, then record a fresh storyboard approval before timeline generation."
    });
  }

  requireString(value, "projectId", issues);
  requireIsoTimestamp(value, "createdAt", issues);
  requireIsoTimestamp(value, "updatedAt", issues);
  validateRequiredArtifact(value, "researchBrief", "research_brief", issues);
  validateRequiredArtifact(value, "script", "script", issues);
  validateRequiredArtifact(value, "storyboard", "storyboard", issues);
  validateRequiredArtifact(value, "sourceClaimsMap", "source_claims_map", issues);

  if (!Array.isArray(value.reviewFlags)) {
    issues.push({
      code: "malformed-field",
      field: "reviewFlags",
      message: "reviewFlags must be an array"
    });
  }

  if (!Array.isArray(value.versionHistory)) {
    issues.push({
      code: "malformed-field",
      field: "versionHistory",
      message: "versionHistory must be an array"
    });
  }

  validateScriptArtifact(value.script, issues);
  if (!legacyStoryboardNeedsLinks) validateStoryboardScriptLinkage(value.script, value.storyboard, issues);
  validateSourceClaimsMap(value.script, value.sourceClaimsMap, options, issues);
  validateReviewFlags(value.reviewFlags, issues);

  if (issues.length > 0) {
    return invalid(issues, options);
  }

  return {
    valid: true,
    artifactSet: value as unknown as ResearchScriptStoryboardArtifactSet,
    issues: []
  };
}

function sortJsonValue(value: unknown): JsonValue {
  if (value === null || typeof value === "boolean" || typeof value === "number" || typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => sortJsonValue(item));
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(([left], [right]) =>
      left.localeCompare(right)
    );
    return Object.fromEntries(entries.map(([key, nested]) => [key, sortJsonValue(nested)]));
  }

  return null;
}

function stripTransientHashFields(value: unknown): unknown {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => stripTransientHashFields(item));
  }

  const strippedEntries = Object.entries(value as Record<string, unknown>).flatMap(([key, nested]) => {
    if (isTransientHashField(key)) {
      return [];
    }
    return [[key, stripTransientHashFields(nested)]];
  });

  return Object.fromEntries(strippedEntries);
}

function isTransientHashField(key: string): boolean {
  return key === "version" || key === "versionHistory" || key.endsWith("At");
}

function invalid(
  issues: readonly ArtifactValidationIssue[],
  options: ValidateArtifactSetOptions
): ArtifactSetValidationFailure {
  return {
    valid: false,
    issues,
    ...(options.previousValidVersion === undefined ? {} : { previousValidVersion: options.previousValidVersion })
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireString(
  record: Record<string, unknown>,
  field: string,
  issues: ArtifactValidationIssue[],
  prefix = ""
): void {
  if (typeof record[field] !== "string" || record[field].length === 0) {
    issues.push({
      code: "malformed-field",
      field: `${prefix}${field}`,
      message: `${prefix}${field} must be a non-empty string`
    });
  }
}

function requireIsoTimestamp(
  record: Record<string, unknown>,
  field: string,
  issues: ArtifactValidationIssue[],
  prefix = ""
): void {
  const value = record[field];
  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
    issues.push({
      code: "malformed-field",
      field: `${prefix}${field}`,
      message: `${prefix}${field} must be an ISO timestamp`
    });
  }
}

function validateRequiredArtifact(
  bundle: Record<string, unknown>,
  field: string,
  expectedKind: ArtifactKind,
  issues: ArtifactValidationIssue[]
): void {
  const value = bundle[field];
  if (!isRecord(value)) {
    issues.push({
      code: "missing-artifact",
      artifactKind: expectedKind,
      field,
      message: `${expectedKind} artifact is required`
    });
    return;
  }

  if (!isRecord(value.metadata)) {
    issues.push({
      code: "malformed-field",
      artifactKind: expectedKind,
      field: `${field}.metadata`,
      message: `${field}.metadata must be an object`
    });
    return;
  }

  validateArtifactMetadata(value.metadata, field, expectedKind, issues);
}

function validateArtifactMetadata(
  metadata: Record<string, unknown>,
  artifactField: string,
  expectedKind: ArtifactKind,
  issues: ArtifactValidationIssue[]
): void {
  if (!artifactKinds.includes(metadata.kind as ArtifactKind)) {
    issues.push({
      code: "unsupported-artifact-kind",
      artifactKind: expectedKind,
      field: `${artifactField}.metadata.kind`,
      message: `${artifactField}.metadata.kind must be a supported artifact kind`
    });
    return;
  }

  if (metadata.kind !== expectedKind) {
    issues.push({
      code: "malformed-field",
      artifactKind: expectedKind,
      field: `${artifactField}.metadata.kind`,
      message: `${artifactField}.metadata.kind must be ${expectedKind}`
    });
  }

  if (metadata.schemaVersion !== artifactSetSchemaVersion) {
    issues.push({
      code: "unsupported-schema-version",
      artifactKind: expectedKind,
      field: `${artifactField}.metadata.schemaVersion`,
      message: `${artifactField}.metadata.schemaVersion must be ${artifactSetSchemaVersion}`
    });
  }

  requireString(metadata, "artifactId", issues, `${artifactField}.metadata.`);
  requireIsoTimestamp(metadata, "createdAt", issues, `${artifactField}.metadata.`);
  requireIsoTimestamp(metadata, "updatedAt", issues, `${artifactField}.metadata.`);
}

function validateStoryboardScriptLinkage(
  script: unknown,
  storyboard: unknown,
  issues: ArtifactValidationIssue[]
): void {
  if (!isRecord(script) || !Array.isArray(script.sections) || !isRecord(storyboard) || !Array.isArray(storyboard.scenes)) {
    return;
  }

  const scriptTextBySection = new Map<ScriptSectionKind, string>();
  for (const section of script.sections) {
    if (isRecord(section) && scriptSectionKinds.includes(section.kind as ScriptSectionKind) && typeof section.text === "string") {
      scriptTextBySection.set(section.kind as ScriptSectionKind, section.text);
    }
  }

  const requiredSectionIds = script.sections.flatMap((section): ScriptSectionKind[] =>
    isRecord(section) &&
    scriptSectionKinds.includes(section.kind as ScriptSectionKind) &&
    typeof section.text === "string" &&
    normalizeNarration(section.text).length > 0
      ? [section.kind as ScriptSectionKind]
      : []
  );
  const coveredSectionIds: ScriptSectionKind[] = [];
  const seenSectionIds = new Set<ScriptSectionKind>();
  let previousSectionId: ScriptSectionKind | undefined;
  let linkageStructureInvalid = false;

  const narrationGroups = new Map<
    string,
    { readonly sectionIds: readonly ScriptSectionKind[]; readonly sceneIds: string[]; readonly narration: string[] }
  >();
  storyboard.scenes.forEach((scene, index) => {
    if (!isRecord(scene)) return;
    const sceneId = typeof scene.sceneId === "string" ? scene.sceneId : `scene-${index + 1}`;
    if (!Array.isArray(scene.scriptSectionIds) || scene.scriptSectionIds.length === 0) {
      linkageStructureInvalid = true;
      issues.push({
        code: "missing-storyboard-script-link",
        artifactKind: "storyboard",
        sceneId,
        field: `storyboard.scenes.${index}.scriptSectionIds`,
        message: "storyboard scene must link at least one approved script section"
      });
      return;
    }
    const sectionIds: ScriptSectionKind[] = [];
    const localSectionIds = new Set<ScriptSectionKind>();
    scene.scriptSectionIds.forEach((sectionId, sectionIndex) => {
      if (typeof sectionId !== "string" || !scriptTextBySection.has(sectionId as ScriptSectionKind)) {
        linkageStructureInvalid = true;
        issues.push({
          code: "unknown-script-section-link",
          artifactKind: "storyboard",
          sceneId,
          field: `storyboard.scenes.${index}.scriptSectionIds.${sectionIndex}`,
          message: "storyboard scriptSectionIds must identify approved script sections"
        });
        return;
      }
      const typedSectionId = sectionId as ScriptSectionKind;
      if (localSectionIds.has(typedSectionId)) {
        linkageStructureInvalid = true;
        issues.push({
          code: "duplicate-script-section-link",
          artifactKind: "storyboard",
          sceneId,
          scriptSectionId: typedSectionId,
          field: `storyboard.scenes.${index}.scriptSectionIds.${sectionIndex}`,
          message: "a storyboard scene cannot repeat the same script section link"
        });
        return;
      }
      localSectionIds.add(typedSectionId);
      sectionIds.push(typedSectionId);

      if (typedSectionId === previousSectionId) return;
      if (seenSectionIds.has(typedSectionId)) {
        linkageStructureInvalid = true;
        issues.push({
          code: "duplicate-script-section-link",
          artifactKind: "storyboard",
          sceneId,
          scriptSectionId: typedSectionId,
          field: `storyboard.scenes.${index}.scriptSectionIds.${sectionIndex}`,
          message: "a script section may span consecutive scenes but cannot recur after later coverage begins"
        });
        return;
      }
      seenSectionIds.add(typedSectionId);
      coveredSectionIds.push(typedSectionId);
      previousSectionId = typedSectionId;
    });
    if (sectionIds.length === 0) return;
    const key = sectionIds.join("\u0000");
    const group = narrationGroups.get(key) ?? { sectionIds, sceneIds: [], narration: [] };
    group.sceneIds.push(sceneId);
    if (typeof scene.narration === "string") group.narration.push(scene.narration);
    narrationGroups.set(key, group);
  });

  for (const requiredSectionId of requiredSectionIds) {
    if (seenSectionIds.has(requiredSectionId)) continue;
    linkageStructureInvalid = true;
    issues.push({
      code: "missing-storyboard-script-link",
      artifactKind: "storyboard",
      scriptSectionId: requiredSectionId,
      field: `script.sections.${requiredSectionId}`,
      message: `spoken script section ${requiredSectionId} must be covered by the storyboard`
    });
  }

  if (
    coveredSectionIds.length === requiredSectionIds.length &&
    coveredSectionIds.some((sectionId, index) => sectionId !== requiredSectionIds[index])
  ) {
    linkageStructureInvalid = true;
    issues.push({
      code: "out-of-order-script-section-link",
      artifactKind: "storyboard",
      sceneId: isRecord(storyboard.scenes[0]) && typeof storyboard.scenes[0].sceneId === "string" ? storyboard.scenes[0].sceneId : undefined,
      field: "storyboard.scenes.0.scriptSectionIds",
      message: "storyboard script-section coverage must follow approved script order"
    });
  }

  if (linkageStructureInvalid) return;

  for (const group of narrationGroups.values()) {
    const expected = group.sectionIds.map((sectionId) => scriptTextBySection.get(sectionId) ?? "").join(" ");
    const actual = group.narration.join(" ");
    if (normalizeNarration(actual) !== normalizeNarration(expected)) {
      issues.push({
        code: "divergent-storyboard-narration",
        artifactKind: "storyboard",
        sceneId: group.sceneIds[0],
        scriptSectionId: group.sectionIds[0],
        field: "storyboard.scenes.narration",
        message: `storyboard narration for ${group.sectionIds.join(", ")} must match the linked approved script text`
      });
    }
  }
}

function normalizeNarration(value: string): string {
  return value.normalize("NFKC").toLowerCase().replace(/[\p{P}\p{S}]+/gu, " ").replace(/\s+/g, " ").trim();
}

function validateScriptArtifact(value: unknown, issues: ArtifactValidationIssue[]): void {
  if (!isRecord(value) || !Array.isArray(value.sections)) {
    issues.push({
      code: "malformed-field",
      artifactKind: "script",
      field: "script.sections",
      message: "script.sections must be an array"
    });
    return;
  }

  const sectionsByKind = new Map<ScriptSectionKind, Record<string, unknown>>();

  value.sections.forEach((section, index) => {
    if (!isRecord(section)) {
      issues.push({
        code: "malformed-field",
        artifactKind: "script",
        field: `script.sections.${index}`,
        message: "script section must be an object"
      });
      return;
    }

    if (!scriptSectionKinds.includes(section.kind as ScriptSectionKind)) {
      issues.push({
        code: "malformed-field",
        artifactKind: "script",
        field: `script.sections.${index}.kind`,
        message: "script section kind must be supported"
      });
      return;
    }

    sectionsByKind.set(section.kind as ScriptSectionKind, section);
  });

  for (const requiredKind of scriptSectionKinds) {
    const section = sectionsByKind.get(requiredKind);
    if (section === undefined) {
      issues.push({
        code: "missing-script-section",
        artifactKind: "script",
        field: `script.sections.${requiredKind}`,
        message: `${requiredKind} script section is required`
      });
      continue;
    }

    validateScriptSection(requiredKind, section, issues);
  }
}

function validateScriptSection(
  kind: ScriptSectionKind,
  section: Record<string, unknown>,
  issues: ArtifactValidationIssue[]
): void {
  if (!Array.isArray(section.claimIds) || section.claimIds.some((claimId) => typeof claimId !== "string")) {
    issues.push({
      code: "malformed-field",
      artifactKind: "script",
      field: `script.sections.${kind}.claimIds`,
      message: `${kind} claimIds must be an array of strings`
    });
  }

  if (kind === "competing_interpretations" && section.text === "") {
    if (typeof section.absenceReason !== "string" || section.absenceReason.length === 0) {
      issues.push({
        code: "malformed-field",
        artifactKind: "script",
        field: "script.sections.competing_interpretations.absenceReason",
        message: "competing_interpretations requires an absenceReason when text is empty"
      });
    }
    return;
  }

  if (typeof section.text !== "string" || section.text.length === 0) {
    issues.push({
      code: "malformed-field",
      artifactKind: "script",
      field: `script.sections.${kind}.text`,
      message: `${kind} text must be non-empty`
    });
  }
}

function validateSourceClaimsMap(
  script: unknown,
  sourceClaimsMap: unknown,
  options: ValidateArtifactSetOptions,
  issues: ArtifactValidationIssue[]
): void {
  if (!isRecord(sourceClaimsMap) || !Array.isArray(sourceClaimsMap.claims)) {
    issues.push({
      code: "malformed-field",
      artifactKind: "source_claims_map",
      field: "sourceClaimsMap.claims",
      message: "sourceClaimsMap.claims must be an array"
    });
    return;
  }

  const claimsById = new Map<string, Record<string, unknown>>();
  for (const [index, claim] of sourceClaimsMap.claims.entries()) {
    if (!isRecord(claim)) {
      issues.push({
        code: "malformed-field",
        artifactKind: "source_claims_map",
        field: `sourceClaimsMap.claims.${index}`,
        message: "claim mapping must be an object"
      });
      continue;
    }
    if (typeof claim.claimId === "string" && claim.claimId.length > 0) {
      claimsById.set(claim.claimId, claim);
    }
    validateClaimMapping(claim, index, options, issues);
  }

  for (const claimId of collectScriptClaimIds(script)) {
    if (!claimsById.has(claimId)) {
      issues.push({
        code: "ungrounded-claim",
        artifactKind: "source_claims_map",
        claimId,
        field: "sourceClaimsMap.claims",
        message: `script claim ${claimId} must have a source mapping`
      });
    }
  }
}

function validateClaimMapping(
  claim: Record<string, unknown>,
  index: number,
  options: ValidateArtifactSetOptions,
  issues: ArtifactValidationIssue[]
): void {
  const claimId = typeof claim.claimId === "string" ? claim.claimId : undefined;
  requireString(claim, "claimId", issues, `sourceClaimsMap.claims.${index}.`);
  requireString(claim, "text", issues, `sourceClaimsMap.claims.${index}.`);

  if (typeof claim.important !== "boolean") {
    issues.push({
      code: "malformed-field",
      artifactKind: "source_claims_map",
      claimId,
      field: `sourceClaimsMap.claims.${index}.important`,
      message: "claim important must be a boolean"
    });
  }

  if (!Array.isArray(claim.sourceRefs)) {
    issues.push({
      code: "ungrounded-claim",
      artifactKind: "source_claims_map",
      claimId,
      field: `sourceClaimsMap.claims.${index}.sourceRefs`,
      message: "claim sourceRefs must be an array"
    });
    return;
  }

  if (claim.important === true && claim.sourceRefs.length === 0) {
    issues.push({
      code: "ungrounded-claim",
      artifactKind: "source_claims_map",
      claimId,
      field: `sourceClaimsMap.claims.${index}.sourceRefs`,
      message: "important claim must include at least one source reference"
    });
  }

  claim.sourceRefs.forEach((sourceRef, sourceRefIndex) => {
    validateClaimSourceReference(sourceRef, index, sourceRefIndex, claimId, options, issues);
  });
}

function validateClaimSourceReference(
  sourceRef: unknown,
  claimIndex: number,
  sourceRefIndex: number,
  claimId: string | undefined,
  options: ValidateArtifactSetOptions,
  issues: ArtifactValidationIssue[]
): void {
  const fieldPrefix = `sourceClaimsMap.claims.${claimIndex}.sourceRefs.${sourceRefIndex}.`;
  if (!isRecord(sourceRef)) {
    issues.push({
      code: "malformed-field",
      artifactKind: "source_claims_map",
      claimId,
      field: fieldPrefix.slice(0, -1),
      message: "source reference must be an object"
    });
    return;
  }

  requireString(sourceRef, "sourceId", issues, fieldPrefix);
  const sourceId = typeof sourceRef.sourceId === "string" ? sourceRef.sourceId : undefined;

  if (sourceId !== undefined && options.knownSourceIds !== undefined && !options.knownSourceIds.includes(sourceId)) {
    issues.push({
      code: "unknown-source",
      artifactKind: "source_claims_map",
      claimId,
      sourceId,
      field: `${fieldPrefix}sourceId`,
      message: `source ${sourceId} is not present in the project source collection`
    });
  }

  if (
    (typeof sourceRef.evidenceRef !== "string" || sourceRef.evidenceRef.length === 0) &&
    (typeof sourceRef.excerpt !== "string" || sourceRef.excerpt.length === 0)
  ) {
    issues.push({
      code: "missing-evidence",
      artifactKind: "source_claims_map",
      claimId,
      sourceId,
      field: fieldPrefix.slice(0, -1),
      message: "source reference must include evidenceRef or excerpt"
    });
  }
}

function collectScriptClaimIds(script: unknown): string[] {
  if (!isRecord(script) || !Array.isArray(script.sections)) {
    return [];
  }

  return [
    ...new Set(
      script.sections.flatMap((section) => {
        if (!isRecord(section) || !Array.isArray(section.claimIds)) {
          return [];
        }
        return section.claimIds.filter((claimId): claimId is string => typeof claimId === "string" && claimId.length > 0);
      })
    )
  ];
}

function validateReviewFlags(value: unknown, issues: ArtifactValidationIssue[]): void {
  if (!Array.isArray(value)) {
    return;
  }

  value.forEach((flag, index) => {
    const prefix = `reviewFlags.${index}.`;
    if (!isRecord(flag)) {
      issues.push({
        code: "invalid-review-flag",
        field: prefix.slice(0, -1),
        message: "review flag must be an object"
      });
      return;
    }

    validateReviewFlag(flag, index, issues);
  });
}

function validateReviewFlag(flag: Record<string, unknown>, index: number, issues: ArtifactValidationIssue[]): void {
  const prefix = `reviewFlags.${index}.`;
  if (typeof flag.flagId !== "string" || flag.flagId.length === 0) {
    issues.push({
      code: "invalid-review-flag",
      field: `${prefix}flagId`,
      message: "review flag flagId must be a non-empty string"
    });
  }

  if (!reviewFlagKinds.includes(flag.kind as (typeof reviewFlagKinds)[number])) {
    issues.push({
      code: "invalid-review-flag",
      field: `${prefix}kind`,
      message: "review flag kind must be supported"
    });
  }

  if (typeof flag.blocking !== "boolean") {
    issues.push({
      code: "invalid-review-flag",
      field: `${prefix}blocking`,
      message: "review flag blocking must be a boolean"
    });
  }

  if (!artifactKinds.includes(flag.artifactKind as ArtifactKind)) {
    issues.push({
      code: "invalid-review-flag",
      field: `${prefix}artifactKind`,
      message: "review flag artifactKind must be supported"
    });
  }

  if (typeof flag.path !== "string" || flag.path.length === 0) {
    issues.push({
      code: "invalid-review-flag",
      field: `${prefix}path`,
      message: "review flag path must identify an affected artifact field"
    });
  }

  if (typeof flag.message !== "string" || flag.message.length === 0) {
    issues.push({
      code: "invalid-review-flag",
      field: `${prefix}message`,
      message: "review flag message must be a non-empty string"
    });
  }

  if (!isRecord(flag.resolution)) {
    issues.push({
      code: "invalid-review-flag",
      field: `${prefix}resolution`,
      message: "review flag resolution must be an object"
    });
    return;
  }

  if (!reviewFlagResolutionStatuses.includes(flag.resolution.status as (typeof reviewFlagResolutionStatuses)[number])) {
    issues.push({
      code: "invalid-review-flag",
      field: `${prefix}resolution.status`,
      message: "review flag resolution status must be supported"
    });
  }
}
