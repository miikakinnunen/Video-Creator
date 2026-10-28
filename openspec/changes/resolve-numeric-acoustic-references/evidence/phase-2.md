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
