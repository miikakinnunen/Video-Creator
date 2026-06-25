/**
 * Owns stable serialization and hashing for validated project manifests. It
 * does not validate schema correctness or perform filesystem persistence.
 */
import { createHash } from "node:crypto";

import type { ProjectManifest } from "./manifest.js";

/** Hash algorithm prefix used for manifest and artifact metadata. */
export const hashPrefix = "sha256:";

/**
 * Serializes a manifest with deterministic object key ordering.
 *
 * @param manifest - Manifest value to serialize.
 * @returns Pretty-printed JSON ending with a newline for inspectable files.
 */
export function serializeManifest(manifest: ProjectManifest): string {
  return `${JSON.stringify(sortJsonValue(manifest), null, 2)}\n`;
}

/**
 * Computes a stable SHA-256 hash for a manifest.
 *
 * @param manifest - Manifest value to hash.
 * @returns Hash string prefixed with the hash algorithm.
 */
export function hashManifest(manifest: ProjectManifest): string {
  return hashText(serializeManifest(manifest));
}

/**
 * Computes a SHA-256 hash for arbitrary text content.
 *
 * @param value - Text content to hash.
 * @returns Hash string prefixed with the hash algorithm.
 */
export function hashText(value: string): string {
  return `${hashPrefix}${createHash("sha256").update(value).digest("hex")}`;
}

type JsonValue = null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue };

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
