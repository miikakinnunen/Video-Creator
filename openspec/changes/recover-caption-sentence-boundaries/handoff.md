<!-- PHASE-HANDOFF:1 -->
# Phase 1 handoff — Sections 1–2 complete

**Change / schema / branch**  
`recover-caption-sentence-boundaries` / `spec-driven` / `recover-caption-sentence-boundaries`

**Progress**  
6 of 11 tasks complete. All six Phase 1 tasks are complete.

**Gate**  
Operator-reported full-suite and build pass. Agent-run focused suite passed with 429 tests and 2 opt-in render tests skipped. [Exact commands and audit](evidence/phase-1.md#phase-gate)

**Build check**  
`npm run build`

**Test directory**  
`tests/38_recover-caption-sentence-boundaries/`

## Decisions carried forward

- `CaptionCorrespondenceConflict.sentenceBreakCandidate` can carry one proposed break from original measured words. The backend must still verify that one registered WAV excerpt covers the mismatch and both sides of the break before exposing the review action.
- Explicit timing generation and cached refresh enable original measured break inference. Persisted replay uses `sentenceBreakSupport: "original-measured-context-v1"` to replay the same rules. Read earlier policies under their saved semantics. Keep the approved script, verified audio binding, raw recognition and original times authoritative.
- Preserve the existing narration preview, scoped audio, and wording-review entry points. Bind confirmation to the candidate, current script approval, segment, WAV and raw timing, then revalidate on save and apply. Explicit cached refresh publishes the decision. Retain independent scene-cut verification.
- Reuse the production caption successor and freshness paths. The automatic path already verifies history preservation and dependent readiness. Phase 2 must repeat that proof for listening confirmation.

## Approved contract and design

The approved Phase 1 contract covers original measured break evidence, versioned proof and replay, and the existing publication path. The Phase 2 typed decision and verified excerpt require the next interface checkpoint. Phase 1 follows design decisions 1, 2 and 4. [Approved interface](evidence/phase-1.md#interface-approval) · [Candidate and proof contract](evidence/phase-1.md#candidate-and-provenance-for-phase-2) · [Public surface sweep](evidence/phase-1.md#public-surface-sweep)

## Next phase

Sections 3–4 cover confirming wording and sentence break, operator guidance, and final verification.

Task 3.1 exposes one eligible proposed break and a verified excerpt spanning the mismatch and break through the existing stage read and scoped audio operations. Exercise unavailable, stale, and ambiguous passages.

Focused checks for Phase 2 context

- `./node_modules/.bin/vitest run tests/38_recover-caption-sentence-boundaries --maxWorkers=2` verifies matching, candidate/proof replay, and automatic publication.
- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-operator.test.tsx --maxWorkers=2` verifies the existing wording and equivalent-number listening flows through the normal shell.

## Required context

- [Tasks](tasks.md) and [design decisions 1–4](design.md#decisions) define the remaining scope and the review/publication contracts.
- [Narration/subtitle spec](specs/narration-subtitle-pipeline/spec.md) and [local shell spec](specs/local-frontend-backend-shell/spec.md) define complete relevant capabilities and scenarios.
- [Phase 2 candidate and provenance](evidence/phase-1.md#candidate-and-provenance-for-phase-2) and [public surface sweep](evidence/phase-1.md#public-surface-sweep) define exact fields, status values, route names, and replay constraints.
- [Change ledger](integration-ledger.md) and [project index](../../../planning/integration-ledger.md#record-index) identify the remaining runtime owners.

## Supporting evidence

- [Task 1.3](evidence/phase-1.md#task-13) verifies source-bound replay and earlier-policy reads.
- [Task 2.1](evidence/phase-1.md#task-21) verifies default timing, cached refresh, preview/reload, JSON/SRT/VTT, and immutable original sources.
- [Task 2.2](evidence/phase-1.md#task-22) verifies the automatic downstream successor, immutable history, and independent cut rejection. [Task 2.3](evidence/phase-1.md#task-23) records the focused suite and build.

## Integration closure

Project index has 69 Closed, 3 Deferred, 1 Open and 1 In progress. The change has 1 Closed, 1 Open and 1 In progress.

- [ICL-1 / PIL-72](integration-ledger.md#icl-1) is Closed after the automatic generation, refresh and export proof.
- [ICL-2 / PIL-73](integration-ledger.md#icl-2) is Open. Phase 2 tasks 3.1–4.1 own the listening review path through cached publication and browser verification.
- [ICL-3 / PIL-74](integration-ledger.md#icl-3) is In progress. Phase 2 task 4.2 owns listening-confirmation freshness, with automatic propagation already verified.

**Resume**  
Clear context and run `/opsx:apply recover-caption-sentence-boundaries`.
<!-- END-PHASE-HANDOFF:1 -->
