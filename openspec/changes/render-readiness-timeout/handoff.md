<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 Section Handoff — INCOMPLETE

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**User choice:** “create the handoffs” after completed task 4.5 / Section 4.
**Boundary:** Section 4 complete; Phase 2 remains incomplete. Stop for fresh context.
**Progress:** **19/23 overall · Phase 2 5/9**. Sections 1–4 complete; 5.1–5.4 pending.
**Completed section:** 4 — Separate mutation success from readiness refresh.
**Next section:** 5 — Measure and close the default operator workflow.
**Last completed task:** 4.5 — default route/client/projection/browser acceptance.
**Next task:** **5.1** — read-only same-workload successful-ready measurements,
15-second bounded failure, overlap/admission and actual cleanup evidence.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` (`tsc --noEmit`), unchanged
[approved decision](evidence/phase-2.md#approved-scope-and-interfaces).
**At publication:** HEAD `45ee884` (“Task 4.3 Done”); 4.4/4.5 source/test/document
changes are uncommitted. Preserve all tracked changes and the **untracked**
`evidence/task-45-runtime-smoke.mjs` and `evidence/task-45-runtime-smoke-report.json`.
No commit was created by apply. Compare code/evidence if later commits change metadata.

## Resume scope and user protocol

- Resume **incomplete Phase 2 at 5.1**, not a fresh phase. Cross-check this handoff,
  relevant ledger/proof and code, then rerun its focused command before edits.
  Reuse the approved Phase 2 scope/interfaces unless materially changed.
- Ask **after every completed task** whether to continue or write a mid-phase
  handoff. Do not batch tasks or begin the next task before the user's choice.
- Section 4/runtime acceptance is verified. The earlier 4.5 in-progress/pause
  section and preserved 4.3 checkpoint are historical; **no harness approval or
  unresolved UI bug is pending**. Use the final verified-acceptance proof below.
- Recommendation was fresh context: substantial UI/race/runtime verification
  context was loaded; Section 5 shifts to profiling/docs/final closure. Decisions,
  exact commands and remaining owners are recoverable. No numerical context
  meter was available. [Boundary assessment](evidence/phase-2.md#section-4-continuation-assessment).

## Focused verification to rerun on resume

```bash
npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1
```

Handoff rerun: **1 file / 140 tests passed**, 7.64 s, no skips. Current final
frontend/presentation regression:
`npm test -- tests/*/*.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts --maxWorkers=1`
→ **45 files / 375 tests passed**, 96.03 s; `npm run build` passed on final source.
Nine existing act warnings are confined to discovery-browser cases; package cases
emit none. Actual default-runtime browser smoke: **11 checks passed** with all
cleanup complete; [durable report](evidence/task-45-runtime-smoke-report.json).
These are Section 4/task checks, **not a Phase 2/full-repository/final gate**.
Final commands remain `npm test -- --maxWorkers=1` and `npm run build`.
[Task proof](evidence/phase-2.md#task-45--verified-acceptance),
[handoff proof](evidence/phase-2.md#section-4-handoff-verification).

## Contracts carried into measurement and final audit

- **15,000 ms** renderer/workflow inspection budget; discovery
  **min(5,000 ms, remaining)**. Render execution/output inspection policies are
  separate. A response deadline is not actual settlement: renderer admission
  remains per project through worker exit/root/uncancellable I/O cleanup;
  workflow admission is per project/resource/task. No completed-result cache.
- Preserve both fresh domain passes, actual member/source/document reads,
  compact numeric authority, independent raw/envelope checks, activation barriers,
  exact approval binding and fresh enqueue/immediate pre-command validation.
  Workers remain strictly read-only/provider-free; inspection must not repair,
  initialize/reconcile registrations, execute providers/assessments/tools in
  workers, download assets or import application startup. Ordinary mutation
  paths retain repair ownership. Shutdown permanently stops service instances;
  restarted fixtures need a fresh graph.
- Full workflow preflight is domain-only/forced blocked; direct/narrow/Start do
  full checks. Optional absent domain evidence is not a missing-package verdict.
  Preserve canonical dashboard projection and known missing/stale/transient
  precedence. [Exact backend contracts](evidence/phase-1.md#phase-1-public-surface-sweep).
- Narrow route:
  `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`.
  It returns projectId, packageHandoffs, packageHandoff, packagePreview,
  packageReadiness, packageApproval, render. Workflow resources use **state/value**;
  nested render resources **state/data**; both use available/blocked/empty/unavailable.
  Preflight remains ready/blocked; inspection failures are named read-only retry.
- The real workflow approval value is a flat **ApprovalRecord** with approvalId,
  artifactVersion/artifactHash and stage/artifactId/actor/time: **no projectId**.
  Project scope comes from route/workflow plus package/preflight identities.
  Ready preflight's renderPackage carries project/package/version/hash/approvalId.
  Do not weaken these contracts to fit old incomplete or wrapped fixtures.
- `usePackageAction` retains immediate domain-success acknowledgment and independent
  narrow readiness/dashboard outcomes. Its action kind now additionally supports
  **inspect** for initial/reopened unavailable checks: one narrow GET, no saved
  acknowledgment, mutation or dashboard read. Existing saved-action retry retains
  the saved result. Feedback is not render authority; prior evidence is display-only.
- Start requires latest complete matching preflight/package/approval/task evidence,
  readable non-active attempt state and current recovery guards. Saved identity
  can veto but never grant authority. Shared stage/dashboard request generations,
  context cancellation and per-project pending-mutation/settlement-read barriers
  reject obsolete results and reads begun before a mutation settled.
- Normal initial/reopened concurrent reads may legitimately report busy. The UI
  now exposes read-only retry even without a saved action; preserve busy/cleanup
  policy rather than inventing a cache. Scoped package evidence wrapping keeps
  paths/hashes/selects within narrow viewports.
  [4.4 authority/races](evidence/phase-2.md#task-44),
  [4.5 current UI contracts](evidence/phase-2.md#integration-findings-red-and-implementation).

## Task 5.1 workload and preservation boundary

**Representative successful-ready under ten seconds is still unproven.**
A timeout, a smaller synthetic fixture or mocked tool availability is not its proof.
Baseline graph ~185 s; controlled two-graph overlap ~365 s. Controlled package
validation is now two complete passes instead of four duplicate graphs, timeline
calls two; this is work reduction, not representative ready-latency acceptance.
At baseline the actual backend was unreachable; recheck availability/revision,
never infer a running revision from git HEAD.

- Preserved live project: `/mnt/e/Video_Projects/story-of-jesus`.
  **Do not mutate/import/approve/regenerate or render it.** Do not start a new
  application backend on live storage as a substitute for an existing read-only
  backend measurement: read-side recovery can write. No live/captured operation
  was used by tasks 4.1–4.5; their mutation/browser fixtures were disposable.
- Preserve both existing snapshots:
  `/tmp/render-readiness-captured/workspace/story-of-jesus` and
  `/tmp/readiness-baseline-2/workspace/story-of-jesus`.
  Verify snapshot/workload identities and [404-file preservation baseline](evidence/preservation-baseline.json)
  before recapture or new measurement copies. Do not overwrite these roots.
- Recorded workload: project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`, task
  `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`, package
  `story-of-jesus-devotional` v1, 119 members / 18 audio tracks / two captions /
  38 previews, 320943 ms; 12 journals and 11 numeric events. Exact hashes,
  approval ID and storage/revision context are in required baseline evidence.
- Inspect the existing profiler before adapting/running it. Its baseline-era
  90-second abandoned requests/main-process CPU samples are not current ready
  or worker-cleanup proof. Use a fresh `/tmp` output/copy, NODE_ENV=test before
  startup imports, real current responses and actual cleanup, and record effective
  policy/environment/revision/workload separately. Keep failures/target misses
  open; material optimization/contract changes require the skill's checkpoint.

## Required context

Before **5.1** and any dependent edits:
- Complete [tasks/phase plan](tasks.md), [proposal](proposal.md), [design](design.md),
  and change capability specs: [shell](specs/local-frontend-backend-shell/spec.md),
  [renderer](specs/storyboard-renderer-output/spec.md),
  [package](specs/render-package-lifecycle/spec.md).
- Complete shipped [renderer](../../specs/storyboard-renderer-output/spec.md),
  [package](../../specs/render-package-lifecycle/spec.md) and
  [numeric authority](../../specs/numeric-speech-normalization/spec.md) for profiling
  and preserving authority. Read complete [shipped shell](../../specs/local-frontend-backend-shell/spec.md)
  before dependent shell/final-surface work.
- [Baseline identities/preservation](evidence/phase-1.md#task-11),
  [executed baseline/limitations](evidence/phase-1.md#task-13),
  [selected optimization](evidence/phase-1.md#task-14),
  [profiler source](evidence/profile-readiness.mts),
  [baseline data](evidence/profiles/before-baseline.json),
  [overlap data](evidence/profiles/before-overlap.json),
  [baseline preservation proof](evidence/profiles/preservation-after-baseline.json).
  Read targeted metadata/evidence, not the entire 404-entry hash list or CPU
  profile by default; use full records when performing their actual checks.
- [Phase 1 public contracts](evidence/phase-1.md#phase-1-public-surface-sweep),
  [approved worker/DTO policy](evidence/phase-1.md#task-32-interface-checkpoint--approved),
  [approved Phase 2 interfaces](evidence/phase-2.md#approved-scope-and-interfaces).
  Relevant runtime/worker/diagnostic sources named there before changing them.
- [Local ledger](integration-ledger.md), [project index/active](../../../planning/integration-ledger.md)
  PIL-62–64; [archive](../../../planning/integration-ledger-closed.md) historical
  PIL-15/17/60/61 only when relied upon. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

Before **5.3–5.4** frontend/public-surface closure:
- [4.4 proof/contracts](evidence/phase-2.md#task-44),
  [final 4.5 runtime/scenario proof](evidence/phase-2.md#task-45--verified-acceptance),
  [browser harness](evidence/task-45-runtime-smoke.mjs) and its
  [durable passing report](evidence/task-45-runtime-smoke-report.json).
  Skip superseded failed harness chronology unless diagnosing a related failure.
- Current [`use-package-action.ts`](../../../src/frontend/use-package-action.ts),
  [`app-state.ts`](../../../src/frontend/app-state.ts),
  [`App.tsx`](../../../src/frontend/App.tsx),
  [`package-evidence-panel.tsx`](../../../src/frontend/package-evidence-panel.tsx),
  [`production-workflow-presentation.ts`](../../../src/frontend/production-workflow-presentation.ts),
  [`styles.css`](../../../src/frontend/styles.css), typed client/DTO and the
  [140-case package suite](../../../tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx).
  Exact kind/phase/outcome and read-owner semantics are carried above.

## Supporting evidence — RED/GREEN and verified claims

- [4.4](evidence/phase-2.md#task-44): public authority/race RED (22 initial failures)
  through final mounted ownership/Start proof; no saved/history authority.
- [4.5](evidence/phase-2.md#task-45--verified-acceptance): actual approval-contract
  RED (two cases), initial retry RED (three), browser reachability/overflow RED,
  final 140-case package / 375-case frontend GREEN, build and 11 browser checks.
  This section supersedes the earlier in-progress pause. Its
  [durable report](evidence/task-45-runtime-smoke-report.json) substantiates exact
  HTTP outcomes/request counts, deterministic-boundary limitations and cleanup.
- [Handoff verification](evidence/phase-2.md#section-4-handoff-verification):
  current focused 140-test rerun, task/count/link/ledger and predecessor checks.
- [Phase 1 gate](evidence/phase-1.md#phase-gate) and
  [baseline](evidence/phase-1.md#task-13): relied-on backend authority/cleanup and
  historical measurement proof. Neither substitutes for Section 5's current
  representative-ready/final gates. Do not bulk-load superseded handoffs.

## Integration status and remaining owners

Project **53 Closed / 3 Deferred / 6 In progress / 2 Open** (64 IDs); local
**3 In progress**. No Closed/Deferred transition or formal blocked-by change.
Other Deferred/acoustic owners remain unchanged.
- **ICL-1/PIL-62:** **5.1** representative successful-ready measurement and any
  performance follow-up; **5.3–5.4** final regression/preservation/authority audit.
  Current small-fixture ready/worker responsiveness is not the investigated
  workload's performance acceptance; parent I/O may outlive responses.
- **ICL-2/PIL-63:** 4.1–4.5 now reach verified default shell runtime, including
  initial/reopened inspection retry. **5.3–5.4** own repository-wide regressions
  and final integration/preservation/configuration audit; no whole-change closure.
- **ICL-3/PIL-64:** **5.2** effective budgets, busy/check-specific failure/read-only
  retry/diagnostic docs and existing pinned HyperFrames/Chrome/FFmpeg/FFprobe/
  storage first-use setup; **5.3–5.4** final configuration audit. No new key/model/
  provider/port/env setting. Eight opt-in render/creative tests skipped at the
  Phase 1 gate were not replaced by this deterministic-tool browser smoke.

**History:** [previous 4.3 handoff](evidence/phase-2.md#superseded-task-43-handoff-after-section-4),
[completed Phase 1 handoff](evidence/phase-1.md#superseded-phase-1-completed-handoff).
**Resume:** Clear context → `$openspec-apply-change render-readiness-timeout`.
Continue at **5.1** after incomplete-phase cross-check/focused rerun, then pause
for the user's continue-or-handoff choice after that completed task.
<!-- END-MID-PHASE-HANDOFF:2 -->
