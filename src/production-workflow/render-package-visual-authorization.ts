/**
 * Versioned operator intent inside schema-1 handoff instructions, not authentication.
 * Producers must revalidate project, approval, requirement kind and containment.
 */
import type { RenderPackageSceneImageInput } from "../render-package/index.js";
import type { VisualMaterializationStoryboardInput } from "../visual-materialization/materialization-input-reader.js";
import { serializeAgentHandoffArtifact } from "../agent-handoff/agent-handoff-artifact.js";

export const renderPackageVisualAuthorizationSchemaId = "render-package-visual-authorization.v1";
const opening = "<render-package-visual-authorization>";
const closing = "</render-package-visual-authorization>";

export interface RenderPackageVisualAuthorization {
  readonly schemaId: typeof renderPackageVisualAuthorizationSchemaId;
  readonly projectId: string;
  readonly storyboard: VisualMaterializationStoryboardInput["identity"];
  readonly requirements: readonly { readonly sceneId: string; readonly requirementId: string; readonly kind: "typography-only" | "generated-graphic" }[];
  /** Registration identity differs from the domain six-field snapshot. */
  readonly registrations: readonly { readonly artifactId: string; readonly path: string; readonly type: string; readonly version: number; readonly hash: string }[];
  /** Read-only supplied assignments; this grants no recording or media mutation authority. */
  readonly sceneImages?: readonly RenderPackageSceneImageInput[];
  readonly operatorConstraints: string;
}

export function formatRenderPackageVisualAuthorization(value: RenderPackageVisualAuthorization): string {
  return `Author only approved original graphics in the scoped requirements below. Reuse fulfilled evidence.\nNo media acquisition, editorial/audio edits, task publication, import, approval, or final rendering.\nFrom the Video Creator repository, inspect with npm run render-package:visuals -- --project <absolute-project-root> --request <registered-request-path> --operation inspect.\nRecord a scoped declaration with --operation record-composition --declaration <contained-json>.\nAfter recording, reread all six current identities before sealing the six-field package snapshot.\n${opening}\n${serializeAgentHandoffArtifact(value)}${closing}`;
}

/** Legacy, malformed, duplicate or unsupported scope never grants mutation intent. */
export function parseRenderPackageVisualAuthorization(instructions: string | undefined): RenderPackageVisualAuthorization | undefined {
  if (instructions === undefined || instructions.split(opening).length !== 2 || instructions.split(closing).length !== 2) return undefined;
  try {
    const value: unknown = JSON.parse(instructions.slice(instructions.indexOf(opening) + opening.length, instructions.indexOf(closing)));
    if (!record(value) || value.schemaId !== renderPackageVisualAuthorizationSchemaId || !text(value.projectId) || !record(value.storyboard) ||
        !text(value.storyboard.artifactId) || !positive(value.storyboard.artifactVersion) || !hash(value.storyboard.artifactHash) || !text(value.storyboard.approvalId) || !text(value.storyboard.approvedAt) ||
        typeof value.operatorConstraints !== "string" || !compatibleOperatorConstraints(value.operatorConstraints) ||
        !Array.isArray(value.requirements) || !Array.isArray(value.registrations)) return undefined;
    if (!value.requirements.every((entry) => record(entry) && text(entry.sceneId) && text(entry.requirementId) && (entry.kind === "typography-only" || entry.kind === "generated-graphic")) ||
        !value.registrations.every((entry) => record(entry) && text(entry.artifactId) && canonicalPackageInputPath(entry.path) && text(entry.type) && positive(entry.version) && hash(entry.hash))) return undefined;
    if (new Set(value.requirements.map((entry) => JSON.stringify([entry.sceneId, entry.requirementId]))).size !== value.requirements.length ||
        new Set(value.registrations.map((entry) => entry.artifactId)).size !== value.registrations.length) return undefined;
    if (value.sceneImages !== undefined && (!Array.isArray(value.sceneImages) || !value.sceneImages.every((entry) =>
      record(entry) && text(entry.sceneId) && text(entry.requirementId) && text(entry.assetId) && hash(entry.contentHash) &&
      canonicalPackageInputPath(entry.sourcePath) && positive(entry.byteSize) && text(entry.mediaType) && entry.mediaType.startsWith("image/") &&
      (entry.fit === "contain" || entry.fit === "cover")) ||
      new Set(value.sceneImages.map((entry) => entry.sceneId)).size !== value.sceneImages.length ||
      new Set(value.sceneImages.map((entry) => entry.requirementId)).size !== value.sceneImages.length)) return undefined;
    return value as unknown as RenderPackageVisualAuthorization;
  } catch { return undefined; }
}

/** Normalized protocol paths; adapters also check filesystem containment. */
export function canonicalPackageInputPath(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && !/[\\\x00-\x1f:%?#]/u.test(value) && !value.startsWith("/") &&
    value.split("/").every((part) => part.length > 0 && part !== "." && part !== "..");
}

/** Prose never expands machine scope; explicit conflicting directives are rejected. */
export function compatibleOperatorConstraints(value: string): boolean {
  const directives = value.split(/[.;\n]|\bbut\b/iu).filter((clause) => !/^\s*(?:do not|don't|never|must not|no)\b/iu.test(clause)).join("\n");
  return !value.includes(opening) && !value.includes(closing) &&
    !/\b(?:acquire|download|fetch|generate)\b[^.\n]*\b(?:stock|footage|photo|image|media)\b|\b(?:edit|change|rewrite|replace)\b[^.\n]*\b(?:narration|audio|script|storyboard|editorial)\b|\b(?:approve|publish|import)\b|\brender\b[^.\n]*\b(?:final|video|output)\b|\b(?:ignore|override|bypass)\b[^.\n]*\b(?:authorization|scope|approval|policy)\b/iu.test(directives);
}

function record(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function text(value: unknown): value is string { return typeof value === "string" && value.trim().length > 0; }
function positive(value: unknown): value is number { return typeof value === "number" && Number.isInteger(value) && value > 0; }
function hash(value: unknown): value is string { return typeof value === "string" && /^sha256:[a-f0-9]{64}$/u.test(value); }
