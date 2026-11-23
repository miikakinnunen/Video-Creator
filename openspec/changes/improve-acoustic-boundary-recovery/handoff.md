<!-- PHASE-HANDOFF:2 -->
# Phase 2 handoff after task 4.5

- **Change/schema/branch** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery-2
- **Scope and progress** Phase 2 complete, Sections 3–4, **11/11**. Overall **17/25**.
- **Gate** Full suite passed on the user's manual rerun. Build and strict OpenSpec validation passed. [Executed gate](evidence/phase-2.md#phase-2-gate).
- **Build check** `npm run build`, carried from the [approved selection](evidence/phase-1.md#approved-scope-and-interfaces).
- **Test directory** `tests/35_improve-acoustic-boundary-recovery/`
- **Next phase** Phase 3, Sections 5–6. Begin with task 5.1, mounted optional transition review, after the Phase 3 interface checkpoint.

## Carried decisions and public seams

- [Approved Phase 2 interfaces](evidence/phase-2.md#approved-scope-and-interfaces) and the [Phase 1 public contract audit](evidence/phase-1-public-contract-audit.md) retain their relevance under the approved recovery and timing decisions.

- Runtime pacing is **5/5** via `productionScenePacingPolicy`, decision evidence **4/5**, review history **2**, policy `boundary-recovery-v2`, worker measurements **2/3**, and current reconciliation **3/4** with literal supported history. Legacy pure planners remain 3/3 by default. Current timing is required with explicit cached-caption refresh, export and timeline regeneration guidance. [Approved timing decision](evidence/task-44-strict-compatibility-plan.md#approved-decision--2026-11-10).
- Automatic verification takes precedence. Only a current eligible confirmed candidate supplies reviewed authority. A source-valid omitted pause preserves narration, adds zero frames and switches visuals at the midpoint of original mapped word edges. `pacing.boundaries[].recovery` supplies exact outcome, target, binding and omitted reason. Subtract preserved approved editorial duration and verified natural silence from the policy target when computing the remaining verified/reviewed top-up. Explicit editorial placement without safe authority returns `invalid-span-order` with the requested `spanId` and both scene IDs and retains the previous ready timeline. [Approved accounting](evidence/task-44-editorial-accounting-plan.md). [Approved placement rule and executed proof](evidence/phase-2.md#task-45-runtime-verification).
- Human listening can replace only missing speech-edge model proof for an eligible cut. `previewPairId` authorizes confirmation and `previewId` selects audio. Saving acknowledges current binding/revision and activates no successor. Retain strict/native/crop/ownership/sample limits. The original “looks.” → “Schrödinger” feasibility result and 489 ms quiet run remain inconclusive. [Feasibility evidence](evidence/feasibility-report.md).
- Mapped caption and visual clocks are separate from audio ranges. One uncut source range can cover multiple scene links. Actual source bytes and consumed saved-review authority remain freshness inputs, with two fresh passes, final barriers, and independent enqueue/launch validation. Readiness performs no inference, review writes or recovery. Existing inspection/discovery timing remains 60/5 seconds.
- The approved recovery revision and editorial accounting/placement clarifications are reflected in the current spec and implementation. [Complete value sets, routes, conventions and integration audit](evidence/phase-2.md#phase-2-public-surface-and-integration-audit).

## Required context and supporting evidence

- Complete [tasks](tasks.md), [proposal](proposal.md), [design](design.md), [approved recovery revision](recovery-policy-revision.md), both complete change specs [timeline](specs/production-timeline/spec.md) and [shell](specs/local-frontend-backend-shell/spec.md), and canonical [timeline](../../specs/production-timeline/spec.md) and [shell](../../specs/local-frontend-backend-shell/spec.md).
- Complete [Phase 2 public-surface audit](evidence/phase-2.md#phase-2-public-surface-and-integration-audit), [V2 contracts](evidence/recovery-contracts-v2.md), [preview contract](evidence/boundary-preview-contract.md), [persistence plan](evidence/boundary-review-persistence-plan.md), and historical [contracts](evidence/recovery-contracts.md) sections History and storage authority and Portable validation boundary, interpreted through current approved V2 and timing decisions.
- [4.5 runtime](evidence/phase-2.md#task-45-runtime-verification), [4.4 reviewed currentness](evidence/phase-2.md#task-44-completion), [4.3 public runtime and independent reader](evidence/phase-2.md#task-43-completion) and [4.2 storage](evidence/phase-2.md#task-42-completion). For actual-audio claims read the [original policy](evidence/contextual-policy.md), [policy data](evidence/contextual-policy.json), [feasibility report](evidence/feasibility-report.md) and [measures](evidence/task-35-primary-measurements.json).

## Focused check for resumption

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/reviewed-readiness.test.ts tests/35_improve-acoustic-boundary-recovery/recovery-v2-contract.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=2`

## Integration state

[Project index](../../../planning/integration-ledger.md) and [archive](../../../planning/integration-ledger-closed.md) have 64 IDs, 56 Closed, 3 Deferred and 5 In progress. The [local ledger](integration-ledger.md) has 5 In progress and 1 Open. PIL-45–49 links and statuses agree. ICL-3/PIL-47 owns 6.1 setup. ICL-4/PIL-48 owns 5.1–5.4 mounted review. ICL-1/2/5 and PIL-45/46/49 retain 6.2–6.4 acceptance, and ICL-6 owns 6.4 canonical closure. Neither the controlled mixed omission smoke nor the previously simulated saved review constitute actual listening or render evidence. The project deferrals concern unrelated handoff/screenshot/video scope. No declared blocking change or new configuration. Reuse the user's checkpoint after each completed task.

**Resume:** Clear context, then run `$openspec-apply-change improve-acoustic-boundary-recovery` on the approved `-2` branch.
<!-- END-PHASE-HANDOFF:2 -->
