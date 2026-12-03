/**
 * Owns contained local-media inspection and staged project-file promotion.
 * It does not mutate registry or materialization state, fetch remote media, or
 * decide attribution and rights.
 */
import { createHash, randomUUID } from "node:crypto";
import { link, mkdir, open, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, resolve } from "node:path";

import type { AssetReference } from "../assets/index.js";
import type { VisualMaterializationRecoveryAction } from "./index.js";
import { createStaticSceneImageDecoder, type SceneImageRejectionReason, type StaticSceneImageDecoder, type StaticSceneImageDecoderOptions } from "./static-scene-image-decoder.js";
import { containedProjectFile } from "../filesystem/contained-project-files.js";

type LocalVisualMediaFile =
  | { readonly kind: "project-file"; readonly path: string }
  | { readonly kind: "supplied-file"; readonly path: string };

export type LocalVisualMediaCandidate = LocalVisualMediaFile
  | { readonly kind: "staged-image-bytes"; readonly bytes: Buffer };

export type VisualMediaCandidateRejectionReason =
  | "missing"
  | "unsafe"
  | "unsupported"
  | "remote-only"
  | "inspection-failed"
  | "promotion-failed"
  | SceneImageRejectionReason;

export interface VisualMediaCandidateIssue {
  readonly code: "candidate-inspection-failed" | "persistence-failed";
  readonly reason: VisualMediaCandidateRejectionReason;
  readonly message: string;
  readonly recovery: VisualMaterializationRecoveryAction;
}

export type VisualMediaPromotionResult =
  | { readonly status: "promoted" | "existing" }
  | { readonly status: "failed"; readonly issue: VisualMediaCandidateIssue };

export interface PreparedVisualMedia {
  readonly contentHash: string;
  readonly byteSize: number;
  readonly mediaType: string;
  readonly reference: AssetReference;
  /** Server-owned relative path used only by recoverable activation journals. */
  readonly staging?: { readonly partialPath: string };
  promote(): Promise<VisualMediaPromotionResult>;
  discard(): Promise<void>;
  rollback(): Promise<void>;
}

export type PrepareVisualMediaCandidateResult =
  | { readonly status: "prepared"; readonly media: PreparedVisualMedia }
  | { readonly status: "rejected"; readonly issue: VisualMediaCandidateIssue };

export interface VisualMediaCandidateStore {
  prepare(input: {
    readonly projectPath: string;
    readonly candidate: LocalVisualMediaCandidate;
  }): Promise<PrepareVisualMediaCandidateResult>;
}

export interface LocalVisualMediaCandidateStoreOptions {
  /** Roots from which callers may explicitly supply disposable/local files. */
  readonly allowedTemporaryRoots: readonly string[];
  /** Stable partial-file identity source; production defaults to a UUID. */
  readonly createId?: () => string;
}

interface DetectedMedia {
  readonly mediaType: string;
  readonly extension: string;
}

/** Creates the network-free store used to inspect and stage visual media. */
export function createLocalVisualMediaCandidateStore(
  options: LocalVisualMediaCandidateStoreOptions
): VisualMediaCandidateStore {
  return createCandidateStore(options);
}

/** Strict image-only adapter; generic media callers retain their existing allowlist.
 * Runtime construction owns injecting this store for operator image intake.
 */
export function createLocalSceneImageCandidateStore(
  options: LocalVisualMediaCandidateStoreOptions & StaticSceneImageDecoderOptions
): VisualMediaCandidateStore {
  return createCandidateStore(options, createStaticSceneImageDecoder(options));
}

function createCandidateStore(options: LocalVisualMediaCandidateStoreOptions, decoder?: StaticSceneImageDecoder): VisualMediaCandidateStore {
  const createId = options.createId ?? randomUUID;
  return {
    async prepare(input) {
      if (decoder?.configurationIssue !== undefined) return rejected(decoder.configurationIssue.reason, decoder.configurationIssue.message);
      const candidate = input.candidate;
      if (candidate.kind === "staged-image-bytes" && decoder === undefined) return rejected("unsupported", "Use the static scene image intake for staged image bytes.");
      const loaded = candidate.kind === "staged-image-bytes" ? { status: "ready" as const, bytes: candidate.bytes }
        : await readCandidateFile({ projectPath: input.projectPath, candidate }, options.allowedTemporaryRoots, decoder);
      if (loaded.status === "rejected") return loaded;
      const { bytes } = loaded;

      const inspection = decoder === undefined ? undefined : await decoder.inspect(bytes);
      if (inspection?.status === "rejected") return rejected(inspection.reason, inspection.message);
      const detected = inspection?.status === "verified" ? inspection : detectMedia(bytes);
      if (detected === undefined) {
        return rejected("unsupported", "Media candidate is not a supported image or video format.");
      }

      const digest = createHash("sha256").update(bytes).digest("hex");
      const contentHash = `sha256:${digest}`;
      const reference: AssetReference = {
        kind: "project-file",
        path: `assets/media/${digest}.${detected.extension}`
      };
      const destination = join(resolve(input.projectPath), reference.path);
      const partialId = createId();
      if (decoder !== undefined && !/^[a-zA-Z0-9_-]+$/.test(partialId)) return rejected("unsafe", "Configure a safe opaque staging identifier before image intake.");
      const partial = join(resolve(input.projectPath), "assets/media", `.${digest}.${partialId}.partial`);
      const checkDestination = async (createParents = false) => {
        if (decoder === undefined) return;
        await containedProjectFile(input.projectPath, reference.path, createParents);
        await containedProjectFile(input.projectPath, relative(resolve(input.projectPath), partial), createParents);
      };
      try { await checkDestination(true); }
      catch { return rejected("unsafe", "Image destination must use contained project directories and regular files without symbolic links. Restore the intake/media path and retry."); }
      try {
        await mkdir(join(resolve(input.projectPath), "assets/media"), { recursive: true });
        await writeFile(partial, bytes, { flag: "wx" });
      } catch {
        await rm(partial, { force: true });
        return rejected("inspection-failed", "Media candidate could not be staged inside the project.");
      }

      let settled = false;
      let promotedNewFile = false;
      const discard = async (): Promise<void> => {
        if (settled) return;
        settled = true;
        if (decoder !== undefined) {
          // A moved directory can now point elsewhere. Leave private orphan bytes
          // for contained startup cleanup rather than following a replacement link.
          try { await containedProjectFile(input.projectPath, relative(resolve(input.projectPath), partial)); } catch { return; }
        }
        await rm(partial, { force: true });
      };
      const promote = async (): Promise<VisualMediaPromotionResult> => {
        if (settled) {
          return failedPromotion("Prepared media has already been finalized.");
        }
        try {
          await checkDestination();
          const existing = await readOptional(destination);
          if (existing !== undefined) {
            const existingDigest = createHash("sha256").update(existing).digest("hex");
            if (existingDigest !== digest) {
              await discard();
              return failedPromotion("Existing frozen media does not match its content-addressed identity.");
            }
            await discard();
            return { status: "existing" };
          }
          if (decoder === undefined) await rename(partial, destination);
          else {
            try { await link(partial, destination); }
            catch (error) {
              if (isNodeError(error) && error.code === "EEXIST") {
                await checkDestination();
                const concurrent = await readOptional(destination);
                if (concurrent !== undefined && createHash("sha256").update(concurrent).digest("hex") === digest) { await discard(); return { status: "existing" }; }
              }
              throw error;
            }
            promotedNewFile = true;
            await rm(partial, { force: true });
          }
          settled = true;
          promotedNewFile = true;
          return { status: "promoted" };
        } catch {
          await discard();
          return failedPromotion("Media candidate could not be promoted into project storage.");
        }
      };

      return {
        status: "prepared",
        media: {
          contentHash,
          byteSize: bytes.byteLength,
          mediaType: detected.mediaType,
          reference,
          staging: { partialPath: relative(resolve(input.projectPath), partial) },
          promote,
          discard,
          rollback: async () => {
            if (!settled) await discard();
            if (promotedNewFile) {
              promotedNewFile = false;
              await checkDestination();
              await rm(destination, { force: true });
            }
          }
        }
      };
    }
  };
}

async function readCandidateFile(
  input: { readonly projectPath: string; readonly candidate: LocalVisualMediaFile },
  allowedTemporaryRoots: readonly string[],
  decoder?: StaticSceneImageDecoder
): Promise<{ readonly status: "ready"; readonly bytes: Buffer } | Extract<PrepareVisualMediaCandidateResult, { status: "rejected" }>> {
  const containment = await containedCandidatePath(input, allowedTemporaryRoots, decoder !== undefined);
  if (containment.status === "rejected") return containment;
  try {
    const details = await stat(containment.path);
    if (!details.isFile()) return rejected("missing", "Media candidate is missing or not a readable file.");
    if (decoder === undefined) return { status: "ready", bytes: await readFile(containment.path) };
    const { maxEncodedBytes } = decoder.limits;
    const bytes = details.size <= maxEncodedBytes ? await readBoundedImage(containment.path, maxEncodedBytes) : undefined;
    return bytes === undefined
      ? rejected("encoded-limit", `Choose an image no larger than ${maxEncodedBytes} encoded bytes.`)
      : { status: "ready", bytes };
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") return rejected("missing", "Media candidate is missing or not a readable file.");
    return rejected("inspection-failed", "Media candidate could not be inspected.");
  }
}

async function containedCandidatePath(
  input: { readonly projectPath: string; readonly candidate: LocalVisualMediaFile },
  allowedTemporaryRoots: readonly string[],
  rejectLinks = false
): Promise<{ readonly status: "ready"; readonly path: string } | { readonly status: "rejected"; readonly issue: VisualMediaCandidateIssue }> {
  const candidatePath =
    input.candidate.kind === "project-file" && !isAbsolute(input.candidate.path)
      ? resolve(input.projectPath, input.candidate.path)
      : resolve(input.candidate.path);
  const roots = input.candidate.kind === "project-file" ? [input.projectPath] : allowedTemporaryRoots;
  const lexicalRoot = roots.find((root) => isContained(resolve(root), candidatePath));
  if (lexicalRoot === undefined) return rejected("unsafe", "Media candidate is outside the allowed intake roots.");

  try {
    const [canonicalRoot, canonicalCandidate] = await Promise.all([realpath(lexicalRoot), realpath(candidatePath)]);
    if (rejectLinks && (canonicalRoot !== resolve(lexicalRoot) || canonicalCandidate !== candidatePath)) return rejected("unsafe", "Select original image bytes through a contained intake path without symbolic links.");
    if (!isContained(canonicalRoot, canonicalCandidate)) {
      return rejected("unsafe", "Media candidate resolves outside the allowed intake roots.");
    }
    return { status: "ready", path: canonicalCandidate };
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return rejected("missing", "Media candidate is missing or not a readable file.");
    }
    return rejected("inspection-failed", "Media candidate containment could not be verified.");
  }
}

function isContained(root: string, candidate: string): boolean {
  const child = relative(root, candidate);
  return child === "" || (!child.startsWith("..") && !isAbsolute(child));
}

function detectMedia(bytes: Buffer): DetectedMedia | undefined {
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { mediaType: "image/png", extension: "png" };
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mediaType: "image/jpeg", extension: "jpg" };
  }
  const prefix = bytes.subarray(0, 6).toString("ascii");
  if (prefix === "GIF87a" || prefix === "GIF89a") return { mediaType: "image/gif", extension: "gif" };
  if (bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP") {
    return { mediaType: "image/webp", extension: "webp" };
  }
  if (bytes.length >= 12 && bytes.subarray(4, 8).toString("ascii") === "ftyp") {
    return { mediaType: "video/mp4", extension: "mp4" };
  }
  if (bytes.length >= 4 && bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) {
    return { mediaType: "video/webm", extension: "webm" };
  }
  return undefined;
}

function rejected(reason: VisualMediaCandidateRejectionReason, message: string): Extract<PrepareVisualMediaCandidateResult, { readonly status: "rejected" }> {
  return {
    status: "rejected",
    issue: { code: "candidate-inspection-failed", reason, message, recovery: "supply-readable-media" }
  };
}

function failedPromotion(message: string): Extract<VisualMediaPromotionResult, { readonly status: "failed" }> {
  return {
    status: "failed",
    issue: { code: "persistence-failed", reason: "promotion-failed", message, recovery: "retry-materialization-save" }
  };
}

async function readOptional(path: string): Promise<Buffer | undefined> {
  try {
    return await readFile(path);
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") return undefined;
    throw error;
  }
}

/** Bound reads as well as stat: a candidate can grow between metadata and reading. */
async function readBoundedImage(path: string, maximum: number): Promise<Buffer | undefined> {
  const handle = await open(path, "r");
  try {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of handle.createReadStream({ highWaterMark: 64 * 1024, autoClose: false })) {
      size += chunk.length;
      if (size > maximum) return undefined;
      chunks.push(chunk);
    }
    return Buffer.concat(chunks, size);
  } finally { await handle.close(); }
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
