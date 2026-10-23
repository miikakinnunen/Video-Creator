import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { pacingAudioArtifacts } from "./pacing-artifacts.js";
import { hashText } from "../schemas/manifest-serialization.js";
/** One recoverable active timeline/caption/media set. Source narration state stays source-clock. */
import { createHash } from "node:crypto";
import { readdir, rm } from "node:fs/promises";
import { join, relative } from "node:path";
import {
  containedProjectFile,
  readContainedProjectFile,
} from "../filesystem/contained-project-files.js";
import {
  observeProjectDocumentWrites,
  withoutProjectDocumentObserver,
  writeProjectDocument,
} from "../filesystem/project-document-write.js";
import {
  createProjectVisualMutationCoordinator,
  type ProjectVisualMutationCoordinator,
} from "../visual-materialization/project-visual-mutation-coordinator.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import { validateProjectManifest } from "../schemas/manifest.js";
import {
  hashProductionTimeline,
  serializeProductionTimeline,
  validateProductionTimeline,
} from "./timeline-state.js";
import type {
  ProductionTimelineCaptionIdentity,
  ProductionTimelineFile,
  ProductionTimelineIssue,
} from "./index.js";
import {
  productionTimelineActivePath,
  productionTimelineStalePath,
} from "./index.js";
import type { PacedCaptionCue } from "./pacing-captions.js";

type Exports = {
  readonly richJson: string;
  readonly srt: string;
  readonly vtt: string;
};
export const pacingTransactionsPath =
  "artifacts/production-timeline/transactions";
export type PacingPublicationFaultPoint =
  "after-staging" | "after-timeline-write" | "after-registration";
export interface PacingSuccessorPublicationDependencies {
  readonly workspace: Pick<WorkspaceService, "registerArtifact">;
  readonly now: () => string;
  readonly createId: () => string;
  readonly mutations?: ProjectVisualMutationCoordinator;
  readonly fault?: (point: PacingPublicationFaultPoint) => Promise<void>;
}
export interface PublishPacingSuccessorInput {
  readonly projectId: string;
  readonly projectPath: string;
  readonly timeline: ProductionTimelineFile;
  readonly exports: Exports;
  readonly verifyCurrent: () => Promise<boolean>;
}
export type PacingPublicationBlocked = {
  readonly status: "blocked";
  readonly issues: readonly ProductionTimelineIssue[];
};
export type PublishPacingSuccessorResult =
  | { readonly status: "published"; readonly timeline: ProductionTimelineFile }
  | PacingPublicationBlocked;
export type InspectPacingSuccessorResult =
  | {
      readonly status: "ready";
      readonly timeline: ProductionTimelineFile;
      readonly cues: readonly PacedCaptionCue[];
    }
  | { readonly status: "missing" }
  | PacingPublicationBlocked;
export interface PacingSuccessorPublication {
  publish(
    input: PublishPacingSuccessorInput,
  ): Promise<PublishPacingSuccessorResult>;
  inspect(input: {
    readonly projectPath: string;
    readonly projectId: string;
  }): Promise<InspectPacingSuccessorResult>;
  recover(input: {
    readonly projectPath: string;
  }): Promise<{ readonly status: "recovered" } | PacingPublicationBlocked>;
}
interface Document {
  path: string;
  original: string | null;
  originalHash: string;
  allowed: string[];
}
interface Journal {
  schemaVersion: 1;
  id: string;
  projectId: string;
  status: "pending" | "committed" | "rolled-back";
  documents: Document[];
  partials: string[];
}
const identity = (bytes: Buffer | string | undefined) =>
  bytes === undefined
    ? "absent"
    : `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
const blocked = (
  message = "Pacing activation/recovery is incomplete. Preserve journals and newer documents; restore writable storage and registration access, resolve conflicting state, then retry timeline generation.",
): PacingPublicationBlocked => ({
  status: "blocked",
  issues: [{ code: "pacing-publication-failed", message }],
});
/** Content addressing means every active export set belongs to exactly one frozen caption byte set. */
export function pacingCaptionIdentity(
  exports: Exports,
): ProductionTimelineCaptionIdentity {
  const key = identity(
    JSON.stringify([exports.richJson, exports.srt, exports.vtt]),
  ).slice(7);
  const base = `artifacts/production-timeline/captions/${key}/subtitles`;
  return {
    richJsonArtifactRef: `${base}.json`,
    srtArtifactRef: `${base}.srt`,
    vttArtifactRef: `${base}.vtt`,
    cueSetHash: identity(JSON.stringify(JSON.parse(exports.richJson).cues)),
  };
}
export function createPacingSuccessorPublication(
  dependencies: PacingSuccessorPublicationDependencies,
): PacingSuccessorPublication {
  const mutations =
    dependencies.mutations ?? createProjectVisualMutationCoordinator();
  async function journals(
    root: string,
  ): Promise<{ path: string; journal: Journal }[]> {
    const path = await containedProjectFile(
      root,
      `${pacingTransactionsPath}/entry`,
    );
    let entries: string[];
    try {
      entries = await readdir(join(path, ".."));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw error;
    }
    return Promise.all(
      entries.map(async (id) => {
        if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error("Unsafe journal ID");
        const path = `${pacingTransactionsPath}/${id}/journal.json`;
        const raw = await readContainedProjectFile(root, path);
        if (!raw) throw new Error("Missing journal");
        const journal = JSON.parse(raw.toString("utf8")) as Journal;
        validateJournal(journal);
        if (journal.id !== id) throw new Error("Journal identity mismatch");
        return { path, journal };
      }),
    );
  }
  const persistJournal = async (root: string, path: string, journal: Journal) =>
    withoutProjectDocumentObserver(async () =>
      writeProjectDocument(
        await containedProjectFile(root, path, true),
        `${JSON.stringify(journal, null, 2)}\n`,
      ),
    );
  async function clean(root: string, journal: Journal) {
    for (const partial of journal.partials)
      await rm(await containedProjectFile(root, partial), { force: true });
  }
  async function restore(root: string, journal: Journal) {
    for (const doc of journal.documents) {
      const current = identity(await readContainedProjectFile(root, doc.path));
      if (current !== doc.originalHash && !doc.allowed.includes(current))
        throw new Error("Divergent newer document");
    }
    for (const doc of journal.documents) {
      const path = await containedProjectFile(root, doc.path, true);
      if (doc.original === null) await rm(path, { force: true });
      else
        await withoutProjectDocumentObserver(() =>
          writeProjectDocument(path, Buffer.from(doc.original!, "base64")),
        );
    }
    await clean(root, journal);
  }
  async function recoverPending(root: string) {
    for (const { path, journal } of await journals(root)) {
      if (journal.status === "pending") {
        await restore(root, journal);
        journal.status = "rolled-back";
        await persistJournal(root, path, journal);
      }
      await clean(root, journal);
    }
  }
  async function inspect(input: {
    projectPath: string;
    projectId: string;
  }, requireChunkRegistrations = true): Promise<InspectPacingSuccessorResult> {
    try {
      if (
        (await journals(input.projectPath)).some(
          (j) => j.journal.status === "pending",
        )
      )
        return blocked();
      const raw = await readContainedProjectFile(
        input.projectPath,
        productionTimelineActivePath,
      );
      if (!raw) return { status: "missing" };
      const parsed = validateProductionTimeline(
        JSON.parse(raw.toString("utf8")),
      );
      if (!parsed.valid) return { status: "blocked", issues: parsed.issues };
      const timeline = parsed.timeline;
      const plan = timeline.pacing;
      if (
        timeline.projectId !== input.projectId ||
        !plan?.productionCaptions ||
        plan.sourceRanges.some((r) => !r.derivedMedia)
      )
        return blocked(
          "The active timeline has no complete paced media/caption successor. Generate the timeline from current source inputs.",
        );
      const manifestRaw = await readContainedProjectFile(
        input.projectPath,
        "project.json",
      );
      const manifest =
        manifestRaw &&
        validateProjectManifest(JSON.parse(manifestRaw.toString("utf8")));
      if (
        !manifest ||
        !manifest.valid ||
        manifest.manifest.projectId !== input.projectId
      )
        return blocked();
      const refs = plan.productionCaptions;
      const [rich, srt, vtt] = await Promise.all(
        [
          refs.richJsonArtifactRef,
          refs.srtArtifactRef,
          refs.vttArtifactRef,
        ].map((p) => readContainedProjectFile(input.projectPath, p)),
      );
      if (!rich || !srt || !vtt)
        return blocked(
          "Paced caption media is missing. Restore the frozen files or regenerate the timeline.",
        );
      const exports = {
        richJson: rich.toString("utf8"),
        srt: srt.toString("utf8"),
        vtt: vtt.toString("utf8"),
      };
      if (
        canonicalIdentity(pacingCaptionIdentity(exports)) !==
          canonicalIdentity(refs) ||
        canonicalIdentity(timeline.inputs.captions) !== canonicalIdentity(refs)
      )
        return blocked(
          "Paced caption identities changed. Restore the frozen bytes or regenerate the timeline.",
        );
      for (const [id, path] of [
        ["production-timeline", productionTimelineActivePath],
        ["narration-subtitles-rich", refs.richJsonArtifactRef],
        ["narration-subtitles-srt", refs.srtArtifactRef],
        ["narration-subtitles-vtt", refs.vttArtifactRef],
        ...(requireChunkRegistrations ? pacingAudioArtifacts(plan).map(a => [a.artifactId, a.path]) : []),
      ]) {
        const artifact = manifest.manifest.artifacts[id];
        const bytes = await readContainedProjectFile(input.projectPath, path);
        if (
          !artifact ||
          artifact.path !== path ||
          artifact.hash !== (bytes ? hashText(bytes.toString("utf8")) : "")
        )
          return blocked(
            "Pacing registrations do not match the active timeline/exports. Regenerate the coordinated successor.",
          );
      }
      for (const range of plan.sourceRanges) {
        const bytes = await readContainedProjectFile(
          input.projectPath,
          range.derivedMedia!.artifactRef,
        );
        if (identity(bytes) !== range.derivedMedia!.hash)
          return blocked(
            "A paced source chunk is missing or altered. Restore immutable chunk bytes or regenerate the timeline.",
          );
      }
      if (
        (await journals(input.projectPath)).some(
          (j) => j.journal.status === "pending",
        ) ||
        identity(
          await readContainedProjectFile(
            input.projectPath,
            productionTimelineActivePath,
          ),
        ) !== identity(raw) ||
        identity(
          await readContainedProjectFile(input.projectPath, "project.json"),
        ) !== identity(manifestRaw)
      )
        return blocked(
          "Production state changed during inspection. Refresh and retry.",
        );
      return {
        status: "ready",
        timeline,
        cues: JSON.parse(exports.richJson).cues,
      };
    } catch {
      return blocked();
    }
  }
  return {
    inspect,
    async recover(input) {
      try {
        const result = await mutations.run(
          { projectPath: input.projectPath },
          async () => {
            await recoverPending(input.projectPath);
            return { status: "recovered" as const };
          },
        );
        return result.status === "completed"
          ? result.value
          : blocked(result.message);
      } catch {
        return blocked();
      }
    },
    async publish(input) {
      try {
        const result = await mutations.run(
          { projectPath: input.projectPath },
          async (): Promise<PublishPacingSuccessorResult> => {
            await recoverPending(input.projectPath);
            if (!(await input.verifyCurrent()))
              return blocked(
                "Source inputs changed before pacing publication. Refresh and regenerate from current original narration/alignment.",
              );
            const validation = validateProductionTimeline(input.timeline);
            if (!validation.valid)
              return { status: "blocked", issues: validation.issues };
            const refs = pacingCaptionIdentity(input.exports);
            if (
              !input.timeline.pacing ||
              canonicalIdentity(input.timeline.inputs.captions) !==
                canonicalIdentity(refs) ||
              canonicalIdentity(input.timeline.pacing.productionCaptions) !==
                canonicalIdentity(refs) ||
              input.timeline.pacing.sourceRanges.some((r) => !r.derivedMedia)
            )
              return blocked(
                "Only a complete validated pacing/media/caption set can be published.",
              );
            for (const range of input.timeline.pacing.sourceRanges) {
              if (
                identity(
                  await readContainedProjectFile(
                    input.projectPath,
                    range.derivedMedia!.artifactRef,
                  ),
                ) !== range.derivedMedia!.hash
              )
                return blocked(
                  "Paced source media changed before publication. Restore verified chunks and regenerate.",
                );
            }
            const previousRaw = await readContainedProjectFile(
              input.projectPath,
              productionTimelineActivePath,
            );
            const previous = previousRaw
              ? validateProductionTimeline(
                  JSON.parse(previousRaw.toString("utf8")),
                )
              : undefined;
            if (previous && !previous.valid)
              return { status: "blocked", issues: previous.issues };
            const current = previous?.valid ? previous.timeline : undefined;
            if (
              current &&
              hashProductionTimeline(current) ===
                hashProductionTimeline(input.timeline)
            ) {
              const inspected = await inspect(input);
              if (inspected.status === "ready") return { status: "published", timeline: inspected.timeline };
              // Upgrade old paced successors only after every existing media,
              // caption and timeline check passes. Publication journals the
              // new chunk registrations as part of the project document.
              if ((await inspect(input, false)).status !== "ready") return inspected.status === "blocked" ? inspected : blocked();
            }
            const id = dependencies.createId();
            if (!/^[a-zA-Z0-9_-]+$/.test(id))
              return blocked("Configure a safe unique pacing transaction ID.");
            const path = `${pacingTransactionsPath}/${id}/journal.json`;
            if (await readContainedProjectFile(input.projectPath, path))
              return blocked(
                "Pacing transaction ID already exists. Preserve journals and use a new ID.",
              );
            const timestamp = dependencies.now();
            const number = (current?.version?.version ?? 0) + 1;
            const version = {
              version: number,
              hash: hashProductionTimeline(input.timeline),
              artifactRef: productionTimelineActivePath,
              active: true,
              createdAt: timestamp,
              updatedAt: timestamp,
            };
            const timeline = {
              ...input.timeline,
              version,
              versionHistory: [
                ...(current?.versionHistory ?? []).map((v) => ({
                  ...v,
                  active: false,
                })),
                version,
              ],
              updatedAt: timestamp,
            };
            const paths = [
              "project.json",
              productionTimelineActivePath,
              productionTimelineStalePath,
              `artifacts/production-timeline/versions/v${number}.json`,
            ];
            if (await readContainedProjectFile(input.projectPath, paths[3]))
              return blocked(
                "The next timeline version already exists. Preserve history and resolve the version conflict before retrying.",
              );
            const documents = await Promise.all(
              paths.map(async (path) => {
                const raw = await readContainedProjectFile(
                  input.projectPath,
                  path,
                );
                return {
                  path,
                  original: raw?.toString("base64") ?? null,
                  originalHash: identity(raw),
                  allowed: [] as string[],
                };
              }),
            );
            const journal: Journal = {
              schemaVersion: 1,
              id,
              projectId: input.projectId,
              status: "pending",
              documents,
              partials: [],
            };
            validateJournal(journal);
            await persistJournal(input.projectPath, path, journal);
            try {
              await observeProjectDocumentWrites(
                async (event) => {
                  const target = relative(input.projectPath, event.path);
                  await containedProjectFile(input.projectPath, target, true);
                  const document = journal.documents.find(
                    (d) => d.path === target,
                  );
                  if (document) {
                    const current = identity(
                      await readContainedProjectFile(input.projectPath, target),
                    );
                    if (
                      current !== document.originalHash &&
                      !document.allowed.includes(current)
                    )
                      throw new Error("Unowned document write");
                    document.allowed.push(identity(event.bytes));
                  } else if (
                    ![
                      refs.richJsonArtifactRef,
                      refs.srtArtifactRef,
                      refs.vttArtifactRef,
                    ].includes(target)
                  )
                    throw new Error("Unplanned pacing write");
                  journal.partials.push(
                    relative(input.projectPath, event.partial),
                  );
                  await persistJournal(input.projectPath, path, journal);
                },
                async () => {
                  for (const [ref, bytes] of [
                    [refs.richJsonArtifactRef, input.exports.richJson],
                    [refs.srtArtifactRef, input.exports.srt],
                    [refs.vttArtifactRef, input.exports.vtt],
                  ]) {
                    const existing = await readContainedProjectFile(
                      input.projectPath,
                      ref,
                    );
                    if (existing && identity(existing) !== identity(bytes))
                      throw new Error("Immutable caption bytes changed");
                    if (!existing)
                      await writeProjectDocument(
                        await containedProjectFile(
                          input.projectPath,
                          ref,
                          true,
                        ),
                        bytes,
                      );
                  }
                  await dependencies.fault?.("after-staging");
                  if (!(await input.verifyCurrent()))
                    throw new Error("Upstream race");
                  await writeProjectDocument(
                    await containedProjectFile(
                      input.projectPath,
                      paths[3],
                      true,
                    ),
                    serializeProductionTimeline(timeline),
                  );
                  await writeProjectDocument(
                    await containedProjectFile(
                      input.projectPath,
                      productionTimelineActivePath,
                      true,
                    ),
                    serializeProductionTimeline(timeline),
                  );
                  await dependencies.fault?.("after-timeline-write");
                  for (const [artifactId, ref, type] of [
                    [
                      "narration-subtitles-rich",
                      refs.richJsonArtifactRef,
                      "subtitle-rich-json",
                    ],
                    [
                      "narration-subtitles-srt",
                      refs.srtArtifactRef,
                      "subtitle-srt",
                    ],
                    [
                      "narration-subtitles-vtt",
                      refs.vttArtifactRef,
                      "subtitle-vtt",
                    ],
                    [
                      "production-timeline",
                      productionTimelineActivePath,
                      "production-timeline",
                    ],
                    ...pacingAudioArtifacts(timeline.pacing!).map(a => [a.artifactId, a.path, a.type]),
                  ]) {
                    const registered =
                      await dependencies.workspace.registerArtifact({
                        projectId: input.projectId,
                        stageId: "narration_subtitles",
                        artifactId,
                        path: ref,
                        type,
                      });
                    if (registered.status !== "registered")
                      throw new Error("Registration failed");
                  }
                  await dependencies.fault?.("after-registration");
                  if (!(await input.verifyCurrent()))
                    throw new Error("Upstream race");
                  const stale = journal.documents.find(
                    (d) => d.path === productionTimelineStalePath,
                  )!;
                  if (
                    identity(
                      await readContainedProjectFile(
                        input.projectPath,
                        stale.path,
                      ),
                    ) !== stale.originalHash
                  )
                    throw new Error("Concurrent source invalidation");
                  stale.allowed.push("absent");
                  await persistJournal(input.projectPath, path, journal);
                  await rm(
                    await containedProjectFile(input.projectPath, stale.path),
                    { force: true },
                  );
                },
              );
              journal.status = "committed";
              await persistJournal(input.projectPath, path, journal);
              await clean(input.projectPath, journal);
              return { status: "published", timeline };
            } catch {
              await restore(input.projectPath, journal);
              journal.status = "rolled-back";
              await persistJournal(input.projectPath, path, journal);
              return blocked(
                "Pacing activation failed. Previous active timeline, caption registrations and history were preserved. Refresh and retry.",
              );
            }
          },
        );
        return result.status === "completed"
          ? result.value
          : blocked(result.message);
      } catch {
        return blocked();
      }
    },
  };
}
function validateJournal(journal: Journal) {
  if (
    journal.schemaVersion !== 1 ||
    !/^[a-zA-Z0-9_-]+$/.test(journal.id) ||
    typeof journal.projectId !== "string" ||
    !["pending", "committed", "rolled-back"].includes(journal.status) ||
    !Array.isArray(journal.documents) ||
    journal.documents.length !== 4 ||
    !Array.isArray(journal.partials)
  )
    throw new Error("Invalid pacing journal");
  const fixed = [
    "project.json",
    productionTimelineActivePath,
    productionTimelineStalePath,
  ];
  if (
    new Set(journal.documents.map((d) => d.path)).size !== 4 ||
    fixed.some((p) => !journal.documents.some((d) => d.path === p))
  )
    throw new Error("Incomplete journal");
  for (const doc of journal.documents) {
    if (
      !fixed.includes(doc.path) &&
      !/^artifacts\/production-timeline\/versions\/v[1-9][0-9]*\.json$/.test(
        doc.path,
      )
    )
      throw new Error("Unsafe journal path");
    if (
      (doc.original !== null && typeof doc.original !== "string") ||
      identity(
        doc.original === null ? undefined : Buffer.from(doc.original, "base64"),
      ) !== doc.originalHash ||
      !Array.isArray(doc.allowed) ||
      doc.allowed.some(
        (h) => h !== "absent" && !/^sha256:[a-f0-9]{64}$/.test(h),
      )
    )
      throw new Error("Invalid backup");
  }
  const manifest = journal.documents.find((d) => d.path === "project.json")!;
  if (manifest.original === null) throw new Error("Missing project backup");
  const parsed = validateProjectManifest(
    JSON.parse(Buffer.from(manifest.original, "base64").toString("utf8")),
  );
  if (!parsed.valid || parsed.manifest.projectId !== journal.projectId)
    throw new Error("Wrong journal project");
  for (const path of journal.partials) {
    if (
      !/^[a-zA-Z0-9_./-]+$/.test(path) ||
      path.split("/").includes("..") ||
      !path.endsWith(".partial") ||
      (!journal.documents.some((d) => path.startsWith(`${d.path}.`)) &&
        !/^artifacts\/production-timeline\/captions\/[a-f0-9]{64}\/subtitles\.(json|srt|vtt)\.[a-zA-Z0-9_-]+\.partial$/.test(
          path,
        ))
    )
      throw new Error("Unsafe journal partial");
  }
}
