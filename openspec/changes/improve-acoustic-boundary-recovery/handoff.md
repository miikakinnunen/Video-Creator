<!-- MID-PHASE-HANDOFF:3 -->
# Phase 3 handoff after Section 5

**Change / schema / branch** `improve-acoustic-boundary-recovery` / `spec-driven` / `improve-acoustic-boundary-recovery-2`

**Trigger** Section 5 completed. The recommended next session is a fresh resume for the remaining setup, actual audio, rendering and audit work. The Section 6 continuation decision is pending. [Boundary assessment](evidence/phase-3.md#section-5-completion-boundary).

**Progress** 21/25 overall, Phase 3 at 4/8. Tasks 5.1–5.4 are in the working tree based on `67a20db`.

**Completed section** 5. Narration review and diagnostic presentation.

**Next section** 6. End-to-end verification and integration closure.

**Last completed task** 5.4, prerequisite recovery and package progression. [Task proof](evidence/phase-3.md#task-54)

**Next task** 6.1, automatic-first recovery documentation and pinned acoustic runtime setup, including actionable dependency, cache and storage failures. [Task checklist](tasks.md) · [approved recovery policy](recovery-policy-revision.md).

**Scope and approvals** Continue Phase 3, Sections 5–6, under the [approved Phase 3 scope and interfaces](evidence/phase-3.md#approved-scope-and-interfaces). Keep the user’s checkpoint after each completed task. Start a new interface checkpoint only if the approach materially changes. The user offered to run extensive gates manually if appropriate.

**Test directory** `tests/35_improve-acoustic-boundary-recovery/`

**Build check** `npm run build`. [Approved selection](evidence/phase-1.md#approved-scope-and-interfaces)

## Focused check for resumption

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/{narration-progression.test.tsx,boundary-review-runtime.test.ts} tests/13_production-narration-timeline/narration-operator-workflow.test.tsx --maxWorkers=2`

The [task proof](evidence/phase-3.md#task-54) records 529 focused passes, the 390 px Chrome check, worker package readiness after restart and the build. The Phase 3 gate is pending.

## Public surfaces and carried decisions

- Narration uses typed current timing and pacing issues to select approval, audio, timing, pronunciation, and timeline recovery. The `alignmentRecovery` hint selects the existing cache-only timing action for a validated old numeric-bound alignment. Stale exports and saved listening history remain separate from a verified successor. A coherent omitted-pause successor can advance to the existing single combined Render/Outputs inspection. [Task 5.4 proof](evidence/phase-3.md#task-54).

- A review save or revoke acknowledges its exact project, boundary, binding, decision and revision independently of one abortable Narration preview read. The saved action acquires no timeline or package authority. Older GET or mutation revisions and obsolete project/source/preview responses cannot replace current state. A reread of a saved current decision can offer explicit generation for its omitted pause. Package guidance stays gated until the applicable successor is verified. [Task 5.3 proof](evidence/phase-3.md#task-53).

- `ShellNarrationStageDto.pacing.boundaryOutcomes` projects source-bound schema-5 measurements from current ready timelines. Omitted outcomes expose the exact reason and zero added silence. Automatic/reviewed outcomes expose native verified natural silence and actual inserted duration. `lastExportedAt` reports recorded source export history separately. `ProductionTimelineIssue` and `ShellNarrationIssueDto` carry precise boundary and diagnostic metadata through existing routes. The Narration tab deduplicates by diagnostic identity across action, stage and preview data. The 489 ms observation remains diagnostic. [Task 5.2 proof](evidence/phase-3.md#task-52).

- `ShellNarrationStageDto.pacing.reviewTransitions` projects boundary ID, source binding hash and both word owners from schema-5 reviewed outcomes and `review-unconfirmed` omissions. `readStage` uses existing timeline readiness. The mounted Narration panel fetches candidates and playback only when the operator opens review. It uses the existing `BoundaryReviewClient`, verifies returned identities, and owns cancellation and object URL cleanup. [Stage contract](../../../src/shared/shell-contracts.ts) · [Projection](../../../src/narration/narration-subtitle-service.ts) · [Mounted panel](../../../src/frontend/boundary-review-panel.tsx)
- Use `pacing.boundaries[].recovery` for exact outcome, target and binding. Runtime pacing is 5/5, evidence 4/5, worker measurements 2/3, review history 2, and current reconciliation 3/4 under `boundary-recovery-v2`. Keep legacy readers and current-timing recovery. For verified/reviewed top-up, account separately for preserved editorial duration, verified natural silence and added frames. Omission inserts zero frames and keeps original audio and visual-only midpoint switching. Explicit editorial placement without safe authority still returns `invalid-span-order` with the span and scene IDs. [V2 outcomes](evidence/recovery-contracts-v2.md#omission-and-pacing-discriminants) · [Timing decision](evidence/task-44-strict-compatibility-plan.md#approved-decision--2026-11-10) · [Accounting decision](evidence/task-44-editorial-accounting-plan.md) · [Placement proof](evidence/phase-2.md#task-45-runtime-verification)
- Automatic verification has priority. Listening supplies missing model speech-edge evidence for an eligible candidate. Keep native, source, crop, order and coverage guards. `previewId` selects one WAV and `previewPairId` binds confirmation to both. Save/revoke returns exact identity and activates no successor. The original “looks.” → “Schrödinger” transition and its 489 ms quiet observation remain inconclusive. [Preview contract](evidence/boundary-preview-contract.md) · [Persistence contract](evidence/boundary-review-persistence-plan.md) · [Feasibility evidence](evidence/feasibility-report.md)
- Readiness stays read-only with 60-second inspection and five-second discovery budgets. Fresh passes, final barriers and independent launch checks cover actual source bytes and consumed review authority. Keep mapped caption and visual clocks independent of source audio ranges. Preserve immutable frozen packages. [Phase 2 public surface and integration audit](evidence/phase-2.md#phase-2-public-surface-and-integration-audit)

## Required context

- Read the [tasks](tasks.md), [proposal](proposal.md), [design](design.md), [recovery policy revision](recovery-policy-revision.md), and both complete change specs for [Narration and shell](specs/local-frontend-backend-shell/spec.md) and [production timeline](specs/production-timeline/spec.md), plus their [canonical shell](../../specs/local-frontend-backend-shell/spec.md) and [canonical timeline](../../specs/production-timeline/spec.md) counterparts.
- For 6.1, read the [approved Phase 3 interface checkpoint](evidence/phase-3.md#approved-scope-and-interfaces), [Phase 2 surface and dependency audit](evidence/phase-2.md#phase-2-public-surface-and-integration-audit), [setup obligation](integration-ledger.md#icl-3), and Section 5 proofs for [save/currentness](evidence/phase-3.md#task-53) and [prerequisite recovery](evidence/phase-3.md#task-54). The exercised setup and restart checks are in the linked Phase 2 and Phase 3 proof sections.
- Before dependent work in 6.2–6.4, read the referenced preview/persistence contracts and [historical contracts](evidence/recovery-contracts.md) sections History and storage authority and Portable validation boundary under the revised policy. For currentness and runtime use the [4.4 proof](evidence/phase-2.md#task-44-completion) and [4.3 proof](evidence/phase-2.md#task-43-completion). For actual audio use the [feasibility report](evidence/feasibility-report.md), [measurements](evidence/task-35-primary-measurements.json), and [evaluated policy](evidence/contextual-policy.md) with [policy data](evidence/contextual-policy.json).

## Integration state

The [project index](../../../planning/integration-ledger.md) and [archive](../../../planning/integration-ledger-closed.md) resolve 64 IDs, 56 Closed, 3 Deferred and 5 In progress. The [change ledger](integration-ledger.md) has 5 In progress and 1 Open. The five reciprocal links agree. ICL-4/PIL-48 retains production acceptance in 6.2–6.4. ICL-3/PIL-47 owns 6.1 setup. ICL-1/2/5 and PIL-45/46/49 retain 6.2–6.4 production acceptance. ICL-6 owns 6.4 canonical closure. Project deferrals concern unrelated handoff, screenshot and video scope. No declared blocking change or new configuration.

The mounted tests simulate listening events, and the successful restart/package smoke uses controlled acoustic measurements. Actual human listening and rendering remain in Section 6. Earlier checkpoints after [task 5.1](evidence/phase-3.md#superseded-handoff-after-phase-3-task-51), [task 5.2](evidence/phase-3.md#superseded-handoff-after-phase-3-task-52), and [task 5.3](evidence/phase-3.md#superseded-handoff-after-phase-3-task-53) are preserved in Phase 3 evidence. The prior completed-phase handoff is preserved under [Phase 2 evidence](evidence/phase-2.md#superseded-handoff-after-phase-2-task-45).

**Resume** In a fresh session on the existing branch and working tree, run `$openspec-apply-change improve-acoustic-boundary-recovery`.
<!-- END-MID-PHASE-HANDOFF:3 -->
