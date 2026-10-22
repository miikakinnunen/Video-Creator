# Phase 1 evidence

## Approved scope and interfaces

The user approved the phase plan and Phase 1 interface checkpoint in this
session with “it does”. Scope: Sections 1–2, tasks 1.1–2.3 (six tasks), of
the existing three-phase plan. Branch: `add-natural-scene-pauses`.

Approved interface approach:
- One typed production policy: 1.0-second total scene silence, 0.4-second
  incoming visual lead-in, validation and stable policy hash.
- Timeline inputs carry full alignment, approved scene narration and source
  sample-format metadata.
- A versioned pacing plan binds source sample ranges, inserted silence,
  source-to-production mapping and independent scene visibility intervals.
  Legacy timelines remain readable and need explicit pacing regeneration.
- Deterministic public planning with injected PCM inspection; unsafe boundaries
  return structured scene/section recovery.
- Phase 1 proves boundary implementation. Phase 2 owns media publication and
  runtime wiring. Test directory: `tests/29_add-natural-scene-pauses/`.
- Build check: `npm run build` at the phase gate.

## Initial ordering conflict (historical; resolved by user approval)

At this initial checkpoint no implementation or regression test had been
written; all 19 tasks were pending. Inspection of the task plan and apply protocols exposed this conflict:

- Task 1.1 requests failing behavioral regressions for completed-thought
  matching, silence top-up, preserved longer gaps, visual switching and
  pause-only generation without TTS/alignment calls.
- Their GREEN implementations are assigned to tasks 2.1–2.3 and 3.4/4.3.
- The apply protocol requires behavior cycles to finish GREEN inside one task
  or an approved bounded batch. Batches cannot cross top-level sections or
  phases, so batching cannot resolve this ordering.

Proposed artifact correction at that checkpoint (subsequently approved): make task 1.1 establish
shared source/alignment/PCM fixtures and regression acceptance cases, verified
by fixture consistency checks. Keep each actual public RED–GREEN regression
with its implementation owner: 2.1 sentence safety, 2.2 silence top-up and
longer silence, 2.3 visual switching, 3.4/4.3 no-model pause retuning. Preserve
the phase boundaries and all acceptance requirements. Do not mark 1.1 done
until its revised proof has passed.

## Startup integration audit

Shared schema read: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project active/index: `planning/integration-ledger.md`; archive:
`planning/integration-ledger-closed.md`. Index counts: 4 Open, 3 Deferred,
35 Closed. Change-local `integration-ledger.md`: four Open records, ICL-1–4,
reciprocally linked to active PIL-39–42. No declared blocking change.

ICL-1/PIL-39 planning work is owned by Phase 1; actual media inspection and
setup closure remain tasks 3.1 and 6.2. ICL-2/PIL-40 coordinated publication,
ICL-3/PIL-41 startup/UI and ICL-4/PIL-42 package execution remain assigned to
their recorded later tasks. No status transition or runtime closure claimed.
Unrelated Deferred PIL-6, PIL-36 and PIL-37 remain outside this change.

## Task 1-1

The user approved the task-plan correction with “sure”. Classification:
mechanical test support, not runtime-facing. RED skipped because fixtures add
no application behavior. If misclassified, fixture consistency checks expose
mismatched text, word ranges, PCM silence and expected transition values;
actual pacing remains unproven until its implementation tasks.

`npm test -- tests/29_add-natural-scene-pauses/pacing-fixtures.test.ts` passed:
1 file / 4 tests. Synthetic stereo 48 kHz PCM proves exact 0.62/1.2-second
zero-sample gaps, adjacent nonzero samples and exact lengths. Narration, word
coverage and source cue intervals agree; the weighted cut lies within the
first sentence. The acceptance inventory preserves later test owners.
Synthetic markers are not evidence of real speech safety or runtime pacing.
`npm run build` passed after correcting the fixture provenance from invalid
`aligned` to existing `forced-aligned`. Ledger delta: none; no runtime
boundary or dependency introduced.

## Task 1-2

Classification: behavior (policy validation and hashing) plus inert typed
planning scaffolding. Completion target: boundary implementation; actual runtime
wiring owned by 3.4/4.1, media by 3.1, setup by 6.2. Public RED:
`npm test -- tests/29_add-natural-scene-pauses/pacing-policy.test.ts` failed
12 assertions because the public resolver was absent. Scenarios: default
identity, explicit-equivalent policy, changed pause/lead-in identity, invalid
nonpositive/nonfinite/nonnumeric pauses and negative/nonfinite/nonnumeric lead-in.
Ledger delta: ICL-1/PIL-39 → In progress, not closed.

The new plan types are inert contract scaffolding justified by the approved
checkpoint. They are not consumed by generation yet. The legacy timeline
schema stays at 1 with an optional separately versioned `pacing` extension.
Absent extension means legacy history, not proven paced readiness.

Task 1.2 GREEN: `npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline/timeline-input-reader.test.ts tests/13_production-narration-timeline/timeline-serialization.test.ts tests/13_production-narration-timeline/timeline-persistence.test.ts`
passed: 6 files / 22 tests. `npm run build` passed. Public adapter RED first
showed the absent reader export, then after behavior-neutral extraction
failed because source phrases were discarded. GREEN retains all phrase/word
IDs and approved scene narration and verified sample rate/channels. Real
filesystem staging is disposable and cleaned in the test; external domain
readers are substituted. This does not prove model-free runtime generation.
Existing serialization/persistence tests prove legacy read compatibility.

Public surfaces: `src/timeline/scene-pacing-policy.ts`,
`scene-pacing-plan.ts`, the optional `ProductionTimelineFile.pacing` extension,
full-alignment/sample-format input slots and
`createProductionTimelineRuntimeInputReader`, exported through `src/index.ts`.
Policy validation returns field-specific setup recovery. No new external
dependency or env var. Phase 2 startup and task 6.2 documentation remain
unclosed. Plan schemas are typed scaffolding, not yet semantic validation.

## Task 1-3

Classification: behavior; completion target: boundary implementation. Runtime
selection and coordinated activation remain 3.3–3.4/4.1; semantic boundary
selection and acoustic inspection remain 2.1–2.3/3.1. Ledger delta:
ICL-2/PIL-40 → In progress (source/production identity boundary);
ICL-1/PIL-39 stays In progress. No closure/deferral claimed.

Public RED command: `npm test -- tests/29_add-natural-scene-pauses/pacing-coverage.test.ts`.
Initial 14-case matrix failed five tests: valid paced captions were rejected
as source captions, malformed metadata was ignored, and policy/legacy
regeneration issues were absent through both validator and service readiness.
Mutation cases originally returned false due to the baseline mismatch; each
now asserts valid baseline before corrupting metadata, preventing that false
signal. Additional RED cycles exposed acceptance of invented phrase IDs,
unrelated word provenance, missing persisted policy values, unmaterialized
ready plans, insertion inside speech, unnecessary top-up and lost phrase-only
provenance. No correct implementation was removed to manufacture RED.

Final focused coverage command passed: 1 file / 21 tests. Acceptance map:
- Exact once source sample coverage, ordering, hash/sample-format binding,
  source-duration equality, inserted frame count and gap-free production map:
  valid baseline and duplicate/missing/hash/silence mutation cases.
- Distinct source and production caption identities, exact cue linkage,
  word and phrase provenance/order, caption clearing: baseline, changed
  export, missing word, wrong phrase and caption-across-switch cases.
- Independent complete visual coverage and capped switch from mapped speech
  endpoints: visual-gap, wrong-switch and invalid boundary provenance cases.
- Only missing silence at an evidenced speech-safe split: unnecessary-top-up
  and insertion-inside-speech cases. Real quiet detection remains task 2.2.
- Legacy readable without rewrites but explicit regeneration under a selected
  policy, policy-change staleness and source-export freshness: public
  validator and service readiness cases.
- No pause at a section-only join: valid two-section/one-scene fixture.
- Planning alone cannot advertise ready media: public service blocks missing
  derived media/production caption metadata. Actual bytes require 3.1/3.3.

`npm run build` passed; `openspec validate add-natural-scene-pauses --strict`
passed; `git diff --check` passed. The expanded 11-file selection passed
48 tests before the final three regression additions. The initial sandbox
full-suite failure was superseded by the successful outside-sandbox run
recorded in the section verification below.

Public surfaces: `ValidateProductionTimelineCoverageOptions.pacingPolicy`,
`ProductionTimelineServiceDependencies.pacingPolicy`, versioned pacing shape
and source coverage validation, and incomplete-media readiness. Source range
production offsets are the map; source frames are half-open integers,
seconds retain sample precision, comparisons allow 1e-7 seconds for floating
roundoff (caption scene-edge checks retain the canonical millisecond tolerance).
Scene visibility is independent from source playback spans. New pause
frames use ceil with 1e-7-frame floating roundoff correction.

No new external tool/configuration dependency. Normal startup has not selected
the policy yet, and existing legacy callers remain compatible; task 4.1 owns
default policy injection, task 3.4 paced generation and task 6.2 setup docs.
No media was produced or probed, no package was updated, and no original
external project was touched.

## Section 1 verification and continuation checkpoint

Task 1.3 completed as boundary implementation. Section 1 is complete:
3/19 overall, 3/6 in Phase 1. Section 2 has not started.

Full shared-surface verification:
- `npm test -- --maxWorkers=2` (outside sandbox, output redirected to
  `/tmp/natural-scene-pauses-section1-tests-unrestricted.log`) passed:
  335 files passed / 5 skipped; 1,565 tests passed / 6 skipped, 106.84 seconds.
- The initial sandbox invocation (same command,
  `/tmp/natural-scene-pauses-section1-tests.log`) reported 14 failed / 321
  passed / 5 skipped files; 34 failed / 1,531 passed / 6 skipped tests.
  Existing localhost tests failed `listen EPERM` and subprocess tests lost
  stdout. All these cases passed in the corrected outside-sandbox run.
  No assertions were weakened and no application fix was made for those
  environment failures.
- `npm run build` passed after the final code/test edits.
- `openspec validate add-natural-scene-pauses --strict` passed.
- `git diff --check` passed.

Public-surface/ledger review: source readers expose full alignment and sample
format; pacing contract/validation is public through `src/index.ts`. Real
startup still does not select the policy or produce paced successors. Source
WAV probing/materialization, active caption publication and package validation
remain assigned to their original later tasks. No new dependency or env var;
no Closed/Deferred transition. Both ledgers agree: project 35 Closed,
3 Deferred, 2 In progress (PIL-39/40), 2 Open (PIL-41/42); local 2 In progress,
2 Open. Reciprocal PIL/ICL links resolve.

Cleanup: the new filesystem test creates and removes its own `/tmp/pacing-inputs-*`
root. No generated repository smoke artifacts were added. Tracked
`.dev-server/backend.log` was already modified on entry and was not restored
or edited by this task; the user's existing server remains untouched.

Continuation assessment (user subsequently chose handoff):
- Current session load: complete change artifacts, shared schema/protocols,
  policy and coverage contracts, adapter code, focused/full-suite evidence and
  ledger state are loaded. No platform context meter is available; no
  percentage is inferred. The sandbox failure is resolved.
- Next section: three substantial behavior tasks for semantic matching,
  bounded PCM quiet detection and deterministic source/visibility mapping.
  Algorithm and acoustic evidence carry more risk than Section 1; all major
  seams were included in the approved checkpoint. No implementation of those
  tasks has started.
- Recoverability: approved interfaces, exact commands, RED/GREEN evidence,
  public surfaces and remaining owners are durable here and in the ledgers.
  The next task is unambiguously 2.1. Build check stays `npm run build`.
- Recommendation: continue this phase in the current session, retaining
  current timing-contract context. A user-selected fresh-session handoff can
  preserve these same decisions without relying on tacit state.

The user selected “write the handoff”. Section 2 was not started.

## Mid-phase handoff verification

User choice: write the mid-phase handoff and stop for a fresh session. The
original recommendation was to continue because the contracts were fresh;
the user selected handoff. The assessment and approved interfaces above remain
binding. No earlier `handoff.md` exists; this is the first authoritative handoff.

Focused recheck after the user's handoff selection:
`npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline/timeline-coverage-validation.test.ts tests/13_production-narration-timeline/timeline-command-integration.test.ts tests/13_production-narration-timeline/timeline-allocation.test.ts tests/13_production-narration-timeline/timeline-contract.test.ts tests/13_production-narration-timeline/timeline-serialization.test.ts tests/13_production-narration-timeline/timeline-persistence.test.ts tests/13_production-narration-timeline/timeline-input-reader.test.ts`
passed: 11 files / 51 tests. No implementation changed since the successful
full suite and build. Documentary checks verify task progress, handoff marker,
branch, build-check continuity, ledger statuses and all written Markdown links.
This is an incomplete-phase checkpoint, not a phase gate or final audit.

Counts remain: project 35 Closed / 3 Deferred / 2 In progress / 2 Open;
local 2 In progress / 2 Open. ICL-1/PIL-39 and ICL-2/PIL-40 remain boundary-only
with later owners; ICL-3/PIL-41 and ICL-4/PIL-42 remain Open. No new transition,
dependency or runtime closure. No generated repository smoke artifacts or
owned processes remain. `.dev-server/backend.log` was modified before this
work and remains untouched by the handoff.
