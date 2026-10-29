<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 requested task handoff after 4.5 — INCOMPLETE
> User-selected stop inside Section 4. Resume the same phase; no section/phase completion is claimed.

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User requested handoff for a fresh session after task 4.5.
**Progress:** 18/30 overall · Phase 2 Sections 3–4: 7/13 complete, 6 pending.
**Last completed task:** 4.5 — revisioned read/set/revoke persistence/current reader.
**Next task:** **4.6 — contained bounded browser-playable numeric audio preview**.
**Approved execution order:** 4.5 (done) → 4.6 → 4.2 → 4.3 → 4.4 → 4.7 → 3.3 gate.
Do not select 3.3 or 4.2 merely because it is the first unchecked task.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` — PASS after final source changes; [proof](evidence/phase-2.md#task-45).
**Workspace:** Tasks 4.1 and 4.5 source/tests/planning changes are uncommitted,
including new `numeric-speech-service.ts`, `numeric-speech-issues.ts`,
`numeric-choice-persistence.test.ts` and `numeric-issue-recovery.test.ts`.
Task 3.6 is committed in `a07de09`. Preserve all existing changes.

## Resume and continuation rules

1. Read the current tasks/ledgers, complete specs and Required context below;
   cross-check the public contracts and supporting evidence against code.
2. Rerun this focused selection before editing:
   `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts --maxWorkers=2`
   — PASS at task completion: **23 files / 910 tests**.
3. A clear new-session apply/resume request authorizes task 4.6. Reuse the approved
   Phase 2 interfaces unless a material contract changes. Task 4.5 is complete;
   no pending RED remains, and no 4.6 implementation/tests have started.
4. After **each completed task**, ask whether to continue and wait. Do not combine
   tasks into a batch. **Do not write or replace handoffs unless the user asks to
   stop with the tasks.** The current handoff is explicitly requested.
5. Stop after verified 4.6 for its continuation question; next is 4.2. Keep 3.3
   reserved for the Phase 2 gate after all Section 4 implementation.

## Task 4.5 contracts that 4.6 must consume

- `src/narration/numeric-speech-service.ts` exports `createNumericSpeechService`,
  `NumericSpeechSourceReader`, `NumericPronunciationPreviewAvailability`, typed
  read/set/revoke results and compatible normalized `readCurrent`. Sources are
  injected; the real default source reader and registration remain 4.2.
- `NumericSpeechSource` contains current approved script and real project root,
  segments and optional original `AcousticReferenceInput` audio/raw/group data.
  That acoustic input has hashes/support, **not a registered WAV artifact ref**.
  Preview needs a trusted registered-file lookup/reader. Inspect the seam before
  choosing an adapter; never accept a client path or timestamp, duplicate numeric
  grammar, or recursively obtain review sources from numeric-dependent timing
  readiness. Original source snapshots must not include service-owned choices.
- `NumericPronunciationPreviewAvailability.verify({ source, segmentId,
  expressionId, binding }): Promise<boolean>` is the already-used save guard.
  Missing adapter, missing support, false availability or no explicit listening
  confirmation blocks existing-audio save. 4.5 tests inject availability; they do
  not prove real playable preview. Supply its real validation in 4.6.
- Read expressions expose mode-specific opaque `bindings['new-synthesis']` and
  optional `bindings['existing-audio']`. New-synthesis binding excludes audio;
  retrospective binding includes original audio/raw/groups. Reuse that exact
  source binding rather than trusting client-selected support.
- Schema-1 `artifacts/narration/numeric-speech.json`: policy/project, revision,
  immutable hash-linked history and source-bound plans, bounded to 4 MiB.
  Set records selected semantic wording, source/approval/support, actor/time.
  Persisted plans replay against actual history choices. Unknown versions and
  tampering stay blocked/read-only evidence. No historical provenance is invented.
- Active/stale decisions expose `revokeBinding` over exact decision and current
  source snapshot; revoke request `binding` consumes it. This deliberately permits
  orphan/stale revocation while rejecting obsolete requests. ReadCurrent blocks
  active stale decisions; save/revoke never calls TTS/ASR.
- Results remain read `ready | blocked`, mutation `saved | revoked | blocked`;
  blocked reason `invalid-request | not-found | conflict | unavailable | domain`.
  Actual nextAction is `regenerate-audio` versus `refresh-cached-captions`.
- Same narration lease/journal owns numeric document publication. Only its exact
  path was added to allowed transaction writes. Source, preview and persisted
  document identity are rechecked before writes/final commit. Successful internal
  transaction wrappers do not imply audio generation. Locks are never stolen;
  interrupted recognized writes recover, divergent newer bytes remain protected.
- `numericAcousticGroupBinding(input, groupId)` in
  `src/timeline/numeric-acoustic-references.ts` is the shared original-group hash
  used both by the resolver and persisted existing-audio authorities. Preserve
  its contents and all original source IDs/outer support.
- `numeric-preview-unavailable` is now a real narration/shared/timeline issue
  discriminant, consumed by 4.5 guards. Preserve structured actual-source recovery.
  Pronunciation availability/confirmation supplies wording, never safe-cut proof.

## Task 4.6 scope and integration boundary

Implement the task's registered-WAV preview adapter/read operation and its use in
existing-audio save validation. Prove contained bounded browser-playable WAV,
original complete group support, current source/audio hashes, cancellation,
size/range limits, missing/changed source and path-escape negatives through a
public RED–GREEN cycle. Keep exact native source bounds; never invent support
for empty/partial groups or enable blind listening confirmation.

Existing candidate helpers to inspect:
`src/filesystem/contained-project-files.ts`, `src/narration/media-inspector.ts`,
`src/timeline/pacing-media-adapter.ts` (native PCM RIFF parsing/handle hashing and
inspection; some helpers are private), `src/narration/narration-activation.ts`.
Reuse/extract an appropriate deep boundary with compatibility checks. These are
entry points, not a claim that a ready-made preview exporter already exists.

The approved transport for **later 4.2** is GET
`/api/projects/:projectId/narration/numeric-speech/preview?expressionId=...&binding=...`;
only expression/binding input, bounded `audio/wav` with current binding metadata,
typed JSON failures and AbortSignal propagation. Service-owned temporary cleanup,
client cancellation/object-URL disposal, and no arbitrary audio/file serving.
Do not silently fold 4.2 routes/client/commands/default startup or 4.3 mounted
controls into 4.6. Record any discovered major contract gap before implementing it.

## Carried contracts



- IDs are `numeric-expression-v1:<64 lowercase SHA-256 hex>` over policy,
  complete original source text, source identity and original range. Repeated
  values remain distinct. One English semantic authority owns all numeric
  families; do not fork grammar or change frozen legacy interpretation.
- `src/narration/numeric-speech-current.ts`: `NumericSpeechCurrentReader` returns
  a normalized source-checked snapshot (`policy`, `documentRevision`, optional
  per-segment `newSynthesisChoices`, `authorities`, `candidateEvidence`). Its real
  document/storage service is implemented in 4.5; default registration remains 4.2. Tests injecting trusted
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
  with activation stamps. Preserve these in later service/transport wiring.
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

- Task 3.6 now selects current numeric correspondence during normal timing
  generation/refresh when numeric notation, verified numeric plans or an injected
  numeric snapshot requires it. `ScriptSpeechTimingInput.numericSpeech.audioPlans`
  carries independently verified `NumericAudioSpeechPlan` records; it is not
  pending intent. `readNumericContext` replays current narration/audio/request/
  provider/approval and new-synthesis intent. Numeric/source snapshots are checked
  before/after publication, with a frozen identity protecting in-place races.
- `reconcileScriptSpeechTimingV4` uses the existing original-support engine with
  explicit numeric policy/interpretations. Complete semantic expressions are
  atomic groups, decimal punctuation does not create sentence edges, and shared
  `speechLexicalSpans` preserves Unicode/UTF-16 ranges. Effective units keep
  approved display and indivisible original IDs/outer support. Algorithms 1–3
  retain their omitted-policy behavior on read; normal nonnumeric legacy paths
  remain unchanged. A legacy caption envelope becomes stale when a current
  numeric plan or retrospective authority requires cached refresh.
- Timeline narration inputs now carry verified `speechPlan` provenance. The
  shared reference resolver validates complete plans and source maps, then derives
  speech-plan authority over freshly computed actual raw groups/bindings. Current
  plan/choice/counterpart conflicts block. Source JSON/SRT/VTT and paced captions
  retain numeric display; restart/cache refresh preserve original WAV/raw bytes.
- Task 4.1 preserves typed numeric issues (pronunciation-required, unsupported,
  semantic-conflict, stale-choice, runtime/storage) and optional actual expression,
  range/ID/group/binding/word/phrase/outer-support through current reconciliation,
  timing and Narration diagnostics, pacing adapters, shell DTOs and workflow.
  `src/shared/numeric-speech-issues.ts` owns the additive detail/code/recovery and
  diagnostic validator. No new persisted envelope version or authority is added.
- Numeric failure blocks previously ready stages using `review-numeric-speech`.
  Original numeric conflict evidence stays inspectable. Global failures omit
  unknown segment/expression/scene attribution. The acoustic provider returns
  numeric source issues before worker calls and never assigns the first scene.
  Current persisted numeric authority mismatch returns numeric-choice-stale.
- Numeric caption failures use existing active/publication/timing diagnostic
  storage. A valid cached refresh clears active failure, preserves WAV/raw data,
  and invokes no implicit models. Saving a pronunciation still cannot establish
  a safe cut. Choice persistence is implemented at its 4.5 boundary; real preview, default
  registration, routes and mounted controls remain 4.6/4.2–4.3/4.7.

- The post-handoff unmarked-year counterpart gap is fixed through
  `src/shared/numeric-speech.ts:resolveNumericSpeechCounterpart`. Current lexical
  matching, anchored correspondence and the shared acoustic reference resolver
  use the same helper. A parsed spoken year with the same exact value/sign may
  disambiguate cardinal notation; complete original source context and explicit
  interpretations still win. Synthesis defaults and digit-only historical review
  behavior remain unchanged. Both directions, repeated groups, nearby spelling
  repairs, cached refresh and quantity/value/sign/unit/plan-conflict negatives
  are covered in `numeric-counterpart-recovery.test.ts`.

## Required context

- Complete [tasks/phase plan](tasks.md), [proposal](proposal.md), [design](design.md),
  [contract inventory](contract-inventory.md) and [planning audit](planning-audit.md):
  approved scope, versions, mutation/preview contracts and ownership.
- Complete specs: [numeric speech](specs/numeric-speech-normalization/spec.md),
  [narration](specs/narration-subtitle-pipeline/spec.md),
  [timeline](specs/production-timeline/spec.md),
  [shell](specs/local-frontend-backend-shell/spec.md).
- [Task 4.5 contracts/scenarios/proof](evidence/phase-2.md#task-45),
  [Phase 2 interface approval](evidence/phase-2.md#resume-audit-and-proposed-interface),
  [approved order](evidence/phase-2.md#section-4-ordering-approval),
  [continuation/handoff rule](evidence/phase-2.md#continuation-and-handoff-clarification).
- Complete `src/narration/numeric-speech-service.ts` and
  `tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts`:
  exact injected source/preview boundaries, persisted formats, binding/semantic/
  revision guards, history/plan validation, actual filesystem/fault/child tests.
- Existing `numeric-speech-plan.ts`, `numeric-speech-current.ts`,
  `narration-activation.ts` under `src/narration/`;
  `src/timeline/numeric-acoustic-references.ts` and
  `timeline-acoustic-reference-groups.ts`, `src/shared/numeric-speech-issues.ts`:
  original support, exact group binding, normalized reader and diagnostic policy.
- [Task 4.1](evidence/phase-2.md#task-41) plus its diagnostic test: stage/workflow
  propagation, persisted actual-source issues and independent cut blockers.
- [Phase 1 public contract audit](phase-1-public-contract-audit.md): full shared
  family/reading/group contracts; its old ID representation/production versions
  are superseded by the approved Phase 2 contracts above.
- [Local ledger](integration-ledger.md), [project active index](../../../planning/integration-ledger.md)
  and relevant PIL-45/48/49/54/55. Project archive
  [integration-ledger-closed.md](../../../planning/integration-ledger-closed.md)
  is read only for relevant historical proof. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence and limitations

- [Requested handoff assessment](evidence/phase-2.md#task-45-requested-session-handoff).
- [Task 4.5](evidence/phase-2.md#task-45): 39 persistence cases, public RED/GREEN,
  exact focused and affected commands, real filesystem/interruption recovery and
  preserved sources. Latest affected: **123 files / 1569 tests passed**, one
  existing opt-in file/two tests skipped. Focused resume: 23 files / 910 passed.
  Build, strict OpenSpec and diff checks pass; no later source edits.
- [Task 4.1](evidence/phase-2.md#task-41): diagnostic propagation and default
  timing HTTP/client/stage/restart/render-preflight using synthetic owned fixtures.
- [Task 3.6](evidence/phase-2.md#task-36) and [counterpart fix](evidence/phase-2.md#task-36-counterpart-follow-up):
  shared current correspondence and source/paced caption publication.
- [Prior full-run limitations](evidence/phase-2.md#counterpart-follow-up-verification-and-remaining-suite-limits):
  full repository was not clean (seven unchanged five-second visual-producer
  timeouts; three reproduced on baseline). Additional causes remain 3.3/5.4 work.
  Affected-suite passes do not establish a whole-repository/Phase 2 gate.
- No real speech/listening/browser/default numeric-operation/Phase 3 acceptance
  is claimed. No original operator project, WAV, raw recognition or package changed.
  Synthetic `/tmp` fixtures are cleaned. No pending app/server smoke artifacts.

## Integration state and remaining owners

Project: **2 Open / 5 In progress / 3 Deferred / 45 Closed**.
Local: **6 In progress**. No new Closed/Deferred transition or declared blocked-by
change. Unrelated Deferred PIL-6/36/37 are not consumed.

- ICL-6/PIL-55: 4.5 storage/service boundary verified; actual preview **4.6**,
  real source reader/default startup/commands/HTTP/client **4.2**, mounted controls
  **4.3/4.7** and independent existing-audio/browser acceptance **5.6** remain.
- ICL-3/PIL-48: 4.1 actual-source diagnostics verified; real operation/mounted
  recovery and independent package/browser proof remain 4.2–4.7/Phase 3.
  Sibling general cut review retains its separate owner.
- ICL-1/2/5 and PIL-45/49/54: shared reference/correspondence/producer boundaries
  verified; default decision integration and independent audio/provider/package
  acceptance remain 4.2/Phase 3. Frozen history/ready-shortcut guards must survive.
- ICL-4: operator/runtime/setup/limit docs and missing-dependency failures remain
  **4.4**, full phase suite/build/audit **3.3**, final closure **5.4**.
- No new model, credential, binary, environment flag, port, download or cut
  threshold is introduced. Candidate automatic eligibility stays empty.

**Resume in a fresh session:**
`$openspec-apply-change resolve-numeric-acoustic-references resume from handoff.md at task 4.6; ask after each completed task whether to continue, and write handoffs only when I ask to stop`
<!-- END-MID-PHASE-HANDOFF:2 -->
