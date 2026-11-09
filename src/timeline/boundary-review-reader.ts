/** Worker-safe saved review authority. Owns bounded actual-byte reads only;
 * never prepares candidates, runs models, initializes storage or recovers writes. */
import { constants } from "node:fs";
import { open, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { containedProjectFile } from "../filesystem/contained-project-files.js";
import { inspectNarrationWithoutRecovery, narrationActivationStamp } from "../narration/narration-activation.js";
import { boundaryReviewDocumentPath, type BoundaryReviewBlocked, type BoundaryReviewDocument } from "../shared/boundary-review-contracts.js";
import { boundaryDiagnostic } from "./boundary-acoustic-policy.js";
import { inspectBoundaryReviewDocument } from "./boundary-contract-validation.js";
import type { BoundaryReviewStorage } from "./boundary-review-service-contract.js";
import { hashText } from "../schemas/manifest-serialization.js";
export interface BoundaryReviewReaderDependencies {
  readonly resolveProject: (projectId: string) => Promise<string | undefined>;
}
export interface BoundaryReviewReader {
  read(projectId: string, signal?: AbortSignal): ReturnType<BoundaryReviewStorage["read"]>;
}
export const boundaryReviewStorageLimits = Object.freeze({ maximumDocumentBytes: 4 * 1024 * 1024 });
const digest = (bytes: Uint8Array) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
export const boundaryReviewReadFailure = (reason: BoundaryReviewBlocked["reason"], message: string): BoundaryReviewBlocked => ({ status: "blocked", reason,
  issues: [boundaryDiagnostic({ bindingHash: hashText(message), code: reason === "conflict" ? "stale-review" : "storage-failed", affected: [], message,
    remediation: "Reload current review/source state. Restore writable contained project storage and valid narration journals; preserve damaged or unsupported history. After interruption, confirm the owner stopped before using the existing narration lock recovery instructions in docs/narration-runtime.md." })] });
type Snapshot = Extract<Awaited<ReturnType<BoundaryReviewStorage["read"]>>, { status: "read" }>;
/** Raw snapshot shared with the already-owned mutation transaction. Callers
 * outside that transaction use createBoundaryReviewReader for activation barriers. */
export const readBoundaryReviewSnapshot = async (root: string, projectId: string, signal?: AbortSignal): Promise<Snapshot | BoundaryReviewBlocked> => {
  signal?.throwIfAborted();
  const path = await containedProjectFile(root, boundaryReviewDocumentPath);
  let file;
  try { file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK); }
  catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return { status: "read", document: undefined, documentBytesHash: undefined };
    throw error;
  }
  try {
    signal?.throwIfAborted();
    const before = await file.stat();
    if (!before.isFile() || before.size > boundaryReviewStorageLimits.maximumDocumentBytes) return boundaryReviewReadFailure("unavailable", "Review history must be a regular file within the 4 MiB limit.");
    const chunks: Buffer[] = []; let position = 0;
    for (;;) {
      signal?.throwIfAborted();
      const chunk = Buffer.alloc(Math.min(65536, boundaryReviewStorageLimits.maximumDocumentBytes + 1 - position));
      const { bytesRead } = await file.read(chunk, 0, chunk.length, position);
      if (!bytesRead) break;
      position += bytesRead;
      if (position > boundaryReviewStorageLimits.maximumDocumentBytes) return boundaryReviewReadFailure("unavailable", "Review history exceeds its 4 MiB limit.");
      chunks.push(chunk.subarray(0, bytesRead));
    }
    signal?.throwIfAborted();
    const bytes = Buffer.concat(chunks);
    const after = await file.stat(), current = await stat(await containedProjectFile(root, boundaryReviewDocumentPath));
    if ([after, current].some(s => s.dev !== before.dev || s.ino !== before.ino || s.size !== before.size || s.mtimeMs !== before.mtimeMs || s.ctimeMs !== before.ctimeMs))
      return boundaryReviewReadFailure("conflict", "Review document changed while being read.");
    let document: BoundaryReviewDocument;
    try { document = JSON.parse(bytes.toString("utf8")); } catch { return boundaryReviewReadFailure("unavailable", "Review history is malformed; preserve it rather than initializing over it."); }
    if (inspectBoundaryReviewDocument(document, projectId).status !== "compatible") return boundaryReviewReadFailure("unavailable", "Review history schema or integrity is unsupported; preserve and restore valid history before saving.");
    return { status: "read", document, documentBytesHash: digest(bytes) };
  } finally { await file.close(); }
};

export function createBoundaryReviewReader(dependencies: BoundaryReviewReaderDependencies): BoundaryReviewReader {
  const read: BoundaryReviewReader["read"] = (projectId, signal) => inspectNarrationWithoutRecovery(async () => {
    try {
      signal?.throwIfAborted();
      const root = await dependencies.resolveProject(projectId);
      if (!root) return boundaryReviewReadFailure("not-found", "Project review storage was not found.");
      const before = await narrationActivationStamp({ projectPath: root, projectId });
      if (before.status !== "ready") return boundaryReviewReadFailure("unavailable", before.issues.map(i => i.message).join(" "));
      const result = await readBoundaryReviewSnapshot(root, projectId, signal);
      const after = await narrationActivationStamp({ projectPath: root, projectId });
      if (after.status !== "ready" || before.identity !== after.identity || await dependencies.resolveProject(projectId) !== root)
        return boundaryReviewReadFailure("conflict", "Review storage changed during the read. Reload after the mutation finishes.");
      signal?.throwIfAborted();
      return result;
    } catch { return signal?.aborted ? boundaryReviewReadFailure("cancelled", "Saved review inspection was cancelled.") : boundaryReviewReadFailure("unavailable", "Review history could not be read safely from contained project storage."); }
  });
  return { read };
}
