<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 Handoff — representative performance remains INCOMPLETE

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**User choice:** fresh-session continuation within this same change; “ok, update what you need” authorized tasks/design/ledger/handoff updates on 2026-11-06.
**Progress:** **23/28 overall · Phase 2 9/14**. Sections 1–5 tasks are complete;
Section 6 has five pending tasks. Phase 1 complete; Phase 2 remains incomplete.
**Last completed task:** 5.4, integration audit. Its final gate **did not pass**.
**Next task:** **6.1**, profile the remaining representative worker workload.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` (`tsc --noEmit`), unchanged from the
[approved decision](evidence/phase-2.md#approved-scope-and-interfaces).
**Required final suite:** `npm test -- --maxWorkers=1`.
**Source revision at publication:** HEAD `bc6c9b5325d07d33a85a3735b3d66a17f0b44f37`;
Section 5 docs, measurement harness/reports, task/evidence/ledger and this plan
update are uncommitted. Preserve all tracked and untracked work. No commit,
new profile, optimization, live mutation or render was performed for this handoff.

## Resume scope and checkpoints

- Resume **incomplete Phase 2 at 6.1**. The earlier 23/23 `all_done` state and
  instruction to restart 5.1 are historical, superseded by the authorized
  Section 6 plan. Do not reimplement the saved-action/deadline work or declare
  completion from the old clean suite.
- The user authorized keeping the original performance work in this change,
  updating its plan and using a fresh session. Section 6's scope and diagnostic
  direction are recorded in design. No specific additional optimization or
  materially different interface is approved. Prepare the exact diagnostic
  harness/cleanup seam before running it; use the interface checkpoint for a
  newly uncovered material seam. Task 6.2 explicitly requires review/approval
  of the measured optimization before behavior edits.
- Preserve the existing instruction to ask **after each completed task** whether
  to continue or write a handoff; do not batch or silently begin the next task.
- Reconcile code, required evidence, task/ledger state and focused checks before
  dependent edits. No new runtime test is needed merely to validate Markdown.
  Publication checks and the last unchanged-source suite are recorded in
  [handoff evidence](evidence/phase-2.md#performance-follow-up-plan-and-handoff).
- Fresh context is recommended: the previous session completed measurements,
  full regressions, enum/runtime/configuration audit and closure decisions.
  Section 6 needs focused worker CPU analysis and a new measured approach.
  No numerical context-meter claim is made; all relied-on state is durable.

## What works, and what does not

The change reduces controlled complete package validation from four passes to
two, timeline validation from five to two, rejects duplicate concurrent
inspection, bounds failures, owns cleanup and makes saved-action/retry outcomes
visible. **It still has not demonstrated successful ready preflight on the
investigated approved project.** Three complete-budget default-runtime reads
on its identical captured workload returned typed timeouts at about 15 seconds.
Do not describe a timeout/worker termination or synthetic fixture ready result
as solving that project's readiness performance.

Current proof: **3,355 tests / 427 files passed**, six opt-in files / eight tests
skipped, **772.58 s**, plus `npm run build`, all 32 canonical-tail cases,
strict OpenSpec/diff and full 404-file preservation. This is executed
[Section 5 proof](evidence/phase-2.md#task-53), not a waiver of Section 6's
post-optimization full suite/build/acceptance gate. Nine existing discovery
act warnings remain. [11-check browser proof](evidence/task-45-runtime-smoke-report.json)
verifies UI/HTTP/retry/authority reachability using deterministic tool/speech
boundaries; no representative latency or encoder claim.

## Exact next work and boundaries

1. **6.1:** create a fresh disposable copy after byte/identity verification;
   collect actual worker CPU profile, elapsed/nested operations and work counts.
   A longer **finite, explicit diagnostic-only** ceiling on that copy may reveal
   the complete graph. Audit inner worker/workflow clocks: a longer parent
   policy alone may leave an inner 15-second cutoff. Capture termination/actual
   settlement if the ceiling expires. Existing profiler samples of parent CPU
   and truncated counts alone do not identify the remaining bottleneck.
2. **6.2:** record the measured minimal optimization, actual-input/policy equality,
   lifetime/barriers/public seams and acceptance tests; obtain the concrete
   interface/approach approval. Numeric/journal costs are candidates, not a
   predetermined cause or solution.
3. **6.3:** public-interface TDD and work-count/authority negatives; retain all
   protections below. No completed cache or relaxed validation.
4. **6.4:** at least three fresh sequential ready responses through default
   HTTP/runtime/worker/real tools at the normal budget; report min/median/max,
   under-ten-second target, cache/storage/identity and telemetry overhead,
   including an uninstrumented comparison. Separate timeout/overlap/disconnect/
   cleanup and byte preservation. Leave target misses open.
5. **6.5:** affected/full regressions, exact build, canonical-tail/preservation,
   current docs and whole-change audit/ledger closure; repeat final gate. No
   Implementation verified notice or archive recommendation until acceptance passes.

Normal inspection stays **15,000 ms**; discovery remains **min(5,000 ms,
remaining)**. Diagnostic budget changes must stay in the disposable harness,
not normal policy/env/config. Rendering/output timeouts are separate.

Keep workers strictly read-only/provider-free, tools parent-owned, admission
held through actual worker exit/root/uncancellable read/child cleanup, and no
completed-result cache. Preserve two fresh domain passes, actual member hashing,
source/document rereads and actual-content equality, independent raw/envelope
acceptance, activation transaction stamps and exact approval. Enqueue and
immediate pre-command validation remain independent fresh authority. Do not
delete/compact journals, modify source/media/approvals, regenerate/import or
start a live render to obtain a better measurement.

## Workload and preservation

- Live project: `/mnt/e/Video_Projects/story-of-jesus` (Windows E: 9p).
  Do not start a substitute backend on live storage: ordinary read recovery can
  write. Last existing-backend health check at port 5174 was connection refused;
  running live revision is unverified. Recheck availability/revision without
  inferring it from git. Actual-project HTTP performance is an explicit limitation.
- Current preserved snapshot:
  `/tmp/readiness-task51-uw88hk9g/snapshot/story-of-jesus`.
  Measured copy:
  `/tmp/readiness-task51-uw88hk9g/measurement2/workspace/story-of-jesus`.
  Both exist at handoff preparation; [post-suite preservation report](evidence/profiles/task-53-preservation.json)
  verifies all **404 files / 169,192,064 bytes**, no changes/missing/extras, in
  live project and both roots. Reverify before profiling; never overwrite them.
- Older `/tmp/render-readiness-captured` and `/tmp/readiness-baseline-2` roots
  disappeared. The user authorized an exact recapture from the verified live
  baseline. If new temporary paths disappear, compare full durable baseline
  before recovery; changed/missing source evidence needs explicit resolution.
- Project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`; task
  `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`; package
  `story-of-jesus-devotional` v1,
  `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`;
  approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`.
  119 members / 18 tracks / two captions / 38 previews / 320943 ms;
  numeric document 2,722,860 bytes / 11 history events. Twelve transaction
  journals total: eleven narration and one timeline (corrected shorthand).
- Last environment: Node v22.19.0, Linux WSL2, ext4 disposable storage/warm
  caches; HyperFrames 0.7.26, managed Chrome 131.0.6778.85, FFmpeg/FFprobe 4.4.2.
  Task 5.1 tools passed; max observed health round trip 17.67 ms; 16–26 ms
  cleanup spans, no outstanding work, listener closed/process exited 0. These
  are bounded-failure/cleanup facts, not successful-ready proof.

## Required context

- Complete [tasks/extended plan](tasks.md), [proposal](proposal.md),
  [design including Section 6](design.md#representative-performance-follow-up--section-6),
  [renderer delta](specs/storyboard-renderer-output/spec.md),
  [package delta](specs/render-package-lifecycle/spec.md),
  [shell delta](specs/local-frontend-backend-shell/spec.md).
- Complete shipped [renderer](../../specs/storyboard-renderer-output/spec.md),
  [package](../../specs/render-package-lifecycle/spec.md),
  [numeric](../../specs/numeric-speech-normalization/spec.md); complete
  [shell](../../specs/local-frontend-backend-shell/spec.md) before dependent UI/route work.
- [Task 5.1 method/results](evidence/phase-2.md#task-51),
  [current responses/spans/counts](evidence/profiles/after-measurement.json),
  [current harness](evidence/measure-readiness.mts),
  [durable 404-file baseline](evidence/preservation-baseline.json),
  [post-suite preservation](evidence/profiles/task-53-preservation.json).
  Inspect full hash inventory when verifying bytes; do not bulk-read it as narrative.
- [Original baseline/profile interpretation](evidence/phase-1.md#task-13),
  [measured initial choice](evidence/phase-1.md#task-14),
  [authority sharing](evidence/phase-1.md#task-22),
  [worker recovery policy](evidence/phase-1.md#task-23),
  [launch guards](evidence/phase-1.md#task-26),
  [backend public contracts](evidence/phase-1.md#phase-1-public-surface-sweep),
  [current whole-change sweep](evidence/phase-2.md#whole-change-public-surface-sweep).
  Read referenced runtime/worker/operation/diagnostic sources before changing the harness.
- [Local ledger](integration-ledger.md), project [active/index](../../../planning/integration-ledger.md)
  PIL-62, [archive](../../../planning/integration-ledger-closed.md) PIL-63/64.
  Schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Integration state and supporting evidence

Project **55 Closed / 3 Deferred / 4 In progress / 2 Open** (64 IDs); local
**two Closed / one In progress**. No formal blocked-by change.
- **ICL-1/PIL-62 In progress:** tasks **6.1–6.5** own profiling, approved
  optimization, same-workload ready proof and final closure. No waiver/deferral.
- **ICL-2/PIL-63 Closed:** saved-action/readiness/retry/current Start/browser
  acceptance; **ICL-3/PIL-64 Closed:** default worker/discovery cleanup and
  actionable setup/docs. [Closure checklist](evidence/phase-2.md#subject-specific-closure-checklist).
  Reopen only if new work invalidates their verified subject-specific contract.
- Other acoustic/Deferred owners unchanged. No new credentials/provider/model/
  binary/port/config requirement; existing setup remains documented.

[Task 5.3 suite/build/preservation](evidence/phase-2.md#task-53) and
[failed final gate](evidence/phase-2.md#final-gate--acceptance-remains-open)
explain why completed audits were not completion. The new
[plan authorization/publication evidence](evidence/phase-2.md#performance-follow-up-plan-and-handoff)
supersedes that gate's old task-exhaustion/decision-pending instructions.
[Complete prior handoff](evidence/phase-2.md#superseded-section-4-handoff-before-performance-follow-up)
is historical; it must not select the resume point.

**Resume in a fresh session:** `$openspec-apply-change render-readiness-timeout`.
Start at **6.1**, not a new proposal or an implementation-complete audit.
<!-- END-MID-PHASE-HANDOFF:2 -->
