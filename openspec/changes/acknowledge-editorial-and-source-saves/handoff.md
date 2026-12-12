<!-- PHASE-HANDOFF:1 -->
# ↳ Phase 1 Handoff — Sections 1–2 complete

**Change/schema/branch:** acknowledge-editorial-and-source-saves · spec-driven · acknowledge-editorial-and-source-saves  
**Progress:** 5/10 · Phase 1: 5/5  
**Gate:** Full suite and build passed, operator-reported. [Exact commands and workspace](evidence/phase-1.md#phase-gate)  
**Build check:** `npm run build`  
**Test directory:** `tests/41_acknowledge-editorial-and-source-saves/`

**Decisions carried forward**

- `useWorkflowAction` in [the shell action module](../../../src/frontend/use-workflow-action.ts#L37) owns write admission and session feedback. Route Phase 2's covered controls through its `run(target, write)` using the exact submitted target.
- `refreshActionWorkflow` in [App](../../../src/frontend/App.tsx#L513) owns current dashboard and stage observations. The `Refresh status` control uses only reads. Keep generic refresh and package action paths for their existing callers.
- [The capture route](../../../src/backend/server.ts#L327) returns the existing `{ result, workflow }` shape from persisted capture state and canonical readiness.

**Patterns established**

- Publish a confirmed outcome before dependent reads. Keep uncertainty until exact current readback is available and preserve explicit tab selection.
- Preserve Script drafts on rejection. Keep generated confirmation and attachment recovery alongside the independent approval acknowledgment.
- Pause for the operator's decision between sections, as approved.

**Approved contract sketches**

- [Exact Phase 1 public contracts](evidence/phase-1.md#phase-1-public-contracts) includes the mutation targets, action/read/readback status sets, observed approval identity, capture envelope, and guard ownership.

**Design details**

- The active editorial read adds optional approval version and hash on current approval summaries. The source DTO mapper omits missing titles consistently in capture and ordinary reads. [Public contract and compatibility details](evidence/phase-1.md#phase-1-public-contracts)

**Next phase covers**

- Sections 3–4, operator controls and integration verification. Task 3.1 connects inline Script field saves to shell action state, preserves submitted drafts on rejection, checks the exact field and value after unknown results, and extends mounted refresh-failure and request-count coverage.

**Focused checks for next phase**

- `npm test -- tests/41_acknowledge-editorial-and-source-saves tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/36_import-generated-storyboard-images/generated-review-ui.test.tsx` checks the current contracts, shell reconciliation, and generated review.

**Required context**

- [Task and phase plan](tasks.md) and [design decisions](design.md#decisions) define which controls take the action path and the exact recovery behavior.
- [Complete capability delta spec](specs/local-frontend-backend-shell/spec.md) defines acceptance.
- [Phase 1 public contracts](evidence/phase-1.md#phase-1-public-contracts) defines the surfaces Phase 2 wires.
- [Change integration ledger](integration-ledger.md) and [Phase 1 integration audit](evidence/phase-1.md#phase-1-integration-audit) establish the carried ownership.

**Supporting evidence**

- [Capture route](evidence/phase-1.md#task-12) verified a persisted capture response while independent readers fail.
- [Shell read outcomes](evidence/phase-1.md#task-22) and [target readback](evidence/phase-1.md#task-23) verify downstream read recovery at the boundary, with normal controls assigned to Phase 2.
- [Phase gate](evidence/phase-1.md#phase-gate) records the passing operator checks on the matching workspace.

**Integration closure status:** Project index has 75 Closed, 3 Deferred, and 2 In progress. The two change-local records are In progress. [PIL-79/ICL-1](integration-ledger.md#icl-1) carries mounted capture feedback and recovery to tasks 3.3 and 4.1. [PIL-80/ICL-2](integration-ledger.md#icl-2) carries operator wiring to tasks 3.1–3.3 and final verification to Section 4.

**Resume:** Clear context, then run `/opsx:apply acknowledge-editorial-and-source-saves`.
<!-- END-PHASE-HANDOFF:1 -->
