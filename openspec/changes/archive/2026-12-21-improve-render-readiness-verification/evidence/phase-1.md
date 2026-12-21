# Phase 1 — Align readiness deadlines

## Approved phase and interfaces

The operator approved the recorded two-phase plan and Phase 1 interface approach. Phase 1 implements section 1, tasks 1.1–1.3. Tests live under `tests/47_improve-render-readiness-verification/`.

- Renderer, aggregate workflow and render inspection worker use a 1,800,000 ms default. The parent passes the effective numeric `budgetMs` through the trusted worker input and owns cancellation, tool-probe dispatch, and admission through actual worker/process exit. Reply and resource types stay compatible.
- Inspection-bearing stage, package-action and terminal evidence observations use 1,815,000 ms. Full dashboard responses and retries use 1,920,000 ms. Independent Narration, output-only and light reads keep their policies. Scope, evidence retention and action authority continue to be owned by the mounted shell.
- ICL-1 carries the Phase 2 measurement and launch authority obligations. Phase 1 owns deadline wiring, cancellation, setup and shell observation proof for ICL-2 and ICL-3. ICL-4 remains assigned to Phase 2.

## Task 1.1

Behavior, runtime capability. Public RED: `npm test -- tests/47_improve-render-readiness-verification/backend-deadlines.test.ts` failed all four tests. The renderer and both workflow reads settled at the old deadline, and the real worker did not report the injected deadline.

GREEN: `npm test -- tests/47_improve-render-readiness-verification/backend-deadlines.test.ts tests/34_render-readiness-timeout/{inspection-deadline,inspection-worker,discovery-cleanup,inspection-admission,workflow-readiness,default-inspection-wiring}.test.ts` passed 84 tests across 7 files. Loopback and child-output capture required running outside the default sandbox after an initial run hit EPERM and suppressed subprocess output.

- Former cutoff: deterministic renderer preflight stays pending at 300,000 ms and returns ready after two fresh readiness and approval checks.
- Current deadline: full and narrow workflow observations settle at 1,800,000 ms, naming the unfinished check and retaining an independently read package preview state. Default runtime route tests cover both the default and an 800 ms injected policy, preserving prior outputs and logs while the earlier inspection retains admission.
- Worker startup: production worker reports a 1,000 ms inner deadline for a stalled disk read. Default startup and route tests exercise the production executor and trusted override. Application SIGTERM/SIGINT and HTTP abort tests verify cancellation and real exit. Discovery tests verify the five-second maximum, remaining-budget cap, termination/reaping and actionable failure. Worker and local tests cover partial evidence, cleanup and rejection of obsolete ready results.
- Public surfaces: `src/shared/render-read-budgets.ts`, internal `RenderInspectionExecutor.start` payload in `src/render/render-inspection.ts`, and `runInspection` in `src/render/production-inspection-worker.ts`. Existing render and workflow routes use the updated dependency graph.
- ICL-1/PIL-62 and ICL-2/PIL-64 are In progress. Task 1.3 owns setup and final cleanup verification for ICL-2. Tasks 2.3 and 3.1–3.2 own remaining ICL-1 launch authority and workload evidence.

## Task 1.2

Behavior, runtime capability. Public RED: the focused mounted deadline cases failed because the dashboard expired at 12 minutes, terminal evidence expired before 30m 15s and the package-action read did not abort at 30m 15s. The backend constant changed in task 1.1 already gave ordinary Render entry its longer derived budget. Its mounted ready regression also confirmed that Start Render remains disabled while evidence is pending.

GREEN: `npm test -- tests/47_improve-render-readiness-verification/browser-deadlines.frontend.test.tsx tests/46_open-project-before-readiness-checks/workspace-opening.frontend.test.tsx tests/39_recover-render-tracking-across-tabs/terminal-reconciliation.frontend.test.tsx tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx tests/42_bound-workflow-reads-and-preserve-timeout-context/stage-observation.frontend.test.tsx` passed 179 tests in 5 files. After completing the new output fixture's required metadata, `npm run build` and `npm test -- tests/47_improve-render-readiness-verification/browser-deadlines.frontend.test.tsx` passed (2 tests).

- Stage and package readiness: mounted Render stays checking after 315,000 ms and applies fresh ready authority. Review & Publish displays a typed backend deadline, retains output evidence and retries only stage evidence. Saved import/approval retains scoped evidence through a 1,815,000 ms browser deadline and retries only the narrow GET, with no second mutation or dashboard read. Existing mounted tests exercise backend timeout, busy and transport outcomes, exact package authority and superseded scope.
- Full dashboard: mounted entry remains usable past 12 minutes, each retry has a fresh 1,920,000 ms window, and late responses cannot reclaim current navigation or replace readable stage evidence. Ordinary dashboard, action and terminal dashboard reads use the same full budget. The assessment publication observation keeps its separately owned lifetime.
- Terminal and independent reads: terminal evidence remains checking up to 1,815,000 ms and drops the late response, while independent output discovery expires at 5,000 ms and retains prior output. Narration remains at 315,000 ms; light reads retain 30,000 ms.
- Shell surfaces: `src/frontend/App.tsx` registers observations and mounted feedback. `src/frontend/workflow-stage-read.ts`, `read-with-deadline.ts`, `use-package-action.ts` and `use-render-refresh.ts` provide their scoped reads. All use existing routes and shell DTOs. ICL-3/PIL-90 are In progress pending task 1.3's cross-surface verification.

## Task 1.3

Mechanical documentation and focused verification, with no new runtime behavior. A behavior RED would test an existing runtime rule again. A mismatch between documentation and execution would surface in the public startup, tool-discovery, workflow HTTP and mounted browser checks below, plus a review of the documented values and setup links.

- `npm test -- tests/47_improve-render-readiness-verification tests/34_render-readiness-timeout/{default-inspection-wiring,inspection-worker,inspection-deadline,inspection-admission,workflow-readiness,discovery-cleanup,partial-client-failures}.test.ts tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx tests/17_complete-local-render-runtime/production-render-tool-adapters.test.ts tests/39_recover-render-tracking-across-tabs/terminal-reconciliation.frontend.test.tsx tests/42_bound-workflow-reads-and-preserve-timeout-context tests/46_open-project-before-readiness-checks --maxWorkers=2` passed 353 tests across 20 files with local loopback and child output enabled.
- An initial broader run passed 352 of 353 tests. The prior project-entry diagnostic assertion assumed the response proved worker exit. The test now locates the fulfilled dashboard span and permits only the explicitly named inspection cleanup to remain outstanding at response time. Runtime response and cleanup semantics are unchanged.
- Default startup uses isolated temporary projects. The real HTTP disconnect and app shutdown cases prove worker termination and discovery-child reaping. The admission case holds ownership while parent work is unresolved. After settlement, renderer/workflow tests verify a fresh dependency check. Mounted import/approval timeout and retry prove one saved mutation, two narrow reads and no render start. Package and project preservation assertions run on isolated fixtures.
- Tool/disk adapter tests verify actionable HyperFrames, Chrome, FFmpeg, FFprobe, and storage failure. README links the render setup and recovery sections. The setup guide names the operation, browser, probe and independent read limits, describes recovery after disconnect or timeout, and uses a diagnostic client window long enough to capture backend timeout. No new configuration is needed.
- `npm run build && openspec validate improve-render-readiness-verification --strict && git diff --check` passed after the focused test correction.

### Task 1.3 subject-specific closure

| Checklist | ICL-2 / PIL-64 | ICL-3 / PIL-90 |
|---|---|---|
| Implemented | Trusted worker budget, probe cap, cancellation and admission, documented setup and diagnostics | Inspection and dashboard observation deadlines, preserved scope and retry, displayed backend versus browser expiry |
| Reachable | Default backend startup and production worker via renderer and workflow routes, real loopback shutdown/disconnect | Default App mount and stage/package/terminal controls, typed client and default HTTP route contracts |
| Verified | [Task 1.1](#task-11) plus task 1.3 real worker, discovery and focused retry results | [Task 1.2](#task-12) plus task 1.3 mounted and route results |
| Configuration-safe | Existing tool/storage failures and discoverable setup; no new dependencies or settings | Existing server routes and browser timers; no new setup or settings |
| Dependency-complete | Render worker, subprocess probes, cleanup and partial evidence reached by their intended callers | Existing dashboard, workflow, narrow package readiness and independent outputs all reached; no deferred dependencies |
| Current verification | Task 1.3 setup review, tool and runtime lifecycle checks | Task 1.3 scoped mounted retry, evidence retention and action authority checks |

ICL-2/PIL-64 and ICL-3/PIL-90 are Closed. ICL-1/PIL-62 remains in progress for independent launch authority and actual workload proof in tasks 2.3 and 3.1–3.2. ICL-4/PIL-91 remains open for pass-local preparation and worker validation in tasks 2.1–2.3 and 3.1–3.2.

## Pending full-suite check

State: resolved. The operator reported the full suite and the build passed. Branch, HEAD, tracked diff and both untracked test digests matched the corrected inputs below. The operator reported pass status without counts. See the [Phase 1 gate](#phase-gate).

The initial operator suite reported one failing file, with 4,210 tests passed, 2 failed and 8 skipped. A focused reproduction in `tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx` identified the Source removal and saved Script edit dashboard refreshes. Both advanced the clock using the inspection-stage budget, before the full dashboard deadline. The tests now check the dashboard budget at its boundary and use the independent Narration budget for the approval-destination timeout. Production code did not change.

`npm test -- tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/42_bound-workflow-reads-and-preserve-timeout-context/stage-observation.frontend.test.tsx tests/46_open-project-before-readiness-checks/workspace-opening.frontend.test.tsx --maxWorkers=2` passed 51 tests across three files on the corrected workspace. `npm run build && openspec validate improve-render-readiness-verification --strict && git diff --check` also passed before the operator's corrected full-suite run.

- Working directory: `/home/miika/GitHub/video_creator`. Use Node 22 or newer and allow local loopback listeners and child-process output. No environment overrides or opt-in sample/render test switches are required.
- Run `npm test -- --maxWorkers=2`, then `npm run build` if the suite passes. Record each pass/fail status and available test counts. On failure, include the relevant output.
- HEAD: `822e63f05d181ae20ab1a5257a7776b0d1466a56`.
- Tracked test-affecting diff SHA-256: `b571152cb1d094b9aa8df5383975c55dc021938e7a42c9495ed9b9f2e7968874` from `git diff --binary HEAD -- src tests package.json package-lock.json tsconfig.json vite.config.ts vitest.config.ts .nvmrc scripts | sha256sum`. The failed run used the previous digest `dc1ae4cbd15d09c8d79129890e92f285cb0b43a717345c1433e843e645a01dfc`.
- Untracked test SHA-256 in `tests/47_improve-render-readiness-verification/`: `backend-deadlines.test.ts` `008f9e3cf29c6fc32ee7c001c64ca7f4762b1e9c2cd1f806d130df2cc5953fc8` and `browser-deadlines.frontend.test.tsx` `e270f495e22cd382744a58630a9c6bf5565cbfad4f680c3855b47b8bab9ccefd`.

## Phase gate

Passed. The operator confirmed `npm test -- --maxWorkers=2` and the subsequent `npm run build` on the [matched workspace](#pending-full-suite-check). Agent-run `openspec validate improve-render-readiness-verification --strict` and `git diff --check` passed. Tasks [1.1](#task-11), [1.2](#task-12), and [1.3](#task-13) are verified and checked.

### Public surfaces and integration audit

| Surface | Phase 1 contract |
|---|---|
| Startup and worker | `createLocalShellServerDependencies` in `src/backend/start.ts` shares the trusted inspection policy with the production renderer and workflow. `createProductionRenderRuntime` in `src/render/production-render-runtime.ts` installs `createProductionInspectionExecutor` by default. `RenderInspectionExecutor.start` takes `{ projectId, budgetMs, domainOnly? }`. The Node executor adds trusted configuration and the production worker passes `budgetMs` into `beginRenderInspection`. The parent's cancellation and timer own the outer operation, including startup, and bound a later-starting worker. |
| Renderer and aggregate workflow | `renderInspectionBudgetMs` in `src/shared/render-read-budgets.ts` is `1_800_000`. Direct preflight, package inspection and aggregate resources use the shared default. The parent keeps inspection admission until worker exit and tracked parent reads settle. Partial evidence retains independently settled outcomes. Retries take a fresh observation. |
| Registered reads | `GET /api/projects/:projectId`, `GET /api/projects/:projectId/render/preflight`, `GET /api/projects/:projectId/production-workflow` with optional `includeRender=true` and `packageTaskId`, and `GET /api/projects/:projectId/production-workflow/package-readiness` with optional `packageTaskId` use the existing typed shell client and route registrations. Narrow package retry uses the last of these routes. Render and Review & Publish use the combined workflow read. Terminal output-only discovery remains independent. |
| Shell observation | In `src/frontend/read-with-deadline.ts`, `inspectionWorkflowReadBudgetMs` is `1_815_000`, `fullDashboardReadBudgetMs` is `1_920_000`, `narrationStageReadBudgetMs` is `315_000`, and `lightWorkflowReadBudgetMs` is `30_000`. In `src/frontend/App.tsx`, `outputRefreshBudgetMs` is `5_000`. The mounted shell and package hook use these under their existing project, stage, attempt and task ownership. Dashboard reconciliation remains independently owned during narrow retry. |
| Outcome discriminants | Phase 1 adds `budgetMs` to an internal worker input and no persisted schema or public DTO fields. Existing inspection issue codes remain `inspection-timeout`, `inspection-busy`, `inspection-cancelled`, `inspection-check-failed`; retry is `retry-readiness-check`. Stage resource states remain `available`, `blocked`, `empty`, `unavailable`. Browser expiry remains separate through `ReadDeadlineError`; package refresh feedback uses local `browser-deadline`. Terminal refresh preserves the backend code and available check, elapsed and budget metadata. |
| Launch and mutation | Saved acknowledgment and dashboard success alone do not authorize Start Render. Read-only inspection has no implicit regeneration, mutation replay or completed readiness cache. Current package/member, upstream and approval authority and the independent enqueue/pre-command validations remain required. Real workload and launch revalidation proof remains owned by Phase 2. |

- No Phase 1 divergence from the coordinated-budget design. Full dashboards use the dashboard deadline, including terminal dashboard and package reconciliation, while assessment publication keeps its own enclosing observation lifetime.
- No declared blocking changes and no consumed phase dependency surface requiring deferral. Default startup, typed route registration, worker adapter, frontend mount and reads, setup and diagnostics were checked. No new environment variable, provider, credential, port, binary, storage setup or migration was introduced. The existing pinned HyperFrames CLI, Chrome/Chromium, FFmpeg/FFprobe and project storage retain actionable failure and [discoverable setup](../../../../docs/render-package.md#local-render-runtime-setup). `toolDiscoveryBudgetMs` in `src/render/node-tool-discovery.ts` remains `5_000`, bounded by remaining inspection time and verified with real subprocess cleanup.
- The [project index](../../../../planning/integration-ledger.md#record-index) has 86 Closed, 3 Deferred, 1 In progress and 1 Open. The [change ledger](../integration-ledger.md) has 2 Closed, 1 In progress and 1 Open. ICL-2/PIL-64 and ICL-3/PIL-90 have the [subject-specific closure checks](#task-13-subject-specific-closure) and archived project blocks with reciprocal links. No deferred record is consumed by this phase.
- ICL-1/PIL-62 carries only its remaining authority and workload obligations to tasks 2.3 and 3.1–3.2. The completed phase's deadline and route capability is verified. ICL-4/PIL-91 remains open for task 2.1 baseline, task 2.2 pass-local implementation, task 2.3 real worker integration and tasks 3.1–3.2 measurement and audit.

## Superseded handoff Phase 1

Historical Phase 1 handoff recorded after Section 1. The final verification in Phase 2 supersedes its resume instructions.

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
# ↳ Phase 1 Handoff — Section 1 complete

**Change/schema/branch:** `improve-render-readiness-verification` / `spec-driven` / `improve-render-readiness-verification`\
**Progress:** 3/8 tasks complete · Phase 1: 3/3\
**Gate:** Operator confirmed full suite and build pass. Agent strict spec and whitespace checks passed. [Exact commands and audit](phase-1.md#phase-gate)\
**Build check:** `npm run build`\
**Test directory:** `tests/47_improve-render-readiness-verification/`

**Decisions carried forward**

- The renderer, render inspection worker and aggregate production workflow use `renderInspectionBudgetMs = 1_800_000`. The real worker receives the effective finite `budgetMs` through trusted startup input. The parent owns the outer deadline, cancellation, probe execution and admission through actual cleanup. Discovery is capped at `5_000` ms per subprocess and by remaining operation time.
- Inspection-bearing browser evidence uses `1_815_000` ms and full dashboards and retries use `1_920_000` ms. Independent Narration, light entry/stage reads, and terminal output-only discovery use `315_000`, `30_000`, and `5_000` ms respectively. The assessment publication observation retains its enclosing lifetime.
- Successful replies and durable worker/process settlement are distinct. A retry rechecks current evidence. Preserve typed partial outcomes and independently readable evidence while domain readiness is unavailable.
- Keep both fresh renderer validation passes and final review/source and activation barriers. Enqueue and command invocation still require independent current member, upstream and exact approval authority. The package-request worker owns its own read graph. Both workers must derive preparation within their own current pacing pass.

**Patterns established**

- Scope selection and request generations gate publication. Package-action readiness retry repeats only the narrow GET. A saved mutation or successful dashboard observation cannot establish readiness.
- Preserve the distinct backend inspection codes, the browser deadline, and the scoped recovery path. Send only serializable trusted policy to the worker. Use deterministic clocks or short injected policies to verify expiry through public runtime boundaries.

**Approved contract sketches used by later phases**

- [Approved Phase 1 interfaces](phase-1.md#approved-phase-and-interfaces) and [public surface audit](phase-1.md#public-surfaces-and-integration-audit) record the internal worker payload, route keys, timeout values, outcome discriminants and ownership.

**Design divergence:** None in Phase 1.

**Next phase covers:** Sections 2–3, pronunciation preparation reuse and full workflow measurement and verification. Next task **2.1** characterizes full reference resolution, reconstructed envelope identities, source and boundary validation and typed outcomes for multiple refined boundaries. Capture pass-scoped counts and both blocked and approved-ready default-runtime baselines before changing the algorithm.

**Focused checks for next phase**

- `npm test -- tests/47_improve-render-readiness-verification/backend-deadlines.test.ts tests/34_render-readiness-timeout/{inspection-worker,workflow-readiness,default-inspection-wiring}.test.ts --maxWorkers=2` exercises the Phase 1 baseline through default startup, real workers and workflow routes. Run with loopback and child-process execution available.

**Required context**

- [Phase plan and tasks](../tasks.md) and [proposal](../proposal.md) define Phase 2 scope.
- [Design decisions](../design.md#decisions) define preparation lifetime, freshness barriers and the measurements.
- Read the complete [production timeline](../specs/production-timeline/spec.md), [renderer output](../specs/storyboard-renderer-output/spec.md) and [local shell](../specs/local-frontend-backend-shell/spec.md) change specs for pass-local reconstruction, exact ready authority and bounded observation.
- [Phase 1 public surfaces and integration audit](phase-1.md#public-surfaces-and-integration-audit) records the still-binding worker and route contracts and budget scope.

**Supporting evidence**

- [Task 1.1](phase-1.md#task-11) proves backend deadlines and real worker handling. [Task 1.2](phase-1.md#task-12) proves mounted browser deadlines, authority and retry. [Task 1.3](phase-1.md#task-13) verifies setup and runtime cleanup.
- [Full gate and corrected workspace proof](phase-1.md#phase-gate) records the operator pass. The [pending-check history](phase-1.md#pending-full-suite-check) retains the two corrected dashboard test failures.

**Integration closure status:** Project index has 86 Closed, 3 Deferred, 1 In progress and 1 Open. This change has 2 Closed, 1 In progress and 1 Open. ICL-2/PIL-64 and ICL-3/PIL-90 are closed. ICL-1/PIL-62 carries independent launch and workload proof to tasks 2.3 and 3.1–3.2. ICL-4/PIL-91 carries pass-local preparation and both worker paths to tasks 2.1–2.3 and 3.1–3.2. No project deferral is consumed. [Change ledger](../integration-ledger.md) and [project index](../../../../planning/integration-ledger.md#record-index).

**Resume:** Clear context, then run `/opsx:apply improve-render-readiness-verification`.
<!-- END-HISTORICAL-PHASE-HANDOFF:1 -->
