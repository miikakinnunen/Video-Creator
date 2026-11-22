<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 mid-phase handoff after task 4.4

The user chose to stop at the task checkpoint and resume in a fresh session because of the context already used.

- **Change/schema/branch** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery-2
- **Scope and progress** Phase 2, Sections 3–4, **10/11**. Overall **16/25**.
- **Last completed task** 4.4, reviewed generation and read-only currentness.
- **Next task** 4.5, unchanged-audio pause omission. Start here in the fresh session. Phase 3 follows the completed Phase 2 gate in a separate run.
- **Test directory** `tests/35_improve-acoustic-boundary-recovery/`
- **Build check** `npm run build`, carried from the [approved selection](evidence/phase-1.md#approved-scope-and-interfaces).

## Verified boundary

- [Task 4.4 completion](evidence/phase-2.md#task-44-completion) maps the public behavior to its RED, focused and runtime evidence. Full regression `npm test -- --maxWorkers=2` with local subprocess/socket access exited 0 with **3,705 passed and 8 existing skips**. Build and strict OpenSpec validation passed.
- Re-run before editing: `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/reviewed-readiness.test.ts tests/35_improve-acoustic-boundary-recovery/recovery-v2-contract.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=2` → 3 files and 102 tests passed.
- [Default runtime probe](evidence/task-44-reviewed-runtime-smoke.mts) verified one reviewed and ten automatic boundaries, pause tuning with six model-double calls total, two publication rollbacks, approved package/worker readiness, independent blocking at enqueue and pre-command, zero render commands and 17 immutable frozen members. Listening and render tools were controlled. Actual listening/render proof remains 6.2–6.3.
- Aggregate producer/package fixture budgets are user-approved and independent of the 60-second inspection and five-second discovery budgets. Use normal escalation for real local socket/subprocess fixtures and run the runtime probe separately from the full suite. [Execution evidence](evidence/phase-2.md#task-44-resume-verification--2026-11-22).

## Carried decisions and public seams

- Phase 2 uses its [approved interfaces](evidence/phase-2.md#approved-scope-and-interfaces), [recovery revision](recovery-policy-revision.md) and [persistence approval](evidence/boundary-review-persistence-plan.md). No batching or delegation. Maintain the user's continuation checkpoint after every task.
- Runtime pacing is **5/5** via `productionScenePacingPolicy`, decision evidence **4/5**, review history **2**, policy `boundary-recovery-v2`, worker measurements **2/3**, and current reconciliation **3/4** with literal supported history. Legacy pure planners remain 3/3 by default. Current timing is required with explicit cached-caption refresh, export and timeline regeneration guidance. [Approved timing decision](evidence/task-44-strict-compatibility-plan.md#approved-decision--2026-11-10).
- Verified/reviewed total silence counts natural silence, verified editorial intervals and only the policy shortfall. Persisted fields retain their literal meanings. [Accounting decision](evidence/task-44-editorial-accounting-plan.md).
- `recovery-pacing.ts`, `recovery-pacing-reader.ts`, `scene-silence-planner.ts`, `scene-pacing-planner.ts` and `review-aware-pacing-contract.ts` own automatic-first, current reviewed outcomes, independent native replay and the staged omitted outcome. Current native/coverage/clock consumers still reject omitted outcomes. Task 4.5 implements runtime omission and mixed outcome support.
- `paced-timeline-generation.ts` and the backend/worker runtime graphs validate actual saved review bytes and sources, retain two fresh passes/final authority barriers and independently gate enqueue/launch. They share detached preparation and same-pass work only. No inference or recovery writes occur during inspection. Saving a review alone activates no successor.
- Human listening can replace only missing speech-edge model proof for already eligible cuts. `previewPairId` authorizes confirmation and `previewId` selects audio. Retain all strict/PCM/crop/ownership/sample limits in the original and revised policy. The original “looks.” → “Schrödinger” feasibility result and 489 ms run remain inconclusive. [Feasibility evidence](evidence/feasibility-report.md).

## Required context and supporting evidence

- Complete [tasks](tasks.md), [proposal](proposal.md), [design](design.md), [approved recovery revision](recovery-policy-revision.md), both complete change specs [timeline](specs/production-timeline/spec.md) and [shell](specs/local-frontend-backend-shell/spec.md), and canonical [timeline](../../specs/production-timeline/spec.md) and [shell](../../specs/local-frontend-backend-shell/spec.md).
- Complete [V2 contracts](evidence/recovery-contracts-v2.md), [preview contract](evidence/boundary-preview-contract.md), [persistence plan](evidence/boundary-review-persistence-plan.md), historical [contracts](evidence/recovery-contracts.md) sections History and storage authority and Portable validation boundary, and the [public contract audit](evidence/phase-1-public-contract-audit.md), interpreted through the approved V2/current-timing decisions.
- [4.4 completion](evidence/phase-2.md#task-44-completion), [4.3 runtime](evidence/phase-2.md#task-43-completion) and [4.2 storage](evidence/phase-2.md#task-42-completion). For real-audio claims also read the [original policy](evidence/contextual-policy.md), [policy data](evidence/contextual-policy.json), [feasibility report](evidence/feasibility-report.md) and [original measures](evidence/task-35-primary-measurements.json).

## Integration state

[Project index](../../../planning/integration-ledger.md) and [archive](../../../planning/integration-ledger-closed.md) have 64 IDs, 56 Closed, 3 Deferred and 5 In progress. The [local ledger](integration-ledger.md) has 5 In progress and 1 Open. PIL-45–49 links and statuses agree. ICL-1/2/5 retain 4.5 and Section 6 acceptance. ICL-3 owns 6.1 setup, ICL-4 owns 5.1–5.4 mounted UI, and ICL-6 owns 6.4 canonical audit. No declared blocking change or new configuration.

**Resume:** `$openspec-apply-change improve-acoustic-boundary-recovery` on the approved `-2` branch.
<!-- END-MID-PHASE-HANDOFF:2 -->
