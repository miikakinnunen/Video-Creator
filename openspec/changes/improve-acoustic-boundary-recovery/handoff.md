<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 Task Handoff — INCOMPLETE
> User-selected task-boundary handoff after 3.2. Resume the same phase; Section 3 and Phase 2 are incomplete.

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery
**Trigger:** User explicitly requested “create the handoff” before the larger task 3.3; this extends handoff checkpoints to completed tasks for this session.
**Boundary assessment:** Loaded two behavior cycles and cross-module compatibility; next task requires substantial safety/diagnostic work; code, decisions and proof are durable. No usage percentage was available or invented. [Assessment](evidence/phase-2.md#task-32-handoff-boundary).
**Progress:** 8/22 overall · Phase 2: 2/8.
**Phase scope:** Sections 3–4, approved; same-phase interfaces remain approved unless materially changed.
**Completed section:** None in Phase 2. Section 3 tasks 3.1–3.2 complete; 3.3–3.4 pending. Section 4 wholly pending.
**Next section:** Continue Section 3 — Automatic verification and source safety.
**Last completed task:** 3.2 — audited native-source intersection.
**Next task:** 3.3 — evaluated bounded contextual path, strict PCM/refinement safeguards and exact affected-side diagnostics. Unstarted.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`, carried unchanged from [approved selection](evidence/phase-1.md#approved-scope-and-interfaces); passes for final source/tests in task 3.2.

## Focused verification for resumption

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-process.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts tests/32_resolve-numeric-acoustic-references/authority-binding.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts --maxWorkers=2`
  → **13 files / 148 tests pass**, outside restricted sandbox. The process-output test times out with empty stdout under the sandbox and passes unrestricted in 68 ms; use the recorded execution permissions, not a changed test timeout.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/35_improve-acoustic-boundary-recovery -p 'test_*source*.py'`
  → **6 tests pass**, controlled inference and native-source checks, no model-cache dependency.
- `runtime/narration/.venv/bin/python -B -m unittest discover -s tests/29_add-natural-scene-pauses -p test_acoustic_source_bounds.py`
  → **4 tests pass**.

No source/test change followed these checks. Task 3.1's full-suite result was
3,467 passing / 8 opt-in skipped; it predates 3.2 and is not a Phase 2 gate.
Task 3.2 used focused checks/build. Run the prescribed full suite/build/audits
at the actual Phase 2 gate; do not run them merely to rewrite this handoff.

## Completed behavior and changed public surfaces

- **3.1:** `englishAcousticLexicalReference` in `src/timeline/acoustic-reference.ts`
  preserves complete original lexical spans until NFKD/mark removal/uppercase.
  `numeric-acoustic-references.ts` supplies the same resolved groups to request,
  expected-reference and cache validation; unsupported/empty speech stays blocked
  with actual source IDs. Caption spelling, original IDs/support and numeric
  plan/choice authority remain intact.
- The user explicitly included a discovered current-reconciliation marked-word
  TypeError in 3.1. `pacingLexicalTokens(text, numericPolicy?)` now uses original
  spans for the explicit current policy; omitted policy keeps frozen behavior.
  Current anchored reconciliation/spelling and current scene matching/thought-end
  indices agree. Historical 2/3 outputs have pre-edit byte-hash controls. Current
  3/4 retains its version; changed full reference/provenance hashes must fail
  fresh replay and request regeneration. Do not rewrite history or add new
  semantic spelling equivalents from acoustic folding. [Approved design](design.md#task-31-approved-lexical-consistency-correction--2026-11-08).
- **3.2:** `scripts/acoustic_boundary_worker.py:verify` emits `originalSupport`
  and `intersectedSupport`, each `{ startSeconds, endSeconds }` in segment-local
  seconds, before/after the unchanged <=25 ms + 1e-7 s source intersection.
  Existing start/end fields alias the intersection. No raw timing/audio edit.
- `SceneSpeechEdgeWord` in `src/timeline/scene-acoustic-boundaries.ts` adds the
  optional pair for existing-envelope compatibility. Supplied pairs must be
  finite/positive/complete, match adjusted aliases and exact source intersection;
  excessive/empty/invented ranges reject even after rehashing. Historical evidence
  may omit both; **never fabricate its missing original support**. Existing
  provider spreading/hashing preserves the pair without a new provider path.
- Active acoustic **2/3** and pacing **3/3** remain active. The worker's additive
  audit data does not change acceptance semantics. Staged acoustic **3/4**,
  pacing **4/4**, review **1** remain mandatory new contracts; deploy readers
  before their writers. Task 3.3 owns consumption of required audited observations
  and new acceptance envelopes; 3.4 owns actual worker/runtime/restart proof.

## Still-binding safety and runtime decisions

- `contextual-boundary-v1` qualifies **zero new automatic families**. Preserve
  strict full-gap PCM and strict complete-word refinement. Low lexical confidence
  alone is not endpoint proof; silence, a word mean or first/last scores cannot
  fabricate independently timed endpoints/anchors or review eligibility.
  The worker now audits word support but **still lacks independent endpoint and
  flanking-anchor proof**. Missing/unsafe/ambiguous evidence must remain blocked.
  A materially new evidence/qualification design requires a decision before edits.
- Preserve all ten existing detector/score/movement limits, including 500 ms
  outgoing tail, 100 ms incoming distance, 40 ms crop spread/quiet minimum,
  750 ms displacement, 25 ms ownership guard, 0.5 character / 0.85 mean score.
  Two crops remain 100/180 ms. No new model/provider or implicit download/TTS/
  Whisper fallback. Synthetic measurements qualify no new real-speech family.
- `BoundarySourceBinding` binds original ownership/raw/reconciliation/reference,
  exact model/runtime/policy/limits and native sources; pause/lead-in tuning is
  excluded. `inspectBoundaryEvidenceContract`/`inspectBoundaryReviewDocument`
  prove portable compatibility only; `compatible` never authorizes a cut.
- Review read/confirm/revoke/audio service, command and HTTP/client contracts are
  **declarations**, not runtime delivery. Server owns candidate/preview/ranges;
  requests carry expected binding/revision, listening/note/actor, never arbitrary
  paths/coordinates/force flags. Task 4.3 owns exports/default startup/dispatch/
  routes/client. Tasks 4.1/4.2 own native preview and persistence/revalidation.
- Review document: `artifacts/production-timeline/boundary-reviews.json`, project
  revision and immutable hash-chained confirm/revoke history; CAS actual prior
  bytes and revalidate sources before atomic commit. Save acknowledgment is exact
  project/boundary/binding/revision, independent of readiness. Saving activates
  nothing; normal generation publishes coherent media/captions/timeline successors.
- Readiness stays read-only: no inference, initialization, recovery write lease,
  journal repair or review writes. Actual source/document-byte checks in both
  fresh passes/final barriers and independent enqueue/launch validation; reuse
  only inside the operation. Retain 60,000 ms reads, <=5,000 ms/remaining-budget
  discovery and admission through cleanup. Explicit inference/preview/render
  execution limits remain separate. Frozen package bytes stay immutable.
- Preserve combined single Render/Outputs inspection, exact saved-action ownership,
  stale-script → audio, old numeric timing → timing-generation recovery and optional
  versus required pronunciation labels. No UI recovery work is delivered yet.
- User requested continue-or-handoff questions after each completed task for
  this session. No bounded batch or agent delegation was approved. Reuse Phase 2
  interface approval on verified resume; do not treat it as batch authorization.

## Required context

- [Tasks and phase plan](tasks.md), [proposal](proposal.md), complete [design](design.md).
- Complete [timeline delta](specs/production-timeline/spec.md), [shell delta](specs/local-frontend-backend-shell/spec.md), canonical [timeline](../../specs/production-timeline/spec.md) and [shell](../../specs/local-frontend-backend-shell/spec.md) capabilities.
- Complete [recovery contracts](evidence/recovery-contracts.md) and [Phase 1 public contract audit](evidence/phase-1-public-contract-audit.md): exact binding, observation, discriminant, transport, eligibility, storage and future-owner rules; the 3.2 additive bridge above updates current worker emission only.
- Actual staged contracts: `src/shared/acoustic-boundary-contracts.ts`, `src/shared/boundary-review-contracts.ts`, `src/timeline/review-aware-pacing-contract.ts`, `src/timeline/boundary-review-service-contract.ts`, `src/entrypoint/boundary-review-command-contract.ts`, `src/timeline/boundary-contract-validation.ts`. Cross-check before consumption.
- [Frozen contextual policy/table](evidence/contextual-policy.md), [policy data](evidence/contextual-policy.json), [audio-report limitations/measurements](evidence/audio-evaluation.json): no qualified automatic family, no independent listened endpoint labels.
- [Inventory](evidence/baseline-inventory.md), [canonical comparison](evidence/baseline-comparison.md): current numeric/original-support/readiness ownership; worker audit delta is recorded above.
- [Phase 2 approval](evidence/phase-2.md#approved-scope-and-interfaces), [task 3.1](evidence/phase-2.md#task-31-completion), [task 3.2](evidence/phase-2.md#task-32-completion): approved scope extension, source changes, proof and limitations.
- [Change ledger](integration-ledger.md), [project active index](../../../planning/integration-ledger.md), relevant PIL-45–49. Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence

- [Handoff boundary/state audit](evidence/phase-2.md#task-32-handoff-boundary).
- [3.1 public RED, approval and regression map](evidence/phase-2.md#task-31-completion); earlier pause is historical and resolved by “include it”.
- [3.2 worker/TypeScript RED–GREEN and exact focused commands](evidence/phase-2.md#task-32-completion), including sandbox failure and passing unrestricted correction.
- [Phase 1 policy evaluation](evidence/phase-1.md#task-13), [contract validation](evidence/phase-1.md#task-23), [detector-limit correction](evidence/phase-1.md#task-23-detector-limit-audit-correction).
- [Preserved predecessor](evidence/phase-1.md#superseded-phase-1-handoff-at-task-32-boundary) is historical completed-Phase-1 evidence, not another resume point.

## Integration ledger state and unresolved owners

Project active/archive: `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`. Index: **56 Closed / 3 Deferred /
4 In progress / 1 Open**, 64 IDs. Local: **4 In progress / 2 Open**.
Five reciprocal PIL/ICL links/statuses match; no new Closed/Deferred record.

- ICL-1/PIL-45 In progress: encoder/source-support boundary verified; contextual/
  endpoint/diagnostic/new-envelope work **3.3**, real pinned-worker/cache/restart
  **3.4**, labeled actual cuts/listening **6.3**.
- ICL-2/PIL-46 In progress: preview/storage/public wiring/worker freshness
  **4.1–4.4**, end-to-end and final audit **6.2–6.4**.
- ICL-3/PIL-47 Open: actual pinned Python/ONNX/model/FFmpeg setup, failures,
  permissions/cancellation/cleanup **3.4/4.1/6.1**.
- ICL-4/PIL-48 In progress: mounted review/diagnostics/saved-action ownership
  **5.1–5.4/6.2–6.4**.
- ICL-5/PIL-49 In progress: current marked-word producer/reference consumption
  verified; new reviewed/paced/package original-source consumers **4.4/6.2**.
- ICL-6 Open, no PIL: actual implementation/canonical delta-merge audit **6.4**.
- Unrelated Deferred PIL-6/36/37 retain named handoff/video/screenshot triggers;
  not consumed or changed here. No unowned or falsely closed runtime capability.

**Resume:** Clear context, then `$openspec-apply-change improve-acoustic-boundary-recovery`.
Cross-check code/evidence/ledger, rerun focused checks above, reuse unchanged
Phase 2 interfaces and continue with **3.3**. Do not restart Phase 1 or claim a
Phase 2 gate from this task-boundary handoff.
<!-- END-MID-PHASE-HANDOFF:2 -->
