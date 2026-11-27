# Architecture of acoustic boundary recovery

## What This Slice Built

Production timeline generation can finish when it cannot verify an added scene pause. Each boundary uses an automatically verified point when available, a current listening confirmation for an eligible point, or the original audio with an explicit pause omission. Narration shows which scene transition needs attention, lets the operator compare original and proposed audio, and reports the outcome of the next generation. A single timeline can contain all three outcomes.

## Module Map

Paths are relative to the repository root.

| File | Responsibility |
| --- | --- |
| `src/shared/acoustic-boundary-contracts.ts` | Defines versioned acoustic evidence, source bindings, diagnostics, and boundary outcomes. |
| `src/shared/boundary-review-contracts.ts` | Defines review requests, preview pairs, results, and the on-disk review history. |
| `src/shared/shell-contracts.ts` | Carries review opportunities, generated outcomes, and linked editorial edits to the shell. |
| `src/timeline/acoustic-reference.ts` | Folds supported spelling into the pinned acoustic model’s vocabulary. |
| `src/timeline/numeric-acoustic-references.ts` | Resolves model reference text through the shared encoder and current numeric pronunciation decisions. |
| `src/shared/speech-lexical-equivalence.ts` | Keeps current word indices aligned to the original text, including attached combining marks. |
| `src/timeline/scene-speech-boundaries.ts` | Resolves the measured words that own the outgoing and incoming edges of each scene transition. |
| `src/timeline/scene-acoustic-boundaries.ts` | Validates bound measurements and resolves refined speech edges. Native-source intersection is limited to one 25 ms model window. |
| `scripts/acoustic_boundary_worker.py` | Runs the pinned model and records both original and intersected frame support. |
| `src/timeline/boundary-acoustic-policy.ts` | Classifies crop support and identifies the affected side and word in boundary diagnostics. |
| `src/timeline/boundary-contract-validation.ts` | Checks versioned evidence, candidate bindings, and review history structure. |
| `src/timeline/boundary-review-source-reader.ts` | Loads the current approved inputs needed to review a specific transition. |
| `src/filesystem/source-audio-read.ts` | Performs contained, bounded source-audio identity reads shared with numeric pronunciation. |
| `src/filesystem/pcm-wave.ts` | Inherits source-read cancellation and byte limits for WAV inspection and hashing. |
| `src/narration/numeric-speech-runtime.ts` | Uses the shared audio identity reader to validate numeric pronunciation bindings. |
| `src/timeline/boundary-preview-reader.ts` | Checks eligible points and builds bounded original and proposed WAV previews across one or two sources. |
| `src/timeline/boundary-review-service-contract.ts` | Defines the candidate-reader and storage dependencies for review operations. |
| `src/timeline/boundary-review-service.ts` | Rechecks source, candidate, preview pair, and revision before a confirmation or revocation. |
| `src/timeline/boundary-review-reader.ts` | Reads and validates the saved review document and hashes its actual bytes. |
| `src/timeline/boundary-review-storage.ts` | Serializes guarded review updates and atomically appends decisions to `artifacts/production-timeline/boundary-reviews.json`. |
| `src/narration/narration-activation.ts` | Allows the review document in the existing atomic project write mechanism. |
| `src/timeline/production-timeline-runtime.ts` | Wires the default timeline and review services and exposes a worker-safe timeline reader. |
| `src/timeline/production-timeline-service.ts` | Coordinates explicit generation, validation, readiness, and publication of a successor. |
| `src/timeline/timeline-input-reader.ts` | Gathers current approved editorial, narration, timing, caption, and numeric inputs. |
| `src/timeline/scene-pacing-policy.ts` | Selects the current production pacing version and resolves pause and visual lead-in settings. |
| `src/timeline/scene-pacing-plan.ts` | Defines the persisted pacing plan types, including supported historical formats. |
| `src/timeline/review-aware-pacing-contract.ts` | Defines the current plan’s per-boundary recovery records and review dependencies. |
| `src/timeline/scene-silence-planner.ts` | Runs automatic checks first and selects review or omission when the pause cannot be verified. |
| `src/timeline/recovery-pacing.ts` | Rechecks reviewed points and constructs automatic, reviewed, and omitted outcomes. |
| `src/timeline/scene-pacing-planner.ts` | Turns boundary outcomes into audio ranges and visual switches. |
| `src/timeline/pacing-derived-timing.ts` | Maps measured words and caption timings onto the production clock. |
| `src/timeline/timeline-coverage.ts` | Checks visual coverage independently of continuous audio ranges that can span several scenes. |
| `src/timeline/paced-timeline-generation.ts` | Materializes and checks the paced media, subtitles, and timeline before activation. |
| `src/timeline/pacing-validation.ts` | Validates the published pacing plan and its coverage. |
| `src/timeline/recovery-pacing-reader.ts` | Replays current recovery checks against source PCM and the saved review document. |
| `src/render/production-inspection-readers.ts` | Gives readiness workers the read-only timeline validation used by package and render checks. |
| `src/diagnostics/read-inspection-operation.ts` | Allows operation-local reuse of pure preparation while keeping authority reads fresh. |
| `src/backend/start.ts` | Injects the default boundary review service at server startup. |
| `src/backend/server.ts` | Mounts review routes and dispatches inline editorial edits, including the linked narration save. |
| `src/backend/boundary-review-routes.ts` | Serves GET, POST, and DELETE `/review` and GET `/audio` under `/api/projects/:projectId/narration/boundaries/:boundaryId`. |
| `src/entrypoint/boundary-review-command-contract.ts` | Defines the typed review and audio commands for script callers. |
| `src/entrypoint/boundary-review-command.ts` | Dispatches typed commands to the same review service used by HTTP. |
| `src/narration/narration-stage.ts` | Chooses the next Narration action from current prerequisites, pacing status, and export history. |
| `src/frontend/api-client.ts` | Sends bound review requests and fetches original and proposed audio. |
| `src/frontend/boundary-review-panel.tsx` | Displays previews, the marked insertion point, candidate choices, and confirmation and revocation controls. |
| `src/frontend/App.tsx` | Mounts review in Narration, guards stale responses, and acknowledges saved review before readiness refresh. |
| `src/frontend/styles.css` | Styles the transition review, including its narrow layout and source time display. |
| `src/narration/production-speech-timing-service.ts` | Supplies current timing provenance and supports explicit refresh from existing alignment. |
| `src/narration/narration-subtitle-service.ts` | Publishes caption timing and compares regenerated proof with stored reconciliation. |
| `src/narration/anchored-caption-correspondence.ts` | Matches approved words to measured spans, including the guarded two-word substitution from the follow-up. |
| `src/narration/script-word-reconciliation.ts` | Selects the stored reconciliation policy for replay. |
| `src/narration/script-word-reconciliation-v3.ts` | Builds and validates anchored reconciliation proof, including the bundled substitution marker. |
| `src/narration/script-word-reconciliation-v4.ts` | Passes current numeric and bundled substitution policy into anchored matching. |
| `src/backend/workflow-summaries.ts` | Supplies linked script sections and the loaded bundle version and hash for storyboard narration editing. |
| `src/frontend/linked-narration-editor.tsx` | Shows the linked script preview and sends the scene narration and script edits together. |
| `src/artifacts/research-script-storyboard-artifact-service.ts` | Validates both editorial edits against one expected version and publishes one successor bundle. |

## How It Fits Together

After caption export, **Generate production timeline** loads current inputs and finds the measured words at each scene boundary. The planner tries automatic verification first, then checks for a current confirmation of an eligible point. Verified and reviewed pauses add only the silence needed to reach the target after usable natural silence and preserved editorial duration. An omitted pause adds zero samples and switches visuals at the midpoint of the original mapped word edges. The generator publishes the audio, rich captions, SRT, VTT, and timeline together. Package and render readiness recheck current source bytes and any consumed review document. From Narration, an operator can hear both WAV previews and confirm the marked point. Saving or revoking returns the exact revision, and a separate generation applies the change.

Generation returns `blocked` with typed issues when source audio, current timing, setup, storage, or timeline placement is invalid. An explicit editorial interval that cannot be safely placed returns `invalid-span-order` and leaves the active timeline in place. Review returns typed `blocked` diagnostics for failed checks, including `conflict` for a stale binding or revision, and a timeline that consumed revoked or stale review authority needs explicit regeneration before rendering.

## Entry Points

- `src/timeline/production-timeline-service.ts` → `createProductionTimelineService` → `generate` starts explicit generation and publishes the successor.
- `src/timeline/boundary-review-service.ts` → `createBoundaryReviewService` handles review, preview, confirmation, and revocation.
- `src/render/production-inspection-readers.ts` → `createProductionInspectionReaders` wires the read-only checks used by package and render readiness.

## Key Decisions in Plain Language

- **Keep automatic verification first.** The audio evaluation qualified zero additional automatic contextual cases, so existing verified paths retain precedence and difficult cases can reach listening review only when source, quiet, crop, ownership, and order checks allow it. [Policy evaluation](evidence/contextual-policy.md)
- **Record exactly what the operator heard.** The approved design revision lets explicit listening supply missing model speech-edge judgment for an eligible point. A confirmation binds the source, candidate, and `previewPairId`. The individual `previewId` selects which WAV to play. [Approved recovery revision](recovery-policy-revision.md)
- **Treat omission as a completed outcome.** The one-second default is a total-silence target for verified or reviewed boundaries. An omission records the target and reason, inserts zero frames, and retains every original sample and existing gap. [Phase 2 handoff](evidence/phase-2.md#carried-decisions-and-public-seams)
- **Keep versions tied to what they prove.** `boundary-recovery-v2` writes decision evidence schema 4 / algorithm 5, pacing 5 / 5, and review history schema 2. Worker measurements stay at 2 / 3 and current reconciliation at 3 / 4. Readers interpret supported historical versions under their original rules. [Versioned recovery contracts](evidence/recovery-contracts-v2.md)
- **Recheck authority at the point of use.** Pause-only changes can reuse a current confirmation. Changed sources or a stale or revoked decision require regeneration. Readiness uses two fresh passes and final checks, and render enqueue and launch validate independently. Inspection has a 60-second budget with discovery capped at five seconds. [Final integration audit](evidence/final-audit.md)

## Ownership Boundaries

- Narration owns audio generation, raw alignment, approved caption text, and numeric pronunciation. Acoustic reference folding and cut evaluation use those inputs independently. The caption follow-up allows a single substitution in a two-word measurement under the existing anchor and protected-word checks. Proofs carrying `bundledSubstitutionSupport: "whole-measured-word-v1"` can replay the whole measured span, which cannot be split by a scene cut.
- The editorial service owns linked storyboard and script edits. A joint save publishes one bundle and requires fresh Research Brief, Script, and Storyboard approvals for that version.
- The setup workflow owns pinned model installation. Readiness reads persisted inputs and decisions only. Package preparation owns freezing a validated successor, and a frozen package remains immutable when review state changes.

## How to Verify

Run the focused change suite with local subprocess and loopback access.

```sh
npm test -- tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts tests/29_add-natural-scene-pauses/scene-silence-planner.test.ts --maxWorkers=2
```

Run the follow-up regressions for linked editorial edits and bundled caption substitution.

```sh
npm test -- tests/06_research-script-storyboard-artifacts/artifact-service-edit.test.ts tests/31_reconcile-anchored-caption-spans/bundled-substitution.test.ts --maxWorkers=2
```

The acceptance record covers human listening and sample-exact regeneration for the original “looks.” → “Schrödinger” transition. The mixed-outcome MP4 was rendered in a separate run with controlled inputs and simulated listening. [Task 6.3 evidence](evidence/phase-3.md#task-63)
