# Phase 2 evidence

## Approved scope and interfaces

User approved the Phase 2 checkpoint with “it does”. Scope: Sections 3–4,
seven tasks, task-by-task public RED–GREEN–REFACTOR; no bounded batch.
Branch/schema: add-natural-scene-pauses / spec-driven. Stable test directory:
`tests/29_add-natural-scene-pauses/`. Build check: `npm run build`.

Approved seams:
- Production media adapter implements PacingPcmReader and materializes immutable,
  hash-bound WAV chunks; typed tool/media/storage failures. Inject project
  location and probing; source data never mutated. Owned temporary files only.
- Caption mapping through canonical source/production map and existing formatter;
  coordinated JSON/SRT/VTT or scene-specific formatting recovery.
- Versioned recoverable activation journal, staged immutable successors,
  project locking and upstream identity rechecks before coordinated activation.
- Existing timeline service/route/command and narration UI consume one shared
  policy, preserve explicit non-speech contracts and expose durable blockers
  and successor-package guidance. No new settings screen or model invocation.

Runtime result sketches retain `generated | blocked`, readiness
`ready | stale | blocked`; PCM `read | unavailable`; materialization
`materialized | blocked`. New journal schema 1 binds prior/next identities and
activation state; only a complete committed set can be ready. Typed command
override resolves to policy/hash; default readiness remains runtime-policy-bound.

Startup cross-check: complete current handoff and Required context reconciled
against code; service generation still legacy and real media adapter absent,
as reported. No formal blocked-by change. Project ledger: 35 Closed, 3 Deferred,
2 In progress, 2 Open; local: 2 In progress, 2 Open; PIL-39–42 links/statuses
agree. No archived closure reused as pacing proof. Focused startup command
`npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline`
passed 34 files / 162 tests. Working tree clean before approval recording.

ICL-1/PIL-39 progresses real media in 3.1; setup remains 6.2. ICL-2/PIL-40
progresses captions/publication in 3.2–3.4/4.3; final closure remains 6.3.
ICL-3/PIL-41 startup/UI/recovery belongs to 4.1–4.3. ICL-4/PIL-42 package,
render/listening acceptance remains Phase 3. Unrelated deferrals unchanged.

## Task 3-1

Classification: behavior; completion: boundary implementation, runtime wiring
3.4/4.1; tool/setup docs 6.2. Public RED:
`npm test -- tests/29_add-natural-scene-pauses/pacing-media.test.ts` failed
8 tests because createPacingMediaAdapter was absent. GREEN: same selection
passed 8, expanded to 10 acceptance cases. Final selection
`npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline`
passed 35 files / 172 tests. `npm run build` passed after correcting TypeScript
control-flow narrowing at the malformed WAV guard; no runtime assertion weakened.
`git diff --check` passed.

Acceptance map: real 24 kHz mono / 44.1 kHz stereo / 48 kHz stereo WAVs
are read normalized with all channels; every chunk is independently FFprobe
inspected for codec/rate/channels/size/duration, SHA-256 addressed and retained
without replacing prior bytes. Concatenated actual chunk PCM equals original
source PCM byte-for-byte; independently scheduled zeros plus existing source
silence measure one second and five seconds total. Repeat output is identical,
original full WAV bytes/hashes unchanged. Missing/changed sources, wrong
format/ranges, compressed/malformed WAV, escaped symlink, absent FFprobe,
probe/sample disagreement, corrupt stored chunks and unavailable storage
return scoped typed recovery. Tests use cleaned disposable /tmp projects.
No manifest registration, activation, model or user-project mutation.

Public surfaces: createPacingMediaAdapter({projectPath, ffprobeExecutable?,
probe?}) returns PacingMediaAdapter: readFrames `read | unavailable`,
materialize({plan}) `materialized | blocked` with derivedMedia on sourceRanges.
New timeline issue codes: pacing-media-invalid, pacing-tool-unavailable,
pacing-storage-failed. Native bounded PCM s16le copies avoid FFmpeg conversion;
FFprobe is the actual chunk-inspection dependency. No FFmpeg subprocess is
needed for bit-exact source copies; FFmpeg remains the renderer dependency.
No new env var or credential. Source hashing/copying is streamed; quiet reads
are limited to 4096 frames. Owned staging directories are removed. Invalid or
unsupported WAVs block with explicit source recovery rather than conversion.

Ledger delta: ICL-1/PIL-39 remains In progress, real-media boundary now verified;
setup 6.2 and runtime 3.4/4.1 remain. Acoustic real-speech acceptance 5.3/6.1
is not inferred from synthetic marker PCM. No Closed/Deferred transition.

## Task 3-2

Classification: behavior; completion: boundary implementation, activation 3.3,
service/runtime 3.4/4.1. Initial public RED:
`npm test -- tests/29_add-natural-scene-pauses/pacing-captions.test.ts` failed
4 cases because formatPacedCaptions was absent. Additional serialized-provenance
RED failed 2 / passed 3 because rich JSON lacked per-word identities; corrected
with PacedCaptionCue sourceWordIds/sceneId. No correct code removed.
GREEN: `npm test -- tests/29_add-natural-scene-pauses/pacing-captions.test.ts tests/13_production-narration-timeline tests/28_improve-caption-phrase-grouping`
passed 31 files / 96 tests; `npm run build` passed.

Scenario map: a source cue crossing scenes is regrouped from original alignment,
for both inserted and already-long silence. A selected boundary within one
aligned phrase splits groups while retaining the same phrase ID and every word
exactly once/in order. Rich JSON includes word IDs and scene identity; its
intervals exactly equal SRT/VTT global millisecond intervals. Tests independently
check <=20 cps, scene-edge clearing, no overlap with inserted silence, <=300 ms
synchronization displacement, all source text/word order, repeat determinism
and unchanged source plan. Missing word timing and impossible line/readability
allocation return scene/segment-specific issues and no partial exports. Existing
source formatter and caption-grouping regressions remain green.

Public exports: formatPacedCaptions({inputs,plan,options?}) returns
`formatted` with plan/cues/exports or `blocked` with typed
pacing-caption-formatting-failed issues. PacedCaptionCue extends existing cues
with sceneId/sourceWordIds. Shared caption-policy.ts extracts the unchanged
source defaults for reuse. Formatter works across virtual scene/segment windows
on the production clock, preserving global safe gaps and millisecond bounds;
inserted silence is unavailable for display borrowing. No I/O or new external
configuration/dependency. Ledger ICL-2/PIL-40 remains In progress; publication,
source/production readiness and runtime/restart proof remain 3.3–3.4/4.3.

## Task 3-3

Classification: behavior; completion: boundary implementation, callers/readiness
wiring 3.4/4.1. Public RED `npm test -- tests/29_add-natural-scene-pauses/pacing-publication.test.ts`
failed nine cases because the publisher/caption identity boundary was absent.
Intermediate GREEN exposed four read failures caused by JSON property-order
comparison after canonical serialization; canonical identity comparison corrected
this without weakening assertions. Final command
`npm test -- tests/29_add-natural-scene-pauses/pacing-publication.test.ts tests/27_scene-image-intake/coordinated-image-activation.test.ts tests/13_production-narration-timeline/timeline-persistence.test.ts`
passed 3 files / 28 tests, including 10 pacing cases and existing image mutation
regressions. `npm run build` and `git diff --check` passed. New files formatted
with installed Prettier; focused checks repeated after formatting.

Scenario map: complete active timeline + immutable captions + media inventory
and all actual workspace registrations; repeat request reuses identical version
and documents. Faults after staging, timeline write and registration restore
previous active documents/registrations. Actual workspace registration failure
also restores original state. Upstream identity callback rechecked before
staging, before active writes and after registration; source race aborts.
Concurrent requests are excluded by the existing cooperative project lock;
pending journal blocks public inspection even after active timeline write.
Altered caption and media bytes reject both inspection and identical retries.
A real child process exits at after-registration (86), leaving lock/journal;
inspection/recovery block until stopped-owner lock cleanup, then a fresh
publisher restores the exact original project/timeline documents, removes owned
partials and successfully republishes. Divergent newer project metadata is
preserved and keeps recovery blocked rather than being overwritten.

Public surface: createPacingSuccessorPublication({workspace,now,createId,
mutations?,fault?}) exposes publish `published | blocked`, inspect
`ready | missing | blocked`, recover `recovered | blocked`. Injected fault is
an external interruption/storage seam. pacingCaptionIdentity deterministically
binds the three caption byte strings and cues to immutable content-addressed
paths. New issue pacing-publication-failed. Journal schema 1 under
artifacts/production-timeline/transactions/<id>/journal.json contains ID/project,
status pending/committed/rolled-back, exact original document backups/hashes,
recognized written hashes and owned partial paths. Validate the full journal
before recovery. Only recognized owned writes may roll back. Existing version
collisions block; no historical version is overwritten. Existing project lease
(.render-package-visuals.lock) is reused; locks are never stolen.

Caption outputs and media are immutable members; the active timeline binds
production refs while source narration/exports remain on the source clock.
Pending journals disallow ready reads. Immutable unreferenced files may remain
as history; only owned partials are removed. Default readers/startup consume
this consistency boundary in 3.4/4.1. No new dependency/credential/env var;
storage/lock recovery docs remain 6.2. Ledger ICL-2/PIL-40 stays In progress,
with 3.4/4.3 owning runtime/source-freshness/restart and 6.3 final closure.

## Task 3-4

Classification: behavior. Completion: boundary implementation integrated through
an explicitly configured production runtime factory; default backend startup,
route/command and UI reachability remain tasks 4.1–4.3. Public RED:
`npm test -- tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts`
failed 3 / passed 1: generation remained unpaced, changed source SRT did not
stale readiness, and no real chunk was bound. The already-passing source-audio
staleness case protects the coherent behavior family; no correct code removed.

Additional public RED cycles: cross-file trailing-silence range failed legacy
exact-one-span-per-scene/section coverage; absent WAV threw ENOENT from upstream
readers (2 failed / 5 passed). Pacing now permits multiple source ranges per
linked pair while exact sample coverage/placements remain independently
validated; legacy exact-one-span validation is unchanged. Real input readers
return typed source-media recovery for missing/unreadable/escaped files or
throwing timing readers. A ten-second natural gap exposed midpoint-based source
scene assignment (1 failed / 7 passed); select the first aligned word as anchor
instead, with source-only silence retaining linked scene metadata. Source audio
regeneration initially lost segment context (1 failed / 7 passed); propagate
stale-speech-timing plus affected segment and alignment recovery. A TypeScript
readFile overload error was corrected with an explicit Buffer-returning callback.

Scenario map (eight service/factory tests): actual disposable workspace,
source WAVs, cached production timing readiness, real FFprobe chunks,
publication/registrations, service read/validate/readiness and deterministic
regeneration. Pause 1.0 -> 1.2 increases total 5.0 -> 5.2 with a new timeline
version, original WAV/narration state/source exports unchanged and alignment
call count exactly zero. No TTS dependency is constructed by this factory.
Changed source SRT stales the paced successor and regeneration binds its new
source byte identity; absent source VTT blocks the prerequisite. Changed source
WAV stales timing with segment identity and blocks generation while preserving
prior successor bytes. Tampered derived media blocks readiness and read.
A real cross-section split leaves a silent tail range and still covers every
sample; two sections within one scene introduce no pause. Long natural silence
is retained without insertion. Legacy factory callers still generate explicit
editorial non-speech intervals. Editorial/approval readers supply current fixture
evidence; full normal-startup/route/command/approval-history proof remains 4.1/4.3.

Consumed-adapter correction: storage containment regression through the public
media boundary failed 1 / passed 10 (an escaped directory symlink received an
unwanted child directory before rejection). Moved containedProjectFile checks
before parent creation/linking; final media selection passes 11 cases, including
unchanged outside directory. No external original project was touched.

Public surfaces: createPacedTimelineGeneration (generate/verify) is injected as
ProductionTimelineServiceDependencies.pacingGeneration. Service generate uses
it; paced read/validate/readiness verify actual frozen files and registrations.
Runtime factory accepts pacingPolicy and optional pacingMediaOptions, constructs
real adapters/publication only when explicitly selected. Normal startup does
not select it yet: task 4.1. sourceExportHash is an optional legacy-compatible
caption identity field binding original JSON/SRT/VTT bytes; shape validation
checks it and sourceInputs freshness consumes it. Active production refs live
only in timeline.inputs.captions/plan.productionCaptions and workspace active
registrations; source narration state/exports stay on their original clock.

Explicit editorial intervals remain usable through the legacy service/factory.
The opt-in paced generator currently blocks nonempty nonSpeech with actionable
recovery rather than discarding intervals. Task 4.1 explicitly owns compatible
paced placement before default startup/command closure; carried in ICL-3/PIL-41.
No new policy/env variable, credential or model introduced. FFprobe/storage/setup
documentation remains 6.2; real speech/render/listening remains 5.3/6.1.

## Section 3 verification and continuation checkpoint

Final command:
`npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline tests/28_improve-caption-phrase-grouping tests/26_align-caption-quality-contracts tests/09_narration-subtitle-pipeline --maxWorkers=2`
executed outside the sandbox: 63 files / 311 tests passed (22.49 s), log
`/tmp/pacing-section3-final.log`. This includes 119 pacing tests and current
source narration/grouping/readability/service/UI regressions. Independently,
publication/shared-image-lock/legacy-persistence selection passed 3 files / 28.
`npm run build`, `git diff --check` and
`openspec validate add-natural-scene-pauses --strict` passed on final code.

Execution limitation: the restricted-sandbox broad selection twice yielded four
empty-stdout failures in unchanged caption-media-copy-command.test.ts (expected
child exit codes, empty stdout/stderr); the same file alone passed 4/4.
Temporary diagnostic logging was byte-restored from its entry copy. The identical
63-file selection outside the sandbox passed 310 tests before the final long-gap
regression, and 311 after final corrections. This establishes the outside-sandbox
check as the current proof, not a claim that worker limiting fixes the sandbox.
No assertion or test was skipped/disabled. The existing handoff already required
outside-sandbox subprocess verification. No manual app/server was started;
all new projects/media/process recovery used cleaned /tmp roots. Working tree
contains intended source/tests/evidence/ledger edits only; existing dev-server
PID/log files match entry state. No commit or external project modification.

Integration/public-surface/dependency sweep: project index remains 35 Closed,
3 Deferred, 2 In progress, 2 Open; local 2 In progress, 2 Open. Reciprocal
PIL-39–42/ICL-1–4 statuses/links agree. No formal blocked-by change or new
external dependency/configuration; existing FFprobe and project storage/lease
requirements have exercised failures and named setup owner 6.2. No Closed or
Deferred transition. New public contracts and precise issue/discriminant/journal
fields are recorded at Tasks 3.1–3.4 above and exported via src/index.ts.
ICL-1/PIL-39 carries setup/runtime/listening owners 4.1/6.2/5.3/6.1;
ICL-2/PIL-40 carries default operator/source-operation/restart/final owners
4.1/4.3/6.3; ICL-3/PIL-41 remains Open for 4.1–4.3, including explicit
nonSpeech composition; ICL-4/PIL-42 remains Open for Phase 3 package/render/
listening acceptance. Unrelated PIL-6/36/37 deferrals unchanged.

Section-boundary assessment: Sections 1–3 now complete (10/19 overall),
Phase 2 Section 3 complete (4/7). Current session includes media/PCM access,
caption allocation, journal/concurrency/recovery, source/production freshness,
public service/factory contracts and subprocess investigation. No context meter
is available; no percentage inferred. Next section has three behavior/integration
tasks: default startup and typed command/route including explicit intervals,
stage/workflow/client/mounted UI/reload recovery, and production-operation restart/
source mutation/rollback with immutable approval/package history. Its broad
runtime seams and browser proof favor a fresh session. All decisions, commands,
scenario proofs and remaining owners are durable here; exact next task 4.1.
Recommend a mid-phase handoff to reduce context load; reorientation cost is
limited by the explicit contracts/evidence above. Await user's section choice
before classifying/testing/implementing Section 4 or replacing the handoff.


## Mid-phase handoff verification

User selected “write the handoff” after the Section 3 checkpoint. No Section 4
work started. Preserved the complete prior Phase 1 handoff under
[historical copy](phase-1.md#superseded-handoff-phase-1-completed-phase),
rebasing its links and marking both handoff markers historical. Prepared the
single MID-PHASE-HANDOFF:2 as a sibling, verified its references/contracts and
then replaced the active handoff. Phase 2 interfaces remain approved; resume
must cross-check and rerun focused checks before task 4.1, without repeating an
unchanged phase-start approval.

Since the last completed-task verification, only tasks/ledger/evidence/handoff
Markdown changed. No source/test behavior changed. The final 63-file / 311-test
outside-sandbox selection and build remain the Section 3 runtime evidence.
Documentation verification: exact commands `openspec validate add-natural-scene-pauses --strict`,
`git diff --check`, and the Python handoff/link/progress/ledger audit passed.
The audit checks every local Markdown file/anchor in the new handoff, the
rebased historical copy, Phase 2 evidence and current relevant PIL/ICL records;
10 checked / nine pending tasks; one active incomplete Phase 2 marker; matching
branch/build command; 42 project index IDs and reciprocal PIL-39–42 links/statuses.
Project counts remain 35 Closed, three Deferred, two In progress, two Open;
local two In progress, two Open. No archive-status mutation or new obligation.

Carried risks remain explicit: normal startup/command/route/explicit nonSpeech
4.1, workflow/UI/durable blockers 4.2, actual production-operation restart and
history proof 4.3, setup 6.2, packages/render/listening Phase 3. Handoff reports
boundary implementation and focused evidence, not phase completion or a full
Phase 2 gate. All changes remain uncommitted, with no dev-server/log mutation
or repository-local smoke artifacts. Stop after publishing this handoff.

Handoff publication checks: `python3 /tmp/pacing-handoff-audit.py` passed
137 local Markdown file/anchor references, the complete rebased predecessor,
unique new marker, task counts, 42 project IDs, reciprocal ledger statuses,
carried public symbols, branch/build continuity and clean dev-server state.
`openspec validate add-natural-scene-pauses --strict` and `git diff --check`
passed. The checked temporary sibling was then renamed to handoff.md; a final
active-marker/progress/build/reference check confirms exactly one current
incomplete Phase 2 handoff and no remaining sibling. No code changes or further
runtime checks were necessary after the last passing Section 3 verification.

## Task 4-1 approved editorial interval contract

Resume verified: same branch, 10/19 complete, Phase 2 Sections 3–4 scope and
interfaces unchanged except the explicit-interval clarification below. Exact
resume command from the handoff passed outside sandbox: 63 files / 311 tests
(19.24s), `/tmp/pacing-resume.log`. Shared schema:
`/home/miika/project-skills/.claude/shared/ledger-schema.md`. Project active
`planning/integration-ledger.md`, archive `planning/integration-ledger-closed.md`;
35 Closed, 3 Deferred, 2 In progress, 2 Open. Local ledger: 2 In progress,
2 Open. Relevant reciprocal PIL-39–42 links/statuses agree. No declared
blocked-by change; no archived closure used as new pacing proof. Existing
FFprobe/storage setup remains owned by 6.2. Build stays `npm run build`.

Task 4.1 is behavior / runtime capability: startup, route and typed command
must reach coordinated generation, preserve explicit intervals and support
policy override while default readiness remains bound to runtime policy.
Public RED–GREEN–REFACTOR applies; no bounded batch. Remaining Phase 2:
4.1, 4.2, 4.3 (3/7 pending); overall nine pending. Dynamic CLI instruction:
read context files, work through pending tasks, mark complete as verified;
pause for blockers or clarification.

The user approved “yes that is ok” to the concrete recommendation: preserve
full explicit editorial intervals and count internal ones toward total scene
silence. Natural 0.62 + explicit 0.5 produces 1.12 seconds, without another
automatic top-up. Preserve trailing editorial intervals too. Proposed plan
extension keeps editorial placement/provenance distinct from automatic
inserted silence; every original sample stays once/in order. Automatic silence
has no leading/trailing entries. Visual switches retain the capped lead-in
formula over the entire resulting inter-speech gap. Existing interval IDs,
kinds, reasons/transition IDs and ordering remain intact. This clarifies task
4.1; no new settings screen, tool, model or external configuration.

## Task 4-1

Classification: behavior; completion: runtime capability. Acceptance: existing
startup/HTTP Generate timeline publishes shared default; runtime-backed typed
command tunes policy without source/model work; default readiness identifies
override mismatch; explicit editorial intervals retain full duration/identity
and count toward target silence, including trailing beats; legacy read/validate/
readiness and explicit callers remain available.

Public RED: `npm test -- tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts`
failed 4 / passed 8 (editorial intervals blocked, runtime-backed command absent).
An additional override-on-legacy-service regression failed 1 / passed 12:
legacy generation silently ignored the override. It now returns actionable
invalid-pacing-policy, directing callers to runtime dependencies. Startup RED:
`npm test -- tests/29_add-natural-scene-pauses/pacing-startup-route.test.ts`
failed because the actual generated timeline omitted pacing. Fixture initially
had duplicate visual requirement IDs; corrected fixture before meaningful RED.

GREEN: focused handoff command (same five test directories, `--maxWorkers=2`)
outside sandbox passed 64 files / 317 tests (20.68s). After the last legacy-
override guard, `npm test -- tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts tests/29_add-natural-scene-pauses/pacing-startup-route.test.ts`
passed 2 files / 14 tests. `npm run build` and `git diff --check` passed.
Existing mounted-caption fixture declared 4.0006 seconds for a 96014-frame
24kHz WAV; corrected declared duration to actual frames/rate. Sample validation
and original assertions remain intact. No failing assertion skipped.

Scenario map: real startup services, source discovery/import and approvals,
source narration/timing/export and the typed client existing POST route return
HTTP 200/succeeded; actual service read binds policy 1.0 and readiness is ready.
TTS/alignment counts do not increase. Runtime command override 1.2 publishes a
successor; default command readiness is stale-pacing-policy. NaN blocks without
changing active bytes. Explicit transition durations 0.1, 0.5 and 1.5 plus a
0.5 trailing pause remain intact; resulting gap is max(1, 0.62+explicit), repeat
request is identical and actual readiness is ready. Invalid durations, unknown
scene and reserved IDs block and preserve active bytes. Existing real-media
and cross-section sample coverage checks remain green.

Public contracts: startup selects the ONE default or typed pacingPolicy option;
runtime-backed command accepts runtimeDependencies, preserving legacy injected
service dependencies; generate accepts pacingPolicyOverride, only production
orchestration may consume it. Effective policy is bound in the successor;
normal readiness remains selected-policy-bound. ScenePacingPlan schema 1 gains
optional editorialIntervals with original input fields, afterRangeId and exact
start/end seconds. Automatic insertedSilences remains policy-only and internal.
Caption windows and coverage use both kinds of inserted intervals. No new tool,
credential, env var, setting screen, journal or source mutation. All fixture
workspaces are cleaned /tmp roots; no manual app/server or external project edits.

Ledger delta: ICL-3/PIL-41 Open -> In progress. Default startup/route/command
and explicit-interval wiring verified. Effective stage/workflow/UI/durable
blockers remain 4.2, production-operation restart/history 4.3 and setup 6.2.
ICL-1/2 remain In progress with existing setup/media/final owners; ICL-4 remains
Open for Phase 3. Current project: 35 Closed, 3 Deferred, 3 In progress, 1 Open;
local: 3 In progress, 1 Open. No Closed/Deferred transition.

## Task 4-2

Classification: behavior; completion: runtime capability. Public RED:
`npm test -- tests/29_add-natural-scene-pauses/pacing-shell.test.tsx` failed
2 cases: policy absent and scene-specific failure absent after action/reload.
New navigation RED failed 1 / passed 1 (no functioning successor preparation
control). Restart/policy RED failed 1 / passed 1: pacing was stale but overall
stage readiness incorrectly blocked. All now pass through actual startup,
typed client and mounted App, with source discovery/import/approvals on disk.

Final exact command: `npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline tests/28_improve-caption-phrase-grouping tests/26_align-caption-quality-contracts tests/09_narration-subtitle-pipeline tests/22_repair-workflow-progression-and-source-curation --maxWorkers=2`
outside sandbox -> 75 files / 396 passed (29.58s). `npm run build` and
`git diff --check` passed. Initial mounted wait was shorter than real media
publication; wait for controls/readiness and use a 5s observable completion
wait. Existing default-startup expectations now require prepare-package;
legacy injected stage expectations keep ready-for-render. No assertion skipped.

Acceptance map: effective 1.0/0.4 appears in existing narration status,
production JSON/SRT/VTT references point to immutable mapped exports; completed
stage recommends prepare-package, marks narration complete and navigates to
Render. Fresh graph/mount retains current state. Restart with 1.2 reports
policy and overall readiness stale, recommends timeline generation, rebuilds
successfully without any extra TTS/alignment call. Unsafe aligned gap produces
HTTP 409 and scene-1 recovery; restart/mount and unchanged retry retain it;
corrected source timing/export makes obsolete failure irrelevant and explicit
retry clears it, then prepares a successor. Original source generation remains
available; no settings screen. Malformed durable recovery state returns typed
pacing-storage-failed and successful explicit regeneration recovers.

Public contracts: ShellNarrationStageDto.pacing is optional for legacy callers,
with policy, status missing|current|stale|blocked and issues. Shell issue fields
add sceneId/scriptSectionId. Recommended actions retain generate-audio,
generate-timing, review-caption-failure, export-subtitles, generate-timeline,
ready-for-render, and add review-pacing-failure / prepare-package. Mutation
operations/result discriminants unchanged. Narration source prerequisites have
priority; durable pacing recovery never asks for new TTS merely to tune pauses.

Internal recovery schema 1 at artifacts/production-timeline/pacing-blocker.json
binds canonical current source evidence and effective policyHash to issues.
Only safe-boundary/caption allocation failures persist. Old input/policy records
are ignored; success removes the marker. Publication failures/concurrent-lock
rejections do not overwrite stable scene recovery. Writes use contained paths,
unique owned partials and atomic rename, never source or approved package
mutation. Corrupt/unwritable state produces actionable storage recovery. Setup
and recovery documentation remains 6.2; final closure 6.3. No new external
dependency/configuration. ICL-3/PIL-41 stays In progress: startup/UI/reload
verified; source-operation/restart/approval-package history remains 4.3.
Project/local counts unchanged (35 Closed, 3 Deferred, 3 In progress, 1 Open /
3 In progress, 1 Open). Temporary fixture roots cleaned.

## Task 4-1 runtime factory correction

Task 4.3's public-surface audit found createProductionTimelineRuntime still
opted into pacing only when passed an explicit policy, so the standalone
producer caller omitted selected-policy/member freshness. Reopened 4.1 before
editing. New public default-factory RED failed 1 / passed 14: a caller omitting
configuration generated a legacy timeline. The factory now selects the ONE
shared default, including source export binding and recovery checks. A typed
policy override still works and normal readiness remains selected-policy-bound.
Legacy injected createProductionTimelineService/runTimelineCommand boundaries
remain available; factory-omission assertions were superseded intentionally.

Exact GREEN command outside sandbox:
`npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline tests/23_repair-render-package-input-preparation/render-package-visual-command.test.ts --maxWorkers=2`
-> 41 files / 222 passed (49.04s), including actual standalone producer processes.
After formatting the touched pacing files, exact command
`npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline --maxWorkers=2`
-> 40 files / 206 passed (21.28s). `npm run build`, strict OpenSpec validation
and diff check passed. The user-approved explicit interval behavior is now
also written in design Decision 3/4 and two production-timeline spec scenarios;
no new decision or scope change. No legacy timeline is rewritten on read.

## Task 4-3

Classification: verification; completion: runtime capability. Run the production
operation smoke and existing public integration suites, rather than duplicating
implementation tests. Skipped-RED risk: existing route/command/publication/UI
checks and the concrete smoke fail if reachability, freshness, rollback or
history preservation is missing. Integration delta progresses ICL-2/PIL-40 and
ICL-3/PIL-41; no new dependency, Closed or Deferred transition. FFprobe/storage
setup remains 6.2, actual paced package placement/render 5.1–5.3, final audit 6.3.

Executed saved smoke (a disposable operation recipe, no real TTS/renderer):
`NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-2-runtime-smoke.mts`
outside sandbox -> PASS, five concrete acceptance statements. It creates and
cleans a /tmp project; discovers/imports/approves editorial sources; generates
source narration/timing/exports and paced timeline; prepares/records graphics,
seals/imports and actually approves a structural package through normal services.
It then verifies:
- policy 1.0 -> restart 1.2: stage pacing stale/generate-timeline; HTTP generation
  succeeds while source narration, timing, JSON/SRT/VTT, approval state, package
  manifest and every approved member remain byte-identical. Old package stays
  readable and becomes stale for new production rather than being rewritten.
- restart 1.3 plus an injected real-workspace registration failure: HTTP 409
  pacing-publication-failed, exact previous active timeline restored; restoring
  registration and retry publishes the complete successor.
- explicit source export invalidates paced readiness; normal timeline rebuild
  succeeds. Normal source-segment regeneration invalidates readiness and HTTP
  timeline generation returns 409 until timing/export are current; rejected
  generation preserves previous active bytes. Subsequent source timing/export
  and timeline operations succeed while approved package/approval bytes stay.
- typed runtime command on the actually approved project publishes 1.4 from
  current source timing with alignment call count zero; selected 1.3 runtime
  correctly reports stale. The command receives real workspace/artifact/
  approval services and a cached-file production timing service.

Initial script invocation imported the auto-starting backend without NODE_ENV=test
and hit the sandbox socket restriction. Corrected invocation suppresses automatic
startup; a smoke assertion used status instead of the client's statusCode and
was corrected without weakening the 409 requirement. Final saved recipe above
passes; fixture/server roots clean up and no repo dev-server/Projects changes
remain. Structural package preservation is not new paced placement/render proof;
that remains Phase 3.

Regression investigation: `npm test -- --maxWorkers=2` outside sandbox initially
failed 54 / passed 1601 / skipped 6 (14 failing files): the existing shared
package/image PCM fixture aligned speech through section joins with zero quiet.
No production speech-safety fallback added. Mechanical fixture correction leaves
actual source duration unchanged, aligns speech inside 0.31s quiet head/tail,
and keeps the optional tone wholly inside speech. Existing tampered-caption
expectation now requires the earlier scoped pacing-publication-failed diagnostic;
restore-bytes behavior is retained. Exact corrected command
`npm test -- tests/23_repair-render-package-input-preparation tests/27_scene-image-intake --maxWorkers=2`
outside sandbox -> 41 files passed / 3 opt-in files skipped, 362 passed / 4
opt-in skipped (78.65s). Subsequent default-factory audit correction and final
40-file/206-pass proof are recorded above. Final whole-project phase gate follows.
All source/provider/audio work remains synthetic; no external original project
or approved user package was modified. No new application behavior in task 4.3;
its discovered default-factory behavior was explicitly reopened/proved as 4.1.

## Phase 2 public-surface and integration audit

Read the phase-scoped design Decisions 1–6, complete delta specs, tasks and
approved interfaces, public exports/types, runtime/input/service factories,
backend startup and existing timeline route, typed timeline dispatcher,
standalone visual-producer runtime construction, narration-stage/contracts,
workflow projection, typed API client and mounted App controls. Phase 1's
[mandatory contract inventory](phase-1.md#phase-1-public-surface-and-integration-audit)
remains required, including approved punctuation and exact sample map rules.

Unconditional discriminant inventory for this phase (preserve complete sets):
- PacingPcmReader.readFrames: read | unavailable.
- MaterializePacingMediaResult: materialized | blocked.
- FormatPacedCaptionsResult: formatted | blocked.
- PublishPacingSuccessorResult: published | blocked; inspection:
  ready | missing | blocked; recovery: recovered | blocked.
- Journal schemaVersion: 1; status: pending | committed | rolled-back.
  Fault seam: after-staging | after-timeline-write | after-registration.
- Existing generation generated | blocked; persisted read current | stale |
  missing | invalid; validation valid true | false; readiness ready | blocked |
  stale. Paced generation verification returns an issue array, not a new status.
- Timeline commands generate | read | validate | readiness; wrapper result
  ok false/code command-not-provided or ok true/code timeline-generated |
  timeline-read | timeline-validated | timeline-readiness-read. Dependencies
  are either legacy service dependencies or runtimeDependencies, not both.
- Pacing plan schemaVersion 1, algorithmVersion 1; optional editorialIntervals
  kind pause | transition. Timeline span kinds spoken | pause | transition.
- Shell pacing status missing | current | stale | blocked. Recommended actions:
  generate-audio | generate-timing | review-caption-failure | export-subtitles |
  generate-timeline | ready-for-render | review-pacing-failure | prepare-package.
  Mutation actions unchanged: generate-audio | regenerate-segment |
  generate-timing | export-subtitles | generate-timeline; response succeeded |
  blocked, succeeded outcome status unchanged.
- New phase issue codes: pacing-media-invalid, pacing-tool-unavailable,
  pacing-storage-failed, pacing-caption-formatting-failed,
  pacing-publication-failed. Existing invalid-pacing-policy,
  pacing-regeneration-required, stale-pacing-policy, invalid-pacing-plan,
  unsafe-scene-boundary and the complete previous timeline issue set remain
  exported by src/timeline/index.ts; no existing literal removed.

Exact contracts the next phase could violate while still compiling:
- src/timeline/scene-pacing-policy.ts: the ONE default is total scene silence
  1.0s, requested incoming lead-in 0.4s, algorithm 1. Both default backend and
  production factory select it; typed override affects generation only, while
  normal readiness compares selected runtime policy. No env var or UI setting.
- src/timeline/scene-pacing-plan.ts: sourceRanges preserve every original frame
  once, in order, half-open. Use mapPacingSourceTime from
  src/timeline/scene-pacing-planner.ts with edge start/end and sample precision;
  never reconstruct a cumulative raw clock. sceneVisibility is independent
  from spoken/source ranges, including source-only silent tail pieces.
- Range derivedMedia = artifactRef/hash/frameCount after inspected native PCM
  copies. Read/probe original hash/rate/channels; no trimming/downmix/resample.
  Materialization outputs are under artifacts/production-timeline/media/ and
  content-addressed; sourceAudioArtifactRef still points to ORIGINAL WAVs.
  **Later package authoring must freeze/schedule derivedMedia, not substitute
  the source file just because a spoken span still carries its source ref.**
- Optional editorialIntervals carry original span IDs/kinds/reasons or
  transition IDs, requested durationSeconds, placement afterRangeId and exact
  startSeconds/endSeconds. They preserve full duration, with internal values
  counted alongside natural silence before automatic insertedSilences top-up.
  Trailing editorial intervals are explicit, not automatic scene pauses.
  Auto silence begins after same-split editorial intervals; captions exclude
  both kinds. Visibility uses the entire inter-speech gap and capped lead-in.
- Source clock remains in narration active state, alignment and source exports.
  plan.sourceInputs.captions binds original JSON/SRT/VTT bytes via optional
  sourceExportHash; timeline.inputs.captions and pacing.productionCaptions bind
  immutable mapped production files. Workspace active registrations use those
  production refs. Do not overwrite source state or remap already mapped cues.
- formatPacedCaptions retains sceneId/sourceWordIds/sourcePhraseIds, original
  order/provenance and the existing <=20cps/safe gap/synchronization constraints.
  Rich JSON/SRT/VTT share serialized global intervals. Cue windows clear visual
  switches and all inserted intervals; missing word provenance blocks.
- src/timeline/pacing-successor-publication.ts: schema-1 journals live at
  artifacts/production-timeline/transactions/<id>/journal.json; bind original
  document backups/hashes, recognized written hashes and owned partials.
  Only committed complete sets can be ready. Reuse .render-package-visuals.lock;
  never steal it or overwrite divergent newer state in recovery. Stopped-owner
  cleanup is explicit. Retain historical/unreferenced immutable media; clean
  only owned partials. Recheck actual upstream identities before activation.
- Runtime factory (src/timeline/production-timeline-runtime.ts) always creates
  actual media/publication adapters under selected policy; it never creates a
  TTS/alignment generation dependency. Source reads consume readiness only.
  read/validate/readiness verify actual members/registrations; source or policy
  mutation cannot leave old paced production ready.
- Internal recovery schema 1: artifacts/production-timeline/pacing-blocker.json
  binds sourceIdentity/policyHash/issues. Persist only scene boundary/caption
  allocation failures after upstream recheck; ignore obsolete identity/policy,
  clear on success. This is recovery evidence, never a ready successor.
- src/shared/shell-contracts.ts ShellNarrationStageDto.pacing is optional for
  injected legacy stages, with effective policy/state/issues. Current stages
  expose mapped refs, sceneId/scriptSectionId recovery and prepare-package;
  readiness and dashboard agree. Existing POST
  /api/projects/:projectId/narration/timeline still owns generation. No new
  route/screen; App can retry and navigate to Render using ordinary controls.
- src/index.ts exports production runtime/input reader/service, shared policy,
  plan/editorial/source/silence/visibility/caption types, map/planner, real media,
  caption formatting, publisher and paced generator. Existing operation/status
  literals remain stable. Default factory now covers standalone producer too.

Dependency and configuration resweep:
- No declared blocked-by change. Consumed shipped editorial approval/linkage,
  narration segment generation/preview/regeneration, cached timing readiness,
  source export, workspace registration, timeline read/validate/readiness,
  shell route/client/projection and producer read-only inspection are exposed
  or preserved; no newly unexposed prerequisite. Current focused/full checks
  exercise the consumed portion. Remaining package-authoring/import-placement/
  real-render pieces are explicitly ICL-4/PIL-42, Phase 3 tasks 5.1–6.3.
- Existing FFprobe is used for chunk inspection; native PCM copies need no
  FFmpeg conversion. Typed missing/invalid probe, source media, storage,
  containment, registration, lock, journal/restart and policy failures have
  executed proof in tasks 3.1–4.3. Existing FFmpeg/HyperFrames/browser remain
  render prerequisites for 5.3/6.1; no new binary/model/credential/port/env var,
  bucket, database, provider, webhook or settings dependency introduced.
- Discoverable narration/render setup exists for shipped tools; pacing-specific
  setup, policy/restart and journal/storage recovery docs remain exactly 6.2
  (ICL-1/PIL-39 and ICL-3/PIL-41), not silently claimed complete. Actual listening
  and rendered placement proof stays 5.3/6.1; synthetic PCM markers do not prove
  intact natural speech or final creative output.
- Shipped caption readability/grouping PIL-31/PIL-38 remain indexed Closed in
  the project archive. They are related shipped dependencies, not new pacing
  closure proof. Current tests preserve their contracts. Their archived change
  links resolve via exact archive fallback to 2026-10-21-fix-caption-display-allocation
  and 2026-10-22-improve-caption-phrase-grouping when needed; no archive records
  or those changes were edited. Unrelated PIL-6/36/37 deferrals retain their
  named handoff/video/source-upload owners/triggers and are not pacing scope.

Completion-level and closure audit:
- 3.1/3.2/3.3 are boundary implementations now consumed by verified runtime
  3.4/4.1–4.3; 3.4's explicit-factory proof is no longer the only reachability.
  4.1 and 4.2 have actual startup/HTTP/command/client/mounted UI evidence.
  4.3 verifies actual approved-project source operations, rollback and history.
- ICL-1/PIL-39 In progress: policy/media/default reachability implemented and
  verified; pacing setup docs 6.2, acoustic/render acceptance 5.3/6.1 and final
  closure 6.3 remain. ICL-2/PIL-40 In progress: coordinated runtime/source/restart/
  rollback verified; whole-change audit/closure 6.3 remains, with storage setup
  separately owned by ICL-1/3 task 6.2. ICL-3/PIL-41 In progress: reachable
  startup/command/UI/reload/recovery verified; setup 6.2/final closure 6.3 remain.
  No blocked runtime obligation is hidden under a complete claim.
- ICL-4/PIL-42 Open: package authoring/actual placement/import/real-render and
  disposable listening acceptance still unimplemented, exact owners 5.1–6.3.
  Phase 2 does not claim whole-change readiness, actual paced composition
  correctness or production rendering. No Closed/Deferred transition attempted.
- Project index: 35 Closed, 3 Deferred, 3 In progress, 1 Open. Local ledger:
  3 In progress, 1 Open. Reciprocal PIL-39–42 status/links and task owners match.

Design divergence: the user-approved explicit-interval total-silence semantics
were missing from the original detailed design and are now recorded in Design
Decision 3/4 and the two spec scenarios. Persisted plan extension is optional
and schema-1 compatible. No product/default/approval/clock divergence; legacy
injected service APIs remain available, production factory always uses pacing.

## Phase gate

All Phase 2 Sections 3–4 tasks complete: 7/7, overall 13/19. Branch remains
add-natural-scene-pauses. Exact full gate `npm test -- --maxWorkers=2` outside
sandbox -> 344 passing files, five opt-in files skipped; 1656 tests passed,
six existing opt-in tests skipped (1662 total), 140.49s. Log:
`/tmp/pacing-phase2-full.log`. Post-suite exact `npm run build` passed, log
`/tmp/pacing-phase2-build.log`. `openspec validate add-natural-scene-pauses --strict`
and `git diff --check` passed. CLI apply progress independently reports
13 complete / six remaining. No opt-in real render/listening proof is claimed;
those checks are intentionally Phase 3 task 5.3/6.1, not hidden by this gate.

Current scenario proofs are Tasks 3.1–4.3 above and the
[complete public-surface/integration audit](#phase-2-public-surface-and-integration-audit).
Its unconditional status inventory, source/production/member/visibility rules,
configuration and dependency resweeps and completion-level assessment apply to
the whole phase. No formal blocked-by dependency. Relevant project/local links
and statuses reconcile: 35 Closed, 3 Deferred, 3 In progress, 1 Open / local
3 In progress, 1 Open. No Closed or Deferred transition. Historical shipped
caption closures remain unchanged; no new ownerless runtime path.

ICL-1/PIL-39 carries pacing tool/config/recovery docs (6.2), actual media/listening
acceptance (5.3/6.1), final audit (6.3). ICL-2/PIL-40 carries final whole-change
closure 6.3, with separately tracked storage/setup 6.2. ICL-3/PIL-41 carries
setup/recovery docs 6.2 and final audit 6.3; default runtime/route/command/UI and
actual source/restart/rollback/history proof are current. ICL-4/PIL-42 remains
Open for the exact package placement/import/render/listening owners 5.1–6.3.
This is a phase gate, not whole-change integration closure.

No repo-local smoke project, dev-server PID/log modification or external project
mutation remains. The final saved operation recipe uses NODE_ENV=test and
cleaned /tmp roots. All implementation remains uncommitted. Completed-phase
handoff is published only after reference/progress/ledger verification; the
previous incomplete handoff is retained below as historical evidence.

## Superseded handoff Phase 2 Section 3

Historical, superseded by the verified completed Phase 2 handoff. Original
Section 3 boundary and its recorded approvals/limitations are retained.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# ↳ Phase 2 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Change/schema/branch:** `add-natural-scene-pauses` / `spec-driven` / `add-natural-scene-pauses`
**Trigger:** Section 3 completed · recommended fresh-session handoff for remaining startup/UI/restart integration · user chose “write the handoff”.
**Boundary assessment:** Session loaded PCM/media, captions, publication/recovery, source freshness and service contracts plus subprocess investigation. Section 4 has three tasks spanning startup/commands, workflow/UI and restart/source mutation/approval history. Decisions and proofs are durable; task 4.1 is unambiguous. [Detailed assessment](phase-2.md#section-3-verification-and-continuation-checkpoint).
**Progress:** 10/19 overall · Phase 2: 4/7 · Phase 1 complete · Phase 3 not started.
**Completed section:** 3 — Derived media and production caption successors (3.1–3.4).
**Next section:** 4 — Default startup, commands and operator recovery (4.1–4.3).
**Last completed task:** 3.4 — Source/production readiness and existing timeline service/runtime integration.
**Next task:** 4.1 — Wire the shared policy and paced generation into default backend startup, existing generate-timeline route and typed timeline command/override, retaining read/validate/readiness and explicit non-speech contracts.
**Test directory:** `tests/29_add-natural-scene-pauses/`
**Build check:** `npm run build` — unchanged from [Phase 1 approval](phase-1.md#approved-scope-and-interfaces), retained in [Phase 2 approval](phase-2.md#approved-scope-and-interfaces); passed on Section 3 final code. Required again at phase/final gate.

**Approved scope and continuation:** Phase 2 Sections 3–4 interfaces were approved with “it does”. Reuse [that approval](phase-2.md#approved-scope-and-interfaces) on verified incomplete-phase resume unless contracts materially change. No bounded batch approved; continue one task at a time with public RED–GREEN–REFACTOR. Section 4 has not been classified, tested or implemented as next work. Do not restart Phase 2 or request its unchanged phase-start approval again.

**Focused verification (rerun before editing on resume):**
- `npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline tests/28_improve-caption-phrase-grouping tests/26_align-caption-quality-contracts tests/09_narration-subtitle-pipeline --maxWorkers=2` → 63 files / 311 passed, **outside sandbox**, 22.49 s. [Current proof](phase-2.md#section-3-verification-and-continuation-checkpoint).
- Shared publication/image-lock/legacy-persistence check: `npm test -- tests/29_add-natural-scene-pauses/pacing-publication.test.ts tests/27_scene-image-intake/coordinated-image-activation.test.ts tests/13_production-narration-timeline/timeline-persistence.test.ts` → 3 files / 28 passed. [Task proof](phase-2.md#task-3-3).
- Build, strict change validation and diff check passed. No Phase 2 full-suite gate claimed. Sandbox broad selection returned empty stdout/stderr in four unchanged subprocess-command cases; the same selection passed outside sandbox. Diagnostic test edits were byte-restored; no assertions skipped/disabled. Reuse outside-sandbox verification rather than assuming worker limiting fixes this.

**RED/GREEN evidence since previous handoff:**
- [3.1](phase-2.md#task-3-1): real WAV/FFprobe, byte-exact source samples, hashes, immutable chunks and typed failures; initial 8 public failures → passing media acceptance (11 cases after containment correction).
- [3.2](phase-2.md#task-3-2): source-alignment regrouping, scene/silence-safe captions, identical JSON/SRT/VTT intervals, word provenance and infeasible recovery; initial 4 failures and serialized-provenance RED → passing.
- [3.3](phase-2.md#task-3-3): actual registrations, idempotency, source races, concurrent exclusion, rollback and real child-process restart recovery; initial 9 failures → passing 10 pacing cases.
- [3.4](phase-2.md#task-3-4): explicit factory configuration, actual adapters/publication/readiness, model-free pause retuning, source-byte freshness, long natural gap, cross-section silent ranges and source recovery; eight passing service cases. Default operator reachability remains 4.1–4.3.

**Changed public surfaces and carried decisions:**
- [Policy](../../../../src/timeline/scene-pacing-policy.ts): ONE typed default, total scene silence 1.0 seconds, visual lead-in 0.4, algorithm 1; no new env var or settings screen. Policy/algorithm identity controls freshness. Short gaps cap lead-in at half.
- [Plan](../../../../src/timeline/scene-pacing-plan.ts), [semantic matcher](../../../../src/timeline/scene-speech-boundaries.ts), [quiet planner](../../../../src/timeline/scene-silence-planner.ts), [map](../../../../src/timeline/scene-pacing-planner.ts): unchanged Phase 1 contracts; approved lexical stream/punctuation, conservative measured thought boundaries, full-channel threshold 0.001, 20 ms quiet, 10 ms guards, <=4096-frame reads, midpoint/file-edge tie outgoing. Source ranges are ordered half-open frames, every original sample once; natural silence is not extra duration. `sceneVisibility` is independent. Use `mapPacingSourceTime` start/end semantics, never reconstruct raw cumulative offsets. Preserve sample precision / 1e-7-second comparison tolerance. [Full mandatory contract inventory](phase-1.md#phase-1-public-surface-and-integration-audit).
- [Media adapter](../../../../src/timeline/pacing-media-adapter.ts): `createPacingMediaAdapter({projectPath,ffprobeExecutable?,probe?})`; `readFrames` → `read | unavailable`; `materialize({plan})` → `materialized | blocked`. Verify full original WAV hash/format, stream native s16le PCM copies (no trimming/resampling/downmixing), independently FFprobe each chunk, content-address derived media, reject corrupt existing bytes. Check containment before directory creation; clean owned staging only. FFmpeg conversion is unnecessary for exact copies; renderer FFmpeg remains existing dependency.
- [Caption mapper](../../../../src/timeline/pacing-captions.ts): `formatPacedCaptions({inputs,plan,options?})` → `formatted | blocked`; rich cues extend existing formatted cues with `sceneId`/`sourceWordIds`, and mappings retain original phrase/word IDs. [Shared defaults](../../../../src/narration/caption-policy.ts) preserve 20 cps and existing preferences. Windows constrain scene edges/artificial silence; global millisecond formatting preserves safe gaps. Missing word timing blocks rather than inventing provenance.
- [Publisher](../../../../src/timeline/pacing-successor-publication.ts): `createPacingSuccessorPublication({workspace,now,createId,mutations?,fault?})`; `publish` → `published | blocked`, `inspect` → `ready | missing | blocked`, `recover` → `recovered | blocked`. `pacingCaptionIdentity` binds immutable JSON/SRT/VTT byte sets and cue hash. Journal schema 1 has ID/project, `pending | committed | rolled-back`, original backups/hashes, recognized written hashes, owned partials, under `artifacts/production-timeline/transactions/<id>/journal.json`. Reuse cooperative `.render-package-visuals.lock`; never steal locks. Pending journals block ready reads. Recovery restores recognized writes only; divergent newer state blocks without overwrite. Retain immutable history/unreferenced files; clean owned partials. Canonical identity comparison ignores JSON property order.
- [Generator](../../../../src/timeline/paced-timeline-generation.ts): `createPacedTimelineGeneration` composes original inputs → semantic/quiet plan → actual chunks → mapped captions → coverage validation → staged publication with repeated upstream rechecks. `generate` → existing `generated | blocked`; `verify` → issues array. [Service](../../../../src/timeline/production-timeline-service.ts) injects `pacingGeneration`; paced read/validate/readiness verifies actual members/registrations.
- [Runtime factory](../../../../src/timeline/production-timeline-runtime.ts): accepts optional `pacingPolicy` / `pacingMediaOptions`, creates real adapters only when explicitly selected. Source input readers reuse `productionTiming.readiness`, never invoke TTS/alignment generation. Original narration state and JSON/SRT/VTT remain SOURCE-clock inputs; `pacing.sourceInputs.captions.sourceExportHash` optionally binds their actual bytes. Production captions are distinct immutable refs in `timeline.inputs.captions`, `pacing.productionCaptions` and active workspace registrations. Source regeneration stales production; production registration must not overwrite source inputs.
- [Coverage](../../../../src/timeline/timeline-coverage.ts): paced scene/section pairs may span multiple source ranges, including silent tail ranges; legacy exact-one-span behavior stays intact. Exact once source-frame/placement validation is still enforced separately. Source ranges containing speech use an aligned-word anchor for scene metadata, not their time midpoint. Source playback spans do not define visual switching.
- [Public exports](../../../../src/index.ts) / [types](../../../../src/timeline/index.ts): new issue literals `pacing-media-invalid`, `pacing-tool-unavailable`, `pacing-storage-failed`, `pacing-caption-formatting-failed`, `pacing-publication-failed`; optional legacy-compatible `sourceExportHash`. Preserve all prior Phase 1/legacy issue/command discriminants. Command operations remain `generate | read | validate | readiness`; no command override wired yet.

**Critical unfinished wiring:**
- Default [backend startup](../../../../src/backend/start.ts) still omits pacing policy selection; [generate route](../../../../src/backend/server.ts) still calls existing service with `nonSpeech: []`. [Typed command](../../../../src/entrypoint/timeline-command.ts) still needs policy override and normal orchestration wiring (4.1). Explicit factory proof is not normal-startup/route/UI proof.
- Explicit editorial intervals still work through legacy callers. Opt-in paced generation currently blocks nonempty `nonSpeech` with actionable recovery. **Task 4.1 must implement compatible paced placement before default/command closure**; do not silently discard, double-count or reinterpret those intervals. This remains Open in ICL-3/PIL-41, not Deferred.
- [Narration stage](../../../../src/narration/narration-stage.ts), service stage projection and workflow/client/UI still need effective policy, durable scene-specific blockers, mapped active export presentation and successor-package next action (4.2). No new settings screen.
- Production-operation restart, source regeneration/export changes, rollback and preserved actual approval/package history need 4.3. Factory tests supplied approved editorial reader evidence, while workspace/media/timing readiness/publication were real; do not claim full approval/route proof from those fixtures.

**Required context:**
- Complete [tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md), [planning dependency/configuration audit](../planning-audit.md): Sections 3–4 remain the approved Phase 2 scope.
- Complete delta specs: [timeline](../specs/production-timeline/spec.md), [narration](../specs/narration-subtitle-pipeline/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md), [package lifecycle](../specs/render-package-lifecycle/spec.md).
- [Phase 2 approval](phase-2.md#approved-scope-and-interfaces), full [Phase 1 public contract inventory](phase-1.md#phase-1-public-surface-and-integration-audit), [Task 3.3 journal contract](phase-2.md#task-3-3), [Task 3.4 integration/remaining contracts](phase-2.md#task-3-4), source files above, [input reader](../../../../src/timeline/timeline-input-reader.ts), [pacing validation](../../../../src/timeline/pacing-validation.ts), [shape validation](../../../../src/timeline/timeline-state.ts) and [legacy persistence](../../../../src/timeline/timeline-persistence.ts).
- [Runtime acceptance tests](../../../../tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts), [publication tests](../../../../tests/29_add-natural-scene-pauses/pacing-publication.test.ts), [PCM fixture](../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-fixtures.ts): concrete source/production clocks and failure proof; synthetic markers are not real-speech listening acceptance.
- [Local ledger](../integration-ledger.md), [project index](../../../../planning/integration-ledger.md), relevant PIL-39–42 records; only relevant blocks from [archive](../../../../planning/integration-ledger-closed.md). Shared schema used: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

**Supporting evidence:**
- [Phase 1 matching correction](phase-1.md#task-2-1-punctuation-correction), [map proof](phase-1.md#task-2-3), [historical full-suite gate](phase-1.md#phase-gate).
- [3.1](phase-2.md#task-3-1), [3.2](phase-2.md#task-3-2), [3.3](phase-2.md#task-3-3), [3.4](phase-2.md#task-3-4), [Section 3 final checks/assessment](phase-2.md#section-3-verification-and-continuation-checkpoint), [handoff verification](phase-2.md#mid-phase-handoff-verification).

**Integration ledger state:** Project 35 Closed, 3 Deferred, 2 In progress, 2 Open; local 2 In progress, 2 Open. Reciprocal links/statuses reconciled; no Closed/Deferred transition. No formal blocked-by change; shipped caption grouping preserved.
**Unresolved obligations:**
- ICL-1/PIL-39 In progress: configured factory/media boundary verified; default/runtime reachability 4.1, FFprobe/storage/setup docs 6.2, real speech/listening acceptance 5.3/6.1.
- ICL-2/PIL-40 In progress: mapped exports and recoverable publication verified; normal source-operation/restart/failure paths 4.3, default caller wiring 4.1 and final closure 6.3 remain.
- ICL-3/PIL-41 Open: normal startup/route/typed override/explicit nonSpeech 4.1; stage/workflow/client/UI/durable recovery 4.2; actual restart/approval/package history 4.3; setup 6.2.
- ICL-4/PIL-42 Open: authoring/prepared inputs, actual composition placement validation, approval and real render 5.1–5.3; disposable double-slit 0.9/1.0/1.2 previews/docs/final checks 6.1–6.3. Do not edit original external project or mutable approved package bytes.
- Unrelated Deferred PIL-6/36/37 retain named agent-handoff, video-intake and source screenshot-upload owners/triggers. No new tool, credential, model, env var, port or settings screen introduced. FFprobe/storage/lock recovery has typed behavior; setup remains 6.2. All implementation remains uncommitted; no manual app/server or external project mutation; temporary runtime fixtures cleaned.

**Resume:** Clear context → `$openspec-apply-change add-natural-scene-pauses` (or `/opsx:apply add-natural-scene-pauses`). Read this incomplete Phase 2 handoff and Required context, cross-check code/evidence/ledgers, rerun focused checks outside sandbox, then continue task 4.1 under the existing Phase 2 approval.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Completed-phase handoff verification

Preserved the complete preceding incomplete Phase 2 Section 3 handoff under
[historical copy](#superseded-handoff-phase-2-section-3), rebased its relative
links and marked both markers historical. Prepared the new completed-phase
handoff as a sibling and ran `python3 /tmp/pacing-phase2-handoff-audit.py`:
PASS 140 Markdown file/anchor references, all 42 project index IDs/statuses/
locations, four reciprocal PIL/ICL records, 13/19 checkboxes, unique completed
Phase 2 marker, build continuity and named public contracts. The new handoff
carries the full mandatory inventories and exact Phase 3 owners, not an
implicit whole-change completion claim. No Closed/Deferred transitions.

All code/test changes were included in the passing full-suite/post-suite-build
gate above; subsequent edits only recorded evidence, compacted current ledger
proof pointers, and prepared the handoff. Final strict change validation and
diff check pass. The verified sibling replaces handoff.md; no temporary sibling
or repository-local smoke state is retained. Stop at completed Phase 2, before
reading or implementing Phase 3 task 5.1, per the approved phase protocol.

## Superseded handoff Phase 2 completed phase

Historical completed-Phase-2 checkpoint, superseded by the user-selected
Phase 3 Section 5 handoff on 2026-10-23. Complete content retained below;
relative Markdown links are rebased for this evidence directory. It is not
an active resume instruction.

<!-- HISTORICAL-PHASE-HANDOFF:2 -->
# ↳ Phase 2 Handoff — Sections 3–4 complete

**Change/schema/branch:** `add-natural-scene-pauses` / `spec-driven` / `add-natural-scene-pauses`
**Progress:** 13/19 overall · Phase 2: 7/7 · Phase 1 complete · Phase 3 not started.
**Gate:** 344 files / 1,656 tests passed; six existing opt-in tests skipped; post-suite build, strict OpenSpec validation and diff check passed. [Exact commands, limits and audit](phase-2.md#phase-gate).
**Build check:** `npm run build` — carried from approved Phase 1/2 interfaces and passed after the final full suite.
**Test directory:** `tests/29_add-natural-scene-pauses/`.

**Decisions carried forward:**
- ONE [typed default](../../../../src/timeline/scene-pacing-policy.ts): total scene silence 1.0s, visual lead-in 0.4s, algorithm 1. Default backend and production runtime factory both select it. Typed command/service tuning is explicit; normal readiness still compares runtime-selected policy. No env var or new settings screen.
- [Canonical plan](../../../../src/timeline/scene-pacing-plan.ts) preserves ordered half-open source frames once, independent sceneVisibility, explicit insertedSilences and optional editorialIntervals. Use [mapPacingSourceTime](../../../../src/timeline/scene-pacing-planner.ts) with start/end edge semantics; never rebuild raw cumulative offsets. Preserve sample precision / 1e-7-second comparisons.
- User approved full explicit editorial intervals counting toward target silence: 0.62 natural + 0.5 editorial = 1.12 total, no policy top-up. Retain full IDs/kinds/durations/order and trailing editorial beats. Automatic scene pauses are internal only. This is now in design/specs; [approval and contract](phase-2.md#task-4-1-approved-editorial-interval-contract).
- The [media adapter](../../../../src/timeline/pacing-media-adapter.ts) materializes/probes actual immutable native PCM chunks, preserving source WAV bytes. `sourceRanges[].derivedMedia` identifies playable chunks; sourceAudioArtifactRef and spoken-span audioArtifactRef still identify ORIGINAL media. Phase 3 must freeze and schedule derived chunks, not substitute continuous originals.
- [Caption mapper](../../../../src/timeline/pacing-captions.ts) formats from original alignment through the canonical map; mapped cues carry sceneId/sourceWordIds/sourcePhraseIds. Bound grouping/windows by scene edges and both editorial/automatic inserted intervals; retain global JSON/SRT/VTT equality and existing <=20cps/readability/synchronization limits.
- Source narration state, WAVs, alignment and source caption files stay on the SOURCE clock. `pacing.sourceInputs.captions.sourceExportHash` binds actual source exports; `timeline.inputs.captions` and `pacing.productionCaptions` bind distinct mapped immutable outputs and active registrations. Never remap mapped cues or overwrite source inputs.
- [Publisher](../../../../src/timeline/pacing-successor-publication.ts) owns coordinated staged activation with schema-1 journal `pending | committed | rolled-back` at `artifacts/production-timeline/transactions/<id>/journal.json`. Recheck source identities and actual members/registrations; reuse `.render-package-visuals.lock`, never steal it. Recovery only restores recognized owned writes; divergent newer state blocks. Retain immutable history; clean owned partials.
- [Runtime](../../../../src/timeline/production-timeline-runtime.ts) now always uses selected/default policy and real adapters, including standalone producer callers. It consumes cached timing readiness without initializing/invoking TTS or alignment. Legacy injected service/command boundaries remain supported. [Factory correction proof](phase-2.md#task-4-1-runtime-factory-correction).
- [Durable pacing blockers](../../../../src/timeline/pacing-blockers.ts) bind canonical source identity and effective policy at `artifacts/production-timeline/pacing-blocker.json` (schema 1); persist stable scene/caption failures, ignore obsolete identity/policy and clear on success. Invalid storage/state has typed recovery; it never establishes a ready successor.
- [Stage contracts](../../../../src/shared/shell-contracts.ts), [projection](../../../../src/backend/workflow-projection.ts) and [UI](../../../../src/frontend/App.tsx) expose policy/state, mapped refs, durable scene recovery, timeline retry and `prepare-package` navigation. Narration completion means paced inputs ready for successor preparation, not an already approved/renderable current package.

**Approved contract sketches used by later phases:**
- Read the complete [Phase 1 mandatory inventory](phase-1.md#phase-1-public-surface-and-integration-audit) and [Phase 2 mandatory inventory/audit](phase-2.md#phase-2-public-surface-and-integration-audit). These include ALL status/command/issue literals, exact source/map/visibility/sample constraints, journal fields/paths, registrations, runtime/default policy, editorial intervals and source-versus-production caption ownership. They are required context, not optional historical reading.
- Concrete media/caption/publication/runtime contracts and scenario maps: [3.1](phase-2.md#task-3-1), [3.2](phase-2.md#task-3-2), [3.3](phase-2.md#task-3-3), [3.4](phase-2.md#task-3-4), [4.1](phase-2.md#task-4-1), [4.2](phase-2.md#task-4-2), [4.3](phase-2.md#task-4-3).

**Design divergence:** explicit editorial silence accounting was clarified by the user and added to Design Decisions 3/4 and two spec scenarios; optional schema-1 extension preserves legacy reads. No default/source/clock/approval divergence. Real speech/render acceptance is still unproven, not inferred from synthetic fixtures.

**Next phase covers:** Phase 3, Sections 5–6 — Frozen package authoring/execution and practical acceptance/documentation/closure; six tasks. Next task **5.1**, extend prepared inputs and producer inspect/finalize guidance/helpers for paced chunks, mapped captions and canonical visibility; audit raw cumulative-offset/one-file-per-segment consumers including quality and scene-image timing. Begin only after the normal new-phase interface checkpoint; do not reuse Phase 2 approval for new package seams.

**Focused checks for next phase (rerun on resume):**
- `npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline tests/23_repair-render-package-input-preparation tests/27_scene-image-intake --maxWorkers=2` outside sandbox — pacing/source contracts, publication/runtime/UI and existing producer/image/package behavior. The full phase gate covers these; producer subprocess checks require outside-sandbox execution.
- `NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-2-runtime-smoke.mts` outside sandbox — actual approved-project policy restart, registration rollback/retry, source changes, typed command tuning and exact approved-byte preservation. It creates/cleans disposable /tmp data; NODE_ENV=test suppresses automatic backend startup. Synthetic speech and structural package only; no real renderer/model proof.

**Required context:**
- Complete [tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md), [planning audits](../planning-audit.md), [local ledger](../integration-ledger.md), [project index](../../../../planning/integration-ledger.md), relevant PIL-39–42 blocks. Shared schema remains `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
- Complete delta specs: [timeline](../specs/production-timeline/spec.md), [narration](../specs/narration-subtitle-pipeline/spec.md), [package lifecycle](../specs/render-package-lifecycle/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md).
- Mandatory Phase 1/2 inventories and contracts linked above; [runtime acceptance recipe](phase-2-runtime-smoke.mts), [service tests](../../../../tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts), [publication tests](../../../../tests/29_add-natural-scene-pauses/pacing-publication.test.ts), [mounted UI tests](../../../../tests/29_add-natural-scene-pauses/pacing-shell.test.tsx), [fixtures](../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-fixtures.ts).
- Next-phase consumers identified by the approved scope: `src/production-workflow/production-package-request-builder.ts`, `src/entrypoint/render-package-visual-command.ts`, render-package runtime/input/quality/scene-image consumers, `.codex/skills/video-render-package` producer guidance/helpers. Do not infer their correctness from structural preservation tests; inspect and prove actual composition placements in 5.1–5.3.

**Supporting evidence:** [full current phase gate](phase-2.md#phase-gate), [runtime/source/history proof](phase-2.md#task-4-3), [mounted policy/reload/retry proof](phase-2.md#task-4-2), [default-factory proof](phase-2.md#task-4-1-runtime-factory-correction). The [previous incomplete handoff](phase-2.md#superseded-handoff-phase-2-section-3) is historical only.

**Integration closure status:** Project 35 Closed, 3 Deferred, 3 In progress, 1 Open; local 3 In progress, 1 Open. No Closed/Deferred transitions this phase. ICL-1/PIL-39 carries setup 6.2, actual media/listening acceptance 5.3/6.1 and final closure 6.3. ICL-2/PIL-40 coordinated runtime/source/restart/rollback is verified; final audit/closure 6.3 remains, storage setup tracked in ICL-1/3 at 6.2. ICL-3/PIL-41 startup/command/stage/UI/history is verified; setup 6.2/final closure 6.3 remains. ICL-4/PIL-42 stays Open for package authoring/actual placement/import/render/listening, exact owners 5.1–6.3. Unrelated Deferred PIL-6/36/37 retain named agent-handoff/video/source-upload triggers. No new ownerless runtime path.

All implementation is uncommitted. No original external double-slit project or approved user package changed; disposable proof preserves actual approved fixture bytes. No dev-server/Projects modifications or owned repo smoke artifacts remain. Phase 3 must use a disposable copy for 0.9/1.0/1.2 listening comparisons, retain 1.0 absent user tuning, and complete real media/render proof plus docs/final audit before whole-change completion.

**Resume:** Clear context → `$openspec-apply-change add-natural-scene-pauses` (or `/opsx:apply add-natural-scene-pauses`). Cross-check this completed Phase 2 handoff and required evidence, then approve Phase 3's interfaces before task 5.1.
<!-- END-HISTORICAL-PHASE-HANDOFF:2 -->
