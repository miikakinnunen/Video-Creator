<!-- MID-PHASE-HANDOFF:1 -->
# Phase 1 Mid-Task Handoff — INCOMPLETE

> User requested an immediate handoff during task 3.2 because less than 10% of
> the five-hour usage window remains. Resume **3.2**, not 3.3. This is not task,
> section, phase or full-change completion.

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**Progress:** **11/23 overall; Phase 1 11/14**. Approved Phase 1: Sections 1–3;
Phase 2: Sections 4–5, nine tasks. Sections 1–2 complete; Section 3 incomplete.
**Last completed task:** 3.1 — default bounded worker/runtime, direct/aggregate
render routes, client cancellation and cleanup/diagnostics.
**Next task:** **3.2 — finish review and verification of the partially implemented
bounded workflow/narrow readiness route, then record proof before checking it.**
3.2 remains unchecked; 3.3–3.4 and Phase 2 are unstarted.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` — unchanged [approved decision](evidence/phase-1.md#approved-scope-and-interfaces);
current-source result in [handoff verification](evidence/phase-1.md#task-32-handoff-verification).
**Worktree:** accepted HEAD `29fa0e3b455210448c106c00a8648b2204fdce6a`
(“Section 2 Done”). All task 3.1 and partial 3.2 changes are **uncommitted**, with
new untracked worker/test files. Preserve all of them. No commit this session.

## Decisions and approvals to reuse

- User accepted the current committed baseline. Reuse the existing Phase 1 and
  strict read-only worker approvals; [3.1 evidence](evidence/phase-1.md#task-31).
- User approved the exact 3.2 DTO/worker sketch (“sure”), then asked whether the
  earlier plan covered subsequent tasks. It did cover route/deadline/cleanup;
  the checkpoint resolved the DTO expressly left open. **Do not ask for these
  approvals again** unless an approach materially changes.
  [Approved contract](evidence/phase-1.md#task-32-interface-checkpoint--approved).
- Continue-or-mid-phase-handoff after **every completed task** remains the user's
  session preference. This stop was explicitly requested before 3.2 completion.
- 15,000 ms inspection budget; discovery min(5,000 ms, remaining budget).
  `result` publication is separate from actual `settled` cleanup; hold admission
  through worker exit, children and uncancellable parent reads. Never cache
  completed readiness or use earlier preflight as enqueue/launch authority.
- Preserve both fresh domain passes, actual member/source/document reads,
  numeric raw/envelope checks, activation barriers and exact approval binding.
  Independent enqueue and immediate pre-command validation remain mandatory.
- Workers use provider-free **strict read-only** graphs. Pending narration
  recovery blocks before write leases; ordinary recovery remains the repair
  owner. Quality workers use registry inspection and durable output discovery,
  not registry initialization or renderer reconciliation. No provider/model/tool
  execution or backend startup in auxiliary workers.

## Current implementation to inspect

- `readPackageInspection` returns preflight plus optional domain readiness and
  approval from one admitted worker operation; direct `readPreflight` strips the
  internal outcome. Expired/cancelled/inconsistent results drop authority.
- Narrow `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`
  and typed `readProductionPackageReadiness` return project, package handoff
  collection/status, preview/readiness/approval and nested existing render-stage
  resources. No request-preparation, quality or dashboard fan-out on this route.
- Full workflow keeps its existing DTO, independent bounded resources and shared
  15-second request budget. Default request/quality reads use auxiliary workers;
  quality starts after output discovery without awaiting unrelated package work.
- Full workflow selects internal **domain-only** renderer inspection: zero tool
  calls, retained domain/freshness checks, forced non-ready preflight and no
  executable package. Direct/Start/narrow preflight still checks all tools.
  This preserves the full workflow's previous workload and shared admission.
- Canonical projection retains a known missing-package blocker over transient
  inspection unavailability, while **explicit stale package evidence still wins**.
  The latter precedence was the last source correction during handoff preparation.
- Per-resource/project/task workflow admission tracks actual settlement, supports
  shutdown and retains occupancy if auxiliary termination cannot be confirmed.
  Full/narrow routes propagate socket cancellation; server preClose drains reads.
  Existing resource discriminants remain; new failure metadata is additive.

## Verification and exact remaining work

- [Current focused handoff results](evidence/phase-1.md#task-32-handoff-verification)
  are the default resume rerun. Build command remains above.
- Current domain-only/projection correction run: **3 files / 23 tests passed**,
  including all 13 task-3.2 cases, canonical route consistency and persisted
  restart workflow, with unchanged 20/30-second watchdogs. Persisted case took
  17,848 ms against 20,000 ms; don't increase timeouts to hide added work.
- Historical affected run: **511 passed / 2 opt-in skipped** before the final
  corrections. Broader run later had five projection mismatches; next focused
  run exposed two elapsed watchdog failures from newly added tool fan-out.
  Domain-only inspection fixed those; final handoff additionally fixed stale
  evidence precedence. **A final broad pass has not been run on the latest source.**
- Resume 3.2 by reviewing the approved contract against code and rerunning focused
  checks. Then run affected regressions across tests 34, 10/15/17/18, shell,
  tests 22/25 projection and canonical placement, build and artifact/ledger checks.
  Evidence records exact prior commands and failure corrections. Check 3.2 only
  after its final verification/ledger/scenario map; then ask continue-or-handoff.
- 3.3 retains broader delayed/error/race/route coverage; 3.4 owns full repository
  tests/build and Phase 1 gate. UI/mutation acknowledgment remains Phase 2.
  Representative successful-ready latency remains **unproven**, owned by 5.1.

## Required context

- Complete [tasks](tasks.md), [proposal](proposal.md), [design](design.md).
- Complete change specs: [renderer](specs/storyboard-renderer-output/spec.md),
  [package](specs/render-package-lifecycle/spec.md), [shell](specs/local-frontend-backend-shell/spec.md).
  Complete shipped [renderer](../../specs/storyboard-renderer-output/spec.md),
  [package](../../specs/render-package-lifecycle/spec.md),
  [numeric](../../specs/numeric-speech-normalization/spec.md),
  [shell](../../specs/local-frontend-backend-shell/spec.md) before dependent work.
- [Partial task 3.2, contracts, RED/GREEN, failures and remaining proof](evidence/phase-1.md#task-32-partial-implementation-and-requested-handoff),
  [approved 3.2 interface](evidence/phase-1.md#task-32-interface-checkpoint--approved),
  [completed 3.1](evidence/phase-1.md#task-31),
  [handoff verification](evidence/phase-1.md#task-32-handoff-verification).
- Retain [2.2 authority](evidence/phase-1.md#task-22),
  [2.3 strict worker policy](evidence/phase-1.md#task-23-worker-read-side-recovery-safety-finding),
  [2.4 discovery](evidence/phase-1.md#task-24), [2.5 admission](evidence/phase-1.md#task-25),
  [2.6 launch](evidence/phase-1.md#task-26) contracts when reviewing changed paths.
- Read/cross-check `src/production-workflow/{bounded-workflow-reads,node-workflow-resource,production-workflow-read-worker,production-workflow-service}.ts`;
  `src/render/{render-inspection,storyboard-renderer-service,production-inspection-worker,production-inspection-readers,node-inspection-executor,production-render-runtime}.ts`;
  backend `start.ts`, `server.ts`, `workflow-projection.ts`; shared contracts;
  frontend `api-client.ts`; all tests 34 and changed route fixtures.
- [Local ledger](integration-ledger.md), [project active/index](../../../planning/integration-ledger.md),
  [archive](../../../planning/integration-ledger-closed.md), relevant PIL-62–64.
  Schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Integration and preservation

Project: **53 Closed / 3 Deferred / 5 In progress / 3 Open**, 64 IDs;
local: **2 In progress / 1 Open**. No Closed/Deferred transition.
ICL-1/PIL-62 and ICL-3/PIL-64 stay In progress for remaining 3.2–3.4 and
5.1–5.4 acceptance; ICL-2/PIL-63 stays Open for 4.1–4.5/5.3–5.4.
No formal blocking change; unrelated acoustic/Deferred owners remain unchanged.

**Do not mutate/import/approve/regenerate or render the live project**
`/mnt/e/Video_Projects/story-of-jesus`. Retain `/tmp/render-readiness-captured/workspace/story-of-jesus`
and `/tmp/readiness-baseline-2/workspace/story-of-jesus`; recapture only after
matching [preservation baseline](evidence/preservation-baseline.json). No approved
live/captured workload was accessed in tasks 3.1–partial 3.2. All current proof
uses disposable fixtures; no live render is authorized. No new dependency,
credential, provider/model, env setting or download.

**Resume:** Clear context → `$openspec-apply-change render-readiness-timeout`.
Resume incomplete **3.2**, reuse approvals, preserve uncommitted changes.
<!-- END-MID-PHASE-HANDOFF:1 -->
