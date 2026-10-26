# Architecture: Caption Boundary Reconciliation

## What This Slice Built

Captions can now use approved script wording for an isolated recognition mismatch near the start or end of a sentence, as well as in its middle. The correction requires enough unambiguous surrounding words and preserves the original recognition, audio, word identities and measured timing. An explicit Narration action refreshes captions from existing alignment without calling speech generation or recognition. Source captions and production pacing consume the same validated effective words.

## Module Map

The first group contains the implementation changes; the second identifies existing integration points needed to follow the result.

| File | Responsibility |
|------|----------------|
| `src/narration/script-word-reconciliation.ts` | Decides current corrections and validates persisted correction records; performs no I/O. |
| `src/narration/script-word-reconciliation-v1.ts` | Preserves the old correction policy for legacy validation; does not generate new corrections for normal operations. |
| `src/narration/index.ts` | Defines correction records, algorithm versions and additive correction basis/token-index fields. |
| `src/shared/shell-contracts.ts` | Defines the optional `alignmentMode` request field shared by backend and frontend. |
| `src/backend/server.ts` | Validates and forwards timing requests through the existing HTTP route. |
| `src/frontend/api-client.ts` | Sends the optional timing request body and retains structured blocked responses. |
| `src/frontend/App.tsx` | Exposes the secondary refresh action and distinguishes a failed refresh from an earlier successful result. |
| `docs/narration-runtime.md` | Explains correction bounds, refresh, migration, recovery and listening review. |
| `tests/30_improve-caption-boundary-reconciliation/*` | Covers correspondence, wording, unsafe measurements, versions, route, command, mounted UI and history. |
| `tests/29_add-natural-scene-pauses/script-word-reconciliation.test.ts` | Updates the original boundary expectations while preserving reconciliation regressions. |
| `tests/29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.ts` | Drains pending HTTP requests before deleting temporary workspaces. |

| Existing integration file | Responsibility |
|------|----------------|
| `src/narration/production-speech-timing-service.ts` | Runs fresh alignment or cached refresh and checks timing readiness against current audio and script. |
| `src/narration/narration-subtitle-service.ts` | Formats effective words, preserves listening warnings, and manages caption exports and invalidation. |
| `src/narration/speech-timing.ts` | Validates, serializes and hashes timing documents, including correction records. |
| `src/backend/start.ts` | Wires the default services, checks live audio hashes, and archives timing before atomic replacement. |
| `src/entrypoint/narration-command.ts` | Forwards the typed `timing` command, including refresh mode, to the narration service. |
| `src/timeline/production-timeline-runtime.ts` | Passes validated effective timing into the production timeline reader. |
| `src/timeline/timeline-input-reader.ts` | Checks current upstream inputs and their correction identities. |
| `src/timeline/pacing-captions.ts` | Maps effective words to production time and emits JSON/SRT/VTT with original word IDs. |

## How It Fits Together

The Narration action, HTTP client or typed command calls `generateSubtitleTiming`. Its default mode generates alignment; `reuse-current` requires existing alignment bound to current verified audio. The timing service reconciles raw recognition with approved script sections and persists any correction record alongside unchanged raw segments. The narration service formats the returned effective words into source captions. On reload, the resolver validates the stored record using its algorithm version. Timeline readers pass those same effective words into paced captions on the production clock. Explicit refresh creates a successor and invalidates affected downstream outputs while preserving history.

Ambiguous correspondence, protected numeric/negation changes and unsafe word measurements return `blocked` with recovery issues; missing or stale cached alignment also blocks refresh without model calls. Unsupported versions or changed script/audio/proof make reads blocked or stale. The HTTP route returns 400 for malformed input and 409 for domain blockers; callers of the typed command must inspect its nested operation status, not only `ok`.

## Entry Points

- `src/narration/script-word-reconciliation.ts :: reconcileScriptSpeechTiming` — start here for correction decisions and the effective-word result.
- `src/narration/script-word-reconciliation.ts :: resolveReconciledSpeechTiming` — start here for version-specific validation and rejection of stale or altered records.
- `src/narration/narration-subtitle-service.ts :: createNarrationSubtitleService` — start here for the operator workflow through caption persistence and exports.

## Key Decisions in Plain Language

- **What:** Contextual substitutions need four exact original anchors within eight neighboring positions per side, with two consecutive anchors on one side and no sentence/section crossing. **Why:** Sentence edges can qualify without allowing short, ambiguous or chained corrections.
- **What:** Accepted one-to-one replacements use approved spelling/case and measured punctuation, IDs, confidence and endpoints. **Why:** Captions should show intended wording without inventing measurements or splitting supported number/compound groups.
- **What:** New correction records use algorithm 2 within schema 1 and record correction basis, approved token index, source hashes and anchor IDs. **Why:** Readers can reproduce decisions and reject changed inputs or altered proof.
- **What:** Legacy validation remains frozen, and migration requires explicit cached refresh. **Why:** Reading an old artifact must preserve its meaning and history.
- **What:** Every consumer uses the same effective words, and material corrections retain listening warnings. **Why:** Caption wording must stay consistent without being treated as evidence that the audio was spoken correctly.

The final audit records no material divergence from the design.

## What This Slice Does NOT Own

- Acoustic reference conversion, confidence in speech cuts and operator cut review belong to `improve-acoustic-boundary-recovery`; corrected words do not authorize a cut.
- Speech synthesis, replacement alignment engines, automatic script/storyboard edits and a manual caption editor are outside this slice.
- Insertions/deletions and unsafe or bundled measurements are not repaired by fabricated timestamps.
- Refresh does not automatically regenerate downstream timelines or approved packages; existing successor and approval workflows remain responsible for those outputs.

## How to Verify

Run the focused correction/runtime suite together with the existing paced-shell restart coverage:

```sh
DEBUG_PRINT_LIMIT=0 npm test -- tests/30_improve-caption-boundary-reconciliation tests/29_add-natural-scene-pauses/reconciliation-runtime.test.ts tests/29_add-natural-scene-pauses/pacing-shell.test.tsx --maxWorkers=2
```

The completed implementation's [final gate](evidence/phase-1.md#final-gate) records 366 test files / 1,857 passing tests and a passing `npm run build`. Six existing opt-in tests were skipped. The synthetic-audio checks prove wiring and preservation; real narration wording, actual acoustic cuts, opt-in renders and the separate Playwright suite were not verified by that gate.
