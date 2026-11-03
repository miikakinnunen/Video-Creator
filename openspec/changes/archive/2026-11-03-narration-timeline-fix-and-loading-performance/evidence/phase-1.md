# Phase 1 evidence

## Approved phase and interfaces

The user approved the Phase 1 plan and interface checkpoint with “proceed” on
2026-11-02. Scope: sections 1–3, tasks 1.1–3.6 (12 tasks). Phase 2 remains
sections 4–5. Build check: `npm run build`.

Approved contracts: carry validated original phrases/audio identity/binding
duration separately from effective captions and sample-exact playback timing;
share pure evidence helpers while keeping numeric source reconstruction
independent of production readiness; reuse canonical preparation, indexes and
history validation only within an operation; preserve exact saved bindings,
source/document rereads, activation barriers and mutation freshness. Share a
validated source/document seam between UI and compact current-authority reads.
No persisted format migration, cross-request cache or new configuration.

Tests: `tests/33_narration-timeline-fix-and-loading-performance/`.
PIL-57/ICL-1 and PIL-60/ICL-2 are owned by Phase 1 with final application proof
in Phase 2; PIL-61/ICL-3 remains Phase 2. Sibling PIL-45–49 retain their owners.

## Startup audit

Branch matches the change. CLI schema `spec-driven`, state `ready`, 0/21 tasks
complete. No handoff or legacy inline execution state exists. Complete proposal,
design, tasks, all three delta specs, investigation and local ledger loaded.
No declared blocked-by changes; shipped operations remain exposed. No new
dependency/configuration requirement. Shared schema:
`/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project index: 50 Closed, 3 Deferred, 3 In progress, 5 Open. Local: 3 Open.
ICL-1/2/3 link reciprocally to PIL-57/60/61. Relevant historical project records
24/55/58/59 were inspected without using their past proof to close current work.

## Task 1.1

Classification: exploratory-design — establish a public-runtime reproduction,
without changing application behavior. Completion level: not runtime-facing
(test fixture only); runtime repair remains tasks 2.1–2.4.
Skipped RED: the task characterizes the existing failure. If classification is
wrong, the public source-byte/adapter assertions and later desired-behavior RED
would expose a runtime change. No application files changed.

Fixture uses default shell startup, real workspace/artifact/approval/numeric
services, real bounded PCM preview and persisted listening-confirmed decisions.
External synthesis/alignment use deterministic PCM markers, not speech-quality
proof. A separate real production timing reader uses actual persisted documents
and audio hashes; the real timeline runtime adapter consumes its readiness.

Acceptance: raw `a` becomes effective `the`; the numeric expression is in a
separate sentence so both have sufficient original context. Raw 5.240042s and
native 5.240041666666667s differ by more than the scene tolerance while both
playback-facing inputs agree. Numeric current and timing readiness are ready;
production reference resolution rejects `numeric-choice-stale`. Original WAV,
raw alignment and saved decision bytes stay equal; no further model calls.

Initial fixture corrections at sentence start and next to the numeric token
hit the independent insufficient-context guard before reaching the target.
Moving numeric material to the other sentence made the intended reproduction
reachable; no reconciliation guard was changed.

Proof: `npm test -- tests/33_narration-timeline-fix-and-loading-performance/original-evidence-runtime.test.ts --maxWorkers=2`
passed 1 file / 1 test (13.23s test time). Temporary workspace cleaned by fixture.
Public application surfaces: none. Added reusable fixture and characterization
in tests/33; extended existing test fixture with optional `numericAtEnd`.
Ledger delta: PIL-57/ICL-1 In progress; compatibility fix and coherent successor
remain tasks 2.1–2.4, with final default-application acceptance in 5.1/5.3/5.4.

## Task 1.2

Classification: exploratory-design — establish repeatable baseline measurements
without changing application behavior. Completion level: not runtime-facing
(harness only). Skipped RED: no performance repair is claimed. If misclassified,
the source/decision byte assertions, ready-result checks and existing operation
regressions expose changed behavior. Integration delta: PIL-60/ICL-2 In progress;
optimization/current-authority closure remains tasks 3.1–3.6 and final 5.2–5.4.

Public service fixture: 553 groups/words in one segment, four persisted events
(set/replacement/revoke/set), 1,439,257-byte decision document and four committed
activation journals. Sources and preview are injected at the boundary; storage,
service history and activation are real. Separate application fixture: six
segments × eleven measured words, six saved listening choices, seven activation
journals, real default shell/client/WAV/readiness paths, synthetic external
synthesis/alignment. These are different workloads; the microbenchmark does not
establish production-project request latency. Snapshots confirm reads preserve
raw/audio/decision bytes and make no additional synthesis/alignment calls.

Proof command:
`node tests/33_narration-timeline-fix-and-loading-performance/run-profile.mjs openspec/changes/narration-timeline-fix-and-loading-performance/evidence/profiles baseline`
completed exit 0, Node v22.19.0. Runner instruments a disposable source copy via
TypeScript AST and cleans it/workspaces. Exact counters, V8 coverage diagnostics,
CPU profiles and identity snapshots: [profiling artifacts](profiles/README.md),
[summary](profiles/baseline-summary.json). Explicit execution counters are the
oracle; V8 coverage undercounted hot functions and is diagnostic only.

| Operation | Instrumented ms | Resolver calls | Binding calls | Recursive canonical visits | Duplicate-word sets |
|---|---:|---:|---:|---:|---:|
| Micro UI | 6434.82 | 6 | 3324 | 33481549 | 3318 |
| Micro current | 6626.82 | 6 | 3324 | 33481549 | 3318 |
| App numeric route/client | 269.83 | 12 | 144 | 69214 | 132 |
| App current service | 297.12 | 12 | 144 | 69214 | 132 |
| App timeline readiness | 660.49 | 60 | 696 | 295958 | 660 |
| App list route/client | 1805.69 | 156 | 1812 | 774502 | 1716 |

Micro UI/current each: 282 phrase scans, 1,056,816 phrase predicate visits,
3,318 word-index scans and two document validations. Invariant preparation is
not yet factored. Application timing preparation: numeric/current 12 each,
timeline 40, list 106. Timeline independently executes raw reconciliation twice
and persisted-envelope validation twice; list executes each five times. Both
checks remain intact. Micro current currently constructs the discarded UI path,
with equal counters to UI. CPU samples predominantly identify recursive
canonicalization/serialization in the microbenchmark; application list also
shows filesystem lstat/realpath/close, recovery, writes and idle samples.

Limitations: one sample per operation with CPU/counter/coverage overhead; no SLA,
no before/after improvement claim, no browser/cold-start/health result. The large
support microbenchmark has four history events, not production-scale exhaustive
history. Broader representative application latency/journal variation remains
5.2. Repeated full suffix hashing, support scans and I/O are intentionally
measured separately rather than assumed solved by canonical preparation.

Harness corrections: standalone imported startup initially attempted the dev
port; runner now sets existing `NODE_ENV=test` and uses isolated source/workspace
roots. No startup behavior changed. The first build identified an untyped local
counter array; explicit typing corrected it. Existing socket regression needs
execution outside the restricted sandbox (EPERM under sandbox).

Focused verification:
- `npm test -- tests/33_narration-timeline-fix-and-loading-performance/original-evidence-runtime.test.ts tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts --maxWorkers=2`
  outside sandbox: 2 files / 8 tests passed, including real loopback preview.
- `npm run build`: passed.
- `git diff --check`: passed.

Public application surfaces: none. Added test/profiling helpers only. No new
runtime configuration, dependencies, provider/model or live-project mutation.

## Section 1 continuation assessment

Sections 1–3 remain the approved Phase 1 scope; section 1 has 2/2 tasks complete
(overall 2/21, phase 2/12). The session loaded complete change artifacts, runtime
adapters, numeric service and fixture contracts plus profiling/failure evidence;
no platform context warning is present. Section 2 has four tasks covering a major
internal evidence seam, fail-closed compatibility, real adapter/race/cache
negatives and coherent successor/blocker publication. It requires broad numeric,
caption, media and timeline verification with material authority risk.

Recommend a fresh-session handoff to keep that contract work well focused.
Recoverability is good: approved interfaces/build, exact fixtures, profiling
commands/artifacts, tasks and open obligation owners are durable. The next task
is 2.1; no section 2 classification/test/implementation has started. The actual
choice remains pending at the required user-blocking section checkpoint.

## Section 2 continuation approval

User selected “continue” at the Section 1 checkpoint. Section 2 only is approved
for this continuation. Reuse the approved Phase 1 interfaces and `npm run build`.

## Task 2.1

Classification: behavior; completion level: boundary implementation, wiring
owner task 2.2. New pure `prepareOriginalSpeechEvidence` checks measured project,
ordered segment/audio/duration identity, raw hash and approved-script hash,
original group IDs/endpoints/coverage and approved unit text. It returns a
structured blocked result with source/caption recovery or a detached original
snapshot (raw/approved hashes, segment/audio, exact binding duration, phrases).
Optional `ProductionTimelineSpeechTimingInput.originalEvidence` is inert until
2.2. File/registration/approval reads stay adapter-owned, with no readiness call
or I/O inside the helper. Existing reconciliation remains independently required.

RED: `npm test -- tests/33_narration-timeline-fix-and-loading-performance/original-evidence-contract.test.ts --maxWorkers=2`
failed the valid-evidence case (`blocked` vs `ready`) before implementation.
GREEN: same command passed 1 file / 10 tests. Scenarios: original phrases and
23.722667 binding duration survive separately from 23.722666666666665 native
playback, detached snapshot; inconsistent project/audio/raw/script/segment/
duration/group ID/group time/group text block. `npm run build` and
`git diff --check` passed. No runtime reachability or compatibility fix claimed
at this boundary-only step. Public surfaces: original-speech-evidence.ts types
and helper; timeline-input-reader.ts optional originalEvidence field.
Ledger: ICL-1/PIL-57 remains In progress, task 2.2 wiring and 2.3/2.4 integration
proof remain; no new dependency or setup obligation.

## Task 2.2

Classification: behavior; completion level: runtime capability for original
binding consumption. Full successor publication remains task 2.4. Public RED:
updated real runtime fixture demanded `resolved` instead of the characterized
stale choice and failed (`blocked` vs `resolved`) before wiring. GREEN: real
numeric source reconstruction and production timing adapter now prepare the
common original evidence; acoustic reference preparation uses its original
phrases/duration with independently retained effective caption ownership.

Default production adapter validates state/script approval/text ownership,
current contained audio bytes and raw/media/script correspondence. Existing
injected adapters without numeric runtime retain their prior approval-reader
contract; helper checks original measured/script support. Missing or inconsistent
explicit evidence returns typed source recovery. Legacy raw injected adapters
remain accepted; copied corrected-only phrases disagreeing with observed-word
proof are blocked. No arbitrary raw-file fallback, saved-hash copying or saved
binding format change. Numeric source still constructs V3 support directly;
pure helper imports no readiness reader and performs no I/O. Public runtime test
observes no production readiness call during direct numeric current read, and
only explicit/timing/caption reads (three total) during composed use.

Proof:
- `npm test -- tests/33_narration-timeline-fix-and-loading-performance tests/32_resolve-numeric-acoustic-references tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts tests/13_production-narration-timeline/timeline-input-reader.test.ts --maxWorkers=2`
  outside sandbox passed 30 files / 984 tests. This includes corrected captions,
  independent raw duration and equal sample-clock playback, unchanged persisted
  decision/raw/audio bytes, real bounded preview/default startup, legacy adapter
  acceptance and corrected-only rejection, numeric captions/cache/readiness and
  existing paced publication regressions.
- Original runtime fixture observes default registration/client paths and real
  WAV source reads; external audio/alignment are deterministic fixtures. No new
  provider, config or acoustic-cut authorization was introduced.

Public surfaces: optional `speechTiming.originalEvidence`, original preparation
helper, numeric runtime producer, production timeline runtime producer and shared
acoustic preparation consumer. Effective playback segments/caption support and
conservative full-input hashing remain separate and retained. Ledger:
PIL-57/ICL-1 In progress; full negative/cache matrix is 2.3, successor/blocker proof
is 2.4 and final application/closure remains 5.1/5.3/5.4.

Task 2.2 final checks: `npm run build` and `git diff --check` passed.

## Task 2.3

Classification: verification — exercises the already implemented original-evidence
behavior and characterizes conservative downstream identities; no new application
behavior or regression-test implementation was needed. Completion level: runtime
capability for compatibility/negative reads and cache validation. Skipped RED:
forcing another missing behavior would require changing already correct code.
If this classification is wrong, the executable real-file/adapter and cache
smokes below fail and require reclassification before a fix. Integration delta:
none; PIL-57/ICL-1 remains In progress for 2.4 successor/blocker and final runtime
acceptance. No new external dependency/configuration.

Exact executed commands (both exit 0):
- `NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/runtime-compatibility-smoke.mts`
- `NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/cache-compatibility-smoke.mts`

The durable smoke sources contain all assertions and dispose their workspaces.
Runtime smoke: six saved reference bindings match independent production groups;
missing original metadata, changed raw text/time/audio, copied changed group
support, absent listening and stale authority binding each block. Actual WAV
byte/raw-measurement/script-approval changes block through real runtime readers.
Restoring the fixture recovers readiness; original source/decision bytes and
external generation-call counts stay equal. Runtime duration representation is
5.240042 versus 5.240041666666667; the public contract test also covers the
specified 23.722667 versus 23.722666666666665 values without rounding playback.

For a valid raw injected fixture, adding validated original metadata leaves
resolved group/reference identities equal while changing both
`hashNumericProductionAuthority` and `sceneSpeechEdgeBindingHash`; cloning
identical validated inputs preserves the production hash. This is intentional
adapter-induced downstream invalidation, not performance drift.

Cache smoke: real `createSceneSpeechEdgeProvider` accepts the bound compatible
cache; metadata changes invalidate it, return `pacing-tool-unavailable` with
existing acoustic setup guidance and leave old persisted evidence unchanged.
Explicitly replacing the synthetic evidence with a current full-input binding
allows fresh-provider/restarted reuse, with zero worker executions. This is
cache-validation proof, not empirical acoustic speech proof. Existing numeric
readiness regressions (task 2.2's 984-test pass) cover stale plan/package
prerequisites and frozen-history preservation; actual coherent successor
publication/blocker clearing remains task 2.4. `git diff --check` passed.

## Task 2.4

Classification: verification — execute the existing repaired runtime and prove
publication/safety without adding runtime behavior. Completion level: runtime
capability for controlled successor publication. Skipped RED: task 2.2 already
implemented the compatibility behavior; the command below verifies its public
operation. If classification is wrong, generation/readiness/coverage/byte and
safety assertions fail; no application implementation was added in this task.
Integration delta: PIL-57/ICL-1 remains In progress for final application and
whole-change closure in 5.1/5.3/5.4. No new dependencies/configuration.

Exact proof command (exit 0):
`NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/successor-publication-smoke.mts`

The executable smoke uses a disposable workspace and default registered
backend/client timeline-generation action. External synthesis/alignment are
synthetic fixtures. It writes an obsolete source-bound pacing failure using the
public blocker writer, then normal timeline generation clears the file. It
publishes current schema-3/algorithm-3 timeline/media/captions from six confirmed
existing-audio decisions, six source segments and twelve scenes. Approved
`the` correction and numeric display survive into production captions. All source
ranges are contiguous positive native-frame intervals, cover each source once,
and reference materialized media. Numeric authority identity matches independently
read current inputs; coverage validation and default readiness pass.

Observed successor: 17 source ranges, 11 inserted silences, 31.44025s spoken
source duration, 4.179791666666667s inserted duration, 35.62004166666668s total,
12 caption cues. Source audio/raw alignment/decision bytes and generation-call
counts stay unchanged. Old blocker is absent after normal generation.

Independent safety proof: with resolved pronunciation, a controlled PCM/provider
boundary reports insufficient acoustic confidence; public pacing planning blocks
`unsafe-scene-boundary` and preserves published bytes. Separately, real paced
generation receives an invalid scene/source cut linkage and blocks the same
unsafe-boundary family before publication. Active timeline, production JSON/SRT/
VTT, manifest and source bytes stay equal; default readiness remains ready and
survives dependency-graph restart. No acoustic model was run and no manual
pronunciation was treated as acoustic proof.

Additional regression command:
`npm test -- tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/30_improve-caption-boundary-reconciliation tests/31_reconcile-anchored-caption-spans --maxWorkers=2`
Initially: 251 passed / 3 failed / 2 opt-in skipped. One injected adapter fixture
used raw project `p` but requested `project-test`; align its state/request with
its measured project, retaining all existing adapter assertions. Targeted
`npm test -- tests/31_reconcile-anchored-caption-spans/span-runtime-inputs.test.ts --maxWorkers=2`
then passed 1 test. The other two failures were empty producer stdout under the
sandbox; no runtime assertion in the producer was available. Exact focused rerun
outside sandbox:
`npm test -- tests/31_reconcile-anchored-caption-spans/span-package.test.ts --maxWorkers=2`
passed both package tests (49.72s). Thus all 254 non-opt-in cases from this scope
have current passing proof, including corrected packages, retained approved
member bytes and restart. Differential execution establishes a sandbox-only
producer launch issue; it does not establish the lower-level cause. No producer
code was changed. Task 2.2's separate 984-case focused pass remains applicable.

Public application surfaces added by this task: none. The only regression-source
edit makes existing injected fixture project identities coherent. Disposable
smoke projects were cleaned.

## Section 2 continuation assessment

Section 2 is complete: four tasks, total 6/21 and Phase 1 6/12. No phase gate or
whole-change completion is claimed. Current project index has 50 Closed,
3 Deferred, 5 In progress, 3 Open; this change has two In progress and one Open.
PIL-57 remains for final 5.1/5.3/5.4 acceptance, PIL-60 owns pending optimization,
and PIL-61 is Phase 2. Sibling PIL-45–49 are unchanged.

Current session load includes two sections, full evidence contracts and adapter
reasoning, 984-case numeric/timeline results, caption/acoustic/package results,
CPU baseline, real runtime/cache/publication smoke evidence and resolved fixture/
subprocess investigations. No platform context meter/warning is available.
Section 3 has six substantial tasks: exact canonical-byte/hash preparation,
per-event historical validation reuse, compact current read with fresh barriers,
race/tamper matrix, comparable profiling and regression/build/phase closure.
The next work must preserve per-expression historical tolerance, actual document
content comparison, both reconciliation passes, completed-transaction detection
and exact saved hashes. This is a separate, high-risk performance/authority seam.

Recommend a mid-phase handoff and fresh session: contracts, approved decisions,
commands, baseline artifacts and remaining owners are all durable, so recovery
cost is bounded while keeping the performance reasoning focused. Next task is
3.1; no Section 3 test/classification/implementation has started. User selected
“create the handoffs” at the section-continuation checkpoint; write one active
mid-phase handoff and stop before Section 3. Build check remains
`npm run build` from the approved Phase 1 plan.

Section 2 final checks: `npm run build` and `git diff --check` passed.

## Section 2 handoff verification

User chose “create the handoffs”; publish one active incomplete Phase 1 handoff
at the Section 2 boundary and stop. No Section 3 implementation started.

Current focused rerun:
`npm test -- tests/33_narration-timeline-fix-and-loading-performance tests/31_reconcile-anchored-caption-spans/span-runtime-inputs.test.ts --maxWorkers=2`
passed 4 files / 14 tests (13.95s). This covers the changed original-evidence
contract, legacy/raw adapter acceptance and corrected-only rejection, real
runtime compatibility/currentness and the corrected legacy fixture identity.
No application or test implementation changed after the previous completed task;
this handoff turn only updates documentation/current ledger summaries. The
previous successful `npm run build` remains the effective build evidence and
approved future build command; this is not a phase gate.

Current ledger verification text was compacted around the executed proofs and
remaining exact owners. Historical predecessor PIL-57 closure remains explicitly
historical in the project record; detailed task proofs remain above. Local
ledger header now reflects partial verified implementation rather than claiming
all checks remain unexecuted. No statuses or ownership assignments changed.
Project counts from the complete index: 50 Closed, 3 Deferred, 5 In progress,
3 Open. Local counts: 2 In progress, 1 Open. PIL-57/60/61 map reciprocally to
ICL-1/2/3 with matching statuses. Relevant current links/anchors, handoff required
context, 6/21 task state, next task 3.1 and exact branch were mechanically checked.
`git diff --check` passed. No earlier active handoff existed, so no superseded
handoff archive was required. Stage as a temporary sibling, validate, then
atomically publish `handoff.md`. No full-suite or whole-change closure claim.

## Resume verification — Section 3

Incomplete Phase 1 resumed from the Section 2 handoff. Recorded interface approval
and `npm run build` retained. Required proposal/design/delta and shipped numeric/
timeline specs, baseline, approval, runtime wiring and handoff proof cross-checked.
Focused rerun: `npm test -- tests/33_narration-timeline-fix-and-loading-performance tests/31_reconcile-anchored-caption-spans/span-runtime-inputs.test.ts --maxWorkers=2`
passed 4 files / 14 tests (14.19s). Project index 50 Closed / 3 Deferred /
5 In progress / 3 Open; local 2 In progress / 1 Open, reciprocal PIL-57/60/61
links/statuses agree. No declared blockers or new configuration. Preserve sibling
PIL-45–49 scope and pre-existing working tree. No batch approval.

## Task 3.1

Classification: behavior — reduce repeated canonical traversal through the public
resolver, preserving all outputs. Completion: boundary implementation; default
service uses the resolver already, full operation/history wiring is task 3.2.
Scenario: identical original evidence across groups reuses canonical preparation
with exact original binding hashes, optional phrase proof, undefined omission,
property order and escaping/Unicode. Public RED: 40-group resolver read invariant
word text 1,680 times (limit 200), while original hash oracles passed. GREEN:
operation-local canonical field snapshot feeds every resolver group. New public
pure helper `prepareNumericAcousticGroupBinding(input): (groupId) => hash` owns
no cache, I/O or persisted schema. Existing single-group function delegates.

`npm test -- tests/33_narration-timeline-fix-and-loading-performance/binding-preparation.test.ts tests/32_resolve-numeric-acoustic-references/reference-groups.test.ts tests/32_resolve-numeric-acoustic-references/authority-binding.test.ts tests/32_resolve-numeric-acoustic-references/split-numeric-measurements.test.ts --maxWorkers=2`
passed 4 files / 141 tests. All 553 groups with and without phrase proof match
the old canonical algorithm; changed/escaped/Unicode IDs, reversed properties and
nested omitted undefined fields match. Resolver invariant getter count is bounded
linearly. Each group still hashes the complete large suffix; this cost is not
claimed removed and remains measured by task 3.5. An initial extra selector named
a nonexistent test; the final command above uses the real reference suites.
Integration: advances ICL-2/PIL-60 without closure; history/index/compact/race/
profile integration remains 3.2–3.6 and final application closure 5.2–5.4.

## Task 3.2

Classification: behavior; completion: boundary implementation integrated into real
numeric service history replay (default runtime reachability retained from 2.2;
complete app/profile proof remains 3.5–3.6/5.2–5.4). Scenario: equal recorded
original evidence reuses invariant preparation, each selected expression retains
local issue tolerance, replaced/revoked history still validates every event.
Public RED: `prepared-reference.test.ts` failed because the reusable resolver
boundary was absent. GREEN: `prepareAcousticReferenceResolver(input)` returns
`bindingFor(groupId)` and `resolve(authorities?)`; pure word/phrase indexes,
canonical hashes, support and phrase proof are operation-owned. Every resolve
replays authority/meaning/coverage/ordering checks and retains expression-owned
issues. Numeric history uses a complete canonical recorded-evidence key inside
one document validation, never claimed hash/revision alone. Different evidence
gets independent preparation. Listening, event chain/revision, persisted binding,
selection semantics and revoke target checks remain per event.

Proof: `npm test -- tests/33_narration-timeline-fix-and-loading-performance tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts tests/32_resolve-numeric-acoustic-references/reference-groups.test.ts tests/32_resolve-numeric-acoustic-references/split-numeric-measurements.test.ts --maxWorkers=2`
passed 8 files / 189 tests (before the extra history-corruption scenario).
Final `npm test -- tests/33_narration-timeline-fix-and-loading-performance/prepared-reference.test.ts tests/32_resolve-numeric-acoustic-references/reference-groups.test.ts tests/32_resolve-numeric-acoustic-references/split-numeric-measurements.test.ts tests/31_reconcile-anchored-caption-spans/span-runtime-inputs.test.ts --maxWorkers=2`
passed 4 files / 135 tests. Getter instrumentation proves repeated selected-authority
resolution reads no invariant word text, with identical full results to standalone
resolution for empty/valid/semantic-conflict/stale authority sets. Service saves
replacements and revocation with another unresolved expression; a changed raw
identity can coexist with old historical evidence. Rehashed document/event-chain
corruptions of replaced history (listening, reference, semantics, support,
revision, chain) all block without rewriting bytes. Existing suites retain
missing/duplicate/reordered/phrase proof diagnostics. Current raw reconciliation
and persisted-envelope validation have not been conflated or removed.

Implementation correction: initial refactor shadowed the supplied authorities
argument and failed reference regressions; renamed it before further task work.
Type check caught optional source endpoints in Map.get; explicit empty-support
guards fixed the type while retaining missing-support behavior. `npm run build`
passed after correction. No source/configuration/I/O cache introduced. Ledger:
ICL-2/PIL-60 remain In progress; compact/races/profiles/gate are 3.3–3.6,
whole-change acceptance 5.2–5.4.

## Task 3.3

Classification: behavior; completion: boundary implementation in shared service
read paths, default adapters remain wired (runtime proof in 2.2; representative
profile/gate 3.5–3.6 and final app acceptance 5.2–5.4). Scenario: compact authority
matches UI-current semantics without UI alternatives/plans/revocation projection;
retain source/document rereads and before/after activation, absence and fresh
mutation validation. RED: added deterministic `--assert-compact` to the existing
public-service profiling harness; `node tests/33_narration-timeline-fix-and-loading-performance/run-profile.mjs /tmp/numeric-compact-proof compact-red --assert-compact`
failed `Compact authority must not construct UI state` (1 versus 0).

GREEN: private validatedRead shares current source/document barriers. loadDocument
rereads actual Buffer bytes (or absence) before reusing validation; changed bytes
are parsed and independently validated. Compact read builds current sets and
choices/authorities directly, rejects non-revoked stale decisions, and does not
build UI options/plans/revoke bindings. Mutation load/rechecks use fresh loads
without read-side validation reuse. UI and compact failures remain typed.
No new export, persisted contract or dependency/configuration.

`node tests/33_narration-timeline-fix-and-loading-performance/run-profile.mjs /tmp/numeric-compact-proof compact-green --assert-compact`
passed: compact micro read has zero readState/revokeBinding and one validDocument,
while UI has one readState/plansFor/revokeBinding; both return ready and preserve
all saved bytes. Micro current 225,412 recursive canonical visits versus baseline
33,481,549; initial instrumented 252.72 ms sample is diagnostic, not a latency SLA.
App readiness still runs both raw reconciliation and persisted-envelope replay
(two each for timeline; five each for canonical list). Full after profile/identity
comparison is task 3.5, separate from adapter-induced downstream identity changes.

`npm test -- tests/33_narration-timeline-fix-and-loading-performance tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts tests/32_resolve-numeric-acoustic-references/narration-authority-readiness.test.ts --maxWorkers=2`
passed 7 files / 66 tests. `npm run build` and `git diff --check` passed.
Ledger ICL-2/PIL-60 advances without closure; race matrix 3.4 and profile/gate
3.5–3.6 remain, final application closure 5.2–5.4.

## Task 3.4

Classification: verification — prove retained freshness/race contracts, no runtime
change. Completion: not runtime-facing (acceptance evidence for existing paths).
Skipped RED: these protections already exist; removing correct checks to invent
failure would be low signal. If classification is wrong, the public race smoke,
mutation concurrency and real registered-media regression checks fail.
Ledger delta: none in status/ownership; this supplies ICL-2/PIL-60 proof, profile/
phase/final application checks remain 3.5–3.6/5.2–5.4.

`NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/verify-numeric-read-races.mts`
passed 16 public-service acceptance cases: UI and compact each reject changed
bytes with unchanged claimed hash/revision, changed approval, audio identity,
raw identity, completed activation, absent→document and absent→completed activation;
stable reads remain ready. Every case observes two source reads and unchanged
saved bytes (or retained absence). Four committed journals precede each race;
the complete-transaction cases add a fifth without changing active source files,
proving the activation identity catches transactions completed between barriers.
The executable smoke uses disposable /tmp projects, no ports/providers/live
workspace, and removes them in finally. No production changes or new unit tests.

`npm test -- tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts tests/32_resolve-numeric-acoustic-references/narration-activation.test.ts tests/32_resolve-numeric-acoustic-references/numeric-pronunciation-preview.test.ts tests/32_resolve-numeric-acoustic-references/narration-authority-readiness.test.ts --maxWorkers=2`
passed 4 files / 105 tests. Includes mutation source/preview/document races,
concurrent mutation exclusion, revocation/current-set behavior, independent PCM
versus registration hash checks, changed media/support preview rejection, and
production snapshot detection of an entire completed transaction. Real default
source adapter still computes PCM hash and legacy UTF-8 registration hash
separately and retains fresh raw/script/media reconstruction; no global cache,
barrier deletion, journal compaction or source rewrite introduced.

## Task 3.5

Classification: verification — rerun representative profiling and compare exact
public results; no runtime change. Completion: not runtime-facing (measurement).
Skipped RED: optimization behavior was proven in 3.1–3.3; this verifies reductions
and compatibility. If misclassified, fixed-original complete UI/compact equality,
work-count assertions and immutable-byte checks fail. Ledger ICL-2/PIL-60 stays
In progress; phase/application gate and final audit remain 3.6/5.2–5.4.

`node tests/33_narration-timeline-fix-and-loading-performance/run-profile.mjs openspec/changes/narration-timeline-fix-and-loading-performance/evidence/profiles after --assert-compact --compare-original`
passed (Node v22.19.0), including same-document old/new UI/compact identity equality,
canonical work reduction, one shared recorded-evidence preparation, indexed
support, zero compact UI/revocation projection, one historical validation and
unchanged persisted source/decision bytes/provider calls. Reproducible methodology,
exact counts/timings and limitations: [after report](profiles/README.md#after-optimization-task-35),
[summary](profiles/after-summary.json). CPU profiles and micro identities are retained
alongside the untouched baseline. Fixed Git revision is documented; oracle source
copies/instrumentation and isolated workspaces are removed after completion.

Micro UI/current drop from ~6.7 s to ~250/247 ms instrumented; recursive canonical
visits fall from 33,481,549 to 245,428/225,412, duplicate sets from 3,318 to 1,
word/phrase scans to indexed lookups. Binding byte hashing remains ~85.4 MB/read
versus ~510.6 MB before. Separate six-segment app numeric/current/timeline/list
samples are ~222/233/566/1501 ms; overlapping numeric/current/timeline ~806 ms,
with independently repeated operation-local work. These single samples establish
neither a production SLA nor browser/cold-start/health results. Journals and
filesystem I/O remain significant; raw reconciliation and persisted-envelope
validation both still run (2/2 timeline, 5/5 list). Timing readiness is blocked
before explicit generation in baseline and after; profile is not render readiness.

Optimization-only exact compatibility uses identical validated input and persisted
bytes; intentional metadata-induced downstream identity changes remain separately
covered by task 2.3. No longer-lived cache/coalescing/compaction/startup change.
Harness infrastructure correction: synchronous Git subprocess reported EPERM;
async execFile reads the same pinned source successfully. No product assertion
was weakened. `npm run build` passed after profiling harness changes.

## Task 3.6

Classification: verification — affected suites/build and Phase 1 decisions;
completion: not runtime-facing. Skipped RED: verification of implemented paths;
if classification is wrong, affected public runtime/route/readiness regressions
and the required full phase suite fail. No new dependency or configuration.
Ledger delta: ICL-1/PIL-57 and ICL-2/PIL-60 remain In progress with exact final
application owners 5.1–5.4; ICL-3/PIL-61 remains Open for Phase 2. No closure
transition is claimed from a focused pass.

`npm test -- tests/32_resolve-numeric-acoustic-references tests/33_narration-timeline-fix-and-loading-performance tests/29_add-natural-scene-pauses tests/30_improve-caption-boundary-reconciliation tests/31_reconcile-anchored-caption-spans tests/13_production-narration-timeline --maxWorkers=2`
outside sandbox passed 110 files / 1,547 tests; one file/two opt-in render cases
skipped (161.27s). Includes actual loopback operations, restart/revoke, default
HTTP caption-span/pacing publication, mounted controls and existing pinned-model
missing-setup recovery. `npm run build` passed. `openspec validate narration-timeline-fix-and-loading-performance --strict`
and `git diff --check` passed.

Existing isolated executable acceptance reruns:
- `NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/runtime-compatibility-smoke.mts`
  passed binding/listening/group/support and real audio/raw/script negatives,
  restoration/source/history preservation and intentional full-input production/
  acoustic identity change versus identical-input stability.
- `NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/successor-publication-smoke.mts`
  outside sandbox passed default schema-3 coordinated successor with six sources,
  twelve scenes, 17 source ranges, 11 inserted silences and 35.62004166666668-second
  synchronized coverage (tolerance .001s). Corrected captions/native samples/
  identities and obsolete-blocker clearing pass. Independent acoustic failure and
  unsafe scene linkage preserve prior timeline/captions/manifest/source bytes and
  readiness across restart. Temporary workspaces removed by fixture cleanup.

Phase 1 decisions retained: exact saved bindings/documents, conservative downstream
full-input hashing and explicit regeneration, raw binding duration versus native
playback separation, independent numeric source reconstruction, operation-local
pure reuse only, per-selected-expression replay, actual byte equality before
validation reuse, mandatory source/document rereads/activation barriers and fresh
mutation checks. Both raw reconciliation and persisted-envelope validation stay.
No cross-request cache, coalescing, journal compaction or startup recovery move.
Detailed same-input profiles and residual work are task 3.5. Browser/discovery,
cold startup/image recovery, health responsiveness, production/journal-heavy
measurements and final closure remain Phase 2 tasks 4.1–5.4. No render-readiness
claim. Required whole-phase gate follows this completed verification task.

## Phase 1 public surface and integration audit

Scope: Sections 1–3; checked tasks 1.1–3.6 (12/21). Source factories and runtime
registration were re-read after implementation: backend start/server/numeric
routes, numeric runtime/service/commands, typed API client, production timing
adapter/input contract and acoustic preparation/resolver. No Phase 2 code started.

### Contracts required by later work

- `src/timeline/original-speech-evidence.ts`: `OriginalSpeechEvidence` contains
  `rawTimingHash`, `approvedTextHash`, and `segments[]` with `segmentId`,
  `inputAudioHash`, exact `bindingDurationSeconds` (seconds) and original `phrases`.
  `prepareOriginalSpeechEvidence(input)` has complete result alternatives
  `{status:"ready", evidence}` and `{status:"blocked", message}`. It owns pure
  correspondence/ownership checks, no I/O. Adapters own current source/approval
  reads. `src/timeline/timeline-input-reader.ts` exposes optional
  `speechTiming.originalEvidence`; effective `segments`, `reconciliation` and
  `effectiveCaptionSegments` remain distinct. No persisted schema/version added.
- Numeric and production adapters independently supply this evidence. Numeric
  source reconstruction must never call production readiness (readiness itself
  calls current numeric authority). Keep original binding duration separately from
  native playback; preserve scene match tolerance `1e-7`. Explicit original proof
  must match current raw/audio/approved effective ownership; corrected-only legacy
  words cannot authorize original support. Legacy raw adapters still work.
- `src/timeline/numeric-acoustic-references.ts`: existing
  `numericAcousticGroupBinding(input, groupId)` preserves exact canonical hash;
  new `prepareNumericAcousticGroupBinding(input)` returns an operation-local hash
  function. `prepareAcousticReferenceResolver(input)` returns
  `bindingFor(groupId)` and `resolve(authorities?)`; the latter defaults to input
  authorities and evaluates each supplied authority set independently. Inputs are
  readonly for the lifetime of preparation. Prepare anew for fresh evidence;
  never retain these objects across requests or substitute a combined authority
  evaluation for selected-expression historical validation.
- Existing acoustic result alternatives remain `resolved` (policy, groups,
  authorityHash) and `blocked` (policy, issues); issue codes are exactly
  `numeric-pronunciation-required`, `numeric-expression-unsupported`,
  `numeric-semantic-conflict`, `numeric-choice-stale`. Existing authority kinds
  remain `speech-plan` and `existing-audio-choice`. No new enumeration values.
  Typed issue ownership and separate per-expression tolerance remain significant
  for later browser recovery even when an aggregate resolver is blocked.
- `src/narration/numeric-speech-service.ts` keeps public service signatures and
  persisted envelopes unchanged. UI `readNumericSpeech` and compact `readCurrent`
  share private validatedRead; latter constructs only current choices/authorities.
  Keep source/document rereads, actual byte equality before validation reuse,
  activation/absence barriers, revocation/current-set rules and fresh mutation
  validation. Hash/revision claims alone never authorize reuse. Real runtime
  continues independent PCM hash and legacy UTF-8 registration hash validation.
- Default registration remains `createNumericSpeechRuntime` in
  `src/backend/start.ts` supplied to production timing/narration/timeline and
  `src/backend/server.ts` via `registerNumericSpeechRoutes`. Existing route is
  `/api/projects/:projectId/narration/numeric-speech` (GET/POST/DELETE) plus
  `/preview` (GET); scriptable commands remain `read`, `set`, `revoke`, `preview`.
  No new route in Phase 1. Typed client and mounted operation regressions protect
  existing response/status contracts.
- Keep conservative full-input `hashNumericProductionAuthority` /
  `sceneSpeechEdgeBindingHash`. Adding original evidence can stale prior plans/
  caches while saved pronunciation hashes/documents remain byte-compatible.
  Explicit regeneration and validated matching-cache reuse are both proven.
  Independent acoustic confidence/native PCM remains required after pronunciation
  resolution; success does not imply render readiness.

### Dependency, configuration and closure audit

No declared blocked-by changes in proposal/design/tasks. Existing numeric
read/set/revoke/preview/plans/current-authority, timeline generate/read/validate/
readiness, caption export/refresh and shell list/open/select/resume remain
consumed/exposed; no newly unexposed relevant capability or ownerless deferral.
Archived PIL-24/55/58/59 current records were inspected for boundary continuity;
this phase does not borrow historical proof to close its repair obligations.
Source-ready-before-projection, sequential first-use approvals and post-domain
manifest reload remain in backend readProjectedProject. Canonical list still
waits for complete workflow; lightweight discovery is explicitly Phase 2.

No env var, credential, provider/model, binary, port, database, feature flag,
storage or startup/recovery requirement introduced. Existing pinned acoustic
model/tool missing setup returns actionable recovery; focused startup/route
regressions pass. Node/tsx/Vitest/TypeScript and the local pinned Git oracle
revision are existing test-tool prerequisites, documented in profiles/README.
No dependency version, migration, deployment or provider registry changed.

Project index counts: 50 Closed, 3 Deferred, 5 In progress, 3 Open. Local counts:
2 In progress, 1 Open. Reciprocal ICL-1/PIL-57, ICL-2/PIL-60 and ICL-3/PIL-61
statuses/paths resolve. No Closed/Deferred transition. ICL-1 repair and ICL-2
optimization boundaries are implemented and publicly verified through real
runtime callers; their full obligations deliberately retain Phase 2 application/
measurement/whole-change owners (5.1–5.4). ICL-3 discovery route/client/browser/
navigation remains 4.1–4.5/5.1–5.4. Thus no completed task falsely claims missing
runtime reachability. Project Deferred PIL-6/36/37 have unrelated named future
owners; no current phase consumes those deferred capabilities. PIL-45–49 remain
sibling acoustic-review scope and unchanged.

Design divergence: none from Decisions 1–2/4 and migration/risks. Exposed pure
preparation factories implement the approved seam; immutable input/operation-only
lifetime is a caller convention future phases must retain. No cross-request
cache/coalescing/compaction/startup relocation. Measurements retain full hashing,
index, I/O, journal and overlapping-caller limitations in task 3.5. Phase 2 must
separate cold startup/image recovery from ready-server discovery/browser latency.

Completion mapping: tasks 1.1–1.2 are reproduction/profiling; 2.1 boundary
contract, 2.2 real adapter capability, 2.3 runtime compatibility/cache verification,
2.4 coherent publication/safety capability; 3.1–3.3 compatible preparation/index/
compact boundaries consumed by real service/runtime, 3.4 public race verification,
3.5 profile/identity verification, 3.6 regression/build verification. Exact proof
is in each task heading. Full gate result is recorded separately below; this audit
alone is not suite success or whole-change closure.

## Phase gate

Completed Phase 1 Sections 1–3: 12/12 tasks, 12/21 overall. Required full suite:
`npm test -- --maxWorkers=2` outside sandbox exited 0: 414 files / 2,997 tests
passed; six files / eight opt-in cases skipped (377.36s). Post-suite
`npm run build` exited 0. `openspec validate narration-timeline-fix-and-loading-performance --strict`
passed; `git diff --check` passed. Exact branch matches the change. Skipped
real-render gates are not represented as rendering acceptance.

Current cache acceptance rerun:
`NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/cache-compatibility-smoke.mts`
passed compatible-cache reuse, metadata-induced stale recovery/setup guidance,
explicit replacement and restarted matching reuse with zero workers. Other
current public smokes and focused results are [task 3.6](#task-36); operation-local
identity/work proof is [task 3.5](#task-35). All temporary runtime/profiling
workspaces are cleaned by their fixture finally paths. No generated repo-local
server/PID/browser artifacts remain. Pre-existing uncommitted edits preserved.

Mandatory surface, DI/startup/registration, source/configuration and consumed
capability audit: [Phase 1 audit](#phase-1-public-surface-and-integration-audit).
No formal blocking changes or new dependency/configuration; no unowned runtime
path. Reciprocal PIL-57/60/61 ↔ ICL-1/2/3 statuses and links checked. Project index:
50 Closed / 3 Deferred / 5 In progress / 3 Open. Local: 2 In progress / 1 Open.
No status transition: repair/optimization acceptance carries to exact Phase 2
application/measurement/final owners 5.1–5.4; discovery/browser remains 4.1–4.5.
Sibling PIL-45–49 and unrelated Deferred owners unchanged. No whole-change
completion or render-readiness claim. Build command remains `npm run build`.

The predecessor Section 2 handoff is preserved below with relative links rebased;
its marker is historical. Current handoff selects completed Phase 1, next scope
Sections 4–5. New phase interface checkpoint is required before task 4.1.

## Superseded handoff — Phase 1 Section 2 (historical)

<!-- HISTORICAL-MID-PHASE-HANDOFF:1 -->
# Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; this is not phase completion.

**Change/schema/branch:** `narration-timeline-fix-and-loading-performance` / `spec-driven` / `narration-timeline-fix-and-loading-performance`.
**Trigger:** Section 2 completed; recommended fresh-session handoff; user chose “create the handoffs”.
**Boundary assessment:** Two sections of contract/runtime/profile evidence and resolved investigations loaded. Section 3 has six substantial hash/history/compact-read/race/profile/gate tasks. Contracts, measurements, proof and owners are durable, so reorientation cost is bounded. [Detailed assessment](phase-1.md#section-2-continuation-assessment).
**Progress:** 6/21 overall · Phase 1: 6/12. Sections 1–2 complete; Section 3 pending. Phase 2 is Sections 4–5 (9 tasks).
**Completed section:** 2. Restore original evidence across production consumers.
**Next section:** 3. Reduce repeated numeric validation without changing authority.
**Last completed task:** 2.4 — coherent timeline/media/caption successor, obsolete blocker clearing and independent unsafe-cut preservation.
**Next task:** 3.1 — operation-scoped invariant canonical binding preparation with exact old-algorithm compatibility across every group.
**Test directory:** `tests/33_narration-timeline-fix-and-loading-performance/`.
**Build check:** `npm run build` — passed; retain this command. [Approval](phase-1.md#approved-phase-and-interfaces), [latest checks](phase-1.md#section-2-handoff-verification).

**Focused verification:**
- `npm test -- tests/33_narration-timeline-fix-and-loading-performance tests/31_reconcile-anchored-caption-spans/span-runtime-inputs.test.ts --maxWorkers=2` — 4 files / 14 tests passed (13.95s).
- `git diff --check` — passed; task/count/link/branch audit also passed.
- Broader numeric/timeline scope passed 30 files / 984 tests; caption/acoustic/package scope has 254 passing cases across its corrected/permission-adjusted runs, with 2 opt-in render cases skipped. These are focused checks, not a full phase suite. [Runtime scope](phase-1.md#task-22), [additional scope/corrections](phase-1.md#task-24).
- Socket/producer subprocess checks need execution outside the restricted sandbox. Producer empty stdout occurred only inside sandbox; exact lower-level cause is unproven. Do not change producer code or weaken assertions to mask it.
- The three executable `.mts` smokes in `evidence/` run with `NODE_ENV=test`, dispose their projects and preserve source/history. [Compatibility/cache](phase-1.md#task-23), [publication/safety](phase-1.md#task-24).

**RED/GREEN evidence:**
- 1.1 characterized the prior rejection; 1.2 captured the baseline. [Reproduction](phase-1.md#task-11), [baseline](phase-1.md#task-12).
- 2.1 public contract RED→GREEN; 2.2 real adapter RED→GREEN; 2.3/2.4 verified source/authority/cache/publication safety. [Contract](phase-1.md#task-21), [wiring](phase-1.md#task-22), [negatives/cache](phase-1.md#task-23), [successor](phase-1.md#task-24).

**Changed public surfaces and carried decisions:**
- [Original evidence helper](../../../../src/timeline/original-speech-evidence.ts): `prepareOriginalSpeechEvidence({ projectId, timing, segments })` returns `ready/evidence` or `blocked/message`, performs pure ownership/support checks and detaches the result. `OriginalSpeechEvidence` carries `rawTimingHash`, `approvedTextHash`, and segment ID/audio hash/exact `bindingDurationSeconds`/original phrases. File, media and approval currentness remain adapter-owned.
- [Timeline input contract](../../../../src/timeline/timeline-input-reader.ts): optional `speechTiming.originalEvidence`. Existing `segments` remain effective playback-facing timing; effective caption groups/reconciliation remain distinct.
- [Numeric runtime](../../../../src/narration/numeric-speech-runtime.ts) independently reconstructs V3 support from registered WAV/current raw/script and supplies common evidence. Never call production timing readiness from this source reader: timing readiness already calls numeric current authority.
- [Production adapter](../../../../src/timeline/production-timeline-runtime.ts) supplies original evidence from validated readiness timing, current media and script. Default numeric wiring validates current script approval/text ownership. Existing injected readers without numeric wiring retain their approval-reader contract but still undergo original-evidence checks.
- [Acoustic preparation](../../../../src/timeline/timeline-acoustic-reference-groups.ts) uses original phrases and exact binding duration while retaining effective ownership. Missing/inconsistent explicit proof or corrected-only legacy words block; valid original legacy adapters remain accepted. No arbitrary historical-file fallback.
- Preserve exact saved pronunciation bindings/documents. Conservative full-input production/acoustic hashes intentionally change when original-evidence metadata is added; old cache/plan history may require explicit regeneration. Optimization-only comparisons must use identical validated inputs.
- Retain native playback timing and the scene matcher's `1e-7` tolerance. Raw/native difference is tested with 23.722667/23.722666666666665 at the contract and 5.240042/5.240041666666667 through runtime. Never round playback globally or replace it with binding duration.
- Preserve both raw reconciliation and persisted-envelope replay. Reuse only pure work for equal independently validated inputs/policies. Retain event/chain/revision/semantic/listening checks, per-selected-expression issue tolerance, actual document-content comparison, source/document rereads, activation/absence barriers, fresh mutation checks and separate PCM/legacy-registration identities.
- Phase/interface scope was approved by “proceed”; Section 2 continuation by “continue”. Reuse that interface approval on a verified incomplete-phase resume unless contracts materially change. No batch approval exists. No cross-request cache/coalescing, journal compaction or startup recovery relocation is authorized.

**Required context:**
- [Tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md) Decisions 1–2, 4, Risks, Migration, dependency audits: scope and compatibility/freshness constraints.
- Complete [numeric delta](../specs/numeric-speech-normalization/spec.md), [production delta](../specs/production-timeline/spec.md), [shipped numeric spec](../../../specs/numeric-speech-normalization/spec.md), [shipped timeline spec](../../../specs/production-timeline/spec.md).
- [Interface approval](phase-1.md#approved-phase-and-interfaces) and public code surfaces above; [numeric service](../../../../src/narration/numeric-speech-service.ts), [binding/resolver](../../../../src/timeline/numeric-acoustic-references.ts), [canonical serializer](../../../../src/visual-materialization/scene-image-authority.ts), [activation barriers](../../../../src/narration/narration-activation.ts): read before their Section 3 edits.
- [Local ledger](../integration-ledger.md), [project active/index](../../../../planning/integration-ledger.md); shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`. Archive is `planning/integration-ledger-closed.md`; resolve only relevant indexed records.
- [Baseline methodology/artifacts](profiles/README.md), [baseline summary](profiles/baseline-summary.json), and `tests/33_narration-timeline-fix-and-loading-performance/{run-profile.mjs,profile-numeric-reads.ts,large-history-fixture.ts}`: preserve reproducible before/after methodology.

**Supporting evidence:**
- [Task 1.2](phase-1.md#task-12): 553-group/four-event/1.44 MB microfixture with four journals; separate six-segment/eleven-word application fixture with seven journals. Micro reads ~6.4–6.6s instrumented and both perform 33,481,549 recursive canonical visits / 3,324 bindings / 3,318 duplicate-word sets. V8 coverage undercounts; AST counters in disposable source copies are authoritative. Random fixture IDs/paths vary; neither instrumented single samples nor this small app fixture establish production/browser latency or an SLA.
- [Tasks 2.2–2.4](phase-1.md#task-22): real compatibility, byte preservation, cache/negative and successor evidence. Read the individual linked task 2.3/2.4 sections when relying on those claims.
- [Handoff verification](phase-1.md#section-2-handoff-verification): current focused command/results and ledger/link reconciliation.

**Integration ledger state:** Project: 50 Closed, 3 Deferred, 5 In progress, 3 Open. Local: 2 In progress, 1 Open. Relevant links are reciprocal; no current closure transition is claimed.
**Unresolved obligations:**
- ICL-1 / PIL-57 In progress: Sections 1–2 repair verified; preserve it through optimization. Final representative application/whole-change closure is 5.1/5.3/5.4.
- ICL-2 / PIL-60 In progress: baseline only; all Section 3 optimization/race/reprofile/gate work remains 3.1–3.6, with broader application measurements/final audit 5.2–5.4.
- ICL-3 / PIL-61 Open: discovery route/client/browser/navigation work is Phase 2 (4.1–4.5, 5.1–5.4).
- PIL-45–49 remain sibling acoustic-review scope; do not absorb them. Project Deferred PIL-6/36/37 have separate owners and are not prerequisites. No formal blocked-by changes, new dependency/configuration or live-project mutation was introduced.
- Phase/full suite, final integration audit, production-scale latency, browser/cold-start/health acceptance and final closure are pending. No render-readiness claim.

**Working tree:** Changes are uncommitted. Project ledgers and the untracked change directory were already modified at apply startup; preserve unrelated pre-existing edits (including `planning/integration-ledger-closed.md`).

**Resume:** Clear context, then `$openspec-apply-change narration-timeline-fix-and-loading-performance` (or `/opsx:apply narration-timeline-fix-and-loading-performance`). Detect this incomplete Phase 1 handoff, cross-check required proof/code/ledgers and rerun focused verification before task 3.1.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:1 -->


## Superseded handoff — completed Phase 1 (historical)

Superseded by the user-selected Phase 2 Section 4 mid-phase handoff.
Original completed-phase boundary retained below; links rebased for this file.

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
# Phase 1 Handoff — Sections 1–3 complete

**Change/schema/branch:** `narration-timeline-fix-and-loading-performance` / `spec-driven` / `narration-timeline-fix-and-loading-performance`.
**Progress:** 12/21 overall · Phase 1: 12/12 complete. Phase 2: Sections 4–5, nine tasks pending.
**Gate:** 414 files / 2,997 tests passed; six files / eight opt-in cases skipped. Post-suite build, strict OpenSpec validation and diff check pass. [Exact gate proof](phase-1.md#phase-gate).
**Build check:** `npm run build` (retain exactly).
**Test directory:** `tests/33_narration-timeline-fix-and-loading-performance/`.

**Decisions carried forward:**
- [Original evidence](../../../../src/timeline/original-speech-evidence.ts) and optional [speechTiming.originalEvidence](../../../../src/timeline/timeline-input-reader.ts) carry original phrases/raw/audio/script ownership and exact `bindingDurationSeconds`, separately from corrected caption/effective support and sample-exact playback. Keep scene matcher tolerance `1e-7`; never replace playback duration with binding metadata.
- [Numeric runtime](../../../../src/narration/numeric-speech-runtime.ts) independently reconstructs original support; never call production readiness from its source reader. [Production adapter](../../../../src/timeline/production-timeline-runtime.ts) and [acoustic preparation](../../../../src/timeline/timeline-acoustic-reference-groups.ts) validate current ownership and consume equivalent original evidence. Missing/inconsistent or corrected-only proof blocks; valid original legacy adapters remain supported.
- [Numeric bindings/resolver](../../../../src/timeline/numeric-acoustic-references.ts) expose operation-local `prepareNumericAcousticGroupBinding(input)` and `prepareAcousticReferenceResolver(input)` (`bindingFor(groupId)`, `resolve(authorities?)`). Readonly inputs must remain unchanged for a preparation's lifetime. Do not retain preparation across requests; historical events evaluate their own selected authorities and expression-local issue tolerance.
- [Numeric service](../../../../src/narration/numeric-speech-service.ts) shares private validated source/document reads. UI and compact paths retain both source/document reads, actual byte equality before validation reuse, activation/absence barriers, current-set/revocation rules and fresh mutation loads. Compact reads omit UI projection. Preserve distinct PCM and legacy registration identities.
- Saved bindings/documents and identical-input production/reference authorities are compatible. Original-evidence metadata intentionally changes conservative downstream full-input hashes, so prior plans/caches can require explicit regeneration. Do not rewrite source/history or accept mismatched caches; numeric success does not waive acoustic/native PCM verification.
- No cross-request cache/coalescing, journal compaction, startup recovery relocation, new configuration or live-project mutation. Both raw reconciliation and persisted-envelope replay remain independent.

**Patterns and complete contracts:** [Mandatory public surface/integration audit](phase-1.md#phase-1-public-surface-and-integration-audit) enumerates new helper result alternatives, existing resolver/authority/issue values, exact routes/registration, operation lifetime and conventions later phases must preserve. Read it before extending these boundaries. No persisted schema or public numeric service signature changed.
**Design divergence:** none; [audit](phase-1.md#phase-1-public-surface-and-integration-audit).

**Next phase covers:** Sections 4–5 — lightweight manifest discovery, typed backend/client/browser state and pending/error cards, navigation/request ownership, representative default-app/browser/health/cold-start/journal measurements and final closure. Next task **4.1**: distinct discovery DTO and `GET /api/projects/discovery`, backed only by workspace discovery. Preserve authoritative list/open/select/resume/readiness and projection sequencing. A new-phase interface checkpoint is required before implementation.

**Focused checks for next phase:**
- `npm test -- tests/33_narration-timeline-fix-and-loading-performance tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts --maxWorkers=2` — compatible bindings/history, compact authority and real route/client/restart. Socket/producer tests require execution outside restricted sandbox; do not weaken them for sandbox-only failures.
- `NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/verify-numeric-read-races.mts` — 16 UI/compact source/document/activation/absence checks, accumulated journals, byte preservation.

**Required context:**
- [Tasks and phase plan](../tasks.md), complete [proposal](../proposal.md), [design](../design.md) Decisions 2–4, Risks, Migration and audits; complete [shell delta](../specs/local-frontend-backend-shell/spec.md) and [shipped shell spec](../../../specs/local-frontend-backend-shell/spec.md) for discovery/projection/navigation.
- Complete [numeric delta](../specs/numeric-speech-normalization/spec.md), [timeline delta](../specs/production-timeline/spec.md), [shipped numeric](../../../specs/numeric-speech-normalization/spec.md) and [shipped timeline](../../../specs/production-timeline/spec.md) when consuming those paths. [Public contract audit](phase-1.md#phase-1-public-surface-and-integration-audit) and public surfaces above carry Phase 1 constraints.
- [Backend startup](../../../../src/backend/start.ts), [server/projection](../../../../src/backend/server.ts), [API client](../../../../src/frontend/api-client.ts), [shell DTOs](../../../../src/shared/shell-contracts.ts): sources before workflow projection, sequential first-use approvals, post-domain manifest reload and startup image recovery remain significant.
- [Profile methodology and results](profiles/README.md), [after summary](profiles/after-summary.json), retained baseline and `tests/33_narration-timeline-fix-and-loading-performance/{run-profile.mjs,profile-numeric-reads.ts,large-history-fixture.ts}` for comparable application measurements.
- [Local ledger](../integration-ledger.md), [project index](../../../../planning/integration-ledger.md), archive `planning/integration-ledger-closed.md` (relevant records only); shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

**Supporting evidence:**
- [Binding preparation](phase-1.md#task-31), [history/index preparation](phase-1.md#task-32), [compact reads](phase-1.md#task-33), [race proof](phase-1.md#task-34), [same-document original comparison/profiles](phase-1.md#task-35), [regressions/current runtime smokes](phase-1.md#task-36), [full gate](phase-1.md#phase-gate).
- Same-document old/new UI/compact identities match exactly. Micro UI/current ~6.7s → ~250/247ms instrumented, canonical visits 33,481,549 → 245,428/225,412; duplicate sets 3,318 → 1; full binding byte hashing remains ~85.4MB/read. Separate small default-app numeric/current/timeline/list ~222/233/566/1501ms; overlapping reads ~806ms. Single profiled samples are not production latency/SLA; app readiness is blocked before explicit generation both baseline/after. Filesystem/journal/startup/browser/health costs remain separately owned in 5.1–5.2.
- [Current successor and safety](phase-1.md#task-36): coherent six-source/twelve-scene timeline/media/caption successor, exact native coverage/corrected wording and normal blocker clearing; independent acoustic/unsafe-cut failures preserve prior state. Actual production-scale/cold-start/browser acceptance and full render readiness are not claimed.

**Integration closure status:** Project: 50 Closed, 3 Deferred, 5 In progress, 3 Open. Local: 2 In progress, 1 Open. ICL-1/PIL-57 repair and ICL-2/PIL-60 optimization pass Phase 1 but remain In progress for final representative application/measurement/whole-change tasks 5.1–5.4. ICL-3/PIL-61 Open is owned by 4.1–4.5/5.1–5.4. Links/statuses reciprocal; no closure transition. Sibling PIL-45–49 retain their scope. Unrelated Deferred PIL-6/36/37 have separate named owners and are not prerequisites.

**Working tree:** Uncommitted. Preserve all implementation/artifact changes and pre-existing unrelated edits, including `planning/integration-ledger-closed.md`. Temporary fixtures and profiling copies cleaned; retained profiles/evidence are intentional.
**Resume:** Clear context → `$openspec-apply-change narration-timeline-fix-and-loading-performance` (or `/opsx:apply narration-timeline-fix-and-loading-performance`). Cross-check this completed Phase 1 handoff and obtain the normal Phase 2 interface approval before task 4.1.
<!-- END-HISTORICAL-PHASE-HANDOFF:1 -->
