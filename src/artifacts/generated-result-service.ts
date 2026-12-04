/** Publishes generated receipts and reads frozen candidates under current editorial authority. */
import { rename } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { containedProjectFile } from "../filesystem/contained-project-files.js";
import { writeProjectFileAtomically } from "../filesystem/atomic-project-file.js";
import { ProjectFileTooLarge, readBoundedProjectFile } from "../filesystem/read-bounded-project-file.js";
import { hashArtifactSet, validateArtifactSet } from "./artifact-set.js";
import type { ResearchScriptStoryboardArtifactSet } from "./index.js";
import { artifactActivePath, artifactVersionsDirectory, type ArtifactProjectInput, type ResearchScriptStoryboardArtifactService } from "./research-script-storyboard-artifact-service.js";
import { inspectGeneratedResult, sha256Hex, type GeneratedResultIssue, type InspectedGeneratedImage } from "./generated-result-validation.js";
import { generatedResultLimits, generatedResultReceiptDirectory as receiptRoot, type GeneratedImageProvenance, type GeneratedSceneImageEntry } from "./generated-result-contract.js";
import type { StaticSceneImageDecoder } from "../visual-materialization/static-scene-image-decoder.js";

export interface GeneratedCandidate {
  readonly candidateId: string;
  readonly sceneId: string;
  readonly requirementId: string;
  readonly contentSha256: string;
  readonly fit: GeneratedSceneImageEntry["fit"];
  readonly provenance: GeneratedImageProvenance;
  readonly mediaType: "image/png" | "image/jpeg" | "image/webp";
  readonly byteSize: number;
  readonly width: number;
  readonly height: number;
}

export interface GeneratedResultSnapshot {
  readonly projectId: string;
  readonly resultId: string;
  readonly artifactVersion: { readonly version: number; readonly hash: string };
  readonly candidates: readonly GeneratedCandidate[];
}

export interface GeneratedResultFailure {
  readonly status: "invalid" | "unavailable" | "conflict" | "not-found";
  readonly issues: readonly (GeneratedResultIssue | {
    readonly code: "publication-pending" | "editorial-changed" | "preview-unavailable" | "project-not-found";
    readonly message: string;
  })[];
}

export interface GeneratedResultService {
  importResult(input: ArtifactProjectInput): Promise<{ readonly status: "imported"; readonly result: GeneratedResultSnapshot } | GeneratedResultFailure>;
  readResult(input: ArtifactProjectInput): Promise<{ readonly status: "ready"; readonly result: GeneratedResultSnapshot } | { readonly status: "empty" } | GeneratedResultFailure>;
  readPreview(input: ArtifactProjectInput & { readonly resultId: string; readonly candidateId: string }):
    Promise<{ readonly status: "ready"; readonly mediaType: GeneratedCandidate["mediaType"]; readonly bytes: Buffer } | GeneratedResultFailure>;
}

export interface GeneratedResultDependencies {
  readonly artifacts: Pick<ResearchScriptStoryboardArtifactService, "importArtifactSet" | "dependencies">;
  readonly resolveProject: (input: ArtifactProjectInput) => Promise<{ readonly status: "ready"; readonly projectPath: string } | { readonly status: "not-found" }>;
  readonly decoder: StaticSceneImageDecoder;
}

const currentPath = `${receiptRoot}/current.json`;
const pendingPath = `${receiptRoot}/pending.json`;
const receiptLimit = 2 * generatedResultLimits.manifestBytes;
const activeReadLimit = 4 * generatedResultLimits.editorialBytes;

interface Receipt extends GeneratedResultSnapshot {
  readonly schemaVersion: 1;
  readonly activeFileSha256: string;
}

export function createGeneratedResultService({ artifacts, decoder, resolveProject }: GeneratedResultDependencies): GeneratedResultService {
  async function current(projectPath: string, projectId: string): Promise<
    { status: "ready"; result: GeneratedResultSnapshot } | { status: "empty" } | GeneratedResultFailure> {
    const receipt = await readReceipt(projectPath, currentPath, projectId);
    const pending = receipt === undefined ? await readReceipt(projectPath, pendingPath, projectId) : undefined;
    if (receipt === undefined && pending === undefined) return { status: "empty" };
    const active = await activeIdentity(projectPath);
    if (receipt !== undefined && active?.sha256 === receipt.activeFileSha256 &&
        active.version.version === receipt.artifactVersion.version && active.version.hash === receipt.artifactVersion.hash) {
      return { status: "ready", result: snapshot(receipt) };
    }
    const attempted = pending ?? await readReceipt(projectPath, pendingPath, projectId);
    if (attempted !== undefined && (active?.sha256 === attempted.activeFileSha256 || receipt === undefined && active === undefined)) {
      return incomplete();
    }
    if (receipt !== undefined) {
      if (active !== undefined && await stagedImagesMatch(projectPath, receipt, active)) {
        return { status: "ready", result: { ...snapshot(receipt), artifactVersion: active.version } };
      }
      return failure("conflict", "editorial-changed", "The editorial bundle has changed. Import current generated results or continue with manual image attachment.");
    }
    return { status: "empty" };
  }

  return {
    async importResult(input) {
      let prepared = false;
      try {
        const located = await resolveProject(input);
        if (located.status !== "ready") return projectMissing();
        const { projectPath } = located;
        const active = await activeIdentity(projectPath);
        const inspected = await inspectGeneratedResult({
          decoder, readSources: request => artifacts.dependencies.sourceCollectionReader.read(request)
        }, { ...input, projectPath });
        if (inspected.status !== "validated") return inspected;

        let receipt: Receipt | undefined;
        const imported = await artifacts.importArtifactSet({ ...input, artifactSet: inspected.artifactSet, publication: {
          projectPath,
          expectedVersion: active?.version ?? null,
          async prepare({ version, serialized }) {
            const artifactVersion = { version: version.version, hash: version.hash };
            const activeFileSha256 = sha256Hex(Buffer.from(serialized));
            const resultId = identity([input.projectId, version.version, version.hash, activeFileSha256, inspected.manifestSha256]);
            const candidates: GeneratedCandidate[] = [];
            for (const image of inspected.images) {
              const candidate = candidateFrom(resultId, image);
              const path = candidatePath(resultId, candidate.candidateId);
              const existing = await readBoundedProjectFile(projectPath, path, candidate.byteSize).catch(error => {
                if (error instanceof ProjectFileTooLarge) return undefined;
                throw error;
              });
              if (!existing?.equals(image.bytes)) await writeProjectFileAtomically(projectPath, path, image.bytes);
              candidates.push(candidate);
            }
            receipt = { schemaVersion: 1, projectId: input.projectId, resultId, artifactVersion, activeFileSha256, candidates };
            await writeProjectFileAtomically(projectPath, pendingPath, JSON.stringify(receipt));
            prepared = true;
          },
          async commit() {
            const pending = await containedProjectFile(projectPath, pendingPath);
            const current = await containedProjectFile(projectPath, currentPath);
            await rename(pending, current);
          }
        } });
        if (imported.status === "imported" && receipt !== undefined) return { status: "imported", result: snapshot(receipt) };
        if (prepared) return incomplete();
        if (imported.status === "not-found") return projectMissing();
        if (imported.status === "invalid") {
          const conflict = imported.issues.find(issue => issue.code === "artifact-edit-conflict");
          if (conflict) return failure("conflict", "editorial-changed", conflict.message);
          return failure("invalid", "invalid-editorial", `Correct and republish the editorial JSON. ${imported.issues[0]?.message ?? ""}`);
        }
        return storageUnavailable();
      } catch {
        return prepared ? incomplete() : storageUnavailable();
      }
    },
    async readResult(input) {
      try {
        const located = await resolveProject(input);
        return located.status === "ready" ? await current(located.projectPath, input.projectId) : projectMissing();
      } catch { return storageUnavailable(); }
    },
    async readPreview(input) {
      if (!hex(input.resultId) || !hex(input.candidateId)) return previewMissing();
      try {
        const located = await resolveProject(input);
        if (located.status !== "ready") return projectMissing();
        const { projectPath } = located;
        const state = await current(projectPath, input.projectId);
        if (state.status !== "ready") return state.status === "empty" ? previewMissing() : state;
        if (state.result.resultId !== input.resultId) return previewStale();
        const candidate = state.result.candidates.find(item => item.candidateId === input.candidateId);
        if (candidate === undefined) return previewMissing();
        const bytes = await readBoundedProjectFile(projectPath, candidatePath(input.resultId, candidate.candidateId), candidate.byteSize);
        if (bytes === undefined || bytes.length !== candidate.byteSize || sha256Hex(bytes) !== candidate.contentSha256) {
          return previewMissing();
        }
        const latest = await current(projectPath, input.projectId);
        if (latest.status !== "ready" || latest.result.resultId !== input.resultId) return previewStale();
        return { status: "ready", bytes, mediaType: candidate.mediaType };
      } catch { return previewMissing(); }
    }
  };
}

function snapshot({ projectId, resultId, artifactVersion, candidates }: Receipt): GeneratedResultSnapshot {
  return { projectId, resultId, artifactVersion, candidates };
}

function candidateFrom(resultId: string, entry: InspectedGeneratedImage): GeneratedCandidate {
  const { sceneId, requirementId, sha256: contentSha256, fit, provenance, image, bytes } = entry;
  if (!previewMediaType(image.mediaType)) throw new Error("Unrecognized inspected image MIME.");
  return { candidateId: identity([resultId, sceneId, requirementId, contentSha256]), sceneId, requirementId,
    contentSha256, fit, provenance, mediaType: image.mediaType, byteSize: bytes.length, width: image.width, height: image.height };
}

function identity(value: readonly (string | number)[]): string {
  return sha256Hex(Buffer.from(JSON.stringify(value)));
}

function candidatePath(resultId: string, candidateId: string): string {
  return `${receiptRoot}/${resultId}/${candidateId}.image`;
}

async function activeIdentity(projectPath: string) {
  const bytes = await readBoundedProjectFile(projectPath, artifactActivePath, activeReadLimit);
  if (bytes === undefined) return undefined;
  const value: unknown = JSON.parse(bytes.toString("utf8"));
  if (!record(value) || !versionIdentity(value.version)) throw new Error("Repair or replace the active editorial bundle.");
  return { sha256: sha256Hex(bytes), version: { version: value.version.version, hash: value.version.hash }, value };
}

/** Check the current storyboard against the exact version that staged the images. */
async function stagedImagesMatch(
  projectPath: string,
  receipt: Receipt,
  active: NonNullable<Awaited<ReturnType<typeof activeIdentity>>>
): Promise<boolean> {
  if (receipt.candidates.length === 0 || active.version.version <= receipt.artifactVersion.version) return false;
  const baseline = await readBoundedProjectFile(projectPath,
    `${artifactVersionsDirectory}/v${receipt.artifactVersion.version}.json`, activeReadLimit);
  if (baseline === undefined || sha256Hex(baseline) !== receipt.activeFileSha256) return false;

  const imported = validateArtifactSet(JSON.parse(baseline.toString("utf8")));
  const current = validateArtifactSet(active.value);
  if (!imported.valid || !current.valid || imported.artifactSet.projectId !== receipt.projectId ||
      hashArtifactSet(current.artifactSet) !== active.version.hash) return false;

  return isDeepStrictEqual(imageReviewContent(imported.artifactSet), imageReviewContent(current.artifactSet));
}

function imageReviewContent({
  version, versionHistory, updatedAt, researchBrief, script, storyboard, reviewFlags, ...content
}: ResearchScriptStoryboardArtifactSet) {
  return {
    ...content,
    // Linked script edits also update the narration on their storyboard scenes.
    storyboard: { ...storyboard, scenes: storyboard.scenes.map(({ narration, ...scene }) => scene) },
    reviewFlags: reviewFlags.map(({ resolution, ...flag }) => flag)
  };
}

async function readReceipt(projectPath: string, path: string, projectId: string): Promise<Receipt | undefined> {
  const bytes = await readBoundedProjectFile(projectPath, path, receiptLimit);
  if (bytes === undefined) return undefined;
  const value: unknown = JSON.parse(bytes.toString("utf8"));
  if (!record(value) || value.schemaVersion !== 1 || value.projectId !== projectId || !hex(value.resultId) ||
      !hex(value.activeFileSha256) || !versionIdentity(value.artifactVersion) || !Array.isArray(value.candidates) ||
      value.candidates.length > generatedResultLimits.imageCount) throw new Error("Invalid generated result receipt.");
  const { resultId } = value;
  if (!value.candidates.every(candidate => validCandidate(candidate, resultId))) throw new Error("Invalid generated candidate receipt.");
  return { schemaVersion: 1, projectId, resultId, activeFileSha256: value.activeFileSha256,
    artifactVersion: value.artifactVersion, candidates: value.candidates };
}

function validCandidate(value: unknown, resultId: string): value is GeneratedCandidate {
  return record(value) && typeof value.sceneId === "string" && typeof value.requirementId === "string" &&
    hex(value.contentSha256) && value.candidateId === identity([resultId, value.sceneId, value.requirementId, value.contentSha256]) &&
    (value.fit === "contain" || value.fit === "cover") && previewMediaType(value.mediaType) && positive(value.byteSize) &&
    value.byteSize <= generatedResultLimits.batchBytes && positive(value.width) && positive(value.height) &&
    record(value.provenance) && value.provenance.kind === "ai-generated" && typeof value.provenance.prompt === "string" &&
    (value.provenance.tool === undefined || typeof value.provenance.tool === "string") &&
    (value.provenance.model === undefined || typeof value.provenance.model === "string");
}

function versionIdentity(value: unknown): value is GeneratedResultSnapshot["artifactVersion"] {
  return record(value) && positive(value.version) && typeof value.hash === "string" && /^sha256:[a-f0-9]{64}$/u.test(value.hash);
}

function previewMediaType(value: unknown): value is GeneratedCandidate["mediaType"] {
  return value === "image/png" || value === "image/jpeg" || value === "image/webp";
}

function positive(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function hex(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/u.test(value);
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

type IssueCode = GeneratedResultFailure["issues"][number]["code"];

function failure(status: GeneratedResultFailure["status"], code: IssueCode, message: string): GeneratedResultFailure {
  return { status, issues: [{ code, message }] };
}

function incomplete() {
  return failure("unavailable", "publication-pending", "Generated import publication is incomplete. Restore writable project storage, preserve the saved result and retry Import generated results.");
}

function storageUnavailable() {
  return failure("unavailable", "storage-unavailable", "Restore access to writable project storage and valid editorial files, then retry generated import.");
}

function previewMissing() {
  return failure("not-found", "preview-unavailable", "The generated preview is unavailable. Refresh storyboard review or reimport the generated result.");
}

function previewStale() {
  return failure("conflict", "editorial-changed", "The generated result changed. Refresh storyboard review for the current result.");
}

function projectMissing() {
  return failure("not-found", "project-not-found", "Choose an existing project and retry.");
}
