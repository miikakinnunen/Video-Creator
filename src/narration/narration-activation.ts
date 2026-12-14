import { traceInspection } from "../diagnostics/read-inspection.js";
import { reuseInspectionPreparation } from "../diagnostics/read-inspection-operation.js";
/** Owns narration's filesystem lease, write-ahead publication and conservative
 * restart recovery. Providers write only into owned staging; domain services
 * supply source rechecks and publication. Divergent newer documents are retained. */
import { AsyncLocalStorage } from "node:async_hooks";
import { createHash, randomUUID } from "node:crypto";
import { lstat, mkdir, readFile, readdir, rm, rmdir, writeFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { containedProjectFile, readContainedProjectFile } from "../filesystem/contained-project-files.js";
import { observeProjectDocumentWrites, withoutProjectDocumentObserver, writeProjectDocument } from "../filesystem/project-document-write.js";
import type { NarrationValidationIssue } from "./index.js";

export const narrationTransactionsPath = "artifacts/narration/transactions";
const lockName = ".narration-mutation.lock";
const leases = new AsyncLocalStorage<{ root: string; active: boolean }>();
const inspectionOnly = new AsyncLocalStorage<boolean>();
const terminalJournalPreparation = {};

/** A terminable inspector must never acquire a publication/recovery write lease. */
export function inspectNarrationWithoutRecovery<T>(read: () => Promise<T>): Promise<T> {
  return inspectionOnly.run(true, read);
}
interface Document { path: string; original: string | null; originalHash: string; allowed: string[] }
interface Journal {
  schemaVersion: 1; transactionId: string; projectId: string;
  status: "pending" | "committed" | "rolled-back";
  documents: Document[]; partials: string[];
  /** Baseline project/active backups still establish journal provenance. */
  ownedDocumentPaths?: readonly string[];
}
export interface NarrationActivation {
  readonly stagingPath: string;
  /** Called before every publication write and final commit, never during rollback. */
  setSourceRecheck(check: () => Promise<boolean>): void;
}
type Blocked = { readonly status: "blocked"; readonly issues: readonly NarrationValidationIssue[] };
const identity = (bytes: Buffer | undefined) => bytes === undefined ? "absent" : `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
const blocked = (message: string): Blocked => ({ status: "blocked", issues: [{ code: "numeric-storage-failed",
  message, setupDocument: "docs/narration-runtime.md", remediation: "Restore writable narration storage and readable transaction journals. After interruption, confirm the owner process stopped before removing .narration-mutation.lock/owner.json and its empty lock directory; retain journals, then retry recovery." }] });
const owns = (root: string) => leases.getStore()?.active === true && leases.getStore()?.root === resolve(root);
const allowedPath = (path: string) => path === "project.json" || path === "artifacts/narration/active.json"
  || path === "artifacts/narration/numeric-speech.json"
  || path === "artifacts/production-timeline/boundary-reviews.json"
  || /^artifacts\/narration\/subtitles\.(json|srt|vtt)$/.test(path)
  || /^artifacts\/narration\/audio\/[a-zA-Z0-9_.-]+\.(wav|json)$/.test(path)
  || /^artifacts\/narration\/versions\/v[1-9][0-9]*\/active\.json$/.test(path);

async function lease<T>(root: string, operation: () => Promise<T>): Promise<T | Blocked> {
  if (owns(root)) return operation();
  const path = await containedProjectFile(root, lockName);
  let owned = false;
  const currentLease = { root: resolve(root), active: true };
  try {
    try { await mkdir(path); owned = true; }
    catch (error) {
      if (error instanceof Error && "code" in error && error.code === "EEXIST")
        return blocked("Narration mutation lock is busy. Wait for the current narration operation, then refresh and retry. Locks are never stolen automatically.");
      throw error;
    }
    await writeFile(join(path, "owner.json"), JSON.stringify({ token: randomUUID(), pid: process.pid }), { flag: "wx" });
    return await leases.run(currentLease, operation);
  } finally {
    currentLease.active = false;
    if (owned) { await rm(join(path, "owner.json"), { force: true }); await rmdir(path); }
  }
}

/** Reads and other narration operations must recover before observing active
 * state. A live owner or unrecognized recovery document blocks consumption. */
export async function recoverNarrationActivation(input: { projectPath: string; projectId: string }): Promise<Blocked | undefined> {
  if (owns(input.projectPath)) return;
  try {
    const lock = await traceInspection("activation.containedProjectFile", async () => containedProjectFile(input.projectPath, lockName));
    if (await traceInspection("activation.exists", async () => exists(lock))) return blocked("Narration mutation lock is busy. Wait for activation to finish, then refresh.");
    const directory = await traceInspection("activation.containedProjectFile", async () => containedProjectFile(input.projectPath, narrationTransactionsPath));
    let needsRecovery = false;
    if (await traceInspection("activation.exists", async () => exists(directory))) for (const id of await traceInspection("activation.readdir", async () => readdir(directory))) {
      if (!/^[a-f0-9-]{36}$/.test(id)) throw new Error("Invalid narration transaction identity.");
      const path = await traceInspection("activation.containedProjectFile", async () => containedProjectFile(input.projectPath, `${narrationTransactionsPath}/${id}/journal.json`));
      const bytes = await traceInspection("activation.readFile", async () => readFile(path));
      const validate = (current: Buffer) => {
        const journal: Journal = JSON.parse(current.toString("utf8"));
        validateJournal(journal, id, input.projectId);
        return journal.status; // never retain the large parsed backup graph
      };
      // Fresh containment, listing, bytes, locks and staging remain mandatory.
      // Reuse only parsing/backup validation, inside both live read-only scopes.
      const status = inspectionOnly.getStore()
        ? reuseInspectionPreparation(terminalJournalPreparation, JSON.stringify([input.projectId, resolve(input.projectPath), id, 1]), bytes, validate, status => status !== "pending")
        : validate(bytes);
      if (status === "pending" || await traceInspection("activation.exists", async () => exists(await traceInspection("activation.containedProjectFile", async () => containedProjectFile(input.projectPath, `${narrationTransactionsPath}/${id}/staging`))))) needsRecovery = true;
    }
    if (await traceInspection("activation.exists", async () => exists(lock))) return blocked("Narration mutation lock is busy. Wait for activation to finish, then refresh.");
    if (!needsRecovery) return;
    if (inspectionOnly.getStore()) return blocked("Narration activation requires recovery. Inspection is read-only; preserve journals and use the normal narration recovery operation before retrying readiness.");
    const result = await traceInspection("activation.lease", async () => lease(input.projectPath, async () => { await traceInspection("activation.recoverPending", async () => recoverPending(input)); return undefined; }));
    return result;
  } catch { return blocked("Narration activation recovery is incomplete. Preserve divergent newer files and transaction journals; restore recognized backups before retrying."); }
}

/** Source readers check the recovery barrier around their snapshot, so an
 * overlapping publication cannot masquerade as committed narration. */
export async function readCommittedNarrationDocument(input: { projectPath: string; projectId: string }): Promise<Buffer | undefined> {
  const before = await narrationActivationStamp(input);
  if (before.status !== "ready") return undefined;
  const bytes = await readContainedProjectFile(input.projectPath, "artifacts/narration/active.json");
  const after = await narrationActivationStamp(input);
  if (after.status !== "ready" || before.identity !== after.identity) return undefined;
  return bytes;
}

/** Append-only journals detect a whole transaction (including rollback) that
 * starts and finishes between a source reader's two barrier checks. */
export async function narrationActivationStamp(input: { projectPath: string; projectId: string }): Promise<
  { readonly status: "ready"; readonly identity: string } | Blocked
> {
  const recovery = await traceInspection("activation.recoverNarrationActivation", async () => recoverNarrationActivation(input));
  if (recovery) return recovery;
  try {
    const directory = await traceInspection("activation.containedProjectFile", async () => containedProjectFile(input.projectPath, narrationTransactionsPath));
    const hash = createHash("sha256");
    if (await traceInspection("activation.exists", async () => exists(directory))) for (const id of (await traceInspection("activation.readdir", async () => readdir(directory))).sort()) {
      hash.update(id);
      hash.update(await traceInspection("activation.readFile", async () => readFile(await traceInspection("activation.containedProjectFile", async () => containedProjectFile(input.projectPath, `${narrationTransactionsPath}/${id}/journal.json`)))));
    }
    const after = await traceInspection("activation.recoverNarrationActivation", async () => recoverNarrationActivation(input));
    return after ?? { status: "ready", identity: `sha256:${hash.digest("hex")}` };
  } catch { return blocked("Narration transaction identity could not be read. Restore readable contained recovery journals and retry."); }
}

/** Publishes successful generation or export. A failed domain result rolls back every
 * recognized write, including workspace registration, and keeps previous audio.
 * A document-scoped operation can name exactly the files it is allowed to own. */
export async function activateNarration<T extends { readonly status: string }>(
  input: { projectPath: string; projectId: string; ownedDocumentPaths?: readonly string[] },
  operation: (activation: NarrationActivation) => Promise<T>
): Promise<T | Blocked> {
  const owned = input.ownedDocumentPaths && new Set(input.ownedDocumentPaths);
  if (owned && [...owned].some(path => !allowedPath(path))) return blocked("Unexpected narration transaction document.");
  try {
    return await lease(input.projectPath, async () => {
      await recoverPending(input);
      const transactionId = randomUUID();
      const prefix = `${narrationTransactionsPath}/${transactionId}`;
      const journalPath = await containedProjectFile(input.projectPath, `${prefix}/journal.json`, true);
      const stagingPath = await containedProjectFile(input.projectPath, `${prefix}/staging`);
      await mkdir(stagingPath);
      const journal: Journal = { schemaVersion: 1, transactionId, projectId: input.projectId, status: "pending", documents: [], partials: [],
        ...(owned ? { ownedDocumentPaths: [...owned] } : {}) };
      for (const path of new Set(["project.json", "artifacts/narration/active.json", ...(owned ?? [])])) {
        journal.documents.push(await backup(input.projectPath, path));
      }
      const persist = () => withoutProjectDocumentObserver(() => writeProjectDocument(journalPath, JSON.stringify(journal)));
      let verify = async () => true;
      const activation: NarrationActivation = { stagingPath, setSourceRecheck(check) { verify = check; } };
      await persist();
      let committed = false;
      try {
        const result = await observeProjectDocumentWrites(async event => {
          if (!await verify()) throw new Error("Narration source or pronunciation choice changed before publication.");
          const path = relative(input.projectPath, event.path);
          if (!allowedPath(path) || owned && !owned.has(path))
            throw new Error("Unexpected narration transaction document.");
          await containedProjectFile(input.projectPath, path, true);
          let document = journal.documents.find(d => d.path === path);
          if (!document) { document = await backup(input.projectPath, path); journal.documents.push(document); }
          const current = identity(await readContainedProjectFile(input.projectPath, path));
          if (current !== document.originalHash && !document.allowed.includes(current)) throw new Error("Narration document changed outside its transaction.");
          document.allowed.push(identity(event.bytes));
          journal.partials.push(relative(input.projectPath, event.partial));
          await persist();
        }, () => operation(activation));
        if (result.status !== "generated" && result.status !== "exported") {
          await rollback(input.projectPath, journal);
          journal.status = "rolled-back"; await persist();
          await cleanup(input.projectPath, journal);
          return result;
        }
        if (!await verify()) throw new Error("Narration source or pronunciation choice changed before commit.");
        // Recheck all planned bytes, even if registration did not need a write.
        for (const document of ownedDocuments(journal)) {
          const current = identity(await readContainedProjectFile(input.projectPath, document.path));
          if (current !== (document.allowed.at(-1) ?? document.originalHash)) throw new Error("Narration publication changed before commit.");
        }
        journal.status = "committed"; await persist(); committed = true;
        await cleanup(input.projectPath, journal);
        return result;
      } catch (error) {
        if (committed) return blocked("Narration was committed, but transaction staging cleanup is incomplete. Restore storage access and refresh for recovery.");
        await withoutProjectDocumentObserver(() => rollback(input.projectPath, journal));
        journal.status = "rolled-back"; await persist();
        await cleanup(input.projectPath, journal);
        return blocked(`${error instanceof Error ? error.message : "Narration activation failed."} Previous recognized narration and registrations were restored; refresh and explicitly retry generation.`);
      }
    });
  } catch { return blocked("Narration activation/recovery is incomplete. Preserve journals and newer files; restore storage access and recognized backups before retrying."); }
}

async function exists(path: string): Promise<boolean> {
  try { await lstat(path); return true; }
  catch (error) { if (error instanceof Error && "code" in error && error.code === "ENOENT") return false; throw error; }
}

async function backup(root: string, path: string): Promise<Document> {
  const original = await readContainedProjectFile(root, path);
  return { path, original: original?.toString("base64") ?? null, originalHash: identity(original), allowed: [] };
}
function ownedDocuments(journal: Journal): readonly Document[] {
  const scope = journal.ownedDocumentPaths;
  return scope ? journal.documents.filter(document => scope.includes(document.path)) : journal.documents;
}
async function rollback(root: string, journal: Journal) {
  // Preflight every document before restoring any, so a divergent newer write
  // never causes partial rollback over independently updated state.
  const documents = ownedDocuments(journal);
  for (const document of documents) {
    const current = identity(await readContainedProjectFile(root, document.path));
    if (current !== document.originalHash && !document.allowed.includes(current)) throw new Error("Divergent newer narration document prevents recovery.");
  }
  await withoutProjectDocumentObserver(async () => {
    for (const document of documents) {
      const path = await containedProjectFile(root, document.path, true);
      if (document.original === null) await rm(path, { force: true });
      else await writeProjectDocument(path, Buffer.from(document.original, "base64"));
    }
  });
}
async function cleanup(root: string, journal: Journal) {
  for (const path of journal.partials) await rm(await containedProjectFile(root, path), { force: true });
  const staging = await containedProjectFile(root, `${narrationTransactionsPath}/${journal.transactionId}/staging`);
  await rm(staging, { recursive: true, force: true });
}
async function recoverPending(input: { projectPath: string; projectId: string }) {
  const directory = await containedProjectFile(input.projectPath, narrationTransactionsPath);
  let entries: string[];
  try { entries = await readdir(directory); }
  catch (error) { if (error instanceof Error && "code" in error && error.code === "ENOENT") return; throw error; }
  for (const id of entries) {
    if (!/^[a-f0-9-]{36}$/.test(id)) throw new Error("Invalid narration transaction identity.");
    const path = await containedProjectFile(input.projectPath, `${narrationTransactionsPath}/${id}/journal.json`);
    const journal: Journal = JSON.parse(await readFile(path, "utf8"));
    validateJournal(journal, id, input.projectId);
    if (journal.status === "pending") {
      await rollback(input.projectPath, journal);
      journal.status = "rolled-back"; await writeProjectDocument(path, JSON.stringify(journal));
    }
    await cleanup(input.projectPath, journal);
  }
}
function validateJournal(journal: Journal, id: string, projectId: string) {
  if (!journal || journal.schemaVersion !== 1 || journal.transactionId !== id || journal.projectId !== projectId
    || !["pending", "committed", "rolled-back"].includes(journal.status) || !Array.isArray(journal.documents) || !Array.isArray(journal.partials)
    || !["project.json", "artifacts/narration/active.json"].every(p => journal.documents.some(d => d.path === p))
    || new Set(journal.documents.map(d => d.path)).size !== journal.documents.length) throw new Error("Invalid narration recovery journal.");
  for (const d of journal.documents) {
    if (!allowedPath(d.path) || !(d.original === null || typeof d.original === "string")
      || identity(d.original === null ? undefined : Buffer.from(d.original, "base64")) !== d.originalHash
      || !Array.isArray(d.allowed) || d.allowed.some(h => !/^sha256:[a-f0-9]{64}$/.test(h))) throw new Error("Invalid narration recovery backup.");
  }
  const scope = journal.ownedDocumentPaths;
  if (scope !== undefined && (!Array.isArray(scope) || new Set(scope).size !== scope.length
    || scope.some(path => !journal.documents.some(document => document.path === path))
    || journal.documents.some(document => document.allowed.length && !scope.includes(document.path))))
    throw new Error("Invalid narration recovery document ownership.");
  const manifest = journal.documents.find(d => d.path === "project.json")!;
  if (manifest.original === null || JSON.parse(Buffer.from(manifest.original, "base64").toString("utf8")).projectId !== projectId)
    throw new Error("Narration recovery backup belongs to another project.");
  for (const p of journal.partials) if (typeof p !== "string" || !ownedDocuments(journal).some(d =>
    p.startsWith(`${d.path}.`) && /^[a-f0-9-]{36}\.partial$/.test(p.slice(d.path.length + 1)))) throw new Error("Invalid narration recovery partial.");
}
