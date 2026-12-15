<!-- PHASE-HANDOFF:1 -->
# Phase 1 Handoff — Section 1 complete

**Change/schema/branch:** `match-long-narration-sections` / `spec-driven` / `match-long-narration-sections`  
**Progress:** 3/8 · Phase 1: 3/3  
**Gate:** Operator-reported full suite and build passed. Strict OpenSpec validation and whitespace check passed. [Exact commands and proof](evidence/phase-1.md#phase-gate)  
**Build check:** `npm run build`  
**Test directory:** `tests/44_match-long-narration-sections/`

## Decisions carried forward

- `reconcileScriptSpeechTiming(input, { windowed: true })` provides current windowed generation. `resolveReconciledSpeechTiming` verifies persisted window proofs and replays earlier versions with their recorded policy. [Generation and replay](../../../src/narration/script-word-reconciliation.ts#L35)
- Keep complete source segment coordinates, original word and phrase ownership, measured times and source-bound reviews. A new match only becomes current under existing publication freshness and atomic activation checks. Partition failures stay separate from ordinary wording reviews and missing or stale alignment. [Approved interface](evidence/phase-1.md#approved-scope-and-interfaces) · [Exact public contracts and result values](evidence/phase-1.md#public-surfaces-and-integration-audit)
- **Design divergence:** None in Section 1. The current proof adds a nested versioned envelope to the existing anchored and numeric outer versions. [Replay contract](evidence/phase-1.md#task-13)

## Next phase

Phase 2 covers Section 2, Runtime publication and Narration recovery, and Section 3, Compatibility and long-project acceptance. Next is Task 2.1, wiring windowed results through normal timing generation, explicit cached refresh and current proof validation under default startup. Preserve source bindings, saved reviews, atomic publication and freshness. Verify no synthesis or recognition on cached refresh and no partial current captions after a failed window.

Focused boundary check for Phase 2: `./node_modules/.bin/vitest run tests/44_match-long-narration-sections tests/31_reconcile-anchored-caption-spans/versioned-contract.test.ts tests/38_recover-caption-sentence-boundaries/sentence-break-replay.test.ts --maxWorkers=2`. It covers matching, review, deterministic replay and version compatibility. Phase 2 adds default-runtime and operator proof.

## Required context

- [Proposal](proposal.md), [task plan and checkboxes](tasks.md), [design decisions](design.md#decisions), and [integration ledger](integration-ledger.md).
- Complete [narration-subtitle-pipeline spec](specs/narration-subtitle-pipeline/spec.md) and [local-frontend-backend-shell spec](specs/local-frontend-backend-shell/spec.md).
- [Public surfaces and integration audit](evidence/phase-1.md#public-surfaces-and-integration-audit). This records exact persisted fields, status values, source invariants and runtime owners. Cross-check the matcher, speech-timing types and reconciliation entry points it links before wiring the runtime.

## Supporting evidence

- [Task 1.1](evidence/phase-1.md#task-11) records the existing Book of Enoch guard and source bindings. [Task 1.2](evidence/phase-1.md#task-12) covers bounded matching and scoped failures. [Task 1.3](evidence/phase-1.md#task-13) covers coverage and replay. [Phase gate](evidence/phase-1.md#phase-gate) records verification and workspace identity.

## Integration closure status

Project index has 82 Closed, 3 Deferred and 2 In progress. The two change-local records are In progress. [ICL-1 / PIL-86](integration-ledger.md#icl-1) carries to Tasks 2.1, 2.2 and 3.2 for runtime publication, recovery and project replay. [ICL-2 / PIL-87](integration-ledger.md#icl-2) carries to Tasks 3.1 and 3.3 for default exports, timeline and compatibility acceptance. No Deferred record applies to this change.

**Resume:** Clear context and run `/opsx:apply match-long-narration-sections`.
<!-- END-PHASE-HANDOFF:1 -->
