<!-- PHASE-PLAN sections=2 tasks=7 -->
### Phase Plan

Phase 1 — Canonical caption contracts (Sections 1–2 · 7 tasks, complete)
  · Section 1: Global caption quality clock (3 tasks)
  · Section 2: Publication-compatible caption formatting (4 tasks)

### User-approved scope revision — 2026-10-16

The user cancelled former Phase 2 (Section 3, tasks 3.1–3.3): the World of Warcraft project is disposable test data. Application fixes and future application behavior are the acceptance scope. No live caption regeneration, timeline/package-request refresh or test-video quality remediation is required. Removed tasks were cancelled, not executed or marked successfully complete.

Sections 1–2 are complete: 7/7 application tasks. The verified Phase 1 gate remains historical evidence (1198 passed, 4 opt-in skipped; build passed). Final whole-change verification/audit remains pending; this scope-only edit does not claim that gate or ledger closure. Historical handoffs below describe the former scope and are superseded for task selection by this revision.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Current apply state: 7/7 application tasks complete. Former Phase 2 cancelled by user on 2026-10-16; do not resume live test-project recovery. Final whole-change verification/audit remains pending. Historical handoffs and issue pauses are retained as evidence only.
> Phase 1 approved: Sections 1–2 (7 tasks), with existing global-clock and 20 cps contracts. Tests: `tests/26_align-caption-quality-contracts/`. Section 1 production reader/clock boundary proof is complete; live test-project recovery is out of scope.

#### ICL-1: Production captions must share publication readability and one global quality clock

Status: In progress
Project row: PIL-31
Source: Issue handoff plus proposal/design/specs dependency-surface and external-configuration audits
Needed by: `align-caption-quality-contracts`
Required closure:
- Inject one explicit production readability contract into narration defaults and quality policy without relaxing 20 cps; validate final serialized cue intervals or return actionable unsatisfied timing.
- Wire registered rich cues and canonical timeline into the real quality runtime without scene offsets or invented scene fallbacks; validate current clock/link evidence.
- Preserve application-level export history, source WAV identities, truthful readiness and downstream input invalidation through normal registered operations; live test-project recovery is not required.
Verification:
- Task 1.1: `npm test -- tests/26_align-caption-quality-contracts/caption-runtime-fixture.test.ts` → 1 passing; `npm run build` → pass. Fixture uses registered rich JSON, canonical timeline, package/output identities and real production runtime assessment/repository; external tool unavailability is intentional.
- Task 1.2 (boundary implementation; task 3 owns live regeneration): public RED reproduced doubled scene 3/15 intervals and accepted 9 invalid-evidence cases. GREEN: `npm test -- tests/26_align-caption-quality-contracts` → 14 passing; `npm run build` → pass. Production registration uses `createProductionCaptionQualityInputReader`; its real reader-to-analyzer checks preserve global times, reject invalid/duplicate/unknown/missing/ambiguous/segment-mismatched linkage, and accept canonical allocator midpoint scene crossings with the existing 0.01-second tolerance.
- Task 1.3 (verification; not runtime-facing): `npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline tests/18_surface-production-workflow-and-quality tests/24_repair-quality-assessment-tracking tests/25_surface-actionable-quality-review` → 336 passed, 1 opt-in real-local gate skipped. Adapter-to-analyzer evidence uses the production-registered reader, exact scene 3/15 examples, canonical allocator and public coverage validator, and midpoint tolerance acceptance/rejection. Existing process-output test flaked once (empty stdout/stderr), passed isolated and on the identical selection rerun; no process code changed. `git diff --check` → pass.
- Task 2.1 (boundary implementation; live owner Phase 2): public narration-service RED measured 24.0096 cps; `npm test -- tests/26_align-caption-quality-contracts/production-readability-defaults.test.ts` → 1 passed after sharing the unchanged 20 cps contract; `npm run build` → pass.
- Task 2.2 (boundary implementation; live owner Phase 2): public RED reproduced clipped over-limit cues, unused preceding silence, rich/SRT/VTT precision mismatch and custom-option bypass. Added RED for invalid options and a final globally shifted threshold (20.000000000000004 cps). GREEN: `npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline/caption-formatter.test.ts tests/13_production-narration-timeline/subtitle-export-bundle.test.ts` → 26 passed; `npm test -- tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/26_align-caption-quality-contracts` → 118 passed; `npm run build` and `git diff --check` → pass. Backward feasibility plus deterministic word/punctuation allocation uses real silence and integer milliseconds; rounded export validation also protects final global intervals. Normal service clamps faster custom speed to publication policy. The old overlapping-timing fixture now uses a word within its configured line length so it actually exercises timing rather than word-too-long rejection.
- Task 2.3 (boundary implementation; Phase 2 owns live recovery): public RED for missing cue timing evidence, transient failure state and malformed persisted evidence; additional service RED proved an old current timeline could still make stage readiness ready. GREEN: `npm test -- tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/26_align-caption-quality-contracts` → 123 passed; `npm run build` and `git diff --check` → pass. Five failure/recovery tests cover dense cue-linked available/required seconds, restart/readiness/export/preflight, stage guidance, unchanged source WAV bytes/segment metadata, successful recovery, immutable prior export snapshots, final export rejection and actionable history-storage failure before replacement. New optional state field `captionFormattingIssues` (existing schema version), issue code `caption-timing-unsatisfied`; failure clears current cues/exports/registrations and successful regeneration clears issues. User approved the persistence contract before implementation.
- Task 2.4 (boundary implementation; Phase 2 owns live regeneration): public service RED rejected otherwise feasible globally shifted threshold cues; second RED found a 2 ms cross-segment gap against the configured 40 ms. GREEN adds bounded spare-millisecond correction and first-cue lead-in allocation within real segment/speech bounds; impossible segment gaps return durable linked failures. `npm test -- tests/26_align-caption-quality-contracts tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/18_surface-production-workflow-and-quality/structured-caption-quality-analyzer.test.ts tests/18_surface-production-workflow-and-quality/quality-policy.test.ts` → 145 passed (43 files); `npm run build` and `git diff --check` → pass. Cross-format/analyzer integration covers default options, punctuation/two-line/Unicode text counts, three global segments, exact rich/SRT/VTT intervals and real structured quality analysis; prior task tests cover clipping/rounding, dense speech and custom options. Broader 90-file selection: 369 passed, 1 opt-in skipped, 1 existing process-output assertion failed (empty stdout/stderr); isolated process test also failed, while direct executor probe captured out/err. No process code changed. Full-suite phase gate subsequently failed; task 2.4 reopened. See the issue-pause block below.
- Phase gate: `npm test` → 1156 passed, 39 failed, 4 skipped (293 files: 282 passed, 8 failed, 3 skipped). 36 failures arise from new cross-segment gap handling rejecting contiguous synthetic speech; 3 process-output/finalizer checks have empty child-process stdout/stderr. Do not claim a completed phase or begin Phase 2.
- Task 2.4 corrective run (user authorized fixing the failed gate): public RED reproduced next-cue, preceding-cue and shared display slack across full-span contiguous segments. GREEN reserves the global 40 ms gap from available display slack, then measured in-segment tail slack when needed, preserving readability, cue duration limits, source timing evidence, text and canonical/audio bounds. The genuine no-slack blocker still passes. `npm test -- tests/16_video-render-package-skill/finalize-manifest.test.ts tests/18_surface-production-workflow-and-quality/production-media-quality-analyzer.test.ts tests/23_repair-render-package-input-preparation tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts tests/26_align-caption-quality-contracts` outside sandbox → 149 passed, 2 opt-in skipped (20 files passed, 1 skipped). Same selection inside sandbox had 20 subprocess-output failures; original media and finalizer tests plus real producer subprocess tests all pass outside. Traced original media test outside sandbox confirmed child write(1,"out") and write(2,"err") were captured. Forty concurrent direct executor calls also captured both streams. No process/finalizer code changed; sandbox execution was the cause of the remaining empty-output gate failures. Temporary diagnostic test removed. Full suite/build phase gate follows.
- Verified Phase 1 gate after user-authorized corrections: `npm test` outside sandbox → 1198 passed, 4 opt-in skipped (290 files passed, 3 skipped); `npm run build` and `git diff --check` → pass. The previous outside-sandbox run passed all caption/output assertions but three real-producer parameter cases exceeded the default 5-second test deadline; their family now uses 20 seconds, matching other persisted integration tests, with all assertions and retry policy unchanged. Final run completed those cases in 6.7–9.4 seconds. Project index/archive/local links and startup/public/config/dependency surfaces audited; no declared blockers or new runtime dependencies; PIL-31/ICL-1 remain In progress solely for exact Phase 2 live-regeneration/request proof.
- Scope revision 2026-10-16: live test-project export/timeline/request recovery cancelled by the user. Phase 1 application evidence above is retained. ICL-1/PIL-31 remain In progress pending final application-only whole-change verification and closure audit; no current-project runtime recovery is claimed.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Global caption quality clock

- [x] 1.1 Build a production-runtime integration fixture with multiple scenes per narration segment and later segments, exact scene 3/15 cue examples and invalid/ambiguous/out-of-range linkage.
- [x] 1.2 Remove double-offset transformation; preserve global rich cue intervals, use canonical timeline membership only for scene association, and return typed current-input issues for invalid clock/link evidence.
- [x] 1.3 Verify real adapter-to-analyzer input and canonical coverage under the existing timeline boundary tolerance rather than testing only a copied transform.

<!-- HISTORICAL-MID-PHASE-HANDOFF:1 -->
### ↳ Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 1 completed · recommendation: fresh session after user reported 123K context used · user chose: handoff.
**Boundary assessment:** The session loaded all change artifacts, ledger schema/references, runtime adapter, canonical allocation/coverage, and integration evidence. No platform context meter was available; 123K usage is user-reported. Section 2 has four tasks spanning shared defaults, deterministic allocation/splitting, serialized millisecond validation, service/readiness failure behavior and cross-format integration tests; materially larger than Section 1. Fresh context reduces reasoning risk. Handoff loss is low because contracts, changed symbols, exact proof and remaining ownership are recorded below.
**Progress:** 3/10 overall · Phase 1: 3/7. Phase 1 remains incomplete.
**Completed section:** 1. Global caption quality clock.
**Next section:** 2. Publication-compatible caption formatting.
**Last completed task:** 1.3 Verify real adapter-to-analyzer input and canonical coverage under the existing timeline boundary tolerance rather than testing only a copied transform.
**Next task:** 2.1 Create a dependency-neutral shared readability contract and inject it into normal narration formatter/service defaults and quality policy without changing the existing 20 cps ceiling.
**Test directory:** `tests/26_align-caption-quality-contracts/` (reuse for the remainder of this change).
**Branch:** `align-caption-quality-contracts`. Work is uncommitted; preserve modified and untracked files.

**Focused verification:**
- `npm test -- tests/26_align-caption-quality-contracts` → 14 passed in 2 files; rerun immediately before writing this handoff.
- `npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline tests/18_surface-production-workflow-and-quality tests/24_repair-quality-assessment-tracking tests/25_surface-actionable-quality-review` → 336 passed, 1 opt-in real-local gate skipped. Existing process-output test initially returned empty stdout/stderr; passed isolated and on an identical selection rerun. No process executor code changed.
- `npm run build` → passed after the final source/test edit. Reuse this exact build command at the eventual phase gate.
- `git diff --check` → passed. Only task/ledger documentation changed after completed-task verification; the handoff-time index/local-link/checkbox audit confirmed 31 indexed records, matching active statuses, PIL-31 link and 3 complete/7 pending tasks.
- These are focused section checks, not a full-suite phase/final gate. The opt-in real local render/assessment was not run.

**RED/GREEN evidence since previous handoff:**
- 1.1: mechanical fixture task; RED skipped because fixture creation introduces no runtime behavior. Production runtime assessment registration plus build protects fixture wiring. Fixture test → 1 passed.
- 1.2: public RED → 10 failures: scene 3's 36.435–38.435 became 72.83–74.83; scene 15's 282.063–283.763 became 564.086–565.786; nine invalid clock/link cases were accepted. GREEN → all pass with unchanged global times and typed issues. Three further cases verify real canonical allocation with a boundary-crossing cue and midpoint drift inside/outside the existing tolerance.
- 1.3: verification task; no new implementation. The exact production-registered reader feeds the real structured caption analyzer. Canonical allocator output also passes `validateProductionTimelineCoverage` before reader adaptation.

**Changed public surfaces and carried decisions:**
- `src/quality/production-quality-runtime.ts`: exports `createProductionCaptionQualityInputReader(dependencies): StructuredCaptionQualityInputReader`; `createProductionQualityRuntime` registers that factory directly. Reader resolves project/package/output/asset context, registered rich JSON and current timeline. Preserve cue start/end without offsets and associate scenes using unique canonical cue membership. Reject duplicate/unknown/missing/ambiguous links, nonfinite/nonpositive/out-of-video intervals, segment mismatch and linked-midpoint mismatch.
- Canonical `src/timeline/timeline-allocation.ts` assigns scenes by cue midpoint, not full cue containment. Preserve valid cues crossing a scene boundary. Reader uses `timeline.coverage.toleranceSeconds` (fixture/current runtime 0.01 seconds); tests exercise 0.005-second accepted drift and 0.015-second rejected drift. Do not introduce strict full-scene containment.
- `src/quality/index.ts`: `QualityContractIssue` has optional `cueId`, `segmentId`, `recovery`. Clock/link failures use existing `inconsistent-evidence`, field `captions.cues.<cueId>`, and recovery `regenerate-caption-timeline`, with regeneration guidance. No new persisted schema version.
- `tests/26_align-caption-quality-contracts/fixtures/caption-runtime-fixture.ts`: registered-input I/O fixtures, two scenes per segment and later segment, exact scene 3/15 examples, invalid mutations. Fixture boundary responses use minimal typed/cast data; they do not replace the adapter or analyzer. Runtime assessment fixture deliberately reports tools unavailable, so it proves startup/registration/storage and graceful failure rather than a successful full media assessment.
- `tests/26_align-caption-quality-contracts/global-caption-quality-clock.test.ts`: real reader/analyzer and canonical allocation/coverage evidence; `caption-runtime-fixture.test.ts`: production assessment/repository registration evidence.
- Phase plan and the Phase 1 interface approach were approved by the user (“it does”). Reuse approval unless a material contract changes. Maintain public-interface RED–GREEN–REFACTOR for behavior tasks; do not batch separate tasks without explicit bounded-batch approval.
- Approved Section 2 direction: a dependency-neutral shared 20 cps production readability contract, used by narration defaults and quality policy; final millisecond-export validation using analyzer `text.length / duration`; actionable cue/segment evidence when timing cannot fit, preserving source text/audio duration and valid history. Custom options must be publication compatible before readiness. Known service injection remains `captionFormatterOptions`; do not import the quality service into narration.

**Required artifacts and evidence:**
- `openspec/changes/align-caption-quality-contracts/proposal.md`, `design.md`, `specs/narration-subtitle-pipeline/spec.md`, `specs/publish-candidate-quality/spec.md`: full contracts, scenarios, risks and non-goals; all were loaded this session. Load the full narration spec before Section 2.
- `src/narration/caption-formatter.ts`: existing grouping/layout can clip away required reading duration; Section 2 allocation work starts here.
- `src/narration/narration-subtitle-service.ts`: production timing/formatting, `defaultCaptionFormatterOptions` currently 24 cps, global cue conversion, export registration/readiness and version history. No Section 2 edits made.
- `src/narration/subtitle-export-bundle.ts`: SRT/VTT serialize rounded millisecond times while rich JSON currently preserves raw cues; validation currently checks order/audio bounds, not the publication speed. No Section 2 edits made.
- `src/quality/policy.ts`: existing publication ceiling is 20 cps. `src/quality/structured-caption-quality-analyzer.ts`: text-count convention is JS `text.length` divided by interval duration; no Section 2 edits made.
- `tests/13_production-narration-timeline/` and `tests/09_narration-subtitle-pipeline/`: existing formatter/export/service/readiness coverage to inspect for Section 2. Keep new change tests under the recorded directory.
- `planning/integration-ledger.md`, relevant `PIL-7` block in `planning/integration-ledger-closed.md`, and `docs/narration-runtime.md`: active obligations and existing local narration tool setup. No new runtime provider/env var/binary introduced in Section 1. No declared blocking changes found.

**Integration ledger state:** Project active/index `planning/integration-ledger.md`; archive `planning/integration-ledger-closed.md`; local ledger in this file. Index counts: 29 Closed, 1 Deferred (PIL-6), 1 In progress (PIL-31), 0 Open, 0 Not applicable. Local: 1 In progress (ICL-1 → PIL-31). PIL-6 is unrelated and remains assigned to the named future handoff-shell change. PIL-7 remains archived Closed; existing prerequisites/setup are consumed unchanged. PIL-31/ICL-1 remain In progress, owned by this change.
**Unresolved obligations:**
- Section 1 is boundary implementation, not proof of a regenerated current production project. Phase 1 Section 2 owns shared policy/default injection, millisecond readability/allocation and honest service failures; Phase 2 tasks 3.1–3.3 own real caption export regeneration/registration, canonical timeline regeneration, stale package/approval evidence and refreshed package-request identities plus runtime documentation/final checks.
- Whether current fast speech can fit unchanged audio timing remains unknown. Report impossible timing actionably; do not relax 20 cps, change editorial content, regenerate audio without authorization, stretch video, lose text, or edit frozen package captions. Preserve all six source WAV identities and approved history.
- Full phase suite/build/integration closure audits remain due after Section 2. Overall PIL-31 closure is not established until the required Phase 2 evidence passes or exact remaining blockers are recorded honestly.

**Resume:** Clear context → `/opsx:apply align-caption-quality-contracts` (or invoke `$openspec-apply-change align-caption-quality-contracts`). Cross-check this handoff, rerun its focused checks, and resume task 2.1 in Phase 1; do not skip to Phase 2 or request the unchanged phase/interface approval again.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:1 -->

## 2. Publication-compatible caption formatting

- [x] 2.1 Create a dependency-neutral shared readability contract and inject it into normal narration formatter/service defaults and quality policy without changing the existing 20 cps ceiling.
- [x] 2.2 Implement deterministic splitting/allocation and final millisecond-export validation under the analyzer's text-count convention, including clipping, safe gaps and custom-option compatibility.
- [x] 2.3 Return cue/segment-linked unsatisfied-timing evidence when real available timing cannot fit; preserve text, narration/audio bounds, prior valid exports and truthful readiness.
- [x] 2.4 Add formatter/service-to-quality tests for production defaults, threshold-edge rounding, dense speech, punctuation/two-line constraints and multiple segment global SRT/VTT/rich export consistency.

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 1198 tests passing · 4 opt-in tests skipped · build clean · branch: `align-caption-quality-contracts`
**Build check:** `npm run build`
**Test directory:** `tests/26_align-caption-quality-contracts/`
**Progress:** 7/10 overall; Phase 1 7/7. All work remains uncommitted; preserve modified and untracked files.

**Decisions carried forward:**
- `src/shared/caption-readability.ts:2` supplies the immutable 20 cps production contract to narration defaults and quality policy. Service custom speed is clamped to that ceiling; stricter custom limits remain effective.
- `src/narration/caption-formatter.ts` uses backward feasibility with deterministic punctuation/word splits and millisecond allocation. Keep source text and word/phrase evidence unchanged. Reading speed uses JS `text.length / (endSeconds - startSeconds)`, including UTF-16 counts and subtraction precision.
- `src/narration/narration-subtitle-service.ts:1333` globalizes segment-local formatted cues once, preserves the global safe gap using next/previous/shared display slack or actual in-segment tail slack, then checks final speed after offset addition. Display intervals need not contain an entire source word span; do not reintroduce the false full-interval/first-word restriction. Audio bounds, canonical duration, text and source timing evidence remain unchanged. Truly impossible gap allocation returns linked failure.
- `src/narration/subtitle-export-bundle.ts` normalizes all rich/SRT/VTT timestamps to the same rounded milliseconds and rejects invalid order/bounds/speed. The production service validates the final global list before writing/registering generated captions.
- `src/narration/index.ts:421`: optional `captionFormattingIssues` uses existing narration schema version. New issue code `caption-timing-unsatisfied`; optional `cueId`, `measuredDurationSeconds`, `requiredDurationSeconds`, plus segment and remediation. Persisted evidence requires a known segment, message/recovery and finite nonnegative durations when present; old states without the field remain valid.
- `src/narration/narration-subtitle-service.ts:1191`: successful export history snapshots live at `artifacts/narration/versions/v<version>/active.json` and available `subtitles.json`, `subtitles.srt`, `subtitles.vtt`. They are immutable, unregistered history. Snapshot failure blocks replacement with recovery guidance. Formatting/export failures clear current cues/exports, unregister current subtitle records, persist issues, and block readiness/export/preflight/stage after restart. Successful timing regeneration clears issues. Source WAV references, bytes and segment metadata are preserved by caption operations.
- `src/quality/production-quality-runtime.ts:184`: real startup registers `createProductionCaptionQualityInputReader`. Rich cue timestamps remain global and unchanged; scene membership comes from unique canonical cue links. Reject invalid clocks/linkage instead of offset/fallback invention. Keep canonical midpoint scene crossing and the existing 0.01-second tolerance.

**Patterns established:**
- Use normal upstream service/route/command operations for successor generation; never edit frozen package caption inputs or rewrite historical package approvals. Preserve six production WAV identities and approved editorial history in Phase 2.
- Impossible timing is actionable unresolved evidence, not permission to relax 20 cps, drop text, stretch duration or regenerate audio/editorial content.
- Run subprocess-bearing suites outside the restricted sandbox. Identical affected selection: inside sandbox had empty child stdout/stderr; outside sandbox 149 passed, 2 opt-in skipped. Original executor/finalizer code was unchanged; tracing confirmed captured child writes. Temporary diagnostic test was removed.
- `tests/23_repair-render-package-input-preparation/render-package-visual-command.test.ts` parameterized rejection family allows 20 seconds for real project creation/subprocess/byte checks, matching other persisted integration budgets; assertions and retry policy are unchanged. Under full load the former 5-second limit timed out while final cases completed in 6.7–9.4 seconds.

**Approved contract sketches used by later phases:**
- Persistence decision in `design.md` was explicitly approved by the user before task 2.3. `NarrationValidationIssue` and `ShellNarrationIssueDto` expose cue/segment/available-required timing/recovery evidence. Narration readiness statuses remain `ready | blocked | stale | warning`.
- Formatter result discriminants: `formatted | failed`; issue codes: `missing-word-timing | word-too-long | timing-limits-unsatisfied`. Export result discriminants: `generated | failed`; issue codes: `cue-outside-audio | cue-order-invalid | timing-limits-unsatisfied`. Service maps formatting/export failure to `caption-timing-unsatisfied`.
- Quality input issue codes remain `unsupported-schema | malformed-field | inconsistent-evidence | stale-input | unavailable-input`. Caption clock/link failures use `inconsistent-evidence`, field `captions.cues.<cueId>`, recovery `regenerate-caption-timeline`, plus optional cue/segment fields.
- Active paths/registrations remain `artifacts/narration/active.json`, `speech-timing.json`, `subtitles.json`, `subtitles.srt`, `subtitles.vtt`; IDs `narration-state`, `narration-speech-timing`, `narration-subtitles-rich`, `narration-subtitles-srt`, `narration-subtitles-vtt`. Historical snapshots must never be registered as active inputs.

**Design divergence (if any):**
- No unapproved contract divergence. The user-approved persistence addition and segment-boundary display-slack clarification are recorded in `design.md`. The first gap implementation overconstrained speech-span containment and failed the gate; corrected through three public RED cases (next/previous/shared slack), and all affected workflow and full-suite checks now pass.

**Next phase covers:** Section 3 — Current production caption recovery (tasks 3.1–3.3). Live caption regeneration/registration, canonical timeline/request identity refresh, preserved WAV/history evidence and runtime guide/final audit remain unperformed.
**Focused checks for next phase:**
- `npm test -- tests/26_align-caption-quality-contracts` — global clock, allocation, publication integration and durable failure/history/recovery (32 tests; use outside sandbox).
- `npm test -- tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/18_surface-production-workflow-and-quality tests/24_repair-quality-assessment-tracking tests/25_surface-actionable-quality-review tests/26_align-caption-quality-contracts` — narration/timeline/quality integration (use outside sandbox).
- `npm test` (outside sandbox) and `npm run build` — exact final gate commands.

**Integration closure status:** Project index/active `planning/integration-ledger.md`, archive `planning/integration-ledger-closed.md`; 31 indexed records: 29 Closed, 1 Deferred (PIL-6, named future `wire-agent-handoff-local-shell` owner, unrelated), 1 In progress (PIL-31), 0 Open, 0 Not applicable. Local ICL-1 → PIL-31 remains In progress. Index IDs/statuses/locations and local links resolve. No new Closed/Deferred transitions. Startup/route/command/DTO/schema/export, policy and production timeline consumers inspected; no declared blockers, unexposed consumed capability or introduced provider/env/binary/port. Existing prerequisite/setup and graceful failures remain covered by archived PIL-7/8/9/19 and `docs/narration-runtime.md` / `docs/production-workflow-quality.md`. New history storage is auto-created and its failure recovery is tested. Phase 1 is boundary implementation; Phase 2 tasks 3.1–3.3 own the exact outstanding current-project runtime and closure proof. Whether the current dense speech can fit unchanged audio remains unknown; preserve honest unresolved evidence if it cannot. Public-surface sweep completed; whole-change completion is not claimed.
**Resume:** Clear context → `/opsx:apply align-caption-quality-contracts` (or `$openspec-apply-change align-caption-quality-contracts`).
<!-- END-HISTORICAL-PHASE-HANDOFF:1 -->


<!-- APPLY-ISSUE-PAUSE -->
### Historical issue pause — resolved by corrective run

**Resolution:** User subsequently instructed “ok fix these issues”; task 2.4 corrected and 149 affected integration tests pass outside sandbox. This issue pause is superseded for current task selection.

**Historical progress:** 6/10 verified; task 2.4 reopened. Task 2.3 persistence approach was explicitly approved and its five failure/recovery tests pass. All work remains uncommitted on `align-caption-quality-contracts`.
**Gate:** `npm test` → 1156 passed, 39 failed, 4 skipped; log `/tmp/align-caption-phase1-full-suite.log`. Last build `npm run build` passed. `git diff --check` passed.
**Caption regression:** In `globalizeFormattedCues`, first-cue gap repair requires delaying the entire interval while starting no later than the first word. Existing production-workflow alignment fixtures have words spanning full contiguous segments; this rejects a 5-second cue needing only ~3.4 seconds of reading time. 36 integration tests are blocked by `caption-timing-unsatisfied` at segment boundaries. Narrow tests (145 passing) did not cover this contiguous full-span timing case.
**Recommended correction:** Add a public service RED using full-span word timing across contiguous segments; allocate the 40 ms boundary gap from existing cue display slack when final speed/minimum duration and unchanged segment/audio bounds allow it, rather than requiring a full-interval shift before the first word. Do not change speech timing evidence, source text, audio bytes, canonical duration, or the 20 cps policy. Retain actionable failure for genuinely impossible allocation. Re-run affected workflow tests before the complete gate.
**Process-output blocker:** `tests/18_surface-production-workflow-and-quality/production-media-quality-analyzer.test.ts` failed both in selection and isolation: exited 0, expected stdout `out` / stderr `err`, got empty strings. Direct `node --import tsx --input-type=module` invocation of the unchanged real executor captured both correctly. Full suite also had two finalizer checks with empty output. Cause remains unresolved; do not assume infrastructure or relabel as passing. No process/finalizer code changed.
**Skill boundary:** The phase-gate protocol says a product/implementation failure pauses apply and prevents a completed-phase handoff. This block is an issue pause, not a phase handoff. User direction is required before continuing implementation after that gate.
**Current evidence:** `npm test -- tests/26_align-caption-quality-contracts tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/18_surface-production-workflow-and-quality/structured-caption-quality-analyzer.test.ts tests/18_surface-production-workflow-and-quality/quality-policy.test.ts` → 145 passed. Do not substitute this for the failed full suite.
**Integration:** PIL-31/ICL-1 remain In progress. No new env/provider/binary; startup service construction, routes/commands, timeline caption-input rejection via empty exports, policy and optional issue schema were inspected. Existing runtime prerequisites remain PIL-7-owned with setup in `docs/narration-runtime.md`; live regeneration/identity proof remains owned by Phase 2. Project counts unchanged: 29 Closed, 1 Deferred (unrelated PIL-6), 1 In progress. No new closure/deferral claimed.
<!-- END-APPLY-ISSUE-PAUSE -->

### Cancelled work — former Phase 2

Removed by user instruction on 2026-10-16, not performed:
- Former 3.1: regenerate/register captions for the current World of Warcraft test project.
- Former 3.2: regenerate its timeline and package request and collect live identity/staleness evidence.
- Former 3.3: collect test-project recovery/closure evidence and update its recovery guidance.

Application verification and documentation review remain part of the final whole-change gate; no application behavior requirements were removed from the capability specs.
