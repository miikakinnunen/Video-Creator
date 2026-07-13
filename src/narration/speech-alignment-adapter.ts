/**
 * Owns production speech alignment orchestration over the injected narration
 * worker process boundary. It does not persist timing, inspect audio, select
 * models, or expose raw subprocess diagnostics.
 */
import {
  executeNarrationWorker,
  type NarrationProcessExecutor
} from "./narration-process.js";
import type { SpeechTimingPhrase, SpeechTimingSegment, SpeechTimingWord } from "./index.js";

/** Verified segment audio and approved lexical input accepted for alignment. */
export interface SpeechAlignmentInput {
  /** Stable narration segment identity. */
  readonly segmentId: string;
  /** Machine-local verified audio path passed only to the worker. */
  readonly audioFile: string;
  /** Portable verified audio artifact reference persisted in timing. */
  readonly audioArtifactRef: string;
  /** Current verified audio hash used for stale detection. */
  readonly inputAudioHash: string;
  /** Independently measured audio duration that bounds alignment output. */
  readonly durationSeconds: number;
  /** Approved script text used as lexical reference. */
  readonly approvedText: string;
  /** Optional caller cancellation signal. */
  readonly signal?: AbortSignal;
}

/** Safe recovery categories returned instead of worker diagnostics. */
export type SpeechAlignmentIssueCode =
  | "alignment-subprocess-failed"
  | "alignment-model-failed"
  | "alignment-response-invalid"
  | "alignment-low-confidence"
  | "alignment-text-diverged";

/** Structured alignment issue suitable for API and operator recovery. */
export interface SpeechAlignmentIssue {
  /** Stable failure category for caller branching. */
  readonly code: SpeechAlignmentIssueCode;
  /** Segment affected by the failed alignment attempt. */
  readonly segmentId: string;
  /** Safe explanation without stderr or machine-local paths. */
  readonly message: string;
  /** Concrete recovery action for the operator or caller. */
  readonly recovery: "retry-alignment" | "verify-alignment-runtime" | "review-approved-text";
}

/** Public result returned by one production alignment attempt. */
export type SpeechAlignmentResult =
  | { readonly status: "aligned"; readonly segment: SpeechTimingSegment }
  | { readonly status: "failed"; readonly issue: SpeechAlignmentIssue };

/** Injectable production speech alignment boundary. */
export interface SpeechTimingAdapter {
  /** Align one verified audio segment to its approved lexical reference. */
  align(input: SpeechAlignmentInput): Promise<SpeechAlignmentResult>;
}

/** Configured runtime and injected boundaries used by the process adapter. */
export interface SpeechAlignmentProcessAdapterOptions {
  /** Configured pinned Python executable. */
  readonly executable: string;
  /** Repository-owned alignment worker path. */
  readonly workerPath: string;
  /** Disposable root used for isolated worker output. */
  readonly temporaryRoot: string;
  /** Hard process execution limit in milliseconds. */
  readonly timeoutMs: number;
  /** Machine-local pinned alignment model directory. */
  readonly modelPath: string;
  /** Portable model identity used by downstream provenance. */
  readonly modelIdentity: string;
  /** Alignment language identifier. */
  readonly language: string;
  /** Minimum accepted overall alignment confidence. */
  readonly minimumConfidence: number;
  /** Stable request identity source. */
  readonly createRequestId: () => string;
  /** Injected subprocess lifecycle boundary. */
  readonly executor: NarrationProcessExecutor;
}

/**
 * Creates a production speech alignment adapter over the versioned worker.
 *
 * @param options - Pinned runtime configuration and injected process executor.
 * @returns Adapter that maps worker results into safe production timing.
 */
export function createSpeechAlignmentProcessAdapter(options: SpeechAlignmentProcessAdapterOptions): SpeechTimingAdapter {
  return {
    async align(input) {
      const result = await executeNarrationWorker(
        {
          requestId: options.createRequestId(),
          operation: "align",
          payload: {
            audioFile: input.audioFile,
            text: input.approvedText,
            language: options.language,
            modelPath: options.modelPath,
            modelIdentity: options.modelIdentity
          },
          temporaryRoot: options.temporaryRoot,
          timeoutMs: options.timeoutMs,
          signal: input.signal
        },
        { executable: options.executable, workerPath: options.workerPath, executor: options.executor }
      );
      if (result.status === "failed") {
        return failed(input.segmentId, "alignment-subprocess-failed", "Speech alignment process failed; verify the local runtime and retry.", "verify-alignment-runtime");
      }
      if (isModelFailure(result.response.data)) {
        return failed(input.segmentId, "alignment-model-failed", "The configured alignment model could not process this audio.", "verify-alignment-runtime");
      }
      const data = parseAlignmentData(result.response.data, input.segmentId);
      if (data === undefined) {
        return failed(input.segmentId, "alignment-response-invalid", "Speech alignment returned malformed timing data.", "retry-alignment");
      }
      if (data.confidence < options.minimumConfidence) {
        return failed(input.segmentId, "alignment-low-confidence", "Speech alignment confidence is below the production threshold.", "review-approved-text");
      }
      if (lexicalSimilarity(data.normalizedText, input.approvedText) < 0.85) {
        return failed(input.segmentId, "alignment-text-diverged", "Aligned speech materially diverges from the approved script text.", "review-approved-text");
      }
      return {
        status: "aligned",
        segment: {
          segmentId: input.segmentId,
          audioArtifactRef: input.audioArtifactRef,
          inputAudioHash: input.inputAudioHash,
          durationSeconds: input.durationSeconds,
          phrases: data.phrases
        }
      };
    }
  };
}

interface ParsedAlignmentData {
  readonly normalizedText: string;
  readonly confidence: number;
  readonly phrases: readonly SpeechTimingPhrase[];
}

function parseAlignmentData(value: unknown, segmentId: string): ParsedAlignmentData | undefined {
  if (!isRecord(value) || typeof value.normalizedText !== "string" || !isConfidence(value.confidence) || !Array.isArray(value.phrases)) return undefined;
  const phrases: SpeechTimingPhrase[] = [];
  for (const [phraseIndex, phrase] of value.phrases.entries()) {
    if (!isRecord(phrase) || typeof phrase.text !== "string" || !isRange(phrase) || !isConfidence(phrase.confidence)) return undefined;
    let words: SpeechTimingWord[] | undefined;
    if (phrase.words !== undefined) {
      if (!Array.isArray(phrase.words)) return undefined;
      words = [];
      for (const [wordIndex, word] of phrase.words.entries()) {
        if (!isRecord(word) || typeof word.text !== "string" || !isRange(word) || !isConfidence(word.confidence)) return undefined;
        words.push({
          wordId: `word-${segmentId}-${phraseIndex + 1}-${wordIndex + 1}`,
          text: word.text,
          startSeconds: word.startSeconds,
          endSeconds: word.endSeconds,
          confidence: word.confidence,
          provenance: "transcribed"
        });
      }
    }
    phrases.push({
      phraseId: `phrase-${segmentId}-${phraseIndex + 1}`,
      text: phrase.text,
      startSeconds: phrase.startSeconds,
      endSeconds: phrase.endSeconds,
      confidence: phrase.confidence,
      provenance: "transcribed",
      ...(words === undefined ? {} : { words })
    });
  }
  return { normalizedText: value.normalizedText, confidence: value.confidence, phrases };
}

function failed(segmentId: string, code: SpeechAlignmentIssueCode, message: string, recovery: SpeechAlignmentIssue["recovery"]): SpeechAlignmentResult {
  return { status: "failed", issue: { code, segmentId, message, recovery } };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isModelFailure(value: unknown): boolean {
  return isRecord(value) && value.status === "failed" && value.issueCode === "model-unavailable";
}

function isConfidence(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1;
}

function isRange(value: Record<string, unknown>): value is Record<string, unknown> & { startSeconds: number; endSeconds: number } {
  return typeof value.startSeconds === "number" && Number.isFinite(value.startSeconds) && value.startSeconds >= 0 && typeof value.endSeconds === "number" && Number.isFinite(value.endSeconds) && value.endSeconds > value.startSeconds;
}

function normalizeLexicalText(value: string): string {
  return value.normalize("NFKC").toLocaleLowerCase("en").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function lexicalSimilarity(left: string, right: string): number {
  const normalizedLeft = normalizeLexicalText(left);
  const normalizedRight = normalizeLexicalText(right);
  const longest = Math.max(normalizedLeft.length, normalizedRight.length);
  if (longest === 0) return 1;
  const previous = Array.from({ length: normalizedRight.length + 1 }, (_, index) => index);
  for (let leftIndex = 1; leftIndex <= normalizedLeft.length; leftIndex += 1) {
    const current = [leftIndex];
    for (let rightIndex = 1; rightIndex <= normalizedRight.length; rightIndex += 1) {
      const substitution = normalizedLeft[leftIndex - 1] === normalizedRight[rightIndex - 1] ? 0 : 1;
      current[rightIndex] = Math.min(
        current[rightIndex - 1] + 1,
        previous[rightIndex] + 1,
        previous[rightIndex - 1] + substitution
      );
    }
    previous.splice(0, previous.length, ...current);
  }
  return 1 - previous[normalizedRight.length] / longest;
}
