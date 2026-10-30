<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 requested task handoff after 4.4 — INCOMPLETE
> User-selected stop within Section 4. Resume this phase; no section/phase completion is claimed.

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User requested fresh-session handoff after completed 4.3/4.4:
“Ok update the handoffs”. [Boundary and approval](evidence/phase-2.md#task-44-requested-next-session-handoff).
**Progress:** **22/30 overall** · Phase 2 Sections 3–4: **11/13 complete**, 2 pending.
**Last completed task:** **4.4 — numeric workflow documentation and runtime first-use checks**.
**Next task:** **4.7 — full pronunciation operation-loop verification**.
**Remaining approved order:** **4.7 → 3.3 Phase 2 gate**. Do not start 3.3 merely
because it is the first unchecked task. Phase 3 remains untouched (six tasks).
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` — effective phase/final gate command, unchanged.
Latest PASS was included in 4.3's `npm run build:shell` production bundle check;
[proof](evidence/phase-2.md#task-43). Documentation-only 4.4 did not rerun a build.
**Workspace:** All current 4.3/4.4 source/test/docs/ledger/task/evidence additions
are **uncommitted**, including untracked panel/tests and evidence harnesses/results.
Preserve them. Earlier 4.2 and timeout settings are present in committed code.
No pending RED, partial 4.7 implementation or phase-gate attempt exists.

## Resume rules and verification

1. Read Required context and claim-specific Supporting evidence; cross-check code,
   task boxes, current ledgers and public contracts. Do not recursively load old
   handoffs or entire phase evidence by default.
2. Before editing, rerun the exact affected regression:

   `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/13_production-narration-timeline/narration-operator-workflow.test.tsx tests/08_local-frontend-backend-shell tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts --maxWorkers=2`

   Last PASS: **30 files / 1007 tests**, including 18 mounted pronunciation tests
   and 40 persistence tests. Follow current sandbox rules: loopback socket and
   subprocess checks may need escalation; empty stdout is not successful proof.
3. A fresh apply/resume request authorizes **4.7 only**. Reuse approved Phase 2
   interfaces, execution order and the approved 4.3 additive read projection.
   Task 4.7 is verification: map existing proof, run required checks and fill
   actual proof gaps. Do not duplicate implementation tests or assume the smoke
   completes every end-to-end acceptance. If a behavior defect is discovered,
   classify it before editing and prove public RED before changing behavior.
4. **After each completed task, ask whether to continue and wait.** No multi-task
   batch. Write/replace handoffs only when the user explicitly asks to stop.
5. Use disposable `/tmp` fixtures and existing workspace overrides. Preserve
   original operator project/script/WAV/raw/package bytes. Real provider speech,
   independent listening and frozen-output acceptance remain Phase 3.
6. Browser evidence harness invocation must include **NODE_ENV=test**:

   `env NODE_ENV=test ./node_modules/.bin/tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-43-browser-smoke.mts`

   The existing imported `src/backend/start.ts` auto-starts its fixed-port default
   server outside test mode. The harness now fails fast without test mode and
   uses real default dependency construction with ephemeral servers and disposable
   data. Check execution-safety rules before startup and close all owned resources.

## Current application and transport contracts

- Default `src/backend/start.ts` constructs `createNumericSpeechRuntime` and injects
  it into narration generation/readiness, production timing and timeline/pacing.
  Existing package/render readers consume that graph; standalone
  `src/entrypoint/render-package-visual-command.ts` also injects the numeric reader.
- Source reader in `src/narration/numeric-speech-runtime.ts` uses approved display,
  committed narration and reusable original alignment without recursive numeric-
  dependent caption/timeline readiness. It reuses
  `prepareTimelineAcousticReferenceInputs`. Numeric choice/source snapshots never
  contain invented support or service-owned choices as original source data.
- Audio registration must be `narration-audio-<segmentId>` with exact stage/type/path,
  registration identity and independently verified WAV/raw support. Workspace
  registration hashes UTF-8-decoded contents while raw WAV hashes use bytes; these
  remain separate identities. Current raw source limit is 256 MiB.
- Empty numeric snapshots do not force algorithm 4 for nonnumeric text. Actual
  numeric content, plans or choices/evidence select the numeric reconciliation
  path. Preserve nonnumeric algorithm-3 behavior and committed-read barriers.
- Public factories/types/bindings/limits and `runNumericSpeechCommand` are exported
  from `src/index.ts`. Command supports `read | set | revoke | preview`; missing
  adapters or unknown operations return `ok: false`. No save/revoke calls models.
- GET/POST/JSON-body DELETE `/api/projects/:projectId/narration/numeric-speech`;
  GET `/api/projects/:projectId/narration/numeric-speech/preview?expressionId=...&binding=...`.
  Route is `src/backend/numeric-speech-routes.ts`, registered by `server.ts`.
  Malformed JSON/input 400, unknown project/expression 404, stale binding/revision
  409, unavailable runtime/storage 503; domain semantic/pronunciation blocks are
  typed HTTP 200. Client paths/times cannot choose source ownership.
- `ShellApiClient` exposes `readNumericSpeech`, `setNumericPronunciation`,
  `revokeNumericPronunciation`, `readNumericPronunciationPreview`, all with optional
  AbortSignal. Non-2xx throws `ShellApiError` with typed payload; domain blocks
  resolve normally. Shared contracts alias actual service types.
- Read is `ready | blocked`. Ready has revision, per-segment plans, exact expression
  IDs/ranges/mode bindings, current `saved | stale | revoked` decisions and history.
  **Approved 4.3 additions:** every expression entry includes complete approved
  `displayText` and `interpretationOptions: { interpretation, expression }[]`.
  Server reparses the exact original occurrence under eligible currency/date
  interpretations, retaining ID/range; parsed options supply existing readings,
  unsupported options remain unselectable. These are derived read fields, not
  persisted schema changes. Browser imports numeric/service shapes as types only.
- Set needs expectedRevision, exact expressionId and mode-specific binding, actor,
  `new-synthesis | existing-audio`, one readingId/customText and eligible
  interpretation. Existing audio additionally needs available bound preview and
  explicit listeningConfirmed. Revoke uses its decision's **fresh revokeBinding**,
  expectedRevision, actor and reason; do not reuse an expression set/preview binding.
- Mutation result is `saved | revoked | blocked` with current state/revision and
  actual `nextAction: regenerate-audio | refresh-cached-captions`. Saving does not
  execute either next action or grant independent cut authority.
- Preview is bounded `audio/wav`, no-store with CORS-exposed `x-numeric-preview`.
  Client returns bytes plus bound expression/segment/group/audio/raw/native-frame
  metadata, checking expression/binding. Server derives complete original support,
  handles cancellation and creates no temporary preview file. Bounds: 30 s group,
  4 MiB response, 256 MiB source, 4096 RIFF chunks, PCM16 mono/stereo 8–96 kHz;
  outward-rounded half-open frames; oversized groups block rather than truncate.

## Mounted UI and 4.7 navigation

`src/frontend/numeric-speech-panel.tsx` is mounted by **both** ready and blocked
`NarrationTab` branches in `src/frontend/App.tsx`, keyed by project. It owns drafts,
read/mutation/preview sequences, AbortControllers and Blob/object-URL cleanup.
Source-bound form keys replace obsolete audio/forms. No second numeric grammar
or runtime hashing is imported into the browser.

- Source context, expression/ranges, selected words/reasons, alternatives and
  required interpretations remain visible; custom entry is server-validated.
  State/history includes draft/saved/stale/revoked and orphan revocation.
- New synthesis intent requires explicit affected-segment generation. Existing
  recording mode requires loaded bound audio, playback completion and explicit
  confirmation for current wording. Editing wording clears confirmation.
- Newer drafts survive older save completion/reload. Old project/read/mutation/
  preview replies are discarded; source replacement disposes the old object URL.
  Stale/uncertain mutation responses require current reload before retry.
- **Carried race fix:** after accepted save/revoke, hold further writes disabled
  until `onChanged` workflow refresh settles. Clear the committed operation's
  controller before that refresh so its source projection cannot cancel success.
  External source refresh during a still-pending mutation aborts its UI result and
  reloads current decisions. The backend may already have committed; do not assume
  cancellation undoes a server write. Avoid reintroducing save→refresh→revoke races.
- Current UI tests (`numeric-controls.test.tsx`) use public mounted UI with
  injected API replies. They prove local presentation/races, not real persistence
  for every scenario. `numeric-operations.test.ts` uses real service/default graph/
  routes/client/commands. The real browser harness joins startup/HTTP/client/App
  for basic new/existing save, revoke and native playback with synthetic audio.
  **4.7 still owns the comprehensive loop map**, including failure/restart/recovery,
  stale response protection and no implicit TTS/ASR or safe-cut claims. Reuse the
  existing tests/harness to identify what remains unproven before adding anything.
- Browser harness waits for workflow refresh before subsequent operations and
  fixture setup generation. It checks desktop/narrow widths, real PCM playback,
  listening-gated save, actual next steps, HTTP status and model-call counters.
  This is not human listening or live-provider speech acceptance (Phase 3).

## Version, persistence and runtime invariants

[Carried Phase 2 contracts](evidence/phase-2.md#phase-2-carried-contracts-after-45)
remain required, except their old pending statements for default wiring/preview/
controls/docs are superseded by completed 4.6/4.2/4.3/4.4.

- One policy `english-numeric-speech-v1`; bounded source/occurrence IDs are
  `numeric-expression-v1:<64 lowercase SHA-256 hex>`. Recompute from policy,
  source identity, full original text and range; equal values do not share IDs.
- Choice document schema 1 at `artifacts/narration/numeric-speech.json`; exact
  new-synthesis plan/request binds independent audio/provider/script identity.
  Narration schema 3, numeric correction schema 3/algorithm 4, acoustic schema 2/
  algorithm 3, pacing schema/algorithm 3. Legacy readers keep recorded provenance.
- Preserve narration lease/journal/source-recheck/restart barriers, content-addressed
  audio history and committed source reads. No fictional historical TTS request.
- Original raw IDs/timing/confidence/support, display, WAV and approved packages
  are immutable inputs. Complete measured groups cannot be split into invented
  internal cuts. Recognition removals remain acoustically represented.
- Automatic historical candidate eligibility is **empty for every family**.
  Defaults, highest scores and manual pronunciation choices do not waive model,
  PCM, confidence or crop requirements. Sibling owns general contextual cut review.
- No new provider/model/credential/env var, network fallback or automatic download.
  [Numeric guide](../../../docs/numeric-speech.md) and
  [first-use setup](../../../docs/narration-runtime.md#numeric-speech-first-use-checks)
  document existing requirements and migration. Python/ONNX/FFmpeg worker failures
  can share broad tool messages: use explicit documented checks, not a claim that
  the message precisely identifies a missing binary.
- Vitest root and both projects retain **30 s default**; explicit limits remain.
  Preserve earlier five 30 s producer budgets and caption 10 s waits / 60 s total.
  [Default decision](evidence/phase-2.md#user-requested-vitest-default-timeout),
  [earlier explicit budgets](evidence/phase-2.md#user-requested-timeout-recheck).

## Required context

- Complete [task plan](tasks.md), [proposal](proposal.md), [design](design.md),
  [numeric spec](specs/numeric-speech-normalization/spec.md),
  [narration spec](specs/narration-subtitle-pipeline/spec.md),
  [timeline spec](specs/production-timeline/spec.md),
  [shell spec](specs/local-frontend-backend-shell/spec.md).
- [Phase 2 interface approval](evidence/phase-2.md#resume-audit-and-proposed-interface),
  [transport and approved 4.3 projection](contract-inventory.md#phase-2-transport-and-side-effect-contract),
  [4.3 projection approval/proof](evidence/phase-2.md#task-43),
  [execution order](evidence/phase-2.md#section-4-ordering-approval),
  [task/handoff preference](evidence/phase-2.md#continuation-and-handoff-clarification),
  [carried source/version contracts](evidence/phase-2.md#phase-2-carried-contracts-after-45).
- Complete consumed service/runtime/preview/client shapes and tests:
  `src/narration/numeric-speech-service.ts`, `numeric-speech-runtime.ts`,
  `numeric-pronunciation-preview.ts`, `src/shared/numeric-speech-contracts.ts`,
  `src/frontend/api-client.ts`, `numeric-speech-panel.tsx`, `App.tsx` Narration
  composition; `src/backend/numeric-speech-routes.ts`, `start.ts` numeric wiring;
  `src/entrypoint/numeric-speech-command.ts` and public exports in `src/index.ts`.
- Tests `tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts`,
  `numeric-controls.test.tsx`, `numeric-choice-persistence.test.ts`,
  `numeric-pronunciation-preview.test.ts`; reuse their helpers and public boundaries.
- [Browser harness](evidence/task-43-browser-smoke.mts) and
  [offline first-use harness](evidence/task-44-runtime-probe.mts) as needed.
  Runtime probe needs already installed pinned model/runtime and makes no download;
  do not substitute missing local assets with an apparent pass.
- [Planning audit](planning-audit.md), [local ledger](integration-ledger.md),
  [project index](../../../planning/integration-ledger.md), relevant active
  PIL-45/48/49/54/55 blocks. [Archive](../../../planning/integration-ledger-closed.md)
  only for needed historical proof. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence and limitations

- [4.3 proof](evidence/phase-2.md#task-43): public projection/mounted/race REDs,
  30 files/1007 tests, production build, runtime browser save/revoke/playback,
  cancellation/draft guards and scope limits.
  [Final browser results](evidence/task-43-browser-result.json): ten numeric API
  replies all 200, zero browser errors, desktop 1440 and narrow 390, synthetic
  source audio. All servers/browser closed and disposable project removed.
- [4.4 proof](evidence/phase-2.md#task-44): 15 files/531 tests, nine controlled
  first-use failures, usable installed offline runtime and documentation links.
  [Failure results](evidence/task-44-runtime-results.json),
  [installed baseline](evidence/task-44-installed-runtime.json). No live-provider
  synthesis, recognition or independent human listening was performed.
- [4.2 operations](evidence/phase-2.md#task-42),
  [4.5 persistence](evidence/phase-2.md#task-45),
  [4.6 preview](evidence/phase-2.md#task-46),
  [4.1 actual-source recovery](evidence/phase-2.md#task-41) support the inherited
  default-service/registration/transport/restart/history/support claims.
- [Last full result](evidence/phase-2.md#task-42-final-regression-and-completion):
  402 files/2913 tests passed, 2 files/5 tests failed from the then-5 s producer
  limits, 6 files/8 opt-in tests skipped. Subsequent isolated checks and a higher
  30 s default passed those cases; **no clean full-suite rerun has been recorded**.
  The later 1007-test and 531-test selections do not close that gate. Owners 3.3/5.4.
- [Previous handoff preserved](evidence/phase-2.md#superseded-handoff-after-42-before-43-44).

## Integration state and remaining owners

Project **2 Open / 5 In progress / 3 Deferred / 45 Closed**; local **6 In progress**.
No new obligation, Closed/Deferred transition or declared blocked-by change.
Unrelated PIL-6/36/37 deferrals are not consumed.

- ICL-3/PIL-48 and ICL-6/PIL-55: presentation and basic real browser loop verified;
  **4.7** comprehensive operation-loop proof; **5.1/5.4–5.6** independent actual-
  audio/listening/browser/package acceptance. Sibling owns general cut review.
- ICL-1/2/5 and PIL-45/49/54: shared references, correspondence, producer/default
  authority wiring verified; independent runtime/provider/cache/package acceptance
  **5.1–5.6**, with sibling contextual cut calibration separate.
- ICL-4: documentation/first-use proof complete in **4.4**; clean focused/full suite,
  build and phase audit **3.3**; independent pinned-worker speech/cut **5.3** and
  final dependency/configuration/ownership/delta audits **5.4** remain.

**Resume in a fresh session:**
`$openspec-apply-change resolve-numeric-acoustic-references resume from handoff.md at task 4.7; ask after each completed task whether to continue, and write handoffs only when I ask to stop`
<!-- END-MID-PHASE-HANDOFF:2 -->
