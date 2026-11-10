/** Prepares genuinely current registered review sources. It owns read-only
 * source/registration barriers and an operation-local audio read policy, not
 * model execution, candidate eligibility, review writes or production output. */
import type { WorkspaceService } from "../workspace/workspace-service.js";
import type { ProductionTimelineInputReader } from "./timeline-input-reader.js";
import type { BoundaryPreviewReaderDependencies } from "./boundary-preview-reader.js";
import type { BoundaryReviewBlocked } from "../shared/boundary-review-contracts.js";
import type { BoundaryDiagnostic } from "../shared/acoustic-boundary-contracts.js";
import { boundaryPreviewLimits } from "./boundary-preview-reader.js";
import { readSourceAudioIdentity, withSourceAudioReadPolicy, SourceAudioReadError } from "../filesystem/source-audio-read.js";
import { inspectNarrationWithoutRecovery, narrationActivationStamp, readCommittedNarrationDocument } from "../narration/narration-activation.js";
import { validateNarrationState } from "../narration/narration-state.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { boundaryDiagnostic } from "./boundary-acoustic-policy.js";
import { hashText } from "../schemas/manifest-serialization.js";
class SourceFailure extends Error {
  constructor(readonly reason: BoundaryReviewBlocked["reason"], readonly code: BoundaryDiagnostic["code"], message: string) { super(message); }
}
export interface BoundaryReviewSourceReaderDependencies {
  /** Internal production reads retain ordinary streaming size policy; preview
   * construction keeps its stricter ceiling by default. Never request-owned. */
  readonly maximumSourceBytes?: number;
  readonly workspace: Pick<WorkspaceService, "loadProject">;
  /** The existing production input adapter. Its downstream audio reads use the
   * same scoped streaming helper, including original/numeric/timing hashes. */
  readonly inputReader: ProductionTimelineInputReader;
}
export function createBoundaryReviewSourceReader(dependencies: BoundaryReviewSourceReaderDependencies): Pick<BoundaryPreviewReaderDependencies, "readCurrent"> {
  return { readCurrent: input => inspectNarrationWithoutRecovery(async () => {
    try {
      return await withSourceAudioReadPolicy({ maximumBytes: dependencies.maximumSourceBytes ?? boundaryPreviewLimits.maximumSourceBytes, signal: input.signal }, async () => {
        const loaded = await dependencies.workspace.loadProject(input);
        if (loaded.status !== "loaded") throw new SourceFailure("not-found", "invalid-ownership", "Current project was not found.");
        const { projectPath, manifest } = loaded.snapshot;
        if (manifest.projectId !== input.projectId) throw new SourceFailure("conflict", "invalid-ownership", "Source project ownership changed.");
        const before = await narrationActivationStamp({ ...input, projectPath });
        if (before.status !== "ready") throw new SourceFailure("unavailable", "storage-failed", before.issues.map(i => i.message).join(" "));
        const bytes = await readCommittedNarrationDocument({ ...input, projectPath });
        const state = bytes && validateNarrationState(JSON.parse(bytes.toString("utf8")));
        if (!state || !state.valid || state.state.projectId !== input.projectId)
          throw new SourceFailure("domain", "invalid-measurements", "Current validated source narration is required before boundary review.");
        const audio = new Map<string, { inputAudioHash: string; registrationHash: string }>();
        // Registration shape is checked before any upstream source preparation.
        for (const segment of state.state.segments) {
          input.signal?.throwIfAborted();
          const registered = manifest.artifacts[`narration-audio-${segment.segmentId}`];
          if (segment.media?.kind !== "verified-audio" || !registered || registered.type !== "narration-audio"
            || registered.stageId !== "narration_subtitles" || registered.path !== segment.media.artifactRef)
            throw new SourceFailure("conflict", "invalid-ownership", "Original narration audio is not registered to the current project/segment. Restore current verified narration before review.");
          const identities = await readSourceAudioIdentity(projectPath, registered.path);
          if (registered.hash !== identities.registrationHash)
            throw new SourceFailure("conflict", "invalid-measurements", "Original audio registration does not match actual source bytes. Restore current registered narration before review.");
          audio.set(segment.segmentId, identities);
        }
        const read = await dependencies.inputReader.read(input);
        if (read.status !== "ready") throw new SourceFailure("domain", "invalid-measurements", read.issues.map(i => i.message).join(" "));
        if (read.value.narration.identity.hash !== state.state.version?.hash
          || read.value.narration.segments.length !== audio.size
          || read.value.narration.segments.some(s => s.inputAudioHash !== audio.get(s.segmentId)?.inputAudioHash))
          throw new SourceFailure("conflict", "invalid-measurements", "Original audio/narration changed during source preparation.");
        // Fresh actual hashes and registrations, never a completed-read cache or
        // client-supplied binding, own the final authority barrier.
        for (const segment of state.state.segments) {
          const current = await readSourceAudioIdentity(projectPath, segment.media!.artifactRef);
          if (canonicalIdentity(current) !== canonicalIdentity(audio.get(segment.segmentId)))
            throw new SourceFailure("conflict", "invalid-measurements", "Original source bytes changed before review preparation settled.");
        }
        const latest = await dependencies.workspace.loadProject(input);
        const finalBytes = await readCommittedNarrationDocument({ ...input, projectPath });
        const after = await narrationActivationStamp({ ...input, projectPath });
        input.signal?.throwIfAborted();
        if (latest.status !== "loaded" || latest.snapshot.projectPath !== projectPath
          || canonicalIdentity(latest.snapshot.manifest) !== canonicalIdentity(manifest)
          || !finalBytes?.equals(bytes!) || after.status !== "ready" || after.identity !== before.identity)
          throw new SourceFailure("conflict", "invalid-measurements", "Project registration, source narration or activation changed during review preparation.");
        return { status: "ready" as const, source: { projectId: input.projectId, projectPath, inputs: read.value } };
      });
    } catch (error) {
      const reason = input.signal?.aborted ? "cancelled" : error instanceof SourceFailure ? error.reason : error instanceof SourceAudioReadError && error.kind === "stale" ? "conflict" : "unavailable";
      const code = error instanceof SourceFailure ? error.code : error instanceof SourceAudioReadError && error.kind === "limit" ? "preview-unavailable" : "invalid-measurements";
      const message = input.signal?.aborted ? "Boundary source preparation was cancelled." : error instanceof Error ? error.message : "Current boundary sources could not be read safely.";
      return { status: "blocked", reason, issues: [boundaryDiagnostic({ bindingHash: hashText(input.projectId), code, affected: [], message,
        remediation: "Restore current approved narration, matching registered original WAVs and source timing/exports; reload review. Oversized sources cannot be previewed, and reads never repair activation or registrations." })] };
    }
  }) };
}
