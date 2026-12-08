# Architecture — Resolve Narration Pronunciation Blockers

## What This Slice Built

The Narration panel can recover an eligible pronunciation blocker for one occurrence in the approved script. An operator can send the phrase to synthesis as written or supply equivalent spoken wording, preview the exact text, and then explicitly generate narration. The saved plan lets subtitle timing check what the recognizer actually heard and publish the approved wording. The production timeline uses the same measured words when checking scene boundaries.

## Module Map

Paths are relative to the repository root.

| File | Responsibility |
| --- | --- |
| `src/shared/numeric-speech.ts` | Defines the two wording choices, checks eligibility and meaning, and compares expected speech with measured wording. |
| `src/shared/numeric-speech-issues.ts` | Defines structured pronunciation diagnostics, including expected wording and segment regeneration guidance. |
| `src/narration/numeric-speech-service.ts` | Reads, saves, and revokes choices against the current approved occurrence and revision. Stores decision history in `artifacts/narration/numeric-speech.json`. |
| `src/narration/numeric-speech-plan.ts` | Builds the exact provider text and maps approved character ranges to spoken ranges and decision IDs. |
| `src/narration/numeric-speech-current.ts` | Replays saved plans against the approved source, provider metadata, and audio hash. Detects when changed intent makes a recorded segment stale. |
| `src/backend/numeric-speech-routes.ts` | Exposes read, save, revoke, and audio preview through the existing typed pronunciation endpoints. |
| `src/frontend/numeric-speech-panel.tsx` | Shows eligible choices, exact wording previews, saved decisions, and recovery actions. |
| `src/frontend/App.tsx` | Connects the panel to Narration readiness, full or segment generation, and measured mismatch playback. |
| `src/frontend/styles.css` | Sizes and aligns the wording controls, including at narrow widths. |
| `src/index.ts` | Exports the `ReviewedWording` type for package consumers. |
| `src/narration/narration-subtitle-service.ts` | Runs generation preflight, validates audio and timing, and checks current readiness before publishing caption exports. |
| `src/narration/narration-activation.ts` | Journals narration state, caption files, and registration so failed publication can roll back. |
| `src/narration/narration-stage.ts` | Reports current blockers, affected segments, and stale timing or subtitle outputs in Narration. |
| `src/narration/caption-warning-audio.ts` | Resolves bounded WAV excerpts from current measured conflict evidence. |
| `src/narration/anchored-caption-correspondence.ts` | Matches reviewed phrases to complete, uniquely supported groups of original recognized words. |
| `src/narration/script-word-reconciliation-v3.ts` | Adds reviewed spoken ranges to the timing and reconciliation path used for persisted replay. |
| `src/narration/script-word-reconciliation-v4.ts` | Carries verified measured groups into caption reconciliation with their original word IDs, outer times, and approved display text. |
| `src/timeline/numeric-acoustic-references.ts` | Builds references from verified reviewed spans and their original measured support. |
| `src/timeline/scene-speech-boundaries.ts` | Matches scene edges against the measured references, checking that the current recognition still supports them. |
| `src/timeline/scene-acoustic-boundaries.ts` | Rechecks the measured reference when validating acoustic evidence and applies the independent cut checks. |
| `docs/narration-runtime.md` | Explains eligible recovery, explicit regeneration, and how to handle measured mismatches. |
| `tests/29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.ts` | Supplies default-startup test projects with controlled recognition or the configured speech runtime. |
| `tests/37_resolve-narration-pronunciation-blockers/fixtures.ts` | Shares approved script and pronunciation fixtures for the focused suite. |
| `tests/37_resolve-narration-pronunciation-blockers/preflight-fixtures.test.ts` | Covers the rejected phrases and occurrence scoping at plan preflight. |
| `tests/37_resolve-narration-pronunciation-blockers/reviewed-controls.test.tsx` | Exercises the mounted wording controls and stale responses. |
| `tests/37_resolve-narration-pronunciation-blockers/reviewed-decisions.test.ts` | Exercises equivalence, revision checks, revocation, and legacy decision reads. |
| `tests/37_resolve-narration-pronunciation-blockers/reviewed-runtime.test.ts` | Covers default runtime wiring, public commands, and readiness. |
| `tests/37_resolve-narration-pronunciation-blockers/reviewed-synthesis.test.ts` | Checks exact synthesis requests, segment scope, and activation rollback. |
| `tests/37_resolve-narration-pronunciation-blockers/reviewed-caption-publication.test.ts` | Checks measured correspondence and approved wording in JSON, SRT, and VTT. |
| `tests/37_resolve-narration-pronunciation-blockers/reviewed-export-freshness.test.ts` | Checks cache reuse after restart and export refusal after a choice changes or is revoked. |
| `tests/37_resolve-narration-pronunciation-blockers/reviewed-production-reference.test.ts` | Checks current measured references, independent acoustic rejection, and package input freshness. |
| `tests/37_resolve-narration-pronunciation-blockers/reviewed-narration.playwright.ts` | Exercises Narration in Chrome with configured speech workers and controlled mismatch fixtures. |

## How It Fits Together

The panel saves a choice against the current approval and decision revision. Explicit full or segment generation builds the provider request, verifies the audio, and commits audio and plan together after rechecking the source. Subtitle timing and cached refresh replay the plan and compare expected speech with the original measured words. A verified group keeps its measured IDs and times while JSON, SRT, and VTT use the approved text. The timeline reuses the group for scene-edge evidence, and package preparation checks timeline freshness.

Invalid wording or stale bindings return a structured `blocked` result, with HTTP 409 for revision conflicts. Unresolved phrases block generation, and timing or export returns `blocked` for stale plans, ambiguous or conflicting recognition, or invalid timing, with expected and observed wording and bounded playback where supported. Production can also block a cut on acoustic evidence or refuse stale timeline input during package preparation.

## Entry Points

- `src/frontend/numeric-speech-panel.tsx` → `NumericSpeechPanel` shows how an operator reviews, saves, and revokes a choice.
- `src/narration/narration-subtitle-service.ts` → `createNarrationSubtitleService` connects explicit generation, subtitle timing, and export to readiness and activation.
- `src/timeline/scene-speech-boundaries.ts` → `matchSceneSpeechBoundaries` shows where reviewed measurements enter scene-edge selection.

## Key Decisions in Plain Language

- Bind each choice to one approved occurrence and check the revision on save so repeated phrases can be reviewed independently and stale forms cannot overwrite current choices.
- Accept a lone `point`, a valid month and day without a year, or unambiguous ordered numbers joined by `and` when the whole phrase can be checked for equivalence.
- Store the exact provider text and the approved-to-spoken mapping with verified audio in a version 2 plan so later readers can replay the request. Version 1 decisions and plans remain readable under their original rules.
- Invalidate only the affected segment when its effective speech changes. Saving or revoking updates readiness, and audio generation stays an explicit operator action.
- Require complete original measured support even when the recognizer uses equivalent digit notation. Keeping the original measured words also lets the timeline independently validate its acoustic evidence.

## Related Responsibilities

- Script editing and approval own changes to editorial wording and meaning. The existing interpretation flow handles expressions with supported interpretations.
- Existing recording review owns evidence-backed playback and listening confirmation. The new wording choices apply to future synthesis.
- Caption formatting, acoustic cut validation, and render-package freshness remain with their current pipeline stages. Phrase splitting and global pronunciation rules are outside this slice's scope.

## How to Verify

Run the focused regression suite from the repository root.

```bash
npm test -- --maxWorkers=2 tests/37_resolve-narration-pronunciation-blockers
```

With the speech runtime configured, run the browser check through generation, timing, and export. Setup is described in the [Narration runtime guide](../../../docs/narration-runtime.md).

```bash
VIDEO_CREATOR_REVIEWED_NARRATION_SMOKE=1 npm run test:e2e -- tests/37_resolve-narration-pronunciation-blockers/reviewed-narration.playwright.ts
```

The implementation handoff records passing results for the configured browser run, full suite, build, and strict OpenSpec validation. [Phase 2 evidence](evidence/phase-2.md#whole-change-final-gate)
