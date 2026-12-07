import type { ImagePresentation } from "../visual-materialization/index.js";
import { rightsStatuses, type RightsStatus } from "../assets/index.js";

const editorialDirectory = "artifacts/research-script-storyboard";

/** Project-relative inputs published by the external editorial producer. */
export const generatedResultPaths = {
  editorial: `${editorialDirectory}/generated-artifact-set.json`,
  manifest: `${editorialDirectory}/generated-scene-images.json`,
  images: `${editorialDirectory}/generated-scene-images`
} as const;

/** App-owned receipt directory, separate from the producer handoff. */
export const generatedResultReceiptDirectory = `${editorialDirectory}/imported-generated-results`;

/** Encoded file sizes in bytes. Individual images also use the static decoder limits. */
export const generatedResultLimits = {
  manifestBytes: 1024 * 1024,
  editorialBytes: 16 * 1024 * 1024,
  imageCount: 32,
  batchBytes: 128 * 1024 * 1024
} as const;

export interface GeneratedImageProvenance {
  readonly kind: "ai-generated";
  readonly prompt: string;
  readonly tool?: string;
  readonly model?: string;
}

export interface ArchivalImageProvenance {
  readonly kind: "archival";
  readonly sourceUrl: string;
  readonly credit: string;
  readonly rightsStatus: RightsStatus;
  readonly rightsNotes?: string;
}

export type ImportedImageProvenance = GeneratedImageProvenance | ArchivalImageProvenance;

export function isImportedImageProvenance(value: unknown): value is ImportedImageProvenance {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const entry = value as Record<string, unknown>;
  if (entry.kind === "ai-generated") {
    return typeof entry.prompt === "string" && entry.prompt.trim().length > 0 &&
      (entry.tool === undefined || typeof entry.tool === "string") &&
      (entry.model === undefined || typeof entry.model === "string");
  }
  if (entry.kind !== "archival" || typeof entry.credit !== "string" || entry.credit.trim().length === 0 ||
      entry.credit.length > 2048 || typeof entry.sourceUrl !== "string" || entry.sourceUrl.length > 2048 ||
      !rightsStatuses.includes(entry.rightsStatus as RightsStatus) ||
      (entry.rightsNotes !== undefined && (typeof entry.rightsNotes !== "string" || entry.rightsNotes.length > 2048))) return false;
  const source = URL.canParse(entry.sourceUrl) ? new URL(entry.sourceUrl) : undefined;
  return source !== undefined && (source.protocol === "https:" || source.protocol === "http:") &&
    source.username === "" && source.password === "";
}

export interface GeneratedSceneImageEntry {
  readonly sceneId: string;
  readonly requirementId: string;
  /** Relative to the project root, beneath generatedResultPaths.images. */
  readonly path: string;
  /** Lowercase SHA-256 hex of the exact image bytes. */
  readonly sha256: string;
  readonly fit: ImagePresentation["fit"];
  readonly provenance: ImportedImageProvenance;
}

/** Published atomically after the producer finishes writing the other inputs. */
export interface GeneratedSceneImageManifest {
  readonly schemaVersion: 1;
  readonly projectId: string;
  /** Lowercase SHA-256 hex of the exact schema-3 editorial JSON bytes. */
  readonly artifactSetSha256: string;
  readonly images: readonly GeneratedSceneImageEntry[];
}
