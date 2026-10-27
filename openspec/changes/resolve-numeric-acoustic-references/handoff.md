<!-- MID-PHASE-HANDOFF:1 -->
# Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` / `resolve-numeric-acoustic-references`
**Trigger:** Section 1 completed; recommended fresh-session handoff for Section 2's substantial implementation/empirical workload; user chose `ok create the handoff`.
**Boundary assessment:** Existing contracts, ledger and acceptance data are durable; eight implementation/evaluation tasks remain in this phase. No context percentage is asserted. [Detailed assessment](evidence/phase-1.md#section-1-boundary-assessment).
**Progress:** 3/30 overall; Phase 1: 3/11; Phase 1 of 3 remains incomplete.
**Completed section:** 1. Contract inventory and failing regressions (approved correction: green characterization and acceptance data).
**Next section:** 2. Numeric normalization and complete group resolution.
**Last completed task:** 1.3 — executable acceptance data and data-contract checks.
**Next task:** 2.1 — implement one complete-expression semantic parser shared with existing lexical authority, preserving original ranges/meaning, protected edges and precise unsupported recovery.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`
**Build check:** `npm run build`; [selection](evidence/phase-1.md#approved-interface-and-scope), [passing proof](evidence/phase-1.md#task-13). Retain this command at the Phase 1 gate.

**Focused verification:**
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references --maxWorkers=2` → 2 files / 8 tests passed.
- `openspec validate resolve-numeric-acoustic-references --strict` → passed.
- `git diff --check` → passed.
- On resume, cross-check these claims and rerun the focused selection before editing.

**RED/GREEN evidence since previous handoff:**
- No previous handoff; no runtime behavior implemented and no behavior RED claimed.
- 1.1: design inventory; existing compatibility baseline 3 files / 44 tests passed.
- 1.2: three passing characterizations reproduce the current public numeric reference gap while preserving inputs.
- 1.3: five passing acceptance-data checks; build passed. These are not parser/resolver acceptance.
- [Task evidence](evidence/phase-1.md#task-11), [characterization](evidence/phase-1.md#task-12), [matrix](evidence/phase-1.md#task-13).

**Changed public surfaces and carried decisions:**
- No production export, registration, schema implementation or runtime behavior changed.
- `tests/32_resolve-numeric-acoustic-references/reference-characterization.test.ts` reproduces algorithm-3 twelve/12, 12/12 and 1989/1989: contexts reject digit references while expected lookup returns digits. Replace diagnostic failure expectations when tasks 2.2–2.3 implement acceptance; do not preserve the bug as policy.
- `tests/32_resolve-numeric-acoustic-references/numeric-acceptance-matrix.ts` exports correspondence/rejection/policy/ownership/authority datasets. They are acceptance inputs, not normalized parser output or acoustic proof.
- Phase 1 interface approach remains approved; reuse it unless materially changed. The user separately approved the task-order correction: Section 1 stays green; each owning Section 2 behavior family starts with meaningful public RED and reaches GREEN within its task. [Approval](evidence/phase-1.md#task-order-correction-approval).
- Parser, plan composition and reference-group seams are specified in the inventory. Preserve display text, raw measurements, complete original IDs/support, recognition-only removals and all cut thresholds. Both request and expected lookup must consume one group result.
- Version allocations: numeric/reference/candidate policy v1; numeric document/plan/decision schema 1; narration schema 3; reconciliation schema 3/algorithm 4; acoustic evidence schema 2/algorithm 3; pacing schema/algorithm 3. These are design allocations, not formats already implemented. Legacy reads remain frozen; explicit refresh/generation writes successors. Full contracts and compatibility rules are Required context below.
- New-synthesis defaults are intent, never historical evidence. Historical candidates require task 2.7's empirical policy; unsupported automatic families stay review-required. Choice/plan/counterpart conflicts block. Pronunciation never establishes a safe cut.
- Persistence, provider atomicity, startup, JSON DELETE and binary preview, service/HTTP/client/UI and readiness wiring remain Phase 2; real production/browser/audio acceptance remains Phase 3.

**Required context:**
- [Tasks and phase plan](tasks.md): complete; exact scope, approved task correction and next task.
- [Contract inventory](contract-inventory.md): complete; pure interfaces, exact version allocations, transport/error/source contracts, consumers and sibling ownership. These contracts constrain new writes.
- [Numeric normalization spec](specs/numeric-speech-normalization/spec.md): complete; families, limits, interpretation, planning and historical resolution invariants.
- [Narration spec](specs/narration-subtitle-pipeline/spec.md): complete; legacy/current correspondence and synthesis/display separation.
- [Timeline spec](specs/production-timeline/spec.md): complete; group ownership, reference/evidence/cache/freshness and cut safeguards.
- [Shell spec](specs/local-frontend-backend-shell/spec.md): complete; future reachable typed recovery and pronunciation lifecycle.
- [Design](design.md), [proposal](proposal.md), [dependency/configuration audit](planning-audit.md): complete; intended behavior, phase ownership, empirical-policy limitations and setup owners.
- [Change ledger](integration-ledger.md): all six records; [project active index](../../../planning/integration-ledger.md) and relevant PIL-45/48/49/54/55 records. Archive exists at [project archive](../../../planning/integration-ledger-closed.md); no wholesale archive read is needed.
- All three files in `tests/32_resolve-numeric-acoustic-references/`: current diagnostics, typed acceptance data and integrity tests. Inspect the actual production seams named in the inventory before implementing.

**Supporting evidence:**
- [Approved phase/interface](evidence/phase-1.md#approved-interface-and-scope) and [approved task correction](evidence/phase-1.md#task-order-correction-approval).
- [Task 1.1](evidence/phase-1.md#task-11), [task 1.2](evidence/phase-1.md#task-12), [task 1.3](evidence/phase-1.md#task-13).
- [Boundary assessment](evidence/phase-1.md#section-1-boundary-assessment) and [handoff verification](evidence/phase-1.md#section-1-handoff-verification).

**Integration ledger state:** Project: 4 Open / 3 In progress / 3 Deferred / 45 Closed (55 index IDs); local: 2 Open / 4 In progress. ICL-1/2/4/5 In progress; ICL-3/6 Open. PIL-45/49/54 In progress; PIL-48/55 Open; reciprocal statuses verified. No record closed/deferred. Unrelated Deferred PIL-6/36/37 are outside scope and not consumed.
**Unresolved obligations:**
- ICL-1/PIL-45: parser/resolver/candidate work 2.1–2.7; runtime evidence/freshness 3.1–3.2 and Phase 3. Sibling contextual cut acceptance remains independent.
- ICL-2/PIL-49: complete current/legacy groups, removals and no internal cuts 2.1–2.6; downstream publication 3.2/3.6 and Phase 3.
- ICL-4: family extension docs and empirical candidate/setup proof 2.4–2.8, 4.4 and 5.3–5.4. No automatic family is empirically qualified yet.
- ICL-5/PIL-54: deterministic readings/pure plans 2.5–2.6; actual synthesis/atomic provenance/correspondence 3.4–3.6; real provider proof 5.5.
- ICL-3/PIL-48: actual-source persisted diagnostics/mounted recovery 4.1–4.7 and Phase 3; sibling owns general cut review.
- ICL-6/PIL-55: read/set/revoke/preview persistence and startup/transport/UI reachability 4.2–4.7, 5.6.
- Full Phase 1 suite/build/integration/dependency/public-surface gate remains task 2.8; this handoff supplies focused checks only.

**Resume:** Clear context, then run `$openspec-apply-change resolve-numeric-acoustic-references` (or `/opsx:apply resolve-numeric-acoustic-references`). Resume incomplete Phase 1 at task 2.1 after the prescribed cross-check and focused rerun.
<!-- END-MID-PHASE-HANDOFF:1 -->
