/** Coordinates original media, registry, versioned ledger and workspace through
 * one lease and a write-ahead journal. Recovery restores only recognized owned
 * writes; divergent state remains intact and blocks further mutations. */
import { createHash } from "node:crypto";
import { readdir, rm } from "node:fs/promises";
import { join, relative } from "node:path";
import { containedProjectFile, readContainedProjectFile } from "../filesystem/contained-project-files.js";
import { observeProjectDocumentWrites, withoutProjectDocumentObserver, writeProjectDocument } from "../filesystem/project-document-write.js";
import { serializeAssetRegistry } from "../assets/asset-registry.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import { validateProjectManifest } from "../schemas/manifest.js";
import { visualMaterializationActivePath } from "./index.js";
import type { VisualMaterializationPersistence } from "./materialization-persistence.js";
import type { VisualIntakeCommitAdapter, VisualIntakeCommitInput } from "./production-visual-intake-repository.js";
import { createProjectVisualMutationCoordinator, visualIntakeTransactionsPath, type ProjectVisualMutationCoordinator } from "./project-visual-mutation-coordinator.js";
import { sceneImageConflict } from "./scene-image-authority.js";
import type { ActivateVisualMaterializationIntakeResult } from "./visual-media-candidate-intake-service.js";

export type ImageActivationFaultPoint = "after-promotion" | "after-registry-write" | "after-ledger-write" | "after-registration";
export interface CoordinatedVisualIntakeActivationDependencies {
  readonly workspace: Pick<WorkspaceService, "registerArtifact">;
  readonly persistence: Pick<VisualMaterializationPersistence, "save">;
  readonly mutations?: ProjectVisualMutationCoordinator;
  readonly now: () => string;
  readonly createId: () => string;
  /** Fault boundary for storage/process interruption verification. */
  readonly fault?: (point: ImageActivationFaultPoint) => Promise<void>;
}

interface JournalDocument { path: string; original: string | null; originalHash: string; allowed: string[] }
interface ImageJournal {
  schemaVersion: 1; transactionId: string; projectId: string; status: "pending" | "committed" | "rolled-back"; createdAt: string;
  documents: JournalDocument[]; partials: string[];
  media: { path: string; partialPath: string; contentHash: string; preserve: boolean };
}

export function createCoordinatedVisualIntakeActivation(dependencies: CoordinatedVisualIntakeActivationDependencies): VisualIntakeCommitAdapter & {
  recover(input: { readonly projectPath: string }): Promise<{ readonly status: "recovered" } | { readonly status: "blocked"; readonly message: string }>;
} {
  const mutations = dependencies.mutations ?? createProjectVisualMutationCoordinator();
  return {
    async recover(input) {
      try {
        const result = await mutations.run({ ...input, recovery: true }, async () => { await recoverPending(input.projectPath); return { status: "recovered" as const }; });
        return result.status === "completed" ? result.value : result;
      } catch { return { status: "blocked", message: "Image recovery is incomplete. Restore readable, contained journal backups and storage access; preserve divergent newer documents, then retry recovery before refreshing." }; }
    },
    async commit(input) {
      try {
        const result = await mutations.run({ projectPath: input.projectPath, recovery: true }, async (): Promise<ActivateVisualMaterializationIntakeResult> => {
          await recoverPending(input.projectPath);
          if (!await input.verifyCurrent()) return sceneImageConflict();
          if (input.media.reference.kind !== "project-file" || input.media.staging === undefined) return failed("Configure journal-aware staged media before coordinated image activation.");
          const transactionId = dependencies.createId();
          if (!/^[a-zA-Z0-9_-]+$/.test(transactionId)) return failed("Configure a safe unique image transaction identifier.");
          const journalPath = `${visualIntakeTransactionsPath}/${transactionId}/journal.json`;
          const priorLedgerRaw = await readContainedProjectFile(input.projectPath, visualMaterializationActivePath);
          const priorLedger = priorLedgerRaw === undefined ? undefined : JSON.parse(priorLedgerRaw.toString("utf8")) as { version: { version: number; hash: string } };
          const versionNumber = (priorLedger?.version.version ?? 0) + 1;
          const paths = ["assets/asset-registry.json", `artifacts/visual-materialization/versions/v${versionNumber}.json`, visualMaterializationActivePath, "project.json"];
          const documents: JournalDocument[] = [];
          for (const path of paths) { const original = await readContainedProjectFile(input.projectPath, path); documents.push({ path, original: original?.toString("base64") ?? null, originalHash: identity(original), allowed: [] }); }
          const existing = await readContainedProjectFile(input.projectPath, input.media.reference.path);
          if (existing !== undefined && identity(existing) !== input.media.contentHash) return failed("Restore the existing frozen image matching its content identity before retrying.");
          const originalRegistry = documents[0].original === null ? undefined : JSON.parse(Buffer.from(documents[0].original, "base64").toString("utf8"));
          const shared = originalRegistry !== undefined && Object.values(originalRegistry.assets as Record<string, { reference: { path: string } }>).some(asset => asset.reference.path === input.media.reference.path);
          const journal: ImageJournal = { schemaVersion: 1, transactionId, projectId: input.projectId, status: "pending", createdAt: dependencies.now(), documents, partials: [], media: { path: input.media.reference.path, partialPath: input.media.staging.partialPath, contentHash: input.media.contentHash, preserve: existing !== undefined || shared } };
          validateJournal(journal);
          const absoluteJournal = await containedProjectFile(input.projectPath, journalPath, true);
          // A reused transaction ID must never overwrite previous recovery evidence.
          if (await readContainedProjectFile(input.projectPath, journalPath) !== undefined) return failed("Use a new transaction identifier; previous recovery evidence was preserved.");
          const persist = () => withoutProjectDocumentObserver(() => writeProjectDocument(absoluteJournal, `${JSON.stringify(journal, null, 2)}\n`));
          await persist();
          let ledgerWritten = false, ledgerFaultChecked = false;
          try {
            const outcome = await observeProjectDocumentWrites(async event => {
              const path = relative(input.projectPath, event.path);
              await verifyEditorialAuthority(input);
              await containedProjectFile(input.projectPath, path, true);
              const document = journal.documents.find(item => item.path === path);
              if (document === undefined) {
                if (path.startsWith("artifacts/visual-materialization/failed-attempts/")) return;
                throw new Error("Unexpected transaction document write");
              }
              if (path === "project.json" && ledgerWritten && !ledgerFaultChecked) { ledgerFaultChecked = true; await dependencies.fault?.("after-ledger-write"); }
              const currentHash = identity(await readContainedProjectFile(input.projectPath, path));
              if (currentHash !== document.originalHash && !document.allowed.includes(currentHash)) throw new Error("Document changed outside image transaction");
              document.allowed.push(identity(event.bytes));
              journal.partials.push(relative(input.projectPath, event.partial));
              if (path === visualMaterializationActivePath) ledgerWritten = true;
              await persist();
            }, async () => {
              const promoted = await input.media.promote();
              if (promoted.status === "failed") throw new Error(promoted.issue.message);
              await dependencies.fault?.("after-promotion");
              const registryPath = await containedProjectFile(input.projectPath, "assets/asset-registry.json", true);
              await writeProjectDocument(registryPath, serializeAssetRegistry(input.registry));
              await dependencies.fault?.("after-registry-write");
              const registered = await dependencies.workspace.registerArtifact({ projectId: input.projectId, stageId: "assets", artifactId: "asset-registry", path: "assets/asset-registry.json", type: "asset-registry" });
              if (registered.status !== "registered") throw new Error("Image registry registration failed");
              const saved = await dependencies.persistence.save({ projectId: input.projectId, materialization: input.materialization,
                ...(priorLedger === undefined ? {} : { expectedHash: priorLedger.version.hash }) });
              if (saved.status !== "saved" && saved.status !== "unchanged") throw new Error("Image ledger persistence/registration failed");
              await dependencies.fault?.("after-registration");
              await verifyEditorialAuthority(input);
              return saved;
            });
            journal.status = "committed";
            await persist();
            await cleanPartials(input.projectPath, journal);
            return { status: "activated", materialization: outcome.materialization };
          } catch {
            if (!await restore(input.projectPath, journal)) return recoveryBlocked();
            await input.media.rollback();
            journal.status = "rolled-back";
            await persist();
            return failed("Image activation failed. Previous registry, ledger, registrations and shared bytes were preserved. Refresh and retry.");
          }
        });
        return result.status === "completed" ? result.value : { ...sceneImageConflict(), issues: [{ code: "materialization-conflict", message: result.message, recovery: "retry-materialization-save" }] };
      } catch { return recoveryBlocked(); }
    }
  };

  async function recoverPending(root: string): Promise<void> {
    const directory = await containedProjectFile(root, `${visualIntakeTransactionsPath}/entry`);
    let entries: string[];
    try { entries = await readdir(join(directory, "..")); }
    catch (error) { if (error instanceof Error && "code" in error && error.code === "ENOENT") return; throw error; }
    for (const id of entries) {
      if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error("Invalid transaction directory");
      const path = `${visualIntakeTransactionsPath}/${id}/journal.json`;
      const raw = await readContainedProjectFile(root, path);
      if (raw === undefined) throw new Error("Missing recovery journal");
      const journal = JSON.parse(raw.toString("utf8")) as ImageJournal;
      validateJournal(journal);
      if (journal.transactionId !== id) throw new Error("Mismatched transaction identity");
      if (journal.status === "pending") {
        if (!await restore(root, journal)) throw new Error("Unrecognized newer state prevents rollback");
        journal.status = "rolled-back";
        await writeProjectDocument(await containedProjectFile(root, path), `${JSON.stringify(journal, null, 2)}\n`);
      }
      await cleanPartials(root, journal);
    }
  }
}

function identity(bytes: Buffer | undefined): string { return bytes === undefined ? "absent" : `sha256:${createHash("sha256").update(bytes).digest("hex")}`; }
function failed(message: string): Extract<ActivateVisualMaterializationIntakeResult, { status: "failed" }> { return { status: "failed", issue: { code: "persistence-failed", reason: "promotion-failed", message, recovery: "retry-materialization-save" } }; }
function recoveryBlocked(): Extract<ActivateVisualMaterializationIntakeResult, { status: "blocked" }> { return { status: "blocked", preservePreparedMedia: true, issues: [{ code: "persistence-failed", message: "Image activation/recovery is incomplete. Preserve its journal and newer documents; restore storage/registration access and resolve divergent state before recovery, then refresh and retry.", recovery: "retry-materialization-save" }] }; }

async function restore(root: string, journal: ImageJournal): Promise<boolean> {
  for (const document of journal.documents) { const current = identity(await readContainedProjectFile(root, document.path)); if (current !== document.originalHash && !document.allowed.includes(current)) return false; }
  const media = await readContainedProjectFile(root, journal.media.path);
  if (!journal.media.preserve && media !== undefined && identity(media) !== journal.media.contentHash) return false;
  for (const document of journal.documents) {
    const path = await containedProjectFile(root, document.path, true);
    if (document.original === null) await rm(path, { force: true });
    else await writeProjectDocument(path, Buffer.from(document.original, "base64"));
  }
  if (!journal.media.preserve) await rm(await containedProjectFile(root, journal.media.path), { force: true });
  await cleanPartials(root, journal);
  return true;
}

async function cleanPartials(root: string, journal: ImageJournal): Promise<void> {
  for (const path of [...journal.partials, journal.media.partialPath]) await rm(await containedProjectFile(root, path), { force: true });
}

function validateJournal(journal: ImageJournal): void {
  if (journal.schemaVersion !== 1 || !/^[a-zA-Z0-9_-]+$/.test(journal.transactionId) || typeof journal.projectId !== "string" || !["pending", "committed", "rolled-back"].includes(journal.status) || !Array.isArray(journal.documents) || journal.documents.length !== 4 || !Array.isArray(journal.partials)) throw new Error("Invalid image journal");
  const fixed = ["project.json", "assets/asset-registry.json", visualMaterializationActivePath];
  if (new Set(journal.documents.map(item => item.path)).size !== 4 || fixed.some(path => !journal.documents.some(item => item.path === path))) throw new Error("Incomplete journal coverage");
  for (const document of journal.documents) {
    if (!fixed.includes(document.path) && !/^artifacts\/visual-materialization\/versions\/v[1-9][0-9]*\.json$/.test(document.path)) throw new Error("Unsafe journal document");
    if ((document.original !== null && typeof document.original !== "string") || identity(document.original === null ? undefined : Buffer.from(document.original, "base64")) !== document.originalHash || !Array.isArray(document.allowed) || document.allowed.some(hash => !/^sha256:[a-f0-9]{64}$/.test(hash))) throw new Error("Invalid journal backup identity");
  }
  const manifest = journal.documents.find(document => document.path === "project.json")!;
  if (manifest.original === null) throw new Error("Missing project backup");
  const project = validateProjectManifest(JSON.parse(Buffer.from(manifest.original, "base64").toString("utf8")));
  if (!project.valid || project.manifest.projectId !== journal.projectId) throw new Error("Journal belongs to another project");
  const match = /^assets\/media\/([a-f0-9]{64})\.(png|jpg|webp)$/.exec(journal.media.path);
  if (!match || journal.media.contentHash !== `sha256:${match[1]}` || typeof journal.media.preserve !== "boolean" || !new RegExp(`^assets/media/\\.${match[1]}\\.[a-zA-Z0-9_-]+\\.partial$`).test(journal.media.partialPath)) throw new Error("Unsafe journal media identity");
  for (const path of journal.partials) if (!journal.documents.some(document => path.startsWith(`${document.path}.`) && /^[a-zA-Z0-9_-]+\.partial$/.test(path.slice(document.path.length + 1)))) throw new Error("Unsafe journal partial path");
}

async function verifyEditorialAuthority(input: VisualIntakeCommitInput): Promise<void> {
  for (const path of ["artifacts/research-script-storyboard/active.json", "approvals/approval-workflow/state.json"]) {
    if (identity(await readContainedProjectFile(input.projectPath, path)) !== input.expected.documents[path]) throw new Error("Editorial authority changed during image activation");
  }
}
