import { traceInspection } from "../diagnostics/read-inspection.js";
/**
 * Owns production speech-timing generation and freshness orchestration across
 * injected narration, audio hashing, alignment, and persistence boundaries. It
 * does not know workspace paths, construct process adapters, or format cues.
 */
import type { NumericSpeechIssueDetails } from "../shared/numeric-speech-issues.js";
import { speechTimingSchemaVersion, type CaptionCorrespondenceConflict, type EffectiveCaptionSegment, type NarrationStateFile, type SpeechTimingEngineProvenance, type SpeechTimingFile, type SpeechTimingSegment, type SpeechTimingValidationIssue } from "./index.js";
import type { SpeechAlignmentInput, SpeechTimingAdapter } from "./speech-alignment-adapter.js";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming, type ScriptSpeechTimingInput } from "./script-word-reconciliation.js";
import type { PartitionFailureReason } from "./caption-correspondence-windows.js";
import { hashSpeechTiming, validateReusableRawSpeechTiming, validateSpeechTiming } from "./speech-timing.js";
import { hashText } from "../schemas/manifest-serialization.js";
import { numericNarrationAuthorityIssues, type NumericSpeechCurrentReader } from "./numeric-speech-current.js";
import { currentCaptionWordingAcceptances, type CaptionWordingAcceptance } from "./caption-wording-acceptance.js";

/** Project identity accepted by production timing operations. */
export interface ProductionSpeechTimingInput {
  /** Stable project manifest identity. */
  readonly projectId: string;
  /** Explicit provider-free refresh; omitted preserves fresh alignment generation. */
  readonly alignmentMode?: "generate" | "reuse-current";
}

/** Boundary that supplies current narration state without exposing its layout. */
export interface ProductionTimingNarrationReader {
  /** Read the current narration state, or no state when audio has not been generated. */
  readCurrent(input: ProductionSpeechTimingInput): Promise<NarrationStateFile | undefined>;
}

/** Boundary that hashes one current verified audio artifact. */
export interface ProductionTimingAudioHasher {
  /** Return a portable content hash for a project-relative audio artifact. */
  hash(input: ProductionSpeechTimingInput & { readonly audioArtifactRef: string }): Promise<string>;
}

/** Boundary that resolves a portable audio reference for machine-local alignment. */
export interface ProductionTimingAudioResolver {
  /** Resolve one current project-relative audio reference to a worker-readable path. */
  resolve(input: ProductionSpeechTimingInput & { readonly audioArtifactRef: string }): Promise<string>;
}

/** Persistence boundary for the active production speech-timing document. */
export interface ProductionSpeechTimingStore {
  readWordingAcceptances?(input: ProductionSpeechTimingInput): Promise<readonly CaptionWordingAcceptance[]>;
  /** Read the active timing document, if one exists. */
  readCurrent(input: ProductionSpeechTimingInput): Promise<SpeechTimingFile | undefined>;
  /** Atomically replace the active timing document. */
  writeCurrent(timing: SpeechTimingFile): Promise<void>;
  /** Optional separate original-alignment cache. Default runtime supplies both;
   * legacy injected stores can still reuse their existing successful timing.
   */
  readRaw?(input: ProductionSpeechTimingInput): Promise<SpeechTimingFile | undefined>;
  writeRaw?(timing: SpeechTimingFile): Promise<void>;
  readFailure?(input: ProductionSpeechTimingInput): Promise<ProductionSpeechTimingFailure | undefined>;
  /** undefined clears the active failure; implementations retain prior history. */
  writeFailure?(input: ProductionSpeechTimingInput, failure: ProductionSpeechTimingFailure | undefined): Promise<void>;
}

/** Source-bound durable diagnostic; never evidence of caption readiness. */
export interface ProductionSpeechTimingFailure {
  readonly schemaVersion: 1;
  readonly projectId: string;
  readonly rawTimingHash: string;
  readonly approvedTextHash: string;
  readonly createdAt: string;
  readonly issues: readonly ProductionSpeechTimingIssue[];
}

/** Stable generation/readiness issue categories for production timing. */
export type ProductionSpeechTimingIssueCode =
  | import("./index.js").NarrationValidationIssueCode
  | "missing-audio"
  | "mock-audio-not-renderable"
  | "legacy-metadata-audio"
  | "alignment-failed"
  | "missing-timing"
  | "caption-correspondence-unresolved"
  | "caption-storage-failed"
  | SpeechTimingValidationIssue["code"];

/** Structured production timing issue returned by generation or readiness. */
export interface ProductionSpeechTimingIssue extends NumericSpeechIssueDetails {
  /** Machine-readable recovery category. */
  readonly code: ProductionSpeechTimingIssueCode;
  /** Segment affected by the issue, when applicable. */
  readonly segmentId?: string;
  /** Safe caller-facing explanation. */
  readonly message: string;
  readonly alignmentRecovery?: "reuse-current";
  readonly conflict?: CaptionCorrespondenceConflict;
  readonly partitionFailure?: PartitionFailureReason;
}

/** Result of generating current production timing. */
export type GenerateProductionSpeechTimingResult =
  | { readonly status: "generated"; readonly timing: SpeechTimingFile; readonly effectiveSegments?: readonly SpeechTimingSegment[]; readonly effectiveCaptionSegments?: readonly EffectiveCaptionSegment[] }
  | { readonly status: "blocked"; readonly issues: readonly ProductionSpeechTimingIssue[] };

/** Current readiness of persisted production timing. */
export type ProductionSpeechTimingReadinessResult =
  | { readonly status: "ready"; readonly timing: SpeechTimingFile; readonly effectiveSegments?: readonly SpeechTimingSegment[]; readonly effectiveCaptionSegments?: readonly EffectiveCaptionSegment[]; readonly issues: readonly [] }
  | { readonly status: "stale"; readonly timing: SpeechTimingFile; readonly issues: readonly ProductionSpeechTimingIssue[] }
  | { readonly status: "blocked"; readonly issues: readonly ProductionSpeechTimingIssue[] };

/** Public production timing orchestration boundary. */
export interface ProductionSpeechTimingService {
  /** Generate and persist timing from every current verified narration segment. */
  generate(input: ProductionSpeechTimingInput): Promise<GenerateProductionSpeechTimingResult>;
  /** Read timing readiness after checking every current audio content hash. */
  readiness(input: ProductionSpeechTimingInput): Promise<ProductionSpeechTimingReadinessResult>;
}

/** Dependencies accepted by production timing orchestration. */
export interface ProductionSpeechTimingServiceDependencies {
  readonly numericSpeechReader?: NumericSpeechCurrentReader;
  /** Supplies deterministic timestamps for persisted timing. */
  readonly now: () => string;
  /** Reads current narration state. */
  readonly narrationReader: ProductionTimingNarrationReader;
  /** Hashes current verified audio content. */
  readonly audioHasher: ProductionTimingAudioHasher;
  /** Resolves portable audio references without persisting machine paths. */
  readonly audioResolver?: ProductionTimingAudioResolver;
  /** Aligns verified audio through an injected production boundary. */
  readonly alignment: SpeechTimingAdapter;
  /** Reads and atomically writes active timing. */
  readonly timingStore: ProductionSpeechTimingStore;
  /** Portable pinned engine identity persisted with timing. */
  readonly provenance: SpeechTimingEngineProvenance;
}

/**
 * Creates production timing orchestration with no constructed dependencies.
 *
 * @param dependencies - Narration, hashing, alignment, persistence, and clock boundaries.
 * @returns Service for timing generation and freshness reads.
 */
export function createProductionSpeechTimingService(dependencies: ProductionSpeechTimingServiceDependencies): ProductionSpeechTimingService {
  const finish = async (input: ProductionSpeechTimingInput, timing: SpeechTimingFile, approved: readonly VerifiedSegment[], identity: string, cacheRaw: boolean): Promise<GenerateProductionSpeechTimingResult> => {
    try {
      const current = async () => {
        const live = eligibleSegments(await dependencies.narrationReader.readCurrent(input));
        if (live.status !== "eligible" || sourceIdentity(live.segments) !== identity) return false;
        const hashes = Object.fromEntries(await Promise.all(live.segments.map(async s => [s.segmentId,
          await dependencies.audioHasher.hash({ projectId: input.projectId, audioArtifactRef: s.media.artifactRef })])));
        return validateReusableRawSpeechTiming(timing, { currentAudioHashes: hashes }).valid;
      };
      const narration = await dependencies.narrationReader.readCurrent(input);
      const hashes = Object.fromEntries(await Promise.all(approved.map(async s => [s.segmentId,
        await dependencies.audioHasher.hash({ projectId: input.projectId, audioArtifactRef: s.media.artifactRef })])));
      const numeric = await readNumericContext(dependencies, input, narration!, hashes, timing);
      if (numeric.status === "blocked") return numeric;
      const readWording = async () => currentCaptionWordingAcceptances(
        await dependencies.timingStore.readWordingAcceptances?.(input) ?? [], narration!, timing);
      const wordingAcceptances = await readWording();
      const wordingIdentity = JSON.stringify(wordingAcceptances);
      const numericIdentity = JSON.stringify(numeric.numericSpeech);
      const numericCurrent = async () => {
        const live = await dependencies.narrationReader.readCurrent(input);
        if (!live) return false;
        const next = await readNumericContext(dependencies, input, live, hashes, timing);
        return next.status === "ready" && JSON.stringify(next.numericSpeech) === numericIdentity
          && JSON.stringify(await readWording()) === wordingIdentity;
      };
      if (!await current() || !await numericCurrent()) return bindingBlocked();
      if (cacheRaw) await dependencies.timingStore.writeRaw?.(timing);
      const result = reconcileScriptSpeechTiming({ timing, approvedSegments: approved, numericSpeech: numeric.numericSpeech, wordingAcceptances }, { windowed: true });
      if (result.status === "blocked") {
        const failure = reconciliationBlocked(result.issues);
        await dependencies.timingStore.writeFailure?.(input, { schemaVersion: 1, projectId: input.projectId,
          rawTimingHash: rawTimingHash(timing), approvedTextHash: hashApprovedSpeechText(approved), createdAt: dependencies.now(), issues: failure.issues });
        return failure;
      }
      if (!await current() || !await numericCurrent()) return bindingBlocked();
      await dependencies.timingStore.writeCurrent(result.timing);
      if (!await current() || !await numericCurrent()) return bindingBlocked();
      await dependencies.timingStore.writeFailure?.(input, undefined);
      return { status: "generated", timing: result.timing, effectiveSegments: result.segments, effectiveCaptionSegments: result.effectiveSegments };
    } catch { return storageBlocked(); }
  };
  return {
    async generate(input) {
      const narration = await dependencies.narrationReader.readCurrent(input);
      const eligible = eligibleSegments(narration);
      if (eligible.status === "blocked") return eligible;
      const identity = sourceIdentity(eligible.segments);
      const approved = structuredClone(eligible.segments);

      if (input.alignmentMode === "reuse-current") {
        const cached = await dependencies.timingStore.readRaw?.(input) ?? await dependencies.timingStore.readCurrent(input);
        if (!cached) return { status: "blocked", issues: [{ code: "missing-timing", message: "Cached caption refresh requires current raw alignment; generate source timing first." }] };
        const currentAudioHashes = Object.fromEntries(await Promise.all(eligible.segments.map(async s => [s.segmentId,
          await dependencies.audioHasher.hash({ projectId: input.projectId, audioArtifactRef: s.media.artifactRef })])));
        const validation = validateReusableRawSpeechTiming(cached, { currentAudioHashes });
        if (!validation.valid) return { status: "blocked", issues: validation.issues };
        if (!matchesNarration(cached, input.projectId, eligible.segments)) return bindingBlocked();
        return finish(input, cached, approved, identity, false);
      }
      const segments = [];
      for (const segment of eligible.segments) {
        const inputAudioHash = await dependencies.audioHasher.hash({ projectId: input.projectId, audioArtifactRef: segment.media.artifactRef });
        const audioFile = dependencies.audioResolver === undefined
          ? segment.media.artifactRef
          : await dependencies.audioResolver.resolve({ projectId: input.projectId, audioArtifactRef: segment.media.artifactRef });
        const alignmentInput: SpeechAlignmentInput = {
          segmentId: segment.segmentId,
          audioFile,
          audioArtifactRef: segment.media.artifactRef,
          inputAudioHash,
          durationSeconds: segment.media.durationSeconds,
          approvedText: segment.text
        };
        const aligned = await dependencies.alignment.align(alignmentInput);
        if (aligned.status === "failed") {
          return { status: "blocked", issues: [{ code: "alignment-failed", segmentId: segment.segmentId, message: aligned.issue.message }] };
        }
        segments.push(aligned.segment);
      }
      const timestamp = dependencies.now();
      const timing: SpeechTimingFile = {
        schemaVersion: speechTimingSchemaVersion,
        projectId: input.projectId,
        segments,
        provenance: dependencies.provenance,
        createdAt: timestamp,
        updatedAt: timestamp
      };
      const validation = validateReusableRawSpeechTiming(timing);
      if (!validation.valid) return { status: "blocked", issues: validation.issues };
      if (!matchesNarration(timing, input.projectId, eligible.segments)) return bindingBlocked();
      return finish(input, timing, approved, identity, true);
    },

    readiness: (input) => readProductionSpeechTiming(dependencies, input)
  };
}

/** Provider-free production timing reads using the same freshness validation as generation service. */
export function createProductionSpeechTimingReader(dependencies: {
  readonly numericSpeechReader?: NumericSpeechCurrentReader;
  readonly narrationReader: ProductionTimingNarrationReader;
  readonly audioHasher: ProductionTimingAudioHasher;
  readonly timingStore: Pick<ProductionSpeechTimingStore, "readCurrent" | "readWordingAcceptances">;
  readonly rawStore?: Pick<ProductionSpeechTimingStore, "readRaw" | "readFailure">;
}): Pick<ProductionSpeechTimingService, "readiness"> {
  return { readiness: (input) => readProductionSpeechTiming(dependencies, input) };
}

async function readProductionSpeechTiming(dependencies: Parameters<typeof createProductionSpeechTimingReader>[0], input: ProductionSpeechTimingInput): Promise<ProductionSpeechTimingReadinessResult> {
      const narration = await traceInspection("speech-timing.narrationReader.readCurrent", async () => dependencies.narrationReader.readCurrent(input));
      const eligible = eligibleSegments(narration);
      if (eligible.status === "blocked") return eligible;
      const rawStore = dependencies.rawStore ?? dependencies.timingStore as ProductionSpeechTimingStore;
      const latest = await traceInspection("speech-timing.rawStore.readRaw", async () => rawStore.readRaw?.(input));
      const timing = await traceInspection("speech-timing.timingStore.readCurrent", async () => dependencies.timingStore.readCurrent(input));
      const currentAudioHashes: Record<string, string> = {};
      for (const segment of eligible.segments) {
        try {
          currentAudioHashes[segment.segmentId] = await traceInspection("speech-timing.audioHasher.hash", async () => dependencies.audioHasher.hash({ projectId: input.projectId, audioArtifactRef: segment.media.artifactRef }));
        } catch {
          return { status: "blocked", issues: [{ code: "missing-audio", segmentId: segment.segmentId,
            message: "Source narration audio cannot be read. Restore readable source audio or regenerate the affected narration section, then regenerate timing." }] };
        }
      }
      const numeric = await traceInspection("speech-timing.readNumericContext", async () => readNumericContext(dependencies, input, narration!, currentAudioHashes, latest ?? timing));
      if (numeric.status === "blocked") return timing ? { status: "stale", timing, issues: numeric.issues } : numeric;
      const numericSpeech = numeric.numericSpeech;
      let savedWording: readonly CaptionWordingAcceptance[];
      try {
        savedWording = await dependencies.timingStore.readWordingAcceptances?.(input) ?? [];
      } catch {
        return { status: "blocked", issues: [{ code: "caption-storage-failed",
          message: "Saved caption wording reviews could not be read. Restore the review file before refreshing source captions." }] };
      }
      const wordingFor = (measured: SpeechTimingFile) => currentCaptionWordingAcceptances(savedWording, narration!, measured);
      const hasRetrospectiveAuthority = Object.values(numericSpeech?.authorities ?? {}).some(a => a.length)
        || Object.values(numericSpeech?.candidateEvidence ?? {}).some(a => a.length);
      if (timing && (hasRetrospectiveAuthority || Object.keys(numericSpeech?.audioPlans ?? {}).length > 0) && timing.reconciliation?.schemaVersion !== 3) {
        // Current pronunciation has already passed validation above. It is the
        // timing successor that is missing, not a pronunciation confirmation.
        const cached = latest ?? timing;
        const canReuse = matchesNarration(cached, input.projectId, eligible.segments)
          && validateReusableRawSpeechTiming(cached, { currentAudioHashes }).valid;
        return { status: "stale", timing, issues: [{ code: "missing-timing",
          message: canReuse
            ? "Source speech timing predates current pronunciation authority. Generate subtitle timing from the current cached alignment."
            : "Source speech timing predates current pronunciation authority. Generate subtitle timing for current narration.",
          ...(canReuse ? { alignmentRecovery: "reuse-current" as const } : {}) }] };
      }
      if (latest && matchesNarration(latest, input.projectId, eligible.segments)
        && validateReusableRawSpeechTiming(latest, { currentAudioHashes }).valid) {
        const resolved = reconcileScriptSpeechTiming({ timing: latest, approvedSegments: eligible.segments, numericSpeech, wordingAcceptances: wordingFor(latest) }, { windowed: true });
        if (resolved.status === "blocked") return reconciliationBlocked(resolved.issues);
        if (timing && rawTimingHash(timing) !== rawTimingHash(latest)) return { status: "stale", timing,
          issues: [{ code: "missing-timing", message: "New source alignment has no current caption successor; refresh source captions from existing alignment." }] };
      }
      if (timing === undefined) return { status: "blocked", issues: [{ code: "missing-timing", message: "Production speech timing has not been generated; refresh current cached alignment when available." }] };
      const validation = validateSpeechTiming(timing, { currentAudioHashes });
      if (!validation.valid) return { status: "stale", timing, issues: validation.issues };
      if (timing.reconciliation !== undefined) {
        const result = resolveReconciledSpeechTiming({ timing, approvedSegments: eligible.segments, numericSpeech, wordingAcceptances: wordingFor(timing) });
        if (result.status === "blocked") return { status: "stale", timing, issues: reconciliationBlocked(result.issues).issues };
        return { status: "ready", timing, effectiveSegments: result.segments, effectiveCaptionSegments: result.effectiveSegments, issues: [] };
      }
      return { status: "ready", timing, issues: [] };
}

function matchesNarration(timing: SpeechTimingFile, projectId: string, segments: readonly VerifiedSegment[]): boolean {
  return timing.projectId === projectId && timing.segments.length === segments.length && segments.every((s, i) => {
    const measured = timing.segments[i];
    return measured.segmentId === s.segmentId && measured.audioArtifactRef === s.media.artifactRef && measured.durationSeconds === s.media.durationSeconds;
  });
}
function bindingBlocked(): GenerateProductionSpeechTimingResult & { readonly status: "blocked" } {
  return { status: "blocked", issues: [{ code: "malformed-field", message: "Raw alignment project, section order or audio duration/reference differs from current narration; regenerate source timing." }] };
}

type VerifiedSegment = NarrationStateFile["segments"][number] & { readonly media: Extract<NonNullable<NarrationStateFile["segments"][number]["media"]>, { readonly kind: "verified-audio" }> };

function eligibleSegments(narration: NarrationStateFile | undefined): { readonly status: "eligible"; readonly segments: readonly VerifiedSegment[] } | { readonly status: "blocked"; readonly issues: readonly ProductionSpeechTimingIssue[] } {
  if (narration === undefined) return { status: "blocked", issues: [{ code: "missing-audio", message: "Production speech timing requires current verified narration audio." }] };
  const issues: ProductionSpeechTimingIssue[] = [];
  const segments: VerifiedSegment[] = [];
  for (const segment of narration.segments) {
    if (segment.media?.kind === "verified-audio") {
      segments.push(segment as VerifiedSegment);
      continue;
    }
    const code = segment.media?.kind === "mock-metadata" ? "mock-audio-not-renderable" : segment.media?.kind === "legacy-metadata-audio" ? "legacy-metadata-audio" : "missing-audio";
    issues.push({ code, segmentId: segment.segmentId, message: "Production speech timing requires current verified narration audio." });
  }
  return issues.length > 0 ? { status: "blocked", issues } : { status: "eligible", segments };
}

function reconciliationBlocked(issues: Extract<ReturnType<typeof reconcileScriptSpeechTiming>, { status: "blocked" }>["issues"]): Extract<GenerateProductionSpeechTimingResult, { status: "blocked" }> {
  return { status: "blocked", issues: issues.map(issue => ({
    ...issue,
    code: issue.code ?? (issue.conflict ? "caption-correspondence-unresolved" : "malformed-field"),
    ...(issue.partitionFailure ? {
      remediation: "Refreshing the same alignment will repeat this blocker. Retry subtitle timing if recognition is wrong. If the recording differs from the approved script, regenerate the affected narration segment, then generate subtitle timing."
    } : {})
  })) };
}

const sourceIdentity = (segments: readonly VerifiedSegment[]) => JSON.stringify(segments.map(s => ({ segmentId: s.segmentId, text: s.text, media: s.media, speechPlan: s.speechPlan, providerMetadata: s.providerMetadata })));
export function hashApprovedSpeechText(segments: readonly { segmentId: string; text: string }[]): string {
  return hashText(JSON.stringify(segments.map(({ segmentId, text }) => ({ segmentId, text }))));
}
const rawTimingHash = (timing: SpeechTimingFile) => { const { reconciliation: _proof, ...raw } = timing; return hashSpeechTiming(raw); };
function storageBlocked(): Extract<GenerateProductionSpeechTimingResult, { status: "blocked" }> {
  return { status: "blocked", issues: [{ code: "caption-storage-failed", message: "Source timing publication failed. Restore read/write access to artifacts/narration and retry cached refresh; prior successful timing and raw alignment are retained when available." }] };
}

/** Rebuild source-bound inputs from verified narration on every generation/read.
 * Pending new-synthesis choices validate source freshness; they are never
 * retrospective authorities. Stored plan hashes do not replace WAV checks. */
async function readNumericContext(dependencies: { readonly numericSpeechReader?: NumericSpeechCurrentReader },
  input: ProductionSpeechTimingInput, narration: NarrationStateFile, hashes: Readonly<Record<string, string>>,
  timing?: SpeechTimingFile): Promise<{ status: "ready"; numericSpeech?: ScriptSpeechTimingInput["numericSpeech"] }
    | { status: "blocked"; issues: readonly ProductionSpeechTimingIssue[] }> {
  try {
    const numeric = await traceInspection("speech-timing.numericSpeechReader?.readCurrent", async () => dependencies.numericSpeechReader?.readCurrent(input));
    if (numeric?.status === "blocked") return numeric;
    const issues = numericNarrationAuthorityIssues(narration, numeric?.snapshot, hashes);
    if (issues.length) return { status: "blocked", issues };
    const audioPlans = Object.fromEntries(narration.segments.filter(s => s.speechPlan?.plan.sourceMap.length).map(s => [s.segmentId, s.speechPlan!]));
    const needed = [numeric?.snapshot.authorities, numeric?.snapshot.candidateEvidence, numeric?.snapshot.newSynthesisChoices]
      .some(values => Object.values(values ?? {}).some(entries => entries.length > 0)) || Object.keys(audioPlans).length > 0
      || narration.segments.some(s => /\p{N}/u.test(s.text)) || timing?.segments.some(s => s.phrases.some(p => /\p{N}/u.test(p.text)));
    return { status: "ready", ...(needed ? { numericSpeech: { audioPlans,
      authorities: numeric?.snapshot.authorities, candidateEvidence: numeric?.snapshot.candidateEvidence } } : {}) };
  } catch {
    return { status: "blocked", issues: [{ code: "numeric-runtime-unavailable", message: "Current numeric authority could not be read. Restore readable narration pronunciation state and retry." }] };
  }
}
