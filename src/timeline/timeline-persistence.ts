/**
 * Owns atomic timeline active/version persistence, failed-attempt evidence,
 * manifest authority callbacks, and stale markers. It does not locate projects
 * itself, validate semantic coverage, generate timelines, or construct a
 * workspace service.
 */
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import {
  productionTimelineActivePath,
  productionTimelineArtifactId,
  productionTimelineArtifactType,
  productionTimelineFailedAttemptsDirectory,
  productionTimelineStalePath,
  productionTimelineVersionsDirectory,
  type ProductionTimelineFile,
  type ProductionTimelineIssue,
  type ProductionTimelineVersion
} from "./index.js";
import { hashProductionTimeline, serializeProductionTimeline, validateProductionTimeline } from "./timeline-state.js";

export interface ProductionTimelineProjectLocator {
  resolve(input: { readonly projectId: string }): Promise<
    | { readonly status: "ready"; readonly projectPath: string }
    | { readonly status: "not-found" }
  >;
}

export interface ProductionTimelineRegistry {
  registerActive(input: {
    readonly projectId: string;
    readonly artifactId: typeof productionTimelineArtifactId;
    readonly path: typeof productionTimelineActivePath;
    readonly type: typeof productionTimelineArtifactType;
    readonly version: number;
  }): Promise<void>;
  unregisterActive(input: { readonly projectId: string; readonly artifactIds: readonly [typeof productionTimelineArtifactId] }): Promise<void>;
}

export interface ProductionTimelinePersistenceDependencies {
  readonly now: () => string;
  readonly createAttemptId: () => string;
  readonly projectLocator: ProductionTimelineProjectLocator;
  readonly registry: ProductionTimelineRegistry;
}

export type SaveProductionTimelineResult =
  | { readonly status: "saved"; readonly timeline: ProductionTimelineFile }
  | { readonly status: "invalid"; readonly issues: readonly ProductionTimelineIssue[]; readonly previousValidVersion?: ProductionTimelineVersion }
  | { readonly status: "not-found" }
  | { readonly status: "failed"; readonly issues: readonly ProductionTimelineIssue[]; readonly previousValidVersion?: ProductionTimelineVersion };

export type ReadPersistedProductionTimelineResult =
  | { readonly status: "current"; readonly timeline: ProductionTimelineFile }
  | { readonly status: "stale"; readonly timeline: ProductionTimelineFile; readonly stale: ProductionTimelineStaleRecord }
  | { readonly status: "missing" }
  | { readonly status: "invalid"; readonly issues: readonly ProductionTimelineIssue[] };

export type ProductionTimelineChangedInput = "script" | "storyboard" | "narration" | "speechTiming" | "captions";

export interface ProductionTimelineStaleRecord {
  readonly schemaVersion: 1;
  readonly changedInput: ProductionTimelineChangedInput;
  readonly previousHash: string;
  readonly currentHash: string;
  readonly invalidatedAt: string;
  readonly version: ProductionTimelineVersion;
}

export type InvalidateProductionTimelineResult =
  | { readonly status: "stale"; readonly version: ProductionTimelineVersion }
  | { readonly status: "missing" }
  | { readonly status: "not-found" }
  | { readonly status: "failed"; readonly issues: readonly ProductionTimelineIssue[] };

export interface ProductionTimelinePersistence {
  save(input: { readonly projectId: string; readonly timeline: ProductionTimelineFile }): Promise<SaveProductionTimelineResult>;
  read(input: { readonly projectId: string }): Promise<ReadPersistedProductionTimelineResult>;
  invalidate(input: {
    readonly projectId: string;
    readonly changedInput: ProductionTimelineChangedInput;
    readonly previousHash: string;
    readonly currentHash: string;
  }): Promise<InvalidateProductionTimelineResult>;
}

/** Creates project-local timeline persistence over injected locator/registry boundaries. */
export function createProductionTimelinePersistence(
  dependencies: ProductionTimelinePersistenceDependencies
): ProductionTimelinePersistence {
  return {
    async save(input) {
      const located = await dependencies.projectLocator.resolve(input);
      if (located.status === "not-found") return { status: "not-found" };
      const activePath = join(located.projectPath, productionTimelineActivePath);
      const previousRaw = await readOptional(activePath);
      const previous = parseTimeline(previousRaw);
      const previousValidVersion = previous?.version;
      const validation = validateProductionTimeline(input.timeline, { ...(previousValidVersion === undefined ? {} : { previousValidVersion }) });
      if (!validation.valid) {
        await recordFailedAttempt(located.projectPath, dependencies.createAttemptId(), dependencies.now(), input.timeline, validation.issues, previousValidVersion);
        return { status: "invalid", issues: validation.issues, ...(previousValidVersion === undefined ? {} : { previousValidVersion }) };
      }

      const timestamp = dependencies.now();
      const versionNumber = (previousValidVersion?.version ?? 0) + 1;
      const version: ProductionTimelineVersion = {
        version: versionNumber,
        hash: hashProductionTimeline(validation.timeline),
        artifactRef: productionTimelineActivePath,
        active: true,
        createdAt: timestamp,
        updatedAt: timestamp
      };
      const priorHistory = (previous?.versionHistory ?? []).map((entry) => ({ ...entry, active: false }));
      const timeline: ProductionTimelineFile = {
        ...validation.timeline,
        version,
        versionHistory: [...priorHistory, version],
        updatedAt: timestamp
      };
      const versionPath = join(located.projectPath, productionTimelineVersionsDirectory, `v${versionNumber}.json`);
      try {
        await atomicWrite(versionPath, serializeProductionTimeline(timeline));
        await atomicWrite(activePath, serializeProductionTimeline(timeline));
        await dependencies.registry.registerActive({
          projectId: input.projectId,
          artifactId: productionTimelineArtifactId,
          path: productionTimelineActivePath,
          type: productionTimelineArtifactType,
          version: versionNumber
        });
        await rm(join(located.projectPath, productionTimelineStalePath), { force: true });
        return { status: "saved", timeline };
      } catch {
        if (previousRaw === undefined) await rm(activePath, { force: true });
        else await atomicWrite(activePath, previousRaw);
        return {
          status: "failed",
          issues: [{ code: "persistence-failed", message: "Production timeline could not be persisted and registered; the previous active timeline was preserved." }],
          ...(previousValidVersion === undefined ? {} : { previousValidVersion })
        };
      }
    },

    async read(input) {
      const located = await dependencies.projectLocator.resolve(input);
      if (located.status === "not-found") return { status: "missing" };
      const raw = await readOptional(join(located.projectPath, productionTimelineActivePath));
      if (raw === undefined) return { status: "missing" };
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return { status: "invalid", issues: [{ code: "malformed-field", field: productionTimelineActivePath, message: "Active production timeline must contain valid JSON." }] };
      }
      const validation = validateProductionTimeline(parsed);
      if (!validation.valid) return { status: "invalid", issues: validation.issues };
      const staleRaw = await readOptional(join(located.projectPath, productionTimelineStalePath));
      if (staleRaw !== undefined) {
        try {
          return { status: "stale", timeline: validation.timeline, stale: JSON.parse(staleRaw) as ProductionTimelineStaleRecord };
        } catch {
          return { status: "invalid", issues: [{ code: "malformed-field", field: productionTimelineStalePath, message: "Timeline stale marker must contain valid JSON." }] };
        }
      }
      return { status: "current", timeline: validation.timeline };
    },

    async invalidate(input) {
      const located = await dependencies.projectLocator.resolve(input);
      if (located.status === "not-found") return { status: "not-found" };
      const activeRaw = await readOptional(join(located.projectPath, productionTimelineActivePath));
      const timeline = parseTimeline(activeRaw);
      if (timeline?.version === undefined) return { status: "missing" };
      const stale: ProductionTimelineStaleRecord = {
        schemaVersion: 1,
        changedInput: input.changedInput,
        previousHash: input.previousHash,
        currentHash: input.currentHash,
        invalidatedAt: dependencies.now(),
        version: timeline.version
      };
      try {
        await dependencies.registry.unregisterActive({ projectId: input.projectId, artifactIds: [productionTimelineArtifactId] });
        await atomicWrite(join(located.projectPath, productionTimelineStalePath), `${JSON.stringify(stale, null, 2)}\n`);
        return { status: "stale", version: timeline.version };
      } catch {
        return { status: "failed", issues: [{ code: "persistence-failed", message: "Production timeline could not be marked stale safely." }] };
      }
    }
  };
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
  timeline: ProductionTimelineFile,
  issues: readonly ProductionTimelineIssue[],
  previousValidVersion?: ProductionTimelineVersion
): Promise<void> {
  const record = { attemptId, attemptedAt, timeline, issues, ...(previousValidVersion === undefined ? {} : { previousValidVersion }) };
  await atomicWrite(join(projectPath, productionTimelineFailedAttemptsDirectory, `${attemptId}.json`), `${JSON.stringify(record, null, 2)}\n`);
}

async function readOptional(path: string): Promise<string | undefined> {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") return undefined;
    throw error;
  }
}

function parseTimeline(raw: string | undefined): ProductionTimelineFile | undefined {
  if (raw === undefined) return undefined;
  try {
    const validation = validateProductionTimeline(JSON.parse(raw));
    return validation.valid ? validation.timeline : undefined;
  } catch {
    return undefined;
  }
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
