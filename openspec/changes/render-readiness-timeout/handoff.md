<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 Task Handoff — INCOMPLETE

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**User choice:** “Ok i approve the proposal and create the handoff” (2026-11-06).
Task-boundary handoff after 6.2; Section 6 and Phase 2 remain incomplete.
**Progress:** **25/28 overall · Phase 2 11/14**. Sections 1–5 complete; Section 6
has 6.1/6.2 complete and **6.3–6.5 pending**.
**Last completed task:** **6.2**, measured optimization/interface proposal approved.
**Next task:** **6.3**, implement that approved scope with public-interface TDD.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` (`tsc --noEmit`), unchanged from the
[approved decision](evidence/phase-2.md#approved-scope-and-interfaces).
**Required final suite:** `npm test -- --maxWorkers=1`.
**Source revision:** HEAD `5e32f9a8ead328f40b461174366eb2873c05049c`.
Production source/tests are unchanged this session. Task 6.1 harness/profiles and
6.1/6.2 design/evidence/task/ledger/handoff updates are uncommitted. Preserve all
tracked/untracked work; no commit or render was requested/performed.

## Resume decision and task scope

Resume **incomplete Phase 2 at 6.3**, using the existing plan and the explicit
[task 6.2 approval](evidence/phase-2.md#task-62-approval-and-mid-phase-handoff).
Read the complete approved [optimization and acceptance map](design.md#proposed-measured-optimization--task-62-approval-pending).
The heading is now Approved; its previous proposal anchor remains for links.
Do not repeat approval of this unchanged approach. Pause for a materially
changed equality/authority/interface contract. No behavior edit or task 6.3 test
has started; meaningful public RED is still mandatory before implementation.

After **every completed task**, ask the user whether to continue or write a
mid-phase handoff; the user judges quota. No batching or silent start of the
next task. The user chose a handoff now, not immediate implementation.

Boundary assessment: accumulated worker profiling, source/transaction and
cross-module design reasoning; 6.3 covers three cost reductions and substantial
work-count/authority/lifetime/cleanup proof. Exact approved design, complete
worker samples and unchanged source baseline make resumption recoverable.
No numerical quota/context percentage is available. [Detailed boundary proof](evidence/phase-2.md#task-62-approval-and-mid-phase-handoff).

## Approved implementation boundaries

1. **Numeric pure preparation:** reuse original support/group binding preparation
   only for equal actual complete input/policy in a live internally owned
   inspection. Detached snapshots; unchanged canonical bytes/hashes; every
   caller independently resolves its own plan/authority/candidate/history rules.
   No ready/blocked acceptance copied between consumers.
2. **Scene validator:** bind a prepared internal validator to exact detached
   inputs, boundaries and evidence per synchronous validation call. Compute
   reference/context/binding preparation once, then retain all envelope,
   reference/crop, per-boundary confidence, PCM quiet-range and order checks.
   Existing standalone public calls still validate independently; no caller
   `validated` flag or stale handle can substitute new source inputs.
3. **Terminal journals:** only during live read-only inspection, reuse parsing/
   backup validation for fully validated committed/rolled-back journals after
   fresh **actual Buffer equality**, under exact project/root/transaction/policy.
   Keep fresh containment, directory/lock/staging checks and sorted current-byte
   activation stamps with both recovery checks. Pending/malformed/failure results
   do not seed success. Normal recovery/mutation lease behavior stays unchanged.

Extend the internal inspection's pure-preparation lifetime separately from
pass-local service reads; fresh passes still reread domain evidence. Pure work
may survive between passes only after complete actual equality is re-established.
Replace changed snapshots rather than retaining unbounded history variants;
isolate projects/nested calls and clear/disable on settlement/cancellation,
including inherited async descendants. Keep retained state private/immutable.
Exact tuples, interface sketches and scenario-to-test matrix are in the approved
design and must be read before implementing, not reconstructed from this summary.

Preserve **two fresh domain passes**, every manifest member's containment/byte
hashing, actual source/document rereads/equality, independent raw/persisted
reconciliation acceptance, current approval/activation barriers and independent
fresh enqueue/immediate pre-command validation. No completed readiness cache,
source-read suppression, journal compaction/deletion, source/media regeneration,
new operator config, changed persisted identity or normal-budget extension.
Source WAV reads and both audio hash contracts stay unchanged in this scope.
Normal inspection **15,000 ms**; discovery **min(5,000 ms, remaining)**.
Default workers stay provider-free/read-only, tools parent-owned and admission
held through actual worker exit/root/uncancellable reads/child cleanup.

Public/runtime interfaces remain the Phase 1/2 contracts:
- Worker execution/result/partial/progress/tool protocol and trusted startup
  configuration remain unchanged; no new HTTP DTO, env var or registration.
- Direct preflight is `ready | blocked`, timeout/busy/check failures remain
  non-ready with `retry-readiness-check`; internal package evidence is not public.
- Narrow package workflow retains `state/value` resources and nested render
  `state/data` siblings; UI saved success/checking/retry/current Start contracts
  remain as verified. Complete discriminants are in the Required context sweep.

## Profile and preservation — what is proven

Task 6.1 created a fresh byte-identical ext4 copy and profiled the **actual worker
isolate** through default startup/HTTP and real tools. Diagnostic-only copied
sources changed just parent+inner inspection budget to **120,000 ms** and added
worker CPU sampling. Production source/budgets are unchanged.

HTTP **200 / ready in 72,000.944 ms**, cleanup **29.722 ms**, zero outstanding
work; server close **1.091 ms**, listener confirmed closed, process exit 0.
Five durable profiles cover **71,816.872 ms**. Two package/member passes, two
timeline validations / four input-reader passes, 12 compact numeric reads,
24 source and document reads, 318 activation checks / 5,247 activation file reads.
Tools settle in ~1.1 s; member validation totals 1.288 s. Inclusive samples:
reference preparation 27.260 s, scene evidence validation 30.886 s, contexts
12.196 s, activation recovery 10.912 s; GC leaf 7.896 s. Stacks overlap—do not
sum them or promise proportional speedup. [Complete method/results](evidence/phase-2.md#task-61),
[full response/spans/counts](evidence/profiles/task-61/measurement.json),
[CPU summary and profile hashes](evidence/profiles/task-61/cpu-summary.json).

**72 s under a longer diagnostic ceiling is not successful-ready acceptance**
under the normal 15-second budget or the under-ten-second target. No specific
post-optimization latency is promised. If 6.4 misses, keep acceptance open and
report remaining measured cost; do not broaden/relax scope silently.

All **404 files / 169,192,064 bytes** match full durable baseline before/after
in live/snapshot/measured copy, with no extra files; source-hash continuity
matches prior audited production source. [Preservation/source audit](evidence/profiles/task-61/preservation.json).
- Live project `/mnt/e/Video_Projects/story-of-jesus` (9p).
- Preserved snapshot `/tmp/readiness-task51-uw88hk9g/snapshot/story-of-jesus`.
- Latest disposable measurement `/tmp/readiness-task61-_5dkxbzc/run2/workspace/story-of-jesus`.
- Older task 5.1 measured copy `/tmp/readiness-task51-uw88hk9g/measurement2/workspace/story-of-jesus`.
Reverify identities/full baseline before further measurement; never overwrite
these roots. If temporary roots disappear, recover only from byte-verified
matching evidence; divergent/missing required bytes need explicit resolution.

Project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`; task
`local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`; package
`story-of-jesus-devotional` v1,
`sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`;
approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`.
119 members / 18 audio tracks / two captions / 38 previews / 320943 ms;
numeric document 2,722,860 bytes / 11 history events. Twelve journals total:
eleven narration (20,449,278 bytes), one timeline (14,608 bytes).

Existing backend port 5174 again refused connection; running revision unavailable.
Do not start a substitute backend on live storage, where ordinary read recovery
can write. Actual-project HTTP/live-9p performance remains a stated limitation.
Environment: Node v22.19.0, WSL2/ext4 warm copy, HyperFrames 0.7.26, Chrome
131.0.6778.85, FFmpeg/FFprobe 4.4.2. No download/config/provider call/encoder.
Temporary diagnostic copies remain intentionally under `/tmp/readiness-task61-_5dkxbzc`;
none has an active listener. Initial sandbox copy failed before listen; its
outside-sandbox retry completed. Durable evidence does not rely on `/tmp` logs.

## Verification to recheck on resume

Before task 6.3 edits, reconcile code/tasks/ledger and supporting proof, then run:

```bash
npm test -- tests/34_render-readiness-timeout/inspection-worker.test.ts tests/34_render-readiness-timeout/inspection-diagnostics.test.ts --maxWorkers=1
```

Last executed task 6.1: **two files / 11 tests passed**, 7.68 s. This covers
worker CPU-deadline/exit/read-only invariants and diagnostics; it does not prove
new optimization or representative latency. Planning-only publication checks
are strict OpenSpec, diff, source/profile integrity and task/ledger/link counts
under the approval/handoff evidence. No runtime test rerun solely for Markdown.
After implementation, 6.3 uses the approved new RED/work-count/negative matrix;
6.4 real default-budget measurements and 6.5 full suite/build remain required.

## Required context

- Complete [tasks](tasks.md), [proposal](proposal.md), [design](design.md), especially
  the approved task 6.2 section and its full acceptance map.
- Complete change delta specs: [renderer](specs/storyboard-renderer-output/spec.md),
  [package](specs/render-package-lifecycle/spec.md), [shell](specs/local-frontend-backend-shell/spec.md).
- Complete shipped specs: [renderer](../../specs/storyboard-renderer-output/spec.md),
  [package](../../specs/render-package-lifecycle/spec.md),
  [numeric](../../specs/numeric-speech-normalization/spec.md),
  [timeline](../../specs/production-timeline/spec.md); complete
  [shell](../../specs/local-frontend-backend-shell/spec.md) before dependent UI/routes.
- [Task 6.1 proof](evidence/phase-2.md#task-61),
  [task 6.2 proposal/source reasoning](evidence/phase-2.md#task-62--proposed-approach-awaiting-approval),
  [approval/boundary evidence](evidence/phase-2.md#task-62-approval-and-mid-phase-handoff),
  [worker CPU summary](evidence/profiles/task-61/cpu-summary.json),
  [response/spans/counts](evidence/profiles/task-61/measurement.json).
- Read source before edits: `src/diagnostics/read-inspection-operation.ts`,
  `src/render/{storyboard-renderer-service,render-inspection,production-inspection-worker,node-inspection-executor}.ts`,
  `src/timeline/{numeric-acoustic-references,numeric-reference-authority,timeline-acoustic-reference-groups,speech-edge-contexts,scene-acoustic-boundaries,pacing-validation,pacing-derived-timing}.ts`,
  `src/narration/{numeric-speech-runtime,numeric-speech-service,narration-activation}.ts`.
  Existing prepared-binding/reference tests in `tests/33_narration-timeline-fix-and-loading-performance/`
  and new/existing authority/worker/launch tests in `tests/34_render-readiness-timeout/`.
- [Authority sharing](evidence/phase-1.md#task-22),
  [read-only worker recovery](evidence/phase-1.md#task-23),
  [fresh launch guards](evidence/phase-1.md#task-26),
  [complete backend public contracts](evidence/phase-1.md#phase-1-public-surface-sweep),
  [approved DTO/worker policy](evidence/phase-1.md#task-32-interface-checkpoint--approved),
  [current whole-change sweep](evidence/phase-2.md#whole-change-public-surface-sweep).
- [Local ledger](integration-ledger.md), project [active/index](../../../planning/integration-ledger.md)
  PIL-62, relevant [archive](../../../planning/integration-ledger-closed.md) PIL-63/64.
  Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
- For 6.4, [diagnostic harness](evidence/profile-worker-readiness.mts),
  [normal-budget harness](evidence/measure-readiness.mts),
  [404-file baseline](evidence/preservation-baseline.json),
  [prior normal-budget measurements](evidence/phase-2.md#task-51).
  Never run the 120 s harness as normal-budget acceptance.

## Integration state and remaining work

Project **55 Closed / three Deferred / four In progress / two Open** (64 IDs);
local **two Closed / one In progress**. No declared blocked-by change.
- **ICL-1/PIL-62 In progress:** 6.3 implements the approved proposal and proves
  work reduction/authority, 6.4 requires at least three fresh default HTTP/real
  tools/worker **ready** responses at normal 15 s budget, reports min/median/max
  versus <10 s and instrumentation overhead, overlap/disconnect/actual cleanup,
  no completed cache/full preservation; actual backend only if revision-accessible.
  6.5 owns affected/full regressions, canonical-tail/live/snapshot preservation,
  measured operator docs, whole-change public/dependency/config audit and renewed
  final gate. No live render. No successful-ready waiver or deferral.
- **ICL-2/PIL-63 Closed:** saved-action/retry/current Start/browser contracts.
- **ICL-3/PIL-64 Closed:** default worker/discovery cleanup and actionable setup.
  Reopen only if new behavior invalidates [subject-specific proof](evidence/phase-2.md#subject-specific-closure-checklist).
- Other acoustic/Deferred owners remain unchanged. No new dependency, credential,
  provider/model/binary/port/env setting or registration.

Prior full regression **3,355 tests / 427 files passed**, eight opt-in tests
skipped, build clean and 32 canonical-tail cases are [Section 5 evidence](evidence/phase-2.md#task-53),
not a final gate for the yet-unimplemented optimization. Preserve current
full-byte/launch and UI partial-resource semantics. No implementation-complete
notice or verify/archive recommendation until representative acceptance and
6.5 final gate actually pass.

The previous handoff is [historical](evidence/phase-2.md#superseded-handoff-before-task-61-worker-profiling).

**Resume in a fresh session:** `$openspec-apply-change render-readiness-timeout`.
Start at **6.3**, keep the per-task continue-or-handoff checkpoints.
<!-- END-MID-PHASE-HANDOFF:2 -->
