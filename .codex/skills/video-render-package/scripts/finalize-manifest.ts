#!/usr/bin/env node
import { createHash } from "node:crypto";
import {
  lstat,
  mkdir,
  readFile,
  readdir,
  realpath,
  rename,
  stat,
  writeFile
} from "node:fs/promises";
import { dirname, isAbsolute, join, posix, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";

import {
  hashRenderPackageManifest,
  hashProductionTimeline,
  validateProductionTimeline,
  validateAssetRegistry,
  validateVisualMaterialization,
  validateRenderPackageManifest,
  type RenderPackageManifest,
  type RenderPackageMember
} from "../../../../src/index.ts";

import { containedProjectFile } from "../../../../src/filesystem/contained-project-files.ts";
import { currentSceneImages, validateCurrentSceneImageUses } from "../../../../src/render-package/scene-image-uses.ts";
import { readPacingPackageInputs } from "../../../../src/render-package/pacing-package-inputs.ts";
import { createPacingPackagePlacementInspector } from "../../../../src/render-package/pacing-package-placement.ts";

type DraftMember = Pick<RenderPackageMember, "path" | "role" | "mediaType">;
type ManifestDraft = Omit<RenderPackageManifest, "members" | "packageHash" | "packageVersion" | "createdAt" | "updatedAt"> & {
  readonly members: readonly DraftMember[];
  readonly packageHash?: string;
  readonly packageVersion?: number;
  readonly createdAt?: string;
  readonly updatedAt?: string;
};

const { values } = parseArgs({
  options: {
    project: { type: "string" },
    draft: { type: "string" },
    output: { type: "string", default: "render-package/manifest.json" }
  },
  strict: true
});

if (values.project === undefined || values.draft === undefined) {
  fail("Usage: finalize-manifest.ts --project <project-root> --draft <draft.json> [--output render-package/manifest.json]");
}

const projectRoot = resolve(values.project);
const projectReal = await realpath(projectRoot);
const draftPath = resolvePath(projectRoot, values.draft);
const outputPath = resolvePath(projectRoot, values.output!);

if (draftPath === outputPath) fail("Draft and output paths must differ so an existing valid manifest can be preserved");

const draft = JSON.parse(await readFile(draftPath, "utf8")) as ManifestDraft;
if (draft.qualityReview === undefined) {
  fail("Producer draft must include qualityReview; regenerate with caption regions, review points, scene/visual roles, expected evidence members, and attribution identities");
}
const packageRootPath = resolveContained(projectRoot, draft.packageRoot, "packageRoot");
const packageRootReal = await realpath(packageRootPath);
assertWithin(projectReal, packageRootReal, "packageRoot resolves outside the project");
assertWithin(packageRootReal, outputPath, "manifest output must be inside packageRoot");

const previous = await readOptionalManifest(outputPath);
const declarations = uniqueDeclarations(draft.members);
const members = await Promise.all(declarations.map((member) => inspectMember(projectRoot, projectReal, packageRootReal, member)));

const outputRelative = toProjectPath(projectRoot, outputPath);
const actualFiles = (await walkFiles(packageRootPath))
  .map((path) => toProjectPath(projectRoot, path))
  .filter((path) => path !== outputRelative)
  .sort();
const declaredFiles = members.map((member) => member.path).sort();

const undeclared = actualFiles.filter((path) => !declaredFiles.includes(path));
const missing = declaredFiles.filter((path) => !actualFiles.includes(path));
if (undeclared.length > 0 || missing.length > 0) {
  fail(`Package inventory mismatch${undeclared.length > 0 ? `; undeclared: ${undeclared.join(", ")}` : ""}${missing.length > 0 ? `; missing: ${missing.join(", ")}` : ""}`);
}

const now = new Date().toISOString();
const baseVersion = previous?.packageId === draft.packageId ? previous.packageVersion : 0;
const candidateBase: RenderPackageManifest = {
  ...draft,
  packageVersion: Math.max(1, draft.packageVersion ?? baseVersion + 1),
  packageHash: `sha256:${"0".repeat(64)}`,
  members,
  validation: { status: "valid", issues: [] },
  createdAt: draft.createdAt ?? (previous?.packageId === draft.packageId ? previous.createdAt : now),
  updatedAt: now
};
// Check live supplied images even before an idempotent return; producer output
// never substitutes for current application-owned assignments or source bytes.
await verifySceneImages(candidateBase);
await verifyPacingMedia(candidateBase);
const packageHash = hashRenderPackageManifest(candidateBase);

if (previous !== undefined && previous.packageId === candidateBase.packageId && previous.packageHash === packageHash) {
  process.stdout.write(`${JSON.stringify({ status: "idempotent", output: outputRelative, packageId: previous.packageId, packageVersion: previous.packageVersion, packageHash: previous.packageHash })}\n`);
  process.exit(0);
}

const candidate: RenderPackageManifest = {
  ...candidateBase,
  packageVersion: baseVersion > 0 ? baseVersion + 1 : candidateBase.packageVersion,
  packageHash
};
const validation = validateRenderPackageManifest(candidate);
if (!validation.valid) fail(`Public manifest validation failed: ${JSON.stringify(validation.issues)}`);

await mkdir(dirname(outputPath), { recursive: true });
const temporary = `${outputPath}.tmp-${process.pid}`;
await writeFile(temporary, `${JSON.stringify(candidate, null, 2)}\n`, "utf8");
await rename(temporary, outputPath);

process.stdout.write(`${JSON.stringify({
  status: previous === undefined ? "created" : "successor",
  output: outputRelative,
  packageId: candidate.packageId,
  packageVersion: candidate.packageVersion,
  packageHash: candidate.packageHash,
  memberCount: candidate.members.length
})}\n`);

function resolvePath(project: string, path: string): string {
  return isAbsolute(path) ? resolve(path) : resolve(project, path);
}

function resolveContained(project: string, path: string, field: string): string {
  if (isAbsolute(path) || path.includes("\\") || posix.normalize(path) !== path || path === "." || path.startsWith("../")) {
    fail(`${field} must be a normalized project-relative path`);
  }
  const resolved = resolve(project, path);
  assertWithin(project, resolved, `${field} resolves outside the project`);
  return resolved;
}

function assertWithin(parent: string, child: string, message: string): void {
  const offset = relative(parent, child);
  if (offset === "" || (!offset.startsWith(`..${sep}`) && offset !== ".." && !isAbsolute(offset))) return;
  fail(message);
}

function uniqueDeclarations(value: readonly DraftMember[]): readonly DraftMember[] {
  if (!Array.isArray(value) || value.length === 0) fail("members must be a non-empty declaration array");
  const seen = new Set<string>();
  for (const member of value) {
    if (seen.has(member.path)) fail(`Duplicate member declaration: ${member.path}`);
    seen.add(member.path);
  }
  return value;
}

async function inspectMember(
  project: string,
  projectRealPath: string,
  packageRealPath: string,
  declaration: DraftMember
): Promise<RenderPackageMember> {
  const memberPath = resolveContained(project, declaration.path, `member ${declaration.path}`);
  const info = await lstat(memberPath).catch(() => undefined);
  if (info === undefined || !info.isFile()) fail(`Declared member is missing or not a file: ${declaration.path}`);
  if (info.isSymbolicLink()) fail(`Symbolic-link members are not allowed: ${declaration.path}`);
  const memberReal = await realpath(memberPath);
  assertWithin(projectRealPath, memberReal, `Member resolves outside project: ${declaration.path}`);
  assertWithin(packageRealPath, memberReal, `Member resolves outside packageRoot: ${declaration.path}`);
  const bytes = await readFile(memberReal);
  return {
    ...declaration,
    byteSize: bytes.byteLength,
    contentHash: `sha256:${createHash("sha256").update(bytes).digest("hex")}`
  };
}

async function walkFiles(root: string): Promise<string[]> {
  const entries = await readdir(root, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const path = join(root, entry.name);
    if (entry.isSymbolicLink()) fail(`Symlink is not allowed in packageRoot: ${path}`);
    if (entry.isDirectory()) files.push(...await walkFiles(path));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

function toProjectPath(project: string, path: string): string {
  return relative(project, path).split(sep).join("/");
}

async function readOptionalManifest(path: string): Promise<RenderPackageManifest | undefined> {
  try {
    const info = await stat(path);
    if (!info.isFile()) return undefined;
    const value = JSON.parse(await readFile(path, "utf8"));
    const validation = validateRenderPackageManifest(value);
    return validation.valid ? validation.manifest : undefined;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

/** Verify the actual copied media before idempotent success or manifest writes.
 * Composition placement validation is independently owned by application import.
 */
async function verifyPacingMedia(candidate: RenderPackageManifest): Promise<void> {
  const path = await containedProjectFile(projectRoot, "artifacts/production-timeline/active.json");
  let raw: unknown;
  try { raw = JSON.parse(await readFile(path, "utf8")); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return; throw error; }
  const parsed = validateProductionTimeline(raw);
  if (!parsed.valid) fail("pacing: restore the current valid application timeline before finalization");
  const { timeline } = parsed;
  if (!timeline.pacing) return;
  if (candidate.upstream.productionTimeline.artifactHash !== hashProductionTimeline(timeline) ||
      candidate.upstream.productionTimeline.artifactVersion !== timeline.version?.version) fail("pacing: refresh stale timeline inputs before finalization");
  for (const range of timeline.pacing.sourceRanges) {
    const track = candidate.audioTracks.find(t => t.trackId === range.rangeId);
    const member = candidate.members.find(m => m.path === track?.path && m.role === "audio");
    if (!range.derivedMedia || !member || member.contentHash !== range.derivedMedia.hash) fail(`pacing: freeze exact derived audio for ${range.rangeId}`);
  }
  for (const track of candidate.captions) {
    const source = track.format === "vtt" ? timeline.inputs.captions.vttArtifactRef : timeline.inputs.captions.srtArtifactRef;
    const bytes = await readFile(await containedProjectFile(projectRoot, source));
    const member = candidate.members.find(m => m.path === track.path && m.role === "captions");
    if (!member || member.contentHash !== `sha256:${createHash("sha256").update(bytes).digest("hex")}`) fail("pacing: freeze the mapped production captions, not source-clock exports");
  }
  const pacing = await readPacingPackageInputs(projectRoot, timeline);
  if (pacing) {
    const inspected = await Promise.all(candidate.members.map(async member => ({ ...member, resolvedProjectPath: await containedProjectFile(projectRoot, member.path) })));
    const issues = await createPacingPackagePlacementInspector().inspect({ manifest: candidate, members: inspected, pacing });
    if (issues.length) fail(`pacing: ${JSON.stringify(issues)}`);
  }
}

async function verifySceneImages(candidate: RenderPackageManifest): Promise<void> {
  const read = async (path: string) => {
    try { return JSON.parse(await readFile(await containedProjectFile(projectRoot, path), "utf8")); }
    catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined; throw error; }
  };
  const rawLedger = await read("artifacts/visual-materialization/active.json");
  if (rawLedger === undefined) {
    if ((candidate.sceneImageUses?.length ?? 0) > 0) fail("sceneImageUses: restore current application visual ledger, then regenerate");
    return;
  }
  const ledger = validateVisualMaterialization(rawLedger);
  if (!ledger.valid || ledger.materialization.projectId !== candidate.projectId) fail("sceneImageUses: restore a valid current project visual ledger, then regenerate");
  const registered = ledger.materialization.entries.some((entry) => entry.status === "fulfilled" && entry.fulfillment.kind === "registered-asset");
  if (!registered && (candidate.sceneImageUses?.length ?? 0) === 0) return;
  const registry = validateAssetRegistry(await read("assets/asset-registry.json"));
  if (!registry.valid || registry.registry.projectId !== candidate.projectId) fail("sceneImageUses: restore the current project asset registry, then regenerate");
  const images = currentSceneImages(ledger.materialization, registry.registry);
  const issues = validateCurrentSceneImageUses(candidate, images);
  if (issues.length > 0) fail(`sceneImageUses: ${JSON.stringify(issues)}`);
  for (const image of images) {
    const bytes = await readFile(await containedProjectFile(projectRoot, image.sourcePath));
    const hash = `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
    if (hash !== image.contentHash || bytes.byteLength !== image.byteSize) fail(`sceneImageUses: restore exact registered source bytes for ${image.sceneId}/${image.requirementId}, then regenerate`);
  }
}
