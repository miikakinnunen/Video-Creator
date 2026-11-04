<!-- PHASE-HANDOFF:1 -->
# Phase 1 Handoff — Sections 1–3 complete

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**Progress:** **14/23 overall; Phase 1 14/14**. Phase 2: Sections 4–5, nine tasks.
**Gate:** **3,215 tests / 426 files passed**, eight opt-in tests / six files skipped;
[exact commands, scenario map and limitations](evidence/phase-1.md#phase-gate).
**Build check:** `npm run build` (`tsc --noEmit`), passed; unchanged
[approved decision](evidence/phase-1.md#approved-scope-and-interfaces).
**Test directory:** `tests/34_render-readiness-timeout/`.
**Worktree:** accepted HEAD `76f8e2c` (“Task 3.2 is partly done”). Phase 1 source
is in that baseline; preserve all uncommitted test/evidence/ledger/task/handoff
edits, including new `partial-client-failures.test.ts` and the test-19/test-23
contract/fixture corrections. No commit was created this session.

## Decisions carried forward

- Policy: **15,000 ms** inspection/workflow request budget; discovery receives
  **min(5,000 ms, remaining budget)**. Render execution and output probing retain
  their own policies. A bounded failure is not successful-ready performance proof.
- Response publication and actual settlement differ. Renderer admission is per
  project through worker exit, root settlement and uncancellable parent reads;
  workflow admission is per project/resource/selected task. Unconfirmed cleanup
  retains occupancy. No completed-result cache or old preflight launch authority.
- Preserve both fresh domain passes, actual member/source/document rereads,
  numeric raw/envelope acceptance, activation transaction barriers, exact approval
  binding and independent enqueue/immediate pre-command validation.
- Default workers construct provider-free **strict read-only** graphs. Pending
  recovery blocks before write leases; ordinary narration operations own repair.
  Auxiliary request/quality reads cannot initialize registry, reconcile renderer,
  execute providers/models/tools/assessments, download assets or import backend
  startup. Quality uses registry inspection and durable output discovery.
- Full workflow uses domain-only renderer inspection: zero environment tool calls,
  no executable package and forced blocked preflight. Narrow/direct/Start perform
  full checks. Direct preflight strips internal domain evidence.
- Narrow route and typed client are implemented; frontend consumption is not.
  Preserve canonical dashboard projection and selected-task identity. Known missing
  package remains a domain blocker during transient unavailability; explicit stale
  evidence still wins. Explicit selected-task status starts independently, but a
  successful collection must still reject an invalid explicit selection.
- Server close permanently stops its services. Fresh application/fixture startup
  must construct fresh runtime dependencies. Existing read methods are not restartable.
- User wants a **continue-or-mid-phase-handoff choice after every completed task**
  to judge usage quota. Phase 2 needs its normal phase-start interface checkpoint;
  do not repeat approved Phase 1/worker/DTO decisions unless materially changed.

## Patterns and approved contracts

Required: the [complete public-surface sweep](evidence/phase-1.md#phase-1-public-surface-sweep)
contains all enum/status values, exact source locations, lifecycle conventions,
design elaborations, configuration/setup ownership and completion-level audit.
The [approved DTO/worker sketch](evidence/phase-1.md#task-32-interface-checkpoint--approved)
remains binding.

`GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`
and `readProductionPackageReadiness(projectId, packageTaskId?, {signal?}?)` return
`ShellProductionPackageReadinessDto`: `projectId`, `packageHandoffs`,
`packageHandoff`, `packagePreview`, `packageReadiness`, `packageApproval`, `render`.
Workflow resources use `state/value`; nested render resources use `state/data`.
Both preserve `available | blocked | empty | unavailable`. Inspection outcomes
are timeout/busy/cancelled/check-failed plus named check/budget/elapsed and
`retry-readiness-check`; transport success alone is not domain success. Optional
domain readiness/approval absence is not proof of missing package or approval.
The shared request deadline may name `package-inspection` before the nested
renderer deadline; direct preflight names nested checks. No request-preparation,
quality or dashboard fan-out is required on the narrow read.

**Design divergence:** existing blocked preflight replaces a new top-level failure
status; optional internal domain evidence supports unapproved packages; shared
workflow budgets/read-only auxiliaries and domain-only full reads preserve existing
workload. These are recorded approved-contract elaborations, detailed in the sweep.
No persisted schema, new operator configuration or broad validation cache.

## Measurement and exact remaining acceptance

Original copied workload: ~185 s graph settlement; overlapping graphs ~365 s each;
four package / five timeline / 30 compact numeric validations per graph. Hashing,
serialization, GC and retained activation/journal reads dominate; tools settle in
~1.1 s. Actual backend was unreachable, and abandoned baseline responses did not
establish ready state. Current controlled authority tests reduce complete package
validation to two fresh passes and timeline validation to two calls. Current
representative numeric counts and **under-ten-second successful-ready latency
remain unproven**; parent I/O can outlive a bounded response. Full project opening
is outside scope. See [measurement](evidence/phase-1.md#task-13),
[selection](evidence/phase-1.md#task-14) and [gate limits](evidence/phase-1.md#phase-gate).

**Next phase covers:** Sections 4–5 — mutation acknowledgment, identity-owned
narrow readiness refresh/read-only retry, race-safe Start gating, default route/
client/projection/mounted/browser acceptance, same-workload performance, docs and
final regression/preservation/configuration audit.
**Next task:** **4.1** — add mounted frontend reproductions for immediately
successful import/approval followed by deferred/failed/busy refresh; retain
HTTP-success domain failure and exact selected-task conflict/recovery coverage.
No Phase 2 implementation or tests have started.

**Focused checks for next phase:**
- `npm test -- tests/34_render-readiness-timeout tests/19_fix-render-package-handoff-selection/production-workflow-handoff-selection.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-facade.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/22_repair-workflow-progression-and-source-curation/workflow-projection.test.ts --maxWorkers=1` — public backend/selection/partial contracts. Use recorded outside-sandbox process/loopback requirements.
- Retain `npm test -- --maxWorkers=1` and `npm run build` at the next required gate.

## Required context

- Complete [tasks/phase plan](tasks.md), [proposal](proposal.md), [design](design.md).
- Complete change specs: [shell](specs/local-frontend-backend-shell/spec.md),
  [renderer](specs/storyboard-renderer-output/spec.md),
  [package](specs/render-package-lifecycle/spec.md).
- Complete shipped [shell](../../specs/local-frontend-backend-shell/spec.md),
  [renderer](../../specs/storyboard-renderer-output/spec.md),
  [package](../../specs/render-package-lifecycle/spec.md),
  [numeric](../../specs/numeric-speech-normalization/spec.md) before dependent work.
- [Public-surface sweep](evidence/phase-1.md#phase-1-public-surface-sweep),
  [approved interface](evidence/phase-1.md#task-32-interface-checkpoint--approved),
  [strict worker policy](evidence/phase-1.md#task-23-worker-read-side-recovery-safety-finding),
  [authority](evidence/phase-1.md#task-22), [launch](evidence/phase-1.md#task-26).
- Cross-check backend `start.ts`, `server.ts`, `workflow-projection.ts`;
  `src/shared/shell-contracts.ts`; `src/frontend/api-client.ts`;
  `src/production-workflow/{production-workflow-service,bounded-workflow-reads,node-workflow-resource,production-workflow-read-worker}.ts`;
  `src/render/{storyboard-renderer-service,render-inspection,production-inspection-readers,production-inspection-worker,production-render-runtime}.ts`.
- [Local ledger](integration-ledger.md), [project index/active](../../../planning/integration-ledger.md),
  relevant PIL-62–64; [archive](../../../planning/integration-ledger-closed.md)
  PIL-15/17/60/61 for relied-on historical contracts. Schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence and integration status

[Final phase gate](evidence/phase-1.md#phase-gate),
[default wiring](evidence/phase-1.md#task-31),
[workflow integration](evidence/phase-1.md#task-32),
[expanded contract coverage](evidence/phase-1.md#task-33),
[gate fixture/assertion corrections](evidence/phase-1.md#task-34).
The old incomplete checkpoint is [preserved](evidence/phase-1.md#superseded-handoff-during-task-32--phase-1-gate).

Project: **53 Closed / 3 Deferred / 5 In progress / 3 Open**, 64 IDs.
Local: **2 In progress / 1 Open**. No Closed/Deferred transition.
ICL-1/PIL-62 stays In progress for **5.1/5.3–5.4** successful-ready performance,
regression/preservation/authority acceptance. ICL-2/PIL-63 stays Open for
**4.1–4.5/5.3–5.4** frontend acceptance. ICL-3/PIL-64 stays In progress for
**5.2–5.4** effective budgets/setup/diagnostics and final configuration audit.
No unwired backend runtime path is carried from Phase 1. Other Deferred/acoustic
owners remain unchanged; no formal blocking change.

## Preservation

Do not mutate/import/approve/regenerate or render the live project
`/mnt/e/Video_Projects/story-of-jesus`. Preserve
`/tmp/render-readiness-captured/workspace/story-of-jesus` and
`/tmp/readiness-baseline-2/workspace/story-of-jesus`; recapture only after checking
[preservation baseline](evidence/preservation-baseline.json). Tasks 3.1–3.4 used
disposable fixtures only; no live/captured workload action or live render occurred.
Eight opt-in render/browser/creative smoke tests remain unrun. Phase 2 must
report inaccessible environment/ready-target misses honestly, without treating
bounded failure as successful-ready proof. No new credential/provider/model/env
setting/download or live final render is authorized.

**Resume:** Clear context → `$openspec-apply-change render-readiness-timeout`.
Resume at Phase 2 task **4.1**, cross-check this handoff, preserve uncommitted work.
<!-- END-PHASE-HANDOFF:1 -->
