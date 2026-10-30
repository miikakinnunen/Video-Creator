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


## Task 4.1

2026-10-29. Resumed incomplete Phase 2 from `a07de09` on the matching branch,
using the approved Phase 2 interfaces and `tests/32_resolve-numeric-acoustic-references/`.
The user explicitly resolved the handoff's stale uncommitted-work note with
`proceed`; prior implementation is committed and was preserved. Startup focused
resume command from the handoff passed: 20 files / 854 tests. Build command stays
`npm run build`. No task 4.2 work is authorized by this task completion.

Classification: **behavior**. Completion level: **boundary implementation**;
existing default startup/timing HTTP/client/stage/restart/render-preflight paths
are also exercised. Choice service/default storage, new numeric operation routes,
contained previews and mounted controls remain tasks 4.2–4.7. Phase 3 retains
independent actual-audio/provider/browser/package acceptance. This is not a
Phase 2/full-change gate; 3.3 runs after Section 4.

### Public RED and corrections

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-issue-recovery.test.ts --maxWorkers=2`
initially failed all 10 cases. Public reconciliation discarded expression/range/
word/phrase/binding/support fields, timing replaced issue codes with
`malformed-field`, existing ready stages ignored numeric blockers, and the real
acoustic adapter mislabeled a numeric context failure `unsafe-scene-boundary`
with the first scene. Those are behavior failures, not infrastructure failures.

The default-startup cached-refresh test subsequently reproduced the additional
Narration adapter loss in its real HTTP 409 payload. The client correctly throws
`ShellApiError` for non-2xx; the test was corrected to inspect `statusCode` and
`payload`, retaining the domain-block assertions. A separate public validator
RED showed that persisted source-independent runtime diagnostics were rejected
unless a segment was fabricated. A later public replay RED showed that changed
schema-3 numeric authority still lacked `numeric-choice-stale`. Each is covered
by the completed task's same diagnostic family. No correct code was disabled.

The first unrestricted affected run failed 3 tests / passed 1526 / skipped 2
(119 passed files, 3 failed files, 1 opt-in file skipped, 126.78s). Exact command
is the final affected command below, with output then at `/tmp/numeric-41-affected.log`.
Corrections: update the intentionally extended next-action contract expectation;
remove an unused preview issue code reserved for task 4.6; preserve the existing
summary filtering for nonnumeric issues. No assertion, timeout or existing skip
was weakened. A test-only authority discriminant typo (`user-choice`) caused a
build failure and was corrected to the actual `existing-audio-choice` contract
with revision/listening confirmation. No production contract was changed for it.

### Acceptance and public contracts

`numeric-issue-recovery.test.ts` has 15 passing scenarios in the final focused run:

- Complete original `1989` identity/range, group/binding, word/phrase IDs and
  measured outer support survive public reconciliation, serialized durable
  timing failure, restarted readiness and provider-free cached retry. Original
  raw measurements stay identical; generation occurs once and cached retry does
  not invoke alignment.
- Actual value disagreement (`12` / thirteen) is numeric-semantic-conflict;
  complete unsupported `1e3` is numeric-expression-unsupported. Original conflict
  evidence is retained. Current resolver failures preserve their own codes and
  complete group support; current numeric authority mismatch is stale-choice,
  without inventing an expression or segment for a global envelope mismatch.
- Six issue categories (pronunciation, unsupported expression, semantic conflict,
  stale choice, runtime, storage) block already-ready stage/workflow projections
  while retaining actual-source details. `review-numeric-speech` is an additive
  typed next-action discriminant; the existing frontend label recognizes it.
  Numeric-specific mounting/focus/save/preview operations remain task 4.3/4.7.
- The real acoustic adapter propagates NumericAcousticReferenceError issues
  before worker execution and omits fabricated scene/side attribution. Resolving
  pronunciation leaves independent unsafe-cut recovery blocked.
- Persisted numeric diagnostics admit absent segment ownership for global runtime
  failure, and reject malformed IDs/ranges/support-array/time fields. Existing
  nonnumeric caption validation remains strict. This is diagnostic data, never
  a source of pronunciation/cut authority; existing envelopes retain versions.
- A stale source-bound existing-audio choice stays typed through timing generation
  and readiness, with no implicit TTS/recognition.
- Real default startup/services, HTTP 409/client payload and synthetic verified
  WAVs exercise a legacy digit-only occurrence in **the second segment**, not the
  first. Active narration/publication failure records preserve actual expression,
  source IDs/range/remediation; reload/stage/render-preflight stay blocked. A
  subsequent valid cached successor clears active caption/timing failure, while
  registered WAV bytes and provider/alignment call counts stay unchanged. All
  writes are in owned `/tmp` fixtures, cleaned by the fixture. Real FFprobe is
  used; external synthesis/alignment adapters are injected. No actual speech,
  listening confirmation, original project or operator source data is claimed.

Additive public surfaces: `NumericSpeechIssueDetails`/numeric issue predicates,
validator and recovery in `src/shared/numeric-speech-issues.ts`; issue interfaces
in narration/timing/timeline and shell DTOs; optional numeric codes/details in
`ReconcileScriptSpeechTimingResult`; `review-numeric-speech` in shell action
constants; current numeric issue codes in `productionTimelineIssueCodes`.
Producer/choice/audio/timing schema versions, semantic interpretation, thresholds
and automatic-candidate eligibility are unchanged. Legacy replay is untouched.
Narration failure persistence and timeline input/provider/pacing-blocker adapters
retain structured numeric issues; workflow summaries preserve numeric detail
without changing unrelated summary payloads.

### Verification

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-issue-recovery.test.ts tests/08_local-frontend-backend-shell/workflow-summaries.test.ts tests/13_production-narration-timeline/narration-stage-contract.test.ts tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts --maxWorkers=2`
— PASS, 4 files / 24 tests. This includes all 15 diagnostic scenarios and the
corrected three compatibility assertions. Log `/tmp/numeric-41-corrections.log`.

Final affected command (unrestricted subprocess execution):
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation tests/26_align-caption-quality-contracts tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/29_add-natural-scene-pauses tests/08_local-frontend-backend-shell --maxWorkers=2`

— PASS, **122 files / 1530 tests**, one existing opt-in file / two tests skipped
(124.16s). Supplemental log `/tmp/numeric-41-final-affected.log`.
`npm run build`, `openspec validate resolve-numeric-acoustic-references --strict`
and `git diff --check` — PASS after final source changes. No full repository or
Phase 2 gate pass is claimed. Prior full-repository visual-producer
five-second timing failures remain task 3.3/5.4 obligations.

### Integration and remaining owners

Shared ledger schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project active/index `planning/integration-ledger.md`, archive
`planning/integration-ledger-closed.md`, local `integration-ledger.md`.
ICL-3/PIL-48 transition Open → In progress; no Closed/Deferred transition.
Current project counts: 2 Open / 5 In progress / 3 Deferred / 45 Closed; local
6 In progress. No declared blocked-by dependency. Related sibling cut-review
records retain their separate ownership; no sibling task or historical closure
changed. Numeric persisted/projection recovery is progressed here; mounted
pronunciation/preview/operation recovery remains 4.2–4.7 and 5.1/5.4–5.6.
No external dependency, credential, binary, model, environment variable, port,
provider selection, download or new storage document is introduced. Existing
narration/publication/pacing diagnostic storage is consumed; setup/fault resweep
remains 4.4 and the phase gate. Phase 3's real provider/model/listening/browser/
package acceptance is unexecuted.


Task 4.1 is verified and checked: **17/30 overall; Phase 2 6/13 complete**.
Next task is 4.2, pending the user's required continuation choice. Task 3.3 is
still the phase gate after Section 4. No tests/implementation for 4.2 began.
Final current task/handoff/local-and-project ledger file/anchor audit passed;
CLI progress agrees at 17 complete / 13 remaining. The prior 3.6 handoff is
preserved below with repaired relative links; the current checkpoint selects
4.2 only after continuation authorization. Final diff whitespace check passed.


## Superseded handoff after task 3.6 counterpart fix

Historical Phase 2 task checkpoint. Superseded by verified task 4.1.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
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
[proof and limits](phase-2.md#counterpart-follow-up-verification-and-remaining-suite-limits).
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

- [Task 3.6 public contracts and scenario map](phase-2.md#task-36):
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

- [Counterpart follow-up contracts and proof](phase-2.md#task-36-counterpart-follow-up)
  and [wider test/baseline comparison](phase-2.md#counterpart-follow-up-verification-and-remaining-suite-limits):
  these supersede the review's open 3.6 finding; wider timing failures remain
  exact task 3.3/5.4 obligations. Shared current lexical/counterpart helpers and
  `numeric-counterpart-recovery.test.ts` are required when adapting diagnostics.

## Supporting evidence and verification limits

- [Approved Phase 2 interfaces](phase-2.md#resume-audit-and-proposed-interface)
  and [task-by-task continuation](phase-2.md#task-by-task-continuation-preference).
- Earlier verified contracts: [3.1](phase-2.md#task-31),
  [3.2](phase-2.md#task-32), [3.4](phase-2.md#task-34),
  [3.5](phase-2.md#task-35), [3.6 original scenarios](phase-2.md#task-36).
- [Review finding](phase-2.md#task-36-post-handoff-review-finding) is historical;
  [verified counterpart fix](phase-2.md#task-36-counterpart-follow-up) resolves it.
- [Full-run/baseline outcomes](phase-2.md#counterpart-follow-up-verification-and-remaining-suite-limits)
  and [final focused handoff verification](phase-2.md#counterpart-follow-up-handoff-verification).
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

Project [active index](../../../../planning/integration-ledger.md) / [archive](../../../../planning/integration-ledger-closed.md):
**3 Open / 4 In progress / 3 Deferred / 45 Closed**.
[Change ledger](../integration-ledger.md): **1 Open / 5 In progress**.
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
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->


## Continuation and handoff clarification

2026-10-29. The user explicitly instructed: "Yea continue now, ask me between
tasks if we should continue or not but do not write handoffs unless i tell you
to stop with the tasks". This authorizes continuation after verified 4.1 and
supersedes automatic per-task handoff writing. Continue maintaining task proof,
ledgers and checkboxes, ask between completed tasks, and leave `handoff.md`
unchanged unless the user requests a stop. Existing handoff changes from 4.1
were preserved; no handoff was written or replaced during this continuation.

## Section 4 operation dependency order

2026-10-29. Task 4.2 orientation found a concrete ordering conflict before any
implementation or test cycle. Classification of this investigation:
exploratory-design, not runtime-facing. Verification: public source inventory
and approved artifact contract comparison; no behavior test is useful before
the execution owner/order is settled. If the classification were wrong, task
4.2's mandatory real-service operation/default-startup success tests would fail
because their implementations are absent.

Evidence: `rg -n 'readNumericSpeech|setNumericPronunciation|revokeNumericPronunciation|readNumericPronunciationPreview|numeric-speech.json' src tests/32_resolve-numeric-acoustic-references`
returned no matches (exit 1: no matches, not a process/infrastructure failure).
Existing `numeric-speech-current.ts` defines only a normalized current-reader
boundary; `numeric-speech-plan.ts` owns pure composition/semantic validation.
The narration command/backend/client have no numeric lifecycle implementation.
The approved [Phase 2 interfaces](#resume-audit-and-proposed-interface),
[contract inventory](../contract-inventory.md#phase-2-transport-and-side-effect-contract)
and [task plan](../tasks.md) explicitly assign:

- 4.5: real revisioned read/set/revoke persistence, immutable history, atomic
  source checks, mutation/restart/fault semantics.
- 4.6: contained original-source playable preview, binding/range/size/cancellation
  and listening-confirmation prerequisites.
- 4.2: real service exports/commands/default startup/HTTP/client plus success and
  failure operation contracts across restart and recovery clearing.

Task 4.2 cannot claim its stated runtime-capability level while 4.5/4.6 are
unimplemented. Doing their behavior inside 4.2 would cross the scoped-task rule
and the user's task-by-task checkpoints. Substituting a fake service would not
prove real operation reachability. No operation tests or production edits began.

Proposed execution correction, **awaiting user approval**: run 4.5 → 4.6 → 4.2 →
4.3 → 4.4 → 4.7, then the already deferred 3.3 Phase 2 gate. Retain every task ID,
meaning, checkbox and section/phase boundary. Task 4.5 proves its injectable
service/storage boundary; 4.6 supplies the contained preview adapter; 4.2 then
proves default startup/command/HTTP/client reachability against those actual
implementations. The normal continuation question remains after each completed
task, with no multi-task batch and no handoff unless explicitly requested.

Integration disposition is unchanged: ICL-3/PIL-48 retain operator projection/
mounting ownership, ICL-6/PIL-55 own these missing operations and previews,
ICL-1/2/5 carry downstream authority integration. No new or ownerless dependency,
Closed/Deferred transition or completion claim. Progress remains 17/30 overall,
Phase 2 6/13. The pending correction is linked in tasks.md; no task is rechecked
or reordered as approved before the user's decision.


### Section 4 ordering approval

2026-10-29. The user replied `i approve` to the concrete proposal to execute
4.5 → 4.6 → 4.2 before the remaining Section 4 tasks. The task descriptions,
IDs, phase boundaries and task-by-task continuation requirement are unchanged.
Task 4.5 is now authorized; no bounded batch is approved. No handoff changes.


## Task 4.5

2026-10-29. User approved the execution-order correction and authorized 4.5
only: 4.5 → 4.6 → 4.2 → 4.3 → 4.4 → 4.7, then 3.3. Phase 2 approved interfaces
are reused; tests remain `tests/32_resolve-numeric-acoustic-references/`.
Classification: **behavior**. Completion level: **boundary implementation**.
Real source-reader/default startup/commands/HTTP/client integration belongs to
4.2; registered-audio preview availability is injected here and its actual
adapter belongs to 4.6. No mounted/listening/browser/real-provider acceptance
is claimed. No handoff was written or replaced, per the user's explicit rule.

### Public RED and implementation

Initial public service scaffold had types and inert unimplemented methods.
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts --maxWorkers=2`
— RED, 25 tests failed against the missing read/set/revoke/current-reader
behavior; log `/tmp/numeric-45-red.log`. The coherent family covers semantic
source-bound choices, revisions, persistence/restart, immutable history,
concurrent/stale writes and preview prerequisites. Same command reached 25/25.

Expanded acceptance retained existing correct behavior and added precise REDs:
- Runtime-adapter failure versus storage failure and four malformed interpretation
  inputs: 5 failed / 31 passed, then GREEN. Source errors now retain runtime
  recovery, malformed interpretation objects reject before a mutation lease.
- A semantically valid independently hashed persisted plan contradicting its
  selected history was accepted: one selected RED, then GREEN. Persisted plans
  now replay against actual active history choices, not their own source maps.
- The competing-decision fixture first attempted a nested mutation inside the
  same narration transaction. This unsupported setup exercised recovery of an
  in-flight parent, not an independent competing write; no concurrency success
  was inferred. Corrected the fixture to prepare a valid successor through the
  public service in a disposable project copy, then replace storage at the
  injected preview boundary. The original project service now checks both source
  identity and the expected persisted-document hash before each publication and
  final commit, preserving the newer independently produced bytes.

The first implementation build exposed type narrowing of parsed history entries
and a missing flattened expressionId in a semantic replay call. Both were
corrected without weakening runtime checks or casts that bypass validation.
Subsequent build passed. Existing narration validation constant contract now
includes the actually consumed `numeric-preview-unavailable` discriminant.

### Contracts and scenario map

`src/narration/numeric-speech-service.ts` exports a small injected service:
`createNumericSpeechService`, `readNumericSpeech`, `setNumericPronunciation`,
`revokeNumericPronunciation`, and compatible normalized `readCurrent` methods.
There is no source/provider construction inside it. The source reader supplies
current approved script, real project root, and optional independently verified
raw/audio/group snapshots; task 4.2 must construct that real reader without
recursing through numeric-dependent timing readiness. The source snapshot must
represent original support rather than current choices (which the service owns).
The preview-availability adapter validates current registered audio/support;
no adapter or false availability blocks existing-audio confirmation. Actual
playable preview and browser listening behavior are not proved here.

Schema-1 `artifacts/narration/numeric-speech.json` contains policy/project,
monotonic revision, immutable hash-linked decision history and source-bound
plans. Each set records schema/revision/ID, exact expression/source/approval,
mode, original support for retrospective decisions, selected reading/custom text,
interpreted exact meaning, actor/time and prior hash. Original historical events
are replayed against their own complete recorded source under current supported
policy; unknown/tampered versions remain blocked and preserved. Limits include a
4 MiB document bound; operator policy/setup documentation remains task 4.4.
No script, raw recognition, synthesis provenance or WAV is rewritten by choices.

Set requires expected revision, exact occurrence/binding, actor and exactly one
reading/custom entry; existing-audio set also requires available complete preview
support and explicit listening confirmation. New-synthesis bindings exclude audio
identity, so explicit regeneration does not stale its own intent; retrospective
bindings include exact raw/audio/groups and therefore stale after replacement.
Production snapshot reads reject active stale decisions rather than silently
applying a default. The shared acoustic resolver independently rejects meaning,
measured support and saved-plan conflicts; no choice authorizes a cut.

Reads expose current original expressions, mode-specific source bindings, planned
spoken text and decision states. Each active/stale decision has an opaque
**revokeBinding** over its exact decision hash and current whole source snapshot.
Revoke's existing `binding` request field consumes that value; it cannot be
reused after a source change. This permits deliberate revocation of an orphaned
old expression while new set operations still require a current expression.
Revocation appends an event with target, reason and current revocation source
identity; it never deletes history. The latest decision per mode/occurrence is
shown, with older superseded sets inspectable in immutable history.

Mutation results are saved/revoked/blocked, with current revision/state and actual
nextAction `regenerate-audio` or `refresh-cached-captions`. Blocked reasons are
invalid-request/not-found/conflict/unavailable/domain, for the approved 4.2
transport status mapping. Neither save nor revoke can call TTS or ASR: those
capabilities are absent from this service's dependencies.

Narration's existing lease/journal owns publication and recovery. Only the exact
numeric document path was added to its allowed document set. Successful choice
operations are wrapped internally as generated transaction results and unwrapped
to their actual public saved/revoked status; no audio generation is implied.
Same-source revision checks run inside the lease. Atomic document writes are
journaled and rechecked, rollback retains recognized prior bytes, and a live/dead
owner lock is never stolen. An interrupted child process proved the numeric file
can be published before commit yet restart remains blocked; only after explicit
cleanup of the confirmed-dead owner's lock does existing journal recovery restore
the prior numeric document. Divergent newer recovery evidence stays blocked.

`numericAcousticGroupBinding` is extracted from the existing resolver's exact
hash calculation so persisted retrospective authorities share its complete
original support binding. Policies, hash contents, model/cut/PCM thresholds and
empty automatic-candidate eligibility are unchanged. Existing reference-group
and activation tests remain required proof.

`numeric-choice-persistence.test.ts`, 39 scenarios:
- Draft reads do not create the numeric document; exact new intent, selected
  reading IDs/custom words and composed plans survive service restart.
- Repeated 1989 occurrences get separate source IDs; set/update/revoke retain
  original event bytes and monotonic revision, with only the target removed
  from current normalized choices. New and retrospective modes remain separate.
- Value/sign/unit changes, multiple/unknown readings, unknown expressions,
  stale revision/binding, invalid mode/interpretation all reject without a
  current decision write. Currency choice can be saved while a different date
  still needs interpretation; a partial plan is never sent to synthesis.
- Existing-audio confirmation requires preview adapter/support/availability and
  listening confirmation; returned persisted authority is accepted by the real
  shared reference resolver, not a mocked domain function. Source snapshot and
  existing WAV sentinel bytes remain identical.
- Approval change, audio replacement and removed expression produce stale
  decisions. Source-current deliberate revoke clears them while preserving
  history; obsolete revocation bindings reject. Audio regeneration keeps
  new-synthesis intent current and stales only retrospective choices.
- Simultaneous service writes yield one save and one block, with one revision.
  Source race and independent newer storage replacement retain prior/newer
  committed bytes rather than publishing a mixed successor.
- Unknown schema/policy/revision, changed wording and truncated history block
  both reads and otherwise-valid mutations without changing evidence. Even
  recomputed checksums cannot validate semantically changed speech or plans
  inconsistent with selected history.
- Symlink storage escape and actual chmod-based unwritable narration storage
  yield actionable typed failure and preserve destination/prior bytes. A real
  child process exits after atomic publication but before commit; explicit
  owner-lock cleanup then restart restores exact prior history. All work uses
  disposable `/tmp` projects/copies, cleaned by the test fixture.
- Unavailable source adapter retains numeric-runtime-unavailable; malformed
  interpretation shapes return invalid-request rather than semantic/storage
  errors. No production task 4.2/4.6 implementation was folded into this work.

### Verification

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts --maxWorkers=2`
— PASS, 23 files / **910 tests**, including 39 persistence cases; supplemental
`/tmp/numeric-45-final-focused.log`. `npm run build` — PASS after implementation.
Strict OpenSpec validation and diff whitespace check — PASS.

Final affected command, outside sandbox:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation tests/26_align-caption-quality-contracts tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/29_add-natural-scene-pauses tests/08_local-frontend-backend-shell --maxWorkers=2`
— PASS, **123 files / 1569 tests**, one existing opt-in file / two tests skipped
(125.00s); supplemental `/tmp/numeric-45-affected.log`. All 39 persistence cases,
shared reference bindings, prior narration transaction/recovery, cache/readiness,
publication, shell and mounted compatibility passed. No timeout/assertion/skip
was weakened. Post-run `npm run build`, strict OpenSpec validation and diff
whitespace check passed. No phase/full-repository gate is claimed; the separate
prior visual-producer timing failures remain task 3.3/5.4 obligations.

### Integration obligations

ICL-6/PIL-55 progresses actual choice service/persistence/current-reader boundary;
real preview 4.6 and startup/transport 4.2 remain exact owners. ICL-5/PIL-54's
new-intent producer can consume this reader once 4.2 injects it; ICL-1/2/3 and
PIL-45/49/48 carry default operator/downstream integration and independent Phase 3
acceptance. No status changes, Closed/Deferred transition, declared blocker,
new tool/model/credential/environment/port/service/download is introduced.
Project counts remain 2 Open / 5 In progress / 3 Deferred / 45 Closed; local
6 In progress. Existing contained writable narration storage is a dependency;
permission/containment/rollback failures are verified here. Full operator/setup/
policy/missing-dependency documentation remains ICL-4 task 4.4 and phase resweep.


Task 4.5 is verified and checked: **18/30 overall; Phase 2 7/13 complete**.
Next task under the approved order is **4.6**, pending the user's required
continuation choice. No 4.6 tests or implementation began. Current task evidence,
ledgers and checkboxes are updated; `handoff.md` is intentionally unchanged under
the user's instruction. Task 3.3 still runs after all Section 4 tasks.


## Superseded handoff after task 4.1

Historical Phase 2 task checkpoint, last completed 4.1. Superseded only after
the user explicitly requested stopping and handoff after verified task 4.5.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 task checkpoint after 4.1 — INCOMPLETE

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Progress:** 17/30 overall; Phase 2 Sections 3–4: 6/13 complete, 7 pending.
**Last completed task:** 4.1, typed actual-source numeric recovery.
**Next task:** 4.2, pending the user's continuation choice.
**Ordering:** 3.3 remains the Phase 2 gate after Section 4.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` — PASS after final source changes; [proof](phase-2.md#task-41).
**Continuation:** Stop after each task and ask whether to continue or create
handoff notes. A later clear apply/resume request may authorize 4.2; reuse the
approved Phase 2 interfaces unless a material contract changes.
**Workspace:** 3.6 is committed in `a07de09`; the user confirmed proceeding from
that commit. Task 4.1 code/tests/planning changes are uncommitted. Preserve them.

## Resume procedure

1. Read [task 4.1 proof and public contracts](phase-2.md#task-41), current
   tasks/ledgers and the Required context below. Approved Phase 2 interfaces and
   per-task continuation preference remain binding.
2. Cross-check typed diagnostics/current code and rerun:
   `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts --maxWorkers=2`.
   Add the existing stage contract/summary tests when changing their adapters.
3. Task 4.2 owns service exports/commands/default startup/typed numeric operation
   routes/client. Revisioned choice storage and bounded preview implementation
   still belong to 4.5/4.6; inspect those required contracts before deciding how
   to satisfy 4.2's real-service success/failure proof. No part of those tasks was
   silently implemented in 4.1. Material task-order/interface decisions must be
   resolved under the apply protocol.
4. Preserve source/cache/activation barriers and independent cut verification.
   No active RED remains. Do not rerun task 4.1 as unfinished work.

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
  a safe cut. Choice service/storage/preview/routes/mounting remain 4.2–4.7.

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

- [Task 3.6 public contracts and scenario map](phase-2.md#task-36):
  verified audio-plan handoff, complete numeric matching, raw support, source/
  paced publication and remaining structured-issue limitations. Read this section
  before adapting its results for task 4.1.
- Diagnostic entry points: `src/narration/index.ts`,
  `src/narration/script-word-reconciliation-v4.ts`,
  `src/narration/production-speech-timing-service.ts`,
  `src/narration/narration-stage.ts`,
  `src/narration/narration-subtitle-service.ts`,
  `src/timeline/numeric-acoustic-references.ts`,
  `src/timeline/timeline-acoustic-reference-groups.ts`, timeline runtime/provider
  failure adapters, `src/backend/workflow-summaries.ts`,
  `src/backend/workflow-projection.ts` and
  `src/production-workflow/correction-guidance.ts`.

- [Counterpart follow-up contracts and proof](phase-2.md#task-36-counterpart-follow-up)
  and [wider test/baseline comparison](phase-2.md#counterpart-follow-up-verification-and-remaining-suite-limits):
  these supersede the review's open 3.6 finding; wider timing failures remain
  exact task 3.3/5.4 obligations. Shared current lexical/counterpart helpers and
  `numeric-counterpart-recovery.test.ts` are required when adapting diagnostics.

## Supporting evidence and verification limits

- [Task 4.1](phase-2.md#task-41): public REDs, scenario map, additive
  contracts, startup/restart/clearing proof and final affected verification.
- [Approved Phase 2 interfaces](phase-2.md#resume-audit-and-proposed-interface)
  and [task-by-task continuation](phase-2.md#task-by-task-continuation-preference).
- [3.6 correspondence](phase-2.md#task-36), [counterpart fix](phase-2.md#task-36-counterpart-follow-up)
  and [wider-suite limitations](phase-2.md#counterpart-follow-up-verification-and-remaining-suite-limits).
- Latest affected check: **122 passed files / 1530 passed tests**; one existing
  opt-in file/two skipped. Build, strict OpenSpec and diff checks pass. Full
  repository/Phase 2 gate not claimed; earlier visual-producer five-second timing
  failures remain 3.3/5.4 obligations. No assertion/timeout was weakened.
- Default startup, timing HTTP/client, real storage and FFprobe, stage/restart and
  render-preflight use synthetic owned `/tmp` fixtures and injected synthesis/
  alignment. No real TTS/ASR/listening/browser/Phase 3 acceptance is claimed.

## Integration state and unfinished owners

Project [active index](../../../../planning/integration-ledger.md) / [archive](../../../../planning/integration-ledger-closed.md):
**2 Open / 5 In progress / 3 Deferred / 45 Closed**.
[Local ledger](../integration-ledger.md): **6 In progress**.
Task 4.1 moved ICL-3/PIL-48 Open → In progress; no Closed/Deferred transition,
new dependency or declared blocked-by change. Relevant numeric PIL-45/48/49/54/55
links/statuses resolve. Sibling general cut-review ownership remains unchanged.

- ICL-3/PIL-48: actual-source diagnostic persistence/projection verified in 4.1;
  operator service/preview/controls and independent acceptance remain 4.2–4.7 /
  5.1/5.4–5.6. ICL-6/PIL-55: real choice persistence/operations/preview remain.
- ICL-1/2/5 and PIL-45/49/54: current numeric correspondence/reference/producer
  boundaries verified; actual decision wiring and Phase 3 acceptance remain.
- ICL-4: operator/setup/missing-dependency docs and tests remain 4.4; wider timing
  failures remain 3.3/5.4. Existing unrelated Deferred PIL-6/36/37 are not consumed.
- No original project/WAV/raw/editorial/package data changed. No new model,
  credential/tool/download/configuration, threshold or automatic family enabled.

Resume: `$openspec-apply-change resolve-numeric-acoustic-references`; ask after
 each completed task whether to continue or create handoff notes.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->


## Task 4.5 requested session handoff

2026-10-29. The user explicitly requested: `ok create the handoffs for the next
session`. This is a user-selected task boundary inside incomplete Section 4,
not a completed section/phase gate. Last completed task 4.5, next 4.6 under the
approved ordering correction. Progress 18/30 overall, Phase 2 7/13.

Boundary assessment: the user reported approximately 300K context used; no
platform context percentage is inferred. Task 4.6 is related but substantial:
registered-WAV lookup, source/group binding, contained native PCM slicing,
browser-playable bounded output, cancellation/races and negative tests. Task
4.5 supplies a stable source/preview-validation boundary; its implementation,
approved contracts and 39-scenario public proof are durable and recoverable.
No pending RED or unresolved 4.5 implementation issue remains. A fresh session
can load the exact service, helpers, relevant specs and linked proofs without
re-reading this entire historical evidence file. Handoff is recommended and
explicitly selected; no 4.6 tests/implementation begin in this session.

Since final 4.5 implementation verification, changes are task/evidence/ledger/
handoff Markdown only. The latest affected run remains 123 files / 1569 passed,
one existing opt-in file/two skipped, with build PASS. Handoff validation uses
strict OpenSpec, diff whitespace, CLI/task/progress, public-contract presence and
current file/anchor/ledger cross-checks. These documentation checks do not claim
a new full-suite run or Phase 2 completion. `npm run build` remains the effective
build command; no source changed after its last pass.

Project ledger counts remain 2 Open / 5 In progress / 3 Deferred / 45 Closed;
local ledger 6 In progress. ICL-6/PIL-55 progresses 4.5's persistence boundary,
with actual preview 4.6 and default service/commands/HTTP/client 4.2 unfinished.
No Closed/Deferred transition, new dependency or sibling closure is claimed.
The previous complete 4.1 checkpoint is preserved above with repaired links;
the new single current handoff selects 4.6 and preserves prior invariants.


Handoff documentation validation — PASS: strict OpenSpec, diff whitespace,
current and newly archived handoff file/anchor links, one current marker,
CLI/checklist agreement (18 complete / 12 remaining; 4.5 checked, 4.6 pending),
project index/local counts and relevant reciprocal ownership links. The build
command and approved Phase 2 contracts are carried without a new phase-gate
claim. No source/test changes or new runtime smoke artifacts were introduced
after final 4.5 verification. Session stops here; resume task 4.6 in a fresh
session under the current handoff.


## Task 4.6

2026-10-29. Incomplete Phase 2 resume at the user-authorized next task 4.6,
using the approved Phase 2 interface and Section 4 order. Branch matches;
prior 4.1/4.5 source/test/artifact changes are now committed in `df04b3f` and
working tree was clean. The handoff's older uncommitted note is reconciled to
that commit; no carried contract changed. `npm run build` remains the build
command. No handoff is written/replaced under the user's instruction.

Classification: **behavior**, completion level **boundary implementation**.
The public preview read and real availability adapter are this task's boundary;
default source/registration reader construction, exports/commands/HTTP/client
remain **4.2**, mounted controls **4.3/4.7**, independent actual speech/listening/
browser/package acceptance **5.6**. Only 4.6 is authorized before the next
continuation question. This is not a section/phase/final gate.

Startup proof:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts --maxWorkers=2`
— PASS, **23 files / 910 tests**; supplemental `/tmp/numeric-preview-resume.log`.
Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`,
project active/archive and local links inspected; project **2 Open / 5 In
progress / 3 Deferred / 45 Closed**, local **6 In progress**. Relevant
PIL-45/48/49/54/55 are consumed and carried to their exact later owners. No
blocked-by metadata or new cross-change blocker. Unrelated deferrals unused.

### Public RED and correction

Initial coherent family: registered original WAV/exact occurrence and complete
bundled support, native slicing/playability, missing/replaced/stale/escaped
sources, bounded response/range/source size, cancellation and listening/save
prerequisites. Public adapter/service tests initially failed **28/28** against
the missing operation. Exact command:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-pronunciation-preview.test.ts --maxWorkers=2`
— RED; supplemental `/tmp/numeric-preview-red.log`. No correct code was disabled.

First implementation: 27 passed / 1 failed. The test fixture omitted the
project manifest required by existing narration-journal recovery, so a rejected
save correctly left subsequent reads blocked. Added the synthetic owned fixture
manifest; no recovery production contract was weakened. Same preview selection
then passed **28/28**. Build exposed readonly assignments in the bundled test
fixture; replaced them with an immutable fixture construction.

A separate public RED selected with `-t 'private source-reader'` exposed private
adapter error text in recovery (1 failed / 30 deselected). Only adapter-owned
safe errors are now shown; unexpected source/filesystem errors are sanitized.
The full preview selection then passed **31/31**. Pending-read cancellation and
real WAV replacement before save publication passed under the original coherent
family; no fabricated RED was introduced for already-implemented protection.

### Current integration delta

ICL-6/PIL-55 remains **In progress**: preview adapter/read/save validation work
is being verified; 4.2 owns runtime registration and transport, 4.3/4.7 UI and
5.6 independent listening/browser recovery. No Closed/Deferred transition.
No new dependency, binary, model, provider, credential, environment setting,
network operation, port or persisted schema. The adapter reads registered
contained source storage and uses native PCM, with no FFmpeg subprocess or
synthesis/recognition dependency; independent test probing uses existing FFprobe.
Task 4.4 retains operator limit/setup docs and missing-tool audits.

### Implemented boundary and acceptance map

`src/narration/numeric-pronunciation-preview.ts` exports
`createNumericPronunciationPreviewAdapter`, typed request/result,
`NumericPreviewRegisteredAudioReader`, and frozen preview limits. Its public
`readNumericPronunciationPreview({ projectId, expressionId, binding, signal? })`
returns `ready` with bounded `Uint8Array` PCM WAV, `audio/wav`, exact current
expression/binding/segment/group/group-binding/audio/raw identities, original
outer seconds and half-open native frame interval, sample rate/channels; or the
existing typed `blocked` result. Invalid requests, missing expressions,
conflicts and unavailable media use the established reason family. Request
keys cannot choose a path, timestamp or segment. Startup 4.2 must inject the
server-owned registered original WAV lookup; an acoustic hash alone is not a
file registration. Source readers must remain independent of choice-dependent
caption/timeline readiness.

`NumericSpeechService.readNumericPronunciationPreview` delegates to the same
adapter used by existing-audio save availability. Missing read adapter returns
explicit unavailable recovery; old injected availability-only tests remain
compatible. Actual read/save validation uses the current complete source
snapshot, shared `numericPronunciationBinding`, shared reference-group binding
and shared acoustic resolver's original-support validation. Pronunciation-required
or conflicting wording does not itself prevent listening; stale/incomplete
support does. Empty approved gaps cannot supply a preview. Group support is
never subdivided to invent numeric word timing.

Contained reads reject symlinked components and use a no-follow nonblocking
regular-file handle. Complete source hash is checked around native reads;
source snapshot, registry, activation stamp and opened/path file identity are
rechecked before returning. Cancellation is observed during hash/read work and
while waiting for injected readers, with listener cleanup; handles close in
`finally`. Output stays in memory, so no service temporary files, generated
artifacts, registry writes or cleanup directories are needed. The fixture's
independent FFprobe output file is test-owned and removed with its `/tmp` root.

The existing pacing RIFF PCM16 parser, exact reader, handle hasher and WAV
header writer moved to `src/filesystem/pcm-wave.ts`; pacing imports those same
helpers and preserves its invalid-source recovery. Preview adds optional
cancellation and bounds without changing pacing's native bytes or cut limits.
The preview supports mono/stereo PCM16 at 8–96 kHz without conversion. Maximum
complete measured group support: **30 seconds**; native frames round outward to
cover that exact original interval. Maximum serialized response: **4 MiB**;
source regular-file size: **256 MiB**; WAV chunk scan: **4096**. A complete group
beyond a limit blocks rather than returning a misleading partial preview.
Operator documentation of these limits remains task 4.4.

`numeric-pronunciation-preview.test.ts` — **32 passing scenarios**:
- Current expression: the second repeated `1989` selects g3, frames 36000–60000,
  preserving every returned source sample and original WAV/source snapshot;
  preview alone creates no choice document. Independent real FFprobe verifies
  the first interval as WAV/pcm_s16le/24 kHz/mono, 0.75 s, 36044 bytes.
- Complete bundled support: a two-word group stays indivisible; fractional
  original bounds round outward to frames 6000–33601, without internal timing.
- Missing registration/file, actual versus recorded/registered hash mismatch,
  relative path escape, file/parent symlinks, truncated/compressed WAV, native
  duration mismatch, empty/partial groups, empty approved-gap support,
  out-of-range/nonfinite support and absent raw identity all block. Each also
  blocks real listening-confirmed save and leaves no choice publication.
- Current source/occurrence binding: swapped repeated occurrence, stale binding,
  changed approval, non-ID text and extra path/time request keys cannot retrieve
  arbitrary bytes. Source/registry/file replacement during read yields no audio.
- Cancellation before lookup, during response validation, and while a registered
  source read remains pending returns typed recovery without returned audio.
  Missing adapter is explicitly unavailable. Unexpected reader error text does
  not expose private paths/tokens.
- Real preview availability plus explicit listening confirmation permits a
  source-bound retrospective save; absent confirmation blocks. Saving retains
  WAV/raw/script identity. A WAV changed at the real validation boundary before
  publication blocks and preserves revision zero. All model/provider APIs are
  absent from dependencies; saving/preview never launches TTS or recognition.
- Oversized whole-group duration, stereo response bytes and sparse source file
  block instead of truncating, allocating an oversized body or exposing a file.

### Task verification

Affected suite outside sandbox:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation tests/26_align-caption-quality-contracts tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/29_add-natural-scene-pauses tests/08_local-frontend-backend-shell --maxWorkers=2`
— PASS, **124 files / 1601 tests**, one existing opt-in file / two tests skipped
(201.45 s); supplemental `/tmp/numeric-preview-affected.log`. Includes all 32
preview scenarios, 39 choice persistence cases, shared reference/correspondence,
real pacing-media FFprobe/sample preservation, producer/journal/readiness,
source/paced publication and existing startup/HTTP/client/mounted compatibility.
No timeout, assertion or existing opt-in policy was weakened.

`npm run build` — PASS after final source/test changes;
`openspec validate resolve-numeric-acoustic-references --strict` — PASS;
`git diff --check` — PASS. Relevant index/local status, reciprocal links and
new task evidence anchors resolve. Full-suite result and task checkbox are
pending below; these affected checks alone do not establish a whole-change gate.

### Full regression result and completion

`npm test -- --maxWorkers=2` outside sandbox — **FAIL** overall:
**400 files passed / 3 failed / 6 opt-in skipped; 2906 tests passed / 6 failed /
8 opt-in skipped**, 475.22 s; supplemental `/tmp/numeric-preview-full.log`.
All changed preview/persistence/pacing selections passed within this run:
32 preview, 39 persistence and 11 pacing-media scenarios. The full run is not a
clean repository/phase gate and is not used to close integration records.

Five failures are unchanged **5000 ms** timeouts in:
- `tests/23_repair-render-package-input-preparation/production-visual-producer.test.ts`:
  authorized inspection and production record/history (2).
- `tests/23_repair-render-package-input-preparation/render-package-visual-command.test.ts`:
  prepared-project launcher inspection, record/repeat and concurrent producers (3).

All five cases occur in the earlier seven-timeout failure record; production
record/history, command record/repeat and concurrent producers were independently
reproduced on a committed baseline. See [prior exact comparison](#counterpart-follow-up-verification-and-remaining-suite-limits).
This establishes a pre-existing timing problem, not proof that all timing overhead
in the current run is unrelated. No timeout/assertion/skip changed. ICL-4 retains
clean-gate diagnosis at **3.3/5.4**.

The sixth failure was `tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx`:
`screen.findByText("Subtitle generation is blocked.")` at line 36 did not see the
expected status within its existing wait. That unchanged test passed in the
1601-test affected run. Diagnostic command outside sandbox:
`./node_modules/.bin/vitest run tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx --maxWorkers=2`
— **PASS, 1 file / 1 test**, 13.81 s, test body 12196 ms;
supplemental `/tmp/numeric-preview-caption-diagnostic.log`. This identifies a
full-run-only intermittent UI wait; it does not repair or waive the full-run
failure. Cause/clean-suite ownership stays **3.3/5.4** under ICL-4. No frontend
implementation or test was edited.

Post-suite `npm run build` — **PASS**; no later source/test changes. Strict
OpenSpec, diff whitespace, task/count and updated ledger/evidence link audits
complete the boundary checkpoint. Original project/script/audio/raw/package
history was not modified; tests use cleaned owned `/tmp` fixtures. No manual
speech listening, preview HTTP/default registration, new mounted controls or
browser/real-provider acceptance is claimed.

Task **4.6** is complete at **boundary implementation** level using its passing
public behavior/scenario and affected regression proof. Overall **19/30**;
Phase 2 **8/13**. ICL-6/PIL-55 progresses verified real preview/read/save
availability; actual default construction/registration/commands/HTTP/client
**4.2**, controls **4.3/4.7**, limit/setup docs **4.4**, independent audio/browser
acceptance **5.6** remain. ICL-4 carries the exact full-suite limitations above.
All project/local statuses remain unchanged; no Closed/Deferred transition or
whole-change completion claim. Next task is **4.2**, pending the user's recorded
continuation decision. `handoff.md` is deliberately unchanged under that rule;
no 4.2 implementation/tests have begun.

## User-requested timeout recheck

2026-10-29. After the 4.6 checkpoint, the user explicitly asked to increase the
timeouts for the six failed tests and run only those tests. Classification:
mechanical test-budget adjustment plus verification, not a new production
behavior task. No business assertions or production code changed. No new RED
is useful for increasing wait limits; the exact six-case selection still
executes all original assertions. No later OpenSpec implementation task began.

Changed only the five formerly default-5000-ms test budgets to **30000 ms** in
`production-visual-producer.test.ts` (two) and
`render-package-visual-command.test.ts` (three), plus the caption-recovery UI
case's two blocked-status `findByText` waits to **10000 ms** and its whole-test
budget from **30000 to 60000 ms**. No global timeout changed.

Exact command outside sandbox:
`./node_modules/.bin/vitest run tests/23_repair-render-package-input-preparation/production-visual-producer.test.ts tests/23_repair-render-package-input-preparation/render-package-visual-command.test.ts tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx -t 'inspects authorized unresolved|records through production persistence|inspects a prepared mounted-style project|records and repeats a declaration|serializes or rejects simultaneous producer|retains current failure after reload/retry' --maxWorkers=2`
— **PASS, 3 files / 6 selected tests**, 23 unrelated tests deselected by `-t`,
23.51 s total; supplemental `/tmp/numeric-six-timeout-recheck.log`.

Individual passing durations:
- Authorized production inspection: 4544 ms.
- Production persistence/history/repeat: 6160 ms.
- Prepared-project launcher inspection: 4892 ms.
- Command record/repeat: 6107 ms.
- Concurrent producers: 5352 ms.
- Mounted caption-recovery lifecycle: 9969 ms.

Three producer cases actually exceeded the former five-second budget while
passing every assertion. All six now pass this targeted run. This does not
retroactively make the earlier full run green or prove every failure was solely
timing; the whole repository was deliberately not rerun under the user's scope.
Task 3.3/5.4 still owns the next full gate. ICL-4 is updated with this concrete
follow-up; no ledger status, task checkbox or handoff change. Diff whitespace
check passes; no test was permanently skipped and no new runtime dependency
or application/source artifact was introduced.


## Superseded handoff after task 4.5 before task 4.6

Historical Phase 2 task-boundary checkpoint, last task 4.5 / next 4.6.
Superseded by the user-requested handoff after task 4.6. Links repaired for
the move into evidence; prior source/workspace/test statements are historical.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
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
**Build check:** `npm run build` — PASS after final source changes; [proof](phase-2.md#task-45).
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

<a id="phase-2-carried-contracts-after-45"></a>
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

- Complete [tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md),
  [contract inventory](../contract-inventory.md) and [planning audit](../planning-audit.md):
  approved scope, versions, mutation/preview contracts and ownership.
- Complete specs: [numeric speech](../specs/numeric-speech-normalization/spec.md),
  [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md),
  [shell](../specs/local-frontend-backend-shell/spec.md).
- [Task 4.5 contracts/scenarios/proof](phase-2.md#task-45),
  [Phase 2 interface approval](phase-2.md#resume-audit-and-proposed-interface),
  [approved order](phase-2.md#section-4-ordering-approval),
  [continuation/handoff rule](phase-2.md#continuation-and-handoff-clarification).
- Complete `src/narration/numeric-speech-service.ts` and
  `tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts`:
  exact injected source/preview boundaries, persisted formats, binding/semantic/
  revision guards, history/plan validation, actual filesystem/fault/child tests.
- Existing `numeric-speech-plan.ts`, `numeric-speech-current.ts`,
  `narration-activation.ts` under `src/narration/`;
  `src/timeline/numeric-acoustic-references.ts` and
  `timeline-acoustic-reference-groups.ts`, `src/shared/numeric-speech-issues.ts`:
  original support, exact group binding, normalized reader and diagnostic policy.
- [Task 4.1](phase-2.md#task-41) plus its diagnostic test: stage/workflow
  propagation, persisted actual-source issues and independent cut blockers.
- [Phase 1 public contract audit](../phase-1-public-contract-audit.md): full shared
  family/reading/group contracts; its old ID representation/production versions
  are superseded by the approved Phase 2 contracts above.
- [Local ledger](../integration-ledger.md), [project active index](../../../../planning/integration-ledger.md)
  and relevant PIL-45/48/49/54/55. Project archive
  [integration-ledger-closed.md](../../../../planning/integration-ledger-closed.md)
  is read only for relevant historical proof. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence and limitations

- [Requested handoff assessment](phase-2.md#task-45-requested-session-handoff).
- [Task 4.5](phase-2.md#task-45): 39 persistence cases, public RED/GREEN,
  exact focused and affected commands, real filesystem/interruption recovery and
  preserved sources. Latest affected: **123 files / 1569 tests passed**, one
  existing opt-in file/two tests skipped. Focused resume: 23 files / 910 passed.
  Build, strict OpenSpec and diff checks pass; no later source edits.
- [Task 4.1](phase-2.md#task-41): diagnostic propagation and default
  timing HTTP/client/stage/restart/render-preflight using synthetic owned fixtures.
- [Task 3.6](phase-2.md#task-36) and [counterpart fix](phase-2.md#task-36-counterpart-follow-up):
  shared current correspondence and source/paced caption publication.
- [Prior full-run limitations](phase-2.md#counterpart-follow-up-verification-and-remaining-suite-limits):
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
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->


## Task 4.6 requested next-session handoff

2026-10-29. User explicitly requested: "ok update the handoff for the next
session" after completing 4.6 and the user-requested six-test timeout recheck.
This is a task boundary within incomplete Section 4, not section/phase closure.
Progress 19/30 overall and Phase 2 8/13; next task 4.2 under approved order.

Boundary assessment: user reports 224K context used and estimates reorientation
above 100K. No platform context percentage is inferred. Task 4.2 spans real
source/registered-audio readers, default dependency wiring, exports/commands,
JSON/binary HTTP and typed client behavior plus existing readiness consumers.
A fresh session is recommended despite reorientation cost because the service
and preview contracts, public scenario proofs and exact later owners are now
durable. Required context is scoped by file/section, avoiding wholesale evidence
history and premature mounted-UI implementation. User chose fresh-session handoff.

Latest source behavior verification remains 124 affected files / 1601 passing
tests, plus the full-run outcomes and isolated UI pass under Task 4.6. Since that
verification, only five producer test budgets and the caption UI status/overall
wait budgets changed; the exact six-case selection subsequently passed all six
original assertions. All changed test files are covered by that selection. Since
then edits are Markdown only. No redundant suite run is required for the handoff.
Build check remains `npm run build`; latest PASS predates timeout-only edits,
which have passing runtime proof. Full-suite rerun with the saved higher limits
remains 3.3/5.4; a targeted pass does not claim phase/full completion.

The predecessor is preserved above, including older binding invariants under
stable `phase-2-carried-contracts-after-45`. The new single current handoff carries
4.5/4.6 contracts and exact 4.2 scope, source-reader recursion hazard, registration
requirements, user continuation preference, test changes and proof limitations.
No task 4.2 tests/implementation have started. No ledger status, task progress,
operator project, source WAV/raw/editorial input or historical package changed.

Handoff validation — PASS: strict OpenSpec, diff whitespace, new current and
preserved predecessor file/anchor links, lossless predecessor comparison after
reversing link/marker relocation, one current Phase 2 marker, 19/30 checklist
agreement (4.6 complete, 4.2 pending), project index/local status counts and
relevant public preview/service/native-PCM contracts. Build command/provenance
and user-approved timeout edits are carried explicitly. Temporary replacement
was validated before promotion; no competing handoff remains. Session stops at
this incomplete task boundary; the new-session request can authorize 4.2.

## Task 4.2

2026-10-29. Resumed incomplete Phase 2 at 4.2 using the approved transport,
interfaces, execution order and task-by-task continuation rule. Branch matches;
the handoff's uncommitted-work note is historical (working tree was clean on
startup). No material contract changed. `handoff.md` is intentionally unchanged.
Classification: **behavior**; target completion level: **runtime capability**.
Only 4.2 is in scope; mounted controls and the full mounted loop remain 4.3/4.7,
setup/operator documentation 4.4, independent real-speech/provider/browser/package
acceptance Phase 3, and the Phase 2 full gate 3.3.

### Resume and public RED

Resume command:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts --maxWorkers=2`
— PASS, **24 files / 942 tests**; supplemental `/tmp/numeric-42-resume.log`.
Schema: `spec-driven`. Project index: **2 Open / 5 In progress / 3 Deferred /
45 Closed**, local **6 In progress**. Shared schema remains
`/home/miika/project-skills/.claude/shared/ledger-schema.md`. PIL-45/48/49/54/55
and reciprocal local links were inspected; no declared blocked-by change or
consumed unrelated deferral.

Initial coherent family: real operation reachability, revision/history/restart,
typed malformed/missing/conflict/domain/unavailable results, original WAV binary
preview, legacy listening choice/cache-refresh/revoke, and current readiness.
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts --maxWorkers=2`
— public RED, **3 failed**, all at the missing typed-client operation; no correct
code was disabled. Supplemental `/tmp/numeric-42-red.log`. First implementation
passed those three cases. Further acceptance cases cover explicit new-synthesis
invalidation/regeneration, real loopback HTTP/CORS/binary transport, request
cancellation, malformed DELETE and corrupted storage/registration.

A separate command-adapter RED used the same file with
`-t 'missing command adapters'` — **1 failed / 5 deselected**, because an absent
adapter threw instead of returning typed unavailable. Supplemental
`/tmp/numeric-42-command-red.log`. Commands now reject absent adapters and unknown
operations with typed blocked results.

### Runtime contracts and acceptance map

- `src/narration/numeric-speech-runtime.ts` constructs the real source reader,
  current registered-original-audio reader, preview adapter and choice service.
  Source reads use approved editorial identities, committed narration barriers,
  reusable raw alignment and the existing numeric-policy original-support engine.
  `prepareTimelineAcousticReferenceInputs` extracts the existing grouping boundary
  in `src/timeline/timeline-acoustic-reference-groups.ts`; reference resolution
  still delegates to the same resolver. Source reads do not call numeric-dependent
  caption/timeline readiness, include service-owned choices or infer timing.
- Original audio requires the exact segment registration, stage/type/path and its
  recorded registration identity, independently verified raw WAV hash and current
  raw support. Existing workspace registration hashes UTF-8-decoded contents;
  this legacy contract remains distinct from WAV byte hashes. Both hashes are
  streamed with a bounded buffer and the existing 256 MiB source limit. Native
  preview constraints and all acoustic/cut thresholds are unchanged.
- The normalized current reader uses a bracketing activation/document-absence
  check when no pronunciation document exists, avoiding full support reconstruction
  for ordinary readiness. Present documents still use the real source-checked
  service. Empty snapshots no longer force numeric reconciliation for ordinary
  text; actual numeric content/authority/plans still select current policy.
- `src/backend/start.ts` constructs and injects the real reader into narration
  preflight/readiness, source timing and timeline/pacing; existing package/render
  upstream readers consume that timeline. The standalone
  `src/entrypoint/render-package-visual-command.ts` also constructs this reader
  for its timing/timeline consumers rather than bypassing saved decisions.
- `src/backend/numeric-speech-routes.ts` registers GET/POST/JSON-body DELETE
  `/api/projects/:projectId/narration/numeric-speech`, and GET `/preview` accepting
  only expressionId/binding. HTTP maps invalid input to 400, missing ownership
  to 404, stale source/revision to 409, unavailable runtime/storage to 503;
  semantic domain blocks remain typed 200. Parser failures are typed JSON.
  URL project ownership cannot be overridden by JSON. Missing adapters never save.
- Preview returns bounded `audio/wav` plus `x-numeric-preview` identity metadata,
  no-store, disconnect cancellation and typed JSON failures. Default CORS exposes
  the metadata header. `src/frontend/api-client.ts` has typed read/set/revoke and
  binary preview methods, JSON DELETE, AbortSignal propagation and exact returned
  expression/binding checks. Shared request/result aliases live in
  `src/shared/numeric-speech-contracts.ts` and `src/shared/index.ts`.
- `src/entrypoint/numeric-speech-command.ts` exports `runNumericSpeechCommand` with
  read/set/revoke/preview; it uses the real injected service, reports blocked
  operations as `ok: false`, and invokes no model. `src/index.ts` exports the
  service, runtime, commands, preview factory and their request/result types.
- `numeric-operations.test.ts`: client and all four public commands persist real
  revisions/history across reconstructed startup; new-synthesis save preserves
  active/audio bytes, stales narration/timeline and requires explicit generation;
  legacy digit-only audio gets a real bounded preview, saves separate listening
  choices, survives restart and refreshes cached captions with unchanged raw/WAVs
  and unchanged TTS/recognition counters; revoke blocks current production.
  Registered-identity tampering rejects preview. Real loopback HTTP verifies
  startup, save, JSON/CORS, client abort and WAV delivery. These are synthetic
  external audio/alignment fixtures with real filesystem/domain/runtime/transport,
  not claims of real speech listening, browser UI or live-provider acceptance.

### Verification and corrections

Final operation command (outside sandbox):
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts --maxWorkers=2`
— PASS, **1 file / 6 tests**, 40.92 s;
supplemental `/tmp/numeric-42-operations-verified.log`.
Real loopback binds `127.0.0.1` on an ephemeral port in an owned `/tmp` project;
the server and fixture are closed/removed in `finally`. HTTP 200/400/404/409/503,
ready/saved/revoked/blocked discriminants, current metadata and RIFF bytes are
asserted. No repository project/audio/raw/package was changed.

The first affected run inside the sandbox was not a valid command-environment
gate: even `node -e 'require("node:child_process").execFile(process.execPath,["-e","console.log(123)"],{env:{PATH:process.env.PATH}},(e,o,r)=>console.log({e,o,r}))'`
returned empty child stdout; the exact probe outside the sandbox returned
`o: '123\n'`. Command/worker suites were rerun outside as required. A diagnostic
initially imported backend/start without NODE_ENV=test, triggering its normal
server startup; it was interrupted and corrected to the existing test environment.
No smoke project or tracked app-runtime artifacts were created in the repository.

That run also exposed a real nonnumeric regression: any injected empty snapshot
selected reconciliation algorithm 4 and lost legacy presentation warnings. The
selection now requires actual numeric content/plans/choices/evidence. Focused
refresh-route, source-runtime and initial operations then passed **3 files /
7 tests** (`/tmp/numeric-42-compat.log`). No legacy assertions were changed.
Additional validation caught the distinct workspace text-hash versus raw audio
identity convention; the source adapter now validates each under its own contract.
A malformed-revoke test initially serialized away its invalid fields, producing
a valid stale request (409); retaining the actual extra fields now proves 400.
No timeout or existing acceptance assertion was relaxed.

An intermediate affected run outside the sandbox (before the final source/hash,
command and test corrections) ended **129 files passed / 7 failed / 2 opt-in
skipped; 1694 tests passed / 20 failed / 4 opt-in skipped**, 475.57 s;
`/tmp/numeric-42-affected-final.log` is historical, not a final gate. Failures were
package/producer timeouts, one mounted history wait and the corrected malformed
revoke expectation. No unrelated time limits changed. Broader final results are
recorded below after the current run completes.

### Integration delta

ICL-1/2/3/5/6 and PIL-45/49/48/54/55 progress current default reader/startup,
command/HTTP/client and readiness integration; ICL-6/PIL-55 retain mounted controls
4.3/4.7 and independent 5.6 acceptance, ICL-3 retains presentation, ICL-1/2/5
retain independent Phase 3 audio/provider/package acceptance. All statuses remain
In progress; no Closed/Deferred transition. No new credential/model/provider,
environment variable, network service, port setting, schema or download was added.
Contained writable project storage and existing PCM/provider/alignment tooling are
existing dependencies; operator setup/family documentation remains ICL-4 task 4.4,
complete phase resweep/gate 3.3 and independent final closure 5.4.

### Task 4.2 final regression and completion

`npm test -- --maxWorkers=2` outside sandbox — **FAIL overall**, **402 files
passed / 2 failed / 6 opt-in skipped; 2913 tests passed / 5 failed / 8 opt-in
skipped**, 551.91 s; supplemental `/tmp/numeric-42-full.log`. All **20 numeric
files / 891 tests** passed, including the six real-operation tests. The other
caption/source-span/mounted/narration/pacing/package/image and command assertions
passed except the five timeout cases below. This is not a clean full/phase gate.

Failures, each at its unchanged 5000 ms test limit:
- `production-visual-producer.test.ts`: unknown requirements/malformed declaration;
  changed expected ledger.
- `render-package-visual-command.test.ts`: unsupported operation/escaped paths;
  active producer lock; absent runtime/command/project setup.

Exact diagnostic selection, outside sandbox:
`./node_modules/.bin/vitest run tests/23_repair-render-package-input-preparation/production-visual-producer.test.ts tests/23_repair-render-package-input-preparation/render-package-visual-command.test.ts -t 'unknown requirements|expected ledger|unsupported operation|active producer lock|absent runtime/command/project' --maxWorkers=2`

The exact selection passed **2 files / 5 selected tests**, 23 unrelated cases
deselected, both in an isolated committed-HEAD copy at `/tmp/numeric-42-baseline`
and in the current workspace, sequentially after the full run. Baseline:
10.74 s (`/tmp/numeric-42-baseline-five.log`), individual 3734/2915/3796/3133/2885 ms.
Current: 10.52 s (`/tmp/numeric-42-current-five.log`), individual
3616/2854/3612/3114/2888 ms. These results establish passing original assertions
and comparable isolated timings; they do **not** reproduce the full-run failure
on the baseline or prove the change has no effect under suite contention.
No budgets/assertions/skips were changed. ICL-4 retains an unresolved full-run
resource/timing gate at **3.3/5.4**. The five specific earlier timeout-budget fixes
from the prior session remain unchanged and passed in this full run.

Post-suite `npm run build` — PASS (`/tmp/numeric-42-build-postsuite.log`);
`openspec validate resolve-numeric-acoustic-references --strict` — PASS;
`git diff --check` — PASS. All five linked PIL statuses and ten new task-evidence
links resolve. Index counts remain **2 Open / 5 In progress / 3 Deferred /
45 Closed**; local **6 In progress**. No Closed/Deferred transition and no
whole-change, phase, mounted UI, real-speech/listening or live-provider claim.

Task **4.2** is verified at **runtime capability** level against its public
operation/startup/restart/failure/cached-recovery acceptance and passing existing
functional regressions, with the exact full-run timing limitation above carried
to its gate owner. Checkbox complete: **20/30 overall**, **Phase 2 9/13**.
Next task is **4.3**, requiring the user's recorded continuation choice.
No 4.3 implementation/tests began, no phase handoff was written or replaced,
and no original operator project/audio/raw/package was modified. All new socket
fixtures are disposable and closed/removed; baseline/debug/log artifacts remain
only under `/tmp` for inspection.


## Superseded handoff after task 4.6 before task 4.2

Historical predecessor: incomplete Phase 2 stop after 4.6. All original content
is retained below, with markers retired and relative Markdown links rebased
from the change root to this evidence directory. Original SHA-256: `ae30e477dcb102048b82620951a6e9aeb85ef98a447f853246b9b9009d5e3196`. It does not select the current resume task.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 requested task handoff after 4.6 — INCOMPLETE
> User-selected stop within Section 4. Resume the same phase; no section/phase completion is claimed.

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User explicitly requested a fresh-session handoff after 4.6 and the
six-test timeout follow-up. [Assessment](phase-2.md#task-46-requested-next-session-handoff).
**Progress:** **19/30 overall** · Phase 2 Sections 3–4: **8/13 complete**, 5 pending.
**Last completed task:** **4.6 — contained registered-WAV pronunciation preview**.
**Next task:** **4.2 — real default startup, public exports/commands, HTTP/client and readiness integration**.
**Remaining approved order:** **4.2 → 4.3 → 4.4 → 4.7 → 3.3 Phase 2 gate**.
Do not run 3.3 first merely because it is the first unchecked item.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` — latest PASS after 4.6 source changes, before
later timeout-only test edits; [proof](phase-2.md#full-regression-result-and-completion).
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

- [numeric-speech-service.ts](../../../../src/narration/numeric-speech-service.ts)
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

- [numeric-pronunciation-preview.ts](../../../../src/narration/numeric-pronunciation-preview.ts)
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
- [pcm-wave.ts](../../../../src/filesystem/pcm-wave.ts) extracts the existing native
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
[Phase 2 carried contracts](phase-2.md#phase-2-carried-contracts-after-45).
It retains exact plan/audio/provider and schema/algorithm versions, transaction
barriers, raw/caption/group identities, immutable history, numeric issue recovery,
counterpart fix and empty automatic-candidate eligibility. Its final statement
that preview is pending is superseded by the implemented 4.6 contracts above;
default wiring/UI remain pending. Do not load the entire archived handoff/history.

## Required context for 4.2

- Complete [tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md)
  and all four capability specs: [numeric](../specs/numeric-speech-normalization/spec.md),
  [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md),
  [shell](../specs/local-frontend-backend-shell/spec.md).
- [Contract inventory](../contract-inventory.md#phase-2-transport-and-side-effect-contract)
  for transport/status/side effects; [planning audit](../planning-audit.md) for named
  ownership/dependency surface; [Phase 2 approval](phase-2.md#resume-audit-and-proposed-interface),
  [approved order](phase-2.md#section-4-ordering-approval),
  [continuation preference](phase-2.md#continuation-and-handoff-clarification).
- Complete service/preview source and their tests:
  `src/narration/numeric-speech-service.ts`, `numeric-pronunciation-preview.ts`,
  `tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts`,
  `numeric-pronunciation-preview.test.ts`. Read their exact source/preview/persistence
  contracts before constructing default adapters.
- Shared contract modules as consumed: `src/narration/numeric-speech-current.ts`,
  `numeric-speech-plan.ts`, `narration-activation.ts`;
  `src/timeline/numeric-acoustic-references.ts`, `timeline-acoustic-reference-groups.ts`;
  `src/shared/numeric-speech-issues.ts`, and the earlier carried contracts above.
- [Local ledger](../integration-ledger.md), [project active index](../../../../planning/integration-ledger.md)
  and relevant PIL-45/48/49/54/55 blocks. [Project archive](../../../../planning/integration-ledger-closed.md)
  only for relevant historical evidence. Shared schema remains
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting verification and timeout changes

- [4.5 proof](phase-2.md#task-45): public persistence RED/GREEN,
  39 cases, journals/history/restart and exact normalized reader contracts.
- [4.6 proof](phase-2.md#task-46): public RED/GREEN and 32 preview cases,
  exact source/binding/containment/range/cancellation/save and native WAV/FFprobe proof.
- [Latest affected suite](phase-2.md#task-verification): **124 files / 1601
  passed**, one existing opt-in file/two tests skipped. Build/strict OpenSpec/diff pass.
- [Full run before timeout changes](phase-2.md#full-regression-result-and-completion):
  **400 files / 2906 tests passed; 3 files / 6 failed; 6 files / 8 opt-in skipped**.
  Five visual-producer cases exceeded their former 5 s limit; one caption UI
  status wait failed (also passed unchanged alone). This was not a clean gate.
- [User-requested persistent timeout fix](phase-2.md#user-requested-timeout-recheck):
  **all six former failures now pass**, 3 files, 23 unrelated cases deselected,
  unchanged assertions. Five producer per-test limits are **30 s** in the two
  `tests/23_repair-render-package-input-preparation/` producer/command files.
  Caption recovery `findByText` status waits are **10 s**, whole test **60 s** in
  `tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx`.
  These are saved local test limits, not a CLI override/global config. Preserve them.
  Three passing producer durations exceeded 5 s (6160/6107/5352 ms).
  **Full suite was not rerun after this change**, as the user requested only six
  tests. Do not claim it is green; 3.3/5.4 owns the next complete gate.
- [4.1 proof](phase-2.md#task-41): actual-source numeric issues and existing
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
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->


## Task 4.2 requested session handoff

The user explicitly declined starting 4.3 and requested a handoff after verified
4.2. This is a user-requested stop inside Section 4, not section/phase completion.
Progress remains 20/30 overall and Phase 2 9/13; next task 4.3, then 4.4/4.7/3.3.
The approved contracts, six real-operation cases, complete code/ledger state and
exact full-suite limitation are durable in Task 4.2 evidence. A fresh session is
appropriate for the mounted UI's separate draft/action/audio/project lifecycle.
No 4.3 test, interface change or implementation was started.

No source/test file changed after the completed-task full run, targeted five-case
recheck and build. This handoff-only operation checks Markdown links/anchors,
branch/task/phase counts, ledger status/link agreement, retired markers, preserved
history, `git diff --check` and strict OpenSpec validation. No redundant media or
full-suite run is needed for documentation-only handoff changes. The new handoff
carries `npm run build` unchanged, the exact resume selection and all incomplete
owners, including the five unresolved full-run timing failures at 3.3/5.4.

Handoff checks PASS: 24 current-handoff Markdown file/anchor links and 27 preserved-predecessor links resolve; one current incomplete-phase marker, no active evidence markers, 20/30 overall and 9/13 phase counts, all five reciprocal PIL statuses and six local In progress records agree. Strict OpenSpec validation and diff whitespace checks pass.


## Task 4.3 resume and proposed read projection

2026-10-30. Resumed incomplete Phase 2 on the matching branch, with a clean
working tree and 20/30 tasks checked (Phase 2: 9/13). Next authorized task is
4.3, followed by 4.4 → 4.7 → 3.3; task-by-task continuation and the rule against
unsolicited handoff replacement remain binding. The old handoff's uncommitted
workspace description is historical: those changes are present in committed code.
Build decision remains `npm run build`; no new phase gate is claimed.

Resume verification:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts --maxWorkers=2`
— PASS, **25 files / 948 tests**, exit 0, after approved execution outside the
sandbox. Initial sandbox execution denied the real loopback socket with
`listen EPERM: operation not permitted 127.0.0.1`; this was an infrastructure
failure, not accepted operation proof. Supplemental passing log:
`/tmp/numeric-resume-unsandboxed.log`.

Schema source: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project active/index `planning/integration-ledger.md`: 2 Open / 5 In progress /
3 Deferred / 45 Closed; archive `planning/integration-ledger-closed.md`.
Local `integration-ledger.md`: six In progress records. Relevant reciprocal
PIL-45/48/49/54/55 ownership remains unchanged; no declared blocked-by change.
No new dependency, closure or deferral. ICL-3/PIL-48 and ICL-6/PIL-55 retain
4.3 mounted controls and 4.7/Phase 3 acceptance ownership.

**Finding:** `NumericSpeechReadState.expressions` currently supplies parsed
readings, or a `choice-required` expression containing only interpretation
objects. It supplies no readings for those interpretations. `plans[segmentId]`
has full display/spoken text only when resolved; blocked plans contain issues
only. Thus an ambiguous currency/date segment cannot supply the required
surrounding display context and eligible interpreted spoken alternatives from
this read response alone. `parseNumericSpeech` imports `hashText` from
`manifest-serialization.ts`, which imports `node:crypto`; importing the current
parser into the browser is not a ready browser solution. No mounted control,
behavior test, production interface or numeric policy has been changed.

**Proposed additive contract — awaiting approval:** extend each read-state
expression entry with `displayText: string` (the approved complete segment
text) and `interpretationOptions`, a readonly array of
`{ interpretation: Omit<NumericInterpretation, "range">; expression: NumericExpression }`.
For a choice-required expression, the service reparses the complete original
segment with each already eligible interpretation at the exact original range,
then returns the matching occurrence. Parsed results supply existing reading
IDs, wording, default and reasons; unsupported interpreted results remain
explicit and unselectable. Other expression statuses return an empty array.
No client-generated IDs or second numeric grammar. Preserve original occurrence
ID/range and mode-specific bindings. These are derived read projections, not
persisted fields; document schema/policy versions and mutation payloads stay
unchanged. The server continues to validate reading/custom text and semantics
on set. Commands/HTTP/client inherit the same additive service result with no
new route, model, provider or configuration dependency.

On approval, task 4.3 is a **behavior** task targeting **runtime capability**:
begin public service/mounted Narration RED for interpreted choices and the
new/existing-audio pronunciation controls, then implement only this task.
Acceptance includes display versus speech, selection/custom validation,
draft/saved/stale/revoked state, server validation errors, listening-gated save,
fresh revoke binding, object-URL disposal/cancellation, obsolete project/read/
mutation/preview guards, keyboard/narrow presentation and actual next steps.
Use `tests/32_resolve-numeric-acoustic-references/`. Later 4.7/Phase 3 owners
retain their independent full-loop/browser/listening acceptance. This section
is an investigation/proposed artifact update, not task completion or a handoff.

## User-requested Vitest default timeout

2026-10-29. After the requested 4.2 handoff, the user asked to increase the
Vitest default because of recurring full-run timeouts. This is a configuration
adjustment, not authorization to begin 4.3. `vitest.config.ts` now sets a shared
`defaultTestTimeout = 30_000` at the root and explicitly in both Node/frontend
projects. Explicit per-test limits (including 60/120 s) remain effective; hook,
UI polling and Playwright settings are unchanged. No assertions or tests changed.

Resolved-config verification used `createVitest("test", { config:
"vitest.config.ts", watch: false })` from the installed `vitest/node` API, checked
`ctx.config.testTimeout` and each `ctx.projects[].config.testTimeout`, and closed
the context in `finally`. PASS: root 30000; Node 30000; frontend 30000. This
confirms actual project defaults rather than assuming root inheritance.

Exact affected command, outside sandbox and without a CLI timeout override:
`./node_modules/.bin/vitest run tests/23_repair-render-package-input-preparation/production-visual-producer.test.ts tests/23_repair-render-package-input-preparation/render-package-visual-command.test.ts -t 'unknown requirements|expected ledger|unsupported operation|active producer lock|absent runtime/command/project' --maxWorkers=2`
— PASS, **2 files / 5 selected tests**, 23 unrelated cases deselected, 10.31 s;
supplemental `/tmp/vitest-default-timeout-recheck.log`. All original assertions
remain. Individual durations: 3496/2770/3470/3025/2911 ms. These cases now inherit
the 30 s repository default; the targeted run does not establish a clean full
suite under the new setting. Task 3.3/5.4 retains that full gate. Progress stays
20/30, Phase 2 9/13; next task remains 4.3. No new handoff or implementation task
was started. The existing requested handoff receives this factual configuration
update so its old five-second-default statement does not mislead the next session.


## Task 4.3

2026-10-30. User approved the concrete additive read projection with `sure`.
This approves the [proposed interface](#task-43-resume-and-proposed-read-projection)
and implementation of 4.3 only; prior phase interfaces, execution order and
one-task continuation checkpoints remain binding. Classification: **behavior**;
completion level: **runtime capability**. Phase 2 Sections 3–4 remains in scope.

### Contract and public RED

`NumericSpeechReadState.expressions` now includes approved complete `displayText`
and derived `interpretationOptions` exactly as approved. The service reparses
original segment/range through the existing authority; interpreted expressions
retain occurrence IDs and expose existing finite readings or explicit unsupported
interpretations. Nothing new is persisted and mutation/route/schema/policy
identities are unchanged. The browser imports these shapes as types only.

Public REDs:
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts -t 'projects original display' --maxWorkers=2`
  — FAIL: public read returned undefined display context. After implementation,
  the complete file passes 40 tests. One expectation was corrected to accept
  both existing valid money readings; no numeric policy was changed.
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-controls.test.tsx -t 'mounts spoken previews' --maxWorkers=2`
  — FAIL: both ready and blocked Narration lacked the Numeric pronunciation
  region. The coherent UI family covers review, listening, mutations and races.
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-controls.test.tsx -t 'holds further mutations' --maxWorkers=2`
  — FAIL: a second mutation was enabled before the successful save's workflow
  refresh finished. This reproduced a real browser failure (below); the controls
  now hold further writes until refresh settles, while preserving committed
  success and any newer wording draft.

### Acceptance-to-proof map

- Ready and blocked Narration mount the same panel before synthesis. Source
  text/ranges stay visible beside spoken wording and selection reasons. Year
  and percentage previews, supported alternatives, custom words and explicit
  currency/date choices are tested through mounted App. Unsupported content
  retains ordinary correction guidance; impossible interpreted dates are
  disabled. Custom digit readings retain their selected interpretation.
- Save sends exact expression/binding/revision/mode and one reading or custom
  entry. Server semantic errors retain the draft and show remediation. Saved,
  stale and revoked decisions remain visible, including orphaned decisions;
  revoke uses the fresh decision-specific revoke binding and a reason. Existing
  immutable history is inspectable. Neither action invokes generation.
- Existing-audio mode requires loaded bound original audio, browser playback
  completion and explicit confirmation for the current wording. Missing support,
  stale source and playback failure cannot permit a blind save. UI owns and
  disposes object URLs on replacement, purpose/source change and unmount, aborts
  obsolete requests and checks returned preview expression/binding.
- Mounted tests cover obsolete project read/save/preview responses, new source
  bindings, newest-read ordering, preserved newer drafts during saves/reloads,
  stale-revision recovery and the save/workflow-refresh race. Keyboard selection
  and standard labelled controls are covered; browser narrow layout has no panel
  overflow. Source-bound keys replace obsolete forms/previews.
- Mutation responses give explicit affected-segment regeneration versus cached
  source-caption refresh guidance and refresh actual stage/workflow state. No
  saved pronunciation is presented as safe-cut/timeline/package success.

Public surfaces: `src/narration/numeric-speech-service.ts` read-state projection
(and inherited shared/client aliases), mounted `src/frontend/App.tsx` ready and
blocked Narration branches. `src/frontend/numeric-speech-panel.tsx` owns UI
lifecycle/drafts only; `styles.css` contains bounded form/media widths and touch
sizes. No browser numeric parser, new route, environment variable, credential,
model, port setting or dependency was introduced.

### Verification

Final affected regression command:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/13_production-narration-timeline/narration-operator-workflow.test.tsx tests/08_local-frontend-backend-shell tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts --maxWorkers=2`
— **PASS, 30 files / 1007 tests**, including all 18 mounted pronunciation tests
and all 40 persistence tests. Approved outside-sandbox execution permits the
existing real loopback test. Supplemental log `/tmp/numeric-43-final-focused.log`.

`npm run build:shell` — **PASS**, including `npm run build` (`tsc --noEmit`) and
Vite production bundle, 53 modules. The final import cleanup is type-only.
Supplemental log `/tmp/numeric-43-final-build.log`.
`openspec validate resolve-numeric-acoustic-references --strict` — **PASS**.
`git diff --check` — **PASS**.
No full-suite or Phase 2 gate claim: 3.3 retains that owner.

Runtime smoke command:
`env NODE_ENV=test ./node_modules/.bin/tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-43-browser-smoke.mts`
— **PASS, exit 0**, Chrome via Playwright, real default dependency construction,
Fastify HTTP routes, Vite client and mounted App. Browser exercises new-synthesis
save/revoke and existing-audio load/play/confirm/save; all ten numeric API
responses were 200 (GET/POST/DELETE/preview). Browser page errors: zero.
Desktop 1440×900 and narrow 390×844 controls are visible and the panel has no
horizontal overflow. Original WAV preview plays natively before confirmation
unlocks; the saved retrospective choice gives cached-refresh guidance. Generation
and alignment counters do not change during pronunciation operations. Synthetic
fixture setup explicitly generates audio/alignment between the two review modes;
this is playback/UI proof, not independent listening or live-provider acceptance.
[Reproducible harness](task-43-browser-smoke.mts),
[final response/check summary](task-43-browser-result.json).
Screenshots inspected: `/tmp/numeric43-desktop.png`, `/tmp/numeric43-narrow.png`,
`/tmp/numeric43-recording-form.png`. These are supplemental temporary artifacts.

Browser investigation/corrections:
- Earlier browser save→revoke overlapped save's workflow refresh, cancelling
  revoke and yielding a source-unavailable 503 while its server mutation was
  active. The public mounted RED above proves the fix. The final harness waits
  for refresh completion before subsequent actions. An intermediate fixture
  generation also overlapped a pending read; explicit setup synchronization
  removes that artificial overlap. Final smoke contains no 503.
- The first standalone harness omitted NODE_ENV=test, causing the imported
  existing startup module to also open its default development listener and
  keep the process alive. A later invocation encountered EADDRINUSE on 5174.
  Stopped the owned harness session; corrected the invocation and added a
  fail-fast guard before fixture construction. Final harness uses ephemeral
  servers and /tmp fixture storage and exits naturally after closing Chrome,
  Vite and Fastify and deleting the fixture root. No startup behavior was changed.
- Initial UI checks needed explicit loading waits, exact query corrections and
  literal response typing; production build now passes without suppressions.

### Integration and completion

ICL-3/PIL-48 and ICL-6/PIL-55 gain mounted presentation/preview/decision evidence;
all statuses remain In progress. Project counts remain 2 Open / 5 In progress /
3 Deferred / 45 Closed; local six In progress. Numeric setup/documentation and
first-use failures remain **4.4**, full operation-loop coverage **4.7**, Phase 2
focused/full suite/build/audit gate **3.3**, independent real speech/provider/
listening/browser/package acceptance **5.1–5.6**. Sibling cut review and acoustic
confidence calibration remain separately owned. No new closure obligation or
Closed/Deferred transition; existing records own the complete path. No new
configuration dependency. Original operator projects and historical outputs are
unchanged; smoke roots are disposable and removed.

Task **4.3 complete**. Progress **21/30 overall**, Phase 2 **10/13**. Next task
**4.4**, only after the user's continuation decision. `handoff.md` is intentionally
unchanged under the user's instruction; this evidence/checklist records the
newer completed-task state, not a new handoff.


## Task 4.4

2026-10-30. The user said `continue` after verified 4.3, authorizing 4.4 only.
Classification: **mechanical** — update operator/setup documentation and verify
existing public behavior without changing production code. Completion level:
**not runtime-facing** (this task changes documentation, not runtime wiring).
RED skipped because a failing new behavior test would not prove the accuracy of
these document edits. If classification were wrong, the existing parser/plan/
provider/worker/storage checks below and the direct first-use probes would expose
an unsupported claim or behavior change. No test was added or altered in 4.4.

### Documentation and acceptance map

- [Numeric speech guide](../../../../docs/numeric-speech.md): all eight complete
  expression families, positive examples, exact limits/defaults and protected
  meaning; explicit currency/date interpretation and bounded year/digit
  alternatives; custom validation; new-synthesis request/provenance versus
  historical listening confirmation; draft/saved/stale/revoked states; exact
  review/save/revoke/reload controls and current regeneration/cached-refresh
  next steps. Documents original-support/PCM preview limits, empty automatic
  historical eligibility, unchanged cut authority and version/history migration.
  Removed obsolete statements that persistence and mounted UI are pending.
- [First-use checks](../../../../docs/narration-runtime.md#numeric-speech-first-use-checks):
  discoverable commands and actionable recovery for Python/packages/ONNX, pinned
  model/cache identity, FFmpeg/FFprobe, source previews, revision/policy and
  permissions/storage/journals. Explicitly documents the broad worker tool-failure
  message instead of claiming tool-specific diagnoses. Links numeric review
  before normal narration generation. No new setting/provider/dependency.
- README Further reading now links the numeric guide. Complete local Markdown
  file/anchor checks for README and both guides passed, including their existing
  links. Current family behavior is protected by the selected public suites.

### Existing checks

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-parser.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readings.test.ts tests/32_resolve-numeric-acoustic-references/numeric-plan.test.ts tests/32_resolve-numeric-acoustic-references/candidate-policy.test.ts tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts tests/32_resolve-numeric-acoustic-references/numeric-pronunciation-preview.test.ts tests/32_resolve-numeric-acoustic-references/narration-activation.test.ts tests/13_production-narration-timeline/narration-runtime-verification.test.ts tests/13_production-narration-timeline/production-provider-startup.test.ts tests/13_production-narration-timeline/provider-production-selection.test.ts tests/13_production-narration-timeline/media-inspector.test.ts tests/13_production-narration-timeline/narration-process-protocol.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-startup.test.ts tests/29_add-natural-scene-pauses/pacing-media.test.ts --maxWorkers=2`
— **PASS, 15 files / 531 tests**, exit 0; log `/tmp/numeric-44-checks.log`.
This includes malformed/oversized/missing preview support, unknown/tampered
policy/history, actual unwritable narration storage with prior-byte preservation,
interrupted activation recovery, missing independent media inspection/FFprobe,
model identity rejection before execution, unavailable worker/cache storage and
normal-startup missing-model recovery after restart. These are existing tests,
not new acceptance or cut-confidence thresholds.

### Direct offline first-use probes

`./node_modules/.bin/tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-44-runtime-probe.mts`
— **PASS, nine scenarios**, exit 0. [Harness](task-44-runtime-probe.mts),
[exact results](task-44-runtime-results.json).
Initial sandbox invocation was denied at tsx's local IPC pipe (`listen EPERM`)
before application execution; approved outside-sandbox execution ran the same
probe. No failure was treated as a passing command result.

The harness uses real public provider/verifier/process boundaries, an unchanged
installed pinned model, synthetic source WAV and disposable `/tmp` project/output
folders. It makes no source-project or model-cache writes and deletes its fixture
in finally. Failure injection is only at external process/import/PATH boundaries;
it does not mock application modules or modify the installed environment.

| Scenario | Observed result and proof |
| --- | --- |
| Missing model directory | `blocked / pacing-tool-unavailable`, setup helper guidance, zero worker launches |
| Altered model bytes in a disposable directory | Same block with invalid-identity guidance, zero worker launches |
| Missing acoustic Python executable | Real failed process launch maps to `pacing-tool-unavailable` with pinned setup guidance |
| Unavailable ONNX Runtime import | A process-local import blocker prevents ONNX import in the unchanged worker; failure maps to `pacing-tool-unavailable`, no fallback/download |
| Missing FFmpeg on worker PATH | Real pinned worker reaches its PCM conversion call; observing wrapper confirms FileNotFoundError for ffmpeg. Adapter returns `pacing-tool-unavailable`; source WAV bytes and owned temporary cleanup verified |
| Missing Python for offline narration verifier | `blocked / narration-python-missing`, uv sync remediation and setup-document pointer |
| Empty asset cache and missing FFprobe | Missing Kokoro/voice/alignment plus `ffprobe-missing`; every issue has remediation/setup document. Empty cache remains empty |
| Unusable FFprobe executable | Real nonzero `ffprobe -version` maps to `ffprobe-missing` with repair guidance |
| Missing pinned packages | Running Python with site packages disabled produces `narration-package-missing` (including ONNX) and language-tooling recovery; no installation occurs |

Worker Python/ONNX/FFmpeg failures share broad tool messages; they are not
independent unsafe-cut results or a diagnosis of a particular missing package.
The documentation now names the explicit version/PATH/cache checks needed to
resolve each. No runtime behavior was changed or widened. Invalid cached runtime
identity and unreadable storage are additionally covered by the existing suites.

Installed baseline, using only direct offline commands:
- `runtime/narration/.venv/bin/python -B scripts/verify_narration_runtime.py --json`
  — **usable**, exit 0, `offline: true`, zero issues;
  [exact baseline](task-44-installed-runtime.json).
- `runtime/narration/.venv/bin/python -B -c 'import platform, numpy, onnxruntime; print(platform.python_version(), numpy.__version__, onnxruntime.__version__)'`
  — `3.12.13 2.2.6 1.27.0`, exit 0.
- `ffmpeg -version` and `ffprobe -version` — both
  `4.4.2-0ubuntu0.22.04.1`, exit 0. Only first output lines were displayed.

No uv sync, setup download, TTS, recognition, model-selection switch or
real-audio inference was run for this task. Model/runtime paths remain local
configuration; artifacts bind portable policy/model identities. Real-speech
acceptance remains Phase 3. Build continuity is still `npm run build` at 3.3;
a fresh build is unnecessary for documentation-only 4.4 (4.3's production build
is recorded above). `openspec validate resolve-numeric-acoustic-references --strict`
and `git diff --check` pass; local documentation links/anchors pass.

### Ledger and task state

ICL-4 gains current operator/setup documentation and actual first-use proof.
ICL-3/PIL-48 and ICL-6/PIL-55 retain full-loop 4.7 and independent Phase 3
acceptance ownership. No new obligation, dependency, Closed or Deferred
transition. Project remains 2 Open / 5 In progress / 3 Deferred / 45 Closed;
local six In progress. ICL-4's remaining clean full-suite/build/audit owner is
**3.3**, final configuration/ownership resweep **5.4**, and independent pinned
worker speech/cut proof **5.3**. Other existing integration owners are unchanged.

Task **4.4 complete**. Progress **22/30 overall**, Phase 2 **11/13**. Next task
**4.7**, then **3.3**; no later task started. Ask for continuation. `handoff.md`
remains unchanged under the user's explicit handoff preference.


## Task 4.4 requested next-session handoff

2026-10-30. After 4.4, the user reported roughly 270K context used and asked
whether 4.7 should use this session. Recommended a fresh session because 4.7
must verify the complete service/command/default-startup/HTTP/client/mounted UI
loop, races/cancellation and absence of implicit model calls; it is not a small
finishing check. Existing contracts, exact checks, browser/dependency harnesses
and durable evidence make transfer recoverable. User explicitly replied:
`Ok update the handoffs`. This authorizes replacing the current handoff and
stopping; it does not authorize beginning 4.7 or claiming phase completion.

Boundary: requested stop within Section 4, not a completed section/phase. Progress
22/30 overall, Phase 2 11/13; 4.7 then 3.3 remain before the Phase 2 gate. CLI apply
state `ready`, schema `spec-driven`, branch matches. Preserved all uncommitted
4.3/4.4 work and carried earlier code/test configuration. Exactly one active
handoff is selected from `handoff.md`; the previous complete after-4.2 handoff
is preserved below with local links rebased and historical markers.

No production/test changes followed task 4.4 verification. The smallest checks
for this handoff's Markdown/state edits are task/phase/CLI count reconciliation,
shared-ledger index/status/reciprocal-link checks, local file/anchor validation,
strict OpenSpec validation and diff whitespace validation. These pass. Existing
4.3 affected regression (30 files/1007 tests), production bundle/build and real
browser smoke plus 4.4 verification (15 files/531 tests, nine offline probes,
usable installed baseline) are carried as executed proof, not rerun or upgraded
to a clean full-suite gate. Resume reruns the exact affected regression before
4.7. Build decision remains `npm run build`; task 3.3 owns the clean full gate.

Project index: 2 Open / 5 In progress / 3 Deferred / 45 Closed. Local: six
In progress. Relevant numeric PIL-45/48/49/54/55 remain In progress with matching
local owners. No Closed/Deferred transition or new obligation. Unrelated project
deferrals are not consumed. Phase 3 has six pending tasks; its independent
real-speech/provider/listening/package acceptance remains unclaimed. No new
handoff outside this change and no operator project is modified.

<a id="superseded-handoff-after-42-before-43-44"></a>
## Superseded handoff after task 4.2 before tasks 4.3–4.4

Historical incomplete Phase 2 handoff, originally at 20/30 with next task 4.3.
Superseded by the user-requested after-4.4 handoff. Relative links are rebased
from the original change root to this evidence directory. Its former
uncommitted-work statements describe that older checkpoint, not current git state.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 requested task handoff after 4.2 — INCOMPLETE
> User-selected stop within Section 4. Resume this phase; no section/phase completion is claimed.

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User declined continuation after verified 4.2 and explicitly said
“no create the handoff”. [Checkpoint](../evidence/phase-2.md#task-42-requested-session-handoff).
**Progress:** **20/30 overall** · Phase 2 Sections 3–4: **9/13 complete**, 4 pending.
**Last completed task:** **4.2 — default startup, public commands, typed HTTP/client and readiness integration**.
**Next task:** **4.3 — mount Narration pronunciation controls**.
**Remaining approved order:** **4.3 → 4.4 → 4.7 → 3.3 Phase 2 gate**.
Do not start 3.3 merely because it is the first unchecked task. Phase 3 remains untouched.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` — PASS after the final 4.2 code/tests and full suite;
[exact proof](../evidence/phase-2.md#task-42-final-regression-and-completion).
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

- Complete [tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md)
  and capability specs: [numeric](../specs/numeric-speech-normalization/spec.md),
  [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md),
  [shell](../specs/local-frontend-backend-shell/spec.md).
- [Phase 2 interface approval](../evidence/phase-2.md#resume-audit-and-proposed-interface),
  [transport/side effects](../contract-inventory.md#phase-2-transport-and-side-effect-contract),
  [approved execution order](../evidence/phase-2.md#section-4-ordering-approval),
  [continuation/handoff rule](../evidence/phase-2.md#continuation-and-handoff-clarification).
- [Carried Phase 2 contracts](../evidence/phase-2.md#phase-2-carried-contracts-after-45):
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
- [Planning audit](../planning-audit.md), [local ledger](../integration-ledger.md),
  [project active index](../../../../planning/integration-ledger.md), relevant
  PIL-45/48/49/54/55 blocks; [archive](../../../../planning/integration-ledger-closed.md)
  only for needed historical proof. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence and verification limits

- [4.2 proof and contract/scenario map](../evidence/phase-2.md#task-42): public RED,
  source/registration/command/HTTP/client/startup wiring and six passing real-
  operation tests, including restart/cache refresh/revoke, real loopback WAV,
  malformed/unknown/stale/domain/storage failures and no implicit model calls.
- [4.2 final full result](../evidence/phase-2.md#task-42-final-regression-and-completion):
  **402 files / 2913 tests passed; 2 files / 5 tests failed; 6 files / 8 opt-in
  tests skipped**. All 20 numeric files / 891 tests passed. Five unchanged 5 s
  producer test limits timed out. All five subsequently passed unchanged on both
  isolated committed baseline and current code with comparable timings; this does
  **not** make the full run green or reproduce full-run baseline failure.
  ICL-4 tasks **3.3/5.4** retain clean-full-run resource/timing ownership. No limits,
  assertions or opt-in policies changed in 4.2. Build, strict OpenSpec and diff pass.
- [4.5 persistence proof](../evidence/phase-2.md#task-45) and
  [4.6 preview proof](../evidence/phase-2.md#task-46) retain immutable history,
  containment/native samples/support/revision/race/save/recovery guarantees.
- [Earlier timeout-budget fixes](../evidence/phase-2.md#user-requested-timeout-recheck):
  preserve the five 30 s producer budgets and caption waits 10 s/overall 60 s.
  Those exact earlier cases passed in the latest full run; the new five full-run
  timeout cases are different; the later user-requested default change below now
  gives them 30 s. The historical full-suite failure remains recorded.
- [Actual-source recovery](../evidence/phase-2.md#task-41) retains persisted issues,
  stage/workflow and independent unsafe-cut recovery. New mounted pronunciation
  controls/browser/listening and live-provider/Phase 3 acceptance remain unproven.

## Later user-requested test configuration update

After this handoff was created, the user requested a higher Vitest default.
`vitest.config.ts` now resolves **30 s** at root and in both Node/frontend projects;
explicit per-test limits remain unchanged. The five full-run timeout cases pass
under the new default without CLI overrides. The full suite has not been rerun
with this setting, so the clean-full-run gate remains 3.3/5.4. Preserve this config
change alongside the uncommitted 4.2 work. [Proof](../evidence/phase-2.md#user-requested-vitest-default-timeout).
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
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->


## Task 4.7

2026-10-30. Resumed incomplete Phase 2 from the requested after-4.4 handoff.
The apply request authorizes 4.7 only; approved order remains 4.7 → 3.3, with
one-task continuation and no handoff replacement unless requested. The branch,
22/30 task state, Phase 2 interfaces, additive 4.3 projection, public exports,
startup injection and relevant ledger claims agree with current code. The
handoff's uncommitted-work description is a historical workspace snapshot:
entry working tree was clean and all named implementation files are present.
Build continuity remains `npm run build`, owned by 3.3 at the Phase 2 gate.

Classification: **verification** — exercise and map existing public operations;
no production behavior, interface, test or harness change is needed. Completion
level: **runtime capability**. RED skipped because this task verifies delivered
behavior; introducing a failing behavior test would not prove this audit. If
classification were wrong, the real startup/command/HTTP/client operations,
existing mounted race tests and real browser playback/save/revoke smoke below
would fail. No new behavior defect was found, so no RED cycle is claimed.

### Operation-loop and acceptance map

The complete change proposal/design and four capability specs, approved interface
and transport contracts, service/runtime/preview/client/panel shapes, required
carried contracts and supporting 4.1/4.2/4.3/4.4/4.5/4.6 evidence were inspected.
The following **existing tests all passed in this run**:

| Public obligation | Executed proof and boundary |
| --- | --- |
| Normal startup and all four operations | `numeric-operations.test.ts` (6 tests): real `createLocalShellServerDependencies` graph, revisioned filesystem service, `runNumericSpeechCommand` read/set/revoke/preview, Fastify registration and typed client. All four commands are exercised; real loopback HTTP checks CORS and binary WAV metadata. Missing adapters and unknown commands cannot report success. |
| Read/save/revoke/reload and restart | Operations test `reads before synthesis, persists/revokes through typed client and public commands across restart`; legacy preview/save/restart/cached-refresh/revoke case; new-synthesis stale/readiness/restart/explicit-regeneration case. `numeric-choice-persistence.test.ts` (40 tests) adds exact repeated-expression ownership, immutable history, stale/orphan revoke, source/document races, simultaneous writes, interruption recovery, permissions, unknown/tampered policy and semantic validation. |
| Typed failure and recovery | Operations test `returns typed malformed, missing, conflict, domain and unavailable responses without apparent saves`: HTTP 200 domain blocks, 400 invalid shape/JSON/ownership, 404 unknown source/expression, 409 stale binding/revision and 503 unavailable/corrupt storage. Rejected requests leave revision zero. `numeric-issue-recovery.test.ts` (15 tests) preserves actual-source issues through default startup, HTTP/client, persisted stage/workflow/restart/render preflight and clears failure on a valid cached successor. |
| Source-bound playable preview | `numeric-pronunciation-preview.test.ts` (32 tests): independently probed WAV, exact second-occurrence native samples, complete bundled support, missing/partial support, invalid codec/range/hash, containment/symlinks, source/registry/file replacement, cancellation and duration/response/source bounds. Invalid preview also blocks listening-confirmed save. Operations tests verify real registered audio and HTTP/client bytes. Browser smoke plays the actual returned PCM WAV. |
| Mounted controls and semantic guidance | `numeric-controls.test.tsx` (18 tests): both ready/blocked App branches; visible original display, spoken preview/reasons, explicit interpretations, equivalent custom entry, semantic rejection retaining draft, saved/stale/orphan/revoked lifecycle, actual regenerate-versus-cached-refresh guidance, listening gate, keyboard selection and unsupported-content recovery. Browser smoke connects these controls to the real service rather than injected API results. |
| Obsolete reads, mutations and previews | Mounted tests exercise old-project read/save replies, old reads after newer reload, in-flight mutation invalidation on source refresh, newer drafts surviving saves, stale-revision retry lock, pending-preview cancellation on unmount, object-URL release and source-binding replacement, and save/workflow-refresh serialization. Code cross-check: both set and revoke use the same `mutate` controller/sequence/current-source guards; App keys the panel by project. Explicit delayed-revoke browser coverage is not claimed. Preview source rechecks/cancellation and stale revoke rejection are separately verified by the preview/persistence tests. |
| No implicit TTS/recognition | Operations tests assert unchanged synthesis/alignment counters through save/revoke/preview/restart/cached refresh, with explicit generation isolated. Browser smoke asserts unchanged counters across new-intent save/revoke and existing-audio preview/listening/save. Service dependencies contain source/storage/preview/clock/IDs only, with no model capabilities. |
| Saved wording never authorizes cuts | Mounted copy explicitly distinguishes pronunciation from cut/package readiness; operation tests retain blocked timeline/render readiness after revoked authority. Issue-recovery test `retains the independent cut blocker after numeric pronunciation review is resolved` keeps `unsafe-scene-boundary` and `review-pacing-failure` despite otherwise current artifacts. Shared acoustic-provider/pacing/caption regressions pass with unchanged thresholds; live speech/cut acceptance remains 5.3. |

This is a layered proof of the operation loop, not a claim that every failure
permutation was driven through Chrome. Mounted race tests inject API replies;
service/domain/storage and HTTP tests use real implementation with external
synthesis/alignment fixtures. Chrome joins the real default graph, transport,
client and App for successful save/revoke/playback. Independent speech/listening,
live-provider provenance and frozen package acceptance remain Phase 3.

### Executed verification

Exact prescribed resume/affected command:

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/13_production-narration-timeline/narration-operator-workflow.test.tsx tests/08_local-frontend-backend-shell tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts --maxWorkers=2`

— **PASS, 30 files / 1007 tests**, exit 0, 40.14 s, outside sandbox so the real
loopback test can bind its ephemeral port. Supplemental log
`/tmp/numeric-47-resume-verified.log`. Initial sandbox attempt passed 1006 tests
and failed only the loopback bind with `listen EPERM 127.0.0.1`; that failure
was infrastructure, not a passing gate. No timeout/assertion/skip was changed.

`env NODE_ENV=test ./node_modules/.bin/tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-43-browser-smoke.mts`
— **PASS, exit 0**, existing unchanged harness, Chrome/Playwright with ephemeral
Fastify/Vite servers and disposable `/tmp` fixture. **Nine numeric HTTP responses,
all 200** (GET/POST/DELETE/preview), **zero browser page errors**. New intent
save/revoke reports explicit regeneration; existing-audio preview completes native
playback before explicit confirmation/save and reports cached-refresh guidance.
Synthesis/alignment counters are unchanged during pronunciation operations.
Desktop 1440×900 and narrow 390×844 controls are visible with no panel overflow;
narrow and recording-form screenshots were visually inspected. Browser and both
servers close and the fixture root is confirmed deleted. Fresh raw result:
[task-47-browser-result.json](task-47-browser-result.json). Supplemental screenshots
and log remain under `/tmp/numeric43-*.png` and `/tmp/numeric-47-browser.log`.
These use synthetic PCM, not human listening or live provider acceptance.

### Integration audit and task boundary

Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project active/index `planning/integration-ledger.md`, archive
`planning/integration-ledger-closed.md`; local `integration-ledger.md`.
Index-derived counts **2 Open / 5 In progress / 3 Deferred / 45 Closed**;
local **six In progress**. Relevant PIL-45/48/49/54/55 reciprocal local links and
statuses agree. No formal blocked-by metadata, consumed unrelated deferral or
new dependency/configuration/public surface. Existing writable storage, FFprobe,
Chrome/local sockets and PCM dependencies are exercised; setup/first-use evidence
remains [4.4](#task-44). No downloads or original operator-project writes.

ICL-3/PIL-48 and ICL-6/PIL-55 gain this complete operation-loop proof, retaining
**In progress** for independent actual-audio/listening/browser/package acceptance
in **5.1/5.4–5.6** and sibling general cut review. No Closed/Deferred transition
or new obligation. ICL-1/2/5 retain independent Phase 3 proof; ICL-4 retains the
clean full-suite/build/phase audit **3.3** and final dependency audit **5.4**.
Strict OpenSpec, whitespace and affected evidence/ledger link checks are recorded
below after these documentation updates. No fresh build/full-suite/phase gate is
claimed for verification-only 4.7; `npm run build` remains the gate command.

Task **4.7 complete**, **23/30 overall**, Phase 2 **12/13**; Section 4 complete.
Next task is the explicitly deferred **3.3 Phase 2 gate**, pending the user's
required continuation choice. Recommend continuing in this session: contracts
and coverage are loaded, no unresolved investigation remains, and next work is
the established verification gate rather than a new interface. A handoff remains
recoverable from exact artifacts/commands/owners if the user chooses to stop.
No later task has started; `handoff.md` is intentionally unchanged.


### Task 4.7 documentation verification

- `openspec validate resolve-numeric-acoustic-references --strict` — PASS.
- `git diff --check` — PASS.
- `openspec instructions apply --change resolve-numeric-acoustic-references --json`
  — ready, **23 complete / 7 remaining**, 4.7 checked, 3.3 still pending.
- Python 3 file/anchor and ledger consistency audit — PASS, **126 links** across
  the task artifact, local/project active ledgers and new 4.7 evidence. Numeric
  reciprocal links/statuses, 55-entry project index/counts, six local records,
  23/30 checkboxes and deleted browser fixture root verified. No broken reference
  or new closure/deferral. Only evidence/ledger/checklist files changed in 4.7;
  the existing browser harness, production code, tests and handoff are unchanged.


## Task 3.3

2026-10-30. User replied `continue` after completed 4.7, authorizing the last
Phase 2 task, the deferred 3.3 gate. Classification: **verification**; completion
level: **not runtime-facing** (this task verifies existing runtime capabilities).
No new behavior test or implementation is needed. Skipped-RED risk is protected
by current producer/choice/reference/acoustic/pacing/publication/transport suites,
normal-startup/browser proof and the required full suite/build/audits. Build
command remains `npm run build`; current test directory and approved contracts
are unchanged. No Phase 3 task is started.

### Focused regression and synchronization finding

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/31_reconcile-anchored-caption-spans tests/30_improve-caption-boundary-reconciliation tests/26_align-caption-quality-contracts tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/29_add-natural-scene-pauses tests/08_local-frontend-backend-shell --maxWorkers=2`
— **FAIL**, 125 files passed / 1 failed / 1 opt-in skipped; **1625 tests passed /
1 failed / 2 opt-in skipped**, exit 1, 244.67 s. Supplemental log
`/tmp/numeric-33-focused.log`. All numeric service/producer/choice/reference/
preview/control tests passed. Failure is
`caption-failure-shell-integration.test.tsx:89`, its final assertion that every
fixture HTTP request is 200/201/409; the complete caption failure/retry/restart/
export/timeline workflow assertions succeeded before this check.

A diagnostic-only message added to that assertion preserved the accepted statuses
and exposed the actual unexpected request. Exact isolated command:
`./node_modules/.bin/vitest run tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx --maxWorkers=2`
— FAIL, one test, 14.87 s; `/tmp/numeric-33-caption-diagnostic.log`.
The extra request is GET `/api/projects/<fixture>/narration/numeric-speech`,
HTTP **503**, payload **blocked / unavailable / numeric-runtime-unavailable**,
with message `Current numeric speech sources are unavailable. Restore readable
approved script, verified audio and raw timing before retrying.` This is the
specified conservative source-read result while generation owns the narration
activation barrier; it is not an infrastructure failure or a passing gate.

The sequential mounted fixture waited only for the legacy Refresh readiness
button. The newly mounted pronunciation read could still be pending when the
next regeneration began. Its `settled()` helper now also waits until
`Loading pronunciation…` disappears before starting the next action. This is a
test synchronization correction, not a production behavior change. The original
200/201/409 assertion is **unchanged**, with useful response diagnostics retained;
no 503 allowance, retry, timeout, skip or weakened domain assertion was added.

Same isolated command after synchronization — **PASS, 1 file / 1 test**, exit 0,
14.75 s; `/tmp/numeric-33-caption-settled.log`. Full-suite acceptance is recorded
below when complete; this isolated result alone does not close the gate.

### Phase public-surface and dependency audit

[Complete Phase 2 contracts and integration audit](../phase-2-public-contract-audit.md)
records the phase surface inventory from artifacts/evidence/history, complete
unions/statuses, exact versions/paths/registration values, non-self-enforcing
continuation rules, approved design refinements, dependency/configuration resweep
and honest completion levels. Phase 2 wiring owners 4.2/4.3/4.7 close the earlier
boundary-only tasks' in-phase reachability obligations; independent Phase 3
acceptance remains explicitly assigned rather than claimed complete.

[Exact unchanged policy/config/worker audit](task-33-policy-audit.json) — PASS,
13 declarations/files byte-compared against Phase 1 commit `92bb470`: pinned
model/runtime identity, all acoustic limits, strict PCM amplitude/quiet/guard/read
constants, frozen candidate policy, package/package-lock/runtime manifests and
acoustic worker. No cut threshold or automatic family eligibility changed.
No formal blocked-by metadata, new external setting/model/provider/credential/
service/download or intentionally unexposed relevant dependency operation.

Current integration disposition: project **2 Open / 5 In progress / 3 Deferred /
45 Closed**, local **six In progress**. Consume-and-carry relevant numeric
PIL-45/48/49/54/55 with reciprocal links. No Closed/Deferred transition. ICL-4
retains the clean suite/build gate pending results; independent 5.3/5.4 proof and
all other exact Phase 3/sibling owners remain in the audit and local ledger.


### Fresh dependency-configuration resweep

`./node_modules/.bin/tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-44-runtime-probe.mts`
— **PASS, nine scenarios**, exit 0, outside sandbox for local tsx IPC/process
execution. Existing unchanged offline harness, no synchronization/install/download
or model-policy changes. [Fresh results](task-33-runtime-results.json): missing/
invalid model (zero worker launches), missing worker Python, missing ONNX import,
missing FFmpeg at the actual conversion boundary, missing offline-verifier Python,
empty cache/missing FFprobe, unusable FFprobe and missing pinned packages. Each
returns existing actionable blocked recovery; source WAVs and empty cache stay
unchanged and owned temporary worker directories/root are removed. Broad worker
`pacing-tool-unavailable` is not claimed to diagnose a particular binary/package.

`runtime/narration/.venv/bin/python -B scripts/verify_narration_runtime.py --json`
— **PASS, usable / offline**, exit 0, no issues. [Installed baseline](task-33-installed-runtime.json)
reports Python 3.12.13, pinned packages including NumPy 2.2.6/ONNX Runtime 1.27.0,
installed Kokoro/voice/alignment identities and usable FFprobe. No uv sync or
asset download. The probe above separately exercises pinned acoustic identity
checks and explicit worker failure boundaries; this baseline alone does not prove
real acoustic speech/cut correctness. Documentation matches the existing
NARRATION_PYTHON/XDG/PATH/cache/storage requirements and operator recovery.


### First full-suite result and stale frontend fixture

`npm test -- --maxWorkers=2` — **FAIL**, exit 1, 531.83 s; **404 files passed /
1 failed / 6 opt-in skipped; 2936 tests passed / 1 failed / 8 opt-in skipped**.
Supplemental log `/tmp/numeric-33-full.log`. The corrected caption workflow passed
unchanged assertions (13.904 s). All numeric operation, control, persistence,
reference, producer, publication, pacing and package assertions passed.

The sole failure is `tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx:144`,
`renders missing-audio guidance as tab content instead of a shell API failure`:
its no-alert assertion observes `Pronunciation operation failed. Reload current
pronunciation state and retry; check backend and narration storage if it remains
unavailable.` The legacy injected client was cast through `unknown` and lacked
required `readNumericSpeech`; mounted NumericSpeechPanel therefore correctly
caught the missing method as an unavailable API operation. This is a stale
external-boundary fixture, not a passing gate or infrastructure failure.

The fixture now implements the exact typed read result with revision zero and
empty expressions/decisions/history/plans for its nonnumeric project. Original
missing-audio and no-alert assertions remain intact; production unavailable
behavior, client/service contracts, test limits and skip policies are unchanged.
No new test or production behavior is introduced. Corrected focused/full
verification follows below. Task 3.3 remains pending until the clean gate.


Corrected frontend selection:
`./node_modules/.bin/vitest run tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx tests/32_resolve-numeric-acoustic-references/numeric-controls.test.tsx --maxWorkers=2`
— **PASS, 3 files / 23 tests**, exit 0, 15.74 s; supplemental
`/tmp/numeric-33-frontend-corrected.log`. Both corrected fixtures and all 18 mounted
pronunciation tests pass. No original assertion or test budget was weakened.


## Phase gate

2026-10-30. **Phase 2 gate PASS**, completing deferred task **3.3** and Sections
3–4. Final source/test state differs from the first full run only by the typed
empty numeric-read method in the legacy artifact-review fixture; both test
fixture corrections retain every original behavior/status assertion.

### Exact final verification

- `npm test -- --maxWorkers=2` — **PASS**, exit 0, **405 files passed / 6 existing
  opt-in files skipped; 2937 tests passed / 8 existing opt-in tests skipped**,
  554.33 s. Supplemental `/tmp/numeric-33-full-verified.log`. All tests in the
  earlier 127-file focused selection are included and pass; the earlier
  focused/full failures remain documented above, not rewritten as green runs.
- `npm run build` — **PASS**, exit 0, `tsc --noEmit`;
  supplemental `/tmp/numeric-33-build.log`. This is the unchanged effective
  phase/final build command.
- `openspec validate resolve-numeric-acoustic-references --strict` — **PASS**.
- `git diff --check` — **PASS** before final evidence/ledger/checklist updates;
  final documentation verification follows below.
- Corrected focused frontend selection — **PASS, 3 files / 23 tests**; exact
  command and diagnostics are [recorded once above](#task-33).
- Existing default-startup/HTTP/client/mounted Chrome save/revoke/playback proof
  remains current: [4.7](#task-47), nine numeric HTTP 200 responses, zero browser
  errors, unchanged model counters, desktop/narrow controls and owned cleanup.
  The gate changes only test fixtures and documentation; no product/browser code
  changed since that executed smoke, so it was not repeated without cause.
- Fresh offline first-use probe — **PASS, nine scenarios**; installed runtime
  **usable/offline**; [commands and limitations](#fresh-dependency-configuration-resweep).
- [Policy/config/worker comparison](task-33-policy-audit.json) — **PASS, 13
  unchanged declarations/files** against Phase 1. All cut thresholds, model/runtime
  identities, candidate eligibility, manifests and worker remain unchanged.

The six skipped opt-in files are the existing local-render smoke, representative
production sample, creative package smoke, image real render, package browser
execution and span render. Their opt-in policy was not altered to obtain this
result. This gate does not claim live-provider speech, independent human listening,
Story of Jesus six-WAV acceptance or frozen real-render acceptance; exact owning
Phase 3 tasks remain pending. No source fixture is treated as those later proofs.

### Acceptance and mandatory sweep map

[Phase 2 public-contract/dependency/completion audit](../phase-2-public-contract-audit.md)
is the mandatory continuation context: complete discriminants (including expanded
nonnumeric enclosing issue unions), actual public/startup/client/registry surfaces,
exact schema/policy/registration/file values, conventions that future untested
paths could violate, design refinements, dependency/configuration reachability
and task completion levels.

- Producer/plan/request/atomic source-recheck/history/race acceptance: all existing
  `narration-preflight.test.ts`, `narration-activation.test.ts`, authority/readiness,
  provider/media/process and production-generation suites pass. Exact behavioral
  scenario proofs remain [3.4](#task-34), [3.5](#task-35), [3.1](#task-31),
  [3.2](#task-32). Real provider acceptance stays 5.5.
- Complete numeric semantic/source support/caption/paced publication, current and
  legacy algorithms, restart/cache reuse, stale reference/choice and unsafe-cut
  negatives pass in numeric correspondence/counterpart/reference/authority/cache/
  readiness/publication plus caption-span/acoustic/pacing suites. [3.6](#task-36)
  and [4.1](#task-41) own original scenario proof; independent real-audio/cache/
  package acceptance stays 5.1–5.3/5.6.
- Choice/preview/read/set/revoke/transport/default-startup/mounted state/races/
  no-model/no-cut assertions all pass. The complete operation-loop map is
  [4.7](#task-47), with [4.5](#task-45), [4.6](#task-46), [4.2](#task-42),
  [4.3](#task-43) and [4.4](#task-44) retaining their original task evidence.
  Independent actual-audio/listening/browser/package proof stays 5.6.

Dependency-surface audit found no formal blocked-by change and no relevant
consumed operation left unexposed. All Phase 2 public startup/config/registration/
client/export and adapter surfaces were reread. Configuration resweep verifies
existing writable storage/journal recovery, registered native PCM/FFprobe/FFmpeg,
selected provider and pinned model/Python/ONNX/cache setup with actionable
missing/invalid outcomes and discoverable docs. No new flag, credential, provider,
model, port, service or download. No archived record is substituted for new numeric
proof; unrelated PIL-6/36/37 deferrals are not consumed. Sibling general cut
review/calibration remains separately owned, with overlap reconciliation at 5.4.

Completion-level audit: 3.1/3.2/3.4/3.5/3.6/4.1/4.5/4.6 were boundary-only and
now have their in-phase service/registration/transport/UI owners satisfied by
4.2/4.3/4.7. Runtime capability tasks 4.2/4.3/4.7 have real reachable startup,
HTTP/client/browser/config evidence; 4.4 is mechanical documentation and 3.3 is
verification. No falsely complete runtime path or ownerless missing wiring was
found. Remaining obligations are independent Phase 3 acceptance, not hidden
unfinished Phase 2 controls or an unverified deferral.

### Current integration and boundary

Project index: **2 Open / 5 In progress / 3 Deferred / 45 Closed**; local ledger:
**six In progress**. Reciprocal numeric PIL-45/48/49/54/55 links and current states
agree. All six records were evaluated against implemented/reachable/verified/
configuration-safe/dependency-complete/current-proof requirements. None is Closed
because its complete closure still requires independent Phase 3 acceptance or
explicit sibling work. No Closed/Deferred transition, new obligation or ownerless
path. Exact remaining owners:

- ICL-1/PIL-45: independent reference/cache/runtime/cut proof 5.1–5.4; sibling
  contextual cut calibration remains separate.
- ICL-2/PIL-49: independent legacy/current source→pacing→package acceptance
  5.1–5.6; sibling future cut-review consumption remains separate.
- ICL-3/PIL-48: independent actual-audio/browser/package recovery 5.1/5.4–5.6;
  sibling general cut-review presentation remains separate.
- ICL-4: clean Phase 2 suite/build/setup gate now verified; real-worker speech/cut
  proof 5.3 and final dependency/configuration/ownership/delta audit 5.4 remain.
- ICL-5/PIL-54: independent real-provider request/audio/provenance proof 5.5.
- ICL-6/PIL-55: independent listening/legacy/browser/package proof 5.6.

**Task 3.3 complete: 24/30 overall; Phase 2 13/13; Sections 3–4 complete.**
Phase 3 remains six pending tasks. No Phase 3 task was classified or started.
No source/editorial/WAV/raw/approved-package input was changed; test/runtime
fixtures use disposable roots and close their owned processes. No product source
changed during this gate. Only two existing test fixtures gained synchronization/
typed API data and diagnostic detail, plus evidence/audit/ledger/checklist updates.

Per the user's recorded instruction to write/replace handoffs only when explicitly
asked to stop, `handoff.md` remains unchanged. This verified phase boundary is
recorded here and in the task artifact; no new handoff or automatic advancement is
claimed. Recommend a fresh session for Phase 3, with the exact contracts/audit,
commands/results and remaining owners above available for a requested handoff.


### Final Phase 2 documentation verification

After the final gate/ledger/checklist edits: strict OpenSpec and `git diff --check`
PASS. `openspec instructions apply --change resolve-numeric-acoustic-references
--json` confirms **ready, 24 complete / 6 remaining**, all Phase 2 tasks checked
and all six Section 5 tasks pending. Python 3 file/anchor/index audit PASS:
**163 links**, 55 unique project index rows with matching active numeric blocks,
six local In progress records, reciprocal ownership/status/evidence links,
24/30 checkboxes and valid result JSON. The existing handoff is byte-identical
to HEAD; the browser smoke root remains deleted. No new handoff or Phase 3 work.
No source/test change followed the final full suite and build; subsequent edits
are durable evidence, audit, ledger and checklist Markdown/JSON only.


## Requested completed-phase handoff

2026-10-30. After the verified 3.3 gate, the user explicitly requested the normal
between-phase handoff for the next fresh session, continuing **Phase 3, Section
5**. This authorizes replacing the old after-4.4 mid-phase handoff with a
**completed Phase 2** handoff. Task 3.3 was deliberately executed after Section
4; it is now checked. All 13 Phase 2 tasks are complete, 24/30 overall, and all
six Section 5 tasks remain pending. Next task **5.1** is unambiguous.

The full suite/build/phase audits have already passed on the final source/test
state, with exact proof in the Phase gate section above. Only Markdown/JSON
handoff/evidence/ledger/checklist changes followed those checks. Repeating the
full suite/build adds no new source coverage; this handoff uses the existing gate
and verifies its own smallest affected documentation/state/link checks.

The old handoff is preserved completely below as historical Phase 2 mid-phase
state, with relative Markdown links rebased to this evidence directory. New
handoff Required context points to the complete current public-contract audit,
full specs and precise task/gate proofs. It preserves exact build command,
unchanged cut/source/cache/version/transport/UI invariants, continuation preference,
six In progress local obligations, relevant PIL owners and proof limitations.
No Phase 3 interface approval, implementation or acceptance is implied by the
handoff; normal phase-start orientation/interface checkpoint remains required.


## Superseded handoff after 4.4 before completed Phase 2

Historical incomplete Phase 2 handoff at 22/30, after task 4.4. Superseded by
the completed Phase 2 handoff after 4.7 and deferred 3.3. Statements that 4.7/3.3
remain pending, that no clean full suite exists, and its workspace snapshot
describe that older boundary only. Its links are rebased; it cannot select a
resume point.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 requested task handoff after 4.4 — INCOMPLETE
> User-selected stop within Section 4. Resume this phase; no section/phase completion is claimed.

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** User requested fresh-session handoff after completed 4.3/4.4:
“Ok update the handoffs”. [Boundary and approval](phase-2.md#task-44-requested-next-session-handoff).
**Progress:** **22/30 overall** · Phase 2 Sections 3–4: **11/13 complete**, 2 pending.
**Last completed task:** **4.4 — numeric workflow documentation and runtime first-use checks**.
**Next task:** **4.7 — full pronunciation operation-loop verification**.
**Remaining approved order:** **4.7 → 3.3 Phase 2 gate**. Do not start 3.3 merely
because it is the first unchecked task. Phase 3 remains untouched (six tasks).
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Build check:** `npm run build` — effective phase/final gate command, unchanged.
Latest PASS was included in 4.3's `npm run build:shell` production bundle check;
[proof](phase-2.md#task-43). Documentation-only 4.4 did not rerun a build.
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

[Carried Phase 2 contracts](phase-2.md#phase-2-carried-contracts-after-45)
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
  [Numeric guide](../../../../docs/numeric-speech.md) and
  [first-use setup](../../../../docs/narration-runtime.md#numeric-speech-first-use-checks)
  document existing requirements and migration. Python/ONNX/FFmpeg worker failures
  can share broad tool messages: use explicit documented checks, not a claim that
  the message precisely identifies a missing binary.
- Vitest root and both projects retain **30 s default**; explicit limits remain.
  Preserve earlier five 30 s producer budgets and caption 10 s waits / 60 s total.
  [Default decision](phase-2.md#user-requested-vitest-default-timeout),
  [earlier explicit budgets](phase-2.md#user-requested-timeout-recheck).

## Required context

- Complete [task plan](../tasks.md), [proposal](../proposal.md), [design](../design.md),
  [numeric spec](../specs/numeric-speech-normalization/spec.md),
  [narration spec](../specs/narration-subtitle-pipeline/spec.md),
  [timeline spec](../specs/production-timeline/spec.md),
  [shell spec](../specs/local-frontend-backend-shell/spec.md).
- [Phase 2 interface approval](phase-2.md#resume-audit-and-proposed-interface),
  [transport and approved 4.3 projection](../contract-inventory.md#phase-2-transport-and-side-effect-contract),
  [4.3 projection approval/proof](phase-2.md#task-43),
  [execution order](phase-2.md#section-4-ordering-approval),
  [task/handoff preference](phase-2.md#continuation-and-handoff-clarification),
  [carried source/version contracts](phase-2.md#phase-2-carried-contracts-after-45).
- Complete consumed service/runtime/preview/client shapes and tests:
  `src/narration/numeric-speech-service.ts`, `numeric-speech-runtime.ts`,
  `numeric-pronunciation-preview.ts`, `src/shared/numeric-speech-contracts.ts`,
  `src/frontend/api-client.ts`, `numeric-speech-panel.tsx`, `App.tsx` Narration
  composition; `src/backend/numeric-speech-routes.ts`, `start.ts` numeric wiring;
  `src/entrypoint/numeric-speech-command.ts` and public exports in `src/index.ts`.
- Tests `tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts`,
  `numeric-controls.test.tsx`, `numeric-choice-persistence.test.ts`,
  `numeric-pronunciation-preview.test.ts`; reuse their helpers and public boundaries.
- [Browser harness](task-43-browser-smoke.mts) and
  [offline first-use harness](task-44-runtime-probe.mts) as needed.
  Runtime probe needs already installed pinned model/runtime and makes no download;
  do not substitute missing local assets with an apparent pass.
- [Planning audit](../planning-audit.md), [local ledger](../integration-ledger.md),
  [project index](../../../../planning/integration-ledger.md), relevant active
  PIL-45/48/49/54/55 blocks. [Archive](../../../../planning/integration-ledger-closed.md)
  only for needed historical proof. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Supporting evidence and limitations

- [4.3 proof](phase-2.md#task-43): public projection/mounted/race REDs,
  30 files/1007 tests, production build, runtime browser save/revoke/playback,
  cancellation/draft guards and scope limits.
  [Final browser results](task-43-browser-result.json): ten numeric API
  replies all 200, zero browser errors, desktop 1440 and narrow 390, synthetic
  source audio. All servers/browser closed and disposable project removed.
- [4.4 proof](phase-2.md#task-44): 15 files/531 tests, nine controlled
  first-use failures, usable installed offline runtime and documentation links.
  [Failure results](task-44-runtime-results.json),
  [installed baseline](task-44-installed-runtime.json). No live-provider
  synthesis, recognition or independent human listening was performed.
- [4.2 operations](phase-2.md#task-42),
  [4.5 persistence](phase-2.md#task-45),
  [4.6 preview](phase-2.md#task-46),
  [4.1 actual-source recovery](phase-2.md#task-41) support the inherited
  default-service/registration/transport/restart/history/support claims.
- [Last full result](phase-2.md#task-42-final-regression-and-completion):
  402 files/2913 tests passed, 2 files/5 tests failed from the then-5 s producer
  limits, 6 files/8 opt-in tests skipped. Subsequent isolated checks and a higher
  30 s default passed those cases; **no clean full-suite rerun has been recorded**.
  The later 1007-test and 531-test selections do not close that gate. Owners 3.3/5.4.
- [Previous handoff preserved](phase-2.md#superseded-handoff-after-42-before-43-44).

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
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->


## Completed-phase handoff verification

2026-10-30. New handoff installed only after verifying the complete previous
handoff's preserved content (with historical markers/rebased links), 73 candidate/
history file-and-anchor links, one completed Phase 2 active marker, exact task/
phase/CLI agreement (24/30, Phase 2 13/13, Phase 3 0/6), effective `npm run build`
continuity, durable passing proof files, project/local counts and reciprocal
numeric links. Current handoff additionally links the explicit user request above.
No new integration status, source/test change, runtime action or Phase 3 work.

`openspec validate resolve-numeric-acoustic-references --strict` — PASS.
`git diff --check` — PASS. Full suite/build are the current verified Phase 2 gate;
no source/test changes occurred afterward and no redundant rerun is claimed.
The only active resume point is now completed Phase 2 → **Phase 3 / Section 5 /
task 5.1**, with the new phase's ordinary interface checkpoint still required.


## Superseded completed Phase 2 handoff before task 5.3

Historical completed-Phase-2 handoff, originally selecting Phase 3 task 5.1.
Superseded at the user-requested task-boundary handoff after 5.7, before 5.3.
Original SHA-256: `c2a45182572229e9975cdc1145d95bf221a2ca73e0ee322205455e3f5241ea61`. Complete text retained below, with relative
Markdown links rebased from the change root to this evidence directory and
active markers labeled historical. This is not current resume state.

<!-- HISTORICAL-PHASE-HANDOFF:2 -->
# Phase 2 Handoff — Sections 3–4 complete

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** Explicit user request for the normal fresh-session handoff to Phase 3,
Section 5. [Request and preservation](phase-2.md#requested-completed-phase-handoff).
**Progress:** **24/30 overall** · Phase 2 **13/13 complete** · Phase 3 **0/6**.
**Boundary:** Sections 3–4 complete. Task **3.3** was deliberately deferred until
Section 4 finished; it is now verified and checked. This is a completed-phase
handoff, superseding the old incomplete after-4.4 checkpoint.
**Last completed task:** **3.3 — Phase 2 focused/full regression, build and audits**.
**Next phase:** **Phase 3 — Real-runtime acceptance and closure**, **Section 5 —
End-to-end proof and closure**, six pending tasks.
**Next task:** **5.1 — exercise numeric fixtures through normal startup/commands/
HTTP/client, source refresh/export, pacing, restart, package preparation and render
preflight; prove unsupported/stale decisions block and preserved outputs are not
falsely current**.
**Build check:** `npm run build` — PASS (`tsc --noEmit`), unchanged effective
phase/final command.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Gate:** PASS — **405 files / 2937 tests passed**, six existing opt-in files /
eight tests skipped; build, strict OpenSpec, integration/dependency/configuration
and public-surface/link audits pass. [Exact gate](phase-2.md#phase-gate).
**Workspace:** Current 4.7/3.3 task/evidence/ledger/audit/result changes and two
existing frontend test-fixture corrections are uncommitted. Preserve them. No
pending RED or partial Phase 3 implementation exists. Check git status on resume;
this workspace description is the handoff-time snapshot.

## Resume procedure

1. Resume **completed Phase 2 → new Phase 3**, Section 5, task **5.1**. Do not
   rerun or resume implementation of 4.7/3.3 just because their old handoffs exist
   in historical evidence. Cross-check current task boxes, contracts and gate
   claims against Required context, specific Supporting evidence and code.
2. Load the complete specs and current audit below. Reuse the Phase 2 contracts;
   present the normal **Phase 3 interface/readiness checkpoint before starting**.
   This handoff identifies the next phase; it is not approval of a new phase's
   interface approach or of a multi-task batch. Classify each task normally;
   discovered behavior defects require meaningful public RED before code changes.
3. **Ask after each completed task whether to continue and wait.** One task at a
   time. Write/replace handoffs when the user explicitly asks to stop; this
   completed-phase handoff was explicitly requested. [Preference](phase-2.md#continuation-and-handoff-clarification).
4. Use disposable `/tmp` workspaces and existing overrides. Preserve original
   operator project/editorial/script/WAV/raw timing and approved package bytes;
   copy before probes. Do not infer acceptance from fixture success. Task 5.2's
   six-WAV copy-only probe, 5.3 real-worker/listening/cut proof, 5.5 real provider
   provenance and 5.6 legacy listening/browser/package proof remain unexecuted.
5. Existing sandbox constraints matter: local socket/subprocess/tsx/Chrome checks
   may need escalation. Empty child stdout or an EPERM invocation is not a pass.
   Runtime harness import of `src/backend/start.ts` requires **NODE_ENV=test** to
   avoid auto-starting the normal fixed-port listener; own and close all resources.

## Decisions and patterns carried forward

The complete unions, exact values and mandatory sweep are in the **Required**
[Phase 2 public-contract audit](../phase-2-public-contract-audit.md). Preserve them
when adding independent acceptance paths:

- One English parser/reading authority, policy `english-numeric-speech-v1`;
  occurrence IDs `numeric-expression-v1:<64 lowercase SHA-256 hex>` over complete
  original source/ranges. Equal numeric values do not share occurrence identity.
  Browser consumes server-produced options/types rather than a second grammar.
- Choice document schema 1 at `artifacts/narration/numeric-speech.json`; audio-bound
  plan schema 1, narration schema 3, numeric reconciliation schema 3/algorithm 4,
  acoustic schema 2/algorithm 3, pacing schema/algorithm 3. Legacy history remains
  readable under its recorded policy; do not fabricate TTS provenance.
- Default `src/backend/start.ts` constructs `createNumericSpeechRuntime` and
  injects narration, production timing and timeline; package/render upstream
  readers consume that graph. Standalone `render-package-visual-command.ts` also
  injects the reader. Do not introduce a new readiness shortcut without authority.
- Source reader uses current approved display, committed narration, registered
  original audio and reusable raw support via `prepareTimelineAcousticReferenceInputs`.
  It must not recurse through choice-dependent caption/timeline readiness or
  include service-owned choices as original source data. Keep narration activation
  stamps/leases/journals, commit-time source checks and immutable audio history.
- Registered original audio ID `narration-audio-<segmentId>`, type `narration-audio`,
  stage `narration_subtitles`, exact registered path. Registration hashes decoded
  UTF-8 contents; raw WAV identity hashes bytes. Validate these distinct contracts.
- Preflight the entire requested synthesis set before provider execution; provider
  receives exact spokenText, while approved segment/script/caption display stays
  unchanged. Independently inspect/hash staged audio and bind request/plan/provider/
  approval identities. Changed synthesis intent requires explicit regeneration;
  retrospective choices preserve WAVs and permit current-cache caption refresh.
- Empty numeric snapshots do not force nonnumeric text into algorithm 4. Preserve
  ordinary algorithm-3 behavior and original IDs/timing/confidence/outer support,
  complete indivisible numeric/replacement groups and recognition removals.
- All four public operations `read | set | revoke | preview` reach the real
  service/commands/HTTP/client/Narration. GET/POST/JSON-body DELETE use
  `/api/projects/:projectId/narration/numeric-speech`; GET `/preview` accepts only
  expressionId/binding. Read `ready | blocked`; mutation `saved | revoked | blocked`;
  nextAction `regenerate-audio | refresh-cached-captions`. Complete status/reason/
  issue/command sets and HTTP mapping are in the required audit.
- Set uses exact expected revision/occurrence/mode-specific binding and eligible
  reading/custom/interpretation. Existing audio additionally requires current
  preview and listening confirmation. Revoke uses the decision's **fresh
  revokeBinding**, not its expression set/preview binding. Save/revoke calls no
  model, changes no source input and never grants cut authority.
- Preview is contained current PCM16 WAV, mono/stereo 8–96 kHz; complete group ≤30 s,
  response ≤4 MiB, source ≤256 MiB, ≤4096 RIFF chunks. Server derives original
  support/native frames, returns no-store audio/wav with `x-numeric-preview`
  metadata, rechecks sources and handles cancellation. UI owns object URLs.
- App mounts pronunciation in ready and blocked Narration, keyed by project.
  Derived displayText/interpretationOptions retain exact occurrence identity.
  Preserve newer drafts, discard old project/read/action/preview replies, dispose
  stale playback and require current playback/confirmation. A cancelled mutation
  may already have committed: reload before retry. Hold writes disabled through
  accepted save/revoke workflow refresh; do not reintroduce that race.
- **Automatic historical candidate eligibility remains empty for every family.**
  Defaults/highest scores/manual wording choices do not waive independent model,
  crop/confidence/PCM or sample-preservation checks. General contextual cut review
  and calibration remain sibling-owned. No new model/provider/credential/env flag,
  hidden locale switch, network fallback or implicit download.
- Vitest default remains **30 s** in root/Node/frontend; explicit budgets remain.
  Preserve the two gate fixture fixes: caption `settled()` also awaits numeric
  reads; artifact-review's injected nonnumeric client supplies typed empty numeric
  state. Original assertions/status lists/timeouts/skips are unchanged.

**Design divergence:** approved bounded IDs and additive derived display/options
projection refine the planned contract. No other Phase 2 divergence; exact review
and version/transport decisions are recorded in the audit and interface approval.

## Required context

- Complete [task plan](../tasks.md), [proposal](../proposal.md), [design](../design.md), and
  complete capability specs: [numeric](../specs/numeric-speech-normalization/spec.md),
  [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md),
  [shell](../specs/local-frontend-backend-shell/spec.md).
- Complete [Phase 2 public-contract/dependency/completion audit](../phase-2-public-contract-audit.md),
  including full discriminants, expanded issue-code unions, literal registrations/
  versions, non-self-enforcing continuation rules, configuration and owners.
- [Phase 2 interface approval](phase-2.md#resume-audit-and-proposed-interface),
  [transport contract](../contract-inventory.md#phase-2-transport-and-side-effect-contract),
  [approved derived projection](phase-2.md#task-43), and
  [task/handoff preference](phase-2.md#continuation-and-handoff-clarification).
- [Local ledger](../integration-ledger.md), [planning dependency audit](../planning-audit.md),
  [project index](../../../../planning/integration-ledger.md), relevant full active
  PIL-45/48/49/54/55 blocks. [Archive](../../../../planning/integration-ledger-closed.md)
  only for specifically relied-on historical evidence. Shared schema source:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
- Consumed public/service/current-source contracts: `src/narration/numeric-speech-service.ts`,
  `numeric-speech-runtime.ts`, `numeric-speech-current.ts`, `numeric-speech-plan.ts`,
  `numeric-pronunciation-preview.ts`, narration activation and normal producer/
  timing readers; `src/timeline/numeric-reference-authority.ts`, acoustic reference/
  context/evidence and current timeline readers; `src/backend/start.ts`, numeric
  routes/server registration, numeric/public and standalone package commands;
  shared numeric/shell contracts, `src/frontend/api-client.ts`, panel and App.
- Existing operation/persistence/preview/control/authority/readiness/publication
  tests in `tests/32_resolve-numeric-acoustic-references/`; reuse public fixture
  boundaries. [Numeric guide](../../../../docs/numeric-speech.md) and
  [runtime setup/recovery](../../../../docs/narration-runtime.md).

## Supporting evidence and proof limits

- [Phase gate](phase-2.md#phase-gate): exact clean full/build/strict/audit
  commands, scenario coverage, honest completion levels and remaining owners.
- [3.3 investigation](phase-2.md#task-33): initial focused/full failures,
  exact two fixture corrections and passing focused selection. No pending test
  failure remains. Earlier no-clean-full-run statements are historical and are
  superseded by the final 2937-test PASS; retain their history.
- [4.7 complete operation-loop map](phase-2.md#task-47) and
  [fresh browser result](task-47-browser-result.json): nine numeric HTTP
  200 responses, zero browser errors, desktop/narrow save/revoke/native playback
  and unchanged model counters. Synthetic PCM and injected external alignment/
  synthesis; **not independent human listening, real speech or provider proof**.
- [Fresh setup resweep](phase-2.md#fresh-dependency-configuration-resweep),
  [nine failure results](task-33-runtime-results.json),
  [usable offline baseline](task-33-installed-runtime.json), and
  [unchanged policy/config/worker](task-33-policy-audit.json). No download
  or package sync. Broad worker unavailable messages are not precise tool diagnoses.
- Claim-specific earlier [producer](phase-2.md#task-35),
  [caption correspondence](phase-2.md#task-36),
  [actual-source recovery](phase-2.md#task-41),
  [persistence](phase-2.md#task-45),
  [preview](phase-2.md#task-46), and
  [startup/transport](phase-2.md#task-42) proof as needed.
- [Previous handoff preserved](phase-2.md#superseded-handoff-after-44-before-completed-phase-2).

## Focused checks for Phase 3

Recommended affected selection (every file passed in the final full gate; this
combined selection was not separately rerun after the fixture corrections):

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx tests/13_production-narration-timeline/narration-operator-workflow.test.tsx tests/08_local-frontend-backend-shell tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts --maxWorkers=2`

Existing browser harness:
`env NODE_ENV=test ./node_modules/.bin/tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-43-browser-smoke.mts`.
It owns ephemeral servers and `/tmp` data, closes/removes them, and provides a
synthetic happy-path loop. It does not replace the Phase 3 acceptance tasks.

## Integration closure status

Project **2 Open / 5 In progress / 3 Deferred / 45 Closed**; local **six In progress**.
No Closed/Deferred transition, formal blocked-by change or new ownerless obligation.
Unrelated PIL-6/36/37 deferrals are not consumed. Gate proof and current summaries
agree; independent acceptance still required:

- ICL-1/PIL-45: reference/cache/runtime/cut proof **5.1–5.4**; sibling contextual
  calibration separately owned.
- ICL-2/PIL-49: complete legacy/current source→pacing→package proof **5.1–5.6**;
  future sibling cut-review consumers separately owned.
- ICL-3/PIL-48: actual-audio/browser/package recovery **5.1/5.4–5.6**; sibling
  general cut-review presentation separately owned.
- ICL-4: real-worker speech/cut **5.3**, final dependency/configuration/ownership/
  overlapping-delta audits **5.4**. Phase 2 clean suite/build/setup gate is complete.
- ICL-5/PIL-54: real-provider request/audio/provenance acceptance **5.5**.
- ICL-6/PIL-55: independent listening/legacy/browser/package acceptance **5.6**.

**Resume:** Clear context, then run:
`$openspec-apply-change resolve-numeric-acoustic-references`

The skill should detect this **completed Phase 2** handoff, cross-check it, and
prepare **Phase 3 / Section 5 / task 5.1** with its normal interface checkpoint.
<!-- END-HISTORICAL-PHASE-HANDOFF:2 -->
