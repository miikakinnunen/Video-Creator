<!-- PHASE-HANDOFF:1 -->
# Phase 1 Handoff — Section 1 complete

**Change/schema/branch:** `bound-workflow-reads-and-preserve-timeout-context` / `spec-driven` / `bound-workflow-reads-and-preserve-timeout-context`  
**Progress:** 3/8 overall · 3/3 in Phase 1  
**Gate:** Operator-reported full suite and build passed. [Phase gate evidence](evidence/phase-1.md#phase-gate)  
**Build check:** `npm run build`  
**Test directory:** `tests/42_bound-workflow-reads-and-preserve-timeout-context/`

**Decisions carried forward**

- The browser read policy uses a 750 ms feedback delay, a 30 s light read budget, and a 315 s inspection-scale budget at the default server setting. Dashboard, readiness fallback, and Render/Review & Publish use the inspection-scale budget.
- Let Storyboard settle its own resource deadlines so independent evidence survives. Preserve typed HTTP details and cancellation. Keep delayed status, results, freshness, and cleanup bound to each read's owning selection.
- Keep existing render tracking, readiness, and exact-output observer contracts. The [public surface sweep](evidence/phase-1.md#public-surface-sweep) records the approved signatures, error classes, and Storyboard result shapes.

**Design divergence:** None within Section 1.

**Next phase covers:** Sections 2–3, Project opening and stage recovery, then Reconciliation and verification. Next is task 2.1, bounded dashboard reads for project opening and post-creation opening.

**Focused checks for the next phase**

- `npm test -- tests/42_bound-workflow-reads-and-preserve-timeout-context tests/08_local-frontend-backend-shell --maxWorkers=2` exercises the boundary contracts and mounted shell.
- `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/41_acknowledge-editorial-and-source-saves --maxWorkers=2` exercises canonical projection and action reconciliation.

**Required context**

- [Task plan](tasks.md) and [design decisions](design.md#decisions) define the phase scope and recovery rules.
- [Complete delta spec](specs/local-frontend-backend-shell/spec.md) defines all affected shell scenarios.
- [Approved Phase 1 interfaces](evidence/phase-1.md#approved-phase-and-interfaces) and [public surface sweep](evidence/phase-1.md#public-surface-sweep) define the carried contracts.
- [Change-local integration ledger](integration-ledger.md) and [project index](../../../planning/integration-ledger.md#record-index) track the remaining runtime wiring and proof.

**Supporting evidence:** [Deadline boundary](evidence/phase-1.md#task-11), [transport boundary](evidence/phase-1.md#task-12), [stage dispatcher and Storyboard resources](evidence/phase-1.md#task-13), and [integration audit](evidence/phase-1.md#integration-audit).

**Integration closure status:** Project index has 77 Closed, 3 unrelated Deferred, and 2 In progress. The two local records remain In progress. [ICL-1 / PIL-81](integration-ledger.md#icl-1) is owned by tasks 2.1, 2.2, 3.1, and 3.3. [ICL-2 / PIL-82](integration-ledger.md#icl-2) is owned by tasks 2.1, 2.2, and 3.1–3.3.

**Resume:** Start a fresh context and run `/opsx:apply bound-workflow-reads-and-preserve-timeout-context`.
<!-- END-PHASE-HANDOFF:1 -->
