<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 task-4.4 handoff — INCOMPLETE
> User-selected usage handoff during task 4.4. This is not task, section, phase or whole-change completion.

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery-2
**User choice:** User reported about 4% weekly usage remaining, then explicitly said **“ok, do the handoff”**. Stop after publishing this file.
**Progress:** **15/25 overall · Phase 2 9/11**; phase allocation 6/11/8.
**Scope:** Phase 2 Sections 3–4. Section 3 and 4.0–4.3 complete; **4.4 in progress**, **4.5 unstarted**. Phase 3 Sections 5–6 remains later work.
**Last completed task:** 4.3. **Next task:** finish 4.4; do not start 4.5 or treat the draft as complete.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`, unchanged from [approved selection](evidence/phase-1.md#approved-scope-and-interfaces). Current handoff build passes.
**Worktree:** Base commit `53c01b0` (`Task 4.3 done`), substantial **uncommitted** source/test/artifact changes plus untracked new modules/tests/probe. Preserve all of them. No operator project or frozen operator package was edited.
**Boundary assessment:** Main generation/currentness code is written in draft and several public proofs pass, but reviewed package/launch integration and a current broad/full regression remain unresolved. Testing may require code fixes. User chose conserving usage over attempting closure now. Decisions, runnable probes, failures and ownership are durable below.

## Authorization and settled decisions

- Continue on the current **`-2` branch**, explicitly authorized by the user. Reuse [Phase 2 interface approval](evidence/phase-2.md#approved-scope-and-interfaces), [recovery revision](recovery-policy-revision.md) and [persistence approval](evidence/boundary-review-persistence-plan.md). No batching or delegation.
- **Editorial accounting fix approved and implemented:** natural silence plus validated preserved editorial intervals plus policy top-up count toward the target. Persisted fields/versions retain their meaning. [Approved plan](evidence/task-44-editorial-accounting-plan.md).
- **Require current timing**, approved after discussing future projects and compatibility cost. Do **not** add an absent-reconciliation binding variant or fabricate versions. Older inputs get explicit cached-caption-refresh, subtitle-export and timeline-generation guidance. Normal current timing generation already creates reconciliation. [Decision](evidence/task-44-strict-compatibility-plan.md#approved-decision--2026-11-10). The absence-variant proposal later in that file is historical and rejected.
- Maintain the user's continue-or-handoff checkpoint after every completed task and on new unexpected issues/material decisions. The existing several-minute aggregate test allowance and persisted-workflow **180,000 ms** are retained; production inspection remains **60,000 ms**, discovery **≤5,000 ms**. Do not reopen the old persisted-workflow timeout question or quietly weaken assertions.
- Once 4.4 is verified, ask the task checkpoint before 4.5. Stop at the Phase 2 gate after 4.5; do not begin Phase 3 in that run.

## Current verified boundary

Exact scenario maps, commands, durations and limits: [current handoff evidence](evidence/phase-2.md#task-44-usage-handoff--2026-11-10). Re-run this focused command before further edits:

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts tests/29_add-natural-scene-pauses/pacing-shell.test.tsx tests/29_add-natural-scene-pauses/pacing-coverage.test.ts tests/29_add-natural-scene-pauses/acoustic-startup.test.ts tests/34_render-readiness-timeout/preparation-reuse.test.ts tests/34_render-readiness-timeout/launch-freshness.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts --maxWorkers=2`

→ **23 files / 389 tests pass**, 38.17 s. `npm run build` → exit 0.

The already-running isolated `pacing-package-inputs.test.ts` command also settled:
**4 tests pass**, 76.10 s, with normal child-process escalation. Final two cases are
28.791 / 28.694 s against retained 30-second limits, explaining load sensitivity.
This is all-automatic package compatibility, not reviewed package/launch closure.

Focused proof includes explicit missing-provenance recovery; 13 editorial-accounting
cases; 2 real native one/two-source reviewed planning/materialization/caption cases;
3 saved-reader freshness/reuse/barrier cases; mounted startup/current source coverage,
numeric compatibility and generic launch regressions. No model inference occurs in
the new read-only validation tests. Source and review bytes stay unchanged on reads.

The pre-expansion default-runtime probe passed **one operator-reviewed / ten automatic**
boundaries, ready timeline and pause retuning with **6 worker calls total**, none added
by readiness or retuning. External model output/listening are controlled/simulated.
No actual human listening, difficult-case safety or actual render is proved here.

## Draft code to retain and cross-check

- `scene-pacing-plan.ts` / `review-aware-pacing-contract.ts`: `ScenePacingPlan` is legacy 1–3 or recovery V5; literal historical types remain. Root exports include `LegacyScenePacingPlan` and `productionScenePacingPolicy`. The latter centralizes production 5/5; legacy pure-planner defaults remain 3/3. Startup, runtime and worker graphs use the production helper.
- `recovery-pacing.ts` / `scene-silence-planner.ts` / `scene-pacing-planner.ts`: per-boundary automatic-first verification, then a current eligible saved confirmation; distinct V4/5 evidence inside V5 recovery outcomes. Native/model/source/order guards remain. No omitted-pause runtime behavior yet: 4.5 owns it.
- `boundary-preview-reader.ts`: extracted `prepareBoundarySourceBinding` shared by writers/readers; pure preparation uses detached actual inputs. `boundary-contract-validation.ts` includes approved editorial accounting and strict midpoint file-edge ties with contiguous quiet on both adjacent sources.
- `pacing-derived-timing.ts` / `pacing-validation.ts`: source-bound V5 endpoints and internal common-clock view reuse full range/caption/coverage checks. The clock view is never persisted as automatic proof. Portable shape compatibility is **not** native or saved-review authority; structural `stale-review` handling requires the independent runtime read.
- `paced-timeline-generation.ts`: actual document reads, explicit generation-local measurement reuse, fresh source/document publication guards, independent read-only native verification, same-pass read sharing and final inspection barriers.
- `production-timeline-runtime.ts`: default saved reader and production source reader are injected; saved V5 crops can be replayed for pause-only generation **only after comparing the complete independently current binding**. Never rebind stale observations. Source/review mismatches require explicit regeneration.
- `recovery-pacing-reader.ts`: validates current saved authority and native eligibility by replaying recorded crops without inference. `production-inspection-readers.ts` injects the same worker-safe saved-reader seam. `production-timeline-service.ts` refuses V5 readiness without native/review runtime readers and distinguishes stale authority from invalid output.
- `read-inspection-operation.ts`: `withReadPreparation` shares only detached pure preparation inside ordinary operations; actual authority/read sharing remains owned by renderer passes. No completed or cross-request readiness cache. Ordinary production source size policy is separate from 12/30-second / 4 MiB previews and 256 MiB preview-source limits.

## Exact next work — 4.4 still incomplete

1. Diagnose and finish the expanded durable probe:
   `NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-44-reviewed-runtime-smoke.mts`.
   Latest run exits 1 in child `node scripts/render-package-visuals.mjs ... --operation inspect`, request `agent-handoff/tasks/source-7/request.json`, with **empty stdout/stderr**. Resume with normal escalation for required child/process access. Sandbox constraints are suspected, not established; do not suppress real producer failures. Its earlier source-capture fixture prerequisite was corrected by selecting generated graphics before approval.
2. Prove its remaining reviewed package import/approval, actual worker domain reads, stale worker-delivery enqueue rejection, changed review during command building/pre-command rejection, combined/narrow currentness and frozen member preservation. These expanded assertions are not yet reached/proven. Render-tool checks in the probe are controlled, and no render command should execute; actual render/listening acceptance remains Section 6.
3. Close remaining generation/plan adversarial, source/review publication-race and public-surface verification gaps. Generic `launch-freshness.test.ts` passes but does not replace new review-document launch proof. The 3 new read-only tests use an injected publication boundary; actual default publication is a separate proof.
4. Obtain a current affected/full regression and integration audit before checking 4.4. Last broad unrestricted run: **1,541 passed / 5 failed in 3 files**, before later fixes. Current focused and isolated package runs pass, but there is **no current broad/full green**. Do not inherit the completed-4.3 full-suite result as proof for this draft.

No implementation, regression broadening or Phase 3 work should continue during
this usage-limited handoff turn. Resume explicitly in a fresh session. The old
`task-44-reviewed-integration-experiment.patch` is historical and **must not be
reapplied over current working edits**.

## Required context and supporting evidence

- Complete [tasks](tasks.md), [proposal](proposal.md), [design](design.md), [approved recovery revision](recovery-policy-revision.md), both complete change specs [timeline](specs/production-timeline/spec.md) / [shell](specs/local-frontend-backend-shell/spec.md), and canonical [timeline](../../specs/production-timeline/spec.md) / [shell](../../specs/local-frontend-backend-shell/spec.md).
- Complete [V2 contracts](evidence/recovery-contracts-v2.md), [preview contract](evidence/boundary-preview-contract.md), [persistence plan](evidence/boundary-review-persistence-plan.md), historical [contracts](evidence/recovery-contracts.md) sections History and storage authority / Portable validation boundary, and [public contract audit](evidence/phase-1-public-contract-audit.md), interpreted through approved V2/current-timing decisions.
- [Latest proof/failures/audit](evidence/phase-2.md#task-44-usage-handoff--2026-11-10), [continuation and public RED](evidence/phase-2.md#task-44-current-timing-continuation--2026-11-10), [4.3 completion](evidence/phase-2.md#task-43-completion), [4.2 storage proof](evidence/phase-2.md#task-42-completion), and the new source/test/probe files listed above. Do not bulk-load superseded handoffs.
- [Change ledger](integration-ledger.md), [project index](../../../planning/integration-ledger.md), relevant PIL-45–49; archive only if the index requires [closed records](../../../planning/integration-ledger-closed.md). Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
- For any real-audio claim, read the original [policy](evidence/contextual-policy.md), [policy data](evidence/contextual-policy.json), [feasibility report](evidence/feasibility-report.md) and [measurements](evidence/task-35-primary-measurements.json). The original looks. → Schrödinger result remains inconclusive; the 489 ms run remains diagnostic.

## Still-binding safety and integration state

Decision evidence **4/5**, pacing **5/5**, review history **2**, policy
`boundary-recovery-v2`; worker measurements **2/3**, current reconciliation **3/4**
with literal supported history. No new automatic contextual family qualifies.
`previewPairId` authorizes confirmation; `previewId` selects audio. Saving activates
no successor. Keep .5/.85 automatic confidence, 100/180 ms crops, .001 all-channel
amplitude, 40 ms quiet/crop limits, 750 ms movement, 500 ms outgoing tail, 100 ms
incoming distance, 25 ms ownership/model guards and 1e-7 tolerance. Preview/native
format/resource, source immutability, exact sample coverage, atomic publication,
60-second read budgets/five-second discovery and cleanup/admission remain binding.

Project active/archive: `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`: **64 IDs / 56 Closed / 3 Deferred /
5 In progress / 0 Open**. Local: **5 In progress / 1 Open**; five reciprocal links
and statuses agree. No status transition or new dependency/configuration.

- ICL-1/PIL-45, ICL-2/PIL-46, ICL-5/PIL-49: generation/native/source/caption/currentness/launch work remains 4.4–4.5, end-to-end acceptance 6.2–6.4.
- ICL-3/PIL-47: setup/fresh/offline/permissions documentation and acceptance 6.1.
- ICL-4/PIL-48: optional review/omission UI and saved-action ownership 5.1–5.4.
- ICL-6 Open: canonical compatibility/delta audit 6.4. Unrelated Deferred PIL-6/36/37 retain their existing triggers and are not consumed.

**Resume:** Fresh context → `$openspec-apply-change improve-acoustic-boundary-recovery` on the current `-2` branch. Read this handoff, cross-check the required context/proofs, rerun focused checks, then finish **4.4** under the settled decisions.
<!-- END-MID-PHASE-HANDOFF:2 -->
