<!-- MID-PHASE-HANDOFF:1 -->
# Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume Phase 1; this is not phase completion.

**Change/schema/branch:** `reconcile-anchored-caption-spans` / `spec-driven` / `reconcile-anchored-caption-spans`
**Trigger:** Section 1 completed; recommended fresh session for heavy Section 2;
user chose “ok, create the handoffs”.
**Boundary assessment:** Substantial planning, consumer, contract and compatibility
context loaded; five tightly coupled algorithm/formatter/cache/publication tasks
remain in this phase. Decisions, fixtures and evidence are durable, making a
fresh session lower risk. [Detailed assessment](evidence/phase-1.md#section-1-boundary-assessment).
**Progress:** Overall 3/17 · Phase 1: 3/8 · Phase 2: 0/9.
**Completed section:** 1. Contract and real-case regression.
**Next section:** 2. Reconciliation and source captions.
**Last completed task:** 1.3 Define algorithm-3 effective-unit/span proof and
serialization contracts; freeze v2 validation and add compatibility regressions.
**Next task:** 2.1 Implement bounded complete monotonic correspondence and unique
original-context anchors without provisional correction drift or corrected-anchor
chaining; reject ambiguity, protected differences and unsupported passage sizes
at the original region.
**Test directory:** `tests/31_reconcile-anchored-caption-spans/`.
**Build check:** `npm run build`; [user-approved phase/interface checkpoint](evidence/phase-1.md#approved-phase-and-interfaces).

## Focused verification

- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation --maxWorkers=2`
  → exit 0; 11 files / 85 tests passed. Rerun on resume before editing.
- `npm run build` → exit 0 at task 1.3. Retain this command for the phase gate.
- `python3 openspec/changes/reconcile-anchored-caption-spans/evidence/audit-spec-scenarios.py`
  → exit 0; 10/41/15 existing shell/narration/timeline scenario titles retained.
- `git diff --check` → exit 0; documentation-only handoff edits verified.

## Task evidence and current implementation

- 1.1 exploratory-design: consumer inventory and canonical/archived baseline
  comparison; [proof](evidence/phase-1.md#task-11).
- 1.2 exploratory-design: actual complete diagnostic recognition captured,
  including measured “to” at 78.58–78.76 s and false later “cannot”/“who” at
  92.94 s; 19 synthetic acceptance cases; [proof](evidence/phase-1.md#task-12).
- 1.3 contract / boundary implementation: additive v3 type/serialization/hash
  contract, frozen v1/v2 dispatch, legacy tamper/order/coverage regressions;
  [proof and limits](evidence/phase-1.md#task-13).
- No new-behavior RED/GREEN cycle was performed: these tasks captured and
  defined contracts. Start task 2.1 with meaningful failing public behavior
  tests; acceptance data alone does not prove v3 behavior.
- **V3 behavior is not implemented.** Current producer delegates to frozen v2;
  reader rejects v3 as unsupported. Serialization/hash of a typed v3 example
  proves identity only, not correspondence/proof acceptance.

## Changed public surfaces and carried decisions

- [`src/narration/index.ts`](../../../src/narration/index.ts):
  `SpeechTimingReconciliation` = legacy schema 1 / algorithms 1 or 2, or
  anchored schema 2 / algorithm 3. Explicit measured-word/replacement-span
  units, original IDs, ranges, anchors, measured outer support and removal audit.
- [`src/index.ts`](../../../src/index.ts): new contract type exports only.
- [`script-word-reconciliation.ts`](../../../src/narration/script-word-reconciliation.ts):
  producer still uses v2, persisted reader explicitly dispatches v1/v2. Optional
  `effectiveSegments` result is inert scaffolding for explicit unit segments;
  it is not the service's existing word-shaped `effectiveSegments` field.
- [`script-word-reconciliation-v2.ts`](../../../src/narration/script-word-reconciliation-v2.ts):
  frozen policy body matches committed baseline after function rename only.
  V1 and shared lexical rules are unchanged; add v3 correspondence separately.
- Preserve immutable raw text/IDs/confidences/audio/timing and frozen v1/v2
  semantics. Reads never migrate; explicit generate/refresh creates successors.
- V3 policy: at most four conflict tokens per side, at most three seconds
  positive measured support, four exact original contextual anchors within
  eight lexical positions per side. Full unique monotonic correspondence,
  sentence-edge measured evidence and protected numeric/negation rules apply.
- Approved ranges use exact original UTF-16 character offsets and half-open
  token indices. Corrected text cannot corroborate another correction. No
  replacement-internal measured timestamps or acoustic cut authority.
- Raw valid alignment currently is not saved on correspondence failure, and
  adapter lexical similarity <0.85 may reject eligible spans early. Task 2.4
  owns these changes; preserve runtime/model/confidence failure distinctions.
- Source formatting, service publication, diagnostics, pacing, acoustic,
  package and operator consumers are not yet adapted. Do not claim v3 runtime
  readiness from the new type surface.

## Required context

- [Tasks and phase plan](tasks.md): approved scope and exact pending order.
- [Complete proposal](proposal.md) and [complete design](design.md): bounded
  policy, exclusions, existing runtime integration and sibling ownership.
- Complete capability specs:
  [narration](specs/narration-subtitle-pipeline/spec.md),
  [timeline](specs/production-timeline/spec.md),
  [shell](specs/local-frontend-backend-shell/spec.md).
- [Exact v3 wire contract](evidence/v3-contract.md): full discriminants, fields,
  lifecycle, validator responsibilities and downstream owners; read in full.
- [Approved interface checkpoint](evidence/phase-1.md#approved-phase-and-interfaces):
  reuse this approval unless the contract materially changes.
- [Consumer inventory and baseline constraints](evidence/phase-1.md#task-11):
  preserve unaffected behavior and exact consumer ownership.
- [Change ledger](integration-ledger.md) and [planning audits](planning-audit.md):
  source/runtime closure and formal dependency/configuration scope.
- [Fixture helpers and 19-case corpus](../../../tests/31_reconcile-anchored-caption-spans/fixtures.ts),
  [capture README](../../../tests/31_reconcile-anchored-caption-spans/fixtures/README.md),
  [portable recognition fixture](../../../tests/31_reconcile-anchored-caption-spans/fixtures/story-of-jesus-timeline.json),
  [contract regression](../../../tests/31_reconcile-anchored-caption-spans/versioned-contract.test.ts):
  actual baseline versus synthetic cases, acceptance expectations and proof limits.
  No `/tmp` capture or workstation project is needed by deterministic tests.

## Supporting evidence

- [Task 1.2](evidence/phase-1.md#task-12): capture provenance, measured audio hash
  and duration, no inference/source modification, incomplete model revision.
- [Task 1.3](evidence/phase-1.md#task-13): exact tests/build, frozen policy
  comparison, inert surface, corrected extraction build and tool escalation.
- [Handoff verification](evidence/phase-1.md#section-handoff-verification):
  task/branch/ledger/link checks and documentation-only final validation.

## Integration ledger state and unfinished owners

Project [active index](../../../planning/integration-ledger.md): 41 Closed,
3 Deferred, 7 Open, 2 In progress. [Archive](../../../planning/integration-ledger-closed.md)
contains historical closed records; read relevant blocks only.
Local [ledger](integration-ledger.md): 2 Open, 2 In progress.

- [ICL-1](integration-ledger.md#icl-1) / PIL-50 In progress: verified boundary
  contract only; tasks 2.1–2.5 own v3 correspondence, source formatter/cache,
  durable diagnostics and publication/race acceptance.
- [ICL-4](integration-ledger.md#icl-4) / PIL-53 In progress: frozen legacy proof
  verified; tasks 2.5, 3.4, 4.3–4.5 own v3 successor/history/source safety.
- [ICL-2](integration-ledger.md#icl-2) / PIL-51 Open: tasks 3.1–3.4, 4.3–4.4
  own semantic/acoustic/paced/frozen-output compatibility and acceptance.
- [ICL-3](integration-ledger.md#icl-3) / PIL-52 Open: tasks 4.1–4.2, 4.5 own
  default startup/service/command/route/client/UI success and durable recovery.
- Sibling PIL-45–49 stay Open. PIL-49 explicitly owns its new acoustic-review
  consumers under sibling tasks 2.1/3.1/4.4/6.2; this change owns shipped
  acoustic consumer compatibility. No formal blocking change is declared.
- Unrelated deferrals PIL-6/36/37 remain unchanged and do not block Section 2.

**Resume:** Clear context → `/opsx:apply reconcile-anchored-caption-spans`.
Resume incomplete Phase 1 at task 2.1, retain approved interfaces/build command,
cross-check current code/ledger/evidence and rerun the focused suite before
editing. Stop after this handoff; do not begin Section 2 in this session.
<!-- END-MID-PHASE-HANDOFF:1 -->
