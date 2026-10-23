/** Production construction for exact-input quality assessment and evidence. */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve } from "node:path";

import type { AssetRightsRegistryService } from "../assets/asset-rights-registry-service.js";
import type { FormattedCaptionCue } from "../narration/index.js";
import type { RenderPackageReadinessResult, RenderPackageService } from "../render-package/index.js";
import type { StoryboardRendererService } from "../render/storyboard-renderer-service.js";
import type { ProductionTimelineSpokenSpan } from "../timeline/index.js";
import type { ProductionTimelineService } from "../timeline/production-timeline-service.js";
import type { VisualMaterializationService } from "../visual-materialization/visual-materialization-service.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import type { QualityContractIssue, QualityPackageEvidence, PublishCandidateQualityService, QualityEvidenceRepository } from "./index.js";
import type { StructuredCaptionQualityInputReader } from "./structured-caption-quality-analyzer.js";
import { defaultPublishCandidateQualityPolicy } from "./policy.js";
import { createNodeQualityMediaProcessExecutor } from "./production-media-quality-analyzer.js";
import { createProductionQualityAnalyzer } from "./production-quality-analyzer.js";
import {
  createProductionRepresentativeFrameAnalyzer,
  createProductionRepresentativeFrameCaptureBoundary
} from "./production-representative-frame-analyzer.js";
import { createProjectLocalQualityEvidenceRepository } from "./project-local-quality-evidence-repository.js";
import { createPublishCandidateQualityService } from "./publish-candidate-quality-service.js";
import { createRevalidatingQualityEvidenceRepository, type QualityCurrentInputReader } from "./revalidating-quality-evidence-repository.js";

export interface ProductionQualityRuntimeDependencies {
  readonly workspace: Pick<WorkspaceService, "loadProject">;
  readonly packages: Pick<RenderPackageService, "checkReadiness">;
  readonly renderer: Pick<StoryboardRendererService, "discoverOutputs" | "dependencies">;
  readonly timeline: Pick<ProductionTimelineService, "read">;
  readonly materialization: Pick<VisualMaterializationService, "readState">;
  readonly assets: Pick<AssetRightsRegistryService, "ensureAssetRegistry">;
  readonly now: () => string;
  readonly createId: () => string;
  readonly timeoutMs?: number;
}

export interface ProductionQualityRuntime {
  readonly repository: QualityEvidenceRepository;
  readonly service: PublishCandidateQualityService;
}

interface QualityRuntimeContext {
  readonly projectPath: string;
  readonly output: Awaited<ReturnType<StoryboardRendererService["discoverOutputs"]>>["outputs"][number] & {
    readonly outputHash: string;
    readonly sizeBytes: number;
    readonly attemptId: string;
  };
  readonly readiness: Extract<RenderPackageReadinessResult, { readonly status: "ready" }>;
  readonly registry: Extract<Awaited<ReturnType<AssetRightsRegistryService["ensureAssetRegistry"]>>, { readonly status: "ready" }>;
}

/** Creates durable production quality services without starting tool processes. */
export function createProductionQualityRuntime(dependencies: ProductionQualityRuntimeDependencies): ProductionQualityRuntime {
  const currentInputReader: QualityCurrentInputReader = {
    async readCurrent(input) {
      const context = await resolveContext(dependencies, input);
      if (context.status === "blocked") return context;
      return {
        status: "current",
        identity: {
          policyId: defaultPublishCandidateQualityPolicy.policyId,
          input: packageEvidence(input.projectId, context.value)
        }
      };
    }
  };
  const baseRepository = createProjectLocalQualityEvidenceRepository({
    projectLocator: {
      async resolveProjectPath(input) {
        const loaded = await dependencies.workspace.loadProject(input);
        return loaded.status === "loaded" ? loaded.snapshot.projectPath : undefined;
      }
    }
  });
  const repository = createRevalidatingQualityEvidenceRepository({ repository: baseRepository, currentInputReader });
  const executor = createNodeQualityMediaProcessExecutor({ now: dependencies.now });
  const contextForAssessment = (assessment: { readonly projectId: string; readonly input: QualityPackageEvidence }) =>
    resolveContext(dependencies, { projectId: assessment.projectId, outputHash: assessment.input.output.outputHash });
  const frameAnalyzer = createProductionRepresentativeFrameAnalyzer({
    inputReader: {
      async read({ assessment }) {
        const context = await contextForAssessment(assessment);
        if (context.status === "blocked") return context;
        const outputPath = safeOutputPath(context.value.projectPath, context.value.output.artifactRef);
        if (outputPath === undefined) return blocked("outputPath", "Technical output reference is not a safe project-local path.");
        const declaration = context.value.readiness.qualityReview;
        if (declaration?.status !== "available") return blocked("qualityReview", "Regenerate the render package with structured representative-frame evidence.");
        return {
          status: "available",
          value: {
            outputPath,
            workingDirectory: context.value.projectPath,
            expectedWidth: context.value.readiness.manifest.renderSettings.width,
            expectedHeight: context.value.readiness.manifest.renderSettings.height,
            reviewPoints: declaration.declaration.reviewPoints
          }
        };
      }
    },
    captureBoundary: createProductionRepresentativeFrameCaptureBoundary({
      executor,
      timeoutMs: dependencies.timeoutMs ?? 120_000
    })
  });
  const analyzer = createProductionQualityAnalyzer({
    tools: {
      ffmpeg: dependencies.renderer.dependencies.ffmpeg,
      ffprobe: dependencies.renderer.dependencies.ffprobe
    },
    executor,
    timeoutMs: dependencies.timeoutMs ?? 120_000,
    mediaInputReader: {
      async read({ assessment }) {
        const context = await contextForAssessment(assessment);
        if (context.status === "blocked") return context;
        const outputPath = safeOutputPath(context.value.projectPath, context.value.output.artifactRef);
        return outputPath === undefined
          ? blocked("outputPath", "Technical output reference is not a safe project-local path.")
          : { status: "available", value: { outputPath, workingDirectory: context.value.projectPath } };
      }
    },
    captionInputReader: createProductionCaptionQualityInputReader(dependencies),
    traceabilityInputReader: {
      async read({ assessment }) {
        const context = await contextForAssessment(assessment);
        if (context.status === "blocked") return context;
        const materialization = await dependencies.materialization.readState({ projectId: assessment.projectId });
        if (materialization.status !== "ready") return blocked("materialization", "Current visual materialization evidence is unavailable.");
        const memberByPath = new Map(context.value.readiness.members.map((member) => [member.path, member]));
        const requiredMembers = context.value.readiness.manifest.frozenMedia.flatMap((frozen) => {
          const member = memberByPath.get(frozen.path);
          return member === undefined ? [] : [{ memberPath: frozen.path, assetId: frozen.assetId, contentHash: member.contentHash }];
        });
        const registered = new Map(materialization.materialization.entries.flatMap((entry) =>
          entry.status === "fulfilled" && entry.fulfillment.kind === "registered-asset"
            ? [[entry.fulfillment.assetId, entry.fulfillment.contentHash] as const]
            : []));
        return {
          status: "available",
          value: {
            requiredMembers,
            materializations: requiredMembers.flatMap((member) => registered.has(member.assetId)
              ? [{ ...member, contentHash: registered.get(member.assetId)! }]
              : []),
            assets: Object.values(context.value.registry.registry.assets).map((asset) => ({
              assetId: asset.assetId,
              sourceLabel: asset.attribution?.text ?? asset.sourceReference?.publisher ?? asset.sourceReference?.title ?? asset.assetId,
              rightsStatus: asset.approvalStatus === "approved" ? "approved" : asset.rightsStatus,
              attributionHash: hash({ attribution: asset.attribution, sourceReference: asset.sourceReference, rightsStatus: asset.rightsStatus })
            }))
          }
        };
      }
    },
    expectedReader: {
      async read({ assessment }) {
        const context = await contextForAssessment(assessment);
        if (context.status === "blocked") return context;
        const settings = context.value.readiness.manifest.renderSettings;
        return { status: "available", value: { durationSeconds: settings.durationMs / 1_000, width: settings.width, height: settings.height, fps: settings.fps } };
      }
    },
    representativeFrameAnalyzer: frameAnalyzer
  });
  const service = createPublishCandidateQualityService({
    repository,
    currentInputReader,
    scheduler: { schedule: (_input, run) => queueMicrotask(() => { void run(); }) },
    analyzers: [analyzer],
    policy: defaultPublishCandidateQualityPolicy,
    now: dependencies.now,
    createAssessmentId: () => `quality-assessment-${dependencies.createId()}`,
    createReportId: () => `quality-report-${dependencies.createId()}`,
    createBaselineId: () => `quality-baseline-${dependencies.createId()}`,
    createDecisionId: () => `quality-decision-${dependencies.createId()}`
  });
  return { repository, service };
}

/** Resolves registered global captions and canonical scene membership for the production analyzer. */
export function createProductionCaptionQualityInputReader(
  dependencies: ProductionQualityRuntimeDependencies
): StructuredCaptionQualityInputReader {
  return {
    async read({ assessment }) {
      const context = await resolveContext(dependencies, { projectId: assessment.projectId, outputHash: assessment.input.output.outputHash });
      if (context.status === "blocked") return context;
      const timeline = await dependencies.timeline.read({ projectId: assessment.projectId });
      if (timeline.status !== "current") return blocked("timeline", "Current production timeline caption evidence is unavailable.");
      const captionPath = safeOutputPath(context.value.projectPath, timeline.timeline.inputs.captions.richJsonArtifactRef);
      if (captionPath === undefined) return blocked("captions", "Rich caption evidence is not a safe project-local path.");
      const cues = await readCaptionCues(captionPath);
      if (cues === undefined) return blocked("captions", "Rich caption evidence is missing or invalid; regenerate captions and retry.");
      const spans = timeline.timeline.spans.filter((span): span is ProductionTimelineSpokenSpan => span.kind === "spoken");
      const cueSpans = new Map<string, ProductionTimelineSpokenSpan[]>();
      for (const span of spans) {
        for (const cueId of span.cueIds) cueSpans.set(cueId, [...(cueSpans.get(cueId) ?? []), span]);
      }
      const known = new Set<string>();
      const pacing = timeline.timeline.pacing;
      const mapped = new Map(pacing?.captionMappings.map(cue => [cue.cueId, cue]));
      const duration = timeline.timeline.coverage.totalDurationSeconds;
      const tolerance = timeline.timeline.coverage.toleranceSeconds;
      for (const [index, cue] of cues.entries()) {
        if (cue === null || typeof cue !== "object" || typeof cue.cueId !== "string" || cue.cueId.length === 0 || typeof cue.text !== "string") {
          return blocked(`captions.cues.${index}`, "Rich caption cue identity or text is invalid; regenerate captions and the timeline.");
        }
        if (known.has(cue.cueId)) return invalidCaptionInput(cue.cueId, "Rich caption cue identity is duplicated.", cue.segmentId);
        known.add(cue.cueId);
        if (!Number.isFinite(cue.startSeconds) || !Number.isFinite(cue.endSeconds) || cue.endSeconds <= cue.startSeconds || cue.startSeconds < 0 || cue.endSeconds > duration + tolerance) {
          return invalidCaptionInput(cue.cueId, "Rich caption interval must be finite, positive and within the canonical video clock.", cue.segmentId);
        }
        const linked = cueSpans.get(cue.cueId);
        if (linked?.length !== 1) return invalidCaptionInput(cue.cueId, "Current caption must link to exactly one canonical spoken span.", cue.segmentId);
        const span = linked[0];
        if (pacing) {
          const mapping = mapped.get(cue.cueId);
          const visible = pacing.sceneVisibility.find(scene => scene.sceneId === mapping?.sceneId);
          if (!mapping || !visible || cue.segmentId !== mapping.segmentId ||
              !("sceneId" in cue) || cue.sceneId !== mapping.sceneId ||
              Math.abs(cue.startSeconds - mapping.startSeconds) > 1e-7 ||
              Math.abs(cue.endSeconds - mapping.endSeconds) > 1e-7 ||
              cue.startSeconds < visible.startSeconds - 1e-7 || cue.endSeconds > visible.endSeconds + 1e-7) {
            return invalidCaptionInput(cue.cueId, "Caption does not match its canonical pacing map and scene visibility.", cue.segmentId);
          }
          continue;
        }
        // Canonical allocation assigns scene membership by midpoint, so valid cues may cross scene boundaries.
        const midpoint = (cue.startSeconds + cue.endSeconds) / 2;
        if (cue.segmentId !== span.segmentId || midpoint < span.startSeconds - tolerance || midpoint > span.endSeconds + tolerance) {
          return invalidCaptionInput(cue.cueId, "Caption segment or midpoint does not match its linked canonical spoken span.", cue.segmentId);
        }
      }
      for (const cueId of cueSpans.keys()) {
        if (!known.has(cueId)) return invalidCaptionInput(cueId, "Canonical timeline links to an unknown current rich caption cue.");
      }
      for (const cueId of mapped.keys()) if (!known.has(cueId)) return invalidCaptionInput(cueId, "Pacing map links to an unknown current caption cue.");
      const declaration = context.value.readiness.qualityReview;
      const captionId = context.value.readiness.manifest.captions[0]?.captionId;
      if (captionId === undefined) return blocked("captions", "The render package has no caption track for rich cue evidence.");
      return {
        status: "available",
        value: {
          cues: cues.map((cue) => ({
            cueId: cue.cueId,
            captionId,
            sceneId: mapped.get(cue.cueId)?.sceneId ?? cueSpans.get(cue.cueId)![0].sceneId,
            startSeconds: cue.startSeconds,
            endSeconds: cue.endSeconds,
            text: cue.text
          })),
          ...(declaration?.status === "available" ? { captionRegions: declaration.declaration.captionRegions } : {})
        }
      };
    }
  };
}

function invalidCaptionInput(cueId: string, message: string, segmentId?: string) {
  return { status: "blocked" as const, issues: [{
    code: "inconsistent-evidence" as const, field: `captions.cues.${cueId}`, cueId,
    ...(segmentId === undefined ? {} : { segmentId }),
    message: `${message} Regenerate captions and the canonical timeline before retrying assessment.`,
    recovery: "regenerate-caption-timeline"
  }] };
}

async function resolveContext(
  dependencies: ProductionQualityRuntimeDependencies,
  input: { readonly projectId: string; readonly outputHash: string }
): Promise<{ readonly status: "available"; readonly value: QualityRuntimeContext } | { readonly status: "blocked"; readonly issues: readonly QualityContractIssue[] }> {
  const [loaded, outputs, readiness, registry] = await Promise.all([
    dependencies.workspace.loadProject({ projectId: input.projectId }),
    dependencies.renderer.discoverOutputs({ projectId: input.projectId }),
    dependencies.packages.checkReadiness({ projectId: input.projectId }),
    dependencies.assets.ensureAssetRegistry({ projectId: input.projectId })
  ]);
  if (loaded.status !== "loaded") return blocked("projectId", "Quality project could not be resolved.");
  if (readiness.status !== "ready") return blocked("renderPackage", "A current ready render package is required for assessment.");
  if (registry.status !== "ready") return blocked("attribution", "Current asset attribution evidence is unavailable.");
  const output = outputs.outputs.find((candidate) => candidate.outputHash === input.outputHash);
  if (output === undefined || output.outputHash === undefined || output.sizeBytes === undefined || output.attemptId === undefined || output.renderPackage === undefined) {
    return blocked("outputHash", "The selected successful technical output is unavailable or lacks current identity evidence.");
  }
  if (output.renderPackage.packageHash !== readiness.identity.packageHash || output.renderPackage.packageVersion !== readiness.identity.packageVersion) {
    return blocked("packageHash", "The selected technical output is bound to a different render package.");
  }
  return { status: "available", value: { projectPath: loaded.snapshot.projectPath, output: { ...output, outputHash: output.outputHash, sizeBytes: output.sizeBytes, attemptId: output.attemptId }, readiness, registry } };
}

function packageEvidence(projectId: string, context: QualityRuntimeContext): QualityPackageEvidence {
  return {
    status: "current",
    packageId: context.readiness.identity.packageId,
    packageVersion: context.readiness.identity.packageVersion,
    packageHash: context.readiness.identity.packageHash,
    approvalId: context.output.renderPackage!.approvalId,
    upstreamHash: hash({ package: context.readiness.manifest.upstream, output: context.output.upstream }),
    attributionHash: hash({
      refs: context.readiness.manifest.attributionRefs,
      assets: Object.values(context.registry.registry.assets).map((asset) => ({
        assetId: asset.assetId,
        attribution: asset.attribution,
        rightsStatus: asset.rightsStatus,
        approvalStatus: asset.approvalStatus
      }))
    }),
    output: {
      projectId,
      artifactId: context.output.artifactId,
      attemptId: context.output.attemptId,
      outputHash: context.output.outputHash,
      sizeBytes: context.output.sizeBytes,
      renderedAt: context.output.renderedAt
    }
  };
}

function safeOutputPath(projectPath: string, artifactRef: string): string | undefined {
  if (isAbsolute(artifactRef)) return undefined;
  const resolved = resolve(projectPath, artifactRef);
  const contained = relative(resolve(projectPath), resolved);
  return contained.length > 0 && !contained.startsWith("..") && !isAbsolute(contained) ? resolved : undefined;
}

async function readCaptionCues(path: string): Promise<readonly FormattedCaptionCue[] | undefined> {
  try {
    const parsed = JSON.parse(await readFile(path, "utf8")) as { readonly cues?: unknown };
    return Array.isArray(parsed.cues) ? parsed.cues as readonly FormattedCaptionCue[] : undefined;
  } catch {
    return undefined;
  }
}

function blocked(field: string, message: string) {
  return { status: "blocked" as const, issues: [{ code: "unavailable-input" as const, field, message }] };
}

function hash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(value)).digest("hex")}`;
}
