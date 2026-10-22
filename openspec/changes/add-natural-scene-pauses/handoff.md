<!-- MID-PHASE-HANDOFF:1 -->
# ↳ Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Change/schema/branch:** `add-natural-scene-pauses` / `spec-driven` / `add-natural-scene-pauses`
**Trigger:** Section 1 completed · recommendation: continue while timing contracts were fresh · user chose: handoff (“write the handoff”).
**Boundary assessment:** Complete artifacts, contracts, ledger state and resolved sandbox investigation were loaded; no context percentage was inferred. Section 2 has three substantial behavior tasks for matching, PCM verification and mapping. Decisions and exact evidence are durable; no tacit runtime setup must be recovered. See [assessment](evidence/phase-1.md#section-1-verification-and-continuation-checkpoint).
**Progress:** 3/19 overall · Phase 1: 3/6 · phases 2–3 not started.
**Completed section:** 1. Pacing policy and production clock contract.
**Next section:** 2. Safe boundary selection and silence planning.
**Last completed task:** 1.3 Canonical coverage/freshness contracts.
**Next task:** 2.1 Monotonic approved-scene narration matching to aligned complete thoughts; weights are secondary targets. Cover repeated text, same-WAV scenes, multi-section scenes, phrase-only alignment, insufficient boundaries and ambiguous/missing timing.
**Test directory:** `tests/29_add-natural-scene-pauses/`
**Build check:** `npm run build` · [approved checkpoint](evidence/phase-1.md#approved-scope-and-interfaces). Reuse at the phase/final gate.

**Focused verification:**
- `npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline/timeline-coverage-validation.test.ts tests/13_production-narration-timeline/timeline-command-integration.test.ts tests/13_production-narration-timeline/timeline-allocation.test.ts tests/13_production-narration-timeline/timeline-contract.test.ts tests/13_production-narration-timeline/timeline-serialization.test.ts tests/13_production-narration-timeline/timeline-persistence.test.ts tests/13_production-narration-timeline/timeline-input-reader.test.ts` → 11 files / 51 tests passed. Rerun before editing on resume.
- `git diff --check` → passed. Document/link/progress checks → passed; [handoff proof](evidence/phase-1.md#mid-phase-handoff-verification).
- Earlier shared-surface verification: full suite 1,565 passed / 6 skipped, build and strict OpenSpec validation passed. [Exact commands, sandbox correction and scope](evidence/phase-1.md#section-1-verification-and-continuation-checkpoint). This does not replace Phase 1's later gate.

**RED/GREEN evidence since previous handoff:**
- 1.1: mechanical fixtures; 4 checks passed. User-approved task correction preserves acceptance requirements and puts each RED–GREEN cycle with its implementation owner. [Proof](evidence/phase-1.md#task-1-1).
- 1.2: public policy and adapter RED → GREEN; legacy serialization/persistence compatible. [Proof](evidence/phase-1.md#task-1-2).
- 1.3: coverage, freshness, provenance and readiness RED → GREEN; final 21-case coverage matrix passed. [Scenario map](evidence/phase-1.md#task-1-3).

**Changed public surfaces and carried decisions:**
- [Policy](../../../src/timeline/scene-pacing-policy.ts): `resolveScenePacingPolicy(override?)` returns `resolved` with policy/hash or `blocked` with typed issues. One frozen default: 1.0-second total silence, 0.4-second incoming visual lead-in, algorithm version 1. Override changes must not mutate defaults.
- [Plan contract](../../../src/timeline/scene-pacing-plan.ts): `ScenePacingPlan` schema version 1; source identities, half-open integer sample-frame ranges, inserted-silence frames, boundary provenance, separate visibility intervals, mapped captions and optional derived media/output identities. Source range production offsets form the time map. Natural silence stays inside source ranges; only new frames add duration.
- [Timeline contract](../../../src/timeline/index.ts): timeline schema remains 1 with optional separately versioned `pacing`. Legacy remains readable; selecting a pacing policy requires explicit legacy regeneration. New typed issues cover invalid/stale policy, missing regeneration, invalid plans and unsafe boundaries.
- [Input reader](../../../src/timeline/timeline-input-reader.ts) and [runtime adapter](../../../src/timeline/production-timeline-runtime.ts): source phrase/word alignment and verified sample rate/channels are preserved; approved scene narration already comes from structured scenes. `createProductionTimelineRuntimeInputReader` is exported. Optional slots support legacy consumers; pacing must reject missing evidence rather than infer safe speech.
- [Coverage](../../../src/timeline/timeline-coverage.ts) / [pacing validation](../../../src/timeline/pacing-validation.ts): optional `{ pacingPolicy }`, exact source/frame and production-clock accounting, mapped cue/word/phrase identities, ordered visibility and policy/source freshness. Source identities are in `pacing.sourceInputs`; timeline `inputs.captions` binds production outputs, not raw source captions. Numerical comparisons allow 1e-7 seconds; inserted sample rounding allows 1e-7 frame roundoff. Caption scene-edge checks retain canonical millisecond tolerance.
- [Service](../../../src/timeline/production-timeline-service.ts): injected optional `pacingPolicy` affects validation/readiness. Missing materialized media/production-caption metadata blocks ready status. Default runtime has NOT selected the policy, and generation still uses the old allocator. Phase 1 completion is boundary implementation only.
- Public exports are in [src/index.ts](../../../src/index.ts). Do not reconstruct source offsets from raw cumulative durations in future consumers.
- Reuse the approved Phase 1 interface approach after code/evidence cross-check; no new phase/interface approval is needed if unchanged. Keep tasks sequential and obey section/phase gates. No bounded batch was approved.

**Required context:**
- [Tasks and phase plan](tasks.md): exact remaining scope. Phase 1 ends after 2.3; stop at its verified phase boundary before Phase 2.
- [Proposal](proposal.md) and [design](design.md): complete-thought matching, conservative normalization, measured usable silence, total-silence semantics, common clock and immutable history.
- Complete [production timeline delta](specs/production-timeline/spec.md), [narration delta](specs/narration-subtitle-pipeline/spec.md), [shell delta](specs/local-frontend-backend-shell/spec.md), and [package delta](specs/render-package-lifecycle/spec.md): cross-capability invariants and later owners.
- [Approved interfaces](evidence/phase-1.md#approved-scope-and-interfaces), public source files above, and [test fixtures](../../../tests/29_add-natural-scene-pauses/fixtures/pacing-fixtures.ts): cross-check contracts and expected sample/provenance semantics before task 2.1. Synthetic PCM markers are not real-speech acoustic evidence.
- [Local ledger](integration-ledger.md) and [planning audit](planning-audit.md): exact ownership, dependency/setup requirements. No formal blocked-by change exists.

**Supporting evidence:**
- [Tasks 1.1](evidence/phase-1.md#task-1-1), [1.2](evidence/phase-1.md#task-1-2), [1.3](evidence/phase-1.md#task-1-3): classification, public RED, passing scenario map and proof limitations.
- [Section checks](evidence/phase-1.md#section-1-verification-and-continuation-checkpoint) and [handoff checks](evidence/phase-1.md#mid-phase-handoff-verification): current verification, build provenance, counts and cleanup. Existing localhost/subprocess tests need execution outside the restricted sandbox for full-suite verification; the corrected run passed.

**Integration ledger state:** [Project index](../../../planning/integration-ledger.md): 35 Closed, 3 Deferred, 2 In progress, 2 Open; [project archive](../../../planning/integration-ledger-closed.md) contains closed records (do not bulk-load). [Local ledger](integration-ledger.md): 2 In progress, 2 Open. All reciprocal links/statuses agree; nothing was Closed/Deferred in this phase. Existing Deferred PIL-6/36/37 (agent handoffs, video intake, real source screenshot upload) remain outside this change and do not block these tasks.
**Unresolved obligations:**
- ICL-1/PIL-39 In progress: tasks 2.1–2.3 own matching, PCM quiet verification, deterministic source and visibility planning. Task 3.1 owns immutable chunk materialization/probing; 6.2 owns actionable tool/setup docs. Detector thresholds and conservative matching need evidence; never weaken safety to fit a weighted target.
- ICL-2/PIL-40 In progress: tasks 3.2–3.4/4.3/6.3 own actual mapped exports, coordinated activation, concurrency/restart recovery and runtime freshness. Metadata validation does not establish real bytes or atomic publication.
- ICL-3/PIL-41 Open: tasks 4.1–4.3/6.2 own normal-startup policy injection, route/command/UI reachability, durable recovery and setup. Model-free retuning proof belongs to 3.4/4.3, not fixture assertions.
- ICL-4/PIL-42 Open: tasks 5.1–5.3/6.1–6.3 own frozen package placement validation, real renders and disposable double-slit listening/visual acceptance. Do not edit the original external project.
- Existing `.dev-server/backend.log` was modified before this work; leave the user's running server/log state alone. All implementation remains uncommitted in this shared working tree.

**Resume:** Clear context → `/opsx:apply add-natural-scene-pauses` (or `$openspec-apply-change add-natural-scene-pauses`). Cross-check this incomplete-phase handoff and rerun focused checks, then resume task 2.1 within the already approved Phase 1.
<!-- END-MID-PHASE-HANDOFF:1 -->
