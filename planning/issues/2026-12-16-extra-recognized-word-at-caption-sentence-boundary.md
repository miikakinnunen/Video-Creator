# Extra recognized word blocks captions at a sentence boundary

## Issue 1: Automatically omit a verified extra word at the start of an approved sentence

**Status** Solved (OpenSpec Change: 2026-12-18-reconcile-extra-words-at-caption-sentence-boundaries)

### Description

Book of Enoch's Timeline fails with `caption-correspondence-unresolved` and the reason “Sentence-edge conflict lacks a uniquely matched original measured sentence envelope.” The approved script reads “humanity. Azazel reveals metalworking…” and saved recognition reads “humanity. As Azazel reveals metalworking…”. The extra recognized “As” has its own measured interval at 73.04–73.14 seconds in `script-timeline`. Whether the recording actually contains the extra word has not been confirmed by listening.

The approved script supplies the caption wording, and measured alignment supplies the times. When exact surrounding matches establish where the extra word belongs, a cached refresh should omit it from the captions and begin the approved sentence at the measured start of “Azazel.”

### Impact

Caption publication stops for the section and blocks subtitle exports and production timeline generation. Narration now displays both passages and highlights the discrepancy. It offers an audio excerpt, but the existing listening review requires approved and recognized words on both sides of the comparison. Here the approved range is empty, so the operator has no confirmation action. A fresh alignment run reproduced the same mismatch, and cached refresh reuses that result.

### Evidence

- Read-only reproduction input lives at `/mnt/e/Video_Projects/book-of-enoch/artifacts/narration/` in `active.json`, `speech-alignment-raw.json`, and `speech-caption-failure.json`. The current failure is at approved token 236 and character 1325, with word ID `word-script-timeline-34-1`. The measured “Azazel” starts at 73.14 seconds. The failure occurs after long-section window selection succeeds.
- [The matcher](../../src/narration/anchored-caption-correspondence.ts#L438) computes both sentence bounds as token 236 for this empty approved range and treats “As” as the sentence's last measured word. An in-memory experiment assigned the insertion to the following sentence, which cleared the sentence check. It then hit the four-anchor requirement because “metalworking, weapons,” shares one measurement and interrupts the anchor scan after “Azazel reveals.”
- A second in-memory experiment let the scan pass the fully matched group as one measured unit. “Azazel,” “reveals,” “ornaments,” and “and” then provided four exact anchors with unique placement in both full sequences, and this conflict cleared. The matcher experiment subsequently reached a different reviewed-wording conflict at approved token 1541. It did not exercise full reconciliation, publication, or exports.
- [Existing replay coverage](../../tests/44_match-long-narration-sections/windowed-replay.test.ts#L96) already proves that an interior extra word can be omitted from captions while its measured evidence is retained. The [mounted blocker test](../../tests/44_match-long-narration-sections/narration-recovery.test.tsx#L79) deliberately uses recognition punctuation that disagrees with the script. Keep that case distinct from a boundary supported by the original evidence.

### Solution proposal

1. Define how a zero-width approved span at a sentence boundary belongs to its neighboring sentence. Use the same rule in [matching](../../src/narration/anchored-caption-correspondence.ts#L438) and when [building the persisted sentence proof](../../src/narration/script-word-reconciliation-v3.ts#L228). Cover internal boundaries and the start and end of a section.
2. Start with one independently measured extra word. Allow the matcher to pass over a complete, exactly matched group when collecting context, without counting pieces of its shared measurement as independent anchors. Require unique original context, ordered nonoverlapping measurements, and a supported sentence boundary. Retain the existing restrictions for numeric and negation changes, ambiguous placement, and missing support.
3. Use the existing removal span to retain “As,” its source word and phrase IDs, and its time in the reconciliation proof. Publish approved wording from the next measured word. Preserve historical proof semantics when enabling the rule for new generation and cached refresh. Check [generation and replay](../../src/narration/script-word-reconciliation.ts#L36) before choosing how to record the new policy.
4. Add a deterministic regression with an extra recognized word at a supported sentence boundary, an exact grouped measurement immediately after two anchors, and current raw timing. Exercise fresh timing, `POST /api/projects/:projectId/narration/timing` with `alignmentMode: "reuse-current"`, and replay after restart. Verify that captions start at the next measured word, the raw source is preserved, and cached refresh performs no recognition or synthesis. Keep negative coverage for repeated context, unsafe timing, and protected wording. Use a disposable copy for a Book of Enoch check and record the next actual blocker if publication still stops.

As a follow-up, consider a listening-confirmed action for precisely timed extra words that fail the automatic context checks. Extend the existing [wording review eligibility](../../src/narration/caption-wording-acceptance.ts#L30) deliberately to cover an empty approved range. Bind the decision to the exact script approval, WAV, raw alignment, and conflict, then apply it through **Refresh captions from existing alignment**. This fallback is outside the first implementation.
