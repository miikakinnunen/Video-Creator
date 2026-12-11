# Architecture of caption sentence-break recovery

## What This Slice Built

Subtitle timing can recover approved wording and punctuation when the recognizer mishears a nearby word and marks a sentence break differently. For example, timed words around “empty sky, one theory” can support the approved period after “empty sky.” If the timing locates one safe break but the wording still needs review, Narration & Subtitles offers the original excerpt for a combined confirmation. Refreshed captions carry the evidence into preview and export while preserving the original recording and alignment.

## Module Map

| File | Responsibility |
| --- | --- |
| `src/narration/anchored-caption-correspondence.ts` | Matches the approved script against original timed words and returns inferred breaks or one eligible review candidate. |
| `src/narration/script-word-reconciliation.ts` | Selects the current rules for generation and replays saved corrections under their recorded rules. |
| `src/narration/script-word-reconciliation-v3.ts` | Records and replays break evidence for individual word corrections and replacement spans. |
| `src/narration/script-word-reconciliation-v4.ts` | Passes the break rules through the reconciliation path that also handles numeric speech. |
| `src/narration/index.ts` | Defines the measured break, conflict, saved correction, and warning types. |
| `src/index.ts` | Exports `CaptionSentenceBreak` from the package. |
| `src/narration/caption-warning-audio.ts` | Verifies the current source, builds the review passages, and serves the excerpt covering the mismatch and both sides of the break. |
| `src/narration/caption-wording-acceptance.ts` | Classifies wording and number reviews and atomically stores and reads versioned confirmations. |
| `src/narration/narration-subtitle-service.ts` | Assembles the stage review, revalidates saves under the project lock, and applies saved decisions during subtitle timing. |
| `src/shared/shell-contracts.ts` | Defines the review states, passages, and typed confirmation shared by the client and server. |
| `src/backend/server.ts` | Routes preview, scoped playback, confirmation, timing, and export. |
| `src/frontend/api-client.ts` | Sends the scoped playback and typed confirmation requests. |
| `src/frontend/App.tsx` | Displays observed and approved passages, measured correction details, refresh guidance, and omitted scene pauses. |
| `src/frontend/caption-warning-player.tsx` | Requires complete playback of the combined review excerpt before enabling confirmation and discards stale responses. |
| `src/backend/start.ts` | Wires the timing and saved review readers into the default app. |
| `src/render/production-inspection-readers.ts` | Loads saved confirmations when checking timeline and render-package freshness. |
| `src/entrypoint/render-package-visual-command.ts` | Loads the same confirmations when validating inputs for visual package production. |
| `src/shared/numeric-speech.ts` | Recognizes equivalent possessive cardinals for caption review, such as `eleven’s` and `11's`. |
| `src/timeline/numeric-acoustic-references.ts` | Uses confirmed possessive wording as a speech reference for independent acoustic checks. |
| `src/shared/acoustic-boundary-contracts.ts` | Defines the diagnostic for a quiet interval that ends too far before the incoming word. |
| `src/timeline/scene-acoustic-boundaries.ts` | Defines and applies the shared 200 ms incoming distance limit for acoustic refinement. |
| `src/timeline/boundary-preview-reader.ts` | Applies the same incoming distance limit when preparing acoustic listening review. |
| `src/timeline/recovery-pacing.ts` | Carries the distance diagnostic into reviewed pacing recovery. |
| `src/timeline/scene-silence-planner.ts` | Preserves that diagnostic when a valid transition is published with zero added silence. |
| `docs/narration-runtime.md` | Explains automatic recovery, listening confirmation, cached refresh, and timing or segment retry. |
| `tests/38_recover-caption-sentence-boundaries/sentence-breaks.test.ts` | Checks original-word matching and rejects ambiguous or unsafe breaks. |
| `tests/38_recover-caption-sentence-boundaries/sentence-break-replay.test.ts` | Checks proof replay, tamper rejection, and historical reads. |
| `tests/38_recover-caption-sentence-boundaries/automatic-publication.test.tsx` | Exercises default timing, cached refresh, preview, and subtitle export. |
| `tests/38_recover-caption-sentence-boundaries/sentence-break-review.test.ts` | Exercises scoped audio, typed save, restart, and cached publication. |
| `tests/38_recover-caption-sentence-boundaries/sentence-break-operator.test.tsx` | Checks the review UI, complete playback, and stale responses. |
| `tests/38_recover-caption-sentence-boundaries/sentence-break-review.playwright.ts` | Exercises playback through save, reload, refresh, export, and timeline progression in a browser. |
| `tests/31_reconcile-anchored-caption-spans/span-operator.test.tsx` | Covers possessive-number confirmation through subtitle export. |
| `tests/32_resolve-numeric-acoustic-references/numeric-correspondence.test.ts` | Covers possessive-number confirmation, replay, and rejection of changed values or endings. |
| `tests/35_improve-acoustic-boundary-recovery/boundary-review-operator.test.tsx` | Checks the visible reason for an omitted incoming pause. |
| `tests/35_improve-acoustic-boundary-recovery/fixtures/native-review-fixture.ts` | Provides measured edges for acoustic-review regression cases. |
| `tests/35_improve-acoustic-boundary-recovery/recovery-v2-contract.test.ts` | Checks the persisted pacing contract against the updated acoustic limit. |
| `tests/35_improve-acoustic-boundary-recovery/reviewed-readiness.test.ts` | Checks insertion within 200 ms, omission beyond it, and blocking for invalid scene mapping. |

## How It Fits Together

Subtitle timing compares the approved segment with its original timed alignment. A matched break yields effective captions with the approved punctuation and the original neighboring word and phrase IDs and endpoints. Preview and source JSON expose that evidence, and SRT and VTT use the approved text. If a blocked match has one safe candidate and a verified excerpt, Narration shows both passages and enables confirmation after complete playback. Saving binds the decision to the candidate, script approval, segment, WAV, and raw alignment. Cached refresh (`alignmentMode: "reuse-current"`) revalidates and publishes it without calling speech models. A changed caption identity makes the previous timeline and package stale for current use while keeping approved history readable.

Ambiguous or unsafe breaks leave timing blocked with HTTP 409 and the usual timing or segment recovery. Scoped playback returns 404 for unavailable audio or 409 for stale evidence, and confirmation returns 409 for a stale source or 503 if the project write lock is busy. Invalid saved proof returns a blocked reconciliation result and prevents publication.

## Entry Points

- `src/narration/script-word-reconciliation.ts` → `reconcileScriptSpeechTiming` and `resolveReconciledSpeechTiming` show how generation and saved proof use the matcher.
- `src/narration/narration-subtitle-service.ts` → `createNarrationSubtitleService` exposes the stage read, playback, save, and timing operations.
- `src/frontend/App.tsx` → `NarrationIssueDetails` connects the stage review to playback and cached refresh guidance.

## Key Decisions in Plain Language

- Keep recognizer punctuation when it already verifies the sentence. Otherwise, automatic recovery requires two exact original words on each side, unique placement in script and alignment, and distinct measurements that are ordered and may touch. This locates the break without relying on a pause alone.
- Save the break with its approved text position, original word and phrase IDs, times, and anchors. `sentenceBreakSupport: "original-measured-context-v1"` tells readers to rederive that evidence, while older proofs replay under their original rules.
- Use one verified excerpt for the wording and break together. Saving `wording-and-sentence-break` records the decision, and explicit cached refresh rechecks the source and publishes it as `confirmedSentenceBreak`. This keeps reload and export tied to the same evidence.
- Let the existing equivalent-number review accept matching possessive cardinals. Both forms must keep the ending and the same value so a formatting change can reuse the original timed span.
- Share the 200 ms incoming distance limit between automatic acoustic refinement and listening review. When that distance rules out insertion and the other fallback checks pass, the timeline preserves the original transition and reports zero added silence.

## What This Slice Does Not Own

- Script editing and approval stay in the script workflow. Caption recovery works on bounded conflicts against that approved text.
- Recognition and original word timing stay with the alignment provider and its saved output.
- Scene-cut authorization stays with independent acoustic verification. A caption break supplies punctuation evidence for captions.

## How to Verify

Run the focused caption suite for matching, replay, and the normal timing, review, and export routes.

```bash
npm test -- tests/38_recover-caption-sentence-boundaries --maxWorkers=2
```

Run the browser test for playback through timeline progression.

```bash
npm run test:e2e -- tests/38_recover-caption-sentence-boundaries/sentence-break-review.playwright.ts
```

The recorded package checks cover freshness and approved history after both automatic and confirmed publication. The handoff lists the follow-up regressions for possessive numbers and incoming pauses. [Automatic publication evidence](evidence/phase-1.md#task-22) · [Confirmed-break evidence](evidence/phase-2.md#confirmed-break-downstream-proof) · [Follow-up verification](handoff.md#follow-up-for-possessive-numbers)
