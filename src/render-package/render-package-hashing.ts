/**
 * Owns semantic package identity. It assumes a validated manifest and does
 * not inspect bytes, assign versions, or write package persistence metadata.
 */
import { hashText } from "../schemas/manifest-serialization.js";
import type {
  RenderPackageManifest,
  RenderPackageSemanticProjection
} from "./index.js";

type CanonicalJson =
  | null
  | boolean
  | number
  | string
  | readonly CanonicalJson[]
  | { readonly [key: string]: CanonicalJson };

/** Removes persistence metadata and canonicalizes unordered member inventory. */
export function createRenderPackageSemanticProjection(
  manifest: RenderPackageManifest
): RenderPackageSemanticProjection {
  const {
    packageVersion: _packageVersion,
    packageHash: _packageHash,
    createdAt: _createdAt,
    updatedAt: _updatedAt,
    ...semantic
  } = manifest;

  return {
    ...semantic,
    ...(semantic.sceneImageUses === undefined ? {} : { sceneImageUses: [...semantic.sceneImageUses].sort((a, b) =>
      a.sceneId.localeCompare(b.sceneId) || a.requirementId.localeCompare(b.requirementId)) }),
    members: [...semantic.members].sort(
      (left, right) =>
        left.path.localeCompare(right.path) ||
        left.role.localeCompare(right.role) ||
        left.contentHash.localeCompare(right.contentHash)
    )
  };
}

/** Computes the stable SHA-256 identity of meaningful render-package content. */
export function hashRenderPackageManifest(manifest: RenderPackageManifest): string {
  const projection = createRenderPackageSemanticProjection(manifest);
  return hashText(JSON.stringify(sortJsonValue(projection)));
}

function sortJsonValue(value: unknown): CanonicalJson {
  if (value === null || typeof value === "boolean" || typeof value === "number" || typeof value === "string") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((entry) => sortJsonValue(entry));
  }
  if (typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, nested]) => nested !== undefined)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, nested]) => [key, sortJsonValue(nested)])
    );
  }
  return null;
}

