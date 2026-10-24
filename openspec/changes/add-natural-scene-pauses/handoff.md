<!-- MID-PHASE-HANDOFF:3 -->
# Phase 3 handoff — wording mismatch COMPLETE; acoustic acceptance INCOMPLETE

**Change/schema/branch:** `add-natural-scene-pauses` / `spec-driven` /
`add-natural-scene-pauses-2` (explicitly chosen by the user).
**Progress:** 16/19 overall; Phase 3 3/6. Section 5 is complete. Section 6 is
incomplete; tasks 6.1–6.3 remain pending. This is an issue pause within 6.1,
not phase completion or a new section-continuation decision.
**User request:** update the handoff so a fresh session treats the previous
what/with mismatch issues as done and starts from the separate acoustic blocker.
**Next task:** read the completed-issue checklist below, then develop/review the
acoustic-refinement amendment to this existing change's design/specs/tasks before
implementation. [Detailed next-session approach](acoustic-boundary-refinement-proposal.md#fresh-session-work-plan).
After that correction, finish 6.1's actual 0.9/1.0/1.2 preview acceptance. Do not
reimplement the completed wording fix or repeat identical TTS/alignment retries.
**Build check:** `npm run build` — unchanged approved command; passed after the serial regression. Strict OpenSpec validation and diff check also passed.
**Test directory:** `tests/29_add-natural-scene-pauses/`.
**Scope/approval:** Phase 3 Sections 5–6 and prior interfaces remain approved.
User approved [script-word reconciliation](script-word-reconciliation-proposal.md)
with “it does” on 2026-10-24. That contract is now implemented. Acoustic boundary
refinement is a new, unapproved material timing/phoneme/caption decision. No batch.

## Completed issues — DONE, do not reopen without new evidence

These are completed corrective issues within task 6.1. The overall task remains
unchecked because its real-project pacing/previews are still blocked separately.

- [x] **Approved “what” versus recognized “with”: FIXED AND VERIFIED.** The
  bounded general reconciliation uses intended caption “what” at the original
  47.30–47.60s measurement for `word-script-competing-interpretations-19-4`.
  Raw recognition remains “with”; correction provenance and the listening-review
  warning explain the distinction. No word-specific exception or audio rewrite.
- [x] **Source captions and pacing agree: COMPLETE.** Both consume the same
  validated effective words; source and mapped rich JSON preserve provenance.
  Actual disposable double-slit source-caption refresh and export succeeded;
  all 14 semantic scene boundaries then matched. The pipeline passed the former
  lexical blocker and now stops later at acoustic verification.
- [x] **Cached refresh without TTS/alignment: COMPLETE.** Explicit
  `alignmentMode: "reuse-current"` works through the production service/typed
  command; tests and the real-project recipe prohibit model invocation.
- [x] **Raw recognition/audio preservation and regression safety: VERIFIED.**
  Six complete raw timing segments remain identical, original WAV hashes match,
  reload warnings and unsafe/ambiguous rejection cases pass. All 663 original
  external project files remain unchanged. [Preservation proof](evidence/double-slit/reconciled-sample-clock/raw-preservation-proof.json).
- [x] **Other prior handoff compatibility issues: RESOLVED.** Bounded numeric/
  reviewed compound equivalence, word-versus-phrase container handling, six-
  decimal FFprobe duration versus exact native frames, emoji-only timed units,
  existing caption-failure recovery and missing-source stage recovery are
  implemented and covered by the passing regression suite.

[Implementation/scenario evidence](evidence/phase-3.md#task-6-1-script-word-reconciliation-implementation).
[Full regression and build proof](evidence/phase-3.md#current-reconciliation-regression-verification).
[Actual double-slit operation report](evidence/double-slit/reconciled-sample-clock/acceptance-report.json).
These completed findings resolve the prior handoff's proposed reconciliation
work. They do not establish that spoken audio says “what”, or that acoustic
pause placement and the requested previews have passed.

## Fresh-session starting point

The remaining problem is actual runtime behavior, not evidence-generation
parameters: normal Generate timeline still returns `unsafe-scene-boundary`
for the reported inputs. Quiet stretches exist, but approximate transcription
ranges do not reliably delimit complete quiet gaps. Preserve that distinction.

Recommended direction discussed with the user: **independent acoustic boundary
refinement**, keeping raw alignment/audio immutable while deriving separately
recorded speech edges, insertion frames and compatible production caption timing.
This is a focused but substantial extension of the pacing/caption algorithm;
existing chunk materialization, source sample maps, coordinated publication,
routes, UI and frozen package execution should largely remain reusable.

Start with [the acoustic proposal's work plan](acoustic-boundary-refinement-proposal.md#fresh-session-work-plan):
review native excerpts and all 14 boundaries; settle phoneme protection and the
three touching-timestamp cases; specify derived timing/caption/provenance and
algorithm-version contracts; amend the existing design/specs/tasks with explicit
implementation/verification steps; obtain the material interface checkpoint;
then implement with public RED–GREEN and complete real-project acceptance.

Keep the work in `add-natural-scene-pauses`; a separate propose/apply chain is
not the recommended organization because this change's acceptance depends on
it. The existing plan has not yet been amended with new acoustic tasks, and the
full acoustic contract has not been approved. The user authorized this handoff
update; it is not approval to move timestamps or relax phoneme guards. A fresh
session should reuse existing Phase 3/default/reconciliation approvals, and
checkpoint only the new material acoustic seam.

## Implemented corrective behavior

- Narration-owned pure `reconcileScriptSpeechTiming` / `resolveReconciledSpeechTiming`
  use one shared bounded number/compound matcher, plus only the approved isolated
  one-to-one substitution family. Two matching lexical tokens on each side in
  one sentence and unique surrounding context are required. Numeric/negation,
  missing/extra, adjacent, ambiguous, phrase-only and bundled corrections block.
- `SpeechTimingFile.segments` stays raw. Optional schema-1/algorithm-1
  `reconciliation` binds rawTimingHash, approvedTextHash, corrections and original
  measured/context IDs/text/times. Reads revalidate provenance before applying a
  copy; optional `effectiveSegments` never replaces persisted raw recognition.
  Nonlexical timed units survive unchanged. Existing no-correction formatting
  recovery owns unchanged invalid/dense timing; actual corrections require safe
  ordered measured ranges/unique IDs. No new timestamps/confidence or audio repair.
- Existing source-caption service and typed narration timing command accept
  optional `alignmentMode: generate | reuse-current`, default generate unchanged.
  Cached refresh requires current verified raw alignment and never falls back to
  a model. Reconciled/cached publication rechecks approval/audio/timing. Default
  source storage preserves prior timing in `artifacts/narration/timing-history/`.
- Source and mapped rich JSON retain correction provenance; strict scene matching
  and production captions use the same validated effective words. Source caption
  provenance must match current reconciliation. Source refresh stales prior paced
  outputs; normal export/timeline/successor-package approval remains required.
- Successful source state persists `script-word-reconciled` listening-review
  warnings, so reload works without extra stage timing reads. Intended caption
  correction does not prove the spoken word matches the script. Missing audio
  still yields existing stale/media recovery.
- `PacingMediaAdapter.inspectSource` verifies native WAV frames for rounded
  six-decimal duration metadata. Runtime uses actual frame/sample-rate duration
  for its input view, accepting at most 0.5 microseconds of probe representation
  difference. Original state/timing remains unchanged. Sample/planner/quiet
  tolerances and source byte coverage are unchanged.

## Current blocker and evidence

Original external project `/mnt/e/Video_Projects/double-slit-experiment-explained`,
ID `de7d6bdf-8c7a-49e6-b3a2-3036c797f79e`: disposable copies only. Actual cached
source-caption refresh/export succeeds, all numeric/compound differences and
what/with reconciliation pass, then normal default 1.0s generation blocks with
unsafe-scene-boundary at scene-1 / hook: sound occupies the aligned silence.
All 663 original files remain unchanged; owned runtime copies are cleaned.

[Raw preservation](evidence/double-slit/reconciled-sample-clock/raw-preservation-proof.json)
proves all six raw timing segments identical and audio hashes unchanged.
[Runtime report](evidence/double-slit/reconciled-sample-clock/acceptance-report.json)
records the real blocked result; recipe exit 0 is not timeline success.
[Acoustic diagnosis](evidence/double-slit/acoustic-investigation/report.json)
finds 14 semantic boundaries, above-threshold samples in every nonempty nominal
gap, and three touching measured word ranges with zero gap. Scene 3→4: nominal
0.50s gap, peak 0.374847 versus threshold 0.001, longest quiet 0.450542s.
Longest quiet alone is not proof of complete-thought/phoneme ownership. Safe
refinement, protection of actual phonemes and caption mapping across measured
word ranges need a separate contract. All requested 0.9/1.0/1.2 real-project
previews remain unproduced; the 1.0 attempt was blocked, and the recipe stopped
before trying 0.9/1.2. Default remains 1.0s.

## Verification and ledger state

Current regression: `npm test -- --maxWorkers=1` outside sandbox passed
351 files / 1727 tests; five opt-in files / six opt-in tests skipped (473.51s).
Original timeouts unchanged. Current focused corrective evidence includes
four files/30 tests and the separately passing mounted caption recovery workflow.
Earlier sandbox restriction, concurrent media timeouts and caption regressions
are historical, resolved and retained in evidence; they do not establish a gate.
[Exact current regression proof](evidence/phase-3.md#current-reconciliation-regression-verification).
[Corrective scenario proof](evidence/phase-3.md#task-6-1-script-word-reconciliation-implementation).
[Actual blocker](evidence/phase-3.md#task-6-1-current-real-project-acoustic-blocker).
This is corrective regression proof, not task 6.3 or final integration closure.

Project index `planning/integration-ledger.md`: 42 IDs, 35 Closed, three Deferred,
four In progress, zero Open. Archive `planning/integration-ledger-closed.md`.
Local `integration-ledger.md`: ICL-1–4 In progress, reciprocal PIL-39–42 agree.
Remaining owners: 6.1 acoustic/caption safety and actual previews; 6.2 setup and
workflow documentation; 6.3 full audit/integration closure. No status transition.
Unrelated PIL-6/36/37 deferrals retain their named triggers.

## Required context

Read complete tasks/phase plan, proposal/design, all four delta capability specs,
[approved reconciliation](script-word-reconciliation-proposal.md),
[new acoustic decision](acoustic-boundary-refinement-proposal.md),
[lexical contract](lexical-matching-proposal.md), [planning audit](planning-audit.md),
[local ledger](integration-ledger.md) and relevant PIL-39–42 project records.
Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

Still-binding inventories: [Phase 1](evidence/phase-1.md#phase-1-public-surface-and-integration-audit),
[Phase 2](evidence/phase-2.md#phase-2-public-surface-and-integration-audit),
[approved Phase 3](evidence/phase-3.md#approved-phase-3-interfaces),
[package authoring](evidence/phase-3.md#task-5-1),
[actual placement](evidence/phase-3.md#task-5-2) and
[real fixture](evidence/phase-3.md#task-5-3). Default remains 1.0s total silence /
0.4s lead-in / pacing algorithm 1. Preserve full editorial intervals, canonical
sample ranges/maps and independent sceneVisibility, original WAVs, source clocks,
production caption identity, journal/lock/restart rules and approved package bytes.
Section 5's real rendered fixture used Path of Exile excerpts, not double-slit.

Review `src/narration/{script-word-reconciliation,production-speech-timing-service,
narration-subtitle-service,speech-timing}.ts`, `src/shared/speech-lexical-equivalence.ts`,
`src/timeline/{production-timeline-runtime,pacing-captions,pacing-media-adapter,
scene-speech-boundaries,scene-silence-planner,scene-pacing-planner}.ts` and root
exports. Further acoustic work must preserve raw alignment and settle the
phoneme/word-guard/caption seam explicitly.

Resume in a fresh session with `$openspec-apply-change add-natural-scene-pauses`,
explicitly continuing to use `add-natural-scene-pauses-2`. Read this current
handoff first and prepare the acoustic artifact/interface amendment before new
behavior edits. Focused resume verification (expected eight files / 121 tests):

```bash
npm test -- tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts tests/29_add-natural-scene-pauses/pacing-boundaries.test.ts tests/29_add-natural-scene-pauses/pacing-silence.test.ts tests/29_add-natural-scene-pauses/pacing-plan.test.ts tests/29_add-natural-scene-pauses/pacing-captions.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts tests/29_add-natural-scene-pauses/script-word-reconciliation.test.ts tests/29_add-natural-scene-pauses/reconciliation-runtime.test.ts --maxWorkers=1
```

This exact combined selection is resume guidance; the executed complete suite
and focused checks above are the current evidence. Run native media and
HTTP/subprocess suites outside the sandbox when needed; use disposable /tmp
roots, never overlap heavy smokes with suites or raise timeouts to obtain proof.
Actual project recipe: `evidence/phase-3-double-slit-acceptance.mts` with
`--reconciled-sample-clock` demonstrates the current blocker. Preserve its
existing report; use a new retained output directory on later retries.
Read-only diagnoses: `evidence/phase-3-acoustic-investigation.mts` followed by
`evidence/phase-3-acoustic-investigation.py`. They locate semantic boundaries
and measure native gaps; neither implements a safe refined boundary rule.

Previous current handoff preserved at
[evidence](evidence/phase-3.md#superseded-handoff-phase-3-before-completed-issue-clarification).
Earlier complete raw-reconciliation handoff remains
[historical evidence](evidence/phase-3.md#superseded-handoff-phase-3-before-script-word-reconciliation).
All implementation changes remain uncommitted. No original external project,
approved package, or dev-server/PID state was changed. No completion/archive
claim until tasks 6.1–6.3 and the required final gate actually pass.
<!-- END-MID-PHASE-HANDOFF:3 -->
