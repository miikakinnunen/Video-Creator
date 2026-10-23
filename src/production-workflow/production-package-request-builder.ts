/** Owns read-only request derivation. Explicit creation owns domain preparation and task allocation. */
import type { CreateAgentHandoffTaskInput } from "../agent-handoff/agent-skill-handoff-service.js";
import { pacingAudioArtifacts } from "../timeline/pacing-artifacts.js";
import type { AssetFileReferenceChecker } from "../assets/asset-rights-registry-service.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import type { ProductionPackagePreparationInspector, ProductionPackagePreparationIssue } from "./production-package-preparation-inspector.js";
import type { VisualMaterializationStoryboardRequirementInput } from "../visual-materialization/materialization-input-reader.js";
import { canonicalPackageInputPath, compatibleOperatorConstraints, formatRenderPackageVisualAuthorization, renderPackageVisualAuthorizationSchemaId } from "./render-package-visual-authorization.js";

export type ProductionPackageRequest = CreateAgentHandoffTaskInput["request"] & { readonly taskKind: "render-package" };

/** Eligibility is for external authoring; pending graphics still block package sealing and rendering. */
export interface ProductionPackagePreparationSummary {
  readonly required: boolean;
  readonly missingArtifacts: readonly string[];
  readonly pendingGraphics: readonly VisualMaterializationStoryboardRequirementInput[];
  readonly visualReadiness: "ready" | "blocked";
}

export type PrepareProductionPackageRequestResult =
  | { readonly status: "ready"; readonly request: ProductionPackageRequest; readonly preparation?: ProductionPackagePreparationSummary }
  | { readonly status: "blocked"; readonly issues: readonly ProductionPackagePreparationIssue[] };

export interface ProductionPackageRequestBuilder {
  /** Inspection never initializes files. Missing preparable registrations are declared separately. */
  prepare(input: { readonly projectId: string; readonly operatorConstraints?: string }): Promise<PrepareProductionPackageRequestResult>;
}

export interface ProductionPackageRequestBuilderDependencies {
  readonly workspace: Pick<WorkspaceService, "capability" | "loadProject">;
  readonly inspector?: ProductionPackagePreparationInspector;
  /** Reports workspace registration hashes (UTF-8 file hashing), not frozen-media byte hashes. */
  readonly fileReferences?: Pick<AssetFileReferenceChecker, "inspectIdentity">;
}

export function createProductionPackageRequestBuilder(dependencies: ProductionPackageRequestBuilderDependencies): ProductionPackageRequestBuilder {
  return {
    async prepare(input) {
      if (dependencies.inspector === undefined || dependencies.fileReferences?.inspectIdentity === undefined) return blocked([{ code: "preparation-dependency-missing", message: "Configure the read-only preparation inspector and fileReferences.inspectIdentity before requesting external authoring." }]);
      const operatorConstraints = input.operatorConstraints ?? "";
      if (!compatibleOperatorConstraints(operatorConstraints)) return blocked([{ code: "package-authoring-constraint-conflict", message: "Remove instructions that conflict with approved original-graphic scope; media acquisition, editorial/audio edits, import, approval and final rendering belong to their application workflows.", recovery: "refresh-package-request" }]);
      try {
        const inspected = await dependencies.inspector.inspect(input);
        if (inspected.status !== "authorable") return inspected;
        const { timeline } = inspected.timeline;
        const artifacts = inspected.snapshot.manifest.artifacts;
        const required: { artifactId: string; path: string; type: string }[] = [
          { artifactId: "research-script-storyboard-artifacts", path: "artifacts/research-script-storyboard/active.json", type: "research-script-storyboard-artifact-set" },
          { artifactId: "production-timeline", path: "artifacts/production-timeline/active.json", type: "production-timeline" },
          { artifactId: "narration-state", path: timeline.inputs.narration.artifactRef, type: "narration-state" },
          { artifactId: "narration-speech-timing", path: timeline.inputs.speechTiming.artifactRef, type: "speech-timing" },
          { artifactId: "narration-subtitles-rich", path: timeline.inputs.captions.richJsonArtifactRef, type: "subtitle-rich-json" },
          { artifactId: "narration-subtitles-srt", path: timeline.inputs.captions.srtArtifactRef, type: "subtitle-srt" },
          { artifactId: "narration-subtitles-vtt", path: timeline.inputs.captions.vttArtifactRef, type: "subtitle-vtt" }
        ];
        for (const span of timeline.spans) if (span.kind === "spoken" && !required.some((entry) => entry.path === span.audioArtifactRef)) required.push({ artifactId: `narration-audio-${span.segmentId}`, path: span.audioArtifactRef, type: "narration-audio" });
        if (timeline.pacing) required.push(...pacingAudioArtifacts(timeline.pacing));
        const missingArtifacts: string[] = [];
        for (const [artifactId, path, type, missing] of [
          ["asset-registry", "assets/asset-registry.json", "asset-registry", inspected.preparationRequired.registry],
          ["visual-materialization", "artifacts/visual-materialization/active.json", "visual-materialization", inspected.preparationRequired.materialization]
        ] as const) {
          if (missing) missingArtifacts.push(artifactId);
          else required.push({ artifactId, path, type });
        }
        required.sort((a, b) => a.artifactId < b.artifactId ? -1 : a.artifactId > b.artifactId ? 1 : 0);
        const issues: ProductionPackagePreparationIssue[] = [];
        for (const expected of required) {
          const registered = artifacts[expected.artifactId];
          if (registered?.artifactId !== expected.artifactId || registered.path !== expected.path || registered.type !== expected.type || !canonicalPackageInputPath(registered.path) || !Number.isInteger(registered.version) || registered.version < 1 || !/^sha256:[a-f0-9]{64}$/u.test(registered.hash)) {
            issues.push({ code: "package-input-registration-invalid", field: expected.artifactId, message: `Restore the canonical current ${expected.artifactId} registration through its domain workflow, then refresh the package request.`, recovery: "restore-current-registration" });
            continue;
          }
          const identity = await dependencies.fileReferences.inspectIdentity({ projectPath: inspected.snapshot.projectPath, path: registered.path });
          if (identity.status !== "verified" || identity.contentHash !== registered.hash) issues.push({ code: "package-input-identity-invalid", field: expected.artifactId, message: `Restore current registered bytes for ${expected.artifactId} (${expected.path}), then refresh the package request.`, recovery: "restore-current-registration" });
        }
        if (issues.length > 0) return blocked(issues);
        const pendingGraphics = [...inspected.pendingGraphics].sort((a, b) => a.sceneId < b.sceneId ? -1 : a.sceneId > b.sceneId ? 1 : a.requirementId < b.requirementId ? -1 : a.requirementId > b.requirementId ? 1 : 0);
        return {
          status: "ready",
          preparation: { required: missingArtifacts.length > 0, missingArtifacts, pendingGraphics, visualReadiness: inspected.visualReadiness },
          request: {
            taskKind: "render-package", targetSkill: "codex",
            expectedInputs: required.map((entry) => ({ inputId: entry.artifactId, ...entry })),
            expectedOutputs: [
              { outputId: "render-package-manifest", type: "structured-json", path: "render-package/manifest.json", schemaId: "video-render-package.v1" },
              { outputId: "render-package-report", type: "markdown-companion", path: "render-package/report.md" }
            ],
            projectArtifacts: required.map((entry) => entry.artifactId),
            instructions: formatRenderPackageVisualAuthorization({
              schemaId: renderPackageVisualAuthorizationSchemaId, projectId: input.projectId, storyboard: inspected.storyboard.identity,
              requirements: pendingGraphics.map((entry) => ({ ...entry, kind: entry.kind as "typography-only" | "generated-graphic" })),
              registrations: required.map((entry) => ({ ...entry, version: artifacts[entry.artifactId].version, hash: artifacts[entry.artifactId].hash })),
              ...(inspected.sceneImages.length === 0 ? {} : { sceneImages: inspected.sceneImages }),
              operatorConstraints
            })
          }
        };
      } catch {
        return blocked([{ code: "preparation-inspection-failed", message: "Current package input inspection failed. Restore input access or configure the public preparation dependencies, then refresh and retry." }]);
      }
    }
  };
}

function blocked(issues: readonly ProductionPackagePreparationIssue[]): PrepareProductionPackageRequestResult { return { status: "blocked", issues }; }
