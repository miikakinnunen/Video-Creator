<!-- PHASE-HANDOFF:1 -->
# Phase 1 handoff — Sections 1–2 complete

**Change, schema, branch** `resolve-narration-pronunciation-blockers` · `spec-driven` · `resolve-narration-pronunciation-blockers`

**Progress** 6/11 tasks overall · 6/6 in Phase 1

**Gate** Operator full-suite pass with four workers, 25 affected tests passed after a test-only type correction, and agent build and strict OpenSpec validation passed. [Commands and results](evidence/phase-1.md#phase-gate)

**Build check** `npm run build`

**Test directory** `tests/37_resolve-narration-pronunciation-blockers/`

**Decisions carried forward**

- `ReviewedWording` is `as-written` or `spoken` with exact submitted text. Decisions bind a single current approved occurrence, use fresh revision and binding checks, and keep historical v1 decisions readable.
- A v2 audio-bound plan retains exact provider text, the approved and spoken ranges, and the decision identity. Replay validates the plan, source, provider and audio identity. `selectionReason: "reviewed"` identifies reviewed entries and has no legacy `NumericMeaning` field.
- Stage diagnostics can report expected spoken text, and a verified current conflict can expose bounded original WAV playback. The existing diagnostic review route rejects caption acceptance for a reviewed mismatch. The pending/stale state for one segment remains separate from the generation readiness of other segments.

**Patterns established**

- A saved decision supplies expected synthesis wording. The measured source supplies observed wording and timing. Phase 2 must preserve complete, unique measured support, and acoustic cuts still require independent evidence.
- Keep approved display, raw recognition and historical artifacts immutable. Currentness changes on explicit choice/source/audio changes and flows through the existing pipeline. Changes to trusted evidence require the ordinary regeneration or refresh action.

**Approved contracts** Read the complete discriminants, exact fields and source paths in [Phase 1 public contracts](evidence/phase-1.md#phase-1-public-contracts).

**Design divergence** The phase matches the approved pronunciation contract. Pending approved segment rows and a post-action refresh guard implement its scoped generation and concurrency requirements. The separately requested test maintenance moved only project-dependent checks to the opt-in sample suite.

**Next phase** Sections 3–4 cover timing, captions, production reference validation, end-to-end verification and instructions. Next is task 3.1, which binds current reviewed plans to original measured correspondence, persisted replay and cached refresh, then publishes approved wording in rich JSON, SRT and VTT.

**Focused regression checks for Phase 2**

- `npm test -- tests/37_resolve-narration-pronunciation-blockers` covers captured phrases, protected meaning, exact occurrence, v2 decision/plan and controlled runtime behavior.
- `npm test -- tests/32_resolve-numeric-acoustic-references/{numeric-caption-publication,numeric-correspondence,reference-groups,numeric-cache}.test.ts` covers shared caption/reference handling and reusable measured evidence.

**Required context**

- [Phase plan and Phase 2 tasks](tasks.md) define exact scope and next task.
- [Design](design.md) defines one generation-to-publication plan, immutable raw recognition, version compatibility and independent acoustic evidence.
- [Numeric normalization](specs/numeric-speech-normalization/spec.md), [narration and subtitle pipeline](specs/narration-subtitle-pipeline/spec.md), [production timeline](specs/production-timeline/spec.md) and [local shell](specs/local-frontend-backend-shell/spec.md) specify independent measurement, publication, freshness and operator diagnostics.
- [Phase 1 public contracts](evidence/phase-1.md#phase-1-public-contracts) give exact persisted and wire contracts consumed by Phase 2.

**Supporting evidence**

- [Reviewed decision proof](evidence/phase-1.md#task-12) covers validation, source/range and revision binding, restart, revocation and legacy compatibility.
- [Audio activation proof](evidence/phase-1.md#task-13) covers exact submitted text, full and scoped preflight, verified audio and rollback.
- [Default runtime and stage proof](evidence/phase-1.md#task-23) covers mounted generation after reload, stale segment recovery and measured mismatch playback with controlled external boundaries.
- [Passing gate and integration audit](evidence/phase-1.md#phase-gate) establish the tested branch, build, and current obligation ownership.

**Integration closure** Project counts are 65 Closed, 3 Deferred, 2 In progress and 1 Open. ICL-1/PIL-69 remains In progress for configured model acceptance (4.1). ICL-2/PIL-70 remains In progress for measured captions, cached refresh, export and live provider acceptance (3.1, 3.3, 4.1). ICL-3/PIL-71 remains Open for production freshness and acoustic evidence (3.2–3.3). The three project deferrals do not gate Phase 2. [Change ledger](integration-ledger.md) · [Gate audit](evidence/phase-1.md#phase-1-integration-audit)

**Resume** Start a fresh session with `$openspec-apply-change resolve-narration-pronunciation-blockers`.
<!-- END-PHASE-HANDOFF:1 -->
