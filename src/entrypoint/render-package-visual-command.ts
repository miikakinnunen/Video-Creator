import { createNumericSpeechRuntime } from "../narration/numeric-speech-runtime.js";
/**
 * Runnable producer orchestration over production domain factories. Owns
 * containment, command setup and a cooperative cross-process producer lock.
 * Request/status/results and package lifecycle remain application-owned.
 */
import { randomUUID } from "node:crypto";
import { constants } from "node:fs";
import { access, lstat, readFile, readdir, realpath } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { createWorkspaceService } from "../workspace/workspace-service.js";
import { loadProjectManifest } from "../workspace/project-loader.js";
import { createEditorialArtifactReader } from "../artifacts/research-script-storyboard-artifact-service.js";
import { readProjectSourceCollection } from "../sources/source-discovery-capture-service.js";
import { hashSourceCollectionContent } from "../sources/source-collection.js";
import { createApprovalWorkflowReader } from "../approvals/approval-workflow-service.js";
import { createProductionSpeechTimingReader } from "../narration/production-speech-timing-service.js";
import { readCaptionWordingAcceptances } from "../narration/caption-wording-acceptance.js";
import { validateNarrationState } from "../narration/narration-state.js";
import { narrationActivePath, narrationSpeechTimingPath } from "../narration/narration-subtitle-service.js";
import type { SpeechTimingFile } from "../narration/index.js";
import { createProductionTimelineRuntime } from "../timeline/production-timeline-runtime.js";
import { createProductionVisualRuntime, inspectProductionVisualFile } from "../visual-materialization/production-visual-runtime.js";
import { createRenderPackageVisualProducer } from "../production-workflow/render-package-visual-producer.js";
import { canonicalPackageInputPath } from "../production-workflow/render-package-visual-authorization.js";
import { createProjectVisualMutationCoordinator } from "../visual-materialization/project-visual-mutation-coordinator.js";

export interface RenderPackageVisualCommandInput {
  readonly projectPath: string;
  readonly requestPath: string;
  readonly operation: "inspect" | "record-composition";
  /** Contained JSON {sceneId, requirementId, declaration}; required for recording. */
  readonly declarationPath?: string;
}
export interface RenderPackageVisualCommandResult {
  readonly ok: boolean;
  readonly code: string;
  readonly data: unknown;
}

export async function runRenderPackageVisualCommand(input: RenderPackageVisualCommandInput): Promise<RenderPackageVisualCommandResult> {
  if (input.operation !== "record-composition") return runUnlocked(input);
  try {
    const result = await createProjectVisualMutationCoordinator().run({ projectPath: input.projectPath }, () => runUnlocked(input));
    return result.status === "completed" ? result.value : failure("visual-producer-conflict", result.message, "conflict");
  } catch (error) { return failure("visual-producer-setup-invalid", `Restore the contained project and writable visual lock: ${error instanceof Error ? error.message : String(error)}`); }
}

async function runUnlocked(input: RenderPackageVisualCommandInput): Promise<RenderPackageVisualCommandResult> {
  try {
    if (input.operation !== "inspect" && input.operation !== "record-composition") return failure("visual-producer-operation-invalid", "Use --operation inspect or record-composition.");
    const projectPath = resolve(input.projectPath);
    if (!(await lstat(projectPath)).isDirectory() || await realpath(projectPath) !== projectPath) return failure("visual-producer-project-path-invalid", "Use the real existing project directory, including for mounted projects.");
    await rejectSymbolicLinks(projectPath);
    const requestPath = containedInput(projectPath, input.requestPath);
    const declarationPath = input.declarationPath === undefined ? undefined : containedInput(projectPath, input.declarationPath);
    if (input.operation === "record-composition" && declarationPath === undefined) return failure("visual-producer-declaration-missing", "Supply --declaration with a contained JSON file containing sceneId, requirementId and declaration.");
    const manifest = await loadProjectManifest(projectPath);
    if (manifest.status !== "loaded") return failure("visual-producer-project-invalid", "Restore a valid project.json in the selected project root before using the producer command.");
    const projectId = manifest.manifest.projectId;
    const workspace = createWorkspaceService({ workspaceRoot: dirname(projectPath) });
    const loaded = await workspace.loadProject({ projectId });
    if (loaded.status !== "loaded" || resolve(loaded.snapshot.projectPath) !== projectPath) return failure("visual-producer-project-conflict", "The exact project root must match its unique workspace project ID. Resolve duplicate project identities and retry.");
    const request: unknown = JSON.parse(await readFile(requestPath, "utf8"));
    const taskId = record(request) ? request.taskId : undefined;
    const registration = typeof taskId === "string" ? loaded.snapshot.manifest.artifacts[`agent-handoff-${taskId}-request`] : undefined;
    if (registration === undefined || resolve(projectPath, registration.path) !== requestPath) return failure("visual-producer-request-invalid", "Use the selected project's registered canonical prepared task request.");
    if (Object.values(loaded.snapshot.manifest.artifacts).some((entry) => !canonicalPackageInputPath(entry.path))) return failure("visual-producer-path-unsafe", "Restore normalized contained workspace registrations before reading producer inputs.");
    let declarationInput: Record<string, unknown> | undefined;
    if (input.operation === "record-composition") {
      const value: unknown = JSON.parse(await readFile(declarationPath!, "utf8"));
      if (!record(value) || typeof value.sceneId !== "string" || typeof value.requirementId !== "string" || value.declaration === undefined) return failure("visual-producer-declaration-invalid", "Declaration JSON requires sceneId, requirementId and a supported declaration object.");
      declarationInput = value;
      await access(projectPath, constants.W_OK);
      await rejectSymbolicLinks(projectPath);
    }
    const now = () => new Date().toISOString();
    const artifacts = createEditorialArtifactReader({ workspace, sourceCollectionReader: { async read(input) {
      const result = await readProjectSourceCollection({ workspace }, input);
      if (result.status !== "ready") return { status: "invalid", issues: result.status === "invalid" ? result.issues : ["Restore the current source collection through the application before authoring."] };
      return { status: "read", sourceIds: Object.keys(result.collection.sources), sourceRecords: Object.values(result.collection.sources), sourceCollectionHash: hashSourceCollectionContent(result.collection),
        ...(result.collection.approval?.status === "approved" ? { approvedSourceCollectionHash: result.collection.approval.collectionHash } : {}) };
    } } });
    const approvals = createApprovalWorkflowReader({ workspace, now, artifactMetadataReader: artifacts });
    const readJson = async (path: string) => { try { return JSON.parse(await readFile(path, "utf8")) as unknown; } catch { return undefined; } };
    const numericSpeechReader = createNumericSpeechRuntime({ workspace, artifacts, approvals, now, createId: randomUUID });
    const productionTiming = createProductionSpeechTimingReader({
      numericSpeechReader,
      narrationReader: { async readCurrent() { const value = validateNarrationState(await readJson(join(projectPath, narrationActivePath))); return value.valid ? value.state : undefined; } },
      audioHasher: { async hash(input) { const file = await inspectProductionVisualFile({ projectPath, path: input.audioArtifactRef }); if (file.status !== "verified") throw new Error(`Restore current contained narration audio: ${input.audioArtifactRef}.`); return file.contentHash; } },
      timingStore: {
        async readCurrent() { return await readJson(join(projectPath, narrationSpeechTimingPath)) as SpeechTimingFile | undefined; },
        readWordingAcceptances: () => readCaptionWordingAcceptances(projectPath)
      }
    });
    const timeline = createProductionTimelineRuntime({ workspace, artifacts, approvals, productionTiming, numericSpeechReader, now, createId: randomUUID });
    const visual = createProductionVisualRuntime({ workspace, artifacts, approvals, now, createId: randomUUID,
      projectLocator: { resolve: async (input) => input.projectId === projectId ? { status: "ready", projectPath } : { status: "not-found" } }
    });
    const producer = createRenderPackageVisualProducer({ workspace, timeline, visual });
    const result = declarationInput === undefined
      ? await producer.inspect({ projectId, request })
      : await producer.recordComposition({ projectId, request, sceneId: declarationInput.sceneId as string, requirementId: declarationInput.requirementId as string, declaration: declarationInput.declaration });
    const ok = result.status === "current" || result.status === "saved" || result.status === "unchanged";
    return { ok, code: ok ? input.operation === "inspect" ? "visual-producer-inspected" : "visual-producer-recorded" : result.status === "conflict" ? "visual-producer-conflict" : "visual-producer-blocked", data: result };
  } catch (error) {
    return failure("visual-producer-setup-invalid", `Restore the existing readable project, contained JSON inputs and writable output paths, then retry: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function containedInput(projectPath: string, input: string): string {
  const path = isAbsolute(input) ? relative(projectPath, input) : input;
  if (!canonicalPackageInputPath(path)) throw new Error(`Input path is not normalized and contained: ${input}`);
  return resolve(projectPath, path);
}
async function rejectSymbolicLinks(root: string): Promise<void> {
  for (const entry of await readdir(root, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) throw new Error(`Symbolic links are not supported in a producer project: ${join(root, entry.name)}`);
    if (entry.isDirectory()) await rejectSymbolicLinks(join(root, entry.name));
  }
}
function record(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function failure(code: string, message: string, status: "blocked" | "conflict" = "blocked"): RenderPackageVisualCommandResult { return { ok: false, code, data: { status, issues: [{ code, message, recovery: "refresh-package-request" }] } }; }
