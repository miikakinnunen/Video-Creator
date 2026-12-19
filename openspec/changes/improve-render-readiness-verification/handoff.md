<!-- PHASE-HANDOFF:1 -->
# ↳ Phase 1 Handoff — Section 1 complete

**Change/schema/branch:** `improve-render-readiness-verification` / `spec-driven` / `improve-render-readiness-verification`  
**Progress:** 3/8 tasks complete · Phase 1: 3/3  
**Gate:** Operator confirmed full suite and build pass. Agent strict spec and whitespace checks passed. [Exact commands and audit](evidence/phase-1.md#phase-gate)  
**Build check:** `npm run build`  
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

- [Approved Phase 1 interfaces](evidence/phase-1.md#approved-phase-and-interfaces) and [public surface audit](evidence/phase-1.md#public-surfaces-and-integration-audit) record the internal worker payload, route keys, timeout values, outcome discriminants and ownership.

**Design divergence:** None in Phase 1.

**Next phase covers:** Sections 2–3, pronunciation preparation reuse and full workflow measurement and verification. Next task **2.1** characterizes full reference resolution, reconstructed envelope identities, source and boundary validation and typed outcomes for multiple refined boundaries. Capture pass-scoped counts and both blocked and approved-ready default-runtime baselines before changing the algorithm.

**Focused checks for next phase**

- `npm test -- tests/47_improve-render-readiness-verification/backend-deadlines.test.ts tests/34_render-readiness-timeout/{inspection-worker,workflow-readiness,default-inspection-wiring}.test.ts --maxWorkers=2` exercises the Phase 1 baseline through default startup, real workers and workflow routes. Run with loopback and child-process execution available.

**Required context**

- [Phase plan and tasks](tasks.md) and [proposal](proposal.md) define Phase 2 scope.
- [Design decisions](design.md#decisions) define preparation lifetime, freshness barriers and the measurements.
- Read the complete [production timeline](specs/production-timeline/spec.md), [renderer output](specs/storyboard-renderer-output/spec.md) and [local shell](specs/local-frontend-backend-shell/spec.md) change specs for pass-local reconstruction, exact ready authority and bounded observation.
- [Phase 1 public surfaces and integration audit](evidence/phase-1.md#public-surfaces-and-integration-audit) records the still-binding worker and route contracts and budget scope.

**Supporting evidence**

- [Task 1.1](evidence/phase-1.md#task-11) proves backend deadlines and real worker handling. [Task 1.2](evidence/phase-1.md#task-12) proves mounted browser deadlines, authority and retry. [Task 1.3](evidence/phase-1.md#task-13) verifies setup and runtime cleanup.
- [Full gate and corrected workspace proof](evidence/phase-1.md#phase-gate) records the operator pass. The [pending-check history](evidence/phase-1.md#pending-full-suite-check) retains the two corrected dashboard test failures.

**Integration closure status:** Project index has 86 Closed, 3 Deferred, 1 In progress and 1 Open. This change has 2 Closed, 1 In progress and 1 Open. ICL-2/PIL-64 and ICL-3/PIL-90 are closed. ICL-1/PIL-62 carries independent launch and workload proof to tasks 2.3 and 3.1–3.2. ICL-4/PIL-91 carries pass-local preparation and both worker paths to tasks 2.1–2.3 and 3.1–3.2. No project deferral is consumed. [Change ledger](integration-ledger.md) and [project index](../../../planning/integration-ledger.md#record-index).

**Resume:** Clear context, then run `/opsx:apply improve-render-readiness-verification`.
<!-- END-PHASE-HANDOFF:1 -->
