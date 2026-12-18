# Architecture of sentence-edge caption reconciliation

## What This Slice Built

Caption generation can omit a single extra recognized word at a supported sentence boundary. It uses the approved script for the displayed text and the original measurements for timing. The next retained word keeps its measured start, and the saved timing proof keeps the omitted word's text, IDs, and interval. Fresh timing and cached caption refresh use the same rule.

## Module Map

Paths are relative to the repository root.

| File | Responsibility |
|---|---|
| `src/narration/anchored-caption-correspondence.ts` | Finds the owning sentence, verifies its measured bounds, and collects exact matches that support the removal. |
| `src/narration/script-word-reconciliation-v3.ts` | Builds the removal proof from the matcher's bounds and passes the retained words to caption formatting. |
| `src/narration/script-word-reconciliation-v4.ts` | Passes the rule through the algorithm 4 path and validates numeric pronunciation evidence. |
| `src/narration/script-word-reconciliation.ts` | Selects the current rule for generation and the recorded rule for reading saved timing. |
| `src/narration/index.ts` | Defines the saved policy marker on `AnchoredCaptionSpanPolicy`. |
| `tests/45_reconcile-extra-words-at-caption-sentence-boundaries/sentence-edge-removal.test.ts` | Exercises matching, rejected removals, and historical and current proof validation. |
| `tests/45_reconcile-extra-words-at-caption-sentence-boundaries/runtime-fixture.ts` | Supplies a disposable project with approved sentences, a WAV, and deterministic word measurements. |
| `tests/45_reconcile-extra-words-at-caption-sentence-boundaries/timing-publication.test.ts` | Exercises fresh timing, cached refresh, and loading after restart through the Narration API. |
| `tests/45_reconcile-extra-words-at-caption-sentence-boundaries/production-publication.test.ts` | Checks subtitle exports, production timeline timing, and retention of published files after a later conflict. |

## How It Fits Together

The Narration timing route passes approved text and measured words to reconciliation. Fresh timing runs recognition on the existing recording. Cached refresh uses verified saved alignment. The matcher identifies the original sentence and checks the surrounding exact matches. The proof builder saves the extra word against an empty range in the approved script and supplies the retained words to the caption formatter. Subtitle export and the production timeline consume the published source captions through their existing routes. On reload, the timing reader recomputes the proof against the bound sources and checks it against the saved proof.

Ambiguous matches, unsupported boundaries, and unsafe timing return a localized blocker. The timing route returns HTTP 409 and preserves the prior publication. If the bound sources or proof change, the reader rejects the saved result and dependent outputs cease to be current.

## Entry Points

- `src/narration/script-word-reconciliation.ts` exports `reconcileScriptSpeechTiming` for generation and `resolveReconciledSpeechTiming` for saved-proof validation.
- `src/narration/anchored-caption-correspondence.ts` exports `matchAnchoredCaptionCorrespondence`, where the removal is accepted or blocked.
- `src/backend/server.ts` registers `POST /api/projects/:projectId/narration/timing`. Use `{"alignmentMode":"reuse-current"}` to refresh captions from saved alignment.

## Key Decisions in Plain Language

- **Use the original sentence boundaries.** The following sentence owns a removal at an internal boundary or the start of a section. At section end, the preceding sentence owns it. Matching and proof construction use the same measured bounds across matching windows.
- **Require four independent exact matches within eight word positions on the available side.** A fully matched group with one shared measurement uses search positions and supplies zero independent matches. The surrounding matches must identify a unique placement in both complete section texts.
- **Keep the original evidence.** The proof stores the removed word's text, word and phrase IDs, interval, surrounding matches, and measured sentence bounds so a reader can trace the decision to the raw alignment.
- **Replay the rule stored with the proof.** A proof that uses the new rule records `sentenceEdgeRemovalSupport: "original-measured-word-v1"`. Algorithm 3 and 4 proofs without the marker continue under their historical rules.

## Related Responsibilities

- Narration owns synthesis, recognition, and recording updates. Caption refresh keeps the existing script approval, WAV, and raw alignment.
- Publication and the production timeline own export freshness and safe audio cuts. The production fixture verifies caption removal within a scene and uses a separate measured gap for the storyboard cut.
- Listening-confirmed removal is follow-up work. When automation cannot verify a removal, the existing localized failure and recovery path applies. The Book of Enoch replay cleared “As” and then reported a separate numeric wording conflict at 481.58–483.16 seconds. [Project replay evidence](evidence/phase-1.md#task-23)

## How to Verify

```bash
npm test -- tests/45_reconcile-extra-words-at-caption-sentence-boundaries --maxWorkers=2
```
