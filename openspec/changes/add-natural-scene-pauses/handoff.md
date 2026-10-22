<!-- PHASE-HANDOFF:1 -->
# ↳ Phase 1 Handoff — Sections 1–2 complete

**Change/schema/branch:** `add-natural-scene-pauses` / `spec-driven` / `add-natural-scene-pauses`
**Progress:** 6/19 · Phase 1: 6/6 · phases 2–3 not started.
**Gate:** ✓ 1,612 passed / 6 opt-in skipped; build clean; strict OpenSpec validation and diff check pass. [Exact gate proof](evidence/phase-1.md#phase-gate).
**Build check:** `npm run build` — retain at the next phase/final gate.
**Test directory:** `tests/29_add-natural-scene-pauses/`

**Decisions carried forward:**
- One [frozen policy](../../../src/timeline/scene-pacing-policy.ts): target total silence 1.0 seconds, incoming visual lead-in 0.4, algorithm version 1. Overrides resolve to policy/hash; no env var or settings screen.
- [Source-bound plan](../../../src/timeline/scene-pacing-plan.ts): timeline schema stays 1; optional pacing schema 1. Every source frame appears once in ordered half-open ranges. Natural silence stays inside source ranges; only inserted frames add duration. `sceneVisibility` is independent from source playback spans.
- [Semantic matcher](../../../src/timeline/scene-speech-boundaries.ts): full approved lexical stream is matched monotonically; approved-script punctuation establishes thought candidates, measured aligned word/phrase endpoints establish timing. No fuzzy matching, dropped words or number/abbreviation expansion. Known nonterminal abbreviations cannot create completion. Global ranking minimizes lexical displacement before editorial time distance; equal best assignments block. Each scene retains lexical anchors/section linkage. Phrase-only timing needs a measured complete-thought endpoint.
- [Quiet planner](../../../src/timeline/scene-silence-planner.ts): inject `PacingPcmReader`; verify all channels across the complete proposed gap in <=4096-frame reads. Algorithm 1 uses maximum peak 0.001 full scale, minimum 20 ms quiet run, 10 ms word guards and sample-rounded midpoint (file-edge tie outgoing). Count cross-file trailing/leading quiet once; preserve longer gaps; unsafe/missing evidence returns scoped recovery. Synthetic PCM is not real-speech listening evidence.
- [Canonical planner/map](../../../src/timeline/scene-pacing-planner.ts): `planScenePacing` returns the source/production map and visual intervals. `mapPacingSourceTime` distinguishes `start` and `end` at inserted splits. Default one-second gap switches 0.6 seconds after outgoing speech / 0.4 before incoming speech; short gaps cap lead-in at half. Preserve sample precision and 1e-7-second comparison tolerance; no raw cumulative-offset reconstruction by consumers.
- Planner `captionMappings` remains empty and `productionCaptions`/range `derivedMedia` absent until Phase 2; a plan is not a ready successor. Source caption identity lives in `pacing.sourceInputs`, mapped output identity belongs to `timeline.inputs.captions` and `pacing.productionCaptions`.
- [Service](../../../src/timeline/production-timeline-service.ts) optional `pacingPolicy` protects readiness/freshness but generation still uses the legacy allocator. [Runtime factory](../../../src/timeline/production-timeline-runtime.ts) exposes full-alignment/sample-format inputs but does not select pacing or create the real media adapter yet. Backend route/startup and typed command remain Phase 2 owners.

**Patterns established:**
- Injectable immutable-source readers; structured `blocked` results with scene/section/segment recovery. No source mutation, resynthesis, trimming, resampling or downmixing.
- Start every regeneration from ORIGINAL audio/alignment. Hash/format-bind real PCM reads and probe materialized chunks independently of planned metadata. Preserve history and never advertise a partially published successor.
- Keep behavior tasks sequential with public RED–GREEN evidence, one task at a time; no bounded batch approved. Section gates remain user-blocking. Phase 2 requires its normal new-phase interface approval; Phase 1 approval does not authorize an unreviewed new seam.
- Keep proof once in phase evidence and current ledgers concise. All changes from this session remain uncommitted.

**Approved contract sketches used by later phases:**
- Semantic match `matched | blocked`; quiet planning `planned | blocked`; pacing planning `planned | blocked`; PCM reader `read | unavailable`; map `start | end` to number/undefined. Policy `resolved | blocked`, schema/algorithm both 1. Full unconditional discriminants, issue set, exact public paths/fields and downstream conventions are mandatory [audit context](evidence/phase-1.md#phase-1-public-surface-and-integration-audit).
- `PacingPcmReader.readFrames` takes segment/path/original hash/sample rate/channels and integer start/end frames; returns exact full-scale normalized interleaved PCM or actionable unavailability. Task 3.1 owns the actual hash/format/file/tool contract, not a mocked-reader proof.
- Legacy data stays readable. Selected-policy readiness requires explicit regeneration; missing mapped media/captions cannot be ready. Keep explicit non-speech and read/validate/readiness command contracts while wiring generation.

**Design divergence:** None in Phase 1 scope. Conservative matching/detector choices and the punctuation correction are detailed in [audit](evidence/phase-1.md#phase-1-public-surface-and-integration-audit) and [correction proof](evidence/phase-1.md#task-2-1-punctuation-correction).

**Next phase covers:** Sections 3–4 — derived media and production caption successors; default startup, commands and operator recovery (7 tasks).
**Next task:** 3.1 Materialize/probe immutable source-range PCM chunks through a production adapter, preserve original WAV hashes, and return typed missing-tool/media/storage failures; verify source samples and actual inserted silence independently of plan metadata.
**Focused checks for next phase:**
- `npm test -- tests/29_add-natural-scene-pauses` — current semantic/quiet/map/coverage/policy/input contracts, 7 files / 85 tests.
- `npm test -- tests/13_production-narration-timeline` — existing timeline service/command/persistence/runtime compatibility while wiring successors.
- Full suite needs outside-sandbox localhost/subprocess execution as recorded in gate proof; use the exact build command above.

**Required context:**
- Complete [tasks/phase plan](tasks.md), [proposal](proposal.md), [design](design.md) and [planning dependency/configuration audit](planning-audit.md).
- Complete delta specs: [production timeline](specs/production-timeline/spec.md), [narration/subtitles](specs/narration-subtitle-pipeline/spec.md), [shell](specs/local-frontend-backend-shell/spec.md), [package lifecycle](specs/render-package-lifecycle/spec.md).
- [Approved scope/interfaces](evidence/phase-1.md#approved-scope-and-interfaces), [full public-surface/integration sweep](evidence/phase-1.md#phase-1-public-surface-and-integration-audit), source files linked above and [input reader](../../../src/timeline/timeline-input-reader.ts), [coverage](../../../src/timeline/timeline-coverage.ts), [pacing validation](../../../src/timeline/pacing-validation.ts), [public exports](../../../src/index.ts): cross-check carried contracts before Phase 2 interface checkpoint.
- [Synthetic fixture](../../../tests/29_add-natural-scene-pauses/fixtures/pacing-fixtures.ts) and [plan tests](../../../tests/29_add-natural-scene-pauses/pacing-plan.test.ts): frame/clock/provenance conventions, not real acoustic acceptance.
- [Change-local ledger](integration-ledger.md) and [project index](../../../planning/integration-ledger.md); read only relevant archive blocks from [project archive](../../../planning/integration-ledger-closed.md).

**Supporting evidence:**
- [1.2](evidence/phase-1.md#task-1-2) / [1.3](evidence/phase-1.md#task-1-3): policy, full input adapter, coverage/freshness/provenance/legacy contracts.
- [2.1](evidence/phase-1.md#task-2-1) and [punctuation correction](evidence/phase-1.md#task-2-1-punctuation-correction): matching RED/GREEN and global assignment.
- [2.2](evidence/phase-1.md#task-2-2): bounded injected PCM verification and failure scenarios.
- [2.3](evidence/phase-1.md#task-2-3): exact sample map, independent visibility, retuning and section-join cases.
- [Current phase gate](evidence/phase-1.md#phase-gate) and [handoff verification](evidence/phase-1.md#completed-phase-handoff-verification): suite/build/validation, cleanup, progress, links and ledger checks.

**Integration closure status:** Project 35 Closed, 3 Deferred, 2 In progress, 2 Open; local 2 In progress, 2 Open. No Closed/Deferred transitions in Phase 1.
- ICL-1/PIL-39 In progress: Phase 1 boundary planning verified; actual media/PCM identity/materialization/probing task 3.1, setup 6.2, real speech acceptance 5.3/6.1.
- ICL-2/PIL-40 In progress: mapped caption bytes and coordinated/recoverable activation 3.2–3.4/4.3/6.3.
- ICL-3/PIL-41 Open: normal startup/route/command/UI reachability/recovery 4.1–4.3, setup 6.2. Pause-only no-model proof belongs to 3.4/4.3.
- ICL-4/PIL-42 Open: frozen package placements and real render 5.1–5.3; disposable double-slit 0.9/1.0/1.2 listening/visual acceptance and documentation/final closure 6.1–6.3. Do not edit the original external project.
- Unrelated Deferred PIL-6/36/37 retain agent-handoff, video-intake and source screenshot-upload owners/triggers; pacing does not reopen them.

**Resume:** Clear context → `/opsx:apply add-natural-scene-pauses` (or `$openspec-apply-change add-natural-scene-pauses`). Cross-check this completed Phase 1 handoff; present Phase 2's interface checkpoint before implementation.
<!-- END-PHASE-HANDOFF:1 -->
