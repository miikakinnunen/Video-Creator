# Integration Closure Ledger
> Planning seeds; apply maintains implementation evidence. Project ledger: [planning/integration-ledger.md](../../../planning/integration-ledger.md).

#### ICL-1: Policy and safe audio pacing must reach canonical production timing

Status: In progress
Project row: PIL-39
Source: [design](design.md), [delta specs](specs/production-timeline/spec.md) and [planning audits](planning-audit.md)
Needed by: `add-natural-scene-pauses`
Required closure:
- Wire one validated production policy to speech-safe scene boundaries, verified quiet intervals and inspected immutable chunks; preserve source samples and establish versioned time/visibility maps with actionable local-tool setup.
- Owner: Tasks 1.1–2.3, 3.1, 5.3 and 6.1–6.3.
Verification:
- Task 6.1: approved script-word reconciliation and provider-free source-caption refresh are implemented and runtime-verified; raw timing/audio are preserved. Actual double-slit generation now blocks on acoustic conflict at scene 1 → 2; three other boundaries have touching measured ranges. Acoustic refinement/caption timing needs a separate decision; previews remain unproven. 6.1 owns correction/acceptance, 6.2 setup, 6.3 final closure. [Current blocker and exact proof](evidence/phase-3.md#task-6-1-current-real-project-acoustic-blocker). No status transition.
- Task 6.1: approved word-container and bounded lexical compatibility corrections pass public RED/GREEN and build. Full correction regression: 349 files / 1713 tests passed, six opt-in skipped, post-suite build clean. Actual default-runtime copy now passes all six number/compound variants and blocks precisely on scene-13 what/with transcription at 47.3s. All 663 original files unchanged; copy cleaned. Default source regeneration also reproduces identical audio and the same rejection; another identical retry is not recovery. [Source recovery and remaining decision](evidence/phase-3.md#task-6-1-default-source-regeneration-recovery). Project-specific transcription recovery/previews remain; no closure claimed. [Current correction and acceptance limits](evidence/phase-3.md#task-6-1-approved-lexical-compatibility-correction). Status remains In progress.
- Real rendered fixture preserves native samples, measured silence, visual lead-in, mapped captions and decoded speech. [Task 5.3 proof](evidence/phase-3.md#task-5-3). Reported double-slit comparisons 6.1, setup 6.2 and final closure 6.3 remain.
- Policy, semantic/PCM planning, inspected immutable chunks and default runtime reachability verified. Source samples/hashes, total silence and independent visibility remain preserved; setup docs 6.2, reported-project acceptance 6.1 and final closure 6.3 remain. [Runtime/source/history proof](evidence/phase-2.md#task-4-3).
- Current Phase 2 gate: 344 files / 1656 passed, six existing opt-in tests skipped; post-suite build, strict OpenSpec validation and diff check passed. [Subject-mapped proofs and full audit](evidence/phase-2.md#phase-gate).

#### ICL-2: Paced audio captions and timeline must activate as one successor

Status: In progress
Project row: PIL-40
Source: [design](design.md), [delta specs](specs/production-timeline/spec.md) and [planning audits](planning-audit.md)
Needed by: `add-natural-scene-pauses`
Required closure:
- Publish mapped global exports and source-bound timeline/media together; preserve readability, idempotency and source history and recover honestly from concurrency, source races, registration failure and restart.
- Owner: Tasks 3.2–3.4, 4.3 and 6.3.
Verification:
- Task 6.1: approved script-word reconciliation and provider-free source-caption refresh are implemented and runtime-verified; raw timing/audio are preserved. Actual double-slit generation now blocks on acoustic conflict at scene 1 → 2; three other boundaries have touching measured ranges. Acoustic refinement/caption timing needs a separate decision; previews remain unproven. 6.1 owns correction/acceptance, 6.2 setup, 6.3 final closure. [Current blocker and exact proof](evidence/phase-3.md#task-6-1-current-real-project-acoustic-blocker). No status transition.
- Mapped global captions, coordinated publication, actual default/runtime/command paths, source export/audio staleness, restart, registration rollback/retry and immutable approval/package history verified. Final whole-change closure remains 6.3; storage/setup remains separately tracked in ICL-1/3 task 6.2. [Runtime/source/history proof](evidence/phase-2.md#task-4-3).
- Current Phase 2 gate: 344 files / 1656 passed, six existing opt-in tests skipped; post-suite build, strict OpenSpec validation and diff check passed. [Subject-mapped proofs and full audit](evidence/phase-2.md#phase-gate).

#### ICL-3: Default shell and commands must expose pacing and recovery

Status: In progress
Project row: PIL-41
Source: [design](design.md), [delta specs](specs/production-timeline/spec.md) and [planning audits](planning-audit.md)
Needed by: `add-natural-scene-pauses`
Required closure:
- Preserve verified explicit nonSpeech placement, full editorial duration and remaining-silence top-up during subsequent integration. [Verified contract](evidence/phase-2.md#task-4-1-runtime-factory-correction).
- Inject pacing into normal backend startup, timeline route/command and narration-stage/workflow models; surface effective policy, persistent blockers and successor package guidance after tuning without another TTS/alignment run.
- Owner: Tasks 4.1–4.3, 6.2 and 6.3.
Verification:
- Task 6.1: approved script-word reconciliation and provider-free source-caption refresh are implemented and runtime-verified; raw timing/audio are preserved. Actual double-slit generation now blocks on acoustic conflict at scene 1 → 2; three other boundaries have touching measured ranges. Acoustic refinement/caption timing needs a separate decision; previews remain unproven. 6.1 owns correction/acceptance, 6.2 setup, 6.3 final closure. [Current blocker and exact proof](evidence/phase-3.md#task-6-1-current-real-project-acoustic-blocker). No status transition.
- Default startup/factory, existing HTTP route, typed command tuning, effective stage policy, mapped exports, scene recovery across reload/retry, package-preparation guidance and actual approved-project restart/source/history paths verified. Pacing setup/recovery docs 6.2 and final audit/closure 6.3 remain. [Runtime/source/history proof](evidence/phase-2.md#task-4-3).
- Current Phase 2 gate: 344 files / 1656 passed, six existing opt-in tests skipped; post-suite build, strict OpenSpec validation and diff check passed. [Subject-mapped proofs and full audit](evidence/phase-2.md#phase-gate).

#### ICL-4: Frozen packages must execute paced audio captions and visual boundaries

Status: In progress
Project row: PIL-42
Source: [design](design.md), [delta specs](specs/production-timeline/spec.md) and [planning audits](planning-audit.md)
Needed by: `add-natural-scene-pauses`
Required closure:
- Carry canonical paced media and visibility through authoring requests, producer tools/guidance, actual composition validation, successor approval and immutable rendering; demonstrate actual silence and scene lead-in on disposable media.
- Owner: Tasks 5.1–5.3 and 6.1–6.3.
Verification:
- Task 6.1: approved script-word reconciliation and provider-free source-caption refresh are implemented and runtime-verified; raw timing/audio are preserved. Actual double-slit generation now blocks on acoustic conflict at scene 1 → 2; three other boundaries have touching measured ranges. Acoustic refinement/caption timing needs a separate decision; previews remain unproven. 6.1 owns correction/acceptance, 6.2 setup, 6.3 final closure. [Current blocker and exact proof](evidence/phase-3.md#task-6-1-current-real-project-acoustic-blocker). No status transition.
- Task 6.1: approved word-container and bounded lexical compatibility corrections pass public RED/GREEN and build. Full correction regression: 349 files / 1713 tests passed, six opt-in skipped, post-suite build clean. Actual default-runtime copy now passes all six number/compound variants and blocks precisely on scene-13 what/with transcription at 47.3s. All 663 original files unchanged; copy cleaned. Default source regeneration also reproduces identical audio and the same rejection; another identical retry is not recovery. [Source recovery and remaining decision](evidence/phase-3.md#task-6-1-default-source-regeneration-recovery). Project-specific transcription recovery/previews remain; no closure claimed. [Current correction and acceptance limits](evidence/phase-3.md#task-6-1-approved-lexical-compatibility-correction). Status remains In progress.
- Authoring inputs, real producer inspection, journaled chunk registrations/upgrade, mapped media finalization and canonical quality/image timing verified. Focused integration selection: 85 files / 595 tests passed, four existing opt-in tests skipped. [Task 5.1 proof](evidence/phase-3.md#task-5-1). Actual placement/import/readiness and producer preflight now verified, including same-WAV source rejection, nested clocks, scoped recovery, immutable history and gated retry. [Task 5.2 proof](evidence/phase-3.md#task-5-2). Real production fixture render, six quiet boundaries, eight visual frames, eight mapped caption intervals and intact decoded speech now verified. [Task 5.3 proof](evidence/phase-3.md#task-5-3). Reported double-slit listening acceptance remains 6.1; setup 6.2 and final closure 6.3.

