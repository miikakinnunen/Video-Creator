/**
 * Owns renderer attempt state beneath one resolved project. It atomically
 * replaces lifecycle/index JSON and appends logs, while keeping all filesystem
 * paths private behind the RenderAttemptRepository boundary.
 */
import { appendFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import {
  renderActiveAttemptStatuses,
  renderAttemptStatuses,
  renderSchemaVersion,
  type RenderAttemptSummary,
  type RenderIssue,
  type RenderLogEntry,
  type RenderProjectInput
} from "./index.js";
import type {
  ReadRenderAttemptRepositoryResult,
  RenderAttemptRepository
} from "./render-attempt-repository.js";

const attemptsRoot = "artifacts/render/attempts";
const attemptsIndexPath = `${attemptsRoot}/index.json`;

interface PersistedAttemptState {
  readonly schemaVersion: typeof renderSchemaVersion;
  readonly projectId: string;
  readonly attempt: RenderAttemptSummary;
}

interface PersistedAttemptIndex {
  readonly schemaVersion: typeof renderSchemaVersion;
  readonly currentAttemptId: string;
  readonly attemptIds: readonly string[];
}

/** Resolves one project without exposing workspace implementation details. */
export interface RenderAttemptProjectLocator {
  resolveProjectPath(input: RenderProjectInput): Promise<string | undefined>;
}

/** Dependencies for project-local durable attempt persistence. */
export interface ProjectLocalRenderAttemptRepositoryDependencies {
  readonly projectLocator: RenderAttemptProjectLocator;
}

/** Creates the durable project-local attempt repository. */
export function createProjectLocalRenderAttemptRepository(
  dependencies: ProjectLocalRenderAttemptRepositoryDependencies
): RenderAttemptRepository {
  const projectMutationLocks = new Map<string, Promise<void>>();
  return {
    async createAttempt(input) {
      return withProjectMutationLock(projectMutationLocks, input.projectId, async () => {
        const projectPath = await dependencies.projectLocator.resolveProjectPath(input);
        if (projectPath === undefined) return { status: "recovery", issue: missingProjectIssue(input.projectId) };
        const current = await readCurrentAt(projectPath, input.projectId);
        if (current.status === "available" && isActive(current.attempt)) {
          return { status: "active-attempt", attempt: current.attempt };
        }
        if (current.status === "recovery") return current;

        const safeAttempt = sanitizeAttempt(input.attempt);
        await writeAttempt(projectPath, input.projectId, safeAttempt);
        const existingIndex = await readIndex(projectPath);
        const attemptIds = [
          input.attempt.attemptId,
          ...(existingIndex?.attemptIds ?? []).filter((attemptId) => attemptId !== input.attempt.attemptId)
        ];
        await atomicWrite(join(projectPath, attemptsIndexPath), serialize({
          schemaVersion: renderSchemaVersion,
          currentAttemptId: input.attempt.attemptId,
          attemptIds
        } satisfies PersistedAttemptIndex));
        return { status: "created", attempt: safeAttempt };
      });
    },

    async readCurrent(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath(input);
      if (projectPath === undefined) return { status: "recovery", issue: missingProjectIssue(input.projectId) };
      return readCurrentAt(projectPath, input.projectId);
    },

    async readAttempt(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath(input);
      if (projectPath === undefined) return { status: "recovery", issue: missingProjectIssue(input.projectId) };
      return readAttemptAt(projectPath, input.projectId, input.attemptId);
    },

    async listAttempts(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath(input);
      if (projectPath === undefined) return [];
      const index = await readIndex(projectPath);
      if (index === undefined) return [];
      const attempts: RenderAttemptSummary[] = [];
      for (const attemptId of index.attemptIds) {
        const result = await readAttemptAt(projectPath, input.projectId, attemptId);
        if (result.status === "available") attempts.push(result.attempt);
      }
      return attempts;
    },

    async claimAttempt(input) {
      return withProjectMutationLock(projectMutationLocks, input.projectId, async () => {
        const current = await this.readAttempt(input);
        if (current.status === "recovery") return current;
        if (current.status === "none") return { status: "not-claimable" };
        if (current.attempt.runtimeOwner !== undefined) return { status: "already-claimed", attempt: current.attempt };
        if (current.attempt.status !== input.expectedStatus || !isActive(current.attempt)) {
          return { status: "not-claimable", attempt: current.attempt };
        }
        const claimed = { ...current.attempt, runtimeOwner: input.owner };
        const transitioned = await this.transitionAttempt({
          projectId: input.projectId,
          attemptId: input.attemptId,
          expectedStatuses: [input.expectedStatus],
          attempt: claimed
        });
        if (transitioned.status === "recovery") return transitioned;
        if (transitioned.status !== "available" || transitioned.attempt.runtimeOwner?.ownerId !== input.owner.ownerId) {
          return { status: "not-claimable", ...(transitioned.status === "available" ? { attempt: transitioned.attempt } : {}) };
        }
        return { status: "claimed", attempt: transitioned.attempt };
      });
    },

    async transitionAttempt(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath(input);
      if (projectPath === undefined) return { status: "recovery", issue: missingProjectIssue(input.projectId) };
      const current = await readAttemptAt(projectPath, input.projectId, input.attemptId);
      if (current.status !== "available") return current;
      if (!input.expectedStatuses.includes(current.attempt.status)) return current;
      if (input.attempt.attemptId !== input.attemptId) {
        return { status: "recovery", issue: corruptIssue("Attempt transition changed the durable attempt identity.") };
      }
      const safeAttempt = sanitizeAttempt(input.attempt);
      await writeAttempt(projectPath, input.projectId, safeAttempt);
      return { status: "available", attempt: safeAttempt };
    },

    async appendLog(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath(input);
      if (projectPath === undefined) throw new Error(`Render project ${input.projectId} was not found.`);
      const path = logPath(projectPath, input.attemptId);
      await mkdir(dirname(path), { recursive: true });
      await appendFile(path, `${JSON.stringify(input.entry)}\n`, "utf8");
    },

    async readLogs(input) {
      const projectPath = await dependencies.projectLocator.resolveProjectPath(input);
      if (projectPath === undefined) return [];
      const raw = await readOptional(logPath(projectPath, input.attemptId));
      if (raw === undefined || raw.trim() === "") return [];
      return raw.trimEnd().split("\n").map((line) => JSON.parse(line) as RenderLogEntry);
    }
  };
}

async function readCurrentAt(projectPath: string, projectId: string): Promise<ReadRenderAttemptRepositoryResult> {
  let index: PersistedAttemptIndex | undefined;
  try {
    index = await readIndex(projectPath);
  } catch (error) {
    return { status: "recovery", issue: corruptIssue(errorMessage(error)) };
  }
  if (index === undefined) return { status: "none" };
  return readAttemptAt(projectPath, projectId, index.currentAttemptId);
}

async function readAttemptAt(
  projectPath: string,
  projectId: string,
  attemptId: string
): Promise<ReadRenderAttemptRepositoryResult> {
  const raw = await readOptional(statePath(projectPath, attemptId));
  if (raw === undefined) {
    const partial = await readOptional(`${statePath(projectPath, attemptId)}.partial`);
    return partial === undefined
      ? { status: "none" }
      : { status: "recovery", attemptId, issue: corruptIssue(`Attempt ${attemptId} has an incomplete state write.`) };
  }
  try {
    const state = JSON.parse(raw) as Partial<PersistedAttemptState>;
    if (state.schemaVersion !== renderSchemaVersion || state.projectId !== projectId || !validAttempt(state.attempt, attemptId)) {
      return { status: "recovery", attemptId, issue: corruptIssue(`Attempt ${attemptId} has invalid durable state.`) };
    }
    return { status: "available", attempt: state.attempt };
  } catch (error) {
    return { status: "recovery", attemptId, issue: corruptIssue(errorMessage(error)) };
  }
}

async function readIndex(projectPath: string): Promise<PersistedAttemptIndex | undefined> {
  const path = join(projectPath, attemptsIndexPath);
  const raw = await readOptional(path);
  if (raw === undefined) {
    if (await readOptional(`${path}.partial`) !== undefined) throw new Error("Render attempt index has an incomplete write.");
    return undefined;
  }
  const value = JSON.parse(raw) as Partial<PersistedAttemptIndex>;
  if (value.schemaVersion !== renderSchemaVersion || typeof value.currentAttemptId !== "string" ||
      !Array.isArray(value.attemptIds) || !value.attemptIds.every((attemptId) => typeof attemptId === "string")) {
    throw new Error("Render attempt index is invalid.");
  }
  return value as PersistedAttemptIndex;
}

async function writeAttempt(projectPath: string, projectId: string, attempt: RenderAttemptSummary): Promise<void> {
  const state: PersistedAttemptState = { schemaVersion: renderSchemaVersion, projectId, attempt };
  await atomicWrite(statePath(projectPath, attempt.attemptId), serialize(state));
}

function sanitizeAttempt(attempt: RenderAttemptSummary): RenderAttemptSummary {
  if (attempt.renderPackage === undefined) return attempt;
  return {
    ...attempt,
    renderPackage: {
      ...attempt.renderPackage,
      memberValidation: {
        status: "valid",
        members: attempt.renderPackage.memberValidation.members.map((member) => ({
          path: member.path,
          byteSize: member.byteSize,
          contentHash: member.contentHash
        }))
      }
    }
  };
}

function validAttempt(value: unknown, expectedAttemptId: string): value is RenderAttemptSummary {
  if (typeof value !== "object" || value === null) return false;
  const attempt = value as Partial<RenderAttemptSummary>;
  return attempt.attemptId === expectedAttemptId &&
    typeof attempt.status === "string" &&
    (renderAttemptStatuses as readonly string[]).includes(attempt.status);
}

function isActive(attempt: RenderAttemptSummary): boolean {
  return (renderActiveAttemptStatuses as readonly string[]).includes(attempt.status);
}

function statePath(projectPath: string, attemptId: string): string {
  return join(projectPath, attemptsRoot, encodeURIComponent(attemptId), "state.json");
}

function logPath(projectPath: string, attemptId: string): string {
  return join(projectPath, attemptsRoot, encodeURIComponent(attemptId), "logs.jsonl");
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

function missingProjectIssue(projectId: string): RenderIssue {
  return {
    code: "corrupt-render-attempt",
    severity: "blocking",
    message: `Render project ${projectId} could not be resolved for durable attempt storage.`
  };
}

function corruptIssue(detail: string): RenderIssue {
  return {
    code: "corrupt-render-attempt",
    severity: "blocking",
    message: `Durable render attempt state could not be read safely: ${detail}`
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function serialize(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}

async function withProjectMutationLock<T>(
  locks: Map<string, Promise<void>>,
  projectId: string,
  operation: () => Promise<T>
): Promise<T> {
  const previous = locks.get(projectId) ?? Promise.resolve();
  let release = (): void => {};
  const gate = new Promise<void>((resolve) => { release = resolve; });
  const queued = previous.then(() => gate);
  locks.set(projectId, queued);
  await previous;
  try {
    return await operation();
  } finally {
    release();
    if (locks.get(projectId) === queued) locks.delete(projectId);
  }
}
