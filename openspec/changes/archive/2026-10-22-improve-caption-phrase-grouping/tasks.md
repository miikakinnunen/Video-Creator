<!-- PHASE-PLAN sections=3 tasks=12 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Quality-aware constructive allocation (Section 1 · heavy · 4 tasks)
  · Section 1: Grouping policy and allocator (4 tasks, heavy)

Phase 2 — Production integration and acceptance (Sections 2–3 · medium · 8 tasks)
  · Section 2: Production exports and lifecycle (4 tasks, medium)
  · Section 3: Media acceptance, documentation and closure (4 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion: normal service/export consumers need the settled grouping score, timing-state invariant and phrase provenance contract. Record those decisions after the algorithm/oracle gate before auditing persistence and runtime integration.

Why not an even split:
- Keep the algorithm, independent oracle and feasibility/performance proof together; downstream integration and acceptance exercise that contract without splitting its core invariants across phases.
<!-- END-PHASE-PLAN -->

## 1. Grouping policy and allocator

- [x] 1.1 Add failing public formatter regressions using synthetic word timings derived from the reported 19–26 second passage: the eight-word apparatus phrase as one feasible cue, avoidable two-word bursts, comfortable dwell, continuous artificial phrase boundaries, genuine short sentences/pauses, forced-short segment tails and preservation of a suffix that defeats greedy grouping. Assert observable grouping, text order and timing rather than only cue counts.
- [x] 1.2 Add validated optional soft word/dwell preferences with production-compatible defaults and implement documented deterministic natural-boundary/short-group/dwell/cue-count ranking over complete constructive schedules. Preserve current hard limits, millisecond clocks, synchronization windows, segment joins and missing/impossible-input diagnostics; record all contributing phrase IDs. Do not use a fixed beam, arbitrary group cap or a quality-skipping fallback.
- [x] 1.3 Extend independent tiny-input exhaustive coverage to verify both feasibility and preferred choices, including timing trade-offs and optional custom tiny-clock preferences. Retain all earlier allocation/oracle regressions; document the lossless dominance/interval argument and exercise a dense long-input performance bound with production layout limits.
- [x] 1.4 Run focused formatter/oracle tests and TypeScript checks, then audit the phase contract: actual score order, preferences, phrase provenance, final emitted-interval scoring, complexity and feasible-continuation preservation. Record the phase evidence and handoff before downstream integration.

## 2. Production exports and lifecycle

- [x] 2.1 Wire the soft defaults through normal production timing generation and audit every `phraseIds` producer/consumer. Add service-level assertions that cross-phrase groups retain correct ordered IDs, current alignment bindings, unchanged source text/word timing and byte-identical narration audio; optional callers remain compatible.
- [x] 2.2 Exercise timing → rich/SRT/VTT export → canonical timeline → structured caption analyzer through real services and a registered narration route/client path. Assert identical final global timestamps, 20 cps compliance, line/duration/gap constraints, scene/cue linkage, and readable ready results for improved grouping.
- [x] 2.3 Verify explicit regeneration creates current successor exports/timeline bindings, stales old package readiness without rewriting its approved history, preserves prior output/WAV evidence, and reloads coherently. Truly impossible timing must still persist actionable blockers and recover normally; soft preference deficits alone must not block readiness.
- [x] 2.4 Run focused narration/export/timeline/quality/lifecycle suites and build. Audit default startup and operator reachability using existing Generate subtitle timing, Export subtitles and Generate production timeline controls; introduce no new UI setting, route, quality threshold or automatic read-time rewrite.

## 3. Media acceptance, documentation and closure

- [x] 3.1 Extend or reuse the existing opt-in disposable double-slit acceptance harness with an explicit source-directory argument, existing offline runtime preflight and actionable unavailable/skip reporting. Capture baseline versus improved cue text/times/word counts/dwell around 19–26 seconds and totals across all segments; test original document/audio hashes before and after and do not edit the live project.
- [x] 3.2 Run the disposable-copy acceptance through normal operations when media/runtime are available. Demonstrate coherent apparatus grouping, removal of the avoidable 0.4-second sequence, fewer avoidable short cues, valid natural/forced-short exceptions, unchanged audio/timing evidence where reused, and export/analyzer/timeline compatibility. Report any normal re-alignment separately from formatter-only comparison; missing media/runtime leaves real-media acceptance unexecuted and its ledger obligation open.
- [x] 3.3 Document soft preferences, legitimate short-cue exceptions and the explicit existing-project timing → export → timeline → successor-package → render/reassess sequence in `docs/narration-runtime.md`. Explain that grouping changes do not alter speech speed or automatically update existing videos, and name existing local runtime/model setup for the opt-in harness.
- [x] 3.4 Run current full tests, build, strict OpenSpec validation and diff checks; complete dependency/public-surface/configuration and project/local-ledger audits. Preserve the earlier completed allocation change and unrelated duration-fix work. Close obligations only with exact current proof; record real-media verification separately from deterministic tests and make no rendered-video claim.

Integration obligations: [integration-ledger.md](integration-ledger.md).
