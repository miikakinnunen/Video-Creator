/** Pure original-evidence handoff. Adapters own current file/approval reads;
 * this boundary checks their measured/script/media correspondence, never I/O. */
import type { SpeechTimingFile, SpeechTimingPhrase } from "../narration/index.js";
import { hashSpeechTiming, validateReusableRawSpeechTiming } from "../narration/speech-timing.js";
import { hashText } from "../schemas/manifest-serialization.js";
import { matchPacingLexicalUnits } from "../shared/speech-lexical-equivalence.js";

export interface OriginalSpeechEvidence {
  readonly rawTimingHash: string;
  readonly approvedTextHash: string;
  readonly segments: readonly {
    readonly segmentId: string;
    readonly inputAudioHash: string;
    /** Exact original numeric duration used by saved pronunciation bindings. */
    readonly bindingDurationSeconds: number;
    readonly phrases: readonly SpeechTimingPhrase[];
  }[];
}

export interface OriginalSpeechEvidenceInput {
  readonly projectId: string;
  readonly timing: SpeechTimingFile;
  readonly segments: readonly { readonly segmentId: string; readonly text: string;
    readonly inputAudioHash: string; readonly durationSeconds: number }[];
}

export function prepareOriginalSpeechEvidence(input: OriginalSpeechEvidenceInput):
  | { readonly status: "ready"; readonly evidence: OriginalSpeechEvidence }
  | { readonly status: "blocked"; readonly message: string } {
  const blocked = () => ({ status: "blocked" as const,
    message: "Original source evidence, approved script or measured support changed. Restore current source audio/alignment and refresh source captions before regenerating the timeline." });
  const { reconciliation: proof, ...raw } = input.timing;
  const rawTimingHash = hashSpeechTiming(raw);
  const approvedTextHash = hashText(JSON.stringify(input.segments.map(s => ({ segmentId: s.segmentId, text: s.text }))));
  if (raw.projectId !== input.projectId || !validateReusableRawSpeechTiming(raw,
    { currentAudioHashes: Object.fromEntries(input.segments.map(s => [s.segmentId, s.inputAudioHash])) }).valid
    || new Set(input.segments.map(s => s.segmentId)).size !== input.segments.length
    || raw.segments.length !== input.segments.length
    || proof && (proof.rawTimingHash !== rawTimingHash || proof.approvedTextHash !== approvedTextHash)) return blocked();
  for (const [index, segment] of raw.segments.entries()) {
    const source = input.segments[index];
    if (source.segmentId !== segment.segmentId || source.inputAudioHash !== segment.inputAudioHash
      || source.durationSeconds !== segment.durationSeconds) return blocked();
    if (!proof && matchPacingLexicalUnits({ approvedText: source.text,
      measuredTexts: segment.phrases.flatMap(p => p.words?.length ? p.words.map(w => w.text) : [p.text]),
      protectedEdges: new Set() }).status !== "matched") return blocked();
    if (proof?.schemaVersion === 2 || proof?.schemaVersion === 3) {
      const selected = proof.effectiveSegments.filter(s => s.segmentId === segment.segmentId);
      if (selected.length !== 1 || proof.effectiveSegments.length !== raw.segments.length
        || selected[0].durationSeconds !== segment.durationSeconds) return blocked();
      const words = segment.phrases.flatMap(p => (p.words ?? []).map(w => ({ ...w, phraseId: p.phraseId })));
      const byId = new Map(words.map((w, index) => [w.wordId, { ...w, index }]));
      const used = new Set<string>(), unitIds = new Set<string>();
      const groups = [...selected[0].units, ...proof.replacements.filter(r => r.segmentId === segment.segmentId && !r.approvedText)];
      for (const group of groups) {
        const support = group.sourceWordIds.map(id => byId.get(id));
        if (support.some(w => !w) || group.sourceWordIds.some(id => used.has(id))
          || support.some((w, i) => i > 0 && w!.index !== support[i - 1]!.index + 1)
          || !Number.isFinite(group.startSeconds) || !Number.isFinite(group.endSeconds)
          || group.startSeconds < 0 || group.endSeconds <= group.startSeconds || group.endSeconds > segment.durationSeconds
          || support.length && (group.startSeconds !== support[0]!.startSeconds || group.endSeconds !== support.at(-1)!.endSeconds
            || JSON.stringify(group.sourcePhraseIds) !== JSON.stringify([...new Set(support.map(w => w!.phraseId))]))) return blocked();
        for (const id of group.sourceWordIds) used.add(id);
        if ("unitId" in group) {
          if (unitIds.has(group.unitId) || group.segmentId !== source.segmentId
            || source.text.slice(group.approvedRange.characterStart, group.approvedRange.characterEnd) !== group.text) return blocked();
          unitIds.add(group.unitId);
        }
      }
      if (used.size !== words.length) return blocked();
    }
  }
  return { status: "ready", evidence: structuredClone({ rawTimingHash, approvedTextHash,
    segments: raw.segments.map(s => ({ segmentId: s.segmentId, inputAudioHash: s.inputAudioHash,
      bindingDurationSeconds: s.durationSeconds, phrases: s.phrases })) }) };
}
