/**
 * Owns atomic active/version persistence, failed-attempt evidence, workspace
 * registration, idempotency, and recovery from externally changed active data.
 */
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import {
  visualMaterializationActivePath,
  visualMaterializationArtifactId,
  visualMaterializationArtifactType,
  visualMaterializationFailedAttemptsDirectory,
  visualMaterializationVersionsDirectory,
  type VisualMaterializationFile,
  type VisualMaterializationIssue,
  type VisualMaterializationVersion
} from "./index.js";
import {
  hashVisualMaterialization,
  serializeVisualMaterialization,
  validateVisualMaterialization
} from "./visual-materialization.js";

export interface VisualMaterializationProjectLocator {
  resolve(input: { readonly projectId: string }): Promise<
    | { readonly status: "ready"; readonly projectPath: string }
    | { readonly status: "not-found" }
  >;
}

export interface VisualMaterializationRegistry {
  registerActive(input: {
    readonly projectId: string;
    readonly artifactId: typeof visualMaterializationArtifactId;
    readonly path: typeof visualMaterializationActivePath;
    readonly type: typeof visualMaterializationArtifactType;
    readonly version: number;
  }): Promise<void>;
}

export interface VisualMaterializationPersistenceDependencies {
  readonly now: () => string;
  readonly createAttemptId: () => string;
  readonly projectLocator: VisualMaterializationProjectLocator;
  readonly registry: VisualMaterializationRegistry;
}

export type SaveVisualMaterializationResult =
  | { readonly status: "saved" | "unchanged"; readonly materialization: VisualMaterializationFile }
  | { readonly status: "invalid"; readonly issues: readonly VisualMaterializationIssue[]; readonly previousValidVersion?: VisualMaterializationVersion }
  | { readonly status: "not-found" }
  | { readonly status: "failed"; readonly issues: readonly VisualMaterializationIssue[]; readonly previousValidVersion?: VisualMaterializationVersion };

export type ReadPersistedVisualMaterializationResult =
  | { readonly status: "current"; readonly materialization: VisualMaterializationFile }
  | { readonly status: "missing" }
  | { readonly status: "invalid"; readonly issues: readonly VisualMaterializationIssue[] };

export interface VisualMaterializationPersistence {
  /** expectedHash checks observed active state; runtime callers need the shared project lock across writes. */
  save(input: { readonly projectId: string; readonly materialization: VisualMaterializationFile; readonly expectedHash?: string }): Promise<SaveVisualMaterializationResult>;
  read(input: { readonly projectId: string }): Promise<ReadPersistedVisualMaterializationResult>;
}

export function createVisualMaterializationPersistence(
  dependencies: VisualMaterializationPersistenceDependencies
): VisualMaterializationPersistence {
  return {
    async save(input) {
      const located = await dependencies.projectLocator.resolve(input);
      if (located.status === "not-found") return { status: "not-found" };

      const activePath = join(located.projectPath, visualMaterializationActivePath);
      const activeRaw = await readOptional(activePath);
      const active = parseStored(activeRaw);
      if (input.expectedHash !== undefined && (active.status !== "current" || active.materialization.version?.hash !== input.expectedHash)) {
        return { status: "invalid", issues: [{ code: "materialization-conflict", message: "The visual ledger changed before this reviewed update could be saved. Refresh and review assignments again; newer state was preserved.", recovery: "rematerialize-current-storyboard" }] };
      }
      const historical = active.status === "current" ? undefined : await readLatestValidVersion(located.projectPath);
      const previous = active.status === "current" ? active.materialization : historical;
      const previousValidVersion = previous?.version;
      const validation = validateVisualMaterialization(input.materialization, {
        ...(previousValidVersion === undefined ? {} : { previousValidVersion })
      });
      if (!validation.valid) {
        await recordFailedAttempt(
          located.projectPath,
          dependencies.createAttemptId(),
          dependencies.now(),
          input.materialization,
          validation.issues,
          previousValidVersion
        );
        return { status: "invalid", issues: validation.issues, ...(previousValidVersion === undefined ? {} : { previousValidVersion }) };
      }

      const candidateHash = hashVisualMaterialization(validation.materialization);
      if (previous?.version?.hash === candidateHash) {
        if (active.status !== "current") {
          await atomicWrite(activePath, serializeVisualMaterialization(previous));
          await register(dependencies, input.projectId, previous.version.version);
        }
        return { status: "unchanged", materialization: previous };
      }

      const timestamp = dependencies.now();
      const versionNumber = (previousValidVersion?.version ?? 0) + 1;
      const versionPathRelative = `${visualMaterializationVersionsDirectory}/v${versionNumber}.json`;
      const version: VisualMaterializationVersion = {
        version: versionNumber,
        hash: candidateHash,
        artifactRef: versionPathRelative,
        active: true,
        createdAt: timestamp,
        updatedAt: timestamp
      };
      const priorHistory = (previous?.versionHistory ?? []).map((entry) => ({ ...entry, active: false }));
      const materialization: VisualMaterializationFile = {
        ...validation.materialization,
        version,
        versionHistory: [...priorHistory, version],
        updatedAt: timestamp
      };
      const versionPath = join(located.projectPath, versionPathRelative);
      const restoreRaw = active.status === "current" ? activeRaw : previous === undefined ? undefined : serializeVisualMaterialization(previous);
      try {
        await atomicWrite(versionPath, serializeVisualMaterialization(materialization));
        await atomicWrite(activePath, serializeVisualMaterialization(materialization));
        await register(dependencies, input.projectId, versionNumber);
        return { status: "saved", materialization };
      } catch {
        if (restoreRaw === undefined) await rm(activePath, { force: true });
        else await atomicWrite(activePath, restoreRaw);
        await rm(versionPath, { force: true });
        const issues: VisualMaterializationIssue[] = [{
          code: "persistence-failed",
          message: "Visual materialization could not be persisted and registered; the previous valid active state was preserved.",
          recovery: "retry-materialization-save"
        }];
        await recordFailedAttempt(
          located.projectPath,
          dependencies.createAttemptId(),
          timestamp,
          input.materialization,
          issues,
          previousValidVersion
        );
        return { status: "failed", issues, ...(previousValidVersion === undefined ? {} : { previousValidVersion }) };
      }
    },

    async read(input) {
      const located = await dependencies.projectLocator.resolve(input);
      if (located.status === "not-found") return { status: "missing" };
      return parseStored(await readOptional(join(located.projectPath, visualMaterializationActivePath)));
    }
  };
}

async function register(
  dependencies: VisualMaterializationPersistenceDependencies,
  projectId: string,
  version: number
): Promise<void> {
  await dependencies.registry.registerActive({
    projectId,
    artifactId: visualMaterializationArtifactId,
    path: visualMaterializationActivePath,
    type: visualMaterializationArtifactType,
    version
  });
}

function parseStored(raw: string | undefined): ReadPersistedVisualMaterializationResult {
  if (raw === undefined) return { status: "missing" };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { status: "invalid", issues: [{ code: "malformed-field", field: visualMaterializationActivePath, message: "Active visual materialization must contain valid JSON" }] };
  }
  const validation = validateVisualMaterialization(parsed);
  if (!validation.valid) return { status: "invalid", issues: validation.issues };
  if (validation.materialization.version === undefined) {
    return { status: "invalid", issues: [{ code: "malformed-field", field: "version", message: "Persisted visual materialization requires version metadata" }] };
  }
  const actualHash = hashVisualMaterialization(validation.materialization);
  if (validation.materialization.version.hash !== actualHash) {
    return {
      status: "invalid",
      issues: [{
        code: "materialization-hash-mismatch",
        field: "version.hash",
        expectedHash: validation.materialization.version.hash,
        actualHash,
        message: "Persisted visual materialization content differs from its recorded hash",
        recovery: "rematerialize-current-storyboard"
      }]
    };
  }
  return { status: "current", materialization: validation.materialization };
}

async function readLatestValidVersion(projectPath: string): Promise<VisualMaterializationFile | undefined> {
  const directory = join(projectPath, visualMaterializationVersionsDirectory);
  let names: string[];
  try {
    names = await readdir(directory);
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") return undefined;
    throw error;
  }
  const ordered = names
    .map((name) => ({ name, version: /^v([1-9][0-9]*)\.json$/u.exec(name)?.[1] }))
    .filter((entry): entry is { name: string; version: string } => entry.version !== undefined)
    .sort((left, right) => Number(right.version) - Number(left.version));
  for (const entry of ordered) {
    const parsed = parseStored(await readOptional(join(directory, entry.name)));
    if (parsed.status === "current") return parsed.materialization;
  }
  return undefined;
}

async function atomicWrite(path: string, contents: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const partial = `${path}.partial`;
  await writeFile(partial, contents, "utf8");
  await rename(partial, path);
}

async function recordFailedAttempt(
  projectPath: string,
  attemptId: string,
  attemptedAt: string,
  materialization: VisualMaterializationFile,
  issues: readonly VisualMaterializationIssue[],
  previousValidVersion?: VisualMaterializationVersion
): Promise<void> {
  const record = { attemptId, attemptedAt, materialization, issues, ...(previousValidVersion === undefined ? {} : { previousValidVersion }) };
  await atomicWrite(
    join(projectPath, visualMaterializationFailedAttemptsDirectory, `${attemptId}.json`),
    `${JSON.stringify(record, null, 2)}\n`
  );
}

async function readOptional(path: string): Promise<string | undefined> {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") return undefined;
    throw error;
  }
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
