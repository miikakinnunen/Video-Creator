import { readSourceAudioIdentity } from "../filesystem/source-audio-read.js";
import { createBoundaryReviewReader } from "../timeline/boundary-review-reader.js";
/** Provider-free read graph: same current-authority validators, no initialization. */
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createWorkspaceService } from "../workspace/workspace-service.js";
import { createEditorialArtifactReader } from "../artifacts/research-script-storyboard-artifact-service.js";
import { createApprovalWorkflowReader } from "../approvals/approval-workflow-service.js";
import { readProjectSourceCollection } from "../sources/source-discovery-capture-service.js";
import { hashSourceCollectionContent } from "../sources/source-collection.js";
import { createNumericSpeechRuntime } from "../narration/numeric-speech-runtime.js";
import { createProductionSpeechTimingReader } from "../narration/production-speech-timing-service.js";
import { readCaptionWordingAcceptances } from "../narration/caption-wording-acceptance.js";
import { readCommittedNarrationDocument } from "../narration/narration-activation.js";
import { validateNarrationState } from "../narration/narration-state.js";
import { narrationSpeechTimingPath } from "../narration/narration-subtitle-service.js";
import type { SpeechTimingFile } from "../narration/index.js";
import { createProductionTimelineRuntime } from "../timeline/production-timeline-runtime.js";
import { productionScenePacingPolicy } from "../timeline/scene-pacing-policy.js";
import { createProductionVisualRuntime } from "../visual-materialization/production-visual-runtime.js";
import { inspectRenderPackageReferences } from "../render-package/production-reference-inspector.js";
import type { RenderPackageService } from "../render-package/index.js";
import { createProductionRenderRuntime } from "./production-render-runtime.js";
import type { ProductionInspectionConfiguration } from "./production-inspection-executor.js";
import type { ProductionRenderToolAdapters } from "./production-render-tool-adapters.js";

export function createProductionInspectionReaders(configuration: ProductionInspectionConfiguration, tools: ProductionRenderToolAdapters) {
  const workspace = createWorkspaceService({ workspaceRoot: configuration.workspaceRoot });
  const now = () => new Date().toISOString();
  const artifacts = createEditorialArtifactReader({ workspace, sourceCollectionReader: { async read(input) {
    const result = await readProjectSourceCollection({ workspace }, input);
    if (result.status !== "ready") return { status: "invalid", issues: result.status === "invalid" ? result.issues : ["Restore the current source collection before readiness inspection."] };
    return { status: "read", sourceIds: Object.keys(result.collection.sources), sourceRecords: Object.values(result.collection.sources),
      sourceCollectionHash: hashSourceCollectionContent(result.collection),
      ...(result.collection.approval?.status === "approved" ? { approvedSourceCollectionHash: result.collection.approval.collectionHash } : {}) };
  } } });
  let packages: RenderPackageService | undefined;
  const approvals = createApprovalWorkflowReader({ workspace, now, artifactMetadataReader: artifacts,
    renderPackageMetadataReader: { readApprovalMetadata: input => {
      if (!packages) throw new Error("Inspection package reader is not initialized");
      return packages.readApprovalMetadata(input);
    } } });
  const locate = async (projectId: string) => {
    const result = await workspace.loadProject({ projectId });
    return result.status === "loaded" ? result.snapshot.projectPath : undefined;
  };
  const readJson = async (projectId: string, path: string) => {
    const root = await locate(projectId);
    if (!root) return undefined;
    try { return JSON.parse(await readFile(join(root, path), "utf8")); }
    catch (error) { if (error instanceof Error && "code" in error && error.code === "ENOENT") return undefined; throw error; }
  };
  const numericSpeech = createNumericSpeechRuntime({ workspace, artifacts, approvals, now, createId: randomUUID });
  const productionTiming = createProductionSpeechTimingReader({ numericSpeechReader: numericSpeech,
    narrationReader: { async readCurrent(input) {
      const projectPath = await locate(input.projectId);
      if (!projectPath) return undefined;
      const bytes = await readCommittedNarrationDocument({ ...input, projectPath });
      const value = bytes && validateNarrationState(JSON.parse(bytes.toString("utf8")));
      return value?.valid ? value.state : undefined;
    } },
    audioHasher: { async hash(input) {
      const root = await locate(input.projectId);
      if (!root) throw new Error("Narration project was not found");
      return (await readSourceAudioIdentity(root, input.audioArtifactRef)).inputAudioHash;
    } },
    timingStore: {
      readCurrent: input => readJson(input.projectId, narrationSpeechTimingPath) as Promise<SpeechTimingFile | undefined>,
      async readWordingAcceptances(input) {
        const projectPath = await locate(input.projectId);
        return projectPath ? readCaptionWordingAcceptances(projectPath) : [];
      }
    },
    rawStore: {
      readRaw: input => readJson(input.projectId, "artifacts/narration/speech-alignment-raw.json") as Promise<SpeechTimingFile | undefined>,
      readFailure: input => readJson(input.projectId, "artifacts/narration/speech-caption-failure.json")
    }
  });
  const boundaryReviewDocuments = createBoundaryReviewReader({ resolveProject: locate });
  const timeline = createProductionTimelineRuntime({ workspace, artifacts, approvals, productionTiming, numericSpeechReader: numericSpeech, boundaryReviewDocuments,
    now, createId: randomUUID, pacingPolicy: productionScenePacingPolicy(configuration.pacingPolicy),
    speechEdgeOptions: configuration.speechEdgeOptions });
  const visual = createProductionVisualRuntime({ workspace, artifacts, approvals, now, createId: randomUUID,
    projectLocator: { async resolve(input) {
      const projectPath = await locate(input.projectId);
      return projectPath ? { status: "ready", projectPath } : { status: "not-found" };
    } } });
  const runtime = createProductionRenderRuntime({ repositoryRoot: configuration.repositoryRoot ?? process.cwd(),
    workspace, artifacts, approvals, timeline, materialization: visual.materialization, assets: visual.assets,
    referenceInspector: { inspectReferences: inspectRenderPackageReferences }, now, createId: randomUUID,
    environment: configuration.environment, minimumDiskBytes: configuration.minimumRenderDiskBytes,
    overrides: { toolAdapters: tools } });
  packages = runtime.packages;
  return { workspace, artifacts, approvals, timeline, boundaryReviewDocuments, visual, runtime, now, dependencies: runtime.renderer.dependencies };
}
