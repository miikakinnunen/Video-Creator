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

## Task 2-1

Resumed incomplete Phase 1 using the existing approved interfaces. Required
context in the handoff and its supporting evidence reconciled with public code,
checkboxes and ledgers. The working tree was clean on entry (the handoff's old
uncommitted/log note is historical). Focused resume command in the handoff
passed: 11 files / 51 tests. Shared schema and dependency audit reread; no
formal blocked-by change. Project counts: 35 Closed, 3 Deferred, 2 In progress,
2 Open; local: 2 In progress, 2 Open; reciprocal PIL-39–42/ICL-1–4 agree.

Classification: behavior; completion: boundary implementation. Existing
ICL-1/PIL-39 remains In progress; real media inspection/materialization and
setup remain 3.1/6.2, runtime selection 3.4/4.1. No external dependency added.
Public export: `matchSceneSpeechBoundaries(inputs)` returns `matched` with
ordered source-local endpoints and phrase/optional word IDs, or `blocked`
with scene/section/segment-specific `unsafe-scene-boundary` recovery.

Public RED: `npm test -- tests/29_add-natural-scene-pauses/pacing-boundaries.test.ts`
failed all 13 initial tests because the export was absent. Additional RED:
estimated evidence was accepted (1 failed / 15 passed), and locally selected
boundaries could not assign three scenes (1 failed / 16 passed). Corrected
implementation rejects estimated evidence and uses dynamic programming over
all complete ordered assignments. Ranking minimizes summed lexical displacement,
then summed editorial target distance; equivalent best paths block. Every
scene retains original lexical anchors and section linkage. Normalization is
NFKC/case/whitespace/punctuation with internal apostrophes retained; no fuzzy
text, number/abbreviation expansion or dropped words. Full lexical coverage
makes repeated narration monotonic. Phrase-only alignment can split only at
measured complete-phrase endpoints.

Final same test command: 1 file / 18 passed. Scenario map: scene 3→4 complete
sentence; conservative normalization; displaced split sentence; repeated text;
phrase-only evidence; cross-file boundary plus multi-section scene without
internal cut; three-scene global planning; equally ranked ambiguity; missing,
overlap, unrelated text, phrase-only unsplittable sentence, insufficient
completions, bad links, stale hash, estimated/duplicate/nonfinite word evidence.
`npm run build` passed. Earlier build failure was the test's nonexistent
`explanation` section kind, corrected to existing `why_it_matters`.
These tests establish semantic matching only, not acoustic silence or runtime
reachability. Source audio, approval history and existing allocator unchanged.

## Task 2-2

Classification: behavior; completion: boundary implementation. Scenario family:
verified total-silence top-up without word cuts or leading/trailing pauses.
Public RED: `npm test -- tests/29_add-natural-scene-pauses/pacing-silence.test.ts`
failed 14 tests because `planSceneSilence` was absent. GREEN plus extra failure
cases: `npm test -- tests/29_add-natural-scene-pauses` passed 6 files / 72 tests
(including 16 silence cases). `npm run build` passed. One initial assertion
expected exact binary equality for 1.2 seconds; corrected to 10-decimal timing
tolerance, preserving exact zero added-frame assertion.

Public boundary: `planSceneSilence({ inputs, pcmReader, policy? })` returns
planned policy/hash and verified boundaries, or structured blocked recovery.
Injected `PacingPcmReader.readFrames` receives immutable source path/hash/format
and integer half-open range, returns full-scale normalized interleaved PCM or
actionable unavailable result. Real adapter must verify those identities before
reading (3.1); no tool process or storage writes introduced here.

Algorithm-v1 detector: all-channel peak <=0.001 full scale (-60 dBFS), minimum
20 ms quiet run and 10 ms word-edge guards, rounded up at the selected rate.
Scan only the aligned gap in <=4096-frame buffers, require its entire content
quiet before counting it, select sample-rounded global midpoint (file-edge tie
belongs to outgoing source). Existing noise is never trimmed. Floor/ceil gap
edges conservatively include fractional endpoint samples. Insufficient quiet,
conflicting sound, unavailable/thrown/incomplete/nonfinite reads and absent or
invalid sample format block with source/scene recovery. Source duration must
be sample-exact within 1e-7 seconds. Persist threshold/run/guard/insertion frame.

Scenario map: 0.62→1.0 at 1/44.1/48 kHz stereo, nonintegral target ceil, preserved
1.2-second gap with no added frames, right-channel-only sound, low-amplitude
40/32768 phoneme, NaN, 10 ms unsafe gap, unavailable/thrown/short reads,
missing rate/invalid channels, cross-file trailing+leading 0.31+0.31 seconds,
invalid policy before PCM read. Exactly one decision for two scenes; no
leading/trailing decision. Synthetic PCM proves detector mechanics only;
real-speech acoustic/listening acceptance remains 5.3/6.1.

Ledger: ICL-1/PIL-39 remains In progress. Task 2.3 owns maps/visibility; 3.1
owns real media adapter, immutable materialization and tool failures; 6.2 owns
setup documentation. No new external dependency/configuration or closure.

## Task 2-1 punctuation correction

Phase review reopened task 2.1 before the phase gate. Two new public RED
cases (2 failed / 18 passed) showed alignment punctuation was incorrectly
authoritative: absent aligned punctuation rejected a valid approved sentence,
and invented aligned punctuation created a completion absent from the script.
A third RED (1 failed / 20 passed) exposed an honorific period as a false cut.
The corrected matcher derives complete-thought lexical positions from approved
script punctuation after exact stream matching, then requires an actual aligned
word or phrase endpoint there. Known nonterminal abbreviations (mr, mrs, ms,
dr, prof, sr, jr, st, vs, etc, e.g, i.e) do not establish a completion. Decimal
points without following whitespace/end are not terminal punctuation. No
abbreviation/number lexical expansion is introduced. Missing approved punctuation
blocks rather than trusting invented aligner punctuation. The insufficient-
boundaries fixture now removes approved punctuation too, matching that scenario.
Final `npm test -- tests/29_add-natural-scene-pauses` passed 7 files / 85 tests,
including 21 matching cases; `npm run build` passed. Task 2.1 rechecked only
after these proofs. Earlier alignment-punctuation behavior is superseded.

## Task 2-3

Classification: behavior; completion: boundary implementation. Public RED:
`npm test -- tests/29_add-natural-scene-pauses/pacing-plan.test.ts` failed all
8 initial cases because `planScenePacing` was absent. GREEN plus cross-file
cases: `npm test -- tests/29_add-natural-scene-pauses` passed 7 files / 85 tests,
including 10 map cases; `npm run build` passed. Initial exact floating equality
expectations for 3.0/2.6 were corrected to 10-decimal timing tolerances; frame
counts, source bytes, ordering and interval adjacency remain exact assertions.

Public `planScenePacing({ inputs, pcmReader, policy? })` returns `planned` with
`ScenePacingPlan` and total duration or the existing `blocked` issues. It always
starts from original source inputs; outputs carry snapshot source identities,
deterministic range/silence IDs, all source samples in order and only newly
inserted frames as extra duration. Split ranges also persist when longer
natural silence needs no insertion. `mapPacingSourceTime(plan, { segmentId,
sourceSeconds, edge })` returns mapped seconds or undefined for an invalid/
missing source point; edge is start/end, resolving opposite sides of insertion.
Consumers must use this canonical map rather than raw cumulative durations.
Derived media and production captions remain absent; captionMappings is empty
until task 3.2. A plan is not a ready coordinated successor.

Scenario map: default speech 2.0→3.0 and visual switch 2.6 (0.6/0.4 ownership);
byte-for-byte reassembled original stereo PCM, exact adjacent frame ranges,
continuous source+new-silence clock; split-edge mapping; shorter 0.3-second
actual gap/0.15 lead-in; existing 1.2-second gap without extra duration;
repeat equivalence and 1.2-second retuning without source mutation; single-scene
internals unchanged; mixed 48/44.1 kHz section boundary and two sections in one
scene without a pause; unsafe PCM produces no partial plan.

Ledger: ICL-1/PIL-39 remains In progress with 3.1/6.2 owning real source media
and setup; ICL-2/PIL-40 retains 3.2–3.4/4.3 for mapped captions, activation and
reachability. No external dependency, runtime capability or Closed/Deferred
transition claimed. Original WAVs and external projects remain untouched.

## Phase 1 public-surface and integration audit

Re-read the complete phase-relevant design decisions (1–4 and caption/map
constraints), public contracts, export list, input/runtime factory, timeline
service, backend startup/route and typed timeline dispatcher. The phase surface
includes prior tasks 1.2–1.3, not just this session's additions.

Unconditional discriminant/value inventory:
- `ResolveScenePacingPolicyResult.status`: `resolved | blocked`;
  `ScenePacingPolicy.algorithmVersion`: `1`; `ScenePacingPlan.schemaVersion`: `1`.
- `MatchSceneSpeechBoundariesResult.status`: `matched | blocked`.
- `PlanSceneSilenceResult.status`: `planned | blocked`.
- `PlanScenePacingResult.status`: `planned | blocked`.
- `PacingPcmReader.readFrames` result status: `read | unavailable`.
- `mapPacingSourceTime` edge: `start | end`; result: number or undefined.
- Input reader upstream status: `current | blocked`; composed: `ready | blocked`.
- Existing timeline span kind: `spoken | pause | transition`; readiness:
  `ready | blocked | stale`; generation: `generated | blocked`.
- Phase-introduced issue literals: `invalid-pacing-policy`,
  `pacing-regeneration-required`, `stale-pacing-policy`, `invalid-pacing-plan`,
  `unsafe-scene-boundary`. Complete existing+new issue set remains
  `src/timeline/index.ts:40`: those five plus `unsupported-schema-version`,
  `malformed-field`, `missing-script-approval`, `stale-script-approval`,
  `missing-storyboard-approval`, `stale-storyboard-approval`, `missing-timeline`,
  `ambiguous-storyboard-linkage`, `missing-narration`, `non-renderable-audio`,
  `missing-speech-timing`, `stale-speech-timing`, `missing-caption-cues`,
  `stale-caption-cues`, `input-hash-mismatch`, `invalid-span-order`,
  `overlapping-spans`, `unexplained-gap`, `incomplete-scene-coverage`,
  `incomplete-script-coverage`, `incomplete-audio-coverage`,
  `incomplete-caption-coverage`, `duration-mismatch`, `persistence-failed`.
  Preserve existing command operations `generate | read | validate | readiness`
  and `command-not-provided | timeline-generated | timeline-read |
  timeline-validated | timeline-readiness-read` result codes during wiring.

Exact public values/contracts later phases must consume:
- `src/timeline/scene-pacing-policy.ts:13`: the ONE frozen default, pause 1.0,
  lead-in 0.4, algorithm 1. Use resolved policy/hash consistently. No env var.
- `src/timeline/scene-pacing-plan.ts:76`: optional timeline `pacing` extension;
  `sourceInputs`, `sourceRanges`, `insertedSilences`, `boundaries`,
  `sceneVisibility`, `captionMappings`, optional `productionCaptions`.
  Range `derivedMedia` is assigned only after actual materialization/probing.
  Source caption identity binds sourceInputs; active mapped identity binds
  timeline.inputs.captions AND plan.productionCaptions. Metadata is not bytes.
- `src/timeline/scene-speech-boundaries.ts:42`: public semantic matching,
  original lexical order, approved-script thought positions, measured endpoints,
  global ranking and conservative recovery; phase evidence Task 2-1 correction
  supersedes the earlier punctuation implementation.
- `src/timeline/scene-silence-planner.ts:12`: reader receives source artifact,
  original audio hash, sample rate/channels and half-open integer frame bounds;
  return exactly that range, normalized interleaved samples with every channel.
  A future adapter could downmix/resample/use the wrong file while all current
  domain tests/build pass: task 3.1 MUST verify real identity/format/bytes.
- `src/timeline/scene-silence-planner.ts:40`: algorithm-v1 peak 0.001, quiet
  0.02 seconds, guards 0.01 seconds, maximum read 4096 frames. Full proposed
  gap must be quiet, midpoint rounded to sample, cross-file tie outgoing.
  These are conservative algorithm choices, not real-speech listening proof.
- `src/timeline/scene-pacing-planner.ts:14` and `:29`: public time mapping and
  planning. Preserve edge semantics across insertion; preserve sample precision
  (1e-7-second comparisons, 1e-7-frame ceil correction). Never rebuild offsets
  from cumulative raw segment durations in downstream caption/package consumers.
  Range/silence IDs are `source-range-N` / `scene-silence-N` (one-based),
  local to the source-bound plan; they are not globally unique artifact paths.
- `src/timeline/index.ts:16`: active path remains
  `artifacts/production-timeline/active.json`, stale marker
  `artifacts/production-timeline/stale.json`, immutable versions under
  `artifacts/production-timeline/versions`. No schema rewrite on legacy reads.
- `src/timeline/production-timeline-service.ts:22`: optional `pacingPolicy`
  currently protects validation/readiness only. `generate` still uses legacy
  allocator. `src/timeline/production-timeline-runtime.ts:29` does not select
  the policy or instantiate PCM/media publication. `src/backend/start.ts:387`
  constructs this factory, and `src/backend/server.ts:610` still generates with
  `nonSpeech: []`. `src/entrypoint/timeline-command.ts` still dispatches to
  this same service. These are exact tasks 3.4/4.1 obligations, not phase
  completion defects hidden behind a runtime-capability claim.

Dependency/configuration resweep:
- No formal blocked-by change. Related shipped caption grouping is preserved;
  no state/ledger in that archived change was edited. Current editorial links,
  approvals, source sample/timing identities and caption provenance are consumed
  at the public boundary. Other consumed capability portions remain owned by
  tasks 3.1–4.3 and 5.1–6.3; planning-audit.md still accurately maps them.
- Validated policy and bad-policy recovery have public tests; full alignment,
  source hash and sample-format failures have scoped recovery. Actual source
  access/FFprobe/FFmpeg identity and writable staged media are not implemented
  or claimed. ICL-1/PIL-39 owns real inspection (3.1) and setup docs (6.2).
- No new credential, model/provider, binary, service, port, flag, database,
  bucket, webhook, env var or deployment/migration requirement in Phase 1.
  The injected PCM seam does not prove local-tool availability. Existing
  FFprobe/FFmpeg and storage setup/failures remain explicitly unclosed in
  ICL-1/2; runtime setup/readiness in ICL-3; renderer/browser in ICL-4.

Completion/ledger audit:
- 1.1: not runtime-facing, mechanical fixtures. 1.2, 1.3, 2.1, 2.2, 2.3:
  verified boundary implementation, no claimed startup/route/UI capability.
- ICL-1/PIL-39 In progress: semantic/PCM/sample-map boundary verified;
  actual source chunks/adapter/probing 3.1 and discoverable setup 6.2 remain.
- ICL-2/PIL-40 In progress: source/production identity validation verified;
  actual mapped formats/activation/concurrency/restart 3.2–3.4/4.3/6.3 remain.
- ICL-3/PIL-41 Open: normal startup/route/command/UI 4.1–4.3, setup 6.2.
- ICL-4/PIL-42 Open: package placements, real render and disposable listening
  acceptance 5.1–5.3/6.1–6.3. Original external project remains untouched.
- Project counts from all 42 index rows: 35 Closed, 3 Deferred, 2 In progress,
  2 Open; local 2 In progress, 2 Open. Reciprocal links/statuses verified.
  Unrelated Deferred PIL-6/36/37 retain their named handoff/video/source-upload
  owners/triggers and do not block boundary-only pacing work.
- No Closed/Deferred transition attempted; no archived closure reused as proof
  of pacing. Closure-checklist reachability/configuration items are deliberately
  incomplete with exact later owners. No ownerless or false-ready path found.

Design divergence: none in phase scope. Exact lexical normalization, approved
punctuation, abbreviation exclusions, detector settings, guarded full-gap scan,
midpoint tie and global ranking are the design's implementation choices.
Conservative recovery can reject ambiguous input; it never falls back to
proportional mid-sentence cuts. Real-language/alignment and acoustic acceptance
on disposable double-slit inputs remains 5.3/6.1; current synthetic fixtures
cannot establish it. No additional public contract needs phase-plan revision.

## Phase gate

Phase 1 complete: Sections 1–2, 6/6 tasks; overall 6/19. Phase 2 not started.
Branch `add-natural-scene-pauses`, schema `spec-driven`.

Executed gates on final implementation:
- `npm test -- --maxWorkers=2` outside sandbox, redirected to
  `/tmp/natural-scene-pauses-phase1-full-tests.log`: exit 0, 338 files passed /
  5 opt-in files skipped, 1,612 tests passed / 6 opt-in tests skipped, 112.03s.
  Outside-sandbox execution followed prior handoff's proven localhost/subprocess
  restriction; no failing sandbox rerun or weakened assertion this session.
- Post-suite `npm run build`: exit 0, TypeScript check clean. Reuses the
  approved command from the initial interface checkpoint/current handoff.
- `openspec validate add-natural-scene-pauses --strict`: passed.
- `git diff --check`: passed before documentary handoff replacement; final
  documentary/link/progress check follows in the handoff verification below.
- Focused phase selection `npm test -- tests/29_add-natural-scene-pauses`:
  7 files / 85 tests passed (21 matching, 16 quiet planning, 10 clock mapping,
  21 coverage, 12 policy, 4 fixture and 1 runtime-input tests).

Integration/public-surface/dependency/configuration audit is recorded in
[Phase 1 audit](#phase-1-public-surface-and-integration-audit). No Closed or
Deferred transitions. Project: 35 Closed, 3 Deferred, 2 In progress, 2 Open;
local: 2 In progress, 2 Open. The four active obligations have exact later
owners and are compatible with every completed task's boundary-only level.
No runtime/speech/listening/render completion is inferred from domain tests.

Cleanup: no composition, media, external project, model, manual server or
persistent project mutation was performed. Two pre-existing tracked PID files
(`.dev-server/backend.pid`, `.dev-server/frontend.pid`) were absent after the
suite; restored exact clean-entry HEAD bytes. Their recorded PIDs 4174/4175
had no running processes when checked. No user server was manually started or
stopped; no log modifications remain. Test process exited; only intended
source/tests/OpenSpec/ledger changes remain in the working tree.

## Superseded handoff Phase 1 Section 1

Historical incomplete-phase checkpoint, superseded by the completed Phase 1
handoff after the gate. Original base was the change root; Markdown links
below were rebased one directory to preserve their targets. Its old task,
working-tree and verification state is historical, not the current authority.

<!-- HISTORICAL-MID-PHASE-HANDOFF:1 -->
# ↳ Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Change/schema/branch:** `add-natural-scene-pauses` / `spec-driven` / `add-natural-scene-pauses`
**Trigger:** Section 1 completed · recommendation: continue while timing contracts were fresh · user chose: handoff (“write the handoff”).
**Boundary assessment:** Complete artifacts, contracts, ledger state and resolved sandbox investigation were loaded; no context percentage was inferred. Section 2 has three substantial behavior tasks for matching, PCM verification and mapping. Decisions and exact evidence are durable; no tacit runtime setup must be recovered. See [assessment](../evidence/phase-1.md#section-1-verification-and-continuation-checkpoint).
**Progress:** 3/19 overall · Phase 1: 3/6 · phases 2–3 not started.
**Completed section:** 1. Pacing policy and production clock contract.
**Next section:** 2. Safe boundary selection and silence planning.
**Last completed task:** 1.3 Canonical coverage/freshness contracts.
**Next task:** 2.1 Monotonic approved-scene narration matching to aligned complete thoughts; weights are secondary targets. Cover repeated text, same-WAV scenes, multi-section scenes, phrase-only alignment, insufficient boundaries and ambiguous/missing timing.
**Test directory:** `tests/29_add-natural-scene-pauses/`
**Build check:** `npm run build` · [approved checkpoint](../evidence/phase-1.md#approved-scope-and-interfaces). Reuse at the phase/final gate.

**Focused verification:**
- `npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline/timeline-coverage-validation.test.ts tests/13_production-narration-timeline/timeline-command-integration.test.ts tests/13_production-narration-timeline/timeline-allocation.test.ts tests/13_production-narration-timeline/timeline-contract.test.ts tests/13_production-narration-timeline/timeline-serialization.test.ts tests/13_production-narration-timeline/timeline-persistence.test.ts tests/13_production-narration-timeline/timeline-input-reader.test.ts` → 11 files / 51 tests passed. Rerun before editing on resume.
- `git diff --check` → passed. Document/link/progress checks → passed; [handoff proof](../evidence/phase-1.md#mid-phase-handoff-verification).
- Earlier shared-surface verification: full suite 1,565 passed / 6 skipped, build and strict OpenSpec validation passed. [Exact commands, sandbox correction and scope](../evidence/phase-1.md#section-1-verification-and-continuation-checkpoint). This does not replace Phase 1's later gate.

**RED/GREEN evidence since previous handoff:**
- 1.1: mechanical fixtures; 4 checks passed. User-approved task correction preserves acceptance requirements and puts each RED–GREEN cycle with its implementation owner. [Proof](../evidence/phase-1.md#task-1-1).
- 1.2: public policy and adapter RED → GREEN; legacy serialization/persistence compatible. [Proof](../evidence/phase-1.md#task-1-2).
- 1.3: coverage, freshness, provenance and readiness RED → GREEN; final 21-case coverage matrix passed. [Scenario map](../evidence/phase-1.md#task-1-3).

**Changed public surfaces and carried decisions:**
- [Policy](../../../../src/timeline/scene-pacing-policy.ts): `resolveScenePacingPolicy(override?)` returns `resolved` with policy/hash or `blocked` with typed issues. One frozen default: 1.0-second total silence, 0.4-second incoming visual lead-in, algorithm version 1. Override changes must not mutate defaults.
- [Plan contract](../../../../src/timeline/scene-pacing-plan.ts): `ScenePacingPlan` schema version 1; source identities, half-open integer sample-frame ranges, inserted-silence frames, boundary provenance, separate visibility intervals, mapped captions and optional derived media/output identities. Source range production offsets form the time map. Natural silence stays inside source ranges; only new frames add duration.
- [Timeline contract](../../../../src/timeline/index.ts): timeline schema remains 1 with optional separately versioned `pacing`. Legacy remains readable; selecting a pacing policy requires explicit legacy regeneration. New typed issues cover invalid/stale policy, missing regeneration, invalid plans and unsafe boundaries.
- [Input reader](../../../../src/timeline/timeline-input-reader.ts) and [runtime adapter](../../../../src/timeline/production-timeline-runtime.ts): source phrase/word alignment and verified sample rate/channels are preserved; approved scene narration already comes from structured scenes. `createProductionTimelineRuntimeInputReader` is exported. Optional slots support legacy consumers; pacing must reject missing evidence rather than infer safe speech.
- [Coverage](../../../../src/timeline/timeline-coverage.ts) / [pacing validation](../../../../src/timeline/pacing-validation.ts): optional `{ pacingPolicy }`, exact source/frame and production-clock accounting, mapped cue/word/phrase identities, ordered visibility and policy/source freshness. Source identities are in `pacing.sourceInputs`; timeline `inputs.captions` binds production outputs, not raw source captions. Numerical comparisons allow 1e-7 seconds; inserted sample rounding allows 1e-7 frame roundoff. Caption scene-edge checks retain canonical millisecond tolerance.
- [Service](../../../../src/timeline/production-timeline-service.ts): injected optional `pacingPolicy` affects validation/readiness. Missing materialized media/production-caption metadata blocks ready status. Default runtime has NOT selected the policy, and generation still uses the old allocator. Phase 1 completion is boundary implementation only.
- Public exports are in [src/index.ts](../../../../src/index.ts). Do not reconstruct source offsets from raw cumulative durations in future consumers.
- Reuse the approved Phase 1 interface approach after code/evidence cross-check; no new phase/interface approval is needed if unchanged. Keep tasks sequential and obey section/phase gates. No bounded batch was approved.

**Required context:**
- [Tasks and phase plan](../tasks.md): exact remaining scope. Phase 1 ends after 2.3; stop at its verified phase boundary before Phase 2.
- [Proposal](../proposal.md) and [design](../design.md): complete-thought matching, conservative normalization, measured usable silence, total-silence semantics, common clock and immutable history.
- Complete [production timeline delta](../specs/production-timeline/spec.md), [narration delta](../specs/narration-subtitle-pipeline/spec.md), [shell delta](../specs/local-frontend-backend-shell/spec.md), and [package delta](../specs/render-package-lifecycle/spec.md): cross-capability invariants and later owners.
- [Approved interfaces](../evidence/phase-1.md#approved-scope-and-interfaces), public source files above, and [test fixtures](../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-fixtures.ts): cross-check contracts and expected sample/provenance semantics before task 2.1. Synthetic PCM markers are not real-speech acoustic evidence.
- [Local ledger](../integration-ledger.md) and [planning audit](../planning-audit.md): exact ownership, dependency/setup requirements. No formal blocked-by change exists.

**Supporting evidence:**
- [Tasks 1.1](../evidence/phase-1.md#task-1-1), [1.2](../evidence/phase-1.md#task-1-2), [1.3](../evidence/phase-1.md#task-1-3): classification, public RED, passing scenario map and proof limitations.
- [Section checks](../evidence/phase-1.md#section-1-verification-and-continuation-checkpoint) and [handoff checks](../evidence/phase-1.md#mid-phase-handoff-verification): current verification, build provenance, counts and cleanup. Existing localhost/subprocess tests need execution outside the restricted sandbox for full-suite verification; the corrected run passed.

**Integration ledger state:** [Project index](../../../../planning/integration-ledger.md): 35 Closed, 3 Deferred, 2 In progress, 2 Open; [project archive](../../../../planning/integration-ledger-closed.md) contains closed records (do not bulk-load). [Local ledger](../integration-ledger.md): 2 In progress, 2 Open. All reciprocal links/statuses agree; nothing was Closed/Deferred in this phase. Existing Deferred PIL-6/36/37 (agent handoffs, video intake, real source screenshot upload) remain outside this change and do not block these tasks.
**Unresolved obligations:**
- ICL-1/PIL-39 In progress: tasks 2.1–2.3 own matching, PCM quiet verification, deterministic source and visibility planning. Task 3.1 owns immutable chunk materialization/probing; 6.2 owns actionable tool/setup docs. Detector thresholds and conservative matching need evidence; never weaken safety to fit a weighted target.
- ICL-2/PIL-40 In progress: tasks 3.2–3.4/4.3/6.3 own actual mapped exports, coordinated activation, concurrency/restart recovery and runtime freshness. Metadata validation does not establish real bytes or atomic publication.
- ICL-3/PIL-41 Open: tasks 4.1–4.3/6.2 own normal-startup policy injection, route/command/UI reachability, durable recovery and setup. Model-free retuning proof belongs to 3.4/4.3, not fixture assertions.
- ICL-4/PIL-42 Open: tasks 5.1–5.3/6.1–6.3 own frozen package placement validation, real renders and disposable double-slit listening/visual acceptance. Do not edit the original external project.
- Existing `.dev-server/backend.log` was modified before this work; leave the user's running server/log state alone. All implementation remains uncommitted in this shared working tree.

**Resume:** Clear context → `/opsx:apply add-natural-scene-pauses` (or `$openspec-apply-change add-natural-scene-pauses`). Cross-check this incomplete-phase handoff and rerun focused checks, then resume task 2.1 within the already approved Phase 1.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:1 -->


## Completed-phase handoff verification

Replaced the sole current handoff with `PHASE-HANDOFF:1`, only after suite,
post-suite build and integration/public-surface gates passed. Preserved the
previous incomplete Section 1 handoff in [historical copy](#superseded-handoff-phase-1-section-1),
rebasing its relative Markdown links and marking it historical. Build command
continuity is `npm run build`; no new approval/skip inferred. Next phase is
Sections 3–4, seven tasks; exact next task 3.1. No Phase 2 code started.

Final documentary checks: Python link/progress audit verifies local Markdown
file/anchor targets in current handoff/evidence/local ledger, relevant PIL-39–42
links, unique handoff marker, 6 checked / 13 pending tasks and 42 unique project
index IDs with matching active/local statuses; `git diff --check` and
`openspec validate add-natural-scene-pauses --strict` pass. Working tree has
only intended implementation/tests/OpenSpec/ledger edits; tracked PID files
match entry bytes and no smoke logs/media/compositions remain. No Closed or
Deferred mutation; counts/owners match the Phase 1 audit above. This is a
verified completed-phase handoff, not whole-change completion.


## Superseded handoff Phase 1 completed phase

Historical completed Phase 1 handoff (Sections 1–2, 6/19), superseded by the
user-selected Phase 2 Section 3 handoff. This block is not a resume selector.
Relative links were rebased from the change root to this evidence directory.

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
# ↳ Phase 1 Handoff — Sections 1–2 complete

**Change/schema/branch:** `add-natural-scene-pauses` / `spec-driven` / `add-natural-scene-pauses`
**Progress:** 6/19 · Phase 1: 6/6 · phases 2–3 not started.
**Gate:** ✓ 1,612 passed / 6 opt-in skipped; build clean; strict OpenSpec validation and diff check pass. [Exact gate proof](../evidence/phase-1.md#phase-gate).
**Build check:** `npm run build` — retain at the next phase/final gate.
**Test directory:** `tests/29_add-natural-scene-pauses/`

**Decisions carried forward:**
- One [frozen policy](../../../../src/timeline/scene-pacing-policy.ts): target total silence 1.0 seconds, incoming visual lead-in 0.4, algorithm version 1. Overrides resolve to policy/hash; no env var or settings screen.
- [Source-bound plan](../../../../src/timeline/scene-pacing-plan.ts): timeline schema stays 1; optional pacing schema 1. Every source frame appears once in ordered half-open ranges. Natural silence stays inside source ranges; only inserted frames add duration. `sceneVisibility` is independent from source playback spans.
- [Semantic matcher](../../../../src/timeline/scene-speech-boundaries.ts): full approved lexical stream is matched monotonically; approved-script punctuation establishes thought candidates, measured aligned word/phrase endpoints establish timing. No fuzzy matching, dropped words or number/abbreviation expansion. Known nonterminal abbreviations cannot create completion. Global ranking minimizes lexical displacement before editorial time distance; equal best assignments block. Each scene retains lexical anchors/section linkage. Phrase-only timing needs a measured complete-thought endpoint.
- [Quiet planner](../../../../src/timeline/scene-silence-planner.ts): inject `PacingPcmReader`; verify all channels across the complete proposed gap in <=4096-frame reads. Algorithm 1 uses maximum peak 0.001 full scale, minimum 20 ms quiet run, 10 ms word guards and sample-rounded midpoint (file-edge tie outgoing). Count cross-file trailing/leading quiet once; preserve longer gaps; unsafe/missing evidence returns scoped recovery. Synthetic PCM is not real-speech listening evidence.
- [Canonical planner/map](../../../../src/timeline/scene-pacing-planner.ts): `planScenePacing` returns the source/production map and visual intervals. `mapPacingSourceTime` distinguishes `start` and `end` at inserted splits. Default one-second gap switches 0.6 seconds after outgoing speech / 0.4 before incoming speech; short gaps cap lead-in at half. Preserve sample precision and 1e-7-second comparison tolerance; no raw cumulative-offset reconstruction by consumers.
- Planner `captionMappings` remains empty and `productionCaptions`/range `derivedMedia` absent until Phase 2; a plan is not a ready successor. Source caption identity lives in `pacing.sourceInputs`, mapped output identity belongs to `timeline.inputs.captions` and `pacing.productionCaptions`.
- [Service](../../../../src/timeline/production-timeline-service.ts) optional `pacingPolicy` protects readiness/freshness but generation still uses the legacy allocator. [Runtime factory](../../../../src/timeline/production-timeline-runtime.ts) exposes full-alignment/sample-format inputs but does not select pacing or create the real media adapter yet. Backend route/startup and typed command remain Phase 2 owners.

**Patterns established:**
- Injectable immutable-source readers; structured `blocked` results with scene/section/segment recovery. No source mutation, resynthesis, trimming, resampling or downmixing.
- Start every regeneration from ORIGINAL audio/alignment. Hash/format-bind real PCM reads and probe materialized chunks independently of planned metadata. Preserve history and never advertise a partially published successor.
- Keep behavior tasks sequential with public RED–GREEN evidence, one task at a time; no bounded batch approved. Section gates remain user-blocking. Phase 2 requires its normal new-phase interface approval; Phase 1 approval does not authorize an unreviewed new seam.
- Keep proof once in phase evidence and current ledgers concise. All changes from this session remain uncommitted.

**Approved contract sketches used by later phases:**
- Semantic match `matched | blocked`; quiet planning `planned | blocked`; pacing planning `planned | blocked`; PCM reader `read | unavailable`; map `start | end` to number/undefined. Policy `resolved | blocked`, schema/algorithm both 1. Full unconditional discriminants, issue set, exact public paths/fields and downstream conventions are mandatory [audit context](../evidence/phase-1.md#phase-1-public-surface-and-integration-audit).
- `PacingPcmReader.readFrames` takes segment/path/original hash/sample rate/channels and integer start/end frames; returns exact full-scale normalized interleaved PCM or actionable unavailability. Task 3.1 owns the actual hash/format/file/tool contract, not a mocked-reader proof.
- Legacy data stays readable. Selected-policy readiness requires explicit regeneration; missing mapped media/captions cannot be ready. Keep explicit non-speech and read/validate/readiness command contracts while wiring generation.

**Design divergence:** None in Phase 1 scope. Conservative matching/detector choices and the punctuation correction are detailed in [audit](../evidence/phase-1.md#phase-1-public-surface-and-integration-audit) and [correction proof](../evidence/phase-1.md#task-2-1-punctuation-correction).

**Next phase covers:** Sections 3–4 — derived media and production caption successors; default startup, commands and operator recovery (7 tasks).
**Next task:** 3.1 Materialize/probe immutable source-range PCM chunks through a production adapter, preserve original WAV hashes, and return typed missing-tool/media/storage failures; verify source samples and actual inserted silence independently of plan metadata.
**Focused checks for next phase:**
- `npm test -- tests/29_add-natural-scene-pauses` — current semantic/quiet/map/coverage/policy/input contracts, 7 files / 85 tests.
- `npm test -- tests/13_production-narration-timeline` — existing timeline service/command/persistence/runtime compatibility while wiring successors.
- Full suite needs outside-sandbox localhost/subprocess execution as recorded in gate proof; use the exact build command above.

**Required context:**
- Complete [tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md) and [planning dependency/configuration audit](../planning-audit.md).
- Complete delta specs: [production timeline](../specs/production-timeline/spec.md), [narration/subtitles](../specs/narration-subtitle-pipeline/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md), [package lifecycle](../specs/render-package-lifecycle/spec.md).
- [Approved scope/interfaces](../evidence/phase-1.md#approved-scope-and-interfaces), [full public-surface/integration sweep](../evidence/phase-1.md#phase-1-public-surface-and-integration-audit), source files linked above and [input reader](../../../../src/timeline/timeline-input-reader.ts), [coverage](../../../../src/timeline/timeline-coverage.ts), [pacing validation](../../../../src/timeline/pacing-validation.ts), [public exports](../../../../src/index.ts): cross-check carried contracts before Phase 2 interface checkpoint.
- [Synthetic fixture](../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-fixtures.ts) and [plan tests](../../../../tests/29_add-natural-scene-pauses/pacing-plan.test.ts): frame/clock/provenance conventions, not real acoustic acceptance.
- [Change-local ledger](../integration-ledger.md) and [project index](../../../../planning/integration-ledger.md); read only relevant archive blocks from [project archive](../../../../planning/integration-ledger-closed.md).

**Supporting evidence:**
- [1.2](../evidence/phase-1.md#task-1-2) / [1.3](../evidence/phase-1.md#task-1-3): policy, full input adapter, coverage/freshness/provenance/legacy contracts.
- [2.1](../evidence/phase-1.md#task-2-1) and [punctuation correction](../evidence/phase-1.md#task-2-1-punctuation-correction): matching RED/GREEN and global assignment.
- [2.2](../evidence/phase-1.md#task-2-2): bounded injected PCM verification and failure scenarios.
- [2.3](../evidence/phase-1.md#task-2-3): exact sample map, independent visibility, retuning and section-join cases.
- [Current phase gate](../evidence/phase-1.md#phase-gate) and [handoff verification](../evidence/phase-1.md#completed-phase-handoff-verification): suite/build/validation, cleanup, progress, links and ledger checks.

**Integration closure status:** Project 35 Closed, 3 Deferred, 2 In progress, 2 Open; local 2 In progress, 2 Open. No Closed/Deferred transitions in Phase 1.
- ICL-1/PIL-39 In progress: Phase 1 boundary planning verified; actual media/PCM identity/materialization/probing task 3.1, setup 6.2, real speech acceptance 5.3/6.1.
- ICL-2/PIL-40 In progress: mapped caption bytes and coordinated/recoverable activation 3.2–3.4/4.3/6.3.
- ICL-3/PIL-41 Open: normal startup/route/command/UI reachability/recovery 4.1–4.3, setup 6.2. Pause-only no-model proof belongs to 3.4/4.3.
- ICL-4/PIL-42 Open: frozen package placements and real render 5.1–5.3; disposable double-slit 0.9/1.0/1.2 listening/visual acceptance and documentation/final closure 6.1–6.3. Do not edit the original external project.
- Unrelated Deferred PIL-6/36/37 retain agent-handoff, video-intake and source screenshot-upload owners/triggers; pacing does not reopen them.

**Resume:** Clear context → `/opsx:apply add-natural-scene-pauses` (or `$openspec-apply-change add-natural-scene-pauses`). Cross-check this completed Phase 1 handoff; present Phase 2's interface checkpoint before implementation.
<!-- END-HISTORICAL-PHASE-HANDOFF:1 -->
