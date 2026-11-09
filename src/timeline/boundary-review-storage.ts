/** Owns contained review bytes, actual-byte CAS and a single shared narration
 * transaction per explicit mutation. Reads never initialize or recover history. */
import { AsyncLocalStorage } from "node:async_hooks";
import { containedProjectFile } from "../filesystem/contained-project-files.js";
import { writeProjectDocument } from "../filesystem/project-document-write.js";
import { activateNarration, type NarrationActivation } from "../narration/narration-activation.js";
import { boundaryReviewDocumentPath, type MutateBoundaryReviewResult } from "../shared/boundary-review-contracts.js";
import { inspectBoundaryReviewDocument } from "./boundary-contract-validation.js";
import type { BoundaryReviewStorage } from "./boundary-review-service-contract.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { createBoundaryReviewReader, readBoundaryReviewSnapshot, boundaryReviewStorageLimits, boundaryReviewReadFailure as failed } from "./boundary-review-reader.js";
import { createHash } from "node:crypto";
export { boundaryReviewStorageLimits } from "./boundary-review-reader.js";
const digest = (bytes: Uint8Array) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
interface Scope {
  projectId: string; root: string; active: boolean; accepting: boolean; appendStarted: boolean;
  appended: boolean; activation?: NarrationActivation; conflict: boolean;
  appendWork?: Promise<Awaited<ReturnType<BoundaryReviewStorage["append"]>>>;
}

export interface BoundaryReviewStorageDependencies {
  /** Server-owned project lookup; no caller-selected filesystem coordinates. */
  readonly resolveProject: (projectId: string) => Promise<string | undefined>;
}

export function createBoundaryReviewStorage(dependencies: BoundaryReviewStorageDependencies): BoundaryReviewStorage {
  const scopes = new AsyncLocalStorage<Scope>();
  const read = createBoundaryReviewReader(dependencies).read;
  const withMutation: BoundaryReviewStorage["withMutation"] = async (projectId, operation) => {
    if (scopes.getStore()?.active) return failed("conflict", "Nested review mutations are not supported.");
    try {
      const root = await dependencies.resolveProject(projectId);
      if (!root) return failed("not-found", "Project review storage was not found.");
      const scope: Scope = { projectId, root, active: true, accepting: true, appendStarted: false, appended: false, conflict: false };
      try {
        const result = await scopes.run(scope, () => activateNarration({ projectId, projectPath: root }, async activation => {
          scope.activation = activation;
          if (await dependencies.resolveProject(projectId) !== root) return failed("conflict", "Project storage changed before review mutation.");
          let value: MutateBoundaryReviewResult;
          try { value = await operation(); }
          finally {
            scope.accepting = false;
            // A callback cannot release the lease with an append still running.
            await scope.appendWork;
          }
          if (value.status === "blocked") return value;
          if (!scope.appended) return failed("unavailable", "Review mutation returned success without an append.");
          return { status: "generated" as const, value };
        }));
        if (result.status === "generated") return result.value;
        if (scope.conflict) return failed("conflict", "Review source, preview or actual document bytes changed before commit. No save was acknowledged; reload current state and preserve journals if recovery is blocked.");
        if (result.status === "blocked" && result.issues.some(i => i.message.includes("lock is busy")))
          return failed("conflict", "A narration or review mutation already owns this project. Wait for it to finish, then reload the current revision.");
        return "reason" in result ? result : failed("unavailable", result.issues.map(i => i.message).join(" "));
      } finally { scope.active = false; }
    } catch { return failed("unavailable", "Review mutation failed. Preserve journals and restore writable project storage before explicitly retrying."); }
  };
  const appendOwned = async (input: Parameters<BoundaryReviewStorage["append"]>[0], scope: Scope): ReturnType<BoundaryReviewStorage["append"]> => {
    try {
      const previous = await readBoundaryReviewSnapshot(scope.root, input.projectId);
      if (previous.status === "blocked") return previous;
      if ((previous.document?.revision ?? 0) !== input.expectedRevision || previous.documentBytesHash !== input.expectedDocumentBytesHash)
        return failed("conflict", "Review revision or actual document bytes changed; reload before saving.");
      if (previous.document && previous.document.schemaVersion !== 2) return failed("conflict", "Legacy review history is read-only. Preserve it; new appends require a supported V2 document.");
      if (input.document.schemaVersion !== 2 || inspectBoundaryReviewDocument(input.document, input.projectId).status !== "compatible"
        || input.document.revision !== input.expectedRevision + 1
        || canonicalIdentity(input.document.history.slice(0, -1)) !== canonicalIdentity(previous.document?.history ?? []))
        return failed("conflict", "A review append must preserve exact prior history and add one valid event.");
      const bytes = Buffer.from(`${JSON.stringify(input.document, null, 2)}\n`);
      if (bytes.length > boundaryReviewStorageLimits.maximumDocumentBytes) return failed("unavailable", "Review history exceeds its 4 MiB limit; preserve history and resolve capacity before saving.");
      let expectedBytesHash = previous.documentBytesHash;
      scope.activation!.setSourceRecheck(async () => {
        try {
          const validSource = await input.revalidate();
          const current = await readBoundaryReviewSnapshot(scope.root, input.projectId);
          const valid = validSource && current.status === "read" && current.documentBytesHash === expectedBytesHash
            && await dependencies.resolveProject(input.projectId) === scope.root;
          if (!valid) scope.conflict = true;
          return valid;
        } catch { scope.conflict = true; return false; }
      });
      await writeProjectDocument(await containedProjectFile(scope.root, boundaryReviewDocumentPath, true), bytes);
      expectedBytesHash = digest(bytes);
      scope.appended = true;
      return { status: "saved", documentBytesHash: expectedBytesHash };
    } catch { return failed("unavailable", "Review history could not be atomically appended. No save was acknowledged; restore writable storage and complete recovery before retrying explicitly."); }
  };
  const append: BoundaryReviewStorage["append"] = input => {
    const scope = scopes.getStore();
    if (!scope?.active || !scope.accepting || !scope.activation || scope.projectId !== input.projectId || scope.appendStarted)
      return Promise.resolve(failed("conflict", "Append requires a matching explicit mutation scope and exactly one new event."));
    scope.appendStarted = true;
    scope.appendWork = appendOwned(input, scope);
    return scope.appendWork;
  };
  return { read, append, withMutation };
}
