# Architecture — Review narration phrase grouping

## What This Slice Built

Narration can now recover valid phrases such as “first seven weeks” when the numeric parser rejects their grouping. An operator can preview the exact spoken wording and save several reviews in one batch, even while the active script awaits approval. Pronunciation saves preserve editorial approvals, and earlier reviews such as “point” carry forward when the same occurrence and meaning can be verified. Approved reviews then guide synthesis, caption matching, and timeline verification.

## Module Map

| File | Responsibility |
| --- | --- |
| `src/shared/numeric-speech.ts` | Validates complete groupings, prepares exact wording previews, and checks whether measured words or digits match the approved phrase. |
| `src/shared/numeric-speech-contracts.ts` | Defines typed preparation requests and responses for the HTTP route and client. |
| `src/shared/shell-contracts.ts` | Defines the preparation summary shown in Narration and workflow readiness. |
| `src/shared/index.ts` | Re-exports the shared review contracts. |
| `src/narration/numeric-speech-service.ts` | Reads preparation state, saves and revokes reviews, and derives which historical decisions apply to the current script. Stores history in `artifacts/narration/numeric-speech.json`. |
| `src/narration/numeric-speech-runtime.ts` | Reads the active script for preparation and the exact approved script for production. |
| `src/narration/narration-activation.ts` | Commits or rolls back review writes within the pronunciation document. |
| `src/narration/numeric-speech-plan.ts` | Maps an approved display span to the exact provider wording and records the grouping and decision in the speech plan. |
| `src/narration/numeric-speech-current.ts` | Checks the stored speech plan against current approval, pronunciation choices, provider metadata, and the verified audio hash. |
| `src/narration/narration-subtitle-service.ts` | Connects preparation to Narration readiness and uses the approved plan for synthesis, cached timing refresh, and caption export. |
| `src/narration/narration-stage.ts` | Derives Narration readiness and the recommended action when reviews or approvals are due. |
| `src/narration/anchored-caption-correspondence.ts` | Matches an approved grouping as a single span against the original recognized words. |
| `src/narration/script-word-reconciliation-v4.ts` | Uses that match to retain original word IDs and timing, publish approved caption wording, and report a full-phrase mismatch. |
| `src/narration/caption-warning-audio.ts` | Applies the reviewed-wording handling to warning previews that overlap a grouped phrase. |
| `src/timeline/numeric-acoustic-references.ts` | Confirms complete measured support and builds the lexical reference used by the acoustic worker and evidence checker. |
| `src/timeline/scene-speech-boundaries.ts` | Requires current numeric reconciliation when a scene uses a grouped plan. |
| `src/timeline/scene-acoustic-boundaries.ts` | Verifies that acoustic evidence is bound to the current reference and checks each audio crop. |
| `src/backend/start.ts` | Registers the runtime in the default application and supplies its preparation and approved readers. |
| `src/backend/numeric-speech-routes.ts` | Exposes preparation reads, batch saves, and revocation at `/api/projects/:projectId/narration/numeric-speech/preparation`. |
| `src/backend/workflow-projection.ts` | Shows actionable Narration reviews and lists only editorial approvals that are due. |
| `src/entrypoint/numeric-speech-command.ts` | Dispatches the preparation read, batch save, and review revocation commands. |
| `src/index.ts` | Re-exports the preparation types from the package entry point. |
| `src/frontend/api-client.ts` | Calls the typed preparation routes. |
| `src/frontend/App.tsx` | Connects Narration review, workflow refresh, and navigation to the relevant editorial stage or field. |
| `src/frontend/numeric-speech-panel.tsx` | Hosts preparation controls alongside the existing pronunciation review controls. |
| `src/frontend/numeric-speech-preparation-panel.tsx` | Shows context and the exact preview, stages batch selections, acknowledges saves, and retains drafts during recovery. |
| `src/frontend/linked-narration-editor.tsx` | Guides operators to finish linked edits before revisiting pending approvals. |
| `src/frontend/styles.css` | Styles the phrase review controls and selected source span. |
| `tests/43_review-narration-phrase-grouping/preparation-source.test.ts` | Verifies preparation against the active script and the separate approval gate. |
| `tests/43_review-narration-phrase-grouping/rejected-phrase-grouping.test.ts` | Covers eligible groupings and rejected changes to the phrase or its meaning. |
| `tests/43_review-narration-phrase-grouping/review-batch.test.ts` | Covers batch persistence, retries, conflicts, and decision continuity. |
| `tests/43_review-narration-phrase-grouping/review-controls.test.tsx` | Checks the rendered review controls and their handling of drafts and refreshes. |
| `tests/43_review-narration-phrase-grouping/review-controls.playwright.ts` | Exercises mounted batch review, linked edits, approvals, and restart in Chrome. |
| `tests/43_review-narration-phrase-grouping/review-runtime.test.ts` | Verifies the registered preparation routes, synthesis gate, and explicit regeneration. |
| `tests/43_review-narration-phrase-grouping/grouped-caption-publication.test.ts` | Verifies grouped measurement, cached refresh, export, and mismatch recovery through HTTP. |
| `tests/43_review-narration-phrase-grouping/grouped-production-reference.test.ts` | Verifies shared acoustic references, cut validation, and downstream freshness. |
| `tests/29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.ts` | Provides the pacing shell fixture used to exercise grouped production references. |
| `tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts` | Checks that a changed occurrence makes an earlier choice stale and that it can still be revoked. |
| `tests/37_resolve-narration-pronunciation-blockers/reviewed-decisions.test.ts` | Checks that earlier reviewed wording stays saved across reapproval. |

## How It Fits Together

Narration loads current blockers and the exact active-script snapshot. The operator submits confirmed reviews with that snapshot and the decision revision. The service commits the batch together and returns current decisions and remaining blockers. The panel acknowledges the save before refreshing workflow readiness. With current Script approval, synthesis sends the verbatim wording and stores the approved range and decision with the verified audio. Caption refresh matches the whole phrase against recognition, preserving the original word IDs and outer timing for caption export and timeline verification.

An invalid selection, stale snapshot, or competing revision returns `blocked` without applying the batch. Pending approval or an unresolved required review blocks generation before provider use, and changed choices can require segment regeneration. Caption mismatches report the affected range and expected and observed wording, while invalid reference, acoustic, or PCM evidence blocks timeline publication.

## Entry Points

- `src/frontend/numeric-speech-preparation-panel.tsx` → `NumericSpeechPreparationPanel` shows how operators review, save, and recover drafts.
- `src/narration/numeric-speech-service.ts` → `createNumericSpeechService` exposes the preparation read, batch save, revocation, and current decision lookup.
- `src/narration/narration-subtitle-service.ts` → `createNarrationSubtitleService` connects current approved choices to generation, timing refresh, and export.

## Key Decisions in Plain Language

- The shipped panel differs from the original design by offering one validated grouping for the current snapshot, using a bounded grammar and a list of supported count and measurement nouns to protect the phrase’s meaning.
- Preparation uses the exact active script and decision revision, so operators can save a batch while approval is pending and leave unsubmitted blockers for later.
- As a documented design divergence, carrying a decision across edits requires unique literal context in both versions and fresh validation, so a saved decision cannot silently move to another copy of the phrase.
- Grouped synthesis uses schema 3 for both the speech plan and its verified audio record, so the exact approved grouping can be replayed and older schema 1 and 2 plans stay readable.
- Captions and timeline reference checks use the entire measured group, so even recognized digits can support the approved wording while preserving original word IDs and timing.

## Ownership Boundaries

- Automatic number readings and existing as-written or equivalent-spoken reviews continue through the shared numeric policy.
- Wording changes go through the existing linked Storyboard editor when the phrase has one provable owner, with Script editing guidance as the fallback. The editorial workflow owns approval and stage currency.
- Existing-audio reviews keep their original audio and timing evidence rules. Grouping applies to new synthesis.
- The narration runtime owns provider and model setup. Timeline verification owns independent acoustic and PCM checks, and package readiness continues to depend on a current timeline.

## How to Verify

Run the focused suite for review persistence, registered synthesis, caption publication, and timeline references.

```sh
npm test -- tests/43_review-narration-phrase-grouping --maxWorkers=2
```
