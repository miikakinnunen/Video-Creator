/**
 * Reconstructs successful renderer outputs from workspace registrations and
 * durable attempt evidence. It never reads renderer persistence paths or
 * treats unregistered temporary output as a successful public artifact.
 */
import type { WorkspaceService } from "../workspace/workspace-service.js";
import {
  renderSrtSubtitleArtifactId,
  renderVideoArtifactId,
  renderVttSubtitleArtifactId,
  type RenderOutputDiscoveryResult,
  type RenderOutputQualityAssessmentEvidence,
  type RenderOutputQualityEvidenceReader,
  type RenderOutputSummary,
  type RenderProjectInput
} from "./index.js";
import type { RenderAttemptRepository } from "./render-attempt-repository.js";

/** Dependencies for restart-safe output discovery. */
export interface DurableRenderOutputDiscoveryDependencies {
  readonly workspace: Pick<WorkspaceService, "loadProject">;
  readonly attemptRepository: RenderAttemptRepository;
  readonly qualityEvidenceReader?: RenderOutputQualityEvidenceReader;
}

/** Public layout-free discovery boundary consumed by renderer reads. */
export interface DurableRenderOutputDiscovery {
  discoverOutputs(input: RenderProjectInput): Promise<RenderOutputDiscoveryResult>;
}

/** Creates discovery backed by the current workspace manifest and attempt history. */
export function createDurableRenderOutputDiscovery(
  dependencies: DurableRenderOutputDiscoveryDependencies
): DurableRenderOutputDiscovery {
  return {
    async discoverOutputs(input) {
      const [loaded, attempts] = await Promise.all([
        dependencies.workspace.loadProject(input),
        dependencies.attemptRepository.listAttempts(input)
      ]);
      const latestAttempt = attempts[0];
      if (loaded.status !== "loaded") return emptyResult(latestAttempt);

      const registeredVideo = loaded.snapshot.manifest.artifacts[renderVideoArtifactId];
      if (registeredVideo === undefined || registeredVideo.type !== "render-video") {
        return emptyResult(latestAttempt);
      }
      const registeredSubtitleRefs = new Set([
        loaded.snapshot.manifest.artifacts[renderSrtSubtitleArtifactId]?.path,
        loaded.snapshot.manifest.artifacts[renderVttSubtitleArtifactId]?.path
      ].filter((path): path is string => path !== undefined));

      const owningAttempt = attempts.find((attempt) => attempt.successfulOutputs?.some(
        (candidate) => candidate.artifactId === renderVideoArtifactId && candidate.artifactRef === registeredVideo.path
      ));
      const output = owningAttempt?.successfulOutputs?.find(
        (candidate) => candidate.artifactId === renderVideoArtifactId && candidate.artifactRef === registeredVideo.path
      );
      if (output === undefined || owningAttempt === undefined) return emptyResult(latestAttempt);

      const qualityAssessment: RenderOutputQualityAssessmentEvidence = output.outputHash === undefined
        || dependencies.qualityEvidenceReader === undefined
        ? { currency: "not-assessed", candidateClassification: "technical-render" }
        : await dependencies.qualityEvidenceReader.readForOutput({
            projectId: input.projectId,
            attemptId: owningAttempt.attemptId,
            outputHash: output.outputHash
          });

      const discovered: RenderOutputSummary = {
        ...output,
        subtitleArtifactRefs: output.subtitleArtifactRefs.filter((path) => registeredSubtitleRefs.has(path)),
        attemptId: owningAttempt.attemptId,
        ...(owningAttempt.renderPackage === undefined ? {} : { renderPackage: owningAttempt.renderPackage }),
        upstream: {
          storyboard: owningAttempt.renderPackage?.storyboardIdentity ?? {
            artifactId: "storyboard",
            artifactVersion: output.sourceStoryboardVersion,
            artifactHash: output.sourceStoryboardHash
          },
          productionTimeline: owningAttempt.renderPackage?.timelineIdentity ?? {
            durationMs: owningAttempt.renderPackage?.renderSettings.durationMs ?? 0
          }
        },
        ...(owningAttempt.inspection === undefined ? {} : { inspection: owningAttempt.inspection }),
        candidateClassification: qualityAssessment.candidateClassification,
        qualityAssessment
      };
      return {
        status: "available",
        outputs: [discovered],
        ...(latestAttempt === undefined || latestAttempt.attemptId === attempts.find(
          (attempt) => attempt.successfulOutputs?.some((candidate) => candidate.artifactRef === discovered.artifactRef)
        )?.attemptId ? {} : { latestAttempt })
      };
    }
  };
}

function emptyResult(latestAttempt: Awaited<ReturnType<RenderAttemptRepository["listAttempts"]>>[number] | undefined): RenderOutputDiscoveryResult {
  return {
    status: "no-outputs-yet",
    outputs: [],
    ...(latestAttempt === undefined ? {} : { latestAttempt })
  };
}
