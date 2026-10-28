<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 checkpoint after task 3.6 counterpart fix — INCOMPLETE

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User requested a handoff after 3.6, then authorized fixing the review
finding. The corrective 3.6 work is now verified; the handoff is updated for that
same chosen task boundary. Phase 2 remains incomplete.
**Progress:** 16/30 overall; Phase 2 Sections 3–4: 5/13 complete, 8 pending.
**Last completed task:** 3.6, including the unmarked spoken-year counterpart fix.
**Next task:** 4.1, typed actual-source numeric recovery through persistence,
stage/workflow and next-action composition.
**Task ordering:** 3.3 remains the Phase 2 full suite/build/integration gate
**after Section 4**; do not select it because it appears first unchecked.
It must also resolve the wider suite timing failures documented below.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` — PASS after the full repository run;
[proof and limits](evidence/phase-2.md#counterpart-follow-up-verification-and-remaining-suite-limits).
**Continuation rule:** A clear new-session apply/resume request may authorize
4.1. Complete one task, update proof/ledgers/checkboxes, then ask whether to
continue or create handoff notes and wait. Reuse the approved Phase 2 interfaces
unless a material contract changes. No 4.1 implementation/tests have started.

**Workspace:** Task 3.6 implementation, tests and planning changes remain
uncommitted. Preserve all of them, including three new numeric correspondence,
publication and counterpart-recovery test files. Phase 1 and tasks 3.1–3.5 were
already committed at this session's start. No pending numeric RED cycle remains.
The disposable baseline checkout and dependency symlink were removed.

## Resume procedure and next task

1. Cross-check current tasks/code/ledgers and the supporting proofs below.
   The earlier review reopened 3.6; the verified counterpart follow-up supersedes
   that open-finding state. Next implementation is 4.1, not another 3.6 restart.
2. Rerun the focused resume selection before editing:
   `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts --maxWorkers=2`
   — PASS at handoff: **20 files / 854 tests**. No package subprocess is selected.
3. For 4.1, load complete specs and approved issue/version/transport contracts.
   Trace `NumericReferenceIssue` through v4, timing/reconciliation failures,
   persisted diagnostics and stage/workflow/next-action composition. Some paths
   still reduce numeric issues to text or `malformed-field`. Begin public RED
   for retaining actual expression/segment/ranges/IDs/support and distinguishing
   pronunciation-required, unsupported, semantic conflict, stale choice and
   runtime failure without fabricated first-scene attribution.
4. Keep saved pronunciation distinct from independent safe-cut evidence. Preserve
   source/cache/activation barriers and immutable raw/audio/history. Choice
   storage/preview/routes/mounted controls remain 4.5/4.6/4.2/4.3/4.7; do not fold
   them into 4.1. Stop after verified 4.1 and ask the continuation/handoff choice.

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
- Structured numeric diagnostics still lose detail at some timing/production
  projections: v4 maps resolver issues to text, and `reconciliationBlocked` maps
  non-caption-conflict failures to `malformed-field`. Task 4.1 must preserve the
  actual typed expression/segment/ranges/IDs/support through persistence and stage/
  workflow/next-action composition. This known remaining work is not a failed
  3.6 correspondence claim. Saving pronunciation never proves safe cuts.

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
  `script-word-reconciliation-v4.ts`, legacy v1–v2 and omitted-policy v3 behavior and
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

- [Task 3.6 public contracts and scenario map](evidence/phase-2.md#task-36):
  verified audio-plan handoff, complete numeric matching, raw support, source/
  paced publication and remaining structured-issue limitations. Read this section
  before adapting its results for task 4.1.
- Next-task entry points: `src/narration/index.ts`,
  `src/narration/script-word-reconciliation-v4.ts`,
  `src/narration/production-speech-timing-service.ts`,
  `src/narration/narration-stage.ts`,
  `src/narration/narration-subtitle-service.ts`,
  `src/timeline/numeric-acoustic-references.ts`,
  `src/timeline/timeline-acoustic-reference-groups.ts`, timeline runtime/provider
  failure adapters, `src/backend/workflow-summaries.ts`,
  `src/backend/workflow-projection.ts` and
  `src/production-workflow/correction-guidance.ts`.

- [Counterpart follow-up contracts and proof](evidence/phase-2.md#task-36-counterpart-follow-up)
  and [wider test/baseline comparison](evidence/phase-2.md#counterpart-follow-up-verification-and-remaining-suite-limits):
  these supersede the review's open 3.6 finding; wider timing failures remain
  exact task 3.3/5.4 obligations. Shared current lexical/counterpart helpers and
  `numeric-counterpart-recovery.test.ts` are required when adapting diagnostics.

## Supporting evidence and verification limits

- [Approved Phase 2 interfaces](evidence/phase-2.md#resume-audit-and-proposed-interface)
  and [task-by-task continuation](evidence/phase-2.md#task-by-task-continuation-preference).
- Earlier verified contracts: [3.1](evidence/phase-2.md#task-31),
  [3.2](evidence/phase-2.md#task-32), [3.4](evidence/phase-2.md#task-34),
  [3.5](evidence/phase-2.md#task-35), [3.6 original scenarios](evidence/phase-2.md#task-36).
- [Review finding](evidence/phase-2.md#task-36-post-handoff-review-finding) is historical;
  [verified counterpart fix](evidence/phase-2.md#task-36-counterpart-follow-up) resolves it.
- [Full-run/baseline outcomes](evidence/phase-2.md#counterpart-follow-up-verification-and-remaining-suite-limits)
  and [final focused handoff verification](evidence/phase-2.md#counterpart-follow-up-handoff-verification).
- All affected directories passed within the full run: **118 files / 1477 tests**,
  plus the existing opt-in span-render file/two skipped. Focused resume: 854 passed.
  Build, strict OpenSpec and diff/link/status checks pass.
- **Full repository run is NOT clean:** `npm test -- --maxWorkers=2` outside
  sandbox produced 2819 passed / seven timed out / eight opt-in skipped; 398
  passed files, two failed files, six skipped files. The seven five-second
  failures are in `tests/23_repair-render-package-input-preparation/production-visual-producer.test.ts`
  and `render-package-visual-command.test.ts`. Sequential selected rerun yielded
  six timeouts/one pass. Same selectors/original limits on clean committed HEAD
  `3df772e` yielded three timeouts/four passes. Some failures predate this work;
  the comparison does not establish every additional timeout's cause. Task 3.3
  and 5.4 own remaining diagnosis and clean gates. No timeouts/assertions were changed.
- Package/diagnostic subprocesses require unrestricted execution under this
  environment; sandbox empty JSON/worker restrictions are separate from the
  actual five-second failures above. Follow current escalation rules.
- Synthetic WAVs, real FFprobe/process checks and injected startup/HTTP/pacing
  fixtures were used. No original operator project, WAV, raw recognition,
  editorial data or package changed. No real TTS/ASR/listening or Phase 3
  acceptance is claimed. Historical automatic candidate eligibility stays empty.

## Integration state and unfinished owners

Project [active index](../../../planning/integration-ledger.md) / [archive](../../../planning/integration-ledger-closed.md):
**3 Open / 4 In progress / 3 Deferred / 45 Closed**.
[Change ledger](integration-ledger.md): **1 Open / 5 In progress**.
Relevant PIL-45/48/49/54/55 links/statuses match; no Closed/Deferred transition
or declared blocked-by dependency. Deferred PIL-6/36/37 remain unrelated.

- ICL-1/PIL-45 and ICL-2/PIL-49 In progress: numeric correspondence/reference
  authority, cache/readiness and source/paced publication verified, now including
  unmarked established year counterparts. Section 4 owns actual operator/choice
  wiring; Phase 3 owns independent real-audio/browser/package acceptance. Sibling
  contextual cuts retain their separate owner and thresholds.
- ICL-5/PIL-54 In progress: preflight/atomic plan producer/current caption mapping
  and counterpart fix verified. Choice storage/default reader remain 4.5/4.2,
  real-provider proof 5.5.
- ICL-3/PIL-48 Open and ICL-6/PIL-55 In progress: actual-source persisted issue
  projection next 4.1; revisioned choices/preview/default service/commands/routes/
  client/mounted UI remain 4.2–4.7 and 5.6.
- ICL-4 In progress: full operator/family/runtime setup docs and dependency
  failures remain 4.4/Phase 3. Wider repository timing failures remain 3.3/5.4.
- Phase 3's copy-only six-WAV Jesus probe, independent worker/provider/listening,
  browser, frozen package/render and final closure are unexecuted.

**Resume in a fresh session:**
`$openspec-apply-change resolve-numeric-acoustic-references resume from handoff.md; ask after each completed task whether to continue or create handoff notes`
<!-- END-MID-PHASE-HANDOFF:2 -->
