/** Source diagnostics shared by narration, pacing and shell projections.
 * Optional fields describe known ownership only; they never authorize a cut. */
export interface NumericSpeechIssueDetails {
  readonly expression?: string;
  readonly expressionId?: string;
  readonly groupId?: string;
  readonly range?: { readonly start: number; readonly end: number };
  readonly bindingHash?: string;
  readonly expectedSpokenText?: string;
  readonly synthesisRecovery?: "regenerate-segment";
  readonly sourceWordIds?: readonly string[];
  readonly sourcePhraseIds?: readonly string[];
  readonly startSeconds?: number;
  readonly endSeconds?: number;
  readonly remediation?: string;
}

export const numericSpeechIssueCodes = [
  "numeric-pronunciation-required", "numeric-expression-unsupported", "numeric-semantic-conflict",
  "numeric-choice-stale", "numeric-preview-unavailable", "numeric-runtime-unavailable", "numeric-storage-failed",
] as const;
export type NumericSpeechIssueCode = typeof numericSpeechIssueCodes[number];
export function isNumericSpeechIssueCode(code: unknown): code is NumericSpeechIssueCode {
  return typeof code === "string" && (numericSpeechIssueCodes as readonly string[]).includes(code);
}

/** Diagnostics are inspectable data, never trusted pronunciation authority. */
export function validNumericSpeechIssueDetails(issue: Record<string, unknown>): boolean {
  if (["expression", "groupId", "bindingHash", "expectedSpokenText"].some(k => issue[k] !== undefined && typeof issue[k] !== "string")) return false;
  if (issue.synthesisRecovery !== undefined && issue.synthesisRecovery !== "regenerate-segment") return false;
  if (issue.expressionId !== undefined && (typeof issue.expressionId !== "string" || !/^numeric-expression-v1:[a-f0-9]{64}$/.test(issue.expressionId))) return false;
  if (["sourceWordIds", "sourcePhraseIds"].some(k => issue[k] !== undefined && (!Array.isArray(issue[k])
    || !(issue[k] as unknown[]).every(id => typeof id === "string" && id.length > 0)))) return false;
  if (["startSeconds", "endSeconds"].some(k => issue[k] !== undefined && (typeof issue[k] !== "number" || !Number.isFinite(issue[k]) || (issue[k] as number) < 0))) return false;
  if (typeof issue.startSeconds === "number" && typeof issue.endSeconds === "number" && issue.endSeconds < issue.startSeconds) return false;
  if (issue.range !== undefined) {
    const r = issue.range as { start?: unknown; end?: unknown } | null;
    if (!r || !Number.isSafeInteger(r.start) || !Number.isSafeInteger(r.end) || (r.start as number) < 0 || (r.end as number) < (r.start as number)) return false;
  }
  return true;
}

export function numericSpeechRecovery(code: NumericSpeechIssueCode): string {
  switch (code) {
    case "numeric-pronunciation-required": return "Review this expression in Narration. For existing audio, listen and confirm an equivalent reading, then refresh source captions from cached alignment and regenerate the timeline. For new synthesis, resolve the reading before explicitly generating audio. Pronunciation does not establish a safe cut.";
    case "numeric-expression-unsupported": return "Review the complete unsupported expression and supported numeric notation. Correct the source content, explicitly regenerate affected narration if necessary, then refresh captions and timeline.";
    case "numeric-semantic-conflict": return "Listen to the affected source passage and compare its numeric meaning with the approved script. Correct the script, recognition or affected narration as appropriate; a pronunciation choice cannot override different meaning.";
    case "numeric-choice-stale": return "Reload current pronunciation and source bindings. Reconfirm retrospective choices and refresh cached source captions; changed new-synthesis intent requires explicit affected audio regeneration. Regenerate downstream outputs afterward.";
    case "numeric-preview-unavailable": return "Restore the current registered WAV and complete measured expression support before listening confirmation.";
    case "numeric-runtime-unavailable": return "Restore the configured local numeric speech runtime and readable pronunciation state, then retry. Existing recordings remain unchanged.";
    case "numeric-storage-failed": return "Restore readable and writable project narration storage, reload current pronunciation state, then retry the explicit operation.";
  }
}
