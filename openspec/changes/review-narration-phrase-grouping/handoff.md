<!-- PHASE-HANDOFF:2 -->
# ↳ Phase 2 Handoff — Section 3 complete

**Change/schema/branch** — `review-narration-phrase-grouping` / `spec-driven` / `review-narration-phrase-grouping`\
**Progress** — 8/13 overall · Phase 2: 3/3\
**Gate** — Operator-reported full test suite and build pass. Agent-run verification passed 106 focused Vitest tests, four Chrome cases and strict OpenSpec validation. [Exact commands, results and workspace](evidence/phase-2.md#phase-gate)\
**Build check** — `npm run build`\
**Test directory** — `tests/43_review-narration-phrase-grouping/`

**Decisions carried forward**

- [Approved plan carrier](../../../src/narration/numeric-speech-plan.ts#L59) exposes `groupedPhrase` and `effectiveBinding` for the exact approved occurrence. Task 4.1 owns their use in synthesis preflight and the recorded verified plan.
- [Default startup](../../../src/backend/start.ts#L390) supplies the registered `numericSpeech` runtime to both the approved reader and the active-script preparation reader. Preparation accepts a readable pending Script and does not authorize audio generation.
- [Typed preparation routes and client](evidence/phase-2.md#phase-2-public-contract-sweep) serve current review options and return committed batch/revoke state independently of the workflow refresh.
- [Baseline approval evidence](evidence/phase-1.md#task-11) and [mounted editorial proof](evidence/phase-2.md#task-33) preserve the distinction between pronunciation saves and linked edits. The former preserve the three approval states. After linked edits the whole bundle version can make Research Brief stale with the same hash. Guidance uses canonical stage currency and omits current stages.

**Patterns established**

- Respect server-owned project identity, half-open UTF-16 spans, exact source and revision checks, and typed per-occurrence recovery. Keep existing single-item read/set/revoke and original audio preview callers compatible.
- Use the batch result's `state` for current decisions and unresolved items. An idempotent retry may return an older original receipt. Acknowledge the persisted result before refreshing workflow, and preserve unsubmitted drafts during read-only recovery.
- Persist and revoke through narration activation. Preserve original history and bindings. Derive current applicable occurrence and approval authority independently. Only the exact approved decision plus verified audio and measured original support can authorize downstream artifacts.

**Approved contract sketches used by later phases**

- [Phase 1 interfaces](evidence/phase-1.md#approved-phase-and-interfaces) · [Phase 1 public contract sweep](evidence/phase-1.md#phase-1-public-contract-sweep)
- [Phase 2 interfaces](evidence/phase-2.md#approved-phase-and-interfaces) · [Phase 2 public contract sweep](evidence/phase-2.md#phase-2-public-contract-sweep)

**Design divergence**

- Suggestions use the bounded grammar and lexicon, and compatible edit applicability needs a unique literal context. The panel confirms the one validated complete grouping for a snapshot. Editorial scene links require unique literal ownership of the complete occurrence. Existing linked editing already supports successive version-checked saves. [Phase 1 choices](evidence/phase-1.md#design-divergence-and-implementation-choices) · [Phase 2 choices](evidence/phase-2.md#design-divergence-and-implementation-choices)

**Next phase covers** — Sections 4–5, Approved synthesis, caption and timeline consumers and end-to-end acceptance. First task 4.1 carries applicable groupings through preflight, exact provider request and verified audio plan, with zero provider calls for missing approval or remaining required blockers and explicit regeneration when relevant decisions change.

**Focused checks for next phase**

- `./node_modules/.bin/vitest run tests/43_review-narration-phrase-grouping tests/37_resolve-narration-pronunciation-blockers/reviewed-synthesis.test.ts tests/37_resolve-narration-pronunciation-blockers/reviewed-runtime.test.ts tests/32_resolve-numeric-acoustic-references/numeric-plan.test.ts --maxWorkers=2` checks the preparation contract, existing reviewed synthesis and plan regressions.

**Required context**

- [Tasks and phase plan](tasks.md) and [proposal](proposal.md).
- [Design decisions](design.md#decisions), especially continuity and shared approved generation/measurement.
- [Complete numeric speech spec](specs/numeric-speech-normalization/spec.md), [complete narration spec](specs/narration-subtitle-pipeline/spec.md), [complete timeline spec](specs/production-timeline/spec.md) and [complete local shell spec](specs/local-frontend-backend-shell/spec.md).
- The public contract sweeps linked above carry full discriminant sets, registration values, persisted choices and approved bindings. [Current integration and dependency audit](evidence/phase-2.md#phase-2-integration-and-dependency-audit) contains the outstanding ownership.

**Supporting evidence**

- [Service continuity and exact effective bindings](evidence/phase-1.md#task-23) · [Default runtime and authoritative acknowledgements](evidence/phase-2.md#task-31) · [Mounted grouping, batch drafts and pending approval](evidence/phase-2.md#task-32) · [Linked edits and approval pass](evidence/phase-2.md#task-33).

**Integration closure status** — Project index has 79 Closed, 3 Deferred, 2 In progress and 1 Open. This change has 2 In progress and 1 Open. ICL-1/PIL-83 and ICL-2/PIL-84 carry the remaining task 5.1 workflow/restart/ambiguity acceptance, and task 4.1 carries approved grouped-plan consumption. ICL-3/PIL-85 remains Open for tasks 4.1–4.3 and 5.2. [Change ledger](integration-ledger.md) · [Project ledger](../../../planning/integration-ledger.md)

**Resume** — Clear context and run `/opsx:apply review-narration-phrase-grouping`.
<!-- END-PHASE-HANDOFF:2 -->
