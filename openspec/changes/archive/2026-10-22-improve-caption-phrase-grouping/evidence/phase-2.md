# Phase 2 evidence

## Approved scope and interfaces

User approved the Phase 2 interface checkpoint with “it does” on 2026-10-21.
Scope: Sections 2–3, tasks 2.1–3.4, eight tasks. Preserve the pure formatter,
existing service/route/client/persistence contracts, five-word/one-second soft
defaults, ordered phrase provenance, current alignment/audio bindings, common
global export clock and explicit successor regeneration. No new UI, route,
schema, policy threshold, dependency or automatic read-time rewrite. Real-media
acceptance uses an explicit source directory and disposable workspace; missing
media/runtime remains an open obligation. Test directory:
`tests/28_improve-caption-phrase-grouping/`. Carried build: `npm run build`.
ICL-1 remains In progress for 2.1–2.4; ICL-2 remains Open for 3.1–3.4.

Startup cross-check: branch matches; task and handoff counts agree (4/12).
Loaded complete proposal, design, delta and shipped narration specs, task plan,
current handoff/local ledger, Phase 1 contract/exactness/gate sections and
relevant formatter/root export/cue/service-default code. Schema source:
`/home/miika/project-skills/.claude/shared/ledger-schema.md`. Project active
`planning/integration-ledger.md`, archive `planning/integration-ledger-closed.md`:
38 index IDs, 34 Closed / 3 Deferred / 1 In progress. Relevant PIL-38 links
resolve to local ICL-1 In progress and ICL-2 Open. PIL-31 hard-contract record is
Closed in archive; no formal blocked-by metadata. Other Deferred owners are
unchanged. No stale contract or new dependency found.

## Task 2-1

Classification: contract. Explicit service defaults name the already effective
five-word/one-second defaults; no new observable behavior. Completion level:
boundary implementation, registered runtime proof owned by 2.2/2.4. A failing
behavior RED would require removing correct Phase 1 behavior. If classification
is wrong, public service grouping/provenance/audio assertions and TypeScript
checks protect the contract. No new external dependency/configuration.

`npm run build` passed before and after the change.
`npm test -- tests/28_improve-caption-phrase-grouping/production-grouping.test.ts`
passed: 1 file / 2 tests. Both normal service options and legacy injected options
without preferences emit the complete apparatus phrase as one comfortable cue,
ordered IDs phrase-0 through phrase-3, identical to the public formatter.
Actual fixture WAV bytes/SHA-256, approved text, source phrase/word timestamps,
audio reference and current alignment hash remain unchanged; real timing
orchestration readiness and service export/readiness pass. Only alignment I/O
is injected; TTS construction throws if called. Synthetic PCM, no model claim.

Complete production `phraseIds` audit (`rg -n 'phraseIds' src`): only formatter
candidate construction/emission and the existing readonly array declaration
directly reference the field. Formatter retains first-occurrence ordered IDs.
`globalizeFormattedCues` spreads each cue, adjusting its clock once; rich bundle
serialization spreads/JSON-serializes the complete cue. Export reload reads
`FormattedCaptionCue[]` and passes it intact into that bundle. Narration active
state intentionally projects its established `SubtitleCue` fields; it never
claims phrase provenance, which remains in rich JSON and speech timing.
Timeline consumes canonical cue/segment IDs; structured quality reader consumes
cue text/global clock and canonical scene links. Neither assumes one phrase.
No schema or consumer change required. Public surface unchanged except explicit
service default literals. ICL-1/PIL-38 stay In progress, remaining exact owners
2.2–2.4; ICL-2 stays Open for 3.1–3.4.

## Task 2-2

Classification: mechanical acceptance-harness extension; completion level:
runtime capability. No production behavior is changed; failing RED would
manufacture a failure in an already implemented path. If misclassified, exact
grouping/provenance/export/clock/line/duration/gap/scene/analyzer smoke assertions
fail. ICL-1 progresses; startup/operator audit is owned by 2.4. No new dependency.

Extended the existing `verify-caption-service-chain.ts` with `--grouping`, keeping
the original allocation profile and its assertions available. Added a longer
synthetic script containing the apparatus passage twice and natural short
sentences, with one alignment phrase per word. The existing default startup
dependency graph, real workspace/services/registered routes and ShellApiClient
run unchanged; synthetic PCM provider/alignment and package/output context
are the external boundaries. Temporary workspace is `/tmp/caption-service-chain-*`,
server closed and workspace removed in finally.

`node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts --grouping`
passed: status verified, 27 route calls, 18 cues, structured analyzer completed,
zero findings, timeline ready after restart/recovery. Each segment's text stays
ordered; apparatus words remain together; cue phrase IDs exactly match the
contiguous aligned words. All cues satisfy 20 cps, 42 characters/two lines,
0.4–7 seconds and 40 ms gaps. Rich/SRT/VTT intervals agree exactly and quality
input preserves the same global timestamps. Every cue links to exactly one
canonical spoken span for its segment. Existing impossible dense timing returns
409, persists blockers, withdraws registrations and recovers via normal explicit
operations. Audio bytes/hashes and TTS call count remain unchanged. This run
does not establish real-model, real-media, full package or rendered-video proof.

## Task 2-3

Classification: mechanical extension of existing acceptance assertions, not a
production behavior change. Completion level: runtime capability through real
caption routes and package services. No behavior RED: the lifecycle is already
implemented; deliberate removal would damage correct code. If misclassified,
successor hash, stale-readiness, history, reload and audio assertions fail.
Ledger: ICL-1 progresses; final startup/operator audit remains 2.4.

Extended the existing grouping smoke with a small helper under the stable Phase
2 test directory, binding actual current narration/caption/timeline identities
into real package persistence/input-reader/service. Package members and immutable
approval are injected context. Prior output is a synthetic byte fixture, not a
render. A subsequent explicit timing operation shifts the synthetic alignment
40 ms, changing caption and timeline hashes, followed by normal export/timeline
operations. The timeline is not ready between timing and timeline regeneration.
After restart, narration/timeline are ready, while the prior package is stale
for captions and cannot execute. Its persisted version and approval identity,
prior export snapshot, output bytes and WAVs remain unchanged. Existing natural
short sentences remain ready despite missing soft preferences. The same harness
persists genuine impossible-input blockers (409), preserves history/audio,
blocks export/timeline/render preflight after restart and clears blockers only
on explicit successful regeneration. No new dependencies/configuration.

`node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts --grouping`
passed: 31 route calls, 18 initial cues, analyzer completed / zero findings,
successor verified / package stale / historical package and approval unchanged /
previous exports byte-identical / current successor after reload. Workspace
removed in finally. `npm test -- tests/26_align-caption-quality-contracts/caption-failure-recovery.test.ts tests/17_complete-local-render-runtime/production-render-package-adapters.test.ts tests/15_render-package-handoff-lifecycle/render-package-representative-lifecycle.test.ts`
passed: 3 files / 7 tests; covers real package file inspection and approval
staleness separately from injected smoke context. `npm run build` passed.

Resolved harness failure: the first successor block was mistakenly placed before
restoring dense=false, so intentionally impossible alignment correctly returned
409. Public formatter isolation passed for one through six segments with the
40 ms shift; moving the successor check after normal recovery resolved it. A
member-validation fixture needed contextual union typing; compiler checks now
pass. No allocator or product change was made to bypass these failures.

## Task 2-4

Classification: verification; completion level: runtime capability for existing
startup/operator reachability. No new behavior RED: run prescribed checks and
audit existing wiring. If misclassified, mounted App/startup/client smoke,
service/formatter/lifecycle suites and build expose public runtime regressions.
The older standalone smoke fixture was mechanically updated to retain its
intended impossible-input contract, not to change production behavior.

Current focused command (outside sandbox):
`npm test -- tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/15_render-package-handoff-lifecycle tests/26_align-caption-quality-contracts tests/28_improve-caption-phrase-grouping tests/17_complete-local-render-runtime/production-render-package-adapters.test.ts tests/18_surface-production-workflow-and-quality/structured-caption-quality-analyzer.test.ts --maxWorkers=2 > /tmp/caption-phase2-section2-tests-unsandboxed.log 2>&1`
passed: **76 files / 291 tests**, 22.18 seconds. `npm run build` passed;
`git diff --check` passed. This is section verification, not the final gate.

Runtime smoke commands:
- `node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts`
  passed: 27 routes, 18 cues, analyzer completed / zero findings, ready after
  restart/recovery, byte-identical export history/WAV hashes, no extra TTS.
- `node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts --grouping`
  passed: 31 routes, 18 cues, analyzer completed / zero findings; changed-caption
  successor verified, old package stale, historical manifest/approval/exports
  and synthetic output unchanged, current successor after reload. All route
  statuses are 200/201 or intended 409. Both servers/workspaces clean up in finally.

The same focused command inside sandbox had 75 files / 287 tests passing and
four subprocess stdout failures in caption-media-copy-command; identical
unsandboxed rerun passes all four, matching Phase 1 infrastructure behavior.
Original standalone allocation profile's two dense words now admit a single
valid cue; replaced its editorial fixture with the same three long sentence
words and 4.0006-second audio used by the existing mounted fixture. Hard two-line
layout requires separate cues, so dense overlapping speech is truly impossible.
Diagnostic assertion verifies the named constrained candidate belongs to that
script instead of assuming a particular search-path word. All original
failure/restart/registration/history/recovery checks retained and pass.

### Section 2 integration and public-surface audit

ICL-1 closure checklist:
1. Implemented: explicit defaults in narration service; exact pure formatter
   contract retained; rich serialization preserves ordered multi-phrase IDs.
2. Reachable: backend/start.ts constructs production timing with real
   hasher/resolver/store/alignment, injects it into narration, then constructs
   canonical timeline. server.ts registers timing/export/timeline POST routes;
   ShellApiClient calls them. App.tsx wires existing Generate subtitle timing,
   Export subtitles and Generate production timeline controls. The 291-test
   selection includes narration-operator-workflow and mounted caption-failure
   shell integration that click all controls and recover through startup routes.
3. Verified: task 2.1 service/audio/provenance proof, task 2.2 common-clock /
   analyzer/scene proof, task 2.3 successor/history/package proof and the current
   focused suite/smokes above observe each required claim. Synthetic package
   context and output limitations remain explicit; no actual render claim.
4. Configuration-safe: no new dependency, env variable, model/provider, port,
   credential or setting. Existing runtime setup and availability tests pass
   (`narration-runtime-verification`, subprocess source/runtime-unavailable
   checks). Actual local-model/media preflight remains a separate ICL-2 owner,
   tasks 3.1–3.4, not silently treated as passed here.
5. Dependency-complete: no declared blocked-by change. Complete shipped narration
   capability and earlier hard-contract requirements retained. Existing narration,
   export, timeline, analyzer, package and operator surfaces consumed without a
   new unexposed capability. Prior allocation archive and duration work untouched.
6. Current evidence: exact subject-specific proof is in tasks 2.1–2.4 here;
   local/project links resolve. ICL-1 may become Closed. PIL-38 remains In progress
   because ICL-2 is Open for media/source/setup/docs and whole-change closure.

Public surfaces: only explicit service default literals added. Existing optional
formatter preferences/types, issue/result unions, global clock and phrase IDs
match the Phase 1 handoff. No route/UI/schema/quality threshold was introduced;
no startup/read-time rewrite. Export generation and timeline successors remain
explicit operations. Test-only --grouping profile is not operator configuration.

## Section 2 continuation checkpoint

Section 2 complete: 8/12 overall, 4/8 in Phase 2. Section 3 has four tasks:
opt-in harness extension; real local-runtime/media execution; regeneration/setup
documentation; full suite/build/strict validation and final closure. Likely
work touches the existing media-copy harness, tests/28, docs and evidence/ledgers.
Main unresolved risk is source/runtime availability and quantitative improvement
on the actual 19–26 second passage; no new major production seam is planned.
No next-section test, classification or implementation has begun.

Current session carries startup artifacts, formatter contracts, service/route /
timeline/package context, acceptance code and resolved fixture investigations;
no platform context meter/warning is available. Evidence, exact commands,
contracts and remaining ledger owners are durable; next task is unambiguous
(3.1). Recommend a fresh-session mid-phase handoff to keep real-media analysis
and whole-change closure focused; reorientation cost is modest and no unresolved
tacit design decision needs carrying. Await the user choice required by the
section-continuation protocol before any Section 3 work or handoff replacement.

## Mid-phase handoff publication

User reports this session consumed 176K context and explicitly chose “Ok write
the handoff”. Stop before Section 3. Section 2 remains verified at 8/12 overall,
4/8 Phase 2, ICL-1 Closed / ICL-2 Open; project 34 Closed / 3 Deferred /
1 In progress. No source/runtime availability has been inspected for Section 3.
No implementation files changed after task 2.4 verification; only task/ledger/
evidence state changed. Smallest handoff check: `git diff --check` passed.
The previous Phase 1 handoff is preserved under phase-1.md's superseded-handoff
heading with links rebased; the new handoff preserves `npm run build`, approved
Phase 2 interfaces, exact smoke/suite commands and proof limitations. Reconcile
checkboxes, ledger index/blocks and file/anchor links before publication.

## Section 3 resume cross-check

Resumed incomplete Phase 2 at task 3.1 on the matching branch. Complete proposal,
design, delta/shipped narration specs, tasks, handoff, local ledger, project index,
PIL-38 and relevant archived PIL-31/final-gate proof loaded. Phase 1 contract and
exactness sections and all Phase 2 task/closure evidence match code. Reuse the
unchanged approved interfaces and build `npm run build`. No declared blocked-by
change, new dependency or stale claim. Prior allocation archive recovered via
schema fallback; no earlier artifacts modified. Project 34 Closed / 3 Deferred /
1 In progress; local 1 Closed / 1 Open. Schema source unchanged.

Focused handoff command rerun outside sandbox with identical selectors (09, 13,
15, 26, 28 and named package/analyzer files, --maxWorkers=2): 76 files / 291 passed
(19.07 s), log /tmp/caption-grouping-resume-tests-outside.log. Inside sandbox the
four subprocess JSON stdout tests reproduced the known empty-output limitation;
no production assertion failed. Both exact handoff `node --import tsx` service
smoke commands passed: default 27 calls, grouping 31 calls, 18 cues, zero findings,
ready restart/recovery and unchanged history/audio, cleanup in finally.
`npm run verify:narration-runtime` outside sandbox: usable/offline, Python 3.12.13,
existing pinned packages/models and FFprobe 4.4.2, no issues. Sandbox uv cache lock
was read-only; one escalated rerun passed. Source directory exists. No live writes.

## Task 3-1

Classification: mechanical acceptance-harness extension; boundary implementation,
actual media/runtime execution owned by task 3.2. No production behavior changes
or new CLI options, so manufactured behavior RED would test the harness rather
than a missing product behavior. If misclassified, existing command tests, build,
and the task 3.2 public service/report smoke catch incorrect output/provenance.
Integration delta: ICL-2 Open → In progress; PIL-38 stays In progress.

Reused explicit --run/--source-directory, offline verifier, unavailable/skip exit
codes/setup and disposable ownership. Added baseline rich-caption requirement
with actionable source-media-unavailable response; matched baseline text/order
to the same saved alignment. Report contains every baseline/improved cue's text,
global interval, word count, millisecond dwell, ordered phrase IDs, natural/segment
boundary context, all six segment totals and 19–26 second passage. Concrete
adjacent hard-valid merge witnesses measure avoidable short pairs independently
of the production score; they are a lower bound, not a new quality threshold.
Normal-operation grouping is reported separately from saved-alignment comparison.
Updated independent cue provenance check to ordered distinct contributing IDs.
Existing source/all-file inventory, WAV/history checks and cleanup retained.

`npm run build` passed (tsc --noEmit).
`npm test -- tests/26_align-caption-quality-contracts/caption-media-copy-command.test.ts`
outside sandbox passed: 1 file / 4 tests. Existing skip, unavailable source,
missing Python/actionable setup and help assertions remain intact.
`git diff --check` passed. No app runtime dependency/configuration introduced;
existing model/source availability and documentation remain tasks 3.2–3.4.

## Task 3-2

Classification: verification; runtime capability. No behavior RED: execute the
existing startup/typed-command workflow and inspect actual reports. If wrong,
source/word/provenance/hard-clock/export/timeline/analyzer/history assertions
fail. ICL-2 stays In progress for documentation/final audit (3.3–3.4).

Exact command:
`node --import tsx tests/26_align-caption-quality-contracts/verify-caption-media-copy.ts --run --source-directory /mnt/e/Video_Projects/double-slit-experiment-explained > /tmp/caption-grouping-media-copy-report-current.json 2> /tmp/caption-grouping-media-copy-current-stderr.log`
→ exit 0, verified; stderr empty. [Durable complete report](caption-media-copy-report.json).
Offline runtime usable; no package/model downloads. Ten registered route calls
all HTTP 200; two normal timing/export/timeline generations, ready current
registrations, exact cue-to-scene links and immutable successful successor exports.
Source project is never written. All 429 original regular files and all 18 WAVs
(including six active narration segments) retain exact SHA-256; prior source
caption history absent, explicitly recorded rather than claimed tested. New
successful history is established and preserved in the copy. Every copy/worker
is removed in finally; no caption-real-media-copy directory remains.

Same-saved-alignment formatter comparison:

| Measure | Source baseline | Improved |
|---|---:|---:|
| Cues | 200 | 115 |
| Dwell below one second | 73 | 0 |
| One/two whitespace words | 62 | 2 |
| Below five whitespace words | 99 | 4 |
| Minimum dwell (ms) | 400 | 1000 |
| Adjacent hard-valid short merge witnesses | 32 | 0 |

All six segment rows and every cue text/time/word count/dwell/provenance are in
report.groupingComparison. Passage intersecting 19–26 seconds:
- Baseline 19.840–23.433: “can tell” (401 ms), “us about” (400), “their route.”
  (600), “Keep three” (500), “parts of” (401), “the apparatus” (650), “in view,”
  (401); then “a source, a barrier,” (1000), “and a screen.” (761).
- Improved 18.300–21.350: “when we ask what a measurement can tell us about their
  route.” (12 words, 3050 ms).
- Improved 21.390–25.495: “Keep three parts of the apparatus in view, a source,
  a barrier, and a screen.” (15 words, 4105 ms), then 25.755–28.755 “First imagine
  ordinary pellets passing through the openings.” No artificial phrase burst.

All four remaining below-five-word cues have natural boundaries on both sides:
“That spreading is diffraction,” (4, 1900 ms), “In 1905,” (2, 1000), “In 1927,”
(2, 1580), “The question became precise.” (4, 1520). No forced sub-one-second
exception occurs on this actual media; existing public forced-short segment-tail
regression in tests/28/caption-grouping.test.ts verifies that separate valid
exception (0.4-second Yes.) and remains in the final suite. We do not label
these natural short cues avoidable merely because they miss a soft target.

Same-alignment source speech timing bytes/hash remain unchanged during pure
comparison. Normal Generate subtitle timing invokes existing alignment, and its
timing document bytes change (normal metadata). All six regenerated transcripts
match saved alignment, while all six differ from stored approved narration;
normal lexical/linkage checks accept this without rewriting editorial inputs.
Normal operation produces the same 115-cue totals; separate alignmentGeneration
and normalOperationGrouping fields avoid claiming reuse or exact approved-text
transcription. No TTS generation or audio/speed change.

Every emitted interval independently passes segment bounds, own-speech
intersection, 300 ms/actual-silence windows, 40 ms gaps, 0.4–7 s, 42 characters /
two lines and <=20 cps. Ordered cross-phrase provenance matches aligned words.
JSON/SRT/VTT intervals identical; timeline ready with 115 cues, 15 scenes,
six segments, duration 379.691 s. Real structured analyzer completes with zero
findings and maximum 20 cps. Nonpersisted synthetic assessment/layout context
remains explicit; no full package, human audiovisual review or render claim.

Harness correction during verification: first successful run counted alignment
records rather than whitespace words (some aligned records contain multiple
words), overreporting below-five cues. Changed only descriptive wordCount/short
reporting to whitespace count, matching design; reran complete normal workflow
above successfully. Production score already uses whitespace words and was
unchanged. First report is superseded, not current evidence. Task 3.1 boundary
proof is now supplemented by this real execution; final build/tests follow.

## Task 3-3

Classification: mechanical documentation; not runtime-facing. No behavior RED:
only operator/setup prose changes. If wrong, review against existing controls,
startup/service code, package/quality docs, link checks and final build/suite
expose the mismatch. ICL-2 progresses; final closure remains task 3.4.

Updated docs/narration-runtime.md with five-whitespace-word/one-second soft
preferences, lexicographic natural/word/dwell/count/clause/displacement order,
positive optional input validation and unattainable-soft-dwell behavior. Legitimate
sentence/pause/segment/layout/synchronization short exceptions remain valid, with
unchanged hard floor and no new setting/quality blocker. Corrected obsolete
single-phrase documentation and obsolete future-render-package ownership prose.

Explicit existing-project sequence: timing → exports → timeline → new request /
author/import/review/approve successor package → render/reassess new output.
Unchanged WAVs/speech speed, normal possible re-alignment, no automatic saved
caption/video rewrite and immutable prior package/output history are explicit.
Existing Python/model/FFprobe clean setup/offline verifier and NARRATION_PYTHON /
XDG_CACHE_HOME remain documented; no downloads are performed by the opt-in
harness. Baseline-rich evidence, report totals/passage/word/dwell/context and
missing prerequisites/unexecuted exit codes documented. Numeric analyzer evidence
is distinguished from actual render/human playback acceptance.

Manual comparison to formatter options/defaults, startup timing service,
App/client controls, package lifecycle and existing render-package/quality docs
passed. Relative documentation link targets resolve; `git diff --check` passed.
No runtime API, setting, dependency, model or policy change. Final suite/build
and whole-change closure remain task 3.4.

## Task 3-4

Classification: verification; not runtime-facing. No behavior RED: run the
prescribed existing suite/build/schema checks and audit the complete runtime
surface. If misclassified, public formatter/oracle/production/route/UI/lifecycle
checks and TypeScript build expose regressions. No implementation change made
in this task. ICL-2 → Closed and PIL-38 → Closed after the final gate below;
ICL-1's existing closure is revalidated. No new deferral or dependency.

## Final gate

Both phases complete, Sections 1–3, 12/12 tasks, schema `spec-driven`, branch
`improve-caption-phrase-grouping`. This is whole-change verification, not a
phase handoff and not permission to skip a future all_done audit.

Exact current checks:
- `npm test -- --maxWorkers=2 > /tmp/caption-grouping-final-full-suite.log 2>&1`
  outside sandbox → exit 0, **331 files passed / 1,527 tests passed**, five files /
  six existing opt-in tests skipped, 177.85 seconds. No failures. Includes all
  grouping/quality/feasibility/oracle/long-input, hard sync/gap/clock/export,
  source/provenance/audio, operator controls, registered failure/restart/recovery,
  package staleness/history and downstream workflow checks. Old 5,000-word
  deterministic test 1.970 s; dense continuous quality oracle test passes.
- Post-suite `npm run build > /tmp/caption-grouping-final-build.log 2>&1`
  → exit 0, `tsc --noEmit` passed. Exact carried build decision retained.
- `openspec validate improve-caption-phrase-grouping --strict` → exit 0, valid.
- `git diff --check` → exit 0.

Separate opt-in actual-media/model run: [task 3.2](#task-3-2),
[complete retained report](caption-media-copy-report.json), exit 0. Saved-alignment
comparison and two normal real-alignment timing/export/timeline generations
verified separately: 200 → 115 cues, 73 → 0 sub-one-second, 62 → 2 one/two-word,
32 → 0 concrete mergeable-short pairs, coherent apparatus interval 4.105 seconds.
All six segments / 15 scenes / 379.691-second timeline current, exact three-format
global intervals, <=20 cps and zero analyzer findings. Original 429 files and
18 WAVs unchanged, copied WAVs and editorial inputs unchanged, successful export
history byte-identical, copy/worker cleanup complete. No forced short dwell
occurs in this media; public synthetic 0.4-second tail verifies that valid
exception. Normal re-alignment preserves saved transcript but differs from
approved narration as explicitly reported and accepted by existing contracts.

Automatic-suite skips remain unexecuted: real-local-render-smoke (one),
representative-sample-real-local (one), real-package-creative-smoke (two),
image-real-render (one), render-package-execution-browser (one). Their existing
opt-in guards remain unchanged. None is claimed passed. The required separate
real-media acceptance above did execute successfully. No rendered video,
package authoring, human audiovisual review or full rendered-layout acceptance
is claimed; diagnostic analyzer assessment/layout context remains synthetic.

Whole-change [surface/dependency/configuration/completion audit](final-public-surface-audit.md)
reconstructs and rechecks both phases, complete formatter result/issue sets,
optional preferences, global-clock/provenance conventions, exact artifact and
route/registration identities, default DI/startup/adapter/provider configuration,
UI/client reachability, exports/timeline/quality and package freshness consumers.
Phase 1 [behavior RED](phase-1.md#batch-1-1-1-2),
[oracle/exactness](phase-1.md#task-1-3),
[public contract](phase-1.md#public-surface-and-contract-audit),
[phase gate](phase-1.md#phase-gate), and Phase 2 task-specific 2.1–3.3 proof all
reconcile with current code and current full-suite results. No material design
or preference-order divergence; justified lossless lexicographic dominance is
retained with its proof. No new runtime configuration, unowned consumed surface,
formal blocker or hidden partial capability. Earlier allocation archive and
unrelated duration work untouched.

Closure checklist applied to ICL-1, ICL-2 and aggregate PIL-38: implemented,
reachable through intended roots/routes/controls/command, each claim verified
by concrete current subject-specific proof, existing optional runtime/source
configuration usable plus actionable missing/skip/setup behavior, dependencies
complete and evidence links current. ICL-1 retains Closed; ICL-2 → Closed;
PIL-38 → Closed and full record moved to planning/integration-ledger-closed.md,
with active index/location and old-anchor forwarding link updated together.

Final project index: 38 unique IDs, **35 Closed / 3 Deferred**, no Open or
In progress. Local **2 Closed**. Unrelated valid Deferred boundaries/owners:
PIL-6 manual artifact import/readable empty handoffs until
`wire-agent-handoff-local-shell`; PIL-36 image-only intake/explicit video rejection
until operator video intake; PIL-37 explicitly metadata-only source screenshot
recording until real screenshot byte upload. No new deferral. Index/header/
status/location agreement, local/project reciprocal links and all current
change/evidence anchors are checked before publication. Prior archived PIL-31
closure remains intact, resolved through the documented archive fallback.

The previous incomplete Phase 2 Section 2 handoff is preserved under the
superseded-handoff heading below, with Markdown links rebased from the original
change-root base to this evidence directory. Current handoff becomes a compact
Implementation verified notice, retiring stale resume instructions. No remaining
task, owned runtime listener/copy/worker, generated repository smoke artifact,
commit, OpenSpec archive, live-project regeneration or render remains in scope.

## Superseded handoff Phase 2 section 2 completion

Historical incomplete-phase checkpoint, superseded by the final gate above.
Original base: change root; Markdown links below are rebased for this location.

<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume Phase 2; this is not phase completion.

**Change/schema/branch:** `improve-caption-phrase-grouping` / `spec-driven` / `improve-caption-phrase-grouping`
**Trigger:** Section 2 completed; recommended fresh-session handoff; user chose “Ok write the handoff”.
**Boundary assessment:** User reports 176K context consumed. Four remaining tasks involve real-media/runtime comparison, documentation and full-suite/final closure. Contracts, exact checks and owners are durable; no unresolved tacit design decision. [Assessment and choice](../evidence/phase-2.md#mid-phase-handoff-publication).
**Progress:** 8/12 overall · Phase 2: 4/8
**Completed section:** 2 — Production exports and lifecycle
**Next section:** 3 — Media acceptance, documentation and closure
**Last completed task:** 2.4 — Focused suites/build and default startup/operator reachability audit
**Next task:** 3.1 — Extend/reuse the opt-in disposable double-slit harness; compare baseline versus improved cue text/times/word counts/dwell around 19–26 seconds and all segments, preserving original document/audio hashes.
**Test directory:** `tests/28_improve-caption-phrase-grouping/`
**Build check:** `npm run build` — carried from Phase 1 and passed in Section 2; [provenance](../evidence/phase-1.md#phase-gate), [current result](../evidence/phase-2.md#task-2-4).

**Focused verification:**
- `npm test -- tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/15_render-package-handoff-lifecycle tests/26_align-caption-quality-contracts tests/28_improve-caption-phrase-grouping tests/17_complete-local-render-runtime/production-render-package-adapters.test.ts tests/18_surface-production-workflow-and-quality/structured-caption-quality-analyzer.test.ts --maxWorkers=2` → 76 files / 291 passed. Run outside sandbox: four subprocess stdout checks fail only in sandbox; identical outside run passed.
- `node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts` → verified; 27 route calls, 18 cues, zero analyzer findings, restart/recovery/history/audio pass.
- `node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts --grouping` → verified; 31 route calls, 18 cues, zero findings; changed successor bindings/current reload, prior package stale, historical manifest/approval/exports and synthetic output preserved.
- `npm run build` and `git diff --check` → passed. No phase/final full-suite gate has run in Phase 2.

**RED/GREEN evidence since previous handoff:**
- Tasks 2.1–2.3 were contract/mechanical extensions around behavior already implemented in Phase 1, so no manufactured RED. Public service and registered smoke assertions cover the added claims. Task 2.4 verification passed; fixture corrections and compiler/infrastructure failures are documented. [Task 2.1](../evidence/phase-2.md#task-2-1), [2.2](../evidence/phase-2.md#task-2-2), [2.3](../evidence/phase-2.md#task-2-3), [2.4](../evidence/phase-2.md#task-2-4).
- Original behavior RED/oracle proof remains [Phase 1 behavior batch](../evidence/phase-1.md#batch-1-1-1-2) and [oracle/complexity](../evidence/phase-1.md#task-1-3).

**Changed public surfaces and carried decisions:**
- `src/narration/narration-subtitle-service.ts` explicitly names five preferred words and one-second preferred dwell in production defaults. Legacy injected options without preferences remain compatible. No new route, UI setting, persistence schema, publication threshold or read/startup rewrite.
- `formatCaptionCues` remains the pure root-exported boundary. Optional `preferredMinimumWords?: number` defaults to 5, positive integer; `preferredMinimumCueDurationSeconds?: number` defaults to 1, finite positive, may exceed hard maximum. Complete result/issue unions and caller conventions are in required contract context below.
- Preserve the six-part lexicographic score: natural sentence/pause crossings; word deficit; final millisecond dwell deficit; cue count; negative clause breaks; absolute display-edge displacement; stable ties. Complete feasible continuations, exact endpoint search and lossless pruning remain mandatory. Emit the scored witness directly.
- Hard limits remain 42 characters/two lines, 20 cps, 0.4–7 seconds, 40 ms gap, 300 ms synchronization plus actual-silence borrowing. Keep source words/timing/audio unchanged. Cross artificial phrase boundaries only within a segment; retain all ordered first-occurrence phrase IDs. Add original cumulative offsets exactly once.
- All production phrase-ID consumers audited: rich JSON preserves the array, while timeline/quality use canonical cue/segment/scene linkage. Narration active SubtitleCue intentionally projects its established fields. [Complete audit](../evidence/phase-2.md#task-2-1).
- Existing service-chain smoke now supports --grouping; its original allocation profile uses three long sentence words to force multiple cues under hard layout. `tests/28_improve-caption-phrase-grouping/assert-caption-successor.ts` uses real package services with synthetic member/approval/output context. No rendered-output claim.
- Phase 2 interfaces were approved this session; reuse unchanged approval on resume. No bounded multi-task batch was approved for Phase 2. [Approval](../evidence/phase-2.md#approved-scope-and-interfaces).

**Required context:**
- [Task/phase plan](../tasks.md), [complete proposal](../proposal.md), [design](../design.md), [complete delta capability](../specs/narration-subtitle-pipeline/spec.md), [complete shipped narration capability](../../../specs/narration-subtitle-pipeline/spec.md).
- [Phase 1 public contract/complete union and caller sweep](../evidence/phase-1.md#public-surface-and-contract-audit), [exactness/complexity](../evidence/phase-1.md#exactness-and-complexity-argument): still-binding allocation, provenance and global clock.
- [Phase 2 approval](../evidence/phase-2.md#approved-scope-and-interfaces), [Section 2 public/startup/configuration/closure audit](../evidence/phase-2.md#section-2-integration-and-public-surface-audit), [local obligations](../integration-ledger.md): current runtime proof and remaining owner.
- Before task 3.1, read existing `tests/26_align-caption-quality-contracts/verify-caption-media-copy.ts`, its command tests, and `docs/narration-runtime.md`. They have not been changed in Phase 2. The current harness still asserts single-phrase cue membership and lacks the new before/after grouping report; do not assume it already accepts grouped cues.
- Prior allocation artifacts are archived at `openspec/changes/archive/2026-10-21-fix-caption-display-allocation/`. Preserve them and unrelated duration work. Historical real-media evidence there is not current proof of soft grouping improvement.

**Supporting evidence:**
- [Production/legacy callers, ordered provenance and alignment/audio preservation](../evidence/phase-2.md#task-2-1).
- [Global exports/canonical timeline/structured analyzer and registered routes](../evidence/phase-2.md#task-2-2).
- [Successor/package/history/reload/failure recovery](../evidence/phase-2.md#task-2-3).
- [Current focused checks, startup/operator reachability, fixture corrections and limitations](../evidence/phase-2.md#task-2-4).
- [Superseded Phase 1 handoff](../evidence/phase-1.md#superseded-handoff-phase-1-section-1-completion) is historical only.

**Integration ledger state:** Project active [index/PIL-38](../../../../planning/integration-ledger.md#pil-38-preferred-caption-grouping-must-reach-production-exports-and-timeline), archive `planning/integration-ledger-closed.md`: 38 IDs, **34 Closed / 3 Deferred / 1 In progress**. Local [ledger](../integration-ledger.md): **1 Closed / 1 Open**. ICL-1 Closed at the Section 2 audit. ICL-2 Open, exact owner tasks 3.1–3.4; aggregate PIL-38 remains In progress. Unrelated Deferred PIL-6 (future agent handoff shell), PIL-36 (operator video intake) and PIL-37 (source screenshot byte upload) retain their existing owners/triggers. No project archival transition is justified yet.

**Unresolved obligations:**
- Task 3.1: opt-in source/runtime preflight and independent baseline/improved grouping report, including all segments and passage around 19–26 seconds; hash every original file/audio before/after, never edit live project.
- Task 3.2: run normal operations on disposable copy when available; distinguish saved-alignment formatter comparison from normal re-alignment; record improved grouping/dwell and valid natural/forced-short exceptions. Missing source/runtime leaves acceptance unexecuted and ICL-2 Open. No model downloads or invented fallback.
- Task 3.3: document soft preferences/exceptions and explicit timing → export → timeline → successor-package → render/reassess; unchanged speech/audio, no automatic existing-video update; existing runtime/model setup.
- Task 3.4: current full suite, build, strict OpenSpec validation/diff checks and whole-change dependency/public-surface/configuration/ledger audits. No real-model, real-media or rendered-video claim has been made by Phase 2 checks.

**Resume:** Clear context, then run `$openspec-apply-change improve-caption-phrase-grouping` (or `/opsx:apply improve-caption-phrase-grouping`). Resume incomplete Phase 2 at task 3.1 after cross-checking evidence/code/ledgers and rerunning focused checks. Reuse unchanged approved interfaces.
<!-- END-MID-PHASE-HANDOFF:2 -->
