<!-- PHASE-PLAN sections=6 tasks=23 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Safe pacing plan and clock (Sections 1–2 · heavy · 6 tasks)
  · Section 1: Pacing policy and production clock contract (3 tasks, medium)
  · Section 2: Safe boundary selection and silence planning (3 tasks, heavy)

Phase 2 — Paced successors and reachable generation (Sections 3–4 · heavy · 7 tasks)
  · Section 3: Derived media and production caption successors (4 tasks, heavy)
  · Section 4: Default startup, commands and operator recovery (3 tasks, medium)

Phase 3 — Package execution and practical acceptance (Sections 5–6 · heavy · 10 tasks)
  · Section 5: Frozen package authoring and execution (3 tasks, heavy)
  · Section 6: Verified acoustic boundaries, practical acceptance, documentation and closure (7 tasks, heavy)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion; the stable sample/time-map and visibility contract is a concrete handoff before stateful media/caption publication and runtime wiring.
- Phase 2 → Phase 3: Weak cohesion; a reachable coordinated successor is the input to separately testable package authoring, immutable execution and listening acceptance.

Why not an even split:
- Keep boundary selection with coverage invariants and coordinated publication with its actual runtime callers; splitting those contracts would obscure failures even with similar task counts.
<!-- END-PHASE-PLAN -->

Integration obligations: [change-local ledger](integration-ledger.md). Planning audits: [dependency and configuration audit](planning-audit.md).

## 1. Pacing policy and production clock contract

- [x] 1.1 Establish shared source/alignment/PCM fixtures and regression acceptance cases, verified by fixture consistency checks. Own public RED–GREEN regressions with their implementation tasks: 2.1 mid-sentence scene 3 → 4, 2.2 0.62 → 1.0 second silence top-up and longer existing silence, 2.3 default visual switch, and 3.4/4.3 pause-only retuning without TTS/alignment calls.
- [x] 1.2 Define the shared typed default policy, effective-policy validation/hash, versioned pacing/source-range/scene-visibility metadata and legacy read compatibility; extend timing/editorial input adapters with full alignment and scene narration.
- [x] 1.3 Update canonical coverage/freshness contracts for source sample coverage, separately inserted silence, mapped caption identities, explicit visual intervals and policy changes, including legacy explicit regeneration and section-join compatibility.

## 2. Safe boundary selection and silence planning

- [x] 2.1 Implement monotonic approved-scene narration matching to aligned complete thoughts; use duration weights as secondary targets and test repeated text, multiple scenes in one WAV, multi-section scenes, phrase-only alignment, insufficient boundaries and ambiguous/missing timing.
- [x] 2.2 Implement bounded PCM quiet verification and sample-index insertion planning with documented thresholds, word guards, existing silence accounting and no leading/trailing pause; test quiet phonemes, conflicting evidence, stereo/sample rates and cross-file boundary silence.
- [x] 2.3 Produce deterministic source-to-production maps and independent scene visibility intervals; test default 0.6/0.4 visual ownership, shorter-pause lead-in cap, exact once sample coverage, no intra-scene changes and no double-counted natural silence.

## 3. Derived media and production caption successors

- [x] 3.1 Materialize/probe immutable source-range PCM chunks through a production adapter, preserve original WAV hashes, and return typed missing-tool/media/storage failures; verify source samples and actual inserted silence independently of plan metadata.
- [x] 3.2 Reformat/map captions from source alignment with boundary-constrained groups and per-word provenance; verify rich JSON/SRT/VTT global interval equality, caption clearing at visual switches, 20 cps/readability/synchronization and impossible-allocation recovery.
- [x] 3.3 Add staged coordinated successor publication with upstream rechecks, idempotency, registration failure handling, concurrent request protection and restart recovery; verify no mixed ready timeline/media/caption set and no accumulated silence on regeneration.
- [x] 3.4 Integrate source-versus-production export readiness and the existing timeline service/runtime entrypoint; ensure pause-only generation reuses current alignment without a model invocation and later source regeneration stales paced outputs correctly.

## 4. Default startup, commands and operator recovery

- [x] 4.1 Wire the shared policy and paced generation into default backend startup, existing generate-timeline route and typed timeline command/override, retaining existing read/validate/readiness and explicit non-speech contracts.
- [x] 4.2 Extend narration stage and workflow projection with effective policy, durable scene-specific pacing blockers and correct package-preparation next action; verify typed client and mounted UI success/failure/reload/retry without a new settings screen.
- [x] 4.3 Run production-service route/command integration for restart after a policy edit, source audio regeneration, source export changes and rollback/failure; verify original narration/approval history and already approved package bytes remain intact.

## 5. Frozen package authoring and execution

- [x] 5.1 Extend prepared authoring inputs and producer inspect/finalize guidance/helpers to consume paced chunks, mapped captions and canonical visibility intervals; audit every raw cumulative-offset and one-file-per-segment consumer, including quality and scene-image timing.
- [x] 5.2 Validate actual composition audio/scene/caption placements against the pacing plan on import, rejecting continuous raw-section substitution and incorrect visibility even when duration matches; preserve existing member identities, successor approval and read-only retry contracts.
- [x] 5.3 Verify a short real rendered fixture with a same-WAV scene boundary and a cross-section boundary: measured silence, before/during/after visual frames, audible intact words, caption intervals, duration and source sample preservation agree with the canonical plan.

## 6. Practical acceptance, documentation and closure

- [x] 6.0a Evaluate independent speech-edge verification on all 14 reported boundaries, including touching ranges, quiet-phoneme/multiple-candidate controls and crop stability; record provider/dependency/configuration audit, limits, failure cases and a concrete acoustic/caption/provenance interface checkpoint before behavior edits.
- [x] 6.0b Implement corroborated native acoustic boundary selection and source/script-bound derived endpoint evidence with versioned freshness; public RED must cover partial aligned gaps, touching ranges, quiet phonemes, ambiguity, stale/uncertain evidence and unsafe displacement. Boundary implementation; runtime owner 6.0d.
- [x] 6.0c Use separately derived endpoint provenance for production caption allocation; public RED must prove exact word order/IDs, separate raw displacement and production synchronization validation, unchanged publication limits, JSON/SRT/VTT equality, no cue across inserted silence and impossible-allocation recovery. Boundary implementation; runtime owner 6.0d.
- [x] 6.0d Wire the selected verified speech-edge provider and evidence persistence through normal startup/route/command and coordinated successor publication; prove freshness/restart/failure recovery, frozen package consumption, unchanged source/history/sample coverage and cached pause-only retuning without TTS/alignment calls. Runtime capability.
- [x] 6.1 On a disposable copy of the reported double-slit inputs, regenerate through normal production operations and create short listening/visual previews for 0.9, 1.0 and 1.2 seconds over several transitions including scene 3 → 4. Retain a before/after boundary table and source-hash proof; keep 1.0 as default absent user-directed tuning. Do not edit the original external project.
- [x] 6.2 Document the single configuration value, backend restart, source prerequisites, actionable FFprobe/FFmpeg/storage failures, source-versus-production clocks and timeline → successor package → approval → render sequence; explain no TTS/alignment rerun for pause-only changes and legacy regeneration/rollback.
- [x] 6.3 Run focused and full project verification, build, strict OpenSpec validation and public-surface/dependency/configuration audits; record concrete evidence and close each local/project obligation only after its actual runtime and media checks pass.
