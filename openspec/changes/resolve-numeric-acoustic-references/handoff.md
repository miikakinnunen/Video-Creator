<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 requested task handoff after 4.2 — INCOMPLETE
> User-selected stop within Section 4. Resume this phase; no section/phase completion is claimed.

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User declined continuation after verified 4.2 and explicitly said
“no create the handoff”. [Checkpoint](evidence/phase-2.md#task-42-requested-session-handoff).
**Progress:** **20/30 overall** · Phase 2 Sections 3–4: **9/13 complete**, 4 pending.
**Last completed task:** **4.2 — default startup, public commands, typed HTTP/client and readiness integration**.
**Next task:** **4.3 — mount Narration pronunciation controls**.
**Remaining approved order:** **4.3 → 4.4 → 4.7 → 3.3 Phase 2 gate**.
Do not start 3.3 merely because it is the first unchecked task. Phase 3 remains untouched.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` — PASS after the final 4.2 code/tests and full suite;
[exact proof](evidence/phase-2.md#task-42-final-regression-and-completion).
**Workspace:** 4.2 source/test/export/ledger/task/evidence changes are **uncommitted**.
Preserve them and the previously saved producer/caption test-timeout fixes.
No pending RED or partially implemented 4.3 control exists.

## Resume rules and verification

1. Read the Required context and claim-specific Supporting evidence below;
   cross-check code, checkboxes, public contracts and current ledgers. Do not
   reload the whole phase evidence or recursively read old handoffs by default.
2. Rerun the focused resume command before editing:
   `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts --maxWorkers=2`
   Expected selection is **25 files / 948 tests** (prior 942 plus six new operation
   tests); record the actual fresh result. This exact post-4.2 subset was covered
   by the final full run, not executed separately after the final changes.
   The new operations include real loopback sockets; subprocess tests also need
   normal execution. Follow current sandbox/approval rules; do not silently accept
   empty child stdout as valid command proof.
3. A clear fresh-session apply/resume request authorizes **4.3 only**. Reuse the
   approved Phase 2 interfaces/order unless a material contract changes; do not
   repeat approval of unchanged interfaces. Behavior work requires public RED.
4. **After each completed task, ask whether to continue and wait.** No multi-task
   batch. Write/replace handoffs only when the user explicitly requests a stop.
5. Use disposable `/tmp` fixtures and existing workspace overrides. Preserve
   original operator project/script/WAV/raw/package bytes. Keep real TTS/ASR,
   independent listening and frozen-output acceptance in their Phase 3 owners.

## Ready application boundary from 4.2

- `src/backend/start.ts` constructs `createNumericSpeechRuntime` and injects it
  into narration generation/readiness, production timing and timeline/pacing.
  Existing package/render upstream readers consume those services. The standalone
  `src/entrypoint/render-package-visual-command.ts` also constructs/injects the
  reader into its timing/timeline graph; do not bypass it in later consumers.
- `src/narration/numeric-speech-runtime.ts` reads approved display metadata,
  committed narration and reusable original alignment without calling numeric-
  dependent caption/timeline readiness. It reuses the existing numeric-policy
  original-support engine and extracted `prepareTimelineAcousticReferenceInputs`
  boundary. Source snapshots never contain service-owned choices or guessed timing.
- Current original audio requires the exact `narration-audio-<segmentId>`
  registration, stage/type/path, recorded registration identity and independently
  verified WAV/raw support. Workspace registration hashes UTF-8-decoded contents;
  raw WAV identity hashes bytes. Keep these **separate**, preserving the existing
  registration format. Hashing uses bounded streams and the 256 MiB source limit.
- The normalized current reader brackets an absent decision document with
  activation/document checks, avoiding full source reconstruction for ordinary
  readiness. Present documents use the real source-checked service. Empty numeric
  snapshots must not force algorithm 4 for nonnumeric text: actual numeric content,
  plans or choices/evidence select numeric reconciliation. Preserve nonnumeric
  algorithm-3 correction/warning behavior and the narration transaction barriers.
- `src/index.ts` exports real service/runtime/preview factories and their types,
  `numericPronunciationBinding`, limits/document path, and `runNumericSpeechCommand`.
  The command in `src/entrypoint/numeric-speech-command.ts` supports
  `read | set | revoke | preview`, receives the real service, and returns `ok: false`
  for blocked results, unknown commands and absent adapters. No operation saves
  by pretending an adapter exists; no save/revoke invokes TTS/recognition.

## Transport and client contracts for 4.3

- GET/POST/JSON-body DELETE `/api/projects/:projectId/narration/numeric-speech`;
  GET `/api/projects/:projectId/narration/numeric-speech/preview?expressionId=...&binding=...`.
  Route code: `src/backend/numeric-speech-routes.ts`; registered by `server.ts`.
  Malformed input/JSON 400, unknown project/expression 404, stale source/revision
  409, unavailable runtime/storage 503. Semantic/pronunciation domain blocks are
  typed HTTP 200. Client project/path/time overrides cannot choose ownership.
- `ShellApiClient` in `src/frontend/api-client.ts` exposes:
  `readNumericSpeech(projectId, options?)`,
  `setNumericPronunciation(projectId, body, options?)`,
  `revokeNumericPronunciation(projectId, body, options?)`, and
  `readNumericPronunciationPreview(projectId, { expressionId, binding }, options?)`.
  Every options object accepts `signal?: AbortSignal`. Non-2xx results throw
  `ShellApiError` with typed `payload`; domain blocked responses resolve normally.
- Read result is `ready | blocked`. Ready carries revision, per-segment plans,
  expressions with exact source ranges/IDs and mode-specific bindings, current
  decision states `saved | stale | revoked`, and immutable history. Mutation
  results are `saved | revoked | blocked` with current state/revision and actual
  `nextAction: regenerate-audio | refresh-cached-captions`.
- Set uses expectedRevision, expressionId, mode-specific binding, actor,
  `mode: new-synthesis | existing-audio`, exactly one readingId/customText and
  eligible interpretation. Existing-audio set also requires available verified
  preview support and explicit listeningConfirmed. Revoke uses the decision's
  **fresh revokeBinding**, expectedRevision, expressionId, actor and reason.
  Never reuse an expression's set/preview binding for revocation.
- Preview success is bounded `audio/wav`; `x-numeric-preview` metadata is exposed
  through CORS and no-store is set. The client returns `ready` with Uint8Array
  bytes plus exact expression/binding/segment/group/audio/raw/support/native-frame
  metadata, checking returned expression/binding. Failure is typed blocked JSON
  or ShellApiError. The server derives original support, handles disconnects and
  produces no temporary file. Existing limits remain 30 s complete measured group,
  4 MiB response, 256 MiB source and 4096 RIFF chunks; native PCM16 mono/stereo
  8–96 kHz with outward half-open frame rounding. Oversize groups block, not truncate.
- Shared transport aliases are in `src/shared/numeric-speech-contracts.ts` and
  `src/shared/index.ts`; exact service shapes remain in `numeric-speech-service.ts`.
  UI owns Blob/object-URL creation/disposal, cancellation and obsolete-response
  guards; none of those mounted controls has been implemented yet.

## Task 4.3 scope and navigation

Mount source display versus spoken previews, eligible alternatives and validated
custom entry, explicit interpretation choices, draft/saved/stale/revoked states,
save/revoke and existing-audio listening confirmation both before synthesis and
for current-recording recovery. Preserve display text/audio/raw/history; new
intent requires explicit segment generation, retrospective choices guide cached
refresh, and neither establishes a safe cut. Cover keyboard/narrow layout and
current-project/read/mutation/preview races without losing a newer draft.

Inspect `src/frontend/App.tsx`: `NarrationTab`, its blocked and ready branches,
`NarrationActions`, `NarrationStageSummary`, and existing action/project guards;
`src/frontend/styles.css` and existing mounted test helpers as needed. Numeric
operation data is available through the API client and is not yet mounted in
Narration. `review-numeric-speech` recovery text already exists from 4.1.

Parsed expressions expose readings/default/selection reasons; choice-required
expressions expose interpretationChoices. Inspect the exact API data before
planning UI transformations. The shared parser currently imports the Node-based
hash authority: do not casually import runtime hashing into the browser or fork
numeric grammar to render controls. Surface any materially new public contract
rather than silently extending transport. This is a navigation constraint, not
an approved new API or completed browser proof.

## Required context

- Complete [tasks/phase plan](tasks.md), [proposal](proposal.md), [design](design.md)
  and capability specs: [numeric](specs/numeric-speech-normalization/spec.md),
  [narration](specs/narration-subtitle-pipeline/spec.md),
  [timeline](specs/production-timeline/spec.md),
  [shell](specs/local-frontend-backend-shell/spec.md).
- [Phase 2 interface approval](evidence/phase-2.md#resume-audit-and-proposed-interface),
  [transport/side effects](contract-inventory.md#phase-2-transport-and-side-effect-contract),
  [approved execution order](evidence/phase-2.md#section-4-ordering-approval),
  [continuation/handoff rule](evidence/phase-2.md#continuation-and-handoff-clarification).
- [Carried Phase 2 contracts](evidence/phase-2.md#phase-2-carried-contracts-after-45):
  exact schema/algorithm/policy identities, plan/audio/provider/source mappings,
  transaction barriers, raw/group/caption ownership and empty automatic-candidate
  eligibility. Earlier statements there that default wiring/preview are pending
  are superseded by implemented 4.6/4.2; mounted controls remain pending.
- Complete service/preview/client contracts and their current tests:
  `src/narration/numeric-speech-service.ts`, `numeric-pronunciation-preview.ts`,
  `numeric-speech-runtime.ts`, `src/shared/numeric-speech-contracts.ts`,
  `src/frontend/api-client.ts`, `tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts`,
  `numeric-choice-persistence.test.ts`, `numeric-pronunciation-preview.test.ts`.
  Load shared numeric plan/current/issue/reference modules as consumed; preserve
  the existing finite grammar and independent cut authority.
- [Planning audit](planning-audit.md), [local ledger](integration-ledger.md),
  [project active index](../../../planning/integration-ledger.md), relevant
  PIL-45/48/49/54/55 blocks; [archive](../../../planning/integration-ledger-closed.md)
  only for needed historical proof. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence and verification limits

- [4.2 proof and contract/scenario map](evidence/phase-2.md#task-42): public RED,
  source/registration/command/HTTP/client/startup wiring and six passing real-
  operation tests, including restart/cache refresh/revoke, real loopback WAV,
  malformed/unknown/stale/domain/storage failures and no implicit model calls.
- [4.2 final full result](evidence/phase-2.md#task-42-final-regression-and-completion):
  **402 files / 2913 tests passed; 2 files / 5 tests failed; 6 files / 8 opt-in
  tests skipped**. All 20 numeric files / 891 tests passed. Five unchanged 5 s
  producer test limits timed out. All five subsequently passed unchanged on both
  isolated committed baseline and current code with comparable timings; this does
  **not** make the full run green or reproduce full-run baseline failure.
  ICL-4 tasks **3.3/5.4** retain clean-full-run resource/timing ownership. No limits,
  assertions or opt-in policies changed in 4.2. Build, strict OpenSpec and diff pass.
- [4.5 persistence proof](evidence/phase-2.md#task-45) and
  [4.6 preview proof](evidence/phase-2.md#task-46) retain immutable history,
  containment/native samples/support/revision/race/save/recovery guarantees.
- [Earlier timeout-budget fixes](evidence/phase-2.md#user-requested-timeout-recheck):
  preserve the five 30 s producer budgets and caption waits 10 s/overall 60 s.
  Those exact earlier cases passed in the latest full run; the new five full-run
  timeout cases are different; the later user-requested default change below now
  gives them 30 s. The historical full-suite failure remains recorded.
- [Actual-source recovery](evidence/phase-2.md#task-41) retains persisted issues,
  stage/workflow and independent unsafe-cut recovery. New mounted pronunciation
  controls/browser/listening and live-provider/Phase 3 acceptance remain unproven.

## Later user-requested test configuration update

After this handoff was created, the user requested a higher Vitest default.
`vitest.config.ts` now resolves **30 s** at root and in both Node/frontend projects;
explicit per-test limits remain unchanged. The five full-run timeout cases pass
under the new default without CLI overrides. The full suite has not been rerun
with this setting, so the clean-full-run gate remains 3.3/5.4. Preserve this config
change alongside the uncommitted 4.2 work. [Proof](evidence/phase-2.md#user-requested-vitest-default-timeout).
Task/progress/resume/continuation instructions above are unchanged; no 4.3 work began.

## Integration state and remaining owners

Project **2 Open / 5 In progress / 3 Deferred / 45 Closed**; local **6 In progress**.
No Closed/Deferred transition, declared blocked-by change or new model, credential,
environment, port setting or download. Unrelated PIL-6/36/37 deferrals are unused.

- ICL-6/PIL-55: service/persistence/preview/default startup/commands/HTTP/client
  verified. **4.3** mounted controls, **4.7** full mounted loop/obsolete responses,
  **5.6** independent listening/browser/legacy recovery remain.
- ICL-3/PIL-48: actual-source recovery/transport verified; **4.3/4.7** presentation
  and **Phase 3** browser/package proof remain. Sibling owns general cut review.
- ICL-1/2/5 and PIL-45/49/54: shared references, correspondence, producer and
  default authority wiring verified; independent real audio/provider/cache/package
  acceptance remains **5.1–5.6**, with sibling contextual cut calibration separate.
- ICL-4: family/setup/runtime documentation and first-use failures **4.4**;
  clean full-suite/build/audit **3.3**; final closure **5.4**. Do not waive the
  five full-run producer timeouts based only on isolated passing rechecks.

**Resume in a fresh session:**
`$openspec-apply-change resolve-numeric-acoustic-references resume from handoff.md at task 4.3; ask after each completed task whether to continue, and write handoffs only when I ask to stop`
<!-- END-MID-PHASE-HANDOFF:2 -->
