<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 revised recovery plan — INCOMPLETE

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery
**Trigger:** User explicitly approved revising remaining sections after task 3.5; [decision and scope](evidence/phase-2.md#approved-human-review-and-omitted-pause-plan-revision).
**Progress:** 11/25 overall · Phase 2 5/11 · phase allocation 6/11/8.
**Scope:** Sections 3–4. Section 3 complete; Section 4 has six pending tasks (4.0–4.5). Phase 3 Sections 5–6 remains later work. This is a planning checkpoint, not a phase gate or runtime completion.
**Last completed task:** 3.5, original-case feasibility investigation, result inconclusive.
**Next task:** 4.0, revise staged contracts/policy/version-aware readers before new writers. No runtime task was implemented in the planning revision.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`, unchanged from [approved selection](evidence/phase-1.md#approved-scope-and-interfaces).

## Approved direction and superseded gate

The user's explicit revise disposition satisfies the old report-based decision
gate. Read the complete [recovery policy revision](recovery-policy-revision.md)
before the old staged contracts. Automatic verification/normal repairs remain
first. Eligible original/proposed listening can replace missing model endpoint/
anchor proof and lexical certainty. Otherwise source-valid continuous audio can
finish with a reported omitted pause. Hard prerequisites are not bypassed.
The older gate demanding model endpoint/anchor proof even for listening review
is superseded only for the new human-authority family; automatic guards remain.
No additional permission question is needed to repeat this policy decision.

The user approved updating the remaining plan; implementation is still pending.
Reuse existing phase approval where unchanged and the prescribed revised contracts;
apply interface-readiness rules to any uncovered material choice. Preserve the
recorded task-by-task continue/handoff checkpoints; no batch or delegation approval.

## Evidence and retained implementation

Original/current inputs were verified on disposable copies: scene 1 → scene 2,
looks. → Schrödinger within script-hook. Two real crops agree; incoming lexical
confidence and missing model endpoint/anchor proof reject automatic insertion.
The measured 489 ms run is a conditional native quiet observation, not a verified
safe cut. No human listening/approval was obtained; the [original report](evidence/feasibility-report.md)
remains inconclusive under its original contract. The later policy decision does
not rewrite those results. Seventy-five original/copy files were unchanged and
owned disposable inputs removed. A native untouched excerpt survives in evidence.

Completed 3.1–3.4 retain the shared NFKD encoder/numeric/current marked-token
producer-consumer authority, legacy replay, original/intersected <=25 ms support,
strict confidence/native guards and exact side/cause diagnostics. Direct-import
`assessAuditedBoundaryCrops`/`inspectBoundaryObservationContract` are existing
conservative pre-decision boundaries; portable compatibility never authorizes a
cut. Active measurement writers remain acoustic 2/3 and pacing 3/3. No new automatic
contextual family is enabled. No existing behavior is changed by this plan edit.

## Revised interfaces and invariants to implement

- Task 4.0: policy `boundary-recovery-v2`, decision envelope 4/5, pacing 5/5,
  review document 2; reader-first deployment. Preserve old staged 3/4, 4/4 and
  review 1 literally. Do not relabel old evidence. Worker measurements stay 2/3;
  current reconciliation remains 3/4. New runtime contracts are pending.
- Keep strict full-gap PCM, 100/180 ms crops, all-channel .001 amplitude, 40 ms
  quiet/crop limits, .5/.85 automatic scores, 750 ms movement, 500 ms outgoing
  tail, 100 ms incoming distance, 25 ms model/ownership guards and 1e-7 tolerance.
  Human review supplies only declared missing model speech-edge judgment; known
  speech/crop/native/source/ownership/order/coverage failures cannot be approved.
- Bound review to actual approved/raw/reconciliation/numeric/model/source identity,
  server candidate/preview IDs and ranges. Original/proposed playback, explicit
  listening/actor/note, expected revision and actual-document CAS/atomic history
  remain required. No arbitrary paths, coordinates, force flags or fake certainty.
- Keep `artifacts/production-timeline/boundary-reviews.json` and read/confirm/revoke/
  audio service/typed command/GET-POST-DELETE review/audio route family. Task 4.0
  owns revised DTOs; 4.1 eligibility/preview; 4.2 storage; 4.3 real public wiring.
- Task 4.4 owns current reviewed successors/read-only freshness. Task 4.5 adds
  typed omitted outcomes with zero inserted frames and no cut authority/fictitious
  speech endpoints; switch visuals on valid original mapping, retain source samples
  once/in order and synchronize captions. Mixed and all-omitted valid successors
  must reach current package/render readiness with warnings.
- Stale/revoked consumed review invalidates the prior timeline; only explicit new
  generation may revalidate and publish omission. Readiness never infers, repairs,
  writes or regenerates. Two fresh passes/final barriers, actual source/document
  reads and independent enqueue/launch validation remain mandatory.
- Preserve 60,000 ms read-only inspection, <=5,000 ms/remaining-budget discovery,
  cancellation/admission through actual cleanup; explicit inference/preview/render
  policies remain separate. No new provider/model/download/TTS/Whisper fallback.
- Preserve combined one-inspection Render/Outputs, exact saved-action ownership,
  stale-script → audio and old numeric timing → timing generation recovery,
  optional versus required pronunciation labels and immutable frozen packages.

## Verification continuity

Latest executed source checks (task 3.5 resume; no production code changed since):

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2` → 7 files / 130 tests pass.
- `./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-process.test.ts tests/29_add-natural-scene-pauses/acoustic-startup.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts tests/35_improve-acoustic-boundary-recovery --maxWorkers=2` → 11 files / 125 tests pass, unrestricted for recorded child/socket requirements.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p 'test_*source*.py'` → 6 tests pass.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/29_add-natural-scene-pauses -p test_acoustic_source_bounds.py` → 4 tests pass.

[Exact source/probe checks and limitations](evidence/phase-2.md#task-35-completion).
Task 3.3's final 1,348-test regression/build and task 3.4's real runtime/cache
proof remain historical support for unchanged behavior, not a Phase 2 gate.
Planning revision checks: strict OpenSpec, current canonical structural comparison,
completed-task/count/link/ledger audit and whitespace. Runtime/build tests were
not rerun for Markdown/JSON planning changes. Rerun focused checks before next
implementation under the apply resume protocol.

## Required context

- Complete [tasks](tasks.md), [proposal](proposal.md), [design](design.md),
  [approved recovery revision](recovery-policy-revision.md), both complete capability
  deltas: [timeline](specs/production-timeline/spec.md) and
  [shell](specs/local-frontend-backend-shell/spec.md); complete canonical
  [timeline](../../specs/production-timeline/spec.md) and
  [shell](../../specs/local-frontend-backend-shell/spec.md).
- Historical [recovery contracts](evidence/recovery-contracts.md) and
  [public contract audit](evidence/phase-1-public-contract-audit.md), interpreted
  through the new policy's explicit supersessions; the exact old invariants and
  version-specific readers must be retained while revising the pending surfaces.
- Source contracts: `src/shared/acoustic-boundary-contracts.ts`,
  `src/shared/boundary-review-contracts.ts`, `src/timeline/review-aware-pacing-contract.ts`,
  `src/timeline/boundary-review-service-contract.ts`,
  `src/entrypoint/boundary-review-command-contract.ts`,
  `src/timeline/boundary-contract-validation.ts`, current
  `boundary-acoustic-policy.ts`, `scene-acoustic-boundaries.ts`,
  `scene-silence-planner.ts`, `scene-pacing-planner.ts` and `pacing-validation.ts`.
- Original [v1 policy](evidence/contextual-policy.md), [policy data](evidence/contextual-policy.json),
  [feasibility report](evidence/feasibility-report.md) and
  [primary measurements](evidence/task-35-primary-measurements.json): retain honest
  limitations, automatic qualification and original case/provenance.
- [Local ledger](integration-ledger.md), [project active index](../../../planning/integration-ledger.md),
  PIL-45–49; archive via index at `planning/integration-ledger-closed.md`.
  Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence

- [Approved plan/policy revision](evidence/phase-2.md#approved-human-review-and-omitted-pause-plan-revision)
  and [preserved previous decision pause](evidence/phase-2.md#superseded-feasibility-decision-pause-before-recovery-revision).
- [Task 3.5](evidence/phase-2.md#task-35-completion),
  [3.4](evidence/phase-2.md#task-34-completion), [3.3](evidence/phase-2.md#task-33-completion),
  [3.2](evidence/phase-2.md#task-32-completion), [3.1](evidence/phase-2.md#task-31-completion),
  [existing phase interface approval](evidence/phase-2.md#approved-scope-and-interfaces).
- [Current structural canonical comparison](evidence/recovery-policy-comparison.json),
  [planning audit](planning-audit.md#approved-recovery-revision--2026-11-08).

## Integration state and remaining owners

Project active/archive `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`: 64 IDs, **56 Closed / 3 Deferred /
4 In progress / 1 Open**. Local: **4 In progress / 2 Open**; five reciprocal
links/statuses match; no closure/deferral transition.

- ICL-1/PIL-45 In progress: revised authority/eligibility 4.0–4.5, actual acceptance 6.3.
- ICL-2/PIL-46 In progress: review/omission public runtime, persistence, successor/currentness 4.0–4.5/6.2–6.4.
- ICL-3/PIL-47 Open: preview resources and fresh/offline/setup/storage documentation 4.1/6.1.
- ICL-4/PIL-48 In progress: optional review/omission UI and exact saved ownership 5.1–5.4/6.2–6.4.
- ICL-5/PIL-49 In progress: corrected/numeric source authority through all three outcomes 4.0/4.4/4.5/6.2.
- ICL-6 Open: actual canonical merge of refined review, target exceptions, visibility and coverage 6.4.
- Unrelated Deferred PIL-6/36/37 retain handoff/video/screenshot-byte triggers; not consumed or changed.

**Resume:** `$openspec-apply-change improve-acoustic-boundary-recovery`; cross-check
current artifacts/code/evidence, rerun focused checks and start **4.0**. Do not
reopen the superseded pending-disposition gate, claim a completed Phase 2, or
interpret the planning revision as delivered runtime acceptance.
<!-- END-MID-PHASE-HANDOFF:2 -->
