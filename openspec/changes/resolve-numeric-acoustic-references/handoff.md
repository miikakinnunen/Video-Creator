<!-- PHASE-HANDOFF:1 -->
# Phase 1 Handoff — Sections 1–2 complete

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` / `resolve-numeric-acoustic-references`
**Progress:** 11/30 overall; Phase 1: 11/11; Phase 1 of 3 complete.
**Gate:** 391 files / 2611 tests passed, 6 files / 8 opt-in tests skipped; post-suite build passed. [Exact current proof and limitations](evidence/phase-1.md#phase-gate).
**Build check:** `npm run build` (carried approved command, run after the final suite).
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.

**Decisions carried forward:**
- Shared `english-numeric-speech-v1` parser owns exact complete semantics and bounded English readings. User approved separate 64 UTF-16 notation / 512 spoken-expression limits; integer maximum 999999999999, six fractional digits and eight-reading cap remain. [Approval](evidence/phase-1.md#expression-limit-correction-approval).
- Original UTF-16/token ranges and complete measured IDs/outer support remain indivisible. Default lexical matching remains frozen for recorded reconciliation; explicit new-policy matching and acoustic grouping use the shared parser. Preserve raw/confidence/audio/caption identities, removals, missing articles and all acoustic/PCM/crop/frame cut limits.
- Both `createSpeechEdgeContexts` and `sceneSpeechEdgeReference` now use `resolveTimelineAcousticReferenceGroups`. Structured actual-source issues exist at that boundary; provider persistence/stage projection still needs 4.1. `ProductionTimelineCurrentInputs.numericSpeechAuthorities` and `.numericSpeechCandidateEvidence` are normalized optional injected handoffs, not runtime storage readers or disk schemas.
- Pure `composeNumericSpeechPlan` / `validateNumericReading` bind exact intent, script/document/choice snapshots and original versus spoken maps. They perform no synthesis, recognition, persistence or independent audio verification. Normal narration still sends `segment.text`; 3.4–3.5 must wire exact spoken requests and atomic verified audio provenance.
- Candidate policy `numeric-lexical-candidates-v1` freezes mean >= .95, every character >= .8, competitor separation >= .1, crop spread <= .04 seconds for .1/.18 crops. **No automatic family is qualified.** Real historical 12 had highest TWELVE means but failed minimum-character/crop criteria; all eight families remain review-required. No selected-success result or score/default fallback exists. [Empirical evidence](evidence/phase-1.md#task-27), [durable scores](evidence/numeric-candidate-evaluation.json).
- Allocated production successors remain narration schema 3, reconciliation schema 3/algorithm 4, acoustic schema 2/algorithm 3, pacing schema/algorithm 3. None has a new runtime writer yet. Plan schema 1 is implemented as pure intent only. Preserve historical readers and explicit-successor rules from the inventory.
- At Phase 2's interface checkpoint, settle bounded public/persisted expression-ID representation before 3.1/4.2/4.6: current internal IDs encode complete source text, so direct preview URL transport can exceed bounds. ICL-6/PIL-55 owns this. No new ID format was silently adopted.

**Patterns established:**
- One numeric authority; no consumer-specific grammar, project/value exception, default-as-history, changed semantic override or invented internal timing.
- Public behavior work uses RED–GREEN within the owning task. Tests 1.2–1.3 were baseline/data only; old numeric failure expectations have now been replaced with acceptance. Task 2.8's year-cue audit repair has its own public RED and is included in the green full gate.
- Input plan/choice/candidate objects are normalized trusted-reader boundaries. Phase 2 must validate real schema/source/model/audio identities, commit-time revisions and current-readiness hashes rather than passing arbitrary client assertions into pure consumers.
- Keep proof in phase evidence, current obligations compact in ledgers, and handoffs resumable. Full discriminants/fields and non-self-enforcing obligations are mandatory context in the public contract audit.

**Approved contract sketches used by later phases:**
- [Public contract audit](phase-1-public-contract-audit.md): complete implemented unions/statuses, functions, exact fields/policies, version staging, preservation and runtime owners.
- [Contract inventory](contract-inventory.md): exact allocated production versions and typed read/set/revoke/preview operations, JSON DELETE/binary preview, error/revision/containment and transaction ownership.
- New Phase 2 interface approval is required before implementation; the earlier approval covers Phase 1 only. Include the public-ID decision and all persistence/provider/transport seams in that checkpoint.

**Design divergence:** Only the approved split length limits amend the design. Empty automatic eligibility and exact-precision monetary wording follow its conservative policy. No persistence/UI/ready-plan capability is claimed from this boundary phase.

**Next phase covers:** Sections 3–4, 13 tasks — narration/evidence/provenance/freshness plus reachable pronunciation lifecycle. Next task **3.1**: bind numeric/reference/candidate policy, wording/provenance, revisions and original group ownership into evidence/context and correction validation. Task 3.3's Phase 2 full gate must run after Section 4 wiring, as the plan requires.

**Focused checks for next phase:**
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts --maxWorkers=2` — parser/readings/plans/reference/candidate/current/legacy/accent/bundle boundaries.
- `openspec validate resolve-numeric-acoustic-references --strict` and `git diff --check`.

**Required context:**
- [Task artifact/phase plan](tasks.md), [proposal](proposal.md), [design](design.md), [planning audit](planning-audit.md): complete phase scope and ownership.
- [Numeric spec](specs/numeric-speech-normalization/spec.md), [narration spec](specs/narration-subtitle-pipeline/spec.md), [timeline spec](specs/production-timeline/spec.md), [shell spec](specs/local-frontend-backend-shell/spec.md): complete capabilities before using them.
- [Public contract audit](phase-1-public-contract-audit.md) and [inventory](contract-inventory.md): complete; all current contracts, future allocations and pending ID seam.
- Current public modules: `src/shared/numeric-speech.ts`, `speech-lexical-spans.ts`, `speech-lexical-equivalence.ts`; `src/narration/numeric-speech-plan.ts`; `src/timeline/numeric-acoustic-references.ts`, `numeric-candidate-policy.ts`, `timeline-acoustic-reference-groups.ts`, `speech-edge-contexts.ts`, `scene-acoustic-boundaries.ts`, `timeline-input-reader.ts`. Inspect actual implementation/types before consuming or versioning them.
- All files in `tests/32_resolve-numeric-acoustic-references/` and [developer policy](../../../docs/numeric-speech.md): matrix, public proof and reproducible empirical probe.
- [Change ledger](integration-ledger.md); [project active index](../../../planning/integration-ledger.md) and relevant PIL-45/48/49/54/55 blocks. [Archive](../../../planning/integration-ledger-closed.md) exists; no wholesale archive read needed.

**Supporting evidence:**
- [Approved phase/interface](evidence/phase-1.md#approved-interface-and-scope), [task-order correction](evidence/phase-1.md#task-order-correction-approval), [length correction](evidence/phase-1.md#expression-limit-correction-approval).
- [Parser](evidence/phase-1.md#task-21), [resolver](evidence/phase-1.md#task-22), [consumer wiring](evidence/phase-1.md#task-23), [compatibility](evidence/phase-1.md#task-24), [readings](evidence/phase-1.md#task-25), [plans/custom semantics](evidence/phase-1.md#task-26), [candidate empirical policy](evidence/phase-1.md#task-27).
- [Current full gate](evidence/phase-1.md#phase-gate), [superseded Section 1 handoff](evidence/phase-1.md#superseded-section-1-handoff). Earlier failed/aborted runs are historical and do not replace the current gate.

**Integration closure status:** Project: 4 Open / 3 In progress / 3 Deferred / 45 Closed (55 index IDs). Local: 2 Open / 4 In progress. No newly Closed/Deferred record. ICL-1/2/4/5 remain boundary-only In progress with exact Phase 2/3 owners; ICL-3/6 remain Open. PIL-45/49/54 In progress; PIL-48/55 Open. [Exact remaining owners](phase-1-public-contract-audit.md#current-versions-and-deferred-runtime-ownership). Unrelated Deferred PIL-6/36/37 are not consumed.

**Preservation/cleanup:** One WAV copied for the lexical probe, original/copy hashes verified and disposable media removed. No original project/raw/editorial/audio/package write, TTS or ASR. No smoke server/browser launched. Existing watch server appended `.dev-server/backend.log`; it was left intact.

**Resume:** Clear context, then run `$openspec-apply-change resolve-numeric-acoustic-references` (or `/opsx:apply resolve-numeric-acoustic-references`). Resume from this completed Phase 1 boundary, cross-check required contracts/evidence and obtain the Phase 2 interface approval before task 3.1.
<!-- END-PHASE-HANDOFF:1 -->
