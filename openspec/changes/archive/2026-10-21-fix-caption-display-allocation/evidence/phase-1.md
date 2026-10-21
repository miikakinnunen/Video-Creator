# Phase 1 evidence

## Approved scope and interfaces

The user approved the proposed Phase 1 (Sections 1–2, seven tasks) and interface
approach in this session. They additionally require a continuation question
after **every completed task** to manage their remaining five-hour quota.
Do not begin another task without their answer. Quota balance is not exposed
to the agent.

- Retain `formatCaptionCues(segments, options)` and segment-relative outputs.
  An optional synchronization tolerance defaults to 300 ms; production limits,
  source word evidence, phrase membership and audio remain unchanged.
- Constructive deterministic allocation uses a common integer global clock,
  retaining feasible continuations across segment joins. The service adds
  offsets once; final exported-clock arithmetic must satisfy the analyzer.
- Existing formatter issue codes and optional diagnostic fields remain the
  contract. No persisted schema version, route or new runtime dependency.
- Narration service owns persistence, history, registrations and failure
  withdrawal; common export intervals feed the analyzer and canonical timeline.
- ICL-1 is the Phase 1 integration owner; ICL-2/3 remain owned by Phase 2.
- Reuse `tests/26_align-caption-quality-contracts/` per the task artifact.
- Build check: `npm run build`.

Startup: matching branch `fix-caption-display-allocation`, schema `spec-driven`,
fresh phased start, no handoff/legacy inline state, 0/13 tasks. Complete CLI
proposal/design/two delta specs/tasks and local ledger loaded. Project index:
33 Closed, 3 Deferred, 1 In progress (PIL-31); local ledger: 3 Open.
Project active/archive paths: `planning/integration-ledger.md` and
`planning/integration-ledger-closed.md`; shared schema:
`/home/miika/project-skills/.claude/shared/ledger-schema.md`.
No declared blocking changes. No archived closure used as current proof.
The unrelated pre-existing deletions of `.dev-server/backend.pid` and
`.dev-server/frontend.pid` are preserved.

<a id="task-1-1"></a>
## Task 1.1

Classification: verification — this task explicitly authors regressions and
proves their failure before correction; it changes no runtime implementation.
Completion level: not runtime-facing. The expected RED completes the requested
test-authoring task only; GREEN and runtime completion belong to tasks 1.2,
1.3 and Section 2. No fixed-allocation claim is made.

Test: `tests/26_align-caption-quality-contracts/caption-display-allocation.test.ts`
calls the exported `formatCaptionCues` from `src/index.ts`.

Scenario map:
- Touching phrases: `One.` 0–1 s / `Two.` 1–2 s in 2 s of audio.
- Delayed display: a 20-character predecessor needs one second, forcing the
  following cue to start after its aligned start to retain the 40 ms gap.
- Early end: a 20-character successor needs one second, forcing its
  predecessor to end before its aligned end.
- Synthetic suffix: one phrase with three forced single-word groups at
  0–0.7, 0.7–1.1, 1.1–1.4 s. Full-span preferred prefix scheduling leaves no
  readable final cue; the witness 0–0.4, 0.44–0.84, 0.88–1.4 s does.
  This exercises feasible-suffix preservation under the new windows; it does
  not establish an isolated legacy backward/forward defect independent of
  the old full-word-coverage restriction. Task 1.3 owns exhaustive comparison.

An independent witness test checks each schedule's 300 ms bounds, positive
speech intersection, audio bounds, 400 ms minimum, maximum duration, line
capacity, actual floating-point cps and integer 40 ms gaps. No media required.
Regression tests also assert unchanged source inputs and deterministic results
before the failed formatted-status assertion; their post-success checks cover
text, phrase identity, layout, duration, speed, audio bounds and cue gaps.

Verification:
- `npm test -- tests/26_align-caption-quality-contracts/caption-display-allocation.test.ts`
  → expected exit 1: four regressions fail with `expected 'failed' to be
  'formatted'`; independent feasible-witness case passes (5 total).
- First `npm run build` found an invalid test-fixture provenance literal
  `aligned`; corrected it to the existing `forced-aligned` discriminant.
  No production code changed and no assertion weakened.
- Corrected `npm run build` → exit 0, passed.
- `git diff --check` → passed.

Skipped-RED risk: runtime RED is intentionally preserved, not skipped. If
test-only classification is wrong, the source diff and TypeScript build expose
a contract change; the four public regressions protect the missing behavior.
Ledger delta: ICL-1 Open → In progress for active regression work; PIL-31 stays
In progress. Runtime wiring/export/timeline closure remains Section 2.

<a id="task-1-2"></a>
## Task 1.2

Classification: behavior — changes observable display-window allocation and
option validation. Completion level: boundary implementation; tasks 2.1–2.3
own global segment-join allocation, normal registered runtime proof and
diagnostic refinement. The user explicitly authorized this task after 1.1.

Public interface: `CaptionFormatterOptions.synchronizationToleranceSeconds?:
number`, default 0.3, finite and nonnegative. An explicitly undefined value is
equivalent to omission. Existing required options and production limits stay
unchanged; no new configuration, dependency, persistence field or startup path.

Current policy on the local integer-millisecond clock for a group with first
word start F and maximum word end T:
- Start lower bound: ceil(1000 × min(F − tolerance, preceding word end)),
  clamped to zero; preceding boundary is zero for the segment's first word.
- Start upper bound: min(floor(1000 × (F + tolerance)), ceil(1000 × T) − 1,
  audio end).
- End lower bound: max(ceil(1000 × (T − tolerance)), floor(1000 × F) + 1, 0).
- End upper bound: floor(1000 × max(T + tolerance, following word start)),
  clamped to audio end; following boundary is audio end for the last word.
- Duration and gap constraints still apply. The strict bounds ensure positive
  own-speech intersection. Genuine adjacent silence may exceed the tolerance.
  Candidate grouping continues to stay within one phrase; source evidence is
  read without modification.

Implementation deliberately retains backward feasibility/forward preference
until task 1.3. Window-aware clipping now permits delayed starts and early
ends, and prevents floating-point spare-millisecond correction from moving
before the group's lower start bound. The old full-speech-duration rejection
was removed because bounded display duration may be shorter than speech.
Constructive completeness and global-clock validation are **not** claimed.

Scenario-to-proof map in `caption-display-allocation.test.ts`:
- Original four task-1.1 regressions all pass, with determinism, unchanged input,
  text/phrase/layout/duration/speed/audio/gap checks and own-speech intersection.
- Both shrinking-window edges: exactly 300 ms delayed start/early end succeeds;
  the corresponding 301 ms requirement fails.
- Early start/late end across neighboring speech remains bounded even when
  distant audio exists; increasing predecessor text creates a real failure.
- Actual preceding/trailing silence beyond 300 ms remains usable.
- Omitted/undefined and explicit 0.3 tolerance agree; zero is enforced;
  negative/NaN/Infinity fail with synchronization-specific option guidance.
- Wide tolerance cannot allocate a cue entirely after its own speech.
- Missing words, overlong words and insufficient total audio remain failures.

Public RED before runtime edits:
`npm test -- tests/26_align-caption-quality-contracts/caption-display-allocation.test.ts`
→ exit 1, 6 failed / 4 passed: the four prior regressions, exact edge acceptance
and optional-default behavior failed. Other new guard cases already passed;
they are preservation coverage for the same policy family.

GREEN verification:
- `npm test -- tests/26_align-caption-quality-contracts/caption-display-allocation.test.ts tests/26_align-caption-quality-contracts/caption-allocation.test.ts tests/13_production-narration-timeline/caption-formatter.test.ts`
  → 3 files / 19 passed.
- Final `npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline/caption-formatter.test.ts tests/13_production-narration-timeline/subtitle-export-bundle.test.ts`
  → 9 files / 47 passed, including existing history/restart/export/analyzer
  integration coverage. This does not substitute for Section 2's new scenarios.
- `npm run build` → passed.
- `git diff --check` → passed.

A subsequently added early-start/late-end test initially claimed feasibility
while its neighbors consumed the exact required slack. Corrected aligned
neighbor endpoints to 0.96 and 1.44 s, yielding the valid schedule
0–0.66 / 0.7–1.7 / 1.74–2.14 s under the declared windows; retained the
infeasible variant. No production rule or assertion was weakened.

Public surface changed: `src/narration/caption-formatter.ts`, optional option
and documented policy. Ledger delta: ICL-1 remains In progress, now with
verified window-boundary behavior; PIL-31 remains In progress. ICL-2/3 remain
Open for Phase 2. No external dependency/configuration obligation introduced.
Next task: 1.3, only after the user's continuation decision.

<a id="task-1-3"></a>
## Task 1.3

Classification: behavior — replaces observable allocation/selection and fixes
false rejection at floating-point window and suffix boundaries. Completion
level: boundary implementation, with global/runtime owners tasks 2.1–2.3.
The user authorized continuing after completed task 1.2. No additional public
signature, issue discriminant, dependency or persistence decision was needed.

Public RED:
`npm test -- tests/26_align-caption-quality-contracts/caption-allocation-oracle.test.ts`
→ exit 1, 2 failed / 2 passed before implementation: the independent 256-case
comparison reported multiple feasible inputs rejected by production, and the
compact fractional-window regression returned failed instead of formatted.
Exact maximum-duration rounding and 5000-word cases already passed and remain
preservation coverage. The initial low-bit PRNG produced repetitive word text;
using the high bits diversified the same deterministic 256-case matrix before
runtime implementation.

One compact false-rejection input (milliseconds, one phrase, 6-character single
line, 500 cps, 4–12 ms duration, 2 ms gap, 3 ms tolerance):
`a,` at 9–15, `a,` at 10–14, `a,` at 11–17, audio 24 ms.
Valid witness: `a, a,` at 2–12 and `a,` at 14–19. The old expression
`floor((0.011 + 0.003) * 1000)` lost the 14 ms boundary. Window arithmetic
now converts source seconds to milliseconds before adding/subtracting tolerance.

Constructive invariant:
- Enumerate contiguous word groups within each phrase, pruning by actual line
  capacity and duration. No word-count or exploration-budget cutoff.
- At each word boundary retain the earliest reachable completion and its
  predecessor interval/group. Earlier completion dominates a later completion
  because a successor can wait; state preferences do not constrain waiting.
- For a candidate, begin with S=max(previousEnd+gap,L,A−M) and
  E=max(A,S+R). R is the integer lower bound of readable duration, with the
  configured minimum rounded upward. Test the analyzer's actual division and
  increase E when necessary. If maximum duration prevents extension, search
  subsequent integer starts within the real window; never declare infeasibility
  merely because the first placement subtracts badly at an exact threshold.
- Among equal earliest completions, prefer more punctuation boundaries, then
  fewer cues; iteration order resolves remaining ties deterministically.
- Reconstruct the complete predecessor chain before emitting anything.
  Source-aligned display preferences then reserve the next witness's start;
  retain the original interval if the preferred placement cannot be verified.
  Thus display preference cannot discard the proven feasible suffix.

Independent oracle and scenario mapping:
- `caption-allocation-oracle.test.ts` exhausts every permitted split and every
  integer start/end on a 24 ms clock for 256 seeded three-word inputs. It calls
  no production window, grouping or recurrence helper. It compares feasibility,
  includes both possible/impossible inputs, and checks successful returned
  text, group windows, own-speech intersection, speed, duration, layout and gaps.
- The compact fractional-window witness above is a durable standalone case.
- Separate forward-choice example: `a,` 7–8, `bbb` 8–9, `a,` 10–15 ms.
  The complete split is `a,` / `bbb a,`, with witness 0–5 / 7–19 ms;
  preserving the first cue's full aligned end would lose suffix slack.
- A maximum-duration threshold case verifies that 3/(0.011−0.005)>500
  while 3/(0.012−0.006)<=500, and confirms a valid schedule is found.
- 5000 dense words format twice identically with all text, layout, speed and
  gap assertions; final broader-run test duration 486 ms for this case.
- Existing punctuation/split alternatives, 300 ms edges, silence, missing
  timing, long words, impossible inputs and local export rounding remain green.

Passing verification:
- `npm test -- tests/26_align-caption-quality-contracts/caption-allocation-oracle.test.ts tests/26_align-caption-quality-contracts/caption-display-allocation.test.ts tests/13_production-narration-timeline/caption-formatter.test.ts`
  → 3 files / 17 passed after initial implementation.
- Final `npm test -- tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/26_align-caption-quality-contracts`
  → 43 files / 144 passed (7.90 s), including all five final oracle/regression
  cases and existing mounted narration workflow coverage.
- `npm run build` → passed. `git diff --check` → passed.

Complexity: N words, at most K candidate group lengths allowed by line capacity,
and at most C display characters per candidate. Incremental enumeration and
state storage normally take O(NKC) time and O(NC) retained memory. At exact
maximum-duration rounding boundaries, the implementation may examine W start
ticks and up to M end ticks in an actual window (M is maximum cue duration in
milliseconds), giving a conservative O(NK(C+WM)) time bound. There is no
arbitrary cutoff or resource-exhaustion-to-infeasibility conversion. The normal
case finds the earliest interval immediately or after a spare millisecond.

Public function/types unchanged from approved task 1.2. Internal public-surface
file: `src/narration/caption-formatter.ts`; new public-boundary tests:
`tests/26_align-caption-quality-contracts/caption-allocation-oracle.test.ts`.
ICL-1/PIL-31 remain In progress; no status transition, new configuration or
dependency obligation. The formatter still solves each segment locally;
service globalization remains its existing policy until task 2.1. Aggregate
failure measurements remain for task 2.3's constrained-group diagnostic fix.
Next task: 1.4 verification and integration notes, after user continuation.

<a id="task-1-4"></a>
## Task 1.4

Classification: verification — run the requested formatter/export selection
and build, inspect the implemented policy and record integration limitations.
Completion level: not runtime-facing. User authorized this task after 1.3.
No new test or runtime implementation is needed. Skipped-RED risk: if this
classification concealed a behavior change, the formatter/export regressions,
oracle and TypeScript build would expose a changed public contract; this task
edits only evidence, ledger summaries and the task checkbox.

Current verification:
- `npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline/caption-formatter.test.ts tests/13_production-narration-timeline/subtitle-export-bundle.test.ts`
  → 10 files / 52 passed (2.35 s), no skipped tests.
- `npm run build` → exit 0, passed.
- `git diff --check` → passed.

Policy review: the task-1.2 default 300 ms synchronization policy remains in
effect, with the task-1.3 correction that window arithmetic is performed in
milliseconds before rounding. Genuine adjacent silence extends start/end
windows; positive own-speech intersection, phrase grouping, segment bounds,
42 characters/two lines, 20 cps, 0.4–7 s durations and 40 ms gaps remain.
Optional injected tolerance changes no machine/UI configuration. The actual
reading-speed test is JS string length divided by final local rounded seconds,
without a speed epsilon. Source timing and text are not rewritten.

The constructive invariant and complexity are recorded under [Task 1.3](#task-1-3)
and match `formatCaptionCues`/`earliestInterval`: complete predecessor witness,
earliest-completion dominance, stable tie breaks, and display preference only
within a verified suffix reservation. Candidate count is constrained by line
capacity, not an arbitrary input/search cap. The implementation's conservative
rounding-search complexity bound is retained; no stronger bound is claimed.

Remaining service-integration assumptions, confirmed by inspecting
`generateSubtitleTiming` and `globalizeFormattedCues`:
- Formatter output is segment-relative. Each segment is currently solved
  independently; a complete global path across joins is not yet established.
- Service currently accumulates real segment durations and adds offsets once,
  then rounds global intervals. Fractional-millisecond offsets may change
  readable durations and exact floating-point threshold subtraction.
- Existing join adjustment redistributes adjacent display slack after local
  grouping, without receiving the formatter's synchronization windows or
  retaining a global continuation. It cannot prove shared/suffix-sensitive join
  feasibility and may shift an edge beyond its own speech window.
- Existing spare-millisecond global correction checks audio/duration/gaps but
  does not recheck the new source-synchronization bounds.
- Task 2.1 must use one common clock for window feasibility, actual final
  analyzer division, joint gap allocation and reconstruction while retaining
  the public local-time contract and applying offsets once. Do not solve a
  join by extending audio, relaxing windows or altering approved text.
- Task 2.2 owns current exports/analyzer/timeline/linkage/registration/staleness,
  history/audio identities, durable failure after restart and recovery proof.
- Task 2.3 owns accurate constrained-group diagnostics; the existing aggregate
  remaining-text estimate is not proof of a local duration deficit.

Ledger reconciliation: project index 33 Closed / 3 Deferred / 1 In progress;
local ledger 1 In progress (ICL-1) / 2 Open (ICL-2/3). All three local records
link to active PIL-31; project reciprocal link targets ICL-1. Archive file exists
and no archived evidence is newly used for closure. No status transition or new
dependency obligation: the limitations above already belong to ICL-1 and exact
tasks 2.1–2.3. No startup/configuration surface changed in Section 1.

## Section 1 continuation checkpoint

Section 1 complete: 4/13 overall and 4/7 in Phase 1. This is not a phase gate.
Next task is 2.1; no Section 2 tests or implementation begun.

Session load: current context contains both capability delta specs, approved
phase/interfaces, formatter/service source, oracle reasoning, ledger ownership
and exact passing proof. No quota meter is exposed, and no numerical context
percentage is inferred. Global-clock integration is the next substantial seam;
its intended contract was covered by the initial approval.

Next-section workload: three substantial tasks involving formatter/service
joins, exports/analyzer/timeline and persistence/readiness diagnostics, followed
by broad tests/build/startup and ledger audits. The common-clock algorithm and
exact source/global rounding require care; no new unresolved product decision
has been identified. User checkpoints remain required after every task.

Recoverability: approvals, window/DP invariants, oracle fixtures, test commands,
public surfaces, build decision and remaining owners are durable in this file,
code and ledgers. A handoff can resume unambiguously at 2.1; it would require
reloading the common-clock reasoning and current service implementation.

Recommendation: continue in this session to task 2.1 for context reuse if the
user's quota permits. A user-selected mid-phase handoff is also recoverable.
Await their choice before any Section 2 work; no handoff has been requested or
written at this checkpoint.

## Section 1 handoff

The user subsequently reported **185k context usage** and asked whether to
continue. Based on that new information, the recommendation changed to a
fresh session: task 2.1 needs careful common-clock/suffix/rounding reasoning,
while the approvals, contracts and proof above make recovery practical. The
user explicitly chose **write the handoff**. This supersedes the prior
continue recommendation, not its implementation evidence or approved scope.

No Section 2 work was started. The next session resumes incomplete Phase 1 at
task 2.1, reuses the approved interfaces unless materially changed, reruns the
recorded focused selection, and retains the user requirement to ask after
every completed task before beginning another. Build check remains
`npm run build`, selected in the initial approved approach and passed in 1.4.

Since task 1.4 verification, only task/evidence/ledger/handoff Markdown has
changed. The focused implementation checks remain the exact 52-test selection
and successful TypeScript build under [Task 1.4](#task-1-4); the broader 144-test
selection is under [Task 1.3](#task-1-3). No phase/full-suite gate is claimed.
Handoff validation checks task/phase counts, matching branch, one incomplete
marker, code contracts, build continuity, current ledger counts/reciprocal
links and Markdown file/heading targets; `git diff --check` must pass before
publication. There was no existing handoff to archive or replace.

Ledger disposition remains project 33 Closed / 3 Deferred / 1 In progress and
local 1 In progress / 2 Open. ICL-1/PIL-31 carry to tasks 2.1–2.3; ICL-2 carries
to 3.1–3.3, ICL-3 to 4.1–4.3. Unrelated PIL-6/36/37 remain Deferred with their
existing owners; they do not block this boundary-only handoff. Pre-existing
PID-file deletions remain unchanged. No commit, original-media mutation or
external action is included in this handoff request.

Handoff checks passed: 37 Markdown file/heading targets, task counts 4 checked
and 9 pending, matching branch, one incomplete-phase marker, unchanged build
decision, code contracts and project/local reciprocal links. Explicit stable
task anchors were added to preserve all existing `#task-1-N` evidence links.
The stale planning-only ICL-1 verification line was narrowed to the genuinely
unexecuted Section 2 checks; statuses and required closure were preserved.
`git diff --check` passed. No runtime code changed since the passing task-1.4
selection/build, so no additional implementation test run was needed for this
Markdown-only handoff. Validated temporary sibling published as `handoff.md`.

<a id="task-2-1"></a>
## Task 2.1

Classification: behavior — changes normal timing allocation across segment joins.
Completion level: boundary implementation. The real narration/timing services
and filesystem are exercised with injected audio/alignment boundaries; tasks
2.2–2.3 own current export/analyzer/timeline acceptance and runtime reachability
closure. This resume authorized 2.1 only; the per-task user checkpoint remains.

Resume audit: matching branch and clean working tree; all required proposal,
design, both complete delta specs, approved interfaces, tasks, local ledger,
formatter/service and linked task 1.1–1.4 evidence inspected. The previous
handoff's uncommitted/PID-deletion notes were historical: neither was present
at startup. Focused resume command from task 1.4 passed: 10 files / 52 tests.
Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project index/active records and local reciprocal PIL-31 links agree: project
33 Closed / 3 Deferred / 1 In progress; local 1 In progress / 2 Open.
No declared blocked-by changes. No new external configuration/dependency.

Acceptance family: GIVEN ordered current speech segments, WHEN normal
`generateSubtitleTiming` composes their captions, THEN a complete feasible
allocation reserves cross-segment gaps while respecting source synchronization,
segment/phrase membership, reading speed and the final global millisecond clock.

Public RED (before runtime edits):
`npm test -- tests/26_align-caption-quality-contracts/caption-segment-joins.test.ts`
→ 2 failed / 8 passed. A feasible three-cue continuation was blocked; a
zero-tolerance join was incorrectly generated by shortening full-span speech.
Initial test authoring mistakenly imported an unexported default constant;
corrected to explicit unchanged production limits before this meaningful RED.

Implementation: the formatter now runs one predecessor DP across all words,
keeping segment ownership and cumulative offsets on candidates. Each group
remains within one segment/phrase. Window bounds and analyzer division use
absolute integer milliseconds; segment starts round inward with ceil and ends
with floor. Preferred display placement reserves the next global witness.
The public signature and segment-relative return convention are unchanged:
subtract each original cumulative offset on return, add it exactly once in
service globalization, and serialize at three decimal places. A fractional
segment offset can therefore produce fractional-millisecond *relative* times;
rounding these before reapplying the offset is unsupported. Service globalization
now only translates/serializes; the independent pairwise join and spare-ms
policies were removed. Existing gap/export validation remains a final guard.
Complexity/invariant from task 1.3 applies to N words across all segments,
rather than independently per segment. No search cutoff or limit relaxation.

Scenario map (14 service regressions in `caption-segment-joins.test.ts`):
- Suffix-sensitive join: first segment 0.4 s with eight characters, second
  0.88 s with two eight-character phrases. Complete global schedule can reserve
  0–0.4 / 0.44–0.84 / 0.88–1.28; pairwise repair previously lost the suffix.
- Previous-only, next-only and shared slack: 0.44/0.4, 0.4/0.44 and 0.42/0.42 s.
- True no-slack failure: 0.4/0.4 s with eight characters each.
- Zero synchronization tolerance blocks full-span touching speech; tolerance
  19 ms fails and 20/21 ms succeeds by sharing both synchronization edges.
- Repeated phrase IDs in different segments never merge membership.
- Fractional 0.4406 s offset remains inside original source bounds and is
  applied once; actual final seconds subtraction obeys 20 cps.
- Exact join capacity: 439 ms fails, 440/441 ms succeeds for the second segment
  following a 400 ms cue. All successes check ordered unchanged text/source,
  own-speech intersection, synchronization edges, bounds, durations and 40 ms gaps.
Existing publication integration additionally checks final global speed,
spare-millisecond thresholds and exact three-format intervals. Its no-slack
message assertion initially failed because the unified formatter said
`safe-gap`; preserved its expected `safe gap` wording without weakening tests.

GREEN verification after final refactor:
- `npm test -- tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/26_align-caption-quality-contracts`
  → exit 0, 44 files / 158 passed, no skips (5.07 s). Includes independent
  tiny-input oracle, 5000-word regression, publication and existing UI tests.
- `npm run build` → exit 0, passed.
- `git diff --check` → passed.

Public surfaces: `src/narration/caption-formatter.ts` (unchanged exported
signature, documented global-clock allocation/local return) and existing
`generateSubtitleTiming` in `src/narration/narration-subtitle-service.ts`.
No new route, startup registration, persisted schema or option.
Ledger delta: ICL-1/PIL-31 remain In progress, with global join proof added;
2.2 owns new end-to-end export/analyzer/timeline/history/readiness acceptance;
2.3 owns constrained-content diagnostics and phase/runtime audit. Aggregate
remaining-text diagnostics are still historical implementation behavior, not
proof of a local duration deficit. ICL-2/3 remain Open for Phase 2.
Progress: 5/13 overall, 5/7 Phase 1. Next task 2.2 requires user continuation.

## Superseded handoff before task 2.1

Historical Phase 1 section-boundary handoff; superseded by the task 2.1 checkpoint.

<!-- HISTORICAL-MID-PHASE-HANDOFF:1 -->
# Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume Phase 1; this is not phase completion.

**Change/schema/branch:** `fix-caption-display-allocation` / `spec-driven` / `fix-caption-display-allocation`
**Trigger:** Section 1 completed; user reported 185k context usage and chose a fresh-session handoff.
**Boundary assessment:** Common-clock service integration needs careful reasoning; durable approvals, code, oracle fixtures and evidence make a fresh session recoverable. [Assessment and user choice](../evidence/phase-1.md#section-1-handoff).
**Progress:** 4/13 overall · Phase 1: 4/7
**Completed section:** 1. Bounded deterministic caption allocation (tasks 1.1–1.4)
**Next section:** 2. Production timing, exports and readiness
**Last completed task:** 1.4 focused formatter/export verification and integration notes
**Next task:** 2.1 apply the same allocation policy across segment joins through normal `generateSubtitleTiming` and global cue composition; prove previous/next/shared slack, suffix-sensitive joins, exact global thresholds, no-slack failure, source bounds and offsets once.
**Test directory:** `tests/26_align-caption-quality-contracts/` (reuse existing directory as tasks require)
**Build check:** `npm run build` — approved initially; last passed in [task 1.4](../evidence/phase-1.md#task-1-4).

**User workflow requirement:** Ask whether to continue **after every completed task**, then wait. The user is managing a limited five-hour quota; the agent cannot see its balance. A resume authorizes task 2.1 only, not unattended completion of Section 2.

**Focused verification:**
- `npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline/caption-formatter.test.ts tests/13_production-narration-timeline/subtitle-export-bundle.test.ts` → 10 files / 52 passed, no skips.
- `npm run build` → passed.
- `git diff --check` → passed.
- Rerun the focused test selection before implementation on incomplete-phase resume.

**RED/GREEN evidence:**
- [Task 1.1](../evidence/phase-1.md#task-1-1): four public regressions failed before correction; independent feasible witnesses passed. Test-authoring task only.
- [Task 1.2](../evidence/phase-1.md#task-1-2): bounded windows/optional validation RED → GREEN; preserves word evidence, text, phrase membership and audio.
- [Task 1.3](../evidence/phase-1.md#task-1-3): independent 256-input oracle and compact suffix/window RED → GREEN; 5000-word deterministic regression; broader narration/timeline selection 43 files / 144 passed.
- [Task 1.4](../evidence/phase-1.md#task-1-4): current focused/build proof and remaining global assumptions. Whole-phase and whole-change gates remain unexecuted.

**Changed public surfaces and carried decisions:**
- [caption-formatter.ts](../../../../src/narration/caption-formatter.ts): `formatCaptionCues(segments, options)` still returns segment-relative cues or existing structured issues. `CaptionFormatterOptions.synchronizationToleranceSeconds?: number` defaults to 0.3 and must be finite/nonnegative; undefined equals omission.
- Start/end windows permit bounded displacement across neighboring speech, borrow actual adjacent silence, positively intersect own speech, and remain within measured segment audio. Production limits stay 42 characters × two lines, 20 cps, 0.4–7 seconds, 40 ms gaps. Source words/text/audio remain unchanged.
- Current DP enumerates contiguous groups within a phrase, retains earliest completion with an actual predecessor schedule, and reconstructs a complete witness. Equal completions favor punctuation then fewer cues. Display preferences preserve the next witness's start.
- Window arithmetic is in milliseconds before rounding; reading speed uses actual floating-point division on serialized seconds without an epsilon. Exact maximum-duration rounding may search the whole actual start window; no heuristic feasibility cutoff.
- [Public exports](../../../../src/index.ts) retain existing formatter exports; no new route, dependency, schema version or machine configuration.
- Existing service/persistence/startup surfaces were not changed. No Section 2 tests or implementation have begun.
- Preserve unrelated existing deletions `.dev-server/backend.pid` and `.dev-server/frontend.pid`. All implementation/evidence changes are uncommitted.

**Required context:**
- [tasks.md](../tasks.md): complete plan and checkboxes; resume incomplete Phase 1, Sections 1–2, with 2.1 next.
- [proposal.md](../proposal.md), [design.md](../design.md): complete scope/design; especially bounded windows, constructive allocation, common global clock and persistence ownership.
- Complete [narration capability delta](../specs/narration-subtitle-pipeline/spec.md) and [shell capability delta](../specs/local-frontend-backend-shell/spec.md): acceptance contracts and later UI ownership.
- [Approved interfaces](../evidence/phase-1.md#approved-scope-and-interfaces): initial user approval, stable build/test decisions and task checkpoints. Reuse on resume unless materially changed.
- [Task 1.3 invariant/complexity](../evidence/phase-1.md#task-1-3) and [task 1.4 integration assumptions](../evidence/phase-1.md#task-1-4): complete allocation contract and precise remaining service gaps.
- [Local integration ledger](../integration-ledger.md): all three current obligations and dependency/configuration audits.
- [Project ledger PIL-31](../../../../planning/integration-ledger.md#pil-31-production-captions-must-share-publication-readability-and-one-global-quality-clock): original unfinished clock/publication/history obligations plus this correction. Preserve unique prior evidence.
- [Formatter](../../../../src/narration/caption-formatter.ts), [service](../../../../src/narration/narration-subtitle-service.ts): cross-check DP and `generateSubtitleTiming`/`globalizeFormattedCues` before editing.
- [Display regressions](../../../../tests/26_align-caption-quality-contracts/caption-display-allocation.test.ts), [oracle](../../../../tests/26_align-caption-quality-contracts/caption-allocation-oracle.test.ts), [service fixture](../../../../tests/26_align-caption-quality-contracts/fixtures/narration-caption-fixture.ts): durable cases and public-boundary integration setup.

**Supporting evidence:** The task-specific links above substantiate all implementation and passing-check claims. [Handoff decision](../evidence/phase-1.md#section-1-handoff) supersedes the earlier continue recommendation after the user's 185k context report.

**Integration ledger state:** [Project active/index](../../../../planning/integration-ledger.md): 33 Closed / 3 Deferred / 1 In progress; [archive](../../../../planning/integration-ledger-closed.md) exists, read relevant blocks only. [Change-local](../integration-ledger.md): ICL-1 In progress, ICL-2/3 Open. All three link to active PIL-31, whose reciprocal link targets ICL-1. Unrelated Deferred PIL-6/36/37 retain existing owners.

**Unresolved obligations:**
- ICL-1/PIL-31, tasks 2.1–2.3: formatter still solves segments separately. Existing service join/rounding adjustment lacks synchronization windows and constructive global continuation. Allocate on one common final millisecond clock, preserve segment bounds and local return contract, add offsets once, validate final analyzer speed. No global closure is claimed from local formatter tests.
- Task 2.2: exact rich/SRT/VTT equality, actual analyzer/current cue-scene/timeline readiness and registration/staleness proof, history/WAV preservation, restart blocking and successful recovery.
- Task 2.3: replace aggregate remaining-text measurements with accurate constrained-content diagnostics; distinguish missing alignment; audit startup/routes and PIL-31 at the Phase 1 gate.
- ICL-2, Phase 2 tasks 3.1–3.3: typed failure-review action, UI recovery, explicit retry, reload and named prior audio success.
- ICL-3, Phase 2 tasks 4.1–4.3: existing-runtime/source preflight, explicit disposable-copy media acceptance and final whole-application audits. Do not modify original double-slit media or force approval/current state. Unavailable media/runtime leaves acceptance open.

**Resume:** Clear context/start a fresh session, then run `$openspec-apply-change fix-caption-display-allocation` (or `/opsx:apply fix-caption-display-allocation`). Cross-check required context, ledgers and focused checks, retain the approved interface, and resume task 2.1.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:1 -->

<a id="task-2-2"></a>
## Task 2.2

Classification: verification — exercise existing export/analyzer/timeline and
failure/recovery behavior through normal production construction and routes.
Completion level: runtime capability for this synthetic service acceptance path;
real-model/disposable saved-media acceptance remains ICL-3/task 4.2. The user
explicitly authorized continuing after 2.1. No production behavior, interface,
configuration or registration was changed for this task.

No behavior RED: this task verifies implemented behavior. Inventing a failing
unit test would manufacture a defect rather than prove the requested runtime
chain. If that classification is wrong, the route smoke's exact exported
intervals, real reader/analyzer, current timeline, registration, blocked restart,
history/WAV and recovery assertions fail. The expected HTTP 409s are verified
graceful failure behavior, not implementation RED. No new Vitest test was added;
the explicit standalone smoke is the requested service-boundary verification.

Reproducible smoke source:
`tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts`.
Exact final command:
`node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts`
→ exit 0, status verified, 27 typed route calls, 12 cues, production structured
caption analyzer completed with zero findings. Final disposable workspace
`/tmp/caption-service-chain-di7uRC` removed in finally; no original media used.

Proof map:
- Normal `createLocalShellServerDependencies` constructs actual workspace,
  source/artifact/approval, narration, timing persistence and canonical timeline
  services. Typed client requests run through registered Fastify routes via
  `inject`; no network listener is needed. Synthetic editorial data is imported
  and approved by normal operations; active documents/approvals are not forced.
- External search, PCM generation and speech alignment are deterministic
  injected boundaries. Six measured synthetic segments use fractional 1.0006 s
  durations and separate touching `One.`/`Two.` phrases. Full timing generation
  and export succeed, then actual timeline generation/readiness are ready.
- Rich JSON/SRT/VTT intervals match exactly using integer-ms timestamp parsing;
  text and all 12 cue identities remain current. The real production quality
  caption reader reads generated rich bytes and the actual canonical timeline;
  analyzer acceptance uses the unchanged publication policy. Each cue has exactly
  one same-segment spoken-span/scene link. Only the reader's unrelated package/
  output context comes from existing fixtures; no package authoring, technical
  render or model execution is claimed. Real workspace/assets/timeline replace
  those fixture boundaries. Existing quality-clock tests additionally cover
  scene-crossing midpoint linkage and rejection of invalid current evidence.
- Current manifest contains speech timing, rich/SRT/VTT and production timeline
  registrations after success, including after recovery. Restarts recreate the
  full dependency graph, rather than retaining in-memory narration/timeline state.
- Deliberately dense aligned phrases provoke a normal timing HTTP 409 with
  durable `caption-timing-unsatisfied`. Rich/SRT/VTT active registrations are
  withdrawn. Restarted narration/readiness/preflight are blocked; export and
  timeline generation return HTTP 409 and timeline readiness cannot be ready.
- Prior successful active-state snapshot and all three exports remain byte-equal
  in their version directory. Current export files retain their prior bytes,
  without being considered current. Narration segment metadata is unchanged.
- Restoring valid injected alignment alone leaves readiness blocked until normal
  timing succeeds. Failure evidence then clears; timeline is still not ready
  before re-export/regeneration. Normal export/timeline generation restores
  readiness and registrations after another restart. Recovered exports exactly
  equal their original successful bytes. Historical bytes remain unchanged.
- SHA-256 of every WAV matches before/after; provider-call count does not increase
  during timing/failure/recovery. Existing package lifecycle and quality identity
  revalidation suites below protect downstream stale-input behavior separately;
  this smoke does not claim a newly rendered package.

Harness/environment corrections (no product defect found):
- Initial tsx CLI invocation was denied its IPC pipe by the sandbox; reran with
  requested escalation. Initial timestamp parsing summed fractional seconds and
  exposed parser floating artifacts, corrected to integer-ms arithmetic.
  TypeScript found readonly fixture assignments/unknown response status accesses;
  corrected the smoke's immutable construction and response narrowing.
- Expected blocked routes throw `ShellApiError(409)` through the typed client;
  the smoke now asserts those exceptions rather than expecting resolved payloads.
- Importing `backend/start.ts` without its existing test guard started the default
  5174 listener, keeping the first otherwise passing runner alive. Identified and
  terminated only its owned runner PIDs 94452/94441 (exit 143), after its disposable
  workspace had already been removed. Corrected the smoke to set `NODE_ENV=test`
  before dynamically importing startup, preventing a listener. The final direct
  Node/tsx-import command needs no CLI IPC pipe and exits 0 after cleanup.

Regression verification:
`npm test -- tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/26_align-caption-quality-contracts tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-startup.test.ts tests/18_surface-production-workflow-and-quality/quality-input-revalidation.test.ts tests/15_render-package-handoff-lifecycle`
→ exit 0, 69 files / 258 passed, no skips (9.05 s). Includes existing caption
publication/history/restart tests, persisted normal editorial→narration→timeline
workflow, startup reachability, package identity/staleness/preflight and quality
input revalidation. `npm run build` and `git diff --check` passed.

Ledger delta: ICL-1/PIL-31 remain In progress with this current service-chain
proof; task 2.3 owns accurate constrained-group measurements, missing alignment
versus formatting diagnostics, startup/route resweep and Phase 1 gate. The dense
smoke confirmed the existing aggregate required-duration estimate still needs
that task's correction. ICL-2/3 remain Open with unchanged Phase 2 owners.
No new env var, credential, model selection, binary, provider or port dependency.
The smoke uses existing Node/tsx and the existing test guard; no new application
configuration was introduced. No Closed/Deferred transition or final/phase gate.
Progress: 6/13 overall, 6/7 Phase 1. Next task: 2.3 after user continuation.

## Superseded handoff before task 2.2

Historical task 2.1 checkpoint, superseded by the task 2.2 checkpoint.

<!-- HISTORICAL-MID-PHASE-HANDOFF:1 -->
# Phase 1 Task Checkpoint — INCOMPLETE

**Change/schema/branch:** `fix-caption-display-allocation` / `spec-driven` / `fix-caption-display-allocation`
**Boundary:** Task 2.1 verified; Section 2 and Phase 1 remain incomplete.
**Progress:** 5/13 overall · Phase 1: 5/7.
**Last completed task:** 2.1 global segment-join allocation.
**Next task:** 2.2 export/analyzer/timeline/readiness/history/recovery acceptance.
**Test directory:** `tests/26_align-caption-quality-contracts/`.
**Build check:** `npm run build` (initial approval and current passing proof below).
**User checkpoint:** Ask whether to continue after every completed task, then wait.
Do not begin 2.2 without the user's answer. A fresh-session apply resumes at 2.2.

**Current verification:**
- `npm test -- tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/26_align-caption-quality-contracts` → 44 files / 158 passed, no skips.
- `npm run build` and `git diff --check` passed.
- [Task 2.1 exact RED/GREEN, scenarios and limitations](../evidence/phase-1.md#task-2-1).
- Rerun the recorded focused test selection before incomplete-phase implementation.

**Carried contracts and approval:**
- [Approved Phase 1 interfaces and task checkpoints](../evidence/phase-1.md#approved-scope-and-interfaces) remain effective.
- `formatCaptionCues(segments, options)` retains optional finite/nonnegative
  synchronization tolerance, default 0.3 s, and returns segment-relative cues.
- The formatter now solves all segments on one absolute integer-ms clock,
  retaining a complete predecessor witness. Grouping stays within a segment
  and phrase; source timing/text/audio, positive speech intersection and bounds
  remain unchanged. Earlier completion dominates; preferences reserve the next
  witness. Production limits stay 42 characters × two lines, 20 cps, 0.4–7 s
  durations and 40 ms gaps. Complexity remains [task 1.3](../evidence/phase-1.md#task-1-3), now over total words.
- Relative times may have fractional milliseconds for fractional offsets:
  subtract the original offset on return, add it once before final serialization.
  Service globalization only translates/serializes; it no longer repairs joins
  or borrows milliseconds independently. Final gap/export guards remain.
- Existing issue discriminants, persistence, startup and route contracts remain.
  Aggregate remaining-text diagnostics still require task 2.3's correction.
- Task 2.1 is boundary implementation, using real services/filesystem with injected
  audio/alignment. Runtime/whole-caption closure is not claimed.
- Working tree was clean at resume; earlier uncommitted/PID-deletion notes were
  historical. Current changes remain uncommitted; no original media was edited.

**Required context:**
- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md),
  [narration delta](../specs/narration-subtitle-pipeline/spec.md) and
  [shell delta](../specs/local-frontend-backend-shell/spec.md).
- [Approved interfaces](../evidence/phase-1.md#approved-scope-and-interfaces),
  [allocation invariant](../evidence/phase-1.md#task-1-3), and
  [global integration proof/contracts](../evidence/phase-1.md#task-2-1).
- [Local ledger](../integration-ledger.md) and
  [PIL-31](../../../../planning/integration-ledger.md#pil-31-production-captions-must-share-publication-readability-and-one-global-quality-clock).
- [Formatter](../../../../src/narration/caption-formatter.ts),
  [narration service](../../../../src/narration/narration-subtitle-service.ts),
  [join regressions](../../../../tests/26_align-caption-quality-contracts/caption-segment-joins.test.ts),
  [oracle](../../../../tests/26_align-caption-quality-contracts/caption-allocation-oracle.test.ts),
  [service fixture](../../../../tests/26_align-caption-quality-contracts/fixtures/narration-caption-fixture.ts),
  and [publication integration](../../../../tests/26_align-caption-quality-contracts/caption-publication-integration.test.ts).

**Integration disposition:** Project active/index `planning/integration-ledger.md`:
33 Closed / 3 Deferred / 1 In progress; archive
`planning/integration-ledger-closed.md` exists. Local: ICL-1 In progress,
ICL-2/3 Open, all linked to active PIL-31. No declared blockers or new dependency.
- ICL-1/PIL-31: task 2.2 owns new exact rich/SRT/VTT/analyzer/current scene linkage,
  timeline/readiness/staleness, history/WAV preservation, durable restart blocking,
  current registrations and successful recovery acceptance. Task 2.3 owns accurate
  constrained-group diagnostics, missing alignment distinction, startup/routes,
  phase suite/build and PIL-31 audit. No phase/final gate has run.
- ICL-2: Phase 2 tasks 3.1–3.3 typed failure review and UI/retry/reload/recovery.
- ICL-3: Phase 2 tasks 4.1–4.3 documented runtime/source preflight, disposable-copy
  media acceptance and whole-change gate. No implicit model downloads, forced
  approval/current state or original-project mutation. Unavailable media stays open.
- Unrelated Deferred PIL-6/36/37 keep their existing owners.

**Historical checkpoint:** [Superseded Section 1 handoff](../evidence/phase-1.md#superseded-handoff-before-task-21).
**Resume:** Continue after the user's answer, or run
`$openspec-apply-change fix-caption-display-allocation` in a fresh session;
cross-check this checkpoint and rerun focused verification before 2.2.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:1 -->

<a id="task-2-3"></a>
## Task 2.3

Classification: behavior — changes caller-visible constrained-content diagnostics
and recovery through formatter, service persistence and exported-interval failure.
Completion level: runtime capability for the normal synthetic service path;
Phase 2 retains UI and saved-media/model acceptance. The user authorized this
task after 2.2. Public signatures/discriminants/persisted schema remain unchanged.

Spec map: narration delta's "Failure measurements describe the constrained
content", "Synchronization bounds prevent arbitrary displacement", and
"Distinguish formatting failure from alignment absence". GIVEN no complete
permitted allocation, WHEN the formatter/service reports failure, THEN the
identified candidate and actual constraint explain it, with numeric evidence
only when it proves a deficit, and recovery does not promise that retry helps.

Public RED:
`npm test -- tests/26_align-caption-quality-contracts/caption-failure-diagnostics.test.ts`
→ initial 5 failed / 0 passed before implementation. The constrained `One.`
candidate incorrectly required 1.25 s by counting another segment, the safe-gap/
synchronization issue had fabricated duration fields, layout failure had unrelated
seconds, the maximum-duration measurement used 3 s instead of its configured 2 s,
and missing word timing received generic regenerate-timing recovery.
An additional export-bound scenario in the same diagnostic family then failed
before its service correction (1 failed / 5 passed): an out-of-audio interval
received an unrelated 3.9 s versus 1 s readable-duration comparison.

Implementation and scenario map:
- Keep the first word candidate at each reachable boundary for failure evidence.
  On complete-allocation failure, identify a candidate at the farthest reachable
  word boundary, rather than asserting that the entire remaining suffix is an
  impossible cue. No aggregate phrase/segment suffix reading estimate remains.
- Named `One.` in 0.2 s with an unrelated later segment reports at most 0.2 s
  available / 0.4 s required. The bound is min(candidate end window minus its
  earliest gap-safe start, configured maximum duration). A duration deficit is
  reported only when the candidate windows admit that comparison and required
  time exceeds that upper bound. Message explicitly says "at most".
- A ten-character word at 1 cps with a 2 s maximum reports 2 s / 10 s, never
  the segment's unrelated 3 s duration. No limit or source text is changed.
- Full-span touching speech with zero tolerance reports synchronization/safe-gap
  conflict without optional seconds. Layout failure names the overlong word and
  configured line capacity, without duration fields. Final-clock/intersection
  conflicts likewise do not invent numbers.
- Missing word evidence names its phrase, states allocation was not attempted,
  and requests word-level alignment. The real narration service retains that
  specific remediation and optional-field absence through persisted restart.
- Export audio-bound/order issues omit duration comparisons; actual serialized
  reading-speed failures retain measured interval / exact required reading time.
  Existing final-export speed regression remains unchanged and passing.
- Remediation requests review and upstream correction where warranted. It says
  unchanged retries may repeat the failure, rather than claiming re-alignment
  will solve unchanged evidence. The defensive final segment-gap guard follows
  the same absence-of-duration policy; it is unreachable for a valid globally
  allocated witness and was not forced by mocking internal modules.
- Updated the old dense-speech test: its second word cannot intersect its own
  speech after the earliest previous cue, so it correctly expects synchronization
  evidence and absent numbers. Separate exact duration-deficit regressions above
  replace the old universal assumption that every blocker must have seconds.
- Public optional-field comments in narration/shared contracts now describe a
  candidate upper bound or actual serialized duration. No field/schema change.

GREEN:
- `npm test -- tests/26_align-caption-quality-contracts tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline`
  → exit 0, 45 files / 164 passed, no skips (6.77 s).
- After aligning the defensive guard's wording/optional-field policy:
  `npm test -- tests/26_align-caption-quality-contracts/caption-failure-diagnostics.test.ts tests/26_align-caption-quality-contracts/caption-segment-joins.test.ts tests/26_align-caption-quality-contracts/caption-publication-integration.test.ts`
  → exit 0, 3 files / 25 passed (0.974 s).
- `node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts`
  → exit 0, 27 typed route calls / 12 cues, analyzer zero findings. It additionally
  verifies absent speech-timing file and missing-timing/generate-timing guidance
  before allocation, then specific `"Two."` synchronization evidence, absent
  duration fields and unchanged-retry wording in the blocked HTTP 409 payload.
  Existing preservation/restart/recovery assertions all pass. Disposable root
  `/tmp/caption-service-chain-tw7uNr` removed in finally. The initial new absence
  assertion expected missing-speech-timing from a missing timeline; corrected
  the harness to respect missing-timeline precedence and check actual timing
  absence plus the narration stage. No product behavior was changed for that.
- TypeScript build passed during task verification. Final post-suite build and
  complete suite/audits are recorded under [Phase gate](#phase-gate).

Public surfaces: `src/narration/caption-formatter.ts` and existing narration
service path; clarified optional duration comments in `src/narration/index.ts`
and `src/shared/shell-contracts.ts`. The complete current startup/route/provider/
export/contract/configuration/dependency sweep is in
[Phase 1 public-surface audit](phase-1-public-surface-audit.md).
No new external dependency/configuration or material design divergence.
Ledger delta: ICL-1 is eligible for closure after the current phase gate; PIL-31
retains Phase 2 UI/media/final-audit ownership through ICL-2/3. No whole-change
completion is claimed. Task checkbox and closure transition require the final
gate evidence below before publication of a completed-phase handoff.

<a id="phase-gate"></a>
## Phase gate

Phase 1, Sections 1–2, all seven tasks verified; 7/13 overall. Branch:
`fix-caption-display-allocation`. This is a completed-phase gate, not final
implementation verification and not permission to skip Phase 2 approval.

Current final-code commands/results:
- `npm test -- --maxWorkers=2` outside sandbox, stdout/stderr captured in
  `/tmp/caption-phase1-full-tests-final.log` → exit 0, **324 files passed /
  1,488 tests passed**, five opt-in files / six tests skipped (156.16 s).
  The full suite includes subprocess capture/finalizer/producer, narration,
  caption formatter/oracle, exports/history, timeline/quality, package/preflight,
  shell/client and mounted frontend coverage. No failure or flake was suppressed.
- `npm run build` after that suite, captured in
  `/tmp/caption-phase1-build-final.log` → exit 0, `tsc --noEmit` passed.
- `openspec validate fix-caption-display-allocation --strict` → exit 0, valid.
- `git diff --check` → exit 0, clean.

The earlier full suite also passed 1,488 tests (152.80 s), followed by a clean
build. Final review then removed misleading duration fields from the defensive
service join guard and aligned its recovery wording with the same diagnostic
family. The three-file 25-test selection passed; the current full suite/build
above were rerun after that final runtime edit. Earlier output is historical,
not substituted for the final-code gate.

Skipped, explicitly unexecuted: image-real-render (one), execution-browser image
render (one), real-local-render (one), representative-sample-real-local (one),
real-package-creative smoke (two). Their existing opt-in guards were not changed.
The saved double-slit-copy check is not implemented/executed in this phase;
ICL-3/task 4.2 remains its exact owner. No model or render run is inferred from
the synthetic caption service smoke or these skips.

The [public-surface audit](phase-1-public-surface-audit.md) records the complete
current discriminants, optional diagnostic semantics, global/local clock
convention, exact paths/IDs, startup/route/command/provider/client inspection,
configuration/dependency resweep, closure checklist, design comparison and
completion-level audit. No new blocker, dependency/configuration, ownership gap,
material design divergence or migration was found. No declared blocked-by
change exists. Existing optional local runtime missing-cache/setup behavior
has current focused/full-suite proof; actual source/model/media acceptance
remains separately Open, not Deferred.

Acceptance mapping: tasks [1.1](#task-1-1), [1.2](#task-1-2), [1.3](#task-1-3)
and [1.4](#task-1-4) establish local policy, public RED, constructive witness,
independent oracle/long input and integration assumptions; [2.1](#task-2-1)
implements final-clock joins with source windows and suffix preservation;
[2.2](#task-2-2) proves normal startup/service/typed-route export→reader/analyzer→
timeline and failure/history/restart/recovery; [2.3](#task-2-3) corrects and proves
constrained diagnostics and missing timing/word-alignment distinctions. The
current suite and audit confirm these claims against final Phase 1 code.

Closure decision: ICL-1 → **Closed**, after all six checklist items in the audit
pass against the service/export/timeline path. ICL-2/3 remain **Open**, owned by
Phase 2 tasks 3.1–3.3 and 4.1–4.3 respectively. PIL-31 stays **In progress**:
its aggregate scope includes those remaining UI/media/final-audit obligations.
Its named current Needed by owner is `fix-caption-display-allocation`, updated
in both index and full record; original introduction and unique older proof are
preserved. No project record transitions to an archived status. Counts:
project **33 Closed / 3 Deferred / 1 In progress**; local **1 Closed / 2 Open**.
All three local PIL links and the reciprocal project ICL-1 link remain valid.
Unrelated Deferred PIL-6/36/37 retain their existing named owners/triggers.

Runtime-smoke hygiene: all service-chain temporary workspaces were removed;
no original project/media was edited, no model downloaded, no render launched.
The previously identified accidental listener was terminated during task 2.2;
current smoke uses only in-process route injection and exits normally. No new
PID/log/build artifact is left in the repository. Existing uncommitted work from
earlier tasks is retained. This run does not commit or archive the change.

After checkboxes/ledgers and current handoff are updated, verify all Markdown
file/anchor targets and index/status counts before publishing the Phase 1
handoff. Do not begin Phase 2 in this context. Next task is 3.1 with a new phase
interface checkpoint; the per-task continuation requirement remains binding.

## Superseded handoff before Phase 1 completion

Historical task 2.2 checkpoint; superseded by the verified completed-phase handoff.

<!-- HISTORICAL-MID-PHASE-HANDOFF:1 -->
# Phase 1 Task Checkpoint — INCOMPLETE

**Change/schema/branch:** `fix-caption-display-allocation` / `spec-driven` / `fix-caption-display-allocation`
**Boundary:** Task 2.2 verified; Section 2 and Phase 1 remain incomplete.
**Progress:** 6/13 overall · Phase 1: 6/7.
**Last completed task:** 2.2 synthetic service-chain acceptance.
**Next task:** 2.3 constrained diagnostics, missing alignment distinction, startup/routes and Phase 1 gate.
**Test directory:** `tests/26_align-caption-quality-contracts/`.
**Build check:** `npm run build` (initial approval and current passing proof below).
**User checkpoint:** Ask whether to continue after every completed task, then wait.
Do not begin 2.3 without the user's answer. A fresh-session apply resumes at 2.3.

**Current verification:**
- `node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts` → exit 0; 27 typed route calls, 12 cues, exact three-format timestamps, actual reader/analyzer zero findings, canonical scene linkage, registrations, durable blocked restart, preserved history/WAV SHA-256 and successful recovery. Synthetic audio/alignment and package/output context; no model or render run. Workspace removed, owned accidental listener stopped, final smoke uses no listener.
- [Task 2.2 exact service proof, corrections and limits](../evidence/phase-1.md#task-2-2).
- Latest regression selection in that proof → 69 files / 258 passed, no skips.
- `npm test -- tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/26_align-caption-quality-contracts` → 44 files / 158 passed, no skips.
- `npm run build` and `git diff --check` passed.
- [Task 2.1 exact RED/GREEN, scenarios and limitations](../evidence/phase-1.md#task-2-1).
- Rerun the recorded focused test selection before incomplete-phase implementation.

**Carried contracts and approval:**
- [Approved Phase 1 interfaces and task checkpoints](../evidence/phase-1.md#approved-scope-and-interfaces) remain effective.
- `formatCaptionCues(segments, options)` retains optional finite/nonnegative
  synchronization tolerance, default 0.3 s, and returns segment-relative cues.
- The formatter now solves all segments on one absolute integer-ms clock,
  retaining a complete predecessor witness. Grouping stays within a segment
  and phrase; source timing/text/audio, positive speech intersection and bounds
  remain unchanged. Earlier completion dominates; preferences reserve the next
  witness. Production limits stay 42 characters × two lines, 20 cps, 0.4–7 s
  durations and 40 ms gaps. Complexity remains [task 1.3](../evidence/phase-1.md#task-1-3), now over total words.
- Relative times may have fractional milliseconds for fractional offsets:
  subtract the original offset on return, add it once before final serialization.
  Service globalization only translates/serializes; it no longer repairs joins
  or borrows milliseconds independently. Final gap/export guards remain.
- Existing issue discriminants, persistence, startup and route contracts remain.
  Aggregate remaining-text diagnostics still require task 2.3's correction.
- Task 2.1 is boundary implementation; task 2.2 proves the normal synthetic
  runtime service chain with injected audio/alignment. Saved-media/model/render
  acceptance and whole-caption closure remain unclaimed.
- Working tree was clean at resume; earlier uncommitted/PID-deletion notes were
  historical. Current changes remain uncommitted; no original media was edited.

**Required context:**
- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md),
  [narration delta](../specs/narration-subtitle-pipeline/spec.md) and
  [shell delta](../specs/local-frontend-backend-shell/spec.md).
- [Approved interfaces](../evidence/phase-1.md#approved-scope-and-interfaces),
  [allocation invariant](../evidence/phase-1.md#task-1-3), and
  [global integration proof/contracts](../evidence/phase-1.md#task-2-1) and
  [current service acceptance](../evidence/phase-1.md#task-2-2).
- [Local ledger](../integration-ledger.md) and
  [PIL-31](../../../../planning/integration-ledger.md#pil-31-production-captions-must-share-publication-readability-and-one-global-quality-clock).
- [Formatter](../../../../src/narration/caption-formatter.ts),
  [narration service](../../../../src/narration/narration-subtitle-service.ts),
  [join regressions](../../../../tests/26_align-caption-quality-contracts/caption-segment-joins.test.ts),
  [oracle](../../../../tests/26_align-caption-quality-contracts/caption-allocation-oracle.test.ts),
  [service fixture](../../../../tests/26_align-caption-quality-contracts/fixtures/narration-caption-fixture.ts),
  and [publication integration](../../../../tests/26_align-caption-quality-contracts/caption-publication-integration.test.ts).

**Integration disposition:** Project active/index `planning/integration-ledger.md`:
33 Closed / 3 Deferred / 1 In progress; archive
`planning/integration-ledger-closed.md` exists. Local: ICL-1 In progress,
ICL-2/3 Open, all linked to active PIL-31. No declared blockers or new dependency.
- ICL-1/PIL-31: task 2.2 service-chain proof above is current. Task 2.3 owns
  accurate constrained-group diagnostics, missing alignment distinction,
  startup/routes, phase suite/build and PIL-31 audit. No phase/final gate has run.
- ICL-2: Phase 2 tasks 3.1–3.3 typed failure review and UI/retry/reload/recovery.
- ICL-3: Phase 2 tasks 4.1–4.3 documented runtime/source preflight, disposable-copy
  media acceptance and whole-change gate. No implicit model downloads, forced
  approval/current state or original-project mutation. Unavailable media stays open.
- Unrelated Deferred PIL-6/36/37 keep their existing owners.

**Historical checkpoint:** [Superseded task 2.1 checkpoint](../evidence/phase-1.md#superseded-handoff-before-task-22).
**Resume:** Continue after the user's answer, or run
`$openspec-apply-change fix-caption-display-allocation` in a fresh session;
cross-check this checkpoint and rerun focused verification before 2.3.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:1 -->

## Phase 1 handoff publication check

Verified 118 Markdown file/anchor targets across the current handoff, local
ledger, phase proof and public-surface audit; task counts 7 checked / 6 pending;
project index 33 Closed / 3 Deferred / 1 In progress; local 1 Closed / 2 Open.
One completed Phase 1 marker replaces the archived task checkpoint. Build
continuity, matching branch, current contracts and reciprocal PIL-31/ICL-1
links are retained. `git diff --check` passed after publication. No runtime
file changed after the final suite/post-suite build. Phase 2 was not started.

## Superseded Phase 1 handoff after implementation verification

Historical completed-phase checkpoint, superseded by Phase 2 approval, the user's section-level continuation instruction and the whole-change final gate.

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
# Phase 1 Handoff — Sections 1–2 complete

**Change/schema/branch:** `fix-caption-display-allocation` / `spec-driven` / `fix-caption-display-allocation`
**Progress:** 7/13 overall · Phase 1: 7/7.
**Gate:** 324 passing files / 1,488 passed / six opt-in skipped; post-suite build, strict OpenSpec validation and diff clean. [Exact current gate](phase-1.md#phase-gate).
**Build check:** `npm run build`.
**Test directory:** `tests/26_align-caption-quality-contracts/` (retain existing approved directory).
**User workflow requirement:** Ask whether to continue after every completed task, then wait. The user manages a five-hour quota whose balance is not exposed. No unattended Phase 2 implementation is authorized by this handoff.

**Decisions carried forward:**
- `formatCaptionCues(segments, options)` still returns segment-relative cues or
  structured issues. `synchronizationToleranceSeconds?: number` defaults to 0.3,
  is finite/nonnegative, and adds no machine/UI setting.
- Bounded synchronization borrows actual adjacent silence, positively intersects
  own speech and stays inside the cue's measured segment and phrase. Text, word
  evidence and WAVs remain unchanged. Limits stay 42 characters × two lines,
  20 cps, 0.4–7 s and 40 ms gaps.
- One global integer-ms predecessor DP retains a complete feasible continuation;
  display preference reserves the next witness. Fractional cumulative offsets
  can produce fractional-ms *relative* values: do not round them before adding
  the original offset exactly once. Service globalization translates/serializes;
  it no longer repairs joins using a separate timing policy.
- Failure identifies a named constrained candidate, not the whole remaining
  suffix or a supposedly unique impossible grouping. Optional seconds represent
  a proven candidate-window upper bound or an actual serialized speed failure.
  Synchronization/layout/missing word timing/audio-bound issues can omit them.
  Recovery says unchanged retries may fail again and does not promise re-alignment.
- Existing persisted schema, routes, registry keys and issue discriminants remain.
  The service maps formatter/export failures to `caption-timing-unsatisfied` and
  persists optional `captionFormattingIssues`. Current captions/exports withdraw
  on failure; history/WAVs survive; only a successful successor clears failure.

**Patterns established:**
- Treat current readiness separately from prior successful operations/history.
- Render diagnostics safely without optional numeric fields. Preserve the named
  candidate/upper-bound meaning when displaying measurements.
- Rich/SRT/VTT and the quality reader share final global timestamps. Scene linkage
  is canonical midpoint linkage; no containing-scene offset is added.

**Approved contract sketches used by later phases:**
- [Initial Phase 1 scope/interfaces](phase-1.md#approved-scope-and-interfaces).
- [Complete current contracts, discriminants, literals and integration sweep](phase-1-public-surface-audit.md).
  Existing recommended actions still are `generate-audio`, `generate-timing`,
  `export-subtitles`, `generate-timeline`, `ready-for-render`. Phase 2 owns the
  approved distinct failure-review addition and must get its normal new-phase
  interface approval before editing. No new action has been implemented here.

**Design divergence:** None for Phase 1 decisions 1–4; see the audit for exact
candidate-bound wording and fractional-offset implementation details.

**Next phase covers:** Phase 2, Sections 3–4, six tasks — operator failure/recovery
presentation and disposable media verification/completion. Next task is **3.1**:
extend typed narration action with distinct caption-failure review, backend and
guided action mappings, labels/button gates, retaining secondary timing retry.
Do not begin it in the Phase 1 context.

**Focused checks for next phase:**
- `npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline/narration-stage-contract.test.ts tests/13_production-narration-timeline/narration-operator-workflow.test.tsx` — current caption/service and stage/mounted baseline.
- `node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts` — disposable normal startup/typed-route timing/export/analyzer/timeline and blocked/restart/history/recovery proof; synthetic PCM/alignment and package/output context, no real model/render run. Uses the existing test guard and no network listener; cleans its workspace.

**Required context:**
- Complete [tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md),
  [narration delta](../specs/narration-subtitle-pipeline/spec.md) and
  [shell delta](../specs/local-frontend-backend-shell/spec.md).
- [Public-surface audit](phase-1-public-surface-audit.md): full relevant
  enum/status sets, optional-field semantics, exact files/registration literals,
  startup/dependency/configuration findings and completion levels.
- [Approved interfaces](phase-1.md#approved-scope-and-interfaces),
  [global allocation invariant/complexity](phase-1.md#task-1-3),
  [join/offset contract](phase-1.md#task-2-1),
  [diagnostic contract](phase-1.md#task-2-3).
- [Local ledger](../integration-ledger.md) and
  [PIL-31](../../../../planning/integration-ledger.md#pil-31-production-captions-must-share-publication-readability-and-one-global-quality-clock).
- [Formatter](../../../../src/narration/caption-formatter.ts),
  [narration service](../../../../src/narration/narration-subtitle-service.ts),
  [shared contracts](../../../../src/shared/shell-contracts.ts) and
  [narration stage](../../../../src/narration/narration-stage.ts): exact consumer
  contracts. Stage still recommends generic timing for a formatting blocker;
  changing that presentation is the next phase's task.
- [Diagnostic regressions](../../../../tests/26_align-caption-quality-contracts/caption-failure-diagnostics.test.ts),
  [join regressions](../../../../tests/26_align-caption-quality-contracts/caption-segment-joins.test.ts),
  [service smoke](../../../../tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts).

**Supporting evidence:**
- [Task 2.1](phase-1.md#task-2-1): public join/synchronization RED, complete
  suffix/shared-slack/global rounding/source-bound proof.
- [Task 2.2](phase-1.md#task-2-2): normal runtime construction, exact exports,
  actual caption reader/analyzer/timeline, current registrations, durable failure,
  unchanged history/WAV hashes and recovery; synthetic limitations explicit.
- [Task 2.3](phase-1.md#task-2-3): six diagnostic regressions and current
  typed-route missing-timing versus allocation evidence.
- [Phase gate](phase-1.md#phase-gate): final-code suite/build/audit and
  ICL-1 closure checklist. Earlier task checkpoints are historical only.

**Integration closure status:** Project active/index
`planning/integration-ledger.md`: **33 Closed / 3 Deferred / 1 In progress**;
archive `planning/integration-ledger-closed.md` unchanged. Local:
**ICL-1 Closed / ICL-2 Open / ICL-3 Open**. All link to active PIL-31; reciprocal
link targets ICL-1. PIL-31 stays In progress and its current Needed by owner is
`fix-caption-display-allocation`; earlier introduction and unique proof remain.
- ICL-2: tasks 3.1–3.3 own distinct typed failure review, UI IDs/meaningful numbers/
  remediation, explicit retry/reload and earlier named audio success versus current
  subtitle failure. Current optional-field absence is deliberate.
- ICL-3: tasks 4.1–4.3 own documented existing-runtime/source preflight, opt-in
  double-slit disposable-copy acceptance and whole-change audit. Missing media or
  runtime is unexecuted evidence and stays Open. No implicit model download,
  forced approval/current state or original-project mutation is authorized.
- Six existing opt-in tests were skipped, not passed. Saved-media/model/render
  acceptance is not claimed by Phase 1. Unrelated Deferred PIL-6/36/37 retain
  their existing named owners/triggers. No unowned runtime path or new dependency.

**Workspace:** Current work is uncommitted; no original project/media was edited.
Disposable smoke workspaces were removed. No owned listener or new repository
PID/log artifact remains. Preserve all existing changes.

**Resume:** Clear context, then run `$openspec-apply-change fix-caption-display-allocation`
(or `/opsx:apply fix-caption-display-allocation`). Cross-check this completed-phase
handoff, retain exact build/test decisions, and obtain the Phase 2 interface
checkpoint approval before starting task 3.1.
<!-- END-HISTORICAL-PHASE-HANDOFF:1 -->
