/**
 * Owns bounded producer intent over current production evidence. It records
 * only authorized unresolved compositions and never publishes task results or
 * imports, approves or renders packages. CLI/path parsing is a separate owner.
 */
import { readFile } from "node:fs/promises";
import type { ScenePacingPlan } from "../timeline/scene-pacing-plan.js";
import { dirname, join } from "node:path";
import { serializeAgentHandoffArtifact, validateAgentHandoffRequest } from "../agent-handoff/agent-handoff-artifact.js";
import type { RenderPackageUpstreamIdentities, RenderPackageSceneImageInput } from "../render-package/index.js";
import type { WorkspaceService } from "../workspace/workspace-service.js";
import type { ProductionTimelineService } from "../timeline/production-timeline-service.js";
import { hashVisualCompositionDeclaration, validateVisualMaterialization } from "../visual-materialization/visual-materialization.js";
import type { VisualCompositionDeclaration } from "../visual-materialization/index.js";
import { inspectProductionVisualFile, type ProductionVisualRuntime } from "../visual-materialization/production-visual-runtime.js";
import { createProductionPackagePreparationInspector, type ProductionPackagePreparationIssue } from "./production-package-preparation-inspector.js";
import { createProductionPackageRequestBuilder } from "./production-package-request-builder.js";
import { canonicalPackageInputPath, parseRenderPackageVisualAuthorization } from "./render-package-visual-authorization.js";

export interface RenderPackageVisualProducerDependencies {
  readonly visual: ProductionVisualRuntime;
  readonly workspace: Pick<WorkspaceService, "capability" | "loadProject">;
  readonly timeline: Pick<ProductionTimelineService, "readiness">;
}
export interface RenderPackageVisualProducerInput {
  readonly projectId: string;
  /** Must equal the registered, stored canonical task request. */
  readonly request: unknown;
}
export interface RecordRenderPackageVisualInput extends RenderPackageVisualProducerInput {
  readonly sceneId: string;
  readonly requirementId: string;
  readonly declaration: unknown;
}
export interface CurrentRenderPackageVisualInputs {
  readonly status: "current";
  readonly identities: RenderPackageUpstreamIdentities;
  readonly registrations: readonly { readonly artifactId: string; readonly path: string; readonly type: string; readonly version: number; readonly hash: string }[];
  readonly sceneImages: readonly RenderPackageSceneImageInput[];
  /** Executable production clock. Original narration files are provenance only. */
  readonly pacing?: ScenePacingPlan;
  readonly visualReadiness: "ready" | "blocked";
  readonly pendingGraphics: readonly { readonly sceneId: string; readonly requirementId: string; readonly kind: string }[];
}
export interface RenderPackageVisualProducerFailure {
  readonly status: "blocked" | "conflict";
  readonly issues: readonly ProductionPackagePreparationIssue[];
}
export type InspectRenderPackageVisualResult = CurrentRenderPackageVisualInputs | RenderPackageVisualProducerFailure;
export type RecordRenderPackageVisualResult = { readonly status: "saved" | "unchanged"; readonly current: CurrentRenderPackageVisualInputs } | RenderPackageVisualProducerFailure;
export interface RenderPackageVisualProducer {
  inspect(input: RenderPackageVisualProducerInput): Promise<InspectRenderPackageVisualResult>;
  recordComposition(input: RecordRenderPackageVisualInput): Promise<RecordRenderPackageVisualResult>;
}

export function createRenderPackageVisualProducer(dependencies: RenderPackageVisualProducerDependencies): RenderPackageVisualProducer {
  const { visual, workspace, timeline } = dependencies;
  const inspector = createProductionPackagePreparationInspector({ workspace, storyboard: visual.storyboard, timeline, assets: visual.assets, materialization: visual.persistence, fileReferences: visual.fileReferences });
  const builder = createProductionPackageRequestBuilder({ workspace, inspector, fileReferences: { inspectIdentity: (input) => inspectProductionVisualFile(input, true) } });
  const recording = new Set<string>();

  async function authorized(input: RenderPackageVisualProducerInput) {
    const valid = validateAgentHandoffRequest(input.request);
    if (!valid.valid || valid.artifact.taskKind !== "render-package") return fail("visual-producer-invalid-request", "Use a canonical prepared render-package task request.");
    const request = valid.artifact;
    const scope = parseRenderPackageVisualAuthorization(request.instructions);
    if (scope === undefined || scope.projectId !== input.projectId) return fail("visual-producer-authorization-missing", "Explicitly prepare inputs and create a refreshed request with bounded graphic authorization.");
    const loaded = await workspace.loadProject({ projectId: input.projectId });
    if (loaded.status !== "loaded") return fail("visual-producer-project-not-found", "Open the project identified by the task request.");
    if ((await visual.projectLocator.resolve({ projectId: input.projectId })).status !== "ready") return fail("visual-producer-project-not-found", "Configure the exact writable project root.");
    const registration = loaded.snapshot.manifest.artifacts[`agent-handoff-${request.taskId}-request`];
    const requestPath = registration?.path;
    if (!canonicalPackageInputPath(requestPath) || registration?.type !== "agent-handoff-request" || requestPath.split("/").at(-2) !== request.taskId || requestPath.split("/").at(-1) !== "request.json" || request.statusRef !== `${dirname(requestPath)}/status.json`) return fail("visual-producer-unregistered-request", "Use the registered request for this project and task; existing task history remains unchanged.");
    const identity = await inspectProductionVisualFile({ projectPath: loaded.snapshot.projectPath, path: requestPath }, true);
    if (identity.status !== "verified" || identity.contentHash !== registration.hash || serializeAgentHandoffArtifact(JSON.parse(await readFile(join(loaded.snapshot.projectPath, requestPath), "utf8"))) !== serializeAgentHandoffArtifact(request)) return fail("visual-producer-request-changed", "Restore the stored registered task request or explicitly create a refreshed request.");
    // Only ledger evolution is owned by composition recording. Other registered
    // inputs remain pinned to the task, including the registry reused by graphics.
    const stale = scope.registrations.filter((prior) => prior.artifactId !== "visual-materialization" && serializeAgentHandoffArtifact(loaded.snapshot.manifest.artifacts[prior.artifactId] === undefined ? undefined : {
      artifactId: loaded.snapshot.manifest.artifacts[prior.artifactId].artifactId,
      path: loaded.snapshot.manifest.artifacts[prior.artifactId].path,
      type: loaded.snapshot.manifest.artifacts[prior.artifactId].type,
      version: loaded.snapshot.manifest.artifacts[prior.artifactId].version,
      hash: loaded.snapshot.manifest.artifacts[prior.artifactId].hash
    }) !== serializeAgentHandoffArtifact(prior));
    if (stale.length > 0) return { status: "blocked" as const, issues: stale.map((entry) => ({ code: "visual-producer-stale-input", field: entry.artifactId, message: `Current ${entry.artifactId} differs from the task's registered input. Create a refreshed request.`, recovery: "refresh-package-request" })) };
    const current = await builder.prepare({ projectId: input.projectId, operatorConstraints: scope.operatorConstraints });
    if (current.status !== "ready") return current;
    if (current.preparation?.required !== false) return fail("visual-producer-preparation-required", "Prepare missing ledger/registry records explicitly in the application and create a refreshed task request.");
    const currentScope = parseRenderPackageVisualAuthorization(current.request.instructions)!;
    if (serializeAgentHandoffArtifact(scope.sceneImages ?? []) !== serializeAgentHandoffArtifact(currentScope.sceneImages ?? [])) return fail("visual-producer-stale-image-input", "Current scene image identities or framing differ from this task. Create a fresh package request; existing task/package history is preserved.");
    if (serializeAgentHandoffArtifact(scope.storyboard) !== serializeAgentHandoffArtifact(currentScope.storyboard) ||
        serializeAgentHandoffArtifact(request.expectedInputs) !== serializeAgentHandoffArtifact(current.request.expectedInputs) ||
        serializeAgentHandoffArtifact(request.expectedOutputs) !== serializeAgentHandoffArtifact(current.request.expectedOutputs) ||
        serializeAgentHandoffArtifact(request.projectArtifacts) !== serializeAgentHandoffArtifact(current.request.projectArtifacts) ||
        serializeAgentHandoffArtifact(scope.registrations.map(({ artifactId, path, type }) => ({ artifactId, path, type }))) !== serializeAgentHandoffArtifact(currentScope.registrations.map(({ artifactId, path, type }) => ({ artifactId, path, type })))) return fail("visual-producer-stale-authorization", "Current storyboard, declarations or canonical input coverage differs from the task. Create a refreshed request.");
    const inspected = await inspector.inspect({ projectId: input.projectId });
    if (inspected.status !== "authorable") return inspected;
    if (scope.requirements.some((prior) => !inspected.storyboard.requirements.some((entry) => entry.sceneId === prior.sceneId && entry.requirementId === prior.requirementId && entry.kind === prior.kind))) return fail("visual-producer-stale-authorization", "The task scope no longer matches the approved scene requirements.");
    return { status: "authorized" as const, scope, inspected, registrations: currentScope.registrations };
  }

  function currentInputs(result: Extract<Awaited<ReturnType<typeof authorized>>, { readonly status: "authorized" }>): CurrentRenderPackageVisualInputs {
    const { inspected, registrations } = result;
    const artifactIdentity = (artifactId: string) => { const entry = registrations.find((entry) => entry.artifactId === artifactId)!; return { artifactId, artifactVersion: entry.version, artifactHash: entry.hash }; };
    const version = inspected.timeline.timeline.version!;
    return { status: "current", identities: {
      storyboardApproval: inspected.storyboard.identity,
      productionTimeline: { artifactId: "production-timeline", artifactVersion: version.version, artifactHash: version.hash, durationMs: Math.round(inspected.timeline.timeline.coverage.totalDurationSeconds * 1000) },
      narration: artifactIdentity("narration-state"), captions: artifactIdentity("narration-subtitles-rich"),
      visualMaterialization: artifactIdentity("visual-materialization"), assetRegistry: artifactIdentity("asset-registry")
    }, registrations, sceneImages: inspected.sceneImages, ...(inspected.timeline.timeline.pacing ? { pacing: inspected.timeline.timeline.pacing } : {}), pendingGraphics: inspected.pendingGraphics, visualReadiness: inspected.visualReadiness };
  }

  return {
    async inspect(input) {
      try { const result = await authorized(input); return result.status === "authorized" ? currentInputs(result) : result; }
      catch (error) { return dependencyFailure(error); }
    },
    async recordComposition(input) {
      if (recording.has(input.projectId)) return conflict(input);
      recording.add(input.projectId);
      try {
        const result = await authorized(input);
        if (result.status !== "authorized") return result;
        if (!result.scope.requirements.some((entry) => entry.sceneId === input.sceneId && entry.requirementId === input.requirementId)) return { status: "blocked", issues: [{ code: "visual-producer-unauthorized-requirement", sceneId: input.sceneId, requirementId: input.requirementId, message: "This scene requirement is outside the task's original graphic scope.", recovery: "refresh-package-request" }] };
        const materialization = result.inspected.materialization!;
        const existing = materialization.entries.find((entry) => entry.sceneId === input.sceneId && entry.requirementId === input.requirementId)!;
        // Validate the candidate through the domain schema before invoking a
        // mutation, so malformed producer JSON creates no failed-attempt files.
        const declaration = input.declaration as VisualCompositionDeclaration;
        let declarationHash: string;
        try { declarationHash = hashVisualCompositionDeclaration(declaration); }
        catch { return { status: "blocked", issues: [{ code: "invalid-composition-declaration", sceneId: input.sceneId, requirementId: input.requirementId, message: "Supply a complete supported composition declaration with sourceRefs, dataIdentities and JSON parameters.", recovery: "correct-composition-declaration" }] }; }
        const candidate = { ...materialization, entries: materialization.entries.map((entry) => entry === existing ? {
          ...entry, status: "fulfilled", fulfillment: { kind: "composition-generated", declaration, declarationHash }
        } : entry) };
        const validation = validateVisualMaterialization(candidate);
        if (!validation.valid) return { status: "blocked", issues: [{ code: "invalid-composition-declaration", sceneId: input.sceneId, requirementId: input.requirementId, message: validation.issues.map((issue) => issue.message).join("; "), recovery: "correct-composition-declaration" }] };
        if (existing.status === "fulfilled") return existing.fulfillment.kind === "composition-generated" && existing.fulfillment.declarationHash === declarationHash
          ? { status: "unchanged", current: currentInputs(result) } : conflict(input);
        // Recheck task/upstream and ledger identity immediately before the public
        // mutation; CLI serialization covers separate producer processes.
        const latest = await authorized(input);
        if (latest.status !== "authorized") return latest;
        if (serializeAgentHandoffArtifact(latest.registrations) !== serializeAgentHandoffArtifact(result.registrations)) return conflict(input);
        const recorded = await visual.materialization.recordCompositionDeclaration({ projectId: input.projectId, sceneId: input.sceneId, requirementId: input.requirementId, declaration,
          expectedStoryboard: result.inspected.storyboard.identity, expectedMaterializationHash: materialization.version!.hash,
          ...(existing.context === undefined ? {} : { context: existing.context }) });
        if (recorded.status !== "saved" && recorded.status !== "unchanged") return { status: "blocked", issues: "issues" in recorded ? recorded.issues : [{ code: "visual-producer-project-not-found", message: "The project disappeared before recording.", recovery: "refresh-package-request" }] };
        const refreshed = await authorized(input);
        return refreshed.status === "authorized" ? { status: recorded.status, current: currentInputs(refreshed) } : refreshed;
      } catch (error) { return dependencyFailure(error); }
      finally { recording.delete(input.projectId); }
    }
  };
}

function fail(code: string, message: string): RenderPackageVisualProducerFailure { return { status: "blocked", issues: [{ code, message, recovery: "refresh-package-request" }] }; }
function dependencyFailure(error: unknown): RenderPackageVisualProducerFailure { return fail("visual-producer-dependency-failed", `Current visual evidence could not be read: ${error instanceof Error ? error.message : String(error)}. Restore project access and retry.`); }
function conflict(input: RecordRenderPackageVisualInput): RenderPackageVisualProducerFailure { return { status: "conflict", issues: [{ code: "visual-producer-conflict", sceneId: input.sceneId, requirementId: input.requirementId, message: "Visual recording conflicts with current or active fulfillment. Refresh inputs and reuse fulfilled evidence; request a new approved workflow for replacement.", recovery: "refresh-package-request" }] }; }
