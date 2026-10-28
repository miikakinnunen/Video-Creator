# Phase 2 evidence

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
