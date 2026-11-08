<!-- PHASE-HANDOFF:1 -->
# Phase 1 Handoff — Sections 1–2 complete

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery
**Progress:** 6/22 overall · Phase 1: 6/6.
**Gate:** 3,451 tests pass / 8 opt-in skipped; TypeScript build, baseline comparison, strict OpenSpec and diff checks pass. [Executed evidence](evidence/phase-1.md#phase-gate).
**Build check:** `npm run build` (approved and carried unchanged).
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.

## Decisions carried forward

- Staged acoustic evidence schema 3 / algorithm 4; pacing schema 4 / algorithm 4;
  review document schema 1. Active acoustic 2/3 and pacing 3/3 readers/writers are
  unchanged. Deploy version-aware readers before writers in Phase 2. Preserve
  current reconciliation 3/4 and actual historical versions; no relabeling.
- `BoundarySourceBinding` includes full source/raw/reconciliation/reference and
  original-group authority, exact model/runtime, policy and all ten concrete
  unchanged limits. Pause/lead-in tuning is excluded. Original/intersected model
  support is audited separately; native overrun remains <=25 ms + 1e-7 s.
- `contextual-boundary-v1` qualifies **zero new automatic families**. Preserve
  strict aligned PCM and strict complete-word refinement. Review may resolve
  lexical uncertainty only after independent hard endpoint/anchor/crop/native
  quiet/ownership/displacement/order/coverage checks. Current worker lacks that
  independent endpoint/anchor proof; do not fabricate eligibility from word means
  or first/last scores. Corpus/listening limitations remain binding.
- `inspectBoundaryEvidenceContract` and `inspectBoundaryReviewDocument` validate
  portable compatibility/history only. `compatible` never authorizes a cut.
  Current binding and actual document-byte hash must come from independent reads.
- Review operations are declarations, not delivered runtime: readBoundaryReview,
  confirmBoundaryReview, revokeBoundaryReview, readBoundaryAudio; command
  read/confirm/revoke/preview; GET/POST/DELETE review and bounded GET audio.
  Shared DTOs require expected binding/revision, server-owned candidate/preview,
  listening/note and actor; no arbitrary paths, coordinates or force flag.
- Review storage is `artifacts/production-timeline/boundary-reviews.json`,
  project-wide revision with hash-chained immutable confirm/revoke history,
  CAS on actual prior document bytes plus source revalidation before atomic commit.
  Saving acknowledges exact project/boundary/binding/revision independently of
  readiness and never activates timeline/media/captions. Normal generation owns
  coordinated successor publication and immutable frozen packages.
- Preserve read-only inspection workers, actual byte checks in both fresh passes
  and final barriers, operation-local reuse and independent enqueue/launch checks.
  No inference, initialization, journal repair or review writes in inspection.
  Reads remain 60,000 ms; discovery <=5,000 ms/remaining budget; explicit model/
  preview/render limits are separate, with cancellation/admission through cleanup.
- Preserve single Render/Outputs inspection, exact saved-action ownership,
  stale-script → audio, old numeric timing → timing-generation recovery and
  optional versus required pronunciation labels. Review supplements those paths.

## Patterns and approved contracts

[Recovery contracts](evidence/recovery-contracts.md) define mandatory exact
binding/support/transport/eligibility/storage conventions. The
[public contract audit](evidence/phase-1-public-contract-audit.md) contains every
new discriminant/status/literal, source surface and exact later owner; read it
before extending these seams. Inject current sources, explicit acoustic/media,
storage, clock/IDs; keep worker-safe read adapters separate from executors.
Direct-import type surfaces are staged; task 4.3 owns package exports, actual
service/factory/default startup, command dispatch, Fastify routes and API client.

**Design divergence:** none from the approved interfaces or evaluated fallback;
no newly qualified automatic path or runtime completion claim.

## Next phase

Phase 2 covers Sections 3–4 — Automatic verification/source safety and Review
persistence/runtime reachability (8 tasks). First task **3.1**: shared versioned
model-reference request/expected/cache encoding preserving captions/original IDs
and exact unsupported reference recovery. Do not begin before the normal new
phase interface checkpoint. Phase 1 approval does not waive that checkpoint.

Focused checks for resumption:
- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2` — portable policy/contracts and unchanged acoustic baseline.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p test_source_join_baseline.py` — bounded native support, no inference.
- Full-suite producer subprocess tests require execution outside the restricted
  sandbox; [diagnosis and successful rerun](evidence/phase-1.md#phase-gate-execution-environment).

## Required context

- [Tasks/phase plan](tasks.md), [proposal](proposal.md), complete [design](design.md).
- Complete [timeline delta](specs/production-timeline/spec.md), [shell delta](specs/local-frontend-backend-shell/spec.md), canonical [timeline](../../specs/production-timeline/spec.md) and [shell](../../specs/local-frontend-backend-shell/spec.md) capabilities.
- Complete [recovery contracts](evidence/recovery-contracts.md) and [public contract audit](evidence/phase-1-public-contract-audit.md): all fields, full unions, literal values, constraints and owners.
- Actual staged surfaces: `src/shared/acoustic-boundary-contracts.ts`,
  `src/shared/boundary-review-contracts.ts`, `src/timeline/review-aware-pacing-contract.ts`,
  `src/timeline/boundary-review-service-contract.ts`,
  `src/entrypoint/boundary-review-command-contract.ts`,
  `src/timeline/boundary-contract-validation.ts`. Cross-check before consuming.
- [Frozen policy/table](evidence/contextual-policy.md), [policy data](evidence/contextual-policy.json), [actual-audio report](evidence/audio-evaluation.json): empty qualification and exact empirical limitations.
- [Inventory](evidence/baseline-inventory.md), [canonical comparison](evidence/baseline-comparison.md): current encoder/provider/worker/pacing/readiness/source ownership.
- [Change ledger](integration-ledger.md), [project active index](../../../planning/integration-ledger.md), relevant PIL-45–49; shared schema via apply skill.

## Supporting evidence

- [Resume checks](evidence/phase-1.md#section-2-resume) and [Phase 1 approval](evidence/phase-1.md#approved-scope-and-interfaces).
- [Task 2.1](evidence/phase-1.md#task-21), [2.2](evidence/phase-1.md#task-22), [2.3](evidence/phase-1.md#task-23), [detector-limit correction](evidence/phase-1.md#task-23-detector-limit-audit-correction).
- [Task 1.3 evaluation](evidence/phase-1.md#task-13): eight actual-audio cases / sixteen worker crops, no new automatic family, no independently listened endpoint labels.
- [Phase gate](evidence/phase-1.md#phase-gate) and [superseded section handoff](evidence/phase-1.md#superseded-section-1-handoff).

## Integration closure

Project 56 Closed / 3 Deferred / 4 In progress / 1 Open (64 IDs); local 4 In
progress / 2 Open. No new Closed/Deferred record. ICL-2/PIL-46 advanced Open →
In progress for contracts only. ICL-1/PIL-45: actual encoder/model/cut proof
3.1–3.4/6.3; ICL-2/PIL-46: preview/storage/public wiring/worker freshness
4.1–4.4/6.2–6.4; ICL-3/PIL-47 Open: setup/tool/permission/cancellation proof
3.4/4.1/6.1; ICL-4/PIL-48: mounted review/diagnostics/action ownership Sections
5–6; ICL-5/PIL-49: actual corrected-caption/numeric/original-source consumers
3.1/4.4/6.2; ICL-6 Open: implementation/canonical delta merge task 6.4.
Unrelated Deferred PIL-6/36/37 retain named handoff/video/screenshot triggers.
All completed runtime-facing tasks are boundary implementation, with exact
later owners; no new review or contextual runtime capability is delivered yet.

**Resume:** Clear context, then `$openspec-apply-change improve-acoustic-boundary-recovery`.
<!-- END-PHASE-HANDOFF:1 -->
