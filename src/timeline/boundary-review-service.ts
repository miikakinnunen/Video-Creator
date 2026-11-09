/** Owns explicit listening confirmations and revocations, not production
 * activation. Native source/cut authority comes from the injected preview
 * adapter; atomic commit/recovery belongs to the scoped storage adapter. */
import type { BoundaryReviewOperations, BoundaryReviewBlocked, BoundaryReviewDocumentV2, BoundaryReviewEventV2,
  ConfirmBoundaryReviewInput, RevokeBoundaryReviewInput, ReadBoundaryReviewInput, MutateBoundaryReviewResult,
  BoundaryReviewState } from "../shared/boundary-review-contracts.js";
import type { BoundaryReviewServiceDependencies } from "./boundary-review-service-contract.js";
import type { BoundaryCandidateState } from "./boundary-preview-reader.js";
import { boundaryDiagnostic } from "./boundary-acoustic-policy.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { hashText } from "../schemas/manifest-serialization.js";

const digest = (value: unknown) => hashText(canonicalIdentity(value));
const equal = (a: unknown, b: unknown) => canonicalIdentity(a) === canonicalIdentity(b);
const text = (value: unknown, maximum = 256): value is string => typeof value === "string" && value.trim().length > 0 && value.length <= maximum;
const hash = (value: unknown): value is string => typeof value === "string" && /^sha256:[a-f0-9]{64}$/.test(value);
const fail = (reason: BoundaryReviewBlocked["reason"], message: string): BoundaryReviewBlocked => ({ status: "blocked", reason,
  issues: [boundaryDiagnostic({ bindingHash: digest(message), code: reason === "conflict" ? "stale-review" : reason === "unavailable" ? "storage-failed" : "invalid-measurements",
    affected: [], message, remediation: "Reload the exact current boundary, play original and proposed audio and confirm explicitly. Restore valid source/runtime/storage if unavailable. Saving review requires separate explicit timeline generation to apply it." })] });
function validTarget(input: ReadBoundaryReviewInput, allowed: readonly string[]) {
  return !!input && typeof input === "object" && text(input.projectId) && text(input.boundaryId)
    && Object.keys(input).every(k => ["projectId", "boundaryId", "signal", ...allowed].includes(k))
    && (input.signal === undefined || input.signal instanceof AbortSignal);
}
function validMutation(input: ConfirmBoundaryReviewInput | RevokeBoundaryReviewInput, action: "confirm" | "revoke") {
  const extra = action === "confirm" ? ["candidateId", "previewPairId", "listeningConfirmed", "note"] : ["decisionId", "reason"];
  if (!validTarget(input, ["expectedBindingHash", "expectedRevision", "actor", ...extra]) || !hash(input.expectedBindingHash)
    || !Number.isSafeInteger(input.expectedRevision) || input.expectedRevision < 0 || !text(input.actor)) return false;
  if (action === "confirm") {
    const c = input as ConfirmBoundaryReviewInput;
    return text(c.candidateId) && text(c.previewPairId) && c.listeningConfirmed === true && text(c.note, 1024);
  }
  const r = input as RevokeBoundaryReviewInput;
  return text(r.decisionId) && text(r.reason, 1024);
}

export function createBoundaryReviewService(dependencies: BoundaryReviewServiceDependencies): BoundaryReviewOperations {
  const { storage, previewReader } = dependencies;
  const current = (input: ReadBoundaryReviewInput) => previewReader.readBoundaryCandidates({ projectId: input.projectId, boundaryId: input.boundaryId, signal: input.signal });
  const cancelled = () => fail("cancelled", "Boundary review was cancelled; refresh current state before retrying.");
  const readBoundaryReview: BoundaryReviewOperations["readBoundaryReview"] = async input => {
    if (!validTarget(input, [])) return fail("invalid-request", "Supply only the current project and boundary identity.");
    try {
      input.signal?.throwIfAborted();
      const first = await storage.read(input.projectId); if (first.status === "blocked") return first;
      const prepared = await current(input); if (prepared.status === "blocked") return prepared;
      const next = await current(input); if (next.status === "blocked") return next;
      const last = await storage.read(input.projectId); if (last.status === "blocked") return last;
      input.signal?.throwIfAborted();
      if (!equal(prepared, next) || first.documentBytesHash !== last.documentBytesHash)
        return fail("conflict", "Source, preview or review document changed during review read; reload current state.");
      const history = (last.document?.history ?? []).filter(e => e.boundaryId === input.boundaryId);
      const latest = history.at(-1);
      const confirmation = [...history].reverse().find(e => e.action === "confirm");
      const decisions: BoundaryReviewState["decisions"] = confirmation ? [{ decision: confirmation,
        state: latest?.action === "revoke" ? "revoked" : confirmation.schemaVersion !== 2 || confirmation.bindingHash !== next.binding.bindingHash
          || !next.candidates.some(c => equal(c, confirmation.candidate)) ? "stale" : "saved" }] : [];
      return { projectId: input.projectId, boundaryId: input.boundaryId, status: "ready", revision: last.document?.revision ?? 0, binding: next.binding,
        candidates: next.candidates, diagnostics: next.diagnostics, previews: next.previews, decisions, history };
    } catch { return input.signal?.aborted ? cancelled() : fail("unavailable", "Current boundary review could not be read safely. No review was initialized or repaired."); }
  };
  const mutate = async (input: ConfirmBoundaryReviewInput | RevokeBoundaryReviewInput, action: "confirm" | "revoke"): Promise<MutateBoundaryReviewResult> => {
    if (!validMutation(input, action)) return fail("invalid-request", "Supply current binding/revision, actor and exact server IDs with explicit listening/note or a revocation reason. Paths, frames and force flags are not accepted.");
    if (input.signal?.aborted) return cancelled();
    try {
      let revalidationFailure: BoundaryReviewBlocked | undefined;
      const result = await storage.withMutation(input.projectId, async () => {
        input.signal?.throwIfAborted();
        const snapshot = await storage.read(input.projectId); if (snapshot.status === "blocked") return snapshot;
        if ((snapshot.document?.revision ?? 0) !== input.expectedRevision) return fail("conflict", "Review revision changed; reload before saving.");
        if (snapshot.document && snapshot.document.schemaVersion !== 2) return fail("conflict", "Legacy review history remains read-only; preserve its recorded policy and events.");
        const prepared = await current(input); if (prepared.status === "blocked") return prepared;
        if (prepared.binding.bindingHash !== input.expectedBindingHash) return fail("conflict", "Boundary sources changed after preview; reload and listen to current audio.");
        const previous = snapshot.document?.history ?? [];
        const common = { schemaVersion: 2 as const, projectId: input.projectId, boundaryId: input.boundaryId,
          decisionId: dependencies.createId(), revision: input.expectedRevision + 1, actor: input.actor,
          createdAt: dependencies.now(), bindingHash: prepared.binding.bindingHash, previousHash: previous.at(-1)?.hash ?? digest([]) };
        let decision: BoundaryReviewEventV2;
        if (action === "confirm") {
          const c = input as ConfirmBoundaryReviewInput;
          const candidate = prepared.candidates.find(candidate => candidate.candidateId === c.candidateId);
          const previews = prepared.previews.find(pair => pair.previewPairId === c.previewPairId && pair.candidateId === c.candidateId);
          if (prepared.candidates.length !== 1 || !candidate || !previews) return fail("conflict", "Selected candidate or exact original/proposed preview pair is no longer eligible; reload current audio.");
          const event = { ...common, action: "confirm" as const, provenance: "operator-listening" as const,
            listeningConfirmed: true as const, binding: prepared.binding, candidate, previews, judgment: prepared.judgment, note: c.note };
          decision = { ...event, hash: digest(event) };
        } else {
          const r = input as RevokeBoundaryReviewInput;
          const target = previous.filter(e => e.boundaryId === input.boundaryId).at(-1);
          if (!target || target.action !== "confirm" || target.decisionId !== r.decisionId)
            return fail("conflict", "Revocation must target the latest unretracted confirmation at this boundary.");
          const event = { ...common, action: "revoke" as const, targetDecisionId: target.decisionId, reason: r.reason };
          decision = { ...event, hash: digest(event) };
        }
        const base = { schemaVersion: 2 as const, projectId: input.projectId, revision: decision.revision, history: [...previous, decision] };
        const document: BoundaryReviewDocumentV2 = { ...base, hash: digest(base) };
        const proof = (state: BoundaryCandidateState) => action === "confirm" ? {
          binding: state.binding, candidates: state.candidates, previews: state.previews, judgment: state.judgment, crops: state.crops,
        } : { binding: state.binding };
        // Freeze the server-derived proof across all awaited commit barriers.
        const identity = canonicalIdentity(proof(prepared));
        const appended = await storage.append({ projectId: input.projectId, expectedRevision: input.expectedRevision,
          expectedDocumentBytesHash: snapshot.documentBytesHash, document, revalidate: async () => {
            input.signal?.throwIfAborted();
            const fresh = await current(input);
            input.signal?.throwIfAborted();
            if (fresh.status === "blocked") { revalidationFailure = fresh; return false; }
            return canonicalIdentity(proof(fresh)) === identity;
          } });
        if (appended.status === "blocked") return appended;
        return { status: action === "confirm" ? "saved" : "revoked", projectId: input.projectId, boundaryId: input.boundaryId,
          bindingHash: input.expectedBindingHash, revision: document.revision, decision, nextAction: "generate-timeline" };
      });
      // A committed acknowledgment remains authoritative even if cancellation
      // arrives after commit; only failed transactions are reported cancelled.
      if (result.status === "blocked") return input.signal?.aborted ? cancelled() : revalidationFailure ?? result;
      return result;
    } catch { return input.signal?.aborted ? cancelled() : fail("unavailable", "Boundary review could not be saved. Preserve history and restore valid project storage before retrying."); }
  };
  return { readBoundaryReview, confirmBoundaryReview: input => mutate(input, "confirm"), revokeBoundaryReview: input => mutate(input, "revoke"),
    readBoundaryAudio: input => previewReader.readBoundaryAudio(input) };
}
