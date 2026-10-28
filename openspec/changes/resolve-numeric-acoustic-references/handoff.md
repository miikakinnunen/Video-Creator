<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 task checkpoint after 3.5 — INCOMPLETE

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User chose a fresh-session handoff after completed task 3.5 on
2026-10-28, reporting 30% usage remaining and 238K context used. This is a
user-requested task boundary; Section 3 and Phase 2 remain incomplete.
**Progress:** 15/30 overall; Phase 2 Sections 3–4: 4/13 complete, 9 pending.
**Last completed task:** 3.5, atomic speech-plan/audio activation.
**Next task:** 3.6, complete numeric timing/caption correspondence and refresh.
Task 3.3 is deliberately reserved for the Phase 2 gate **after Section 4**;
do not select it merely because it is the first unchecked CLI entry.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` — passed after the final containment fix;
[command and proof](evidence/phase-2.md#task-35).
**Continuation rule:** Finish exactly one task, update evidence/ledgers/checkbox,
then ask whether to continue or write handoff notes and wait. The user has not
authorized task 3.6 in this session. A clear new-session resume request may
authorize it; do not repeat an interface approval already granted and unchanged.

**Workspace:** Tasks 3.4–3.5 implementation, tests, documentation and planning
updates are uncommitted in the shared working tree, including new
`src/narration/narration-activation.ts`, `narration-preflight.test.ts` and
`narration-activation.test.ts`. Preserve them. Phase 1 and tasks 3.1–3.2 were
already present in the clean tree at this session's start. No 3.6 implementation
or tests have started; there is no unresolved RED cycle or product failure.

## Resume procedure and next task

1. Cross-check current code, checkboxes, ledgers and the supporting proofs below.
   Reuse the [approved Phase 2 interfaces](evidence/phase-2.md#resume-audit-and-proposed-interface)
   unless a material contract changes. Resume the same incomplete phase.
2. Rerun this exact focused command before editing:
   `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts --maxWorkers=2`
   — PASS at handoff, 17 files / 695 tests. No package subprocess is selected.
3. Read `src/narration/production-speech-timing-service.ts`, especially `finish`,
   generation's `reuse-current` branch and `createProductionSpeechTimingReader`.
   `finish` still calls `reconcileScriptSpeechTiming` **without** numeric inputs,
   so normal generation still selects v3. Current readiness already consumes the
   optional numeric reader and identifies stale retrospective authority.
4. Read `src/narration/script-word-reconciliation-v4.ts`: it currently delegates
   correspondence to v3, then resolves/binds numeric reference authority. This
   is an implemented envelope/replay boundary, **not** complete new-policy numeric
   caption correspondence. `ScriptSpeechTimingInput.numericSpeech` opts into
   schema 3/algorithm 4; legacy algorithms 1–3 must keep their recorded semantics.
5. For 3.6, begin public RED through normal timing generation/cached refresh and
   the reconciliation boundary. Cover newly synthesized digit display versus
   expanded spoken words, supported legacy counterparts/current listening choices,
   repeated/compound expressions, protected semantic negatives, immutable original
   IDs/timestamps/confidence and indivisible outer support. Map back to complete
   specs and the existing numeric acceptance matrix before implementation.
6. Use real audio-bound plans from narration state and normalized source-checked
   current choices. Recompute authority against actual current raw/group support;
   a pure plan hash, client selection or fabricated binding cannot prove it.
   A retrospective choice must permit explicit `reuse-current` refresh with
   zero TTS/recognition and normally stale downstream outputs. Do not add hidden
   model calls, invent timings or implement choice persistence/UI as part of 3.6.
7. Keep raw alignment reusable and immutable, preserve legacy history, and retain
   actual group ownership through JSON/SRT/VTT publication/readiness. Require
   semantic conflicts to block rather than accepting a surrounding anchor match.
   After verifying 3.6, ask the user's continuation/handoff choice; do not start 4.1.

## Carried contracts

- IDs are `numeric-expression-v1:<64 lowercase SHA-256 hex>` over policy,
  complete original source text, source identity and original range. Repeated
  values remain distinct. One English semantic authority owns all numeric
  families; do not fork grammar or change frozen legacy interpretation.
- `src/narration/numeric-speech-current.ts`: `NumericSpeechCurrentReader` returns
  a normalized source-checked snapshot (`policy`, `documentRevision`, optional
  per-segment `newSynthesisChoices`, `authorities`, `candidateEvidence`). Its real
  document/storage/default registration remain 4.5/4.2. Tests injecting trusted
  snapshots do not establish that application reachability.
- `NumericAudioSpeechPlan` schema 1 contains the complete plan, exact
  `providerRequestText`, independently measured `inputAudioHash` and provider
  metadata. The current reader replays source-map choices, exact wording,
  script approval and audio/provider identities. The producer now writes it.
- Narration generation preflights the entire requested set before provider
  construction/execution; only new-synthesis choices affect requested speech.
  Providers receive exact `spokenText`, while `segment.text` remains display.
  Single-segment requests preserve other segments and do not preflight their text.
- `src/narration/narration-activation.ts` owns `.narration-mutation.lock`, contained
  staging and schema-1 journals under `artifacts/narration/transactions/<uuid>/`.
  Checked document writes journal active state, history, audio and workspace
  registrations. Source/script/choice/provider rechecks run before publication
  writes and final commit. Recognized rollback restores prior bytes; divergent
  newer state, malformed/unknown journals or unsafe paths block recovery.
  Locks are never stolen. Journal identities guard source snapshots even when
  an entire transaction/rollback fits between two read checks.
- Production output is independently inspected with FFprobe (injectable
  `mediaInspector` at the tool boundary), hashed and stored as
  `artifacts/narration/audio/<segment>.<sha256-hex>.wav`. Validate containment
  **before** fallback metadata writes. Preserve divergent existing files and old
  WAVs; previous active state lives at `versions/vN/active.json`.
  FFprobe's six-decimal duration representation may differ by at most 0.5 µs
  only when the native sample count is identical. Other media properties match
  exactly. This did not change cut/PCM/model/crop acceptance limits.
- New bound narration writes schema 3. Retained verified legacy segments without
  plans keep mixed output schema 2 until explicit regeneration supplies their
  plans. Never fabricate historical request provenance. Mock audio remains
  nonrenderable. Changed synthesis intent requires explicit affected generation;
  retrospective choices preserve source audio and stale downstream authority.
- `src/backend/start.ts` timing narration reads use the committed-document
  barrier; `createProductionTimelineRuntimeInputReader` brackets source snapshots
  with activation stamps. Preserve these when wiring numeric correspondence.
  Workspace stage updates/unregistration now use `writeProjectDocument` so the
  narration transaction can journal those registration mutations.
- `src/timeline/numeric-reference-authority.ts` owns complete policy, group,
  provenance and production freshness snapshots. Acoustic schema/algorithm is
  2/3; pacing schema/algorithm is 3/3 with `numericAuthorityHash`. Legacy envelopes
  remain inspectable without supplying current cut authority. Compatible persisted
  acoustic JSON can be reused after restart for pause-only tuning without workers.
- Automatic historical candidate eligibility remains **empty**. No default,
  highest-score choice, saved pronunciation or numeric reference success proves
  a safe cut. No implicit TTS/ASR, script rewrite or historical package mutation.

## Required context

- [Tasks and phase plan](tasks.md), [proposal](proposal.md), [design](design.md),
  [planning audit](planning-audit.md), [contract inventory](contract-inventory.md):
  scope, source preservation, versions, seams and exact remaining owners.
- Complete specs: [numeric](specs/numeric-speech-normalization/spec.md),
  [narration](specs/narration-subtitle-pipeline/spec.md),
  [timeline](specs/production-timeline/spec.md),
  [shell](specs/local-frontend-backend-shell/spec.md).
- [Phase 1 public contracts](phase-1-public-contract-audit.md): complete family,
  meaning, reading, source-map and reference-group contracts. Its old expression-ID
  representation and production versions are historical; current decisions above
  and approved Phase 2 evidence supersede those portions.
- Current code: `numeric-speech-plan.ts`, `numeric-speech-current.ts`,
  `narration-activation.ts`, `narration-subtitle-service.ts`,
  `production-speech-timing-service.ts`, `script-word-reconciliation.ts`,
  `script-word-reconciliation-v4.ts`, frozen v1–v3 modules and
  `anchored-caption-correspondence.ts` under `src/narration/`; shared
  `numeric-speech.ts`/`speech-lexical-equivalence.ts` under `src/shared/`;
  `numeric-reference-authority.ts` and current effective-support/reference
  consumers under `src/timeline/`.
- Tests in the fixed directory: numeric acceptance matrix, plan/reference groups,
  authority binding/readiness, preflight and activation; neighboring cached refresh,
  publication and span tests in `tests/26_align-caption-quality-contracts/`,
  `tests/30_improve-caption-boundary-reconciliation/` and
  `tests/31_reconcile-anchored-caption-spans/`.
- [Local ledger](integration-ledger.md), [project index](../../../planning/integration-ledger.md)
  and relevant PIL-45/48/49/54/55. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence and verification limits

- [Phase 2 interface approval](evidence/phase-2.md#resume-audit-and-proposed-interface).
- [Per-task continuation preference](evidence/phase-2.md#task-by-task-continuation-preference).
- [3.1 authority/envelope proof](evidence/phase-2.md#task-31),
  [3.2 readiness/cache proof](evidence/phase-2.md#task-32),
  [3.4 preflight proof](evidence/phase-2.md#task-34),
  [3.5 producer/recovery proof](evidence/phase-2.md#task-35).
- [This handoff's focused check and reconciliation](evidence/phase-2.md#task-35-handoff-checkpoint).
- Task 3.5 combined affected acceptance: **1354 passed / 2 opt-in skipped**.
  The broad run passed 1353 with one strengthened containment failure, then
  the post-fix four-file generation selection passed 46/46. This is combined
  evidence, **not one clean whole-suite or Phase 2 gate**. Exact commands,
  fixture corrections, rounding/containment REDs and limitations are in task proof.
- Package/diagnostic subprocesses fail inside this sandbox (empty JSON); their
  unrestricted reruns passed. Follow current escalation rules when running them.
  Resume selection above avoids them. Do not weaken assertions/timeouts to bypass
  runtime restrictions. Build and strict OpenSpec checks passed.
- Synthetic WAVs, real FFprobe/process checks and disposable injected local-server
  fixtures were used. No original operator project/WAV/raw/package was changed.
  No real TTS-model, ASR, listening or Phase 3 acceptance is claimed.

## Integration state and unfinished owners

Project index: **3 Open / 4 In progress / 3 Deferred / 45 Closed**;
change: **1 Open / 5 In progress**. No Closed/Deferred transition. No formal
blocked-by change is declared. Unrelated Deferred PIL-6/36/37 are not consumed.

- ICL-1/PIL-45 and ICL-2/PIL-49: current authority/readiness and producer are
  boundary-verified; complete caption semantics/publication 3.6 and production
  acceptance Phase 3 remain. Sibling contextual-cut work stays separately owned.
- ICL-5/PIL-54: preflight and atomic producer implemented; 3.6 caption mapping,
  4.5/4.2 real choice-reader wiring and 5.5 independent real-provider proof remain.
- ICL-3/PIL-48 Open; ICL-6/PIL-55 In progress: actual-source persisted recovery,
  choice storage/service/preview/startup/routes/client/mounted UI remain Section 4.
- ICL-4 In progress: complete family/operator documentation and permission/setup
  failures remain 4.4 and Phase 3; basic activation recovery is now documented.
- Task 3.3 full Phase 2 suite/build/integration gate remains after Section 4.
  Phase 3 real audio, copy-only Jesus probe, browser/package/render and final
  closure are unexecuted. Do not reinterpret boundary tests as whole application
  completion or close overlapping sibling obligations.

**Resume in a fresh session:**
`$openspec-apply-change resolve-numeric-acoustic-references resume from handoff.md; ask after each completed task whether to continue or create handoff notes`
<!-- END-MID-PHASE-HANDOFF:2 -->
