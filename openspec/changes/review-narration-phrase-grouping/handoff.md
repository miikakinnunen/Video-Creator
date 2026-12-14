<!-- PHASE-HANDOFF:1 -->
# ↳ Phase 1 Handoff — Sections 1–2 complete

**Change/schema/branch:** `review-narration-phrase-grouping` / `spec-driven` / `review-narration-phrase-grouping`  
**Progress:** 5/13 · Phase 1: 5/5  
**Gate:** Operator-reported full test suite and build pass. Agent-run focused verification passed 267 tests in 16 files, with strict OpenSpec validation. [Exact commands, workspace and outcomes](evidence/phase-1.md#phase-gate)  
**Build check:** `npm run build`  
**Test directory:** `tests/43_review-narration-phrase-grouping/`

**Decisions carried forward**

- [Shared rejected-phrase validator](../../../src/shared/numeric-speech.ts#L585) verifies the complete span and preserves source wording. Context and a validated suggestion are separate response fields. Supported readings and the bounded existing-audio path keep their existing controls and evidence.
- [Preparation service](../../../src/narration/numeric-speech-service.ts#L194) exposes `readNumericSpeechPreparation`, `saveNumericSpeechReviewBatch` and `revokeNumericSpeechReview`. The current generation reader remains approval-gated. [Default graph](../../../src/backend/start.ts#L390) already injects the runtime as `numericSpeech` with read-only preparation approval access.
- [Approved consumer contract](../../../src/narration/numeric-speech-plan.ts#L59) carries `groupedPhrase` and `effectiveBinding` under the exact approved occurrence. Synthesis plan use is task 4.1.
- The [baseline](evidence/phase-1.md#task-11) isolated the approval effects. Pronunciation saves left the three approvals current. Linked editorial edits made the dashboard request Research Brief despite an unchanged hash. The fixture accepted two linked edits before approval. Preserve this distinction in workflow recovery and acceptance.

**Patterns established**

- Respect server-owned project identity, half-open UTF-16 ranges, exact snapshot/revision checks, and typed per-occurrence recovery. Preserve legacy single-item read/set/revoke and original audio preview callers.
- Use the batch result's `state` as current. A retry can carry an older `committedRevision` and original receipt decisions. Acknowledge the persisted result before refreshing workflow, and preserve unresolved items and unsubmitted drafts during read-only recovery.
- Persist and revoke through the existing activation boundary. History and original bindings are immutable. Revalidation derives current occurrence and approval authority.

**Approved contract sketches used by later phases**

- [Approved Phase 1 interfaces](evidence/phase-1.md#approved-phase-and-interfaces) · [Complete public sweep and exact discriminants](evidence/phase-1.md#phase-1-public-contract-sweep)

**Design divergence**

- Automatic suggestions use bounded grammar and a measurement/count-noun lexicon. Compatible edits require a unique literal context in the recorded and current section. See [design choices and verified baseline](evidence/phase-1.md#design-divergence-and-implementation-choices).

**Next phase covers:** Section 3, Default runtime and Narration approval flow. First task 3.1 wires grouped review and batch save through startup, public commands, typed HTTP/client and the canonical Narration/workflow reads, retaining committed acknowledgements through follow-up read failures and exposing exact current blockers and prerequisites.

**Focused checks for next phase**

- `./node_modules/.bin/vitest run tests/43_review-narration-phrase-grouping tests/37_resolve-narration-pronunciation-blockers/reviewed-runtime.test.ts tests/41_acknowledge-editorial-and-source-saves/workflow-mutation.test.ts --maxWorkers=2` checks the current service, shipped Narration routes and prior acknowledgement behavior. Extend the checks in the existing test directory as Phase 2 adds new entry points.

**Required context**

- [Tasks and phase plan](tasks.md) and [proposal](proposal.md).
- [Design decisions](design.md#decisions), especially the group editor, independent save, and applicability decisions. [Complete local shell spec](specs/local-frontend-backend-shell/spec.md), [complete numeric speech spec](specs/numeric-speech-normalization/spec.md), and [complete narration spec](specs/narration-subtitle-pipeline/spec.md) cover the review flow and approved synthesis gate.
- [Public contracts](evidence/phase-1.md#phase-1-public-contract-sweep) list all statuses/discriminants, persisted fields, registration and type contracts. [Dependency and integration audit](evidence/phase-1.md#phase-1-integration-and-dependency-audit) gives exact remaining ownership.
- The existing [HTTP family](../../../src/backend/numeric-speech-routes.ts), [type contracts](../../../src/shared/numeric-speech-contracts.ts), [commands](../../../src/entrypoint/numeric-speech-command.ts), [client](../../../src/frontend/api-client.ts), [Narration panel](../../../src/frontend/numeric-speech-panel.tsx) and [canonical workflow projection](../../../src/backend/workflow-projection.ts) are the application entry points to cross-check.

**Supporting evidence**

- [Grouping verification](evidence/phase-1.md#task-12) · [Pending script source proof](evidence/phase-1.md#task-21) · [Atomic saves and retry](evidence/phase-1.md#task-22) · [Continuity and revocation](evidence/phase-1.md#task-23).

**Integration closure status:** Project index has 79 Closed, 3 Deferred, 2 In progress and 1 Open. This change has 2 In progress and 1 Open. ICL-1/PIL-83 and ICL-2/PIL-84 carry Phase 2 wiring and task 5.1 runtime proof. ICL-3/PIL-85 stays Open for tasks 4.1–4.3 and 5.2. No project deferral applies to this change. [Change ledger](integration-ledger.md) · [Project ledger](../../../planning/integration-ledger.md)

**Resume:** Clear context → `/opsx:apply review-narration-phrase-grouping`
<!-- END-PHASE-HANDOFF:1 -->
