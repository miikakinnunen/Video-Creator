# Phase 2 evidence

## Task 3.5

2026-10-28. The user replied `continue` after completed task 3.4, authorizing
this task only before another continuation question. Reused approved Phase 2
producer/transaction interfaces. Classification: behavior. Completion level:
boundary implementation, including the normal narration producer and committed
source-reader wiring. Choice document/default numeric reader remains 4.5/4.2;
complete numeric caption correspondence 3.6; independent real-provider proof 5.5.

Public RED/GREEN (`narration-activation.test.ts`):
- Initial activation family: 11 failed / 0 passed, then 11 passed. Observed
  absent plan/request/audio provenance, unsafe source/choice races, inconsistent
  provider claims, registration rollback, missing history and concurrent calls.
- Added restart cases passed under the same activation family: reconstruct a
  pending pre-commit marker over actual published transaction bytes; fresh
  service reads restore prior active state/manifest, while divergent newer
  documents, unknown versions and unsafe paths remain blocked. No real process
  kill is claimed. A direct timeline-consumer barrier test failed before its
  reader wrapper, then all 16 cases passed.
- A production snapshot spanning a whole transaction was RED (1 failed /
  19 passed), then GREEN (20 passed) with append-only journal identity checks
  around source snapshots. A completed rollback cannot hide an overlapping read.
- Missing verifier recovery was RED (1 failed / 21 passed), then GREEN with
  typed `numeric-runtime-unavailable`, FFprobe guidance and setup document.
  Unusable transaction storage blocks before provider execution.
- Native-duration representation was RED (1 failed / 22 passed), then GREEN:
  FFprobe's six-decimal seconds may differ by at most 0.5 microseconds and must
  round to the exact same native sample count. All other measured media fields
  match exactly; provider mismatch/duration/size/path/missing-media negatives
  still block. No cut/PCM/model/crop threshold changed.
- Strengthened path rejection to assert absence of a stray fallback metadata
  write outside staging: RED (1 failed / 22 passed), then GREEN. Containment is
  now checked before fallback metadata writes, not only before inspection.

Acceptance-to-proof map (final activation file: 23 tests):
- Schema-3 exact plan/request/script approval/provider metadata binds independently
  inspected and hashed staged PCM; restart reads replay valid provenance. Provider
  ID/metadata/media/duration/byte/path mismatches cannot activate a plan.
- Requested generation uses transaction-owned staging, a narration-owned
  `.narration-mutation.lock`, checked write-ahead journals, contained atomic
  document writes and source/choice/provider rechecks before publication/commit.
  No lock is stolen; unusable storage and incomplete recovery fail explicitly.
- Provider staging cannot overwrite prior WAVs. New production WAVs use content
  hashes in their paths; divergent existing bytes are preserved. Old state/plan
  snapshots and WAVs survive explicit intent regeneration.
- Script and pronunciation races after provider execution, a late pronunciation
  race after registration, and failed registration restore recognized prior
  active state and project registrations. Concurrent generation and source
  consumption are blocked; a snapshot spanning activation is rejected.
- Pending restart recovery restores only recognized owned writes. Unknown or
  malformed journals, unsafe paths and divergent newer data stay intact and
  blocked. Post-commit cleanup failure preserves the committed transaction.
- Changed intent first stales narration without inference; only explicit
  generation writes a successor request/plan/audio. Retained legacy segments
  retain their original provenance; mixed legacy output remains schema 2 until
  every verified generated segment has a bound plan, rather than fabricating it.

Public surfaces: `narration-activation.ts` recovery/committed-read/stamp and
activation boundaries, optional independent `mediaInspector` injection, normal
narration schema-3 producer, startup timing narration reader and timeline source
barrier. Workspace unregister/stage updates now use the existing observable
atomic writer so narration journals cover registrations as well as active state.
`docs/narration-runtime.md#narration-activation-recovery` documents storage,
contained staging, immutable audio/history, lock recovery and first-use failures.
No new package, model, credential, environment variable, port or network service.
Existing FFprobe and writable project storage are consumed explicitly; tests
cover verifier unavailability and unusable storage with no downloads. Full
permission/setup resweep remains 4.4 and the phase gate.

Verification and corrections:
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/01_project-workspace-manifest tests/29_add-natural-scene-pauses tests/30_improve-caption-boundary-reconciliation tests/31_reconcile-anchored-caption-spans --maxWorkers=2`
  in sandbox: 1261 passed / 10 failed / 2 opt-in skipped; package subprocess
  empty-JSON restrictions and worker transport timeout were superseded by the
  exact unrestricted rerun: 1268 passed / 3 failed / 2 opt-in skipped.
  The remaining failures were two fixture-only caption commands registering
  nonexistent audio and one stale-audio assertion expecting the old timing-first
  message. Fixtures now create valid PCM files; the stale-audio test requires
  the earlier source-bound numeric provenance rejection instead.
- Broader caption coverage exposed the genuine FFprobe rounding issue above.
  A mounted startup/HTTP/client/App recovery test and the public rounding RED
  proved and verified the correction. Existing production media generation test
  also now uses a real WAV instead of `PLAYABLE-WAV-BYTES`, and reads the actual
  published content-addressed reference. No product validation was weakened.
- Final affected command, outside sandbox:
  `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/01_project-workspace-manifest tests/26_align-caption-quality-contracts tests/29_add-natural-scene-pauses tests/30_improve-caption-boundary-reconciliation tests/31_reconcile-anchored-caption-spans --maxWorkers=2`
  — 128 files / 1353 passed; 1 opt-in file / 2 skipped; 1 failure was the
  strengthened escaping-path assertion loaded before its final containment fix.
  All package, real PCM/probe, worker, startup, command, caption and mounted
  recovery checks otherwise passed (`/tmp/numeric-35-final-affected.log`).
- After that final containment-only production change:
  `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/narration-activation.test.ts tests/32_resolve-numeric-acoustic-references/narration-preflight.test.ts tests/09_narration-subtitle-pipeline/narration-service-generation.test.ts tests/09_narration-subtitle-pipeline/narration-service-regeneration.test.ts --maxWorkers=2`
  — PASS, 4 files / 46 tests (`/tmp/numeric-35-final-containment.log`). This
  supersedes the final affected path failure. Combined affected acceptance:
  **1354 passed / 2 opt-in skipped**; not a single clean whole-suite run.
- Post-fix `npm run build` — PASS (`/tmp/numeric-35-final-build.log`).
- Strict OpenSpec validation and `git diff --check` — PASS.

Only disposable fixtures, synthetic WAVs, real FFprobe/process checks and injected
local servers were used. No original operator audio/project/package was changed;
no real TTS model, recognition run or manual listening acceptance is claimed.
The Phase 2 full-suite/build gate remains task 3.3 after Section 4.

Ledger delta: ICL-5/PIL-54 progress the atomic producer/recovery boundary;
caption semantics 3.6, choice storage/default registration 4.5/4.2 and real
provider proof 5.5 remain owned. No Closed/Deferred transition. Counts unchanged:
project 3 Open / 4 In progress / 3 Deferred / 45 Closed; local 1 Open /
5 In progress. Progress: 15/30 overall, Phase 2 4/13. Next task 3.6 requires the
user's continuation choice before implementation.

## Task 3.4

2026-10-28. User explicitly resumed from the current handoff and requested a
continue-versus-handoff question after every completed task. This authorizes
3.4 only until the next continuation decision. Reused the approved Phase 2
interfaces; schema `spec-driven`, branch `resolve-numeric-acoustic-references`.
The working tree was clean on entry, superseding the checkpoint's uncommitted
workspace note; its code/contracts/task progress otherwise agreed.

Resume check:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts --maxWorkers=2`
— PASS, 15 files / 658 tests.

Classification: behavior. Completion level: boundary implementation. Public
`generateNarration`/`generateSegment` resolve all requested plans before provider
construction/execution, then send exact `spokenText` to the selected adapter.
Current reader supplies only new-synthesis intent to planning; retrospective
authority is not synthesis intent. Display text stays in state/preview.
Real audio/request/plan activation remains 3.5; numeric caption correspondence
3.6; default numeric storage/registration 4.5/4.2; independent provider proof 5.5.

Public RED: `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/narration-preflight.test.ts --maxWorkers=2`
— 14 failed / 0 passed, observing raw-digit requests and generation despite
unresolved/invalid choices. Supplemental output `/tmp/numeric-34-red.log`.

Acceptance-to-proof map (`narration-preflight.test.ts`, 14 cases):
- Exact default requests for 12/year/decimal-percent, byte-preserved surrounding
  whitespace/punctuation and unchanged persisted/preview display wording.
- Unresolved currency/date and unsupported scientific notation in a later
  segment block the whole batch before any provider call. Actual segment,
  expression ID/text/range remain in issues. Prior active state and all mock
  audio metadata bytes remain unchanged.
- Single-segment generation preflights only that segment, succeeds despite an
  unresolved unrequested segment, and retains other generated metadata/files.
- Current saved year alternative, explicit currency/date interpretation and
  semantically validated custom year determine the exact provider request.
- Blocked current-reader results, unknown policy, invalid revision, changed
  numeric meaning and stale expression identity prevent provider execution.

GREEN: focused narration/numeric selection passed 20 files / 636 tests. One
initial custom-year fixture lacked explicit year interpretation; corrected its
input to match the existing semantic contract without weakening validation.
Build then exposed missing narration issue-union members and a preexisting
readonly assignment in the prior task's pacing test. Added the approved numeric
blocker codes to the union/enum expectation; copied that test's plan with its
recomputed authority instead of assigning a readonly property. No pacing
production behavior, freshness check or cut threshold changed.

Final verification:
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/09_narration-subtitle-pipeline tests/29_add-natural-scene-pauses/pacing-captions.test.ts --maxWorkers=2`
  — PASS, 21 files / 641 tests (`/tmp/numeric-34-final-tests.log`).
- `npm run build` — PASS (`/tmp/numeric-34-build.log`).
- `openspec validate resolve-numeric-acoustic-references --strict` — PASS.
- `git diff --check` — PASS.

Public surfaces: generation behavior, narration numeric issue-code union and
provider input text documentation. No new dependency/configuration; consumes
the existing selected TTS boundary. Existing missing-provider behavior remains
covered by the affected narration tests; full setup sweep remains 4.4 and the
phase gate. No model/TTS/ASR process, server/browser or original operator project
was used. Tests use disposable cleaned `/tmp` projects and honestly nonrenderable
mock metadata. This is not real-provider audio/provenance acceptance.

Ledger delta: ICL-5/PIL-54 progress provider preflight/exact requests; both remain
In progress, atomic provenance 3.5 and captions 3.6 remain outstanding. Other
records unchanged. No blocking change is declared; project index counts remain
3 Open / 4 In progress / 3 Deferred / 45 Closed; local 1 Open / 5 In progress.
Progress after task commit: 14/30 overall, Phase 2 3/13. Next task 3.5 requires
the user's continuation decision; 3.3 stays reserved for the Phase 2 gate.

## Resume audit and proposed interface

2026-10-28. Completed-phase resume from Phase 1; schema `spec-driven`, branch
`resolve-numeric-acoustic-references`. Working tree was clean on entry.
Overall 11/30 checked; Phase 2 Sections 3–4 contains 13 pending tasks, beginning
3.1. Task 3.3 is the gate and executes after Section 4 as explicitly planned.
Build check remains `npm run build`. Test directory remains
`tests/32_resolve-numeric-acoustic-references/`.

**Approval status: approved.** The user replied `yes` on 2026-10-28 to the
Phase 2 interface checkpoint. Sections 3–4 and all six contracts below are
approved; no bounded multi-task batch was requested or approved.

Loaded complete proposal/design/task plan, all four change specs, planning audit,
contract inventory, Phase 1 public-contract audit and current handoff. Inspected
supporting Phase 1 gate, task 2.1–2.7 proofs and approval sections; cross-checked
public parser/plan/reference/candidate/input/context/evidence surfaces. Code still
sends `segment.text` to TTS, retains legacy production versions, and exposes only
optional normalized numeric inputs. Candidate automatic eligibility is empty.
These agree with the completed-phase handoff; none proves runtime persistence.

Executed:
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts --maxWorkers=2`
  — PASS, 9 files / 593 tests. Supplemental log:
  `/tmp/numeric-phase2-resume-tests.log`.
- `openspec validate resolve-numeric-acoustic-references --strict` — PASS.
- `git diff --check` — PASS before adding this proposal.

Ledger source: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project index: `planning/integration-ledger.md`; archive:
`planning/integration-ledger-closed.md`. Counts: 4 Open / 3 In progress /
3 Deferred / 45 Closed. Local ledger: 2 Open / 4 In progress, reciprocal
numeric links PIL-45/48/49/54/55 match. Relevant records are consumed and carried
to the exact owners below. No declared blocked-by change, new dependency or
status transition. Unrelated deferred records are not consumed.

### Proposed contracts for approval

1. **Bounded expression identity (3.1, 4.2, 4.5–4.6):** introduce a versioned
   fixed-length identifier `numeric-expression-v1:<64 lowercase SHA-256 hex>`
   derived from the existing canonical tuple of normalization policy, source
   segment identity, complete original source text and half-open original range.
   Use it consistently for newly produced parser/plan/reference/document/DTO
   expression IDs before first persisted writes. Retain original source/ranges
   as independently validated fields; recompute identities on trusted reads.
   Repeated values remain distinct. No historical persisted ID is assumed to
   exist, and no legacy provenance is rewritten. Numeric semantics and readings
   retain their existing policy. Browser clients consume server-owned IDs.
2. **Authority and compatibility (3.1–3.2):** validated readers return bound
   plan/choice/group snapshots, policies, selected wording/provenance and
   revisions. New versions follow the allocated inventory: narration 3,
   reconciliation schema 3/algorithm 4, acoustic schema 2/algorithm 3 and pacing
   schema/algorithm 3. Legacy readers retain recorded semantics; unknown versions
   remain blocked/read-only history. Context/evidence/current-readiness hashes
   include complete authority before ready/cache shortcuts. Preserve cut limits.
3. **Producer and transaction (3.4–3.6):** resolve the entire requested batch
   before provider calls, send exact composed `spokenText`, and retain display
   text. A narration-owned filesystem lease/journal coordinates exact request,
   plan, independently inspected audio and active narration promotion, with
   source/choice rechecks and restart recovery. Inject existing source/approval
   readers, provider/media adapters, storage/coordinator and clock. Retrospective
   choices preserve audio and allow current-cache caption refresh; new-synthesis
   intent changes require explicit affected-segment generation.
4. **Operations/storage (4.2, 4.5–4.6):** real numeric service owns read/set/revoke
   and preview. Document schema 1 at `artifacts/narration/numeric-speech.json`
   contains monotonic revision, source-bound plans/choices and immutable history.
   Set requires expected revision, exact expression/binding, mode, exactly one
   reading/custom entry and eligible interpretation. Existing-audio set also
   requires available current preview support and explicit listening confirmation.
   Revocation preserves history. Save/revoke invoke neither TTS nor recognition.
5. **Transport/startup (4.2, 4.7):** existing contract inventory governs typed
   command/public exports and default startup injection; GET/POST/JSON-body DELETE
   use `/api/projects/:projectId/narration/numeric-speech`. Read returns
   `ready | blocked`, mutations `saved | revoked | blocked`. Malformed input is
   400, unknown project/expression 404, stale binding/revision 409, unavailable
   runtime/storage 503; semantic/pronunciation recovery is a typed domain block.
   Preview GET accepts only expression ID/binding, returns bounded `audio/wav`
   with current binding metadata or typed JSON failure, propagates cancellation,
   and derives source/ranges from registered WAVs. Server owns temporary cleanup;
   client owns cancellation and object-URL disposal.
6. **Presentation and recovery (4.1, 4.3–4.4, 4.7):** preserve actual segment,
   expression/range/IDs/support in numeric issue codes from the inventory.
   Narration exposes spoken previews, alternatives/custom validation,
   draft/saved/stale/revoked states, save/revoke/listening controls and actual
   regenerate-versus-refresh prerequisites with keyboard/narrow/project guards.
   Pronunciation never authorizes cuts. Setup uses existing pinned tools/models
   and writable storage, with actionable missing/invalid errors and no downloads.

ICL-1/2 (PIL-45/49): progress authority/correspondence/readiness through 3.1–3.2/
3.6; sibling contextual-cut obligations remain separately owned. ICL-5 (PIL-54):
provider preflight and atomic provenance through 3.4–3.6. ICL-3/6 (PIL-48/55):
actual-source recovery and full pronunciation lifecycle through Section 4.
ICL-4: setup/documentation in 4.4. Phase 3 retains independent real-runtime
acceptance; no whole-change closure is promised at this checkpoint.

Behavior tasks use public-interface RED–GREEN–REFACTOR, with proof per task.
Contract/mechanical/verification tasks use the smallest reliable checks.
No multi-task batch is proposed. Section-continuation and phase gates still apply.

## Task-by-task continuation preference

On 2026-10-28 the user explicitly instructed: "between every task you finish,
ask me if we should continue or not" to control their five-hour usage allowance.
This overrides autonomous continuation within a section. Finish the current
task's verification/evidence/ledger/checklist, then ask and wait before the next
task. Do not begin a multi-task batch. The user authorized the outstanding
affected-suite command and completing task 3.2 before the first such pause.

## Task 3.1

Classification: behavior. Completion level: boundary implementation; production
source readers/readiness/producer/default-startup owners remain 3.2, 3.4–3.6 and
Section 4. No persistence/UI or whole application readiness is claimed here.

Public RED/GREEN through `authority-binding.test.ts`:
- Initial corrected public matrix: 4 failed (bounded IDs absent, unchanged wording
  revisions/provenance did not change context hashes, portable snapshot absent).
  GREEN: numeric selection 8 files / 588 passed.
- New acoustic-envelope test: 1 failed / 4 passed (schema 2/algorithm 3 rejected).
  GREEN: numeric/provider/span selection 10 files / 610 passed.
- Current correction replay: 1 failed / 5 passed (numeric opt-in still produced
  schema 2/algorithm 3). GREEN: 6 public tests passed.
- Portable malformed snapshot: 1 failed / 5 passed (self-rehashed empty authority
  accepted by shape validator). GREEN: final authority selection 6 passed.

Acceptance-to-proof map:
- Bounded IDs: exact `numeric-expression-v1:<sha256 hex>` over original tuple,
  long source text, repeated occurrence/source changes, deterministic output.
- Complete context identity: exact normalization/reference/candidate/encoder
  policies, all groups and source ranges/IDs/support, selected authority/revision
  and candidate inputs. Same spoken words with changed revision/provenance change
  both crop and request binding hashes; inputs remain unchanged.
- Acoustic schema 2/algorithm 3: portable shape/hash plus current source-recomputed
  snapshot comparison. Policy/range/ID/wording/revision/version tampering and empty
  metadata reject. A legacy envelope cannot drop a current choice snapshot.
  Existing legacy portable readers remain available; original history is unwritten.
- Numeric correction schema 3/algorithm 4: explicit `numericSpeech` input selects
  the successor; its reader recomputes original support and current authority,
  compares the full timing hash and rejects missing/stale/tampered authority.
  Raw timing bytes/IDs/confidence remain unchanged. Legacy dispatch still replays
  frozen algorithms 1–3 and does not upgrade their envelopes on read.

Public surfaces: bounded parser IDs; `NumericReferenceAuthority`,
`resolveNumericReferenceAuthority`, portable validator and minimal
`MeasuredAcousticReferenceInputs`; context `referenceAuthority`; acoustic evidence
legacy/current union; optional `ScriptSpeechTimingInput.numericSpeech`, numeric
correction type and v4 dispatch. The actual provider adapter writes the allocated
new acoustic envelope. Unqualified candidate families remain manual-review only;
no cut thresholds, model/runtime policy or media files changed.

The v4 boundary currently replays existing anchored correspondence before binding
numeric authority. Complete new-policy numeric correspondence and normal timing
service selection are task 3.6. Normal generation without the explicit numeric
handoff remains v3 until that task; 3.1 does not claim its runtime integration.
Plan authority IDs bind exact plan identity; producer/choice readers still own
independent verified audio/provider/revision construction (3.5/4.5).

Verification:
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts --maxWorkers=2`
  — 38 files / 870 passed, 1 file / 2 opt-in skipped; two package subprocess
  failures returned empty JSON before producer execution, matching the documented
  sandbox limitation. No product assertion was weakened.
- Exact affected rerun outside sandbox:
  `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-package.test.ts --maxWorkers=2`
  — PASS, 1 file / 2 tests (33.17s). Combined affected selection: 872 passed,
  2 opt-in skipped. Logs `/tmp/numeric-31-focused.log`,
  `/tmp/numeric-31-package.log` supplement this durable result.
- After test type cleanup:
  `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/authority-binding.test.ts --maxWorkers=2`
  — PASS, 1 file / 6 tests; `npm run build` — PASS.

No new external dependency/configuration. Existing pinned provider setup,
altered-model, cache/cancellation and missing-runtime guidance tests pass in the
focused selection. Full setup/storage resweep remains 4.4 and the phase gate.
No app/browser/server launched and no original project/audio/package mutated.

Ledger delta: ICL-1/2 (PIL-45/49) progress authority validation; remaining current
readiness/caption/package owners are 3.2/3.6 and Phase 3. ICL-6/PIL-55 → In progress
for bounded-ID implementation; storage/routes/preview/UI remain Section 4.
No closure or deferral. Project: 3 Open / 4 In progress / 3 Deferred / 45 Closed;
local: 1 Open / 5 In progress. Task 3.1 may be checked as boundary-only after these
proof/ledger writes; next task is 3.2, with 3.3 deferred to the Phase 2 gate.

## Task 3.2

Classification: behavior. Completion level: boundary implementation. Current
normal pacing/runtime writers advance to schema/algorithm 3; numeric current
readers are injectable and validated at consuming boundaries. Durable plan/audio
production is still 3.4–3.5, complete current caption correspondence/refresh 3.6,
and choice storage/default numeric-service registration 4.5/4.2. No mounted
numeric review, real numeric TTS or whole-change runtime closure is claimed.

Public scenario proof:
- `numeric-readiness.test.ts`: initial corrected public RED 2 failed: existing
  choices left legacy ready flags usable and new pacing lacked authority identity.
  Schema-3 plans now bind complete numeric policy/source/group/choice identity;
  readiness rejects changed choices despite unchanged source/outer identities.
  Restarted service instances reject stale persisted snapshots, package upstream
  composition blocks them, and input/package snapshot bytes remain untouched.
- `narration-authority-readiness.test.ts`: public RED 5 failed / 1 passed:
  pending new-synthesis choices and request/audio/provider/plan tampering were
  ignored by source readiness. Current readiness validates exact source plans,
  independent WAV hashes and provider/request identity; changes require explicit
  segment regeneration with no model calls. Retrospective choices and unrelated
  document revisions preserve source-audio validity.
- Current reader composition RED 2 failed / 8 passed: timeline inputs dropped
  injected authority and source timing ignored retrospective changes. Readers now
  carry normalized authority; prior captions become stale with cached-refresh
  recovery, while source WAVs remain valid. Default reader injection is 4.2/4.5.
- Schema-3 narration read RED 1 failed / 7 passed: successor rejected entirely.
  Readers accept complete exact provenance, reject missing/tampered current plans
  and unknown versions; legacy schema-1/2 reads remain compatible. Normal audio
  writer selection still belongs to 3.5.
- Current guard RED 2 failed / 2 passed: current pacing accepted legacy acoustic
  envelopes, and direct caption formatting ignored a changed numeric authority.
  Current planning/shape validation now requires acoustic schema 2/algorithm 3;
  direct caption clock consumers recheck numeric identity before formatting.
  Existing synthetic acoustic providers were updated to the current envelope;
  legacy history fixtures remain explicitly historical.
- `numeric-cache.test.ts`: saved JSON acoustic evidence is reused by fresh real
  provider instances for changed pause/lead-in settings. Numeric/evidence identity
  stays stable while policy identity changes, with zero worker calls and unchanged
  saved evidence. A new choice revision refuses the cache and returns existing
  actionable pinned-model recovery. PCM/model scores are synthetic fixtures;
  independent real-audio acceptance remains Phase 3.

Public seams: `NumericSpeechCurrentReader` and normalized snapshot,
`NumericAudioSpeechPlan`, exact plan replay/current-audio intent validation;
optional narration/timing/timeline reader injection; narration schema-3 reader;
pacing schema/algorithm 3 and `numericAuthorityHash`; current caption/evidence
version propagation. Raw timing, editorial/caption display, source audio and
historical package data are preserved. Cut/PCM/model/crop thresholds are unchanged.

No new external dependency, model, credential, port or download. The introduced
reader consumes the already planned project-local storage; its actual writer,
permission/restart/configuration proof and default registration remain 4.5/4.2.
Only disposable test workspaces/cache JSON are created and cleaned by fixtures.

Verification:
- `./node_modules/.bin/vitest run tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/29_add-natural-scene-pauses tests/30_improve-caption-boundary-reconciliation tests/31_reconcile-anchored-caption-spans tests/32_resolve-numeric-acoustic-references --maxWorkers=2`
  outside sandbox — 97 files / 1197 passed, 1 file / 2 opt-in skipped;
  2 failures in two files: exact issue-code enumeration omitted the three new
  codes, and the phrase-only test hit numeric source freshness before its intended
  missing-word guard. All package/media/process/runtime tests passed; previous
  sandbox subprocess failures and the process-test timeout are superseded by this
  real passing selection. Supplemental log `/tmp/numeric-32-focused.log`.
- Updated only those two test expectations: explicit new enum values, and a
  recomputed fixture authority identity to isolate missing-word safety without
  bypassing that safety check. No production logic or timeout changed afterward.
  `./node_modules/.bin/vitest run tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts tests/29_add-natural-scene-pauses/pacing-captions.test.ts --maxWorkers=2`
  — PASS, 2 files / 7 tests. Combined affected acceptance: 1199 passed,
  2 opt-in skipped. Supplemental log `/tmp/numeric-32-final-corrections.log`.
- Post-correction `npm run build` — PASS (`/tmp/numeric-32-final-build.log`).
- `openspec validate resolve-numeric-acoustic-references --strict` — PASS;
  `git diff --check` — PASS before final evidence/handoff writes.

Ledger delta: ICL-1/2/5 and PIL-45/49/54 progress current authority/readiness
boundaries; no Closed/Deferred transition. Normal producer, complete caption
refresh and persisted/default numeric readers remain the exact owners above.
Project: 3 Open / 4 In progress / 3 Deferred / 45 Closed; local: 1 Open /
5 In progress. Task 3.2 is verified at boundary level and may be checked.
Progress: 13/30 overall; Phase 2: 2/13. Next implementation task is 3.4;
3.3 remains the Phase 2 gate after Section 4. Per the user's explicit instruction,
stop at this task boundary and ask before classifying/testing/implementing 3.4.

## Task 3.5 handoff checkpoint

2026-10-28. User explicitly chose a handoff after completed 3.5, with 3.6
untouched. The user's reported 238K context and 30% usage remaining favor a fresh
session. Task 3.6 combines complete-expression semantics, original measured
support and cached caption publication; starting it here risks a context break
inside a behavior cycle. Recoverability is strong: current interfaces, exact
proof, unchanged legacy policy, remaining owners and the next task are durable.
This is a user-requested task boundary, not Section 3 or Phase 2 completion.

Focused handoff verification:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts --maxWorkers=2`
— PASS, 17 files / 695 tests (6.09s). Supplemental output:
`/tmp/numeric-handoff-after-35.log`. No implementation changed since completed
task verification; only evidence/current handoff are replaced. Build command is
still `npm run build`, with the post-containment successful result in
[task 3.5](#task-35). Strict OpenSpec validation, diff whitespace and handoff
file/anchor checks passed during handoff publication.

CLI progress and task checkboxes agree: 15/30; Phase 2 4/13. Last 3.5, next
3.6; 3.3 remains the gate after Section 4. Verified reciprocal PIL-45/48/49/54/55
links and status equality. Project index counts: 3 Open / 4 In progress /
3 Deferred / 45 Closed; local 1 Open / 5 In progress. No transition or closure;
unrelated deferred records are not consumed. No formal blocked-by dependency.

Current handoff carries producer/transaction/reader boundaries, current versions,
exact next-task entry points, scenario requirements, immutable-source invariants,
default-reader/persistence gaps and the combined-suite qualification. Prior
checkpoint is preserved below with historical markers and relocated links.
Per-task continuation remains user-blocking. Preserve uncommitted work; do not
restart Phase 1 or begin 3.6 as part of writing this checkpoint.

## Superseded handoff after task 3.2

Historical incomplete Phase 2 task checkpoint after 3.2, superseded after
3.5 on 2026-10-28. Its progress/next-task/producer notes are no longer current.
Original SHA-256: `6c7e74b89baa334350b230d57d95c7fec439070ad96b37ccf5c057a7b8944a9c`.
Relative Markdown links have been relocated from the change root to this
evidence directory; original content and still-binding decisions are retained.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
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
- [Approved Phase 2 interfaces](phase-2.md#resume-audit-and-proposed-interface).
- [Per-task continuation instruction](phase-2.md#task-by-task-continuation-preference).
- [3.1 public RED/GREEN and contracts](phase-2.md#task-31).
- [3.2 public RED/GREEN, exact verification and limitations](phase-2.md#task-32).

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
- [Tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md),
  [planning audit](../planning-audit.md), [inventory](../contract-inventory.md).
- Complete specs: [numeric](../specs/numeric-speech-normalization/spec.md),
  [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md),
  [shell](../specs/local-frontend-backend-shell/spec.md).
- [Phase 1 contracts](../phase-1-public-contract-audit.md) are historical for IDs and
  production versions; use the current decisions above and Phase 2 evidence.
- Current plan/current-reader/reconciliation/context/evidence/pacing modules and
  tests named in Phase 2 task evidence, plus normal provider generation in
  `src/narration/narration-subtitle-service.ts` before 3.4.
- [Local ledger](../integration-ledger.md), [project index](../../../../planning/integration-ledger.md)
  and relevant PIL-45/48/49/54/55. No formal blocked-by change is declared.

**Integration:** Project 3 Open / 4 In progress / 3 Deferred / 45 Closed;
local 1 Open / 5 In progress. No closure or deferral. ICL-1/2/5 carry producer,
complete caption and current-reader integration to 3.4–3.6/4.2/4.5 and Phase 3;
ICL-3/6 retain actual operator recovery/storage/preview/UI in Section 4. ICL-4
retains setup/documentation in 4.4 and Phase 3. Sibling contextual cut obligations
remain separately owned. No server/browser launched or original project mutated.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Task 3.6

2026-10-28. Resumed the incomplete Phase 2 task checkpoint after 3.5 on the
matching branch, schema `spec-driven`. The new-session apply request authorizes
3.6; the recorded per-task continuation preference still blocks starting 4.1.
Approved Phase 2 interfaces/build decision are reused. The working tree was
clean at entry: the handoff's uncommitted-work note was stale, but named producer,
transaction, source-barrier and current-reader contracts were present. No prior
implementation was reset or recreated.

Resume verification (before edits):
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts --maxWorkers=2`
— PASS, 17 files / 695 tests.

Classification: behavior. Completion level: boundary implementation, with the
normal audio-plan startup/HTTP/source-publication/pacing path also verified.
Normalized retrospective choices are injected; real choice storage/default
reader registration remain 4.5/4.2, rich numeric issue transport/workflow 4.1,
and independent real-provider/audio/browser/package acceptance Phase 3.
Task 3.3 remains the full Phase 2 gate after Section 4.

Public RED/GREEN:
- Initial `numeric-correspondence.test.ts`: 68 failed / 42 passed. It exposed
  speech replacing approved numeric display, split/rejected complete groups and
  normal generation ignoring audio-bound plans. Implementation reached 110/110.
- Selected currency/date/digit plan cases: 2 failed / 112 passed. Correspondence
  now applies exact source-map/current-choice interpretations to complete
  approved and measured expressions, while the reference authority independently
  checks current bindings, semantics and competing established readings.
- Decomposed accented-name range case: 1 failed / 116 passed, then 117 passed.
  Current numeric matching/unit production uses shared original UTF-16 spans;
  legacy omitted-policy tokenization is unchanged.
- Already-ready numeric-plan guard: 2 failed / 115 passed. A legacy caption
  envelope cannot bypass current audio-bound plan authority; readiness asks for
  cached refresh. Reading still does not rewrite legacy envelopes/history.
- Strengthened in-place choice race: 1 failed / 116 passed. Snapshot identity is
  now frozen before further reads, so a normalized reader reusing a mutable
  object cannot hide a change before publication. The previous caption remains
  unchanged when that race blocks.

Acceptance-to-proof map:
- `numeric-correspondence.test.ts` exercises every complete expression in the
  acceptance matrix in both directions (66 cases): quantities/large integers,
  ordinals/years, exact signed decimal precision/percentages, four currencies,
  dates and digit sequences. Approved display survives; complete source word/
  phrase IDs and outer endpoints remain indivisible, raw timing/confidence and
  source objects remain identical, and serialized schema-3/algorithm-4 replay
  reproduces the result.
- All 42 syntax/semantic-negative matrix cases block, including dropped signs,
  units, ordinal/date/sequence/precision changes and unsupported limits/syntax.
  Repeated compound percentages remain separate complete four-word bundles next
  to a bounded spelling repair. Composed/decomposed accented names preserve
  approved spelling and original ranges around the numeric group.
- Normal timing generation uses independently audio-bound repeated-number plans
  whether recognition spells the number or returns digits. Restarted readers
  validate plan/raw/group authority; explicit cached refresh uses no additional
  alignment. Selected USD, day-month date and digit-mode plans also refresh
  digit recognition without defaulting interpretation or inventing timings.
- An injected current listening choice changes caption authority, stales the
  prior successor and allows explicit cache-only refresh. Stale bindings and
  in-place revision races block without overwriting the prior successful timing;
  cached/original raw measurements remain byte-equivalent and alignment calls
  remain zero. Actual listening/decision storage is not claimed by these fixtures.
- `numeric-caption-publication.test.ts` uses default backend startup, typed
  HTTP/client, actual narration/timing/storage/pacing services and synthetic WAVs
  independently inspected by real FFprobe. Numeric display reaches source
  JSON/SRT/VTT and paced captions; current plan provenance participates in the
  resolved group. Restart preserves timeline readiness. Cached source refresh
  and re-export make zero additional provider/alignment calls; original raw JSON
  bytes and registered WAV bytes remain identical. Temporary workspaces are
  cleaned. External TTS/alignment adapters are injected; this is not real speech
  or listening acceptance.
- Existing affected suites retain isolated spelling, missing-article/replacement/
  removal/gap behavior, frozen algorithms 1–3, acoustic support/cut safety,
  publication rollback/history, cache/pause reuse and package freshness.

Public contracts and implementation:
- `ScriptSpeechTimingInput.numericSpeech.audioPlans` optionally supplies
  independently source/audio-verified `NumericAudioSpeechPlan` records. Normal
  timing generation/readiness rebuilds these from current narration and hashes
  registered audio, validates source intent/provider/request/approval, and
  rechecks source and numeric identity before/after publication.
- Algorithm 4 opts the existing original-support engine into the current shared
  parser; legacy algorithms 1–3 retain omitted-policy behavior on read. Complete
  expressions form atomic semantic matches in bounded monotonic correspondence;
  numeric punctuation is not mistaken for a sentence edge. No timing is allocated
  inside a numeric bundle, and no numeric group becomes an independent repair
  anchor. Non-numeric legacy generation remains on its existing branch.
- Timeline narration inputs retain verified `speechPlan` provenance. The shared
  reference resolver independently replays exact plans/audio/text/source maps,
  constructs plan authorities over actual complete raw groups/binding hashes,
  and rejects conflicting current choices or spoken counterparts. Both request
  construction and expected-reference validation continue using that one resolver.
- `validateNumericAudioSpeechPlan` accepts only the state/segment fields it reads
  through `Pick` types; validation behavior is unchanged. The test-only recursive
  mutable helper preserves branded string primitives after the input type grows.

Verification/corrections:
- Initial affected selection inside sandbox: 118 files, 1415 passed / 18 failed /
  2 opt-in skipped. Ten package/diagnostic empty-JSON failures and one worker
  transport timeout are the recorded sandbox restriction. Seven allocation
  failures were numeric placeholders requiring real pronunciation evidence.
  Replaced `12345678` with the equal-length alphabetic `qrstuvwx` only in join
  allocation fixtures; character counts, timing/slack/speed assertions and
  production numeric validation remain unchanged. Allocation selection 14/14.
- Exact unrestricted affected rerun: 118 files, 1434 passed / 2 failed / 2 opt-in
  skipped. Package, worker, media, command, startup and mounted tests passed.
  Its two failures loaded the newly added ready-guard RED before the guard fix;
  this is historical intermediate evidence, not a clean completed-task pass.
- Final post-guard/post-in-place-race command:
  `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-correspondence.test.ts tests/32_resolve-numeric-acoustic-references/numeric-caption-publication.test.ts tests/32_resolve-numeric-acoustic-references/narration-authority-readiness.test.ts tests/31_reconcile-anchored-caption-spans/raw-cache.test.ts --maxWorkers=2`
  — PASS, 4 files / 136 tests. Supplemental log `/tmp/numeric-36-final-proof.log`.
- Post-fix `npm run build` — PASS (`/tmp/numeric-36-final-build.log`).
- Strict OpenSpec validation and diff whitespace checks passed before final
  evidence/ledger/checklist writes; final completed-task suite is recorded below.

No new external dependency/configuration, model, credential, download, tool,
port or storage format. Existing WAV inspection/project storage are consumed;
prior setup/activation recovery tests pass. Full missing/invalid dependency
resweep/documentation remains task 4.4 and the phase gate. No original operator
project, WAV, recognition, package or editorial data was touched. Acoustic/PCM/
model/crop/candidate acceptance thresholds and empty automatic eligibility stay
unchanged. No Closed/Deferred transition and no sibling cut-review closure.

Ledger delta: ICL-1/2/5 and PIL-45/49/54 progress complete correspondence,
source-plan grouping and source/paced caption publication. Remaining runtime
owners: numeric choice storage/default service 4.5/4.2, actual-source issues 4.1,
operator/preview/UI 4.2–4.7, independent real-provider/browser/package acceptance
5.1–5.6. Counts remain project 3 Open / 4 In progress / 3 Deferred / 45 Closed;
local 1 Open / 5 In progress. No declared blocked-by dependency; unrelated
Deferred PIL-6/36/37 are not consumed. Next implementation task is 4.1; 3.3 is
reserved until Section 4 completes. Ask before starting another task.

### Task 3.6 completed-task verification

Final affected command, outside sandbox, after all implementation/test changes:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/26_align-caption-quality-contracts tests/29_add-natural-scene-pauses tests/30_improve-caption-boundary-reconciliation tests/31_reconcile-anchored-caption-spans --maxWorkers=2`
— PASS, 117 files / 1436 tests; one opt-in file / two tests skipped (198.49s).
This clean affected run supersedes all intermediate sandbox/ready-guard failures.
Supplemental log `/tmp/numeric-36-final-affected.log`. No full-repository or
Phase 2 gate is claimed. Task 3.3 retains that exact ownership after Section 4.

Build: `npm run build` — PASS after the final source changes. Strict OpenSpec,
diff whitespace, relevant reciprocal ledger links/statuses and newly written
proof anchors — PASS. Project/local counts remain unchanged. No original source
project or persistent smoke artifact remains; tests own and clean `/tmp` fixtures.

Task 3.6 is verified and may be checked. Overall 16/30; Phase 2 5/13 complete.
Next task 4.1 requires the user's continuation choice. The earlier current
handoff is the startup checkpoint for this run; this task evidence/checklist is
the newer task state. Do not reuse its old 3.6-next instruction if the session
ends before a replacement handoff is requested.

## Task 3.6 handoff checkpoint

2026-10-28. User explicitly requested `write the handoff` after completed 3.6.
This is a task boundary, not Phase 2 completion. Section 3's 3.3 gate remains
pending until after Section 4. Task 4.1 has not started; no pending RED cycle or
unresolved product failure remains.

Boundary assessment: this session loaded and changed numeric parser/support,
plan/current-reader, timing/publication and pacing contracts and completed a
clean broad affected-suite run. No numeric context/usage meter was supplied.
Section 4 contains seven tasks spanning structured issue persistence/workflow,
real service/storage/default startup, commands/HTTP/client, preview security,
mounted controls and configuration documentation. A fresh-session handoff is
appropriate at the user's chosen boundary. Recoverability is high: source,
versions, interfaces, exact proof, ledger dispositions and next task are durable.

Focused handoff check:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts --maxWorkers=2`
— PASS, 19 files / 813 tests (13.16s). Supplemental log
`/tmp/numeric-handoff-after-36.log`. Only planning/evidence/handoff documents
changed after completed-task verification; no implementation was changed while
writing this handoff. Build decision remains `npm run build`; the successful
post-suite build and 1436-test clean affected run are in
[completed-task proof](#task-36-completed-task-verification).

CLI/task state: 16/30 complete; Phase 2 5/13. Next 4.1, with 3.3 reserved for
Phase 2's gate after Section 4. Relevant PIL-45/48/49/54/55 reciprocal links and
statuses match; project 3 Open / 4 In progress / 3 Deferred / 45 Closed, local
1 Open / 5 In progress. No new closure, deferral or blocking dependency.

The new current handoff supersedes the startup checkpoint completely. Its
history is preserved below; relocated links and historical markers retain the
complete previous content. Workspace source/test/ledger changes from 3.6 are
uncommitted and must be preserved. The previous checkpoint's claim that 3.6 was
untouched is historical. Task-by-task continuation remains user-blocking.

## Superseded handoff after task 3.5

Historical incomplete Phase 2 checkpoint after task 3.5, superseded after 3.6
on 2026-10-28. Its progress/next-task/source-correspondence claims are historical.
Original SHA-256: `9860063faecea8b01b615ed24d8cbf000ac5ddea615689749aaba161cbe7e0ae`. Relative Markdown links are relocated
one directory; the original complete text is recoverable by reversing relocation
and historical-marker substitution.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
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
[command and proof](../evidence/phase-2.md#task-35).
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
   Reuse the [approved Phase 2 interfaces](../evidence/phase-2.md#resume-audit-and-proposed-interface)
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

- [Tasks and phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md),
  [planning audit](../planning-audit.md), [contract inventory](../contract-inventory.md):
  scope, source preservation, versions, seams and exact remaining owners.
- Complete specs: [numeric](../specs/numeric-speech-normalization/spec.md),
  [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md),
  [shell](../specs/local-frontend-backend-shell/spec.md).
- [Phase 1 public contracts](../phase-1-public-contract-audit.md): complete family,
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
- [Local ledger](../integration-ledger.md), [project index](../../../../planning/integration-ledger.md)
  and relevant PIL-45/48/49/54/55. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence and verification limits

- [Phase 2 interface approval](../evidence/phase-2.md#resume-audit-and-proposed-interface).
- [Per-task continuation preference](../evidence/phase-2.md#task-by-task-continuation-preference).
- [3.1 authority/envelope proof](../evidence/phase-2.md#task-31),
  [3.2 readiness/cache proof](../evidence/phase-2.md#task-32),
  [3.4 preflight proof](../evidence/phase-2.md#task-34),
  [3.5 producer/recovery proof](../evidence/phase-2.md#task-35).
- [This handoff's focused check and reconciliation](../evidence/phase-2.md#task-35-handoff-checkpoint).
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
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Task 3.6 post-handoff review finding

User asked whether the completed work followed the plan without temporary fixes.
A focused implementation-validator review found a concrete missing acceptance
case. Verdict: FAIL for complete task 3.6 acceptance; the existing implemented
paths and previous passing suites remain valid evidence of their tested scope.

Exact public probe (2026-10-28):
`./node_modules/.bin/tsx --eval 'import { reconcileScriptSpeechTiming } from "./src/narration/script-word-reconciliation.ts"; import { measuredTiming, approvedSegments } from "./tests/31_reconcile-anchored-caption-spans/fixtures.ts"; console.log(JSON.stringify(reconcileScriptSpeechTiming({timing: measuredTiming("We recorded nineteen eighty nine today."), approvedSegments: approvedSegments("We recorded 1989 today."), numericSpeech:{}})));'`

Inside sandbox the wrapper failed before application execution with `listen
EPERM` creating a tsx IPC pipe. Exact unrestricted rerun exited 0 and returned
`status: blocked`, `Original conflict changes protected numeric or negation
meaning.`, approved `1989`, observed `nineteen eighty nine`, source IDs
`w2/w3/w4`, outer support 1–2.3 seconds. The approved unmarked number gets the
cardinal default before matching and the established spoken year counterpart
is not used to infer its interpretation. Existing matrix year rows carry an
`In` cue; saved-plan/current-choice tests supply explicit interpretation, so
neither covered this legacy counterpart-only combination.

Required acceptance: the numeric spec's existing spoken-counterpart authority
and task 3.6's supported legacy counterparts require this to resolve without
forcing a plan, listening choice, script rewrite or resynthesis. Preserve
quantity-context/meaning protections, source ranges/measurements and rejection
of conflicting authorities. Add the missing public RED (both directions and
repeated/context-conflict neighbors as appropriate), resolve interpretation via
the shared numeric authority, then rerun affected proof/build before completing
3.6 again. Do not patch with project/value exceptions or relaxed cut thresholds.

Impact is a conservative false blocker; this probe does not demonstrate an
unsafe cut or source corruption. Root-cause consistency work remains required.
No implementation or tests were changed by the review. Task 3.6 is reopened;
overall 15/30, Phase 2 4/13. Next work is the 3.6 follow-up, before 4.1. Task 3.3
still remains the phase gate after Section 4. ICL-1/2/5 and PIL-45/49/54 remain
In progress; no status/closure transition. The user has asked for assessment,
not yet authorized follow-up implementation. Ask before changing code.

## Superseded handoff after task 3.6 before review correction

Historical handoff written after the original 3.6 acceptance run. Superseded by
the post-handoff review finding above, which invalidates its complete-task claim.
Complete old content retained with relocated links and historical markers.
Original SHA-256: `785a52cd1f7ea0d10bc38128cd4963223fa9630cebcf0437f55e4a2dcb95d907`.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 task checkpoint after 3.6 — INCOMPLETE

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User requested a handoff after completed task 3.6 on 2026-10-28.
This is a user-selected task boundary; Phase 2 remains incomplete.
**Progress:** 16/30 overall; Phase 2 Sections 3–4: 5/13 complete, 8 pending.
**Last completed task:** 3.6, complete numeric timing/caption correspondence.
**Next task:** 4.1, structured actual-source numeric recovery through persistence,
stage/workflow and next-action composition.
**Task ordering:** 3.3 is the Phase 2 gate **after Section 4**; do not execute it
merely because it is the first unchecked CLI task. Section 4's seven tasks and
then 3.3 remain before Phase 2 completion. Phase 3 is unstarted.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` — PASS after the clean affected suite;
[proof](../evidence/phase-2.md#task-36-completed-task-verification).
**Continuation rule:** A clear new-session apply/resume request may authorize
4.1. Finish exactly one task, record proof/ledger/checkbox state, then ask whether
to continue or create handoff notes and wait. Reuse the approved unchanged Phase 2
interfaces; do not repeat approval without a material contract change.

**Workspace:** Task 3.6 source/tests/evidence/ledger/checklist/handoff changes are
uncommitted in the shared working tree. Preserve them, including the two new
`numeric-correspondence.test.ts` and `numeric-caption-publication.test.ts` files.
Phase 1 and tasks 3.1–3.5 were already present in the clean tree at this session's
start. No 4.1 implementation/tests have started; no unresolved RED/product failure.

## Resume procedure and next task

1. Cross-check this handoff against code, tasks, ledgers and the evidence below.
   Resume the same incomplete phase and reuse approved interfaces/build command.
2. Before editing, rerun:
   `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts --maxWorkers=2`
   — PASS at handoff, **19 files / 813 tests**. This avoids package subprocesses.
3. Read the complete capability specs, approved issue/version/transport contracts,
   current public surfaces and task 3.6 proof. Establish where structured numeric
   issues are lost before adding a public RED for task 4.1. Preserve actual segment,
   expression/ranges, IDs/support and issue distinctions without inventing scene 1.
4. Carry diagnostic fields through persisted failures/readiness and existing stage,
   workflow and next-action projections. Distinguish pronunciation-required,
   unsupported syntax, semantic conflict, stale choices and runtime failures;
   saved wording cannot supply independent safe-cut evidence. Keep boundaries
   compatible with Section 4's approved storage/service/transport/UI contracts.
5. Do not fold choice persistence, preview, routes or mounted controls into 4.1;
   their exact owners remain 4.5/4.6/4.2/4.3/4.7. Preserve existing source/cache/
   activation barriers and immutable raw/audio/history. Stop after verified 4.1
   and ask for the user's continuation/handoff choice.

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

## Required context


- [Tasks and phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md),
  [planning audit](../planning-audit.md), [contract inventory](../contract-inventory.md):
  scope, source preservation, versions, seams and exact remaining owners.
- Complete specs: [numeric](../specs/numeric-speech-normalization/spec.md),
  [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md),
  [shell](../specs/local-frontend-backend-shell/spec.md).
- [Phase 1 public contracts](../phase-1-public-contract-audit.md): complete family,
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
- [Local ledger](../integration-ledger.md), [project index](../../../../planning/integration-ledger.md)
  and relevant PIL-45/48/49/54/55. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

- [Task 3.6 public contracts and scenario map](../evidence/phase-2.md#task-36):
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

## Supporting evidence and verification limits

- [Approved Phase 2 interfaces](../evidence/phase-2.md#resume-audit-and-proposed-interface)
  and [per-task continuation preference](../evidence/phase-2.md#task-by-task-continuation-preference).
- [3.1 authority/envelopes](../evidence/phase-2.md#task-31),
  [3.2 freshness/cache](../evidence/phase-2.md#task-32),
  [3.4 preflight](../evidence/phase-2.md#task-34),
  [3.5 atomic producer/recovery](../evidence/phase-2.md#task-35).
- [3.6 RED/GREEN/scenario/public-contract proof](../evidence/phase-2.md#task-36),
  [clean completed-task verification](../evidence/phase-2.md#task-36-completed-task-verification)
  and [this handoff's focused check/audit](../evidence/phase-2.md#task-36-handoff-checkpoint).
- Clean final affected suite: **117 files / 1436 tests passed**; one opt-in file /
  two tests skipped. Build and strict OpenSpec checks passed. This is a clean
  affected-suite result, not a whole-repository or Phase 2 gate.
- Package/diagnostic/worker subprocess tests hit the documented sandbox limitation;
  exact unrestricted reruns passed. Follow current escalation rules; never weaken
  assertions/timeouts. The resume selection above avoids package subprocesses.
- Synthetic WAVs, real FFprobe/process checks and injected default startup/HTTP/
  mounted/pacing fixtures were used and cleaned. No original operator project,
  WAV, raw recognition or package was modified. No real TTS-model, ASR, listening,
  numeric-decision browser flow or Phase 3 acceptance is claimed.

## Integration state and unfinished owners

Project [active index](../../../../planning/integration-ledger.md) / [archive](../../../../planning/integration-ledger-closed.md):
**3 Open / 4 In progress / 3 Deferred / 45 Closed**.
[Change ledger](../integration-ledger.md): **1 Open / 5 In progress**.
Relevant reciprocal PIL-45/48/49/54/55 links/statuses match. No Closed/Deferred
transition; no declared blocked-by dependency. Unrelated Deferred PIL-6/36/37
are not consumed.

- ICL-1/PIL-45 and ICL-2/PIL-49 In progress: numeric correspondence, authority,
  freshness and source/paced publication verified. Actual operator recovery and
  decision wiring remain Section 4; independent numeric audio/package/browser
  proof remains Phase 3. Sibling contextual cuts retain separate ownership.
- ICL-5/PIL-54 In progress: preflight/atomic plan producer and complete caption
  mapping are implemented. Real choice storage/default reader remain 4.5/4.2,
  independent real-provider numeric request/audio acceptance 5.5.
- ICL-3/PIL-48 Open; ICL-6/PIL-55 In progress: typed actual-source issue persistence/
  stage/workflow is next 4.1. Revisioned choices, preview, startup/commands/routes/
  client and mounted controls remain 4.2–4.7 and 5.6.
- ICL-4 In progress: full family/operator docs and missing/invalid runtime/storage
  setup tests remain 4.4/Phase 3. No new dependency or configuration was added by 3.6.
- Task 3.3 full Phase 2 suite/build/integration gate remains after Section 4;
  Phase 3's copy-only six-WAV Jesus probe, real worker/provider, browser,
  package/render and final closure checks remain unexecuted.

**Resume in a fresh session:**
`$openspec-apply-change resolve-numeric-acoustic-references resume from handoff.md; ask after each completed task whether to continue or create handoff notes`
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Task 3.6 counterpart follow-up

2026-10-28. User explicitly authorized fixing the post-handoff finding:
`oh well if you found an issue try to fix it`. This authorizes the reopened 3.6
follow-up, not task 4.1. Reused the approved Phase 2 boundary/interfaces and
`tests/32_resolve-numeric-acoustic-references/`. Branch remains
`resolve-numeric-acoustic-references`; no new dependency or material contract
choice was introduced. Classification: behavior. Completion level remains
boundary implementation; Section 4 and Phase 3 owners are unchanged.

Public RED:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-counterpart-recovery.test.ts --maxWorkers=2`
— 23 failed / 18 passed (41 tests). The failures reproduce missing unmarked
spoken-year counterpart correspondence through the shared current lexical
boundary, algorithm-4 reconciliation/replay, repeated/repair groups and normal
cached timing refresh. Existing protective negatives already passed.

Same command after the implementation — PASS, 1 file / 41 tests.
Supplemental logs `/tmp/numeric-36-counterpart-red.log` and
`/tmp/numeric-36-counterpart-green.log`.

Implementation and public contract:
- Added `resolveNumericSpeechCounterpart(text, expression, counterpart, options)`
  beside the shared numeric parser. Only a parsed spoken year with matching
  exact value/sign may disambiguate a parsed cardinal notation occurrence.
  Full original text is reparsed with the existing year policy, retaining
  quantity/unit/grouping restrictions, original ranges/IDs, finite limits and
  explicit interpretation precedence. No numeric value/project exception or
  separate year grammar was added. Synthesis defaults remain unchanged; digits
  on both sides supply no historical pronunciation authority.
- Current shared lexical matching, algorithm-4 anchored correspondence and the
  shared acoustic reference resolver all consume that helper. Numeric atoms
  remain indivisible; repeated values use their original occurrence identities.
  Anchored dynamic-program matching memoizes equivalent counterpart meanings
  within the call so repeated candidate paths do not repeatedly parse source
  text. Legacy omitted-policy matching remains unchanged.
- A matching counterpart establishes wording, not model confidence or cut
  authority. Plans/listening choices that conflict with established speech still
  block at the reference resolver. All acoustic/PCM/crop/candidate thresholds,
  source audio, raw recognition and historical package policies are unchanged.

Acceptance-to-proof map (`numeric-counterpart-recovery.test.ts`, 41 tests):
- Six years/readings, 1000, 1905, 1989, 2000, 2010 and 2099, in both directions
  through public current lexical correspondence and reconciliation (24 tests).
  Includes the original `We recorded 1989 today.` versus recognized
  `We recorded nineteen eighty nine today.` case with no plan/choice/year cue.
  Approved display, complete word IDs/outer support, raw/confidence/timing/source
  objects and JSON replay remain unchanged. The existing plain-cardinal 2000
  wording remains accepted without inventing a year interpretation.
- Repeated identical years and a numeric group beside an anchored spelling
  repair retain complete separate measured groups (two tests).
- Wrong year, quantity-unit context, grouped quantities, sign/unit changes and
  reordered distinct repeated values block in both directions through both
  lexical and reconciliation boundaries (12 tests).
- Existing-audio cached refresh succeeds through restarted timing services with
  no new alignment calls, unchanged cached/original raw timing and counterpart
  provenance/complete support reaching the shared downstream reference resolver
  (one test). This fixture injects existing measurements; it is not a real ASR
  or listening proof.
- Digit-only legacy audio remains blocked without a spoken counterpart and
  no model call occurs (one test). Incompatible current audio-bound cardinal
  plan versus observed year speech remains blocked with no alignment call
  (one test).

`npm run build` passed after the implementation. A full-repository test run was
started outside the sandbox because its package/worker subprocess requirements
are known from earlier proof; its final result is recorded below. No tests,
assertions or timeouts were weakened for this follow-up, and no new skip was
introduced. No original operator project/media was touched. Current task remains
unchecked until final proof, ledger state and handoff replacement are durable.

### Counterpart follow-up verification and remaining suite limits

Full repository command outside sandbox:
`npm test -- --maxWorkers=2`
— FAIL as a whole: 398 files passed / two files failed / six opt-in files skipped;
2819 tests passed / seven timed out / eight opt-in tests skipped (485.54s).
Supplemental log `/tmp/numeric-36-counterpart-full.log`.

Every affected numeric/narration/caption/pacing selection passed within that run:
118 files / 1477 tests, plus the existing opt-in span-render file / two skipped.
This includes all 41 new counterpart cases, 117 complete correspondence cases,
source/paced publication, preflight/activation, authority/readiness, frozen
legacy/replacement/correction, cache and package checks. The scope is the same
seven directories used by the earlier affected command: tests/32, 09, 13, 26,
29, 30 and 31 with their complete change-name directory names.

The seven failures are all unchanged five-second timeouts in
`tests/23_repair-render-package-input-preparation/production-visual-producer.test.ts`
and `render-package-visual-command.test.ts`, not numeric assertion failures.
They are real failed checks, not a clean repository pass or automatically
classified infrastructure failures. No assertions or timeouts were changed.
Diagnostic selectors and results:
- `./node_modules/.bin/vitest run tests/23_repair-render-package-input-preparation/render-package-visual-command.test.ts -t 'inspects a prepared mounted-style project' --maxWorkers=1`
  outside sandbox — PASS, one selected test (4574ms), 15 deselected.
- `./node_modules/.bin/vitest run tests/23_repair-render-package-input-preparation/render-package-visual-command.test.ts tests/23_repair-render-package-input-preparation/production-visual-producer.test.ts -t 'inspects a prepared|records and repeats|rejects unsupported operation|serializes or rejects simultaneous|inspects authorized|records through production|rejects unknown requirements' --maxWorkers=1`
  outside sandbox — six timed out / one passed, 21 deselected (37.02s).
- Exact same seven-test command, original limits/assertions/dependencies, in a
  disposable detached committed-HEAD checkout at `3df772e` (tasks 3.4–3.5, before
  this session's changes) — three timed out / four passed, 21 deselected (35.69s).
  The baseline failures were record-and-repeat command, concurrent producer
  command and production record/history. Other selected cases completed in
  4.375–4.919 seconds. Baseline log `/tmp/numeric-36-baseline-timeouts.log`.
  This establishes pre-existing timing failures, but DOES NOT prove every
  additional timeout is unrelated to this session. Their timing sensitivity /
  additional overhead remains to be diagnosed at task 3.3 and final 5.4.
  No changed implementation was copied into the baseline. The dependency link
  and entire disposable worktree were removed after comparison; primary branch
  and uncommitted work were preserved.

Post-suite `npm run build` — PASS (`/tmp/numeric-36-counterpart-final-build.log`).
No code changed after this build. No full-suite/phase-gate success is claimed.
No new model/tool/credential/configuration, runtime download, cut threshold,
source rewrite or test skip was introduced by the fix. Existing current-reading
and source-preservation checks are green.

The post-handoff review's concrete numeric finding is resolved by shared
counterpart semantics and mapped public proof. Task 3.6 is complete at its
boundary level; default choice storage/service/transport/UI and real speech
acceptance remain Section 4 / Phase 3. Overall restored to 16/30; Phase 2 5/13.
Next implementation task is 4.1, requiring the existing continuation choice.
ICL-1/2/5 and PIL-45/49/54 progress the resolved counterpart gap; no Closed or
Deferred transition. ICL-4 carries the precisely recorded unresolved wider
suite timing checks to 3.3/5.4. Project/local status counts remain unchanged.

### Counterpart follow-up handoff verification

The prior explicit handoff request remains the chosen session boundary after
this corrective task. Final focused resume/handoff check:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts --maxWorkers=2`
— PASS, 20 files / 854 tests (12.85s), supplemental
`/tmp/numeric-36-counterpart-handoff.log`. No implementation changes followed.
Only the task/evidence/current ledger/handoff state is finalized after this run.

New handoff cross-check: task 3.6 complete, 16/30 overall and 5/13 Phase 2;
next 4.1, gate 3.3 after Section 4. Project index 3 Open / 4 In progress /
3 Deferred / 45 Closed; local 1 Open / 5 In progress. Relevant reciprocal
PIL-45/48/49/54/55 links/statuses and written evidence anchors reconcile. Build
command remains `npm run build` and passed after the full repository run.
All 1477 affected tests passed; full repository run retains seven five-second
failures, with three reproduced on baseline. Those wider timing failures are
explicit 3.3/5.4 obligations, not hidden behind the focused pass.

The reviewed missing counterpart case is now resolved. Historical failed review
and incomplete checkpoint are preserved below; they no longer select next work.
The original shared working tree remains uncommitted and intact. Disposable
baseline worktree/dependency symlink were removed. No app/browser was launched
outside owned fixtures, no original project/media changed, and no cut threshold,
test timeout or assertion was relaxed. Do not begin 4.1 without continuation.

## Superseded review-correction handoff before counterpart fix

Historical incomplete checkpoint with task 3.6 reopened, superseded by the
verified counterpart follow-up. Complete prior content retained with relocated
links and historical markers. Original SHA-256: `d526462d2fd52e09e059de5342c6e5c6a307bab2caa72171ed70dd5434d063b7`.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 checkpoint after review correction — INCOMPLETE

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User-requested post-handoff implementation review on 2026-10-28
found a missing task 3.6 acceptance case. The previous completion claim is
superseded; this is an incomplete-phase checkpoint.
**Progress:** 15/30 overall; Phase 2 Sections 3–4: 4/13 complete, 9 pending.
**Last fully completed task:** 3.5. Task 3.6 implementation is present but reopened.
**Next task:** 3.6 follow-up: unmarked year / established spoken-counterpart correspondence.
Task 4.1 must wait until this acceptance gap is resolved.
**Task ordering:** 3.3 is the Phase 2 gate **after Section 4**; do not execute it
merely because it is the first unchecked CLI task. Section 4's seven tasks and
then 3.3 remain before Phase 2 completion. Phase 3 is unstarted.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` — PASS after the clean affected suite;
[proof](../evidence/phase-2.md#task-36-completed-task-verification).
**Continuation rule:** A clear new-session apply/resume request may authorize
the 3.6 follow-up. Finish exactly one task, record proof/ledger/checkbox state, then ask whether
to continue or create handoff notes and wait. Reuse the approved unchanged Phase 2
interfaces; do not repeat approval without a material contract change.

**Workspace:** Task 3.6 source/tests/evidence/ledger/checklist/handoff changes are
uncommitted in the shared working tree. Preserve them, including the two new
`numeric-correspondence.test.ts` and `numeric-caption-publication.test.ts` files.
Phase 1 and tasks 3.1–3.5 were already present in the clean tree at this session's
start. No 4.1 implementation/tests have started. A reproducible 3.6 false-blocker
remains; no implementation/test edit has been made for that finding.

## Resume procedure and next task

1. Read [the post-handoff review finding](../evidence/phase-2.md#task-36-post-handoff-review-finding)
   first. It supersedes the previous 3.6 completion/4.1-next instructions.
2. Reproduce current numeric reconciliation with approved `We recorded 1989 today.`
   and measured `We recorded nineteen eighty nine today.`, `numericSpeech: {}`.
   It incorrectly blocks without a saved plan/choice. Resolve the established
   spoken counterpart through shared authority while preserving quantity-context,
   conflict, complete-group and immutable-support protections. Add public RED
   before implementation; do not use project/value exceptions or lower thresholds.
3. Existing focused suite (which misses this scenario) passed 19 files / 813 tests:
   `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts --maxWorkers=2`.
   Rerun it on resume, alongside the failing public case, then use the affected
   suite/build from task evidence after fixing the gap. Existing suite success
   cannot establish closure of the newly identified missing case.
4. The current user request authorizes review only. Await implementation approval
   or a clear new-session apply/resume instruction, complete the 3.6 follow-up,
   record evidence/ledger/checklist state, then ask whether to continue to 4.1.
   Task 3.3 remains the Phase 2 gate after Section 4.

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

## Required context


- [Tasks and phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md),
  [planning audit](../planning-audit.md), [contract inventory](../contract-inventory.md):
  scope, source preservation, versions, seams and exact remaining owners.
- Complete specs: [numeric](../specs/numeric-speech-normalization/spec.md),
  [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md),
  [shell](../specs/local-frontend-backend-shell/spec.md).
- [Phase 1 public contracts](../phase-1-public-contract-audit.md): complete family,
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
- [Local ledger](../integration-ledger.md), [project index](../../../../planning/integration-ledger.md)
  and relevant PIL-45/48/49/54/55. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

- [Task 3.6 public contracts and scenario map](../evidence/phase-2.md#task-36):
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

## Supporting evidence and verification limits

- **Current blocking acceptance gap:** [post-handoff review finding](../evidence/phase-2.md#task-36-post-handoff-review-finding). Prior passing runs prove their covered cases; task 3.6 remains incomplete.

- [Approved Phase 2 interfaces](../evidence/phase-2.md#resume-audit-and-proposed-interface)
  and [per-task continuation preference](../evidence/phase-2.md#task-by-task-continuation-preference).
- [3.1 authority/envelopes](../evidence/phase-2.md#task-31),
  [3.2 freshness/cache](../evidence/phase-2.md#task-32),
  [3.4 preflight](../evidence/phase-2.md#task-34),
  [3.5 atomic producer/recovery](../evidence/phase-2.md#task-35).
- [3.6 RED/GREEN/scenario/public-contract proof](../evidence/phase-2.md#task-36),
  [clean completed-task verification](../evidence/phase-2.md#task-36-completed-task-verification)
  and [this handoff's focused check/audit](../evidence/phase-2.md#task-36-handoff-checkpoint).
- Clean final affected suite: **117 files / 1436 tests passed**; one opt-in file /
  two tests skipped. Build and strict OpenSpec checks passed. This is a clean
  affected-suite result, not a whole-repository or Phase 2 gate.
- Package/diagnostic/worker subprocess tests hit the documented sandbox limitation;
  exact unrestricted reruns passed. Follow current escalation rules; never weaken
  assertions/timeouts. The resume selection above avoids package subprocesses.
- Synthetic WAVs, real FFprobe/process checks and injected default startup/HTTP/
  mounted/pacing fixtures were used and cleaned. No original operator project,
  WAV, raw recognition or package was modified. No real TTS-model, ASR, listening,
  numeric-decision browser flow or Phase 3 acceptance is claimed.

## Integration state and unfinished owners

Project [active index](../../../../planning/integration-ledger.md) / [archive](../../../../planning/integration-ledger-closed.md):
**3 Open / 4 In progress / 3 Deferred / 45 Closed**.
[Change ledger](../integration-ledger.md): **1 Open / 5 In progress**.
Relevant reciprocal PIL-45/48/49/54/55 links/statuses match. No Closed/Deferred
transition; no declared blocked-by dependency. Unrelated Deferred PIL-6/36/37
are not consumed.

- ICL-1/PIL-45 and ICL-2/PIL-49 In progress: numeric correspondence, authority,
  freshness and source/paced publication verified. Actual operator recovery and
  decision wiring remain Section 4; independent numeric audio/package/browser
  proof remains Phase 3. Sibling contextual cuts retain separate ownership.
- ICL-5/PIL-54 In progress: preflight/atomic plan producer and numeric caption
  mapping are implemented for tested paths; the counterpart-only year gap remains 3.6. Real choice storage/default reader remain 4.5/4.2,
  independent real-provider numeric request/audio acceptance 5.5.
- ICL-3/PIL-48 Open; ICL-6/PIL-55 In progress: typed actual-source issue persistence/
  stage/workflow is next 4.1. Revisioned choices, preview, startup/commands/routes/
  client and mounted controls remain 4.2–4.7 and 5.6.
- ICL-4 In progress: full family/operator docs and missing/invalid runtime/storage
  setup tests remain 4.4/Phase 3. No new dependency or configuration was added by 3.6.
- Task 3.3 full Phase 2 suite/build/integration gate remains after Section 4;
  Phase 3's copy-only six-WAV Jesus probe, real worker/provider, browser,
  package/render and final closure checks remain unexecuted.

**Resume in a fresh session (authorizes the 3.6 follow-up):**
`$openspec-apply-change resolve-numeric-acoustic-references resume from handoff.md; ask after each completed task whether to continue or create handoff notes`
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->
