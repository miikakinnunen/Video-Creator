/** Runs the independent local model only on cache misses. Evidence is persisted
 * inside the coordinated timeline successor, so a failed attempt activates none. */
import { NumericAcousticReferenceError } from "./timeline-acoustic-reference-groups.js";
import { numericSpeechRecovery } from "../shared/numeric-speech-issues.js";
import { createHash, randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { containedProjectFile } from "../filesystem/contained-project-files.js";
import { executeNarrationWorker, createNodeNarrationProcessExecutor, type NarrationProcessExecutor } from "../narration/narration-process.js";
import { canonicalIdentity } from "../visual-materialization/scene-image-authority.js";
import { createSpeechEdgeContexts } from "./speech-edge-contexts.js";
import { hashSceneSpeechEdgeEvidence, sceneSpeechEdgeModel, sceneSpeechEdgeRuntime, sceneSpeechEdgeBindingHash, validateSceneSpeechEdgeEvidence,
  type SceneSpeechEdgeProvider, type SceneSpeechEdgeEvidence } from "./scene-acoustic-boundaries.js";
import type { ProductionTimelineIssue } from "./index.js";

export interface SceneSpeechEdgeProcessOptions {
  readonly executable?: string;
  readonly workerPath?: string;
  readonly modelDirectory?: string;
  readonly temporaryRoot?: string;
  readonly timeoutMs?: number;
  readonly executor?: NarrationProcessExecutor;
}
export const sceneSpeechEdgeModelDirectoryName = "wav2vec2-large-xlsr-53-english-1069a135";
export function defaultSceneSpeechEdgeModelDirectory(cacheRoot = join(process.env.XDG_CACHE_HOME ?? join(homedir(), ".cache"), "video-creator", "narration")): string {
  return join(cacheRoot, "acoustic-edges", sceneSpeechEdgeModelDirectoryName);
}
export const acousticModelFiles = Object.freeze({
  "model_quantized.onnx": sceneSpeechEdgeModel.modelSha256, "vocab.json": sceneSpeechEdgeModel.vocabSha256,
  "config.json": sceneSpeechEdgeModel.configSha256, "preprocessor_config.json": sceneSpeechEdgeModel.preprocessorSha256,
});
const maximumBytes = 4 * 1024 * 1024;
const setup = "Run uv sync --project runtime/narration, then uv run --project runtime/narration python scripts/setup_acoustic_alignment.py. For a custom modelDirectory, pass --model-directory with that same directory. Retry Generate timeline.";
async function hashFile(path: string): Promise<string> {
  const hash = createHash("sha256");
  for await (const bytes of createReadStream(path)) hash.update(bytes);
  return hash.digest("hex");
}

export function createSceneSpeechEdgeProvider(options: SceneSpeechEdgeProcessOptions & {
  readonly projectPath: string;
  readonly readCachedEvidence?: () => Promise<unknown>;
}): SceneSpeechEdgeProvider {
  return { async verify(request) {
    const first = request.boundaries[0];
    const blocked = (code: ProductionTimelineIssue["code"], message: string) => ({ status: "blocked" as const, issues: [{ code, message,
      sceneId: first?.outgoingSceneId, segmentId: first?.outgoingSegmentId,
      scriptSectionId: request.inputs.narration.segments.find(s => s.segmentId === first?.outgoingSegmentId)?.scriptSectionId }] });
    if (request.signal?.aborted) return blocked("pacing-tool-unavailable", "Acoustic verification was cancelled. Retry Generate timeline when ready.");
    if (options.timeoutMs !== undefined && (!Number.isSafeInteger(options.timeoutMs) || options.timeoutMs <= 0 || options.timeoutMs > 2_147_483_647))
      return blocked("pacing-tool-unavailable", "Configure acoustic timeoutMs as a positive integer within the supported timer range, then retry Generate timeline.");
    if (request.bindingHash !== sceneSpeechEdgeBindingHash(request.inputs, request.boundaries))
      return blocked("unsafe-scene-boundary", "Acoustic verification request does not bind current source inputs. Refresh current source timing and regenerate.");
    let contexts: ReturnType<typeof createSpeechEdgeContexts>;
    try { contexts = createSpeechEdgeContexts(request.inputs, request.boundaries); }
    catch (error) {
      if (error instanceof NumericAcousticReferenceError) return { status: "blocked", issues: error.issues.map(i => ({ ...i, remediation: numericSpeechRecovery(i.code) })) };
      return blocked("unsafe-scene-boundary", `${error instanceof Error ? error.message : "Invalid independent alignment context."} Review approved narration and word alignment.`); }
    const hasCurrentContexts = (evidence: SceneSpeechEdgeEvidence) => evidence.boundaries.every((b, i) => b.crops.every((c, j) =>
      c.contextHash === contexts[i].crops[j].contextHash));
    try {
      const cached = await options.readCachedEvidence?.();
      if (request.signal?.aborted) return blocked("pacing-tool-unavailable", "Acoustic verification was cancelled. Retry Generate timeline when ready.");
      if (validateSceneSpeechEdgeEvidence(cached, request.inputs, request.boundaries) && hasCurrentContexts(cached))
        return { status: "verified", evidence: cached };
    } catch { return blocked("pacing-storage-failed", "Cached acoustic evidence could not be read. Restore readable timeline storage and regenerate."); }
    const modelDirectory = options.modelDirectory ?? defaultSceneSpeechEdgeModelDirectory();
    try {
      for (const [file, expected] of Object.entries(acousticModelFiles)) if (await hashFile(join(modelDirectory, file)) !== expected)
        return blocked("pacing-tool-unavailable", `Pinned acoustic model identity is invalid. ${setup}`);
    } catch { return blocked("pacing-tool-unavailable", `Pinned acoustic model is unavailable. ${setup}`); }
    let cursor = 0;
    const sources = [];
    try {
      for (const source of request.inputs.narration.segments) {
        const audioFile = await containedProjectFile(options.projectPath, source.audioArtifactRef);
        if (`sha256:${await hashFile(audioFile)}` !== source.inputAudioHash) return blocked("pacing-media-invalid", "Source audio changed before acoustic verification. Restore current verified narration and regenerate.");
        sources.push({ segmentId: source.segmentId, audioFile, inputAudioHash: source.inputAudioHash,
          sampleRate: source.sampleRate!, channels: source.channels!, frameCount: Math.round(source.durationSeconds * source.sampleRate!), offsetSeconds: cursor });
        cursor += source.durationSeconds;
      }
    } catch { return blocked("pacing-media-invalid", "Source audio is unavailable or outside the project. Restore verified source WAVs before pacing."); }
    // The worker consumes crops, not the full source authority repeated on each
    // context. Keep that authority in local context hashes and validated evidence.
    const payload = { modelDirectory, sources, contexts: contexts.map(({ referenceAuthority: _authority, ...context }) => context) };
    if (Buffer.byteLength(JSON.stringify(payload)) > maximumBytes) return blocked("unsafe-scene-boundary", "Acoustic alignment contexts exceed the bounded worker request. Review scene/word grouping before regeneration.");
    let invocation: string | undefined;
    const storageFailure = () => blocked("pacing-storage-failed", "Acoustic temporary storage is unavailable. Restore a writable temporaryRoot with free space, then retry Generate timeline.");
    try {
      try { invocation = await mkdtemp(join(options.temporaryRoot ?? tmpdir(), "scene-edges-")); }
      catch { return storageFailure(); }
      const executor = options.executor ?? createNodeNarrationProcessExecutor();
      const result = await executeNarrationWorker({ requestId: randomUUID(), operation: "verify-scene-edges", payload,
        temporaryRoot: invocation, timeoutMs: options.timeoutMs ?? 180_000, signal: request.signal }, {
        executable: options.executable ?? process.env.NARRATION_PYTHON ?? join(process.cwd(), "runtime/narration/.venv/bin/python"),
        workerPath: options.workerPath ?? join(process.cwd(), "scripts/acoustic_boundary_worker.py"),
        executor: { async execute(input) {
          const outcome = await executor.execute(input);
          return outcome.status === "exited" && Buffer.byteLength(outcome.stdout) > maximumBytes
            ? { status: "exited", exitCode: 1, stdout: "", stderr: "" } : outcome;
        } },
      });
      if (result.status === "failed") return blocked("pacing-tool-unavailable", `Independent acoustic worker failed (${result.issue.code}). ${setup}`);
      if (request.signal?.aborted) return blocked("pacing-tool-unavailable", "Acoustic verification was cancelled. Retry Generate timeline when ready.");
      const path = await containedProjectFile(result.temporaryDirectory, result.response.outputFile);
      if ((await stat(path)).size > maximumBytes) return blocked("pacing-tool-unavailable", "Acoustic worker output exceeded its size limit. Verify the local worker/runtime and retry.");
      const data = JSON.parse(await readFile(path, "utf8"));
      if (canonicalIdentity(data) !== canonicalIdentity(result.response.data)) return blocked("pacing-tool-unavailable", "Acoustic worker output and response disagree. Verify the local worker/runtime and retry.");
      if (data.status !== "verified") return blocked(data.issueCode === "source-media-invalid" ? "pacing-media-invalid" : "pacing-tool-unavailable",
        data.issueCode === "source-media-invalid" ? "Source PCM changed or has an unsupported native format. Restore verified WAVs and regenerate." : `Independent acoustic model could not verify these contexts. ${setup}`);
      if (!Array.isArray(data.boundaries) || data.boundaries.length !== contexts.length) return blocked("unsafe-scene-boundary", "Independent acoustic worker returned incomplete scene evidence. Verify the worker and regenerate.");
      if (canonicalIdentity(data.runtime) !== canonicalIdentity(sceneSpeechEdgeRuntime))
        return blocked("pacing-tool-unavailable", `Independent acoustic runtime versions differ from the pinned configuration. ${setup}`);
      const referenceAuthority = contexts[0]?.referenceAuthority;
      if (!referenceAuthority) return blocked("unsafe-scene-boundary", "No complete acoustic reference context is available. Review source support and regenerate.");
      const base = { schemaVersion: 2 as const, algorithmVersion: 3 as const, referenceAuthority, bindingHash: request.bindingHash,
        model: sceneSpeechEdgeModel, runtime: sceneSpeechEdgeRuntime,
        boundaries: data.boundaries.map((b: any, i: number) => ({ ...b, crops: Array.isArray(b.crops)
          ? b.crops.map((c: any, j: number) => ({ ...c, contextHash: contexts[i].crops[j]?.contextHash })) : b.crops })) };
      const evidence = { ...base, evidenceHash: hashSceneSpeechEdgeEvidence(base) };
      if (!validateSceneSpeechEdgeEvidence(evidence, request.inputs, request.boundaries) || !hasCurrentContexts(evidence))
        return blocked("unsafe-scene-boundary", "Independent acoustic worker returned invalid source-bound timing. Review current words and regenerate.");
      return { status: "verified", evidence };
    } catch (error) {
      if (["EACCES", "EPERM", "EROFS", "ENOSPC", "EDQUOT"].includes((error as NodeJS.ErrnoException).code ?? "")) return storageFailure();
      return blocked("pacing-tool-unavailable", `Acoustic worker/runtime output could not be verified. ${setup}`);
    }
    finally {
      if (invocation) {
        try { await rm(invocation, { recursive: true, force: true }); }
        catch { return storageFailure(); }
      }
    }
  } };
}
