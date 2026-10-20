<!-- PHASE-HANDOFF:1 -->
# Phase 1 Handoff — Sections 1–2 complete

**Change/schema/branch:** `fix-caption-display-allocation` / `spec-driven` / `fix-caption-display-allocation`
**Progress:** 7/13 overall · Phase 1: 7/7.
**Gate:** 324 passing files / 1,488 passed / six opt-in skipped; post-suite build, strict OpenSpec validation and diff clean. [Exact current gate](evidence/phase-1.md#phase-gate).
**Build check:** `npm run build`.
**Test directory:** `tests/26_align-caption-quality-contracts/` (retain existing approved directory).
**User workflow requirement:** Ask whether to continue after every completed task, then wait. The user manages a five-hour quota whose balance is not exposed. No unattended Phase 2 implementation is authorized by this handoff.

**Decisions carried forward:**
- `formatCaptionCues(segments, options)` still returns segment-relative cues or
  structured issues. `synchronizationToleranceSeconds?: number` defaults to 0.3,
  is finite/nonnegative, and adds no machine/UI setting.
- Bounded synchronization borrows actual adjacent silence, positively intersects
  own speech and stays inside the cue's measured segment and phrase. Text, word
  evidence and WAVs remain unchanged. Limits stay 42 characters × two lines,
  20 cps, 0.4–7 s and 40 ms gaps.
- One global integer-ms predecessor DP retains a complete feasible continuation;
  display preference reserves the next witness. Fractional cumulative offsets
  can produce fractional-ms *relative* values: do not round them before adding
  the original offset exactly once. Service globalization translates/serializes;
  it no longer repairs joins using a separate timing policy.
- Failure identifies a named constrained candidate, not the whole remaining
  suffix or a supposedly unique impossible grouping. Optional seconds represent
  a proven candidate-window upper bound or an actual serialized speed failure.
  Synchronization/layout/missing word timing/audio-bound issues can omit them.
  Recovery says unchanged retries may fail again and does not promise re-alignment.
- Existing persisted schema, routes, registry keys and issue discriminants remain.
  The service maps formatter/export failures to `caption-timing-unsatisfied` and
  persists optional `captionFormattingIssues`. Current captions/exports withdraw
  on failure; history/WAVs survive; only a successful successor clears failure.

**Patterns established:**
- Treat current readiness separately from prior successful operations/history.
- Render diagnostics safely without optional numeric fields. Preserve the named
  candidate/upper-bound meaning when displaying measurements.
- Rich/SRT/VTT and the quality reader share final global timestamps. Scene linkage
  is canonical midpoint linkage; no containing-scene offset is added.

**Approved contract sketches used by later phases:**
- [Initial Phase 1 scope/interfaces](evidence/phase-1.md#approved-scope-and-interfaces).
- [Complete current contracts, discriminants, literals and integration sweep](evidence/phase-1-public-surface-audit.md).
  Existing recommended actions still are `generate-audio`, `generate-timing`,
  `export-subtitles`, `generate-timeline`, `ready-for-render`. Phase 2 owns the
  approved distinct failure-review addition and must get its normal new-phase
  interface approval before editing. No new action has been implemented here.

**Design divergence:** None for Phase 1 decisions 1–4; see the audit for exact
candidate-bound wording and fractional-offset implementation details.

**Next phase covers:** Phase 2, Sections 3–4, six tasks — operator failure/recovery
presentation and disposable media verification/completion. Next task is **3.1**:
extend typed narration action with distinct caption-failure review, backend and
guided action mappings, labels/button gates, retaining secondary timing retry.
Do not begin it in the Phase 1 context.

**Focused checks for next phase:**
- `npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline/narration-stage-contract.test.ts tests/13_production-narration-timeline/narration-operator-workflow.test.tsx` — current caption/service and stage/mounted baseline.
- `node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts` — disposable normal startup/typed-route timing/export/analyzer/timeline and blocked/restart/history/recovery proof; synthetic PCM/alignment and package/output context, no real model/render run. Uses the existing test guard and no network listener; cleans its workspace.

**Required context:**
- Complete [tasks/phase plan](tasks.md), [proposal](proposal.md), [design](design.md),
  [narration delta](specs/narration-subtitle-pipeline/spec.md) and
  [shell delta](specs/local-frontend-backend-shell/spec.md).
- [Public-surface audit](evidence/phase-1-public-surface-audit.md): full relevant
  enum/status sets, optional-field semantics, exact files/registration literals,
  startup/dependency/configuration findings and completion levels.
- [Approved interfaces](evidence/phase-1.md#approved-scope-and-interfaces),
  [global allocation invariant/complexity](evidence/phase-1.md#task-1-3),
  [join/offset contract](evidence/phase-1.md#task-2-1),
  [diagnostic contract](evidence/phase-1.md#task-2-3).
- [Local ledger](integration-ledger.md) and
  [PIL-31](../../../planning/integration-ledger.md#pil-31-production-captions-must-share-publication-readability-and-one-global-quality-clock).
- [Formatter](../../../src/narration/caption-formatter.ts),
  [narration service](../../../src/narration/narration-subtitle-service.ts),
  [shared contracts](../../../src/shared/shell-contracts.ts) and
  [narration stage](../../../src/narration/narration-stage.ts): exact consumer
  contracts. Stage still recommends generic timing for a formatting blocker;
  changing that presentation is the next phase's task.
- [Diagnostic regressions](../../../tests/26_align-caption-quality-contracts/caption-failure-diagnostics.test.ts),
  [join regressions](../../../tests/26_align-caption-quality-contracts/caption-segment-joins.test.ts),
  [service smoke](../../../tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts).

**Supporting evidence:**
- [Task 2.1](evidence/phase-1.md#task-2-1): public join/synchronization RED, complete
  suffix/shared-slack/global rounding/source-bound proof.
- [Task 2.2](evidence/phase-1.md#task-2-2): normal runtime construction, exact exports,
  actual caption reader/analyzer/timeline, current registrations, durable failure,
  unchanged history/WAV hashes and recovery; synthetic limitations explicit.
- [Task 2.3](evidence/phase-1.md#task-2-3): six diagnostic regressions and current
  typed-route missing-timing versus allocation evidence.
- [Phase gate](evidence/phase-1.md#phase-gate): final-code suite/build/audit and
  ICL-1 closure checklist. Earlier task checkpoints are historical only.

**Integration closure status:** Project active/index
`planning/integration-ledger.md`: **33 Closed / 3 Deferred / 1 In progress**;
archive `planning/integration-ledger-closed.md` unchanged. Local:
**ICL-1 Closed / ICL-2 Open / ICL-3 Open**. All link to active PIL-31; reciprocal
link targets ICL-1. PIL-31 stays In progress and its current Needed by owner is
`fix-caption-display-allocation`; earlier introduction and unique proof remain.
- ICL-2: tasks 3.1–3.3 own distinct typed failure review, UI IDs/meaningful numbers/
  remediation, explicit retry/reload and earlier named audio success versus current
  subtitle failure. Current optional-field absence is deliberate.
- ICL-3: tasks 4.1–4.3 own documented existing-runtime/source preflight, opt-in
  double-slit disposable-copy acceptance and whole-change audit. Missing media or
  runtime is unexecuted evidence and stays Open. No implicit model download,
  forced approval/current state or original-project mutation is authorized.
- Six existing opt-in tests were skipped, not passed. Saved-media/model/render
  acceptance is not claimed by Phase 1. Unrelated Deferred PIL-6/36/37 retain
  their existing named owners/triggers. No unowned runtime path or new dependency.

**Workspace:** Current work is uncommitted; no original project/media was edited.
Disposable smoke workspaces were removed. No owned listener or new repository
PID/log artifact remains. Preserve all existing changes.

**Resume:** Clear context, then run `$openspec-apply-change fix-caption-display-allocation`
(or `/opsx:apply fix-caption-display-allocation`). Cross-check this completed-phase
handoff, retain exact build/test decisions, and obtain the Phase 2 interface
checkpoint approval before starting task 3.1.
<!-- END-PHASE-HANDOFF:1 -->
