/**
 * Owns loading a project manifest from a project folder into a validated
 * snapshot. It does not mutate project metadata during validation failures.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { workspaceManifestFileName } from "../filesystem/workspace-files.js";
import { hashManifest } from "../schemas/manifest-serialization.js";
import {
  missingManifestRecoveryOptions,
  type ManifestInvalidReason,
  type ManifestRecoveryOption,
  type ProjectManifest,
  validateProjectManifest
} from "../schemas/manifest.js";

/** Version metadata captured when a manifest is successfully loaded. */
export interface LoadedManifestVersion {
  /** Schema version accepted at load time. */
  readonly schemaVersion: number;
  /** SHA-256 hash of the manifest bytes loaded from disk. */
  readonly manifestHash: string;
}

/** Successful project manifest load result. */
export interface LoadedProjectManifest {
  /** Discriminant indicating the manifest is valid loaded state. */
  readonly status: "loaded";
  /** Absolute project folder path that supplied the manifest. */
  readonly projectPath: string;
  /** Validated project manifest. */
  readonly manifest: ProjectManifest;
  /** Version and hash metadata captured for conflict detection. */
  readonly loadedVersion: LoadedManifestVersion;
}

/** Invalid project manifest load result with guided recovery options. */
export interface InvalidProjectManifest {
  /** Discriminant indicating metadata could not become loaded state. */
  readonly status: "invalid";
  /** Absolute project folder path that failed loading. */
  readonly projectPath: string;
  /** Machine-readable invalid metadata reason. */
  readonly reason: ManifestInvalidReason;
  /** Diagnostic validation issues, when available. */
  readonly issues: readonly string[];
  /** Recovery operations callers can offer to the operator. */
  readonly recoveryOptions: readonly ManifestRecoveryOption[];
}

/** Result returned when loading a project folder's manifest. */
export type LoadProjectManifestResult = LoadedProjectManifest | InvalidProjectManifest;

/**
 * Loads and validates a project folder's active manifest.
 *
 * @param projectPath - Absolute or process-relative project folder path.
 * @returns Valid loaded manifest state or structured recovery status.
 */
export async function loadProjectManifest(projectPath: string): Promise<LoadProjectManifestResult> {
  const manifestPath = join(projectPath, workspaceManifestFileName);
  let raw: string;

  try {
    raw = await readFile(manifestPath, "utf8");
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return invalid(projectPath, "missing-metadata", [], missingManifestRecoveryOptions);
    }
    throw error;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return invalid(projectPath, "malformed-metadata", ["manifest must be parseable JSON"], [
      "repair",
      "import-backup",
      "create-repaired-copy"
    ]);
  }

  const validation = validateProjectManifest(parsed);
  if (!validation.valid) {
    return invalid(projectPath, validation.reason, validation.issues, validation.recoveryOptions);
  }

  return {
    status: "loaded",
    projectPath,
    manifest: validation.manifest,
    loadedVersion: {
      schemaVersion: validation.manifest.schemaVersion,
      manifestHash: hashManifest(validation.manifest)
    }
  };
}

function invalid(
  projectPath: string,
  reason: ManifestInvalidReason,
  issues: readonly string[],
  recoveryOptions: readonly ManifestRecoveryOption[]
): InvalidProjectManifest {
  return {
    status: "invalid",
    projectPath,
    reason,
    issues,
    recoveryOptions
  };
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
