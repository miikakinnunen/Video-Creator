<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 requested task handoff after 4.6 — INCOMPLETE
> User-selected stop within Section 4. Resume the same phase; no section/phase completion is claimed.

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User explicitly requested a fresh-session handoff after 4.6 and the
six-test timeout follow-up. [Assessment](evidence/phase-2.md#task-46-requested-next-session-handoff).
**Progress:** **19/30 overall** · Phase 2 Sections 3–4: **8/13 complete**, 5 pending.
**Last completed task:** **4.6 — contained registered-WAV pronunciation preview**.
**Next task:** **4.2 — real default startup, public exports/commands, HTTP/client and readiness integration**.
**Remaining approved order:** **4.2 → 4.3 → 4.4 → 4.7 → 3.3 Phase 2 gate**.
Do not run 3.3 first merely because it is the first unchecked item.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` — latest PASS after 4.6 source changes, before
later timeout-only test edits; [proof](evidence/phase-2.md#full-regression-result-and-completion).
The higher test limits are verified by their six-case run; no later source edits.
**Workspace:** All 4.6 source/tests/ledger/task/evidence changes and three test
files' timeout edits are **uncommitted** at handoff creation. Preserve them.
Prior 4.1/4.5 work is committed in `df04b3f`; 3.6 is in `a07de09`.

## Resume rules and focused verification

1. Read the selected Required context and Supporting evidence below, cross-check
   source contracts, task boxes and ledgers. Do not load the whole phase evidence
   file or recursively read superseded handoffs by default.
2. Rerun this focused selection before editing:
   `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts --maxWorkers=2`
   The previous selection passed 23 files / 910 tests before 4.6; the added
   32-case preview file and all these inputs pass in the latest affected run.
   Expected current selection: 24 files / 942 tests. Record actual resume result.
3. A clear new-session apply/resume request authorizes **4.2 only**. Reuse the
   approved Phase 2 interfaces and execution order unless a material contract
   changes; do not repeat approval of unchanged interfaces. No pending RED exists.
4. **After every completed task, ask whether to continue and wait.** No multi-task
   batch. **Write/replace handoffs only when the user explicitly requests a stop.**
   The current handoff is explicitly requested. Finish verified 4.2, then ask;
   do not silently implement 4.3 controls or the 4.7 whole mounted loop.
5. Behavior tasks require public RED–GREEN proof. Use real injected services for
   4.2 success/failure/restart and normal startup proof, not fake success handlers.
   Use disposable `/tmp` fixtures and existing workspace overrides; no original
   operator project/audio/raw/package mutation. Socket tests have needed execution
   outside the sandbox; follow current permission rules.

## Ready service and persistence contracts from 4.5

- [numeric-speech-service.ts](../../../src/narration/numeric-speech-service.ts)
  exports `createNumericSpeechService`, `NumericSpeechSourceReader`, revisioned
  read/set/revoke types and normalized `readCurrent`. It now also exposes
  `readNumericPronunciationPreview` through the injected real adapter.
- `NumericSpeechSource` contains project ID/real root, approved script metadata,
  display segments and optional original `AcousticReferenceInput` audio/raw/groups.
  These inputs carry hashes/support, not a registered audio artifact ref.
  Source snapshots must contain original support, **not service-owned choices**.
- Default source reader/registration are still absent. Build them in **4.2**
  without recursively calling numeric-dependent caption/timeline readiness.
  `resolveTimelineAcousticReferenceGroups` resolves spoken references and can
  block on pronunciation; it is not by itself an unresolved-source review reader.
  Inspect/extract the correct original-support boundary, retaining existing
  group/range/ID/hash contracts; do not duplicate numeric grammar or guess support.
- `numericPronunciationBinding(projectId, approval, segment, expression, mode)`
  is shared between service and preview. Read expressions expose opaque
  `bindings['new-synthesis']` and optional `bindings['existing-audio']`.
  New intent excludes audio identity; retrospective binding includes original
  audio/raw/groups. Never match repeated expressions by numeric value/text alone.
- Schema-1 `artifacts/narration/numeric-speech.json` holds monotonic revision,
  source-bound plans and immutable hash-linked set/revoke history (4 MiB bound).
  Persisted plans replay against actual decisions. Unsupported/tampered history
  stays blocked/read-only. Do not invent historical TTS provenance.
- Set takes expected revision, exact occurrence/binding, mode, exactly one reading
  ID/custom text, eligible interpretation, actor; existing-audio also requires
  real preview availability and explicit listening confirmation. Revoke consumes
  the active/stale decision's fresh **revokeBinding** via request `binding`;
  intentional orphan/stale revoke is supported, obsolete requests reject.
- Results: read `ready | blocked`; mutations `saved | revoked | blocked`.
  Block reason `invalid-request | not-found | conflict | unavailable | domain`.
  Actual nextAction is `regenerate-audio` versus `refresh-cached-captions`.
  `readCurrent` blocks active stale choices. Save/revoke invoke no TTS/ASR.
- Existing narration lease/journal owns atomic choice publication, source/preview/
  document rechecks, rollback/recovery and immutable history. Locks are never
  stolen. Preview availability is rechecked before writes and final commit.

## Ready preview contracts from 4.6

- [numeric-pronunciation-preview.ts](../../../src/narration/numeric-pronunciation-preview.ts)
  exports `createNumericPronunciationPreviewAdapter`, request/result types,
  `NumericPreviewRegisteredAudioReader` and frozen limits. It supplies both
  `verify` for save guards and `readNumericPronunciationPreview` for service reads;
  inject the same real adapter into `previewAvailability`.
- Request: `{ projectId, expressionId, binding, signal? }` only. Extra client
  paths/times/segment selection reject. `registeredAudioReader.readCurrent`
  takes server project/segment/signal and returns the **current registered original**
  `{ audioArtifactRef, inputAudioHash }` or undefined. Its real default reader is
  a 4.2 obligation, not already implemented by an acoustic hash.
- `ready` returns `bytes: Uint8Array`, `contentType: 'audio/wav'`, exact expression/
  source binding, segment/group/groupBinding/audio/raw hashes, original outer
  seconds, half-open native start/end frames, sample rate/channels. Failure is
  typed `blocked` with existing reasons/issues. No absolute file path is exposed.
- Complete original group support is checked using the shared acoustic resolver;
  unresolved/conflicting wording can still be listened to, stale/incomplete
  support cannot. Empty approved gaps never permit blind confirmation. Sources,
  registry, activation stamps, opened/path identity and WAV hashes are rechecked.
- Native PCM16 WAV slices preserve samples, mono/stereo 8–96 kHz, with outward
  native-frame rounding. Limits: 30 s complete measured group, 4 MiB response,
  256 MiB source, 4096 RIFF chunks. Oversized groups block rather than truncate.
  Cancellation covers source/registry waits and media work; handles close.
  Output is in memory: **no service temporary file** or new registration needed.
- [pcm-wave.ts](../../../src/filesystem/pcm-wave.ts) extracts the existing native
  parser/reader/hash/header helpers shared with pacing. No model, conversion,
  network dependency or cut threshold changed. FFprobe independently verifies
  emitted preview format in tests; actual browser/listening acceptance is later.

## Task 4.2 transport and application boundary

Implement all four numeric operations through public exports/scriptable commands,
real default dependency construction, HTTP and typed client; preserve existing
narration/caption/timeline/package/render readiness and restart/recovery clearing.
Approved contracts are in the linked inventory and Phase 2 interface approval:

- GET/POST/JSON-body DELETE `/api/projects/:projectId/narration/numeric-speech`.
- GET `/api/projects/:projectId/narration/numeric-speech/preview?expressionId=...&binding=...`.
- Typed JSON read/mutation failures: malformed 400, unknown project/expression
  404, source/revision conflict 409, unavailable storage/runtime 503; domain
  semantic/pronunciation recovery remains typed blocked. No apparent success
  when required adapters are absent.
- Preview success is bounded binary `audio/wav` with current binding metadata;
  failure is typed JSON. Propagate AbortSignal, handle binary distinctly from
  ordinary JSON, and support the already-approved JSON DELETE convention.
  Browser cancellation/object-URL disposal and mounted controls remain 4.3/4.7;
  do not silently implement those tasks inside 4.2.
- Entry points to inspect selectively: `src/backend/start.ts` construction around
  productionTiming/narration (current ~379/415) and runtime input readers;
  `src/backend/server.ts` dependencies and narration routes (~544–659);
  `src/entrypoint/narration-command.ts`; `src/frontend/api-client.ts` interfaces,
  narration methods and request helper; `src/shared/index.ts` DTOs;
  `src/index.ts` public exports. Normal startup currently has no numeric service.
  These line numbers are navigation hints; locate current symbols before editing.
- Inject the current reader into existing narration generation/readiness, timing,
  timeline and package/render consumers so a saved/revoked choice cannot bypass
  ready/cache shortcuts. Inspect existing optional numeric reader dependencies.
  Reuse committed-narration barriers; avoid a readCurrent → readiness → numeric
  service recursion. Do not treat saving pronunciation as acoustic cut authority.

## Still-binding earlier contracts — Required context

Read only the explicit carried-contract section of the preserved predecessor:
[Phase 2 carried contracts](evidence/phase-2.md#phase-2-carried-contracts-after-45).
It retains exact plan/audio/provider and schema/algorithm versions, transaction
barriers, raw/caption/group identities, immutable history, numeric issue recovery,
counterpart fix and empty automatic-candidate eligibility. Its final statement
that preview is pending is superseded by the implemented 4.6 contracts above;
default wiring/UI remain pending. Do not load the entire archived handoff/history.

## Required context for 4.2

- Complete [tasks/phase plan](tasks.md), [proposal](proposal.md), [design](design.md)
  and all four capability specs: [numeric](specs/numeric-speech-normalization/spec.md),
  [narration](specs/narration-subtitle-pipeline/spec.md),
  [timeline](specs/production-timeline/spec.md),
  [shell](specs/local-frontend-backend-shell/spec.md).
- [Contract inventory](contract-inventory.md#phase-2-transport-and-side-effect-contract)
  for transport/status/side effects; [planning audit](planning-audit.md) for named
  ownership/dependency surface; [Phase 2 approval](evidence/phase-2.md#resume-audit-and-proposed-interface),
  [approved order](evidence/phase-2.md#section-4-ordering-approval),
  [continuation preference](evidence/phase-2.md#continuation-and-handoff-clarification).
- Complete service/preview source and their tests:
  `src/narration/numeric-speech-service.ts`, `numeric-pronunciation-preview.ts`,
  `tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts`,
  `numeric-pronunciation-preview.test.ts`. Read their exact source/preview/persistence
  contracts before constructing default adapters.
- Shared contract modules as consumed: `src/narration/numeric-speech-current.ts`,
  `numeric-speech-plan.ts`, `narration-activation.ts`;
  `src/timeline/numeric-acoustic-references.ts`, `timeline-acoustic-reference-groups.ts`;
  `src/shared/numeric-speech-issues.ts`, and the earlier carried contracts above.
- [Local ledger](integration-ledger.md), [project active index](../../../planning/integration-ledger.md)
  and relevant PIL-45/48/49/54/55 blocks. [Project archive](../../../planning/integration-ledger-closed.md)
  only for relevant historical evidence. Shared schema remains
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting verification and timeout changes

- [4.5 proof](evidence/phase-2.md#task-45): public persistence RED/GREEN,
  39 cases, journals/history/restart and exact normalized reader contracts.
- [4.6 proof](evidence/phase-2.md#task-46): public RED/GREEN and 32 preview cases,
  exact source/binding/containment/range/cancellation/save and native WAV/FFprobe proof.
- [Latest affected suite](evidence/phase-2.md#task-verification): **124 files / 1601
  passed**, one existing opt-in file/two tests skipped. Build/strict OpenSpec/diff pass.
- [Full run before timeout changes](evidence/phase-2.md#full-regression-result-and-completion):
  **400 files / 2906 tests passed; 3 files / 6 failed; 6 files / 8 opt-in skipped**.
  Five visual-producer cases exceeded their former 5 s limit; one caption UI
  status wait failed (also passed unchanged alone). This was not a clean gate.
- [User-requested persistent timeout fix](evidence/phase-2.md#user-requested-timeout-recheck):
  **all six former failures now pass**, 3 files, 23 unrelated cases deselected,
  unchanged assertions. Five producer per-test limits are **30 s** in the two
  `tests/23_repair-render-package-input-preparation/` producer/command files.
  Caption recovery `findByText` status waits are **10 s**, whole test **60 s** in
  `tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx`.
  These are saved local test limits, not a CLI override/global config. Preserve them.
  Three passing producer durations exceeded 5 s (6160/6107/5352 ms).
  **Full suite was not rerun after this change**, as the user requested only six
  tests. Do not claim it is green; 3.3/5.4 owns the next complete gate.
- [4.1 proof](evidence/phase-2.md#task-41): actual-source numeric issues and existing
  timing HTTP/client/stage/restart/readiness recovery. Full new numeric lifecycle
  startup/transport remains 4.2; no actual speech/browser/Phase 3 acceptance yet.

## Integration state and remaining owners

Project **2 Open / 5 In progress / 3 Deferred / 45 Closed**; local **6 In progress**.
No Closed/Deferred transition or declared blocked-by change. Unrelated Deferred
PIL-6/36/37 are not consumed. No new model/credential/env/port/download/cut limits.

- ICL-6/PIL-55: 4.5 persistence + 4.6 registered-WAV adapter/read/save boundaries
  verified; **4.2** default readers/registration/commands/HTTP/client, **4.3/4.7**
  mounted controls and **5.6** independent existing-audio/listening/browser proof remain.
- ICL-3/PIL-48: actual-source diagnostics verified; numeric operation/mounted
  recovery and independent package/browser proof remain 4.2–4.7/Phase 3. General
  cut review stays sibling-owned.
- ICL-1/2/5 and PIL-45/49/54: shared references/correspondence/producer boundaries
  verified; default numeric integration **4.2** and independent real audio/provider/
  package acceptance **Phase 3** remain. Preserve ready-shortcut/history guards.
- ICL-4: family/limit/runtime/setup documentation and first-use failures **4.4**;
  complete phase suite/build/audit **3.3**; final clean closure **5.4**. The six-test
  timeout fix is verified locally, not a whole-repository gate.

**Resume in a fresh session:**
`$openspec-apply-change resolve-numeric-acoustic-references resume from handoff.md at task 4.2; ask after each completed task whether to continue, and write handoffs only when I ask to stop`
<!-- END-MID-PHASE-HANDOFF:2 -->
