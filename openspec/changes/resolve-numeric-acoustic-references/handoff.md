<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 task checkpoint — INCOMPLETE

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User explicitly requires a continuation question after every task
to control usage. This is a user-requested task boundary, not section/phase
completion. Wait for approval before starting the next task.
**Progress:** 13/30 overall; Phase 2 Sections 3–4: 2/13.
**Last completed:** 3.2; **Next:** 3.4. Task 3.3 remains the full Phase 2 gate
after Section 4. Sections 3–4 are approved, but task continuation is now user-blocking.
**Build check:** `npm run build` — passed after final test corrections.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Workspace state:** Implementation, tests and planning updates are uncommitted
in this shared working tree. Preserve them; do not reset or recreate Phase 1.
No task 3.4 implementation has started. The user chose a fresh-session handoff
on 2026-10-28 because of usage/context load.

**Next-session starting point:**
- Cross-check this checkpoint against task 3.1/3.2 evidence and current code.
  Reuse the approved Phase 2 interface; no new phase/interface approval is needed
  unless a material contract changes. Obtain task 3.4 continuation approval if
  the user's resume request does not already explicitly authorize it.
- Rerun focused resume checks:
  `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts --maxWorkers=2`.
  These avoid package subprocesses; package/full checks have the documented
  sandbox restriction and need outside-sandbox execution when required.
- For 3.4 inspect `generateNarration` in
  `src/narration/narration-subtitle-service.ts`: it still sends `segment.text`.
  Use the approved `composeNumericSpeechPlan` and current-reader contracts to
  preflight every requested segment before any provider generation call; an
  unresolved expression blocks the requested batch without touching prior audio.
  A single-segment request preflights that segment and preserves others. Prove
  exact spoken requests, unchanged display text and zero provider calls when
  blocked through public RED–GREEN tests. Atomic activation/provenance is 3.5;
  complete caption mapping is 3.6. Do not fold those tasks into 3.4.
- Finish and record exactly one task, then ask the user whether to continue.

**Approval and behavior evidence:**
- [Approved Phase 2 interfaces](evidence/phase-2.md#resume-audit-and-proposed-interface).
- [Per-task continuation instruction](evidence/phase-2.md#task-by-task-continuation-preference).
- [3.1 public RED/GREEN and contracts](evidence/phase-2.md#task-31).
- [3.2 public RED/GREEN, exact verification and limitations](evidence/phase-2.md#task-32).

**Verification:** Affected narration/pacing/reconciliation/package selection:
1197 passed / 2 failed / 2 opt-in skipped, then both failed files corrected
without production changes and rerun: 7/7 passed. Combined acceptance: 1199
passed / 2 opt-in skipped. Exact selectors/results are in task 3.2 evidence.
Build and strict OpenSpec validation passed. This is focused task verification,
not a Phase 2 full-suite/runtime gate.

**Current contracts and carried decisions:**
- Parser IDs are now `numeric-expression-v1:<64 lowercase SHA-256 hex>` over
  original policy/source/text/range, preserving repeated-occurrence ownership.
- `src/timeline/numeric-reference-authority.ts` owns full policy/group/provenance
  snapshots and production freshness hashes. Context and acoustic evidence use
  them. Acoustic current schema/algorithm is 2/3; legacy envelopes remain
  inspectable but cannot supply current algorithm-3 cut evidence.
- `ScriptSpeechTimingInput.numericSpeech` explicitly selects correction schema
  3/algorithm 4 and current reader replay. Its correspondence still reuses v3
  anchored support; complete numeric correspondence and normal timing-service
  selection are 3.6. Default timing generation remains v3 until that task.
- `src/narration/numeric-speech-current.ts` defines `NumericSpeechCurrentReader`,
  normalized snapshots and `NumericAudioSpeechPlan`; it validates exact stored
  plan/request/provider/current audio and new-synthesis intent. Reader injection
  exists in narration, production timing and timeline construction. Real storage
  and default numeric registration remain 4.5/4.2. Do not treat injected trusted
  snapshots or manual JSON fixtures as independent runtime provenance.
- Narration schema-3 reader is available; normal narration writer still uses
  schema 2 until atomic production in 3.5. Legacy absence of speech intent does
  not force synthesis. A changed new-synthesis choice requires explicit affected
  audio generation; retrospective choices preserve audio and stale downstream
  captions/timeline/package authority with cached-refresh guidance.
- Current pacing/runtime schema/algorithm is 3/3, with required
  `numericAuthorityHash`. Ready shortcuts, coverage and direct caption clock
  consumption compare current identity. Source/package history is not rewritten.
  Pause-only tuning reuses compatible persisted JSON acoustic evidence after
  provider restart, without worker calls. All cut/PCM/model/crop limits stay fixed.
- Automatic candidate eligibility remains empty. No default/top-score selection
  of historical wording, implicit TTS/ASR, grammar fork or cut authorization.

**Required context:**
- [Tasks/phase plan](tasks.md), [proposal](proposal.md), [design](design.md),
  [planning audit](planning-audit.md), [inventory](contract-inventory.md).
- Complete specs: [numeric](specs/numeric-speech-normalization/spec.md),
  [narration](specs/narration-subtitle-pipeline/spec.md),
  [timeline](specs/production-timeline/spec.md),
  [shell](specs/local-frontend-backend-shell/spec.md).
- [Phase 1 contracts](phase-1-public-contract-audit.md) are historical for IDs and
  production versions; use the current decisions above and Phase 2 evidence.
- Current plan/current-reader/reconciliation/context/evidence/pacing modules and
  tests named in Phase 2 task evidence, plus normal provider generation in
  `src/narration/narration-subtitle-service.ts` before 3.4.
- [Local ledger](integration-ledger.md), [project index](../../../planning/integration-ledger.md)
  and relevant PIL-45/48/49/54/55. No formal blocked-by change is declared.

**Integration:** Project 3 Open / 4 In progress / 3 Deferred / 45 Closed;
local 1 Open / 5 In progress. No closure or deferral. ICL-1/2/5 carry producer,
complete caption and current-reader integration to 3.4–3.6/4.2/4.5 and Phase 3;
ICL-3/6 retain actual operator recovery/storage/preview/UI in Section 4. ICL-4
retains setup/documentation in 4.4 and Phase 3. Sibling contextual cut obligations
remain separately owned. No server/browser launched or original project mutated.
<!-- END-MID-PHASE-HANDOFF:2 -->
