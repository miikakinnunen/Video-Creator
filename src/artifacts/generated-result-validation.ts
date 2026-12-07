/** Owns producer file inspection. Publication consumes only the verified snapshot. */
import { createHash } from "node:crypto";
import { TextDecoder } from "node:util";
import { ProjectFileTooLarge, readBoundedProjectFile } from "../filesystem/read-bounded-project-file.js";
import type { ReadArtifactSourceCollectionResult, ArtifactProjectInput } from "./research-script-storyboard-artifact-service.js";
import type { ResearchScriptStoryboardArtifactSet } from "./index.js";
import type { InspectSceneImageResult, StaticSceneImageDecoder } from "../visual-materialization/static-scene-image-decoder.js";
import { validateArtifactSet } from "./artifact-set.js";
import { generatedResultLimits, generatedResultPaths, isImportedImageProvenance, type GeneratedSceneImageEntry } from "./generated-result-contract.js";

export interface GeneratedResultIssue {
  readonly code: "missing-handoff" | "invalid-manifest" | "invalid-editorial" | "identity-mismatch" | "invalid-mapping" |
    "invalid-file" | "size-limit" | "invalid-image" | "decoder-unavailable" | "storage-unavailable";
  readonly message: string;
  readonly sceneId?: string;
  readonly path?: string;
}

export interface InspectedGeneratedImage extends GeneratedSceneImageEntry {
  readonly bytes: Buffer;
  readonly image: Extract<InspectSceneImageResult, { status: "verified" }>;
}

export type GeneratedResultValidation =
  | { readonly status: "validated"; readonly artifactSet: ResearchScriptStoryboardArtifactSet; readonly manifestSha256: string;
      readonly artifactSetSha256: string; readonly images: readonly InspectedGeneratedImage[] }
  | { readonly status: "invalid" | "unavailable"; readonly issues: readonly GeneratedResultIssue[] };

export interface GeneratedResultValidationDependencies {
  readonly decoder: StaticSceneImageDecoder;
  readonly readSources: (input: ArtifactProjectInput) => Promise<ReadArtifactSourceCollectionResult>;
}

/** Reads the producer handoff without publishing anything to the active editorial or visual state. */
export async function inspectGeneratedResult(
  dependencies: GeneratedResultValidationDependencies,
  input: ArtifactProjectInput & { readonly projectPath: string }
): Promise<GeneratedResultValidation> {
  const { projectPath, projectId } = input;
  try {
    const manifestBytes = await readInput(projectPath, generatedResultPaths.manifest, generatedResultLimits.manifestBytes);
    const manifest = parseJson(manifestBytes);
    if (!object(manifest) || manifest.schemaVersion !== 1 || !text(manifest.projectId) ||
        !digest(manifest.artifactSetSha256) || !Array.isArray(manifest.images)) {
      throw invalid("invalid-manifest", "Publish a valid v1 generated scene image manifest, then retry import.", { path: generatedResultPaths.manifest });
    }
    if (manifest.projectId !== projectId) throw invalid("identity-mismatch", "The manifest identifies a different project. Generate output for the selected project.");
    if (manifest.images.length > generatedResultLimits.imageCount) {
      throw invalid("size-limit", `Reduce the batch to at most ${generatedResultLimits.imageCount} images and republish the result.`);
    }
    const editorialBytes = await readInput(projectPath, generatedResultPaths.editorial, generatedResultLimits.editorialBytes);
    const artifactSetSha256 = sha256Hex(editorialBytes);
    if (artifactSetSha256 !== manifest.artifactSetSha256) {
      throw invalid("identity-mismatch", "The editorial JSON digest differs from the manifest. Finish or rerun generation and retry.");
    }
    const candidate = parseJson(editorialBytes);
    if (object(candidate) && text(candidate.projectId) && candidate.projectId !== projectId) {
      throw invalid("identity-mismatch", "The editorial JSON identifies a different project. Generate output for the selected project.");
    }
    const sources = await dependencies.readSources({ projectId });
    if (sources.status !== "read") throw unavailable("storage-unavailable", "Restore access to the project source collection and retry import.");
    const validation = validateArtifactSet(candidate, { knownSourceIds: sources.sourceIds });
    if (!validation.valid) {
      throw invalid("invalid-editorial", `Correct and republish the schema-3 editorial JSON. ${validation.issues[0]?.message ?? ""}`, { path: generatedResultPaths.editorial });
    }
    const entries = matchEntries(manifest.images, validation.artifactSet);
    const images = await inspectImages(projectPath, entries, dependencies.decoder);
    return { status: "validated", artifactSet: validation.artifactSet, artifactSetSha256, manifestSha256: sha256Hex(manifestBytes), images };
  } catch (error) {
    if (error instanceof InvalidGeneratedResult) return { status: error.status, issues: [error.issue] };
    return { status: "unavailable", issues: [{ code: "storage-unavailable", message: "Restore access to the project handoff and source files, then retry import." }] };
  }
}

function matchEntries(values: readonly unknown[], artifactSet: ResearchScriptStoryboardArtifactSet): GeneratedSceneImageEntry[] {
  const scenes = new Map(artifactSet.storyboard.scenes.map(scene => [scene.sceneId, scene.visualRequirement]));
  const seen = new Set<string>();
  return values.map((value, index) => {
    if (!isEntry(value)) {
      const sceneId = object(value) && text(value.sceneId) ? value.sceneId : undefined;
      throw invalid("invalid-manifest", `Correct the fields in manifest image ${index + 1} and republish the manifest.`, { sceneId, path: generatedResultPaths.manifest });
    }
    const requirement = scenes.get(value.sceneId);
    if (requirement?.kind !== "supplied-image" || requirement.requirementId !== value.requirementId || seen.has(value.sceneId)) {
      throw invalid("invalid-mapping", `Scene ${value.sceneId} must identify one unique supplied-image requirement in the editorial JSON. Correct the mapping and republish.`, value);
    }
    if (!value.path.startsWith(`${generatedResultPaths.images}/`) || /[\\:\u0000-\u001f]/u.test(value.path) ||
        value.path.split("/").some(part => part === "" || part === "." || part === "..")) {
      throw invalid("invalid-file", `Put the image for scene ${value.sceneId} in the generated image directory and republish its project-relative path.`, value);
    }
    seen.add(value.sceneId);
    const { sceneId, requirementId, path, sha256, fit, provenance } = value;
    if (provenance.kind === "archival") {
      const { kind, sourceUrl, credit, rightsStatus, rightsNotes } = provenance;
      return { sceneId, requirementId, path, sha256, fit, provenance: { kind, sourceUrl, credit, rightsStatus, rightsNotes } };
    }
    const { kind, prompt, tool, model } = provenance;
    return { sceneId, requirementId, path, sha256, fit, provenance: { kind, prompt, tool, model } };
  });
}

async function inspectImages(projectPath: string, entries: readonly GeneratedSceneImageEntry[], decoder: StaticSceneImageDecoder) {
  const images: InspectedGeneratedImage[] = [];
  let remaining = Number(generatedResultLimits.batchBytes);
  for (const entry of entries) {
    if (decoder.configurationIssue !== undefined) throw unavailable("decoder-unavailable", decoder.configurationIssue.message, entry);
    const maxBytes = Math.min(remaining, decoder.limits.maxEncodedBytes);
    const bytes = await readInput(projectPath, entry.path, maxBytes, entry.sceneId);
    remaining -= bytes.length;
    if (sha256Hex(bytes) !== entry.sha256) {
      throw invalid("identity-mismatch", `The image digest for scene ${entry.sceneId} changed. Finish or rerun generation and retry.`, entry);
    }
    const image = await decoder.inspect(bytes);
    if (image.status === "rejected") {
      if (image.reason === "decoder-unavailable" || image.reason === "invalid-configuration") throw unavailable("decoder-unavailable", image.message, entry);
      throw invalid(image.reason.endsWith("-limit") ? "size-limit" : "invalid-image", image.message, entry);
    }
    images.push({ ...entry, bytes, image });
  }
  return images;
}

async function readInput(projectPath: string, path: string, maxBytes: number, sceneId?: string): Promise<Buffer> {
  let bytes: Buffer | undefined;
  try {
    bytes = await readBoundedProjectFile(projectPath, path, maxBytes);
  } catch (error) {
    if (error instanceof ProjectFileTooLarge) {
      throw invalid("size-limit", `Reduce the generated file to fit within the remaining ${maxBytes}-byte limit and republish.`, { sceneId, path });
    }
    if (error instanceof Error && "code" in error && ["EACCES", "EPERM", "EIO", "EMFILE", "ENFILE"].includes(String(error.code))) {
      throw unavailable("storage-unavailable", "Restore read access to the project file and retry import.", { sceneId, path });
    }
    throw invalid("invalid-file", "Use a stable regular file inside the project, without symbolic links, and republish the result.", { sceneId, path });
  }
  if (bytes === undefined) {
    throw invalid(sceneId === undefined ? "missing-handoff" : "invalid-file",
      "Finish publishing the generated result and retry import. For editorial JSON alone, use the pasted JSON import.", { sceneId, path });
  }
  return bytes;
}

export function sha256Hex(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function parseJson(bytes: Buffer): unknown {
  try { return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)); }
  catch { return undefined; }
}

function isEntry(value: unknown): value is GeneratedSceneImageEntry {
  return object(value) && text(value.sceneId) && text(value.requirementId) && text(value.path) && digest(value.sha256) &&
    (value.fit === "contain" || value.fit === "cover") && isImportedImageProvenance(value.provenance);
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function digest(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/u.test(value);
}

class InvalidGeneratedResult extends Error {
  constructor(readonly status: "invalid" | "unavailable", readonly issue: GeneratedResultIssue) {
    super(issue.message);
  }
}

function invalid(code: GeneratedResultIssue["code"], message: string, location?: Pick<GeneratedResultIssue, "sceneId" | "path">) {
  return new InvalidGeneratedResult("invalid", { code, message, sceneId: location?.sceneId, path: location?.path });
}

function unavailable(code: GeneratedResultIssue["code"], message: string, location?: Pick<GeneratedResultIssue, "sceneId" | "path">) {
  return new InvalidGeneratedResult("unavailable", { code, message, sceneId: location?.sceneId, path: location?.path });
}
