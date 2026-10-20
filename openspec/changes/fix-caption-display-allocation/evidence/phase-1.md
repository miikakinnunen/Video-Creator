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
