<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume Phase 2; this is not phase completion.

**Change/schema/branch:** `reconcile-anchored-caption-spans` / `spec-driven` / `reconcile-anchored-caption-spans`.
**Trigger:** Section 3 completed; recommended a fresh session because of substantial
loaded contract/runtime context and five remaining cross-module tasks. User chose
“create the handoffs”. [Assessment and choice](evidence/phase-2.md#handoff-publication).
**Progress:** **12/17** overall; Phase 1 **8/8**; Phase 2 **4/9**.
**Completed section:** 3 — Pacing, acoustic consumers and frozen output.
**Next section:** 4 — Operator workflow and end-to-end acceptance.
**Last completed task:** 3.4 — Current frozen inputs/render and approved-byte preservation.
**Next task:** **4.1** — Typed service/entrypoint/default startup/HTTP/client/stage
success and durable unresolved recovery. Section 4 has not been started.
**Test directory:** `tests/31_reconcile-anchored-caption-spans/`.
**Build check:** `npm run build`, carried from the
[Phase 1 approval](evidence/phase-1.md#approved-phase-and-interfaces) and
[Phase 2 approval](evidence/phase-2.md#approved-phase-and-interfaces).
**Worktree:** Phase 1 committed as `73a8bbb`. Phase 2 implementation/tests/evidence
are uncommitted, including untracked support modules, fixtures and render proof;
preserve all of them. No original user project/media was changed.

## Focused verification

- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/29_add-natural-scene-pauses/pacing-coverage.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=2`
  outside sandbox → **20 files / 238 tests passed**, one opt-in render skipped.
- `env VIDEO_CREATOR_CAPTION_RENDER_PROOF=1 ./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-package.test.ts tests/31_reconcile-anchored-caption-spans/span-render.test.ts --maxWorkers=1`
  outside sandbox → **two files / two tests passed**, including real production
  render and decoded caption pixels. Synthetic speech/PCM is not spoken-audio proof.
- `npm run build`, `openspec validate reconcile-anchored-caption-spans --strict`
  and `git diff --check` passed.

[Exact commands/results and section audit](evidence/phase-2.md#section-3-boundary).
These are focused section checks, not the full Phase 2/final gate. Existing
producer/media/worker subprocesses are sandbox-sensitive (empty stdout or timeout);
the exact affected selections passed outside sandbox. Resume checks must use the
verified execution context and current permission rules. Runtime roots are disposable.

## Changed public surfaces and carried decisions

- Raw timing stays schema 1; explicit refresh/generation produces reconciliation
  schema 2 / algorithm 3. Frozen v1/v2 reads never migrate or reinterpret history.
  Four-token/three-second bounds, original anchors and 2,000,000-cell work bound
  remain binding. No synthetic internal replacement-word timing/confidence/ID.
- Pure/envelope `effectiveSegments` is explicit units. Production service
  `effectiveCaptionSegments` is explicit units; its older `effectiveSegments`
  stays measured-word-compatible and cannot represent bundled replacement wording.
- `ProductionTimelineSpeechTimingInput.effectiveCaptionSegments` separately carries
  validated units from default source readiness. `effective-caption-support.ts`
  checks agreement with the source-reader proof. Semantic matching uses whole
  approved ranges and original support IDs; impossible internal cuts report scene/span.
- `createSpeechEdgeContexts` and `sceneSpeechEdgeReference` use whole approved
  reference groups tied to original IDs. Omitted words have no fabricated ID;
  removed recognition stays in acoustic context. Whole outer support is checked.
  Independent model/PCM evidence, guards, thresholds, native order and cache
  binding remain strict. Original IDs on a bundled reference do not confer
  independently measured internal word authority.
- `formatPacedCaptions` selects `paced-effective-captions.ts` for current v3.
  Whole units map through the canonical source ranges and shared formatter;
  no scene switch or inserted pause may cut a unit or be bridged by a cue.
- `PacingCaptionMapping` adds optional `unitIds`, `replacementSpanIds`,
  `unitTiming`; `PacedCaptionCue` also carries unit timing. Root-exported
  `PacingUnitTiming` includes kind measured-word/replacement-span, original
  source IDs, original/verified-derived outer support and production endpoints.
  `mapEffectiveUnitTiming` is shared by publication and read-time validation.
  `wordTiming` contains only real individually measured units, never span internals.
  Current v3 mapping validation requires full effective coverage/provenance;
  removals remain auditable proof while every original audio sample is preserved.
- Rich JSON/SRT/VTT share one cue stream; rich JSON retains reconciliation.
  Current package requests/frozen VTT/HTML consume paced successors. Old requests
  reject as stale; approved historical members remain byte-identical. Global
  packageReadiness describes the current package, independently of selected task.
- Source publication barriers, raw/failure/history files, binding rechecks and
  atomic `.partial` writes remain as in Phase 1. Never manually clear a barrier.
  No cached refresh invokes a model. Listening accuracy still needs explicit
  operator guidance and real-media/real-model acceptance in Section 4.
- No new application route, command, provider, model, environment setting or
  startup registration. `VIDEO_CREATOR_CAPTION_RENDER_PROOF=1` is a test-only
  expensive-render selector; existing FFmpeg/FFprobe/HyperFrames/browser setup applies.

## Required context

- [Tasks/phase plan](tasks.md), [proposal](proposal.md), [design](design.md).
- Complete specs: [narration](specs/narration-subtitle-pipeline/spec.md),
  [timeline](specs/production-timeline/spec.md), [shell](specs/local-frontend-backend-shell/spec.md).
- [Phase 2 approved interfaces](evidence/phase-2.md#approved-phase-and-interfaces)
  and [Section 3 audit](evidence/phase-2.md#section-3-boundary). Reuse this approval
  on verified incomplete-phase resume; recheck any materially changed/uncovered seam.
- Complete [v3 wire contract](evidence/v3-contract.md) and
  [Phase 1 public sweep](evidence/phase-1-public-surfaces.md), including exact source
  storage/registration paths, discriminants, nonlexical support and recovery additions.
- [Change ledger](integration-ledger.md), [planning audit](planning-audit.md),
  project [index](../../../planning/integration-ledger.md) and
  [source PIL-50 archive](../../../planning/integration-ledger-closed.md#pil-50).
- Current source/consumer surfaces listed above and in the Phase 1 sweep:
  `src/narration/index.ts`, timing service/reader, reconciliation resolver,
  narration subtitle service/state, default backend storage; timeline input/runtime,
  effective support, semantic/acoustic contexts/reference, paced formatter/unit mapping,
  pacing validation and `scene-pacing-plan.ts`. Inspect existing typed stage/route/
  command/client and both Narration rendering paths for task 4.1/4.2.

## Supporting evidence

- [Phase 1 gate/source closure](evidence/phase-1.md#phase-gate) and its linked
  task proof: legacy/hash/source/cache/binding/publication/restart invariants.
- [Task 3.1](evidence/phase-2.md#task-31): semantic/public input RED–GREEN and coverage.
- [Task 3.2](evidence/phase-2.md#task-32): original support references, strict evidence,
  internal cut rejection and scene/span recovery.
- [Task 3.3](evidence/phase-2.md#task-33): whole-unit pacing/export/read/restart,
  source bytes, omission/removal and subprocess limitations.
- [Task 3.4](evidence/phase-2.md#task-34): current request/package/approval/restart/
  immutable history and actual rendered caption acceptance.
- Durable [render summary](evidence/phase-2-render-proof.json) and
  [decoded frame](evidence/phase-2-corrected-caption.png). MP4 and supplementary
  browser/log artifacts intentionally remain under `/tmp/anchored-caption-render-lUAbU6`;
  tests and durable summary/frame make the proof recoverable without that directory.

## Integration ledger state and unfinished owners

Project: **42 Closed / 3 Deferred / 6 Open / 2 In progress**.
Local: **1 Closed / 1 Open / 2 In progress**. Reciprocal PIL-50–53 links agree.

- ICL-1/PIL-50 Closed: verified source publication under Phase 1.
- ICL-2/PIL-51 In progress: semantic/acoustic/paced/frozen render checks passed;
  tasks **4.3–4.4** own remaining real-project/full workflow acceptance.
- ICL-3/PIL-52 Open: tasks **4.1–4.2/4.5** own typed automatic success, inspectable
  details/listening guidance and durable precise recovery in both Narration views.
- ICL-4/PIL-53 In progress: source and frozen history/byte/staleness/restart safety
  verified; **4.3–4.5** own remaining real-project/full acceptance and final audit.
- Sibling PIL-45–49 remain Open under `improve-acoustic-boundary-recovery`;
  PIL-49 explicitly owns its future review/package v3 compatibility.
- Unrelated Deferred PIL-6/36/37 retain their existing manual handoff,
  image-only/video-rejection and source metadata-only behavior and named triggers.
  No new closure or deferral was claimed at this section boundary.

**Unresolved:** all five Section 4 tasks; six-WAV spoken synchronization and
unrelated acoustic/runtime blockers have not been evaluated in this session.
Whole-change test/build/public/config/dependency/ledger gates remain required.

**Resume:** Clear context, then run
`$openspec-apply-change reconcile-anchored-caption-spans`.
<!-- END-MID-PHASE-HANDOFF:2 -->
