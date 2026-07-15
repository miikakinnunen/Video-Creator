/**
 * Owns staged immutable render-package metadata and coordinated activation.
 * Package member bytes remain in their inspected project-local roots; this
 * module never rewrites or redundantly copies reviewed composition content.
 */
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import {
  renderPackageArtifactId,
  renderPackageArtifactType,
  type ActivateRenderPackageResult,
  type RenderPackageFailedAttempt,
  type RenderPackageIdentity,
  type RenderPackageIssue,
  type RenderPackageManifest,
  type RenderPackagePersistence,
  type RenderPackagePersistenceDependencies,
  type RenderPackageRegistryRegistration,
  type RenderPackageStateResult
} from "./index.js";
import { hashRenderPackageManifest } from "./render-package-hashing.js";
import { validateRenderPackageManifest } from "./render-package-manifest.js";

const packageArtifactsRoot = "artifacts/render-packages";
const versionsDirectory = `${packageArtifactsRoot}/versions`;
const stagingDirectory = `${packageArtifactsRoot}/staging`;
const failedAttemptsDirectory = `${packageArtifactsRoot}/failed-attempts`;
const activePointerPath = `${packageArtifactsRoot}/active.json`;

interface ActivePointer {
  readonly schemaVersion: 1;
  readonly identity: RenderPackageIdentity;
  readonly manifestPath: string;
  readonly activatedAt: string;
}

interface PersistedFailedAttempt extends RenderPackageFailedAttempt {
  readonly previousActive?: RenderPackageIdentity;
}

/** Creates project-local persistence with active-pointer-last publication. */
export function createRenderPackagePersistence(
  dependencies: RenderPackagePersistenceDependencies
): RenderPackagePersistence {
  return {
    async activate(input) {
      const located = await dependencies.projectLocator.resolve({ projectId: input.projectId });
      if (located.status === "not-found") return { status: "not-found", projectId: input.projectId };

      const projectPath = located.projectPath;
      const attemptId = dependencies.createAttemptId();
      const attemptedAt = dependencies.now();
      const active = await readActivePointer(projectPath);
      const previousActive = active?.identity;
      const structural = validateRenderPackageManifest(input.manifest);
      if (!structural.valid) {
        return recordRejectedCandidate(
          projectPath,
          attemptId,
          attemptedAt,
          structural.issues,
          input.candidateRef ?? input.manifest.packageRoot,
          previousActive,
          "invalid"
        );
      }
      if (input.manifest.projectId !== input.projectId) {
        return recordRejectedCandidate(
          projectPath,
          attemptId,
          attemptedAt,
          [issue("malformed-field", "Candidate projectId does not match the requested project", "projectId")],
          input.candidateRef ?? input.manifest.packageRoot,
          previousActive,
          "invalid"
        );
      }
      const computedHash = hashRenderPackageManifest(input.manifest);
      if (computedHash !== input.manifest.packageHash) {
        return recordRejectedCandidate(
          projectPath,
          attemptId,
          attemptedAt,
          [
            {
              code: "package-hash-mismatch",
              field: "packageHash",
              message: "Declared package hash does not match the canonical semantic package content",
              recovery: "regenerate-render-package",
              expectedIdentity: computedHash,
              actualIdentity: input.manifest.packageHash
            }
          ],
          input.candidateRef ?? input.manifest.packageRoot,
          previousActive,
          "invalid"
        );
      }

      const stagedDirectory = join(projectPath, stagingDirectory, attemptId);
      const stagedManifestPath = join(stagedDirectory, "manifest.json");
      try {
        await dependencies.activationCheckpoint?.("stage");
        await atomicWrite(stagedManifestPath, serialize(input.manifest));
      } catch (error) {
        return recordRejectedCandidate(
          projectPath,
          attemptId,
          attemptedAt,
          [persistenceIssue("package-persistence-failed", "Render-package candidate metadata could not be staged", error)],
          input.candidateRef ?? input.manifest.packageRoot,
          previousActive,
          "failed"
        );
      }

      const memberValidation = await dependencies.memberValidator.validate({
        projectPath,
        manifest: input.manifest
      });
      if (!memberValidation.valid) {
        await rm(stagedDirectory, { recursive: true, force: true });
        return recordRejectedCandidate(
          projectPath,
          attemptId,
          attemptedAt,
          memberValidation.issues,
          input.candidateRef ?? input.manifest.packageRoot,
          previousActive,
          "invalid"
        );
      }

      const identity = identityOf(input.manifest);
      if (sameIdentity(active?.identity, identity)) {
        await rm(stagedDirectory, { recursive: true, force: true });
        return { status: "idempotent", identity };
      }

      const versionManifestRef = versionManifestPath(identity.packageVersion);
      const versionDirectory = dirname(join(projectPath, versionManifestRef));
      if (await readOptional(join(projectPath, versionManifestRef)) !== undefined) {
        await rm(stagedDirectory, { recursive: true, force: true });
        return recordRejectedCandidate(
          projectPath,
          attemptId,
          attemptedAt,
          [
            {
              code: "package-version-conflict",
              field: "packageVersion",
              message: `Package version ${identity.packageVersion} is already immutable and cannot be replaced`,
              recovery: "regenerate-render-package",
              expectedIdentity: String(identity.packageVersion),
              actualIdentity: identity.packageHash
            }
          ],
          input.candidateRef ?? input.manifest.packageRoot,
          previousActive,
          "invalid"
        );
      }

      try {
        await dependencies.activationCheckpoint?.("promote");
        await mkdir(dirname(versionDirectory), { recursive: true });
        await rename(stagedDirectory, versionDirectory);
      } catch (error) {
        await rm(stagedDirectory, { recursive: true, force: true });
        return recordRejectedCandidate(
          projectPath,
          attemptId,
          attemptedAt,
          [persistenceIssue("package-persistence-failed", "Staged render-package metadata could not be promoted", error)],
          input.candidateRef ?? input.manifest.packageRoot,
          previousActive,
          "failed"
        );
      }

      const registration = registrationOf(identity, versionManifestRef);
      const previousRegistration = active === undefined ? undefined : registrationOf(active.identity, active.manifestPath);
      try {
        await dependencies.registry.registerActive(registration);
      } catch (error) {
        await compensate(dependencies, projectPath, versionDirectory, input.projectId, previousRegistration);
        return recordRejectedCandidate(
          projectPath,
          attemptId,
          attemptedAt,
          [persistenceIssue("package-registration-failed", "Render-package workspace registration failed", error)],
          input.candidateRef ?? input.manifest.packageRoot,
          previousActive,
          "failed"
        );
      }

      const pointer: ActivePointer = {
        schemaVersion: 1,
        identity,
        manifestPath: versionManifestRef,
        activatedAt: dependencies.now()
      };
      try {
        await dependencies.activationCheckpoint?.("publish");
        await atomicWrite(join(projectPath, activePointerPath), serialize(pointer));
      } catch (error) {
        await compensate(dependencies, projectPath, versionDirectory, input.projectId, previousRegistration);
        return recordRejectedCandidate(
          projectPath,
          attemptId,
          attemptedAt,
          [persistenceIssue("package-publication-failed", "Render-package active publication failed", error)],
          input.candidateRef ?? input.manifest.packageRoot,
          previousActive,
          "failed"
        );
      }

      return {
        status: "activated",
        identity,
        reusedPackageBytes: true,
        ...(previousActive === undefined ? {} : { previousActive })
      };
    },

    async rollbackActivation(input) {
      const located = await dependencies.projectLocator.resolve({ projectId: input.projectId });
      if (located.status === "not-found") return { status: "not-found", projectId: input.projectId };
      const active = await readActivePointer(located.projectPath);
      if (!sameIdentity(active?.identity, input.identity)) {
        return { status: "conflict", projectId: input.projectId };
      }

      const previousRegistration = input.previousActive === undefined
        ? undefined
        : registrationOf(input.previousActive, versionManifestPath(input.previousActive.packageVersion));
      await dependencies.registry.restoreActive({
        projectId: input.projectId,
        ...(previousRegistration === undefined ? {} : { previous: previousRegistration })
      });
      if (input.previousActive === undefined) {
        await rm(join(located.projectPath, activePointerPath), { force: true });
      } else {
        const pointer: ActivePointer = {
          schemaVersion: 1,
          identity: input.previousActive,
          manifestPath: versionManifestPath(input.previousActive.packageVersion),
          activatedAt: dependencies.now()
        };
        await atomicWrite(join(located.projectPath, activePointerPath), serialize(pointer));
      }
      await rm(dirname(join(located.projectPath, versionManifestPath(input.identity.packageVersion))), {
        recursive: true,
        force: true
      });
      await recordRejectedCandidate(
        located.projectPath,
        dependencies.createAttemptId(),
        dependencies.now(),
        [{
          code: "package-publication-failed",
          message: input.reason,
          recovery: "inspect-failed-package-attempt"
        }],
        "agent-handoff-result-publication",
        input.previousActive,
        "failed"
      );
      return { status: "rolled-back" };
    },

    async readState(input): Promise<RenderPackageStateResult> {
      const located = await dependencies.projectLocator.resolve(input);
      if (located.status === "not-found") {
        return { status: "missing", projectId: input.projectId, recovery: "import-render-package" };
      }
      const active = await readActivePointer(located.projectPath);
      const failedAttempts = await readFailedAttempts(located.projectPath);
      if (active === undefined) {
        const failedAttempt = failedAttempts.at(-1);
        return failedAttempt === undefined
          ? { status: "missing", projectId: input.projectId, recovery: "import-render-package" }
          : {
              status: "failed",
              projectId: input.projectId,
              previousActive: failedAttempt.previousActive,
              failedAttempt
            };
      }
      const manifest = await readManifest(located.projectPath, active.manifestPath);
      const history = await readHistory(located.projectPath);
      return {
        status: "active",
        identity: active.identity,
        manifest,
        history,
        failedAttempts
      };
    },

    async readVersion(input) {
      const located = await dependencies.projectLocator.resolve(input);
      if (located.status === "not-found") return { status: "not-found", projectId: input.projectId };
      const raw = await readOptional(join(located.projectPath, versionManifestPath(input.packageVersion)));
      if (raw === undefined) return { status: "missing" };
      const validation = validateRenderPackageManifest(JSON.parse(raw));
      if (!validation.valid) return { status: "missing" };
      return { status: "found", identity: identityOf(validation.manifest), manifest: validation.manifest };
    }
  };
}

async function compensate(
  dependencies: RenderPackagePersistenceDependencies,
  projectPath: string,
  promotedDirectory: string,
  projectId: string,
  previous: RenderPackageRegistryRegistration | undefined
): Promise<void> {
  try {
    await dependencies.registry.restoreActive({ projectId, ...(previous === undefined ? {} : { previous }) });
  } finally {
    await rm(promotedDirectory, { recursive: true, force: true });
  }
}

async function recordRejectedCandidate(
  projectPath: string,
  attemptId: string,
  attemptedAt: string,
  issues: readonly RenderPackageIssue[],
  candidateRef: string,
  previousActive: RenderPackageIdentity | undefined,
  status: "invalid" | "failed"
): Promise<Extract<ActivateRenderPackageResult, { readonly status: "invalid" | "failed" }>> {
  const failedAttempt: PersistedFailedAttempt = {
    attemptId,
    attemptedAt,
    candidateRef,
    issues,
    ...(previousActive === undefined ? {} : { previousActive })
  };
  await atomicWrite(join(projectPath, failedAttemptsDirectory, `${attemptId}.json`), serialize(failedAttempt));
  return {
    status,
    issues,
    failedAttempt,
    ...(previousActive === undefined ? {} : { previousActive })
  };
}

async function readActivePointer(projectPath: string): Promise<ActivePointer | undefined> {
  const raw = await readOptional(join(projectPath, activePointerPath));
  return raw === undefined ? undefined : (JSON.parse(raw) as ActivePointer);
}

async function readManifest(projectPath: string, manifestPath: string): Promise<RenderPackageManifest> {
  const validation = validateRenderPackageManifest(JSON.parse(await readFile(join(projectPath, manifestPath), "utf8")));
  if (!validation.valid) throw new Error("Persisted render-package manifest is invalid");
  return validation.manifest;
}

async function readHistory(projectPath: string): Promise<readonly RenderPackageIdentity[]> {
  const root = join(projectPath, versionsDirectory);
  let entries: string[];
  try {
    entries = await readdir(root);
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") return [];
    throw error;
  }
  const identities: RenderPackageIdentity[] = [];
  for (const entry of entries.sort((left, right) => versionNumber(left) - versionNumber(right))) {
    const raw = await readOptional(join(root, entry, "manifest.json"));
    if (raw === undefined) continue;
    const validation = validateRenderPackageManifest(JSON.parse(raw));
    if (validation.valid) identities.push(identityOf(validation.manifest));
  }
  return identities;
}

async function readFailedAttempts(projectPath: string): Promise<readonly PersistedFailedAttempt[]> {
  const root = join(projectPath, failedAttemptsDirectory);
  let entries: string[];
  try {
    entries = await readdir(root);
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") return [];
    throw error;
  }
  const attempts = await Promise.all(
    entries.filter((entry) => entry.endsWith(".json")).map(async (entry) => JSON.parse(await readFile(join(root, entry), "utf8")) as PersistedFailedAttempt)
  );
  return attempts.sort((left, right) => left.attemptedAt.localeCompare(right.attemptedAt) || left.attemptId.localeCompare(right.attemptId));
}

function registrationOf(identity: RenderPackageIdentity, manifestPath: string): RenderPackageRegistryRegistration {
  return {
    ...identity,
    artifactId: renderPackageArtifactId,
    artifactType: renderPackageArtifactType,
    manifestPath
  };
}

function identityOf(manifest: RenderPackageManifest): RenderPackageIdentity {
  return {
    projectId: manifest.projectId,
    packageId: manifest.packageId,
    packageVersion: manifest.packageVersion,
    packageHash: manifest.packageHash
  };
}

function sameIdentity(left: RenderPackageIdentity | undefined, right: RenderPackageIdentity): boolean {
  return left?.projectId === right.projectId && left.packageId === right.packageId &&
    left.packageVersion === right.packageVersion && left.packageHash === right.packageHash;
}

function versionManifestPath(version: number): string {
  return `${versionsDirectory}/v${version}/manifest.json`;
}

function versionNumber(entry: string): number {
  const value = Number(entry.replace(/^v/u, ""));
  return Number.isFinite(value) ? value : Number.MAX_SAFE_INTEGER;
}

function issue(code: RenderPackageIssue["code"], message: string, field?: string): RenderPackageIssue {
  return {
    code,
    message,
    recovery: "repair-render-package-manifest",
    ...(field === undefined ? {} : { field })
  };
}

function persistenceIssue(
  code: "package-persistence-failed" | "package-registration-failed" | "package-publication-failed",
  message: string,
  error: unknown
): RenderPackageIssue {
  return {
    code,
    message: `${message}: ${error instanceof Error ? error.message : String(error)}`,
    recovery: "inspect-failed-package-attempt"
  };
}

async function atomicWrite(path: string, contents: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const partial = `${path}.partial`;
  await writeFile(partial, contents, "utf8");
  await rename(partial, path);
}

async function readOptional(path: string): Promise<string | undefined> {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") return undefined;
    throw error;
  }
}

function serialize(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
