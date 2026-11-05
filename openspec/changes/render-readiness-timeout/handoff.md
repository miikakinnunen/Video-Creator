<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 Task Handoff — INCOMPLETE

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**User choice:** “Ok do the handoffs” after task 4.3; stop for fresh context.
**Boundary:** User-selected task boundary; Section 4 and Phase 2 remain incomplete.
**Progress:** **17/23 overall · Phase 2 3/9**. Sections 1–3 complete; Section 4:
4.1–4.3 complete, 4.4–4.5 pending; Section 5: all four tasks pending.
**Last completed task:** 4.3 — readable evidence, qualified recovery, read-only retry.
**Next task:** **4.4** — latest matching ready preflight, no active attempt/current
recovery guards, and project/task/package/navigation/request-generation races.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` (`tsc --noEmit`), passed on final source; unchanged
[approved decision](evidence/phase-2.md#approved-scope-and-interfaces).
**Worktree:** HEAD `812f872` (“Phase 1 Complete”); all Phase 2 changes are uncommitted.
Preserve tracked edits and **untracked** hook/panel/test/evidence files. No commit
or task-4.4 implementation was created in this session.

## Resume decisions

- Resume **incomplete Phase 2 at 4.4**. Reuse approved scope/interfaces after
  handoff/code/ledger cross-check and focused rerun; no repeated Phase 2 approval
  unless an interface or contract materially changes.
- Ask **after every completed task** whether to continue or create a mid-phase
  handoff. Do not batch tasks or start the next task without that choice.
- User reported 302K context used and ~100K reorientation cost. Fresh context was
  selected for substantial race work; [assessment and audit targets](evidence/phase-2.md#task-boundary-handoff-after-43).
  Read exact required sections below, not whole historical evidence files by default.
- Behavior tasks require public RED–GREEN–REFACTOR. 4.1 was test-only
  characterization; its old gap assertions were deliberately replaced in 4.2/4.3.
  Some **Start eligibility gaps remain** in the 41-case mounted suite for 4.4 to
  replace with meaningful failing acceptance. Do not preserve unsafe Start behavior.

## Verified current state

- Import/approval acknowledges authoritative **domain success** immediately for
  the initiating project/task and known exact saved package. Existing import
  `result.renderPackage.identity` and approval `artifactVersion/artifactHash`
  suffice; no backend response/schema change was added.
- `usePackageAction` starts narrow readiness and canonical `openProject` dashboard
  reconciliation independently. Mutation outcomes: `saved | domain-failed |
  superseded`; read outcomes: `success | failed | superseded`. State phase:
  `mutating | checking | refreshed | refresh-failed`. Failed reads do not undo save.
- Retry performs **only** `readProductionPackageReadiness(projectId, taskId,
  {signal})`, preserving saved result/identity and dashboard outcome. Per-read
  generation/status and cancellation suppress duplicate retry clicks. No repeat
  import/approval/request/rerun/authoring/render or dashboard/full-stage fan-out.
- `PackageReadableEvidence` is display-only history. `PackageEvidencePanel`
  freshness: `current | checking | unavailable | prior`; preserved preview refs,
  settings, identity, warnings and approval records are not current authority.
  Actual member/upstream/task/HTTP-success domain failures remain visible. Post-save
  `inspectedTaskStatus` distinguishes prior failed authoring from newly read recovery.
- Narrow reducer merge replaces current package/render resources, keeps other
  request/quality evidence; dashboard reducer applies canonical projection without
  reclaiming tab/stage data or clearing unrelated pending/error state. Basic late
  read/navigation cases pass. **Full authority/generation/race acceptance is 4.4.**
- Existing package-control test client now implements the narrow API boundary;
  exact approval identity and HTTP 409 replacement-conflict assertions are retained.

## Next-task risks and exact seams

**Observed unfinished behavior:** `RenderTab.canStart` in
[`App.tsx`](../../../src/frontend/App.tsx) still accepts old normalized ready status
plus no active attempt/recovery. It does not yet revoke Start on pending/error or
compare exact current package/approval/preflight identities. `readRenderStageData`
also drops raw preflight package evidence in its normalized view.

**Do not confuse feedback ownership with authority:** hook `owns()` allows origin
or saved identity, and absent readable identity, to retain truthful acknowledgment.
Retained evidence and saved approval must never unlock Start.

Actual `ShellRenderPreflightDto` aliases `RenderPreflightResult`; its optional
`renderPackage: RenderPackagePreflightSummary` extends execution input and carries
project/package/version/hash and **approvalId**. Available workflow approval is the
**ApprovalRecord itself**, with approvalId/artifactVersion/artifactHash. Some existing
UI fixtures use underspecified ready preflight or nested approval wrappers. Expand
fixtures to real authority contracts; do not let their omissions weaken new guards.

Source-audit targets, **not executed failure claims**: hook/read generations versus
generic `refreshWorkflow`/stage loading/polling; reducer publication currently has
project/task checks without a unified request generation; local import recovery
feedback uses project/task ref checks before hook completion. Exercise mutation,
retry and dashboard late success/failure after project/task/package/navigation or
newer request changes, including newer busy/error ownership. Precise targets are
in the linked [handoff assessment](evidence/phase-2.md#task-boundary-handoff-after-43).

## Focused verification to rerun on resume

```bash
npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts tests/19_fix-render-package-handoff-selection/frontend-package-mutation-recovery.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx --maxWorkers=1
```

Handoff rerun: **6 files / 74 tests passed**, 6.99 s. Last complete frontend check:
`npm test -- tests/*/*.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts --maxWorkers=1`
→ **45 files / 276 tests passed**, 98.60 s; `npm run build` passed. No source changed
after those final checks. Nine act warnings are confined to existing discovery
tests; package tests emit none. [Exact task proof](evidence/phase-2.md#task-43),
[handoff proof](evidence/phase-2.md#task-boundary-handoff-after-43).
This is **not** a Phase 2/full-repository/final gate. Retain
`npm test -- --maxWorkers=1` and `npm run build` for the required final gate.

## Required context

- Complete [tasks/phase plan](tasks.md), [proposal](proposal.md), [design](design.md)
  and change specs: [shell](specs/local-frontend-backend-shell/spec.md),
  [renderer](specs/storyboard-renderer-output/spec.md),
  [package](specs/render-package-lifecycle/spec.md).
- Complete shipped [shell](../../specs/local-frontend-backend-shell/spec.md),
  [renderer](../../specs/storyboard-renderer-output/spec.md),
  [package](../../specs/render-package-lifecycle/spec.md) for 4.4; shipped
  [numeric](../../specs/numeric-speech-normalization/spec.md) before dependent numeric
  or representative-backend work, preserving Phase 1 authority semantics.
- [Phase 2 interface approval](evidence/phase-2.md#approved-scope-and-interfaces),
  [4.2 interfaces/ownership](evidence/phase-2.md#task-42),
  [4.3 interfaces/scenario map](evidence/phase-2.md#task-43),
  [current boundary/audit targets](evidence/phase-2.md#task-boundary-handoff-after-43).
- [Phase 1 public contract sweep](evidence/phase-1.md#phase-1-public-surface-sweep)
  and [approved backend DTO/worker contract](evidence/phase-1.md#task-32-interface-checkpoint--approved).
  Reuse their read-only worker, deadline/cleanup and launch invariants below.
  Do not bulk-load superseded handoffs or repeated historical test logs.
- Current [`use-package-action.ts`](../../../src/frontend/use-package-action.ts),
  [`app-state.ts`](../../../src/frontend/app-state.ts),
  [`package-evidence-panel.tsx`](../../../src/frontend/package-evidence-panel.tsx),
  [`production-workflow-presentation.ts`](../../../src/frontend/production-workflow-presentation.ts),
  and App context/generic refresh, RenderTab, package controls and render-data parser.
  Cross-check typed API/DTO and actual render-package/approval shapes as consumed;
  [new mounted cases](../../../tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx)
  plus the focused legacy selection/conflict/reconciliation tests anchor behavior.
- [Local ledger](integration-ledger.md); [project index/active](../../../planning/integration-ledger.md)
  PIL-62–64; [archive](../../../planning/integration-ledger-closed.md) PIL-15/17/60/61
  only for relied-on historical contracts. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Backend and preservation invariants

- **15,000 ms** inspection/workflow budget; discovery **min(5,000 ms, remaining)**;
  render/output policies unchanged. Response deadline is not actual cleanup.
  Renderer admission stays per project through worker exit/root/uncancellable I/O
  settlement; workflow admission is per project/resource/task. No completed cache.
- Preserve both fresh domain passes, actual member/source/document rereads,
  compact numeric authority with independent raw/envelope checks, activation
  barriers, exact approval binding, and fresh enqueue/immediate pre-command checks.
- Workers remain strictly read-only/provider-free. Pending narration recovery
  blocks before writes; ordinary narration owns repair. Auxiliary reads cannot
  initialize/reconcile/execute providers/tools/assessments/download or import startup.
  Full workflow preflight is domain-only/forced blocked; narrow/direct/Start run
  full checks. Optional domain-evidence absence is not a missing-package verdict.
- `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`
  returns projectId, packageHandoffs, packageHandoff, packagePreview, packageReadiness,
  packageApproval, render. Workflow resources use **state/value**, nested render
  resources **state/data**, both `available | blocked | empty | unavailable`.
  Named inspection busy/timeout/cancel/check failure is read-only retry, not authoring
  failure. Existing domain blocked/empty results retain their genuine recovery.
- Shutdown permanently stops service instances; create fresh graphs for restarted
  fixtures. Preserve canonical dashboard projection and known missing-package versus
  transient unavailable/stale precedence. No new config/dependency/persisted schema.
- **Do not mutate/import/approve/regenerate or render** live
  `/mnt/e/Video_Projects/story-of-jesus`. Preserve captured roots
  `/tmp/render-readiness-captured/workspace/story-of-jesus` and
  `/tmp/readiness-baseline-2/workspace/story-of-jesus`; consult
  [preservation baseline](evidence/preservation-baseline.json) before recapture.
  No live/captured work, render or new download was performed in 4.1–4.3.

## Integration status and remaining owners

Project **53 Closed / 3 Deferred / 6 In progress / 2 Open** (64 IDs); local
**3 In progress**. No Closed/Deferred transition. No formal blocking change;
other Deferred/acoustic owners unchanged.
- **ICL-1/PIL-62:** 5.1 successful-ready measurement/performance follow-up;
  5.3–5.4 final regression/preservation/authority audit. Original copied graph
  ~185 s, overlap ~365 s; controlled package passes reduced four to two, timeline
  calls to two. **Representative successful-ready under ten seconds is unproven**;
  bounded timeout is not performance acceptance. Actual backend was inaccessible
  in baseline; parent I/O can outlive response and retain admission.
- **ICL-2/PIL-63:** 4.1–4.3 are verified UI boundaries; **4.4** matching Start/
  complete race guards, **4.5** default HTTP/client/projection/browser acceptance,
  **5.3–5.4** final audit remain. No whole frontend/runtime closure claimed.
- **ICL-3/PIL-64:** **5.2** effective budgets/busy/check failure/retry/diagnostic
  docs and existing tool/storage first-use setup; **5.3–5.4** final configuration
  audit. Existing tool/worker cleanup proof remains Phase 1; no new env/key/model.
  Eight opt-in render/browser/creative tests from the Phase 1 gate remain unrun.

**History:** prior completed Phase 1 handoff is safely
[archived](evidence/phase-1.md#superseded-phase-1-completed-handoff).
**Resume:** clear context → `$openspec-apply-change render-readiness-timeout`.
Resume **4.4** after incomplete-phase cross-check/focused rerun; stop after that
completed task for the user's continue-or-handoff decision.
<!-- END-MID-PHASE-HANDOFF:2 -->
