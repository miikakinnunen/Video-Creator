# Phase 1 evidence

## Approved scope and interfaces

The user approved the two-phase plan, Phase 1 tasks 1.1–1.4 and bounded behavior
batch 1.1–1.2 with “ill approve” on 2026-10-21. The public boundary remains
`formatCaptionCues(segments, options)`. Optional five-word/one-second preferences
are soft; hard timing/layout/readability and source evidence remain unchanged.
Complete schedules rank natural crossings, word deficit, final-interval dwell
deficit, cue count, clause breaks, edge displacement, then stable word/endpoint
ordering. Ordered contributing `phraseIds` may cross artificial phrase boundaries
within a segment. No persistence schema or external dependency changes.

Batch rollback boundary: formatter and new public regressions. Task 1.1 is behavior
proof; task 1.2 is behavior implementation; both are boundary implementation with
normal service/default/route/export wiring owned by Phase 2 tasks 2.1–2.4.
Task 1.3 owns independent preference/feasibility and performance verification.
Task 1.4 owns contract audit and gate. Build check: `npm run build`.

Loaded startup context: complete proposal, design, tasks, local ledger and
`specs/narration-subtitle-pipeline/spec.md` in this change; complete shipped
`openspec/specs/narration-subtitle-pipeline/spec.md`; project active ledger/index,
and relevant archived PIL-31 record. Shared schema:
`/home/miika/project-skills/.claude/shared/ledger-schema.md`.
No formal blocked-by dependency. Earlier allocation change is now archived at
`openspec/changes/archive/2026-10-21-fix-caption-display-allocation/`; its shipped
hard-contract requirements remain compatibility constraints. Project index:
34 Closed, 3 Deferred, 1 Open. Local: 2 Open at startup. Unrelated Deferred
PIL-6, PIL-36, PIL-37 retain their existing owners.

<a id="batch-1-1-1-2"></a>
## Tasks 1.1–1.2: Public behavior batch

Classification: behavior for each task; boundary implementation. Public RED:
`npm test -- tests/28_improve-caption-phrase-grouping/caption-grouping.test.ts`
initially produced 3 failed / 4 passed; extended preference matrix produced
5 failed / 4 passed. Failures observed four artificial phrase fragments instead
of one apparatus cue, 0.4 s dwell instead of >=1 s (and injected >=1.5 s),
ignored quoted sentence endings, and accepted invalid soft preferences.
No correct implementation was removed to create RED.

GREEN command:
`npm test -- tests/28_improve-caption-phrase-grouping/caption-grouping.test.ts tests/26_align-caption-quality-contracts/caption-display-allocation.test.ts tests/26_align-caption-quality-contracts/caption-allocation-oracle.test.ts`
→ 3 files / 25 passed (3.39 s). `npm run build` → passed.

Scenario mapping (task 1.1 proof, task 1.2 implementation): apparatus exact
single cue; four continuous phrases → same cue and all four ordered IDs;
comfortable default/custom dwell; sentence and >=500 ms pause separation;
quoted/bracketed sentence punctuation; valid 0.4 s tail; layout-forced prefix
with a complete suffix; invalid preference matrix; omitted/undefined preference
compatibility and unattainable dwell target → named tests in caption-grouping.
All assert text order, emitted timing/layout, unchanged source evidence and
repeatability. Existing display/allocation oracle tests retain millisecond
threshold, actual-silence, speech-intersection and constructive suffix checks.

Existing synchronization fixtures were made layout-constrained to require
separate cues: the new contract can legitimately cross a natural boundary when
needed for hard feasibility, so unconstrained phrase membership no longer
proves an impossible join. No synchronization tolerance/gap/readability
assertions were weakened. Changes confined to the old fixture options.

First exact endpoint search passed new behavior but its 5,000-word two-run
regression took 35.252 s and exceeded the existing 5 s test limit. A timing-free
suffix lower bound plus a successfully scheduled real witness now eliminates
provably inferior natural/word paths. No bound is used if that witness fails;
the full exact optimizer still selects every output. Current two-run dense
regression 1.710 s under the original timeout; all 256 earlier independent
feasibility inputs pass. Detailed preference oracle/complexity proof remains
1.3. Initial build found the old diagnostic `count` reference; replaced with
cost's cue-count coordinate, then build passed.

Public surface: `CaptionFormatterOptions` adds optional `preferredMinimumWords`
(default 5, positive integer) and `preferredMinimumCueDurationSeconds` (default
1, finite positive). `formatCaptionCues` preserves its result/issue unions and
emits the exactly scored witness, with no post-retiming. `phraseIds` are ordered
and deduplicated across candidate words in one segment. Ledger delta:
ICL-1/PIL-38 Open → In progress; no closure claim. Phase 2 tasks 2.1–2.4 own
normal production defaults, provenance consumers and runtime/export lifecycle.
ICL-2 stays Open for tasks 3.1–3.4 media/setup/documentation proof. No external
dependency introduced/consumed by these pure formatter tasks.

## Task 1-3

Classification: verification; not runtime-facing. This task explicitly requests
new independent test coverage for the already-approved implemented behavior.
RED is skipped because the test oracle verifies that implementation rather than
introducing another behavior family; no code is removed to manufacture failure.
If this classification is wrong, the independent public score/feasibility oracle,
existing exact endpoint/suffix regressions, and hard-interval assertions fail.
Ledger delta: none; these are proof of ICL-1's existing boundary, with runtime
closure still assigned to 2.1–2.4; no external dependency/configuration change.

`npm test -- tests/28_improve-caption-phrase-grouping tests/26_align-caption-quality-contracts/caption-allocation-oracle.test.ts tests/26_align-caption-quality-contracts/caption-display-allocation.test.ts`
→ 4 files / 28 passed (3.11 s). New oracle independently enumerates all splits,
starts and ends for 768 seeded three/four-word schedules (256 default, 512
custom positive word/dwell preferences, including targets above hard duration).
It compares all six score components, feasibility, actual interval bounds,
reading speed, safe gaps, text order and single/multiple phrase provenance.
A separate seven-word exhaustive fixture establishes word-deficit precedence
over clause breaks and different preferred choices for word targets 1 and 5.
Its first draft had an infeasible total reading budget at 500 cps; the explicit
fixture was corrected to 1000 cps so both claimed grouping alternatives have
actual witnesses. No production code changed to accommodate it.

Dense checks: original 5,000-word, repeated deterministic call at production
layout/readability/gap limits → 1.581 s (original 5 s timeout unchanged). New
512-word continuous speech, one phrase per word and no sentence pruning,
production limits → test 0.898 s, explicit formatter elapsed <5 s. Every emitted
cue has >=5 words, >=1 s dwell, <=7 s duration, <=20 cps, <=2 lines of <=42
characters; text/source evidence and safe gaps preserved. This is a reproducible
bounded regression, not a claim of input-independent constant runtime.

### Exactness and complexity argument

1. Candidate groups enumerate every contiguous within-segment word interval
   that fits greedy line layout and the hard maximum duration, crossing phrase
   boundaries freely. Only monotone hard layout/required-duration violations
   terminate group enumeration. Text/IDs/source timestamps are never rewritten.
2. At consumed boundary i, two prefixes affect future feasibility only through
   their final end e (the successor requires start >= e+gap). For equal e keep
   the lexicographically best additive six-part cost. An earlier e with no worse
   lexicographic cost can reproduce every continuation of a later one, adding
   the identical suffix cost, so the latter is losslessly dominated. Costs need
   not dominate componentwise: lexicographic translation preserves their order.
   An earlier end with a worse score is retained, preserving tight suffixes.
3. For each integer candidate end e, enumerate all possible integer starts via
   an exact range-minimum query. Starts obey every window, positive speech
   intersection, safe gap and maximum duration. The only threshold start that
   could round over reading speed is the shortest allowed one; test actual
   global-seconds division there and exclude it if necessary. Every earlier
   start has >=1 ms more duration. Existing exact-threshold tests cover this.
4. At fixed s, the best prefix available by s-gap is sufficient: the candidate's
   additive cost is identical for every eligible prefix. For fixed e, dwell
   penalty has exactly two pieces, zero when s<=e-target and target-e+s
   otherwise. Two sparse range-minimum tables rank prefixes with respectively
   unchanged dwell or dwell+s, and start displacement. All remaining per-end
   costs are constant. Thus the queries cover *all* integer endpoints, with no
   sampling, beam or arbitrary word cap. Actual scored witnesses are emitted
   directly; there is no quality-invalidating post-retiming pass.
5. The optional pruning bound is safe: a timing-free suffix DP supplies an
   admissible lexicographic natural/word lower bound. Only if its chosen whole
   grouping can actually be scheduled does its score become an upper bound.
   Prune a prefix/candidate only when its cost plus the suffix lower bound is
   strictly worse than that real complete schedule in the first two dimensions.
   Otherwise optimize the full six-part score. If the provisional grouping
   cannot be scheduled, skip that pruning and run the same exact search; never
   return a lower-quality witness or use a feasibility-only fallback.
6. Let N be words, G the maximum layout/duration-admitted groups per boundary,
   S useful integer starts and E candidate integer ends. Candidate materializing
   costs O(N*G^2) including copied text/IDs. There are at most G*E incoming ends
   per boundary, whose envelope sorting costs O(G*E*log(G*E)); sparse start tables
   cost O(S*log(S)+G*E), with O(1) start-range queries for each of G*E transitions.
   Total conservative bound O(N*(G^2 + G*E*log(G*E) + S*log(S))). Persistent
   witnesses/candidates use O(N*(G^2+G*E)), plus O(S*log(S)) working tables.
   This is pseudopolynomial in declared millisecond windows/duration; useful
   ranges are clipped by positive speech intersection and hard maximum duration,
   so arbitrary preceding/trailing silence does not require traversing its full
   length. No claim of linearity for unconstrained layout/timing options.

## Task 1-4

Classification: verification; not runtime-facing. No new behavior RED: this task
runs the prescribed checks and audits the settled contract. If classification
is wrong, public grouping/oracle/old timing regressions, TypeScript checking and
the full phase suite catch changes to observable behavior. Ledger delta: none
beyond progressing evidence of ICL-1/PIL-38; exact Phase 2 owners remain 2.1–2.4
and 3.1–3.4. No external dependency or configuration was added.

Focused current command (outside sandbox):
`npm test -- tests/28_improve-caption-phrase-grouping tests/26_align-caption-quality-contracts tests/13_production-narration-timeline/caption-formatter.test.ts tests/13_production-narration-timeline/subtitle-export-bundle.test.ts`
→ 18 files / 98 passed (6.57 s).
`npm run build` → passed; `openspec validate improve-caption-phrase-grouping --strict`
→ valid; `git diff --check` → passed.

Initial broad focused run in the sandbox: 93 passed / 5 failed. Four subprocess
command tests returned empty stdout; running the identical command outside the
sandbox made all four pass (97 passed / 1 failed). The remaining mounted shell
recovery fixture was a real acceptance-fixture incompatibility: two words on
one overlapping span now fit one cue, so cannot establish impossible timing.
Replaced its approved synthetic text with three long words that require three
42-character lines (hard maximum two) and adjusted its measured audio to
4.0006 s, so ordinary alignment remains feasible. Dense alignment still puts
all words in a 20 ms span, where two displays cannot both intersect speech
with a 40 ms gap. All failure/reload/retry/guidance/recovery assertions retained.
The isolated mounted test passed, then the complete focused suite passed.
Temporary fixture workspace is under /tmp and cleans itself; no live project
or audio was changed. Raw supplemental logs: /tmp/caption-phase1-focused.log,
/tmp/caption-phase1-focused-unsandboxed.log, /tmp/caption-phase1-focused-final.log.

### Public surface and contract audit

- `src/narration/caption-formatter.ts`, exported by `src/index.ts`:
  `formatCaptionCues(segments, options)` remains pure, returns segment-relative
  displays computed on a global integer-millisecond clock. Callers add the
  original cumulative segment offset exactly once before serialization.
  New preferences: `preferredMinimumWords?: number` default 5, positive integer;
  `preferredMinimumCueDurationSeconds?: number` default 1, finite positive.
  A dwell target above maximum is valid and soft. Hard defaults stay 42 chars,
  two lines, 20 cps, 0.4–7 s, 40 ms gap, 300 ms synchronization tolerance.
- Result union complete values: `status: "formatted"` with `cues`, or
  `status: "failed"` with `issues`. Issue `code` complete values:
  `"missing-word-timing" | "word-too-long" | "timing-limits-unsatisfied"`.
  No new status/discriminant, schema version, registration or startup path.
- `FormattedCaptionCue.phraseIds` in `src/narration/index.ts` was already an
  ordered readonly string array. Candidates now retain every contributing
  phrase ID in first-occurrence order without duplicates. Cross-phrase groups
  stay inside their source segment; scene linking still consumes cue IDs.
  Producer/consumer/persistence audit remains task 2.1, not claimed by this gate.
- Actual six-part objective matches design: natural crossings (sentence-end
  punctuation allowing closing quotes/brackets OR >=500 ms aligned pause),
  total whitespace-word deficit, total final integer-interval dwell deficit,
  cue count, negative clause-punctuation break count, total absolute start/end
  displacement from source speech. Exact ties follow deterministic boundary/
  endpoint enumeration, including earlier ends for equal cost. No duration
  post-pass rewrites the score or schedule.
- Implementation refinement: lexicographic no-worse prefix dominance rather
  than requiring every component individually no worse. Translation of an
  ordered additive vector preserves lexicographic order, so this is lossless;
  the design permits justified additional dominance. The complete proof and
  conservative complexity bound are in [task 1.3](#task-1-3). The scheduled
  suffix-quality bound prunes only provably worse first-two-component totals;
  it never supplies a quality-skipping fallback. No product preference-order
  divergence, beam, arbitrary group cap or budget-as-infeasible path.
- `src/narration/narration-subtitle-service.ts` already invokes the public
  formatter after current alignment and clamps speed to shared publication
  policy. Its default options omit the new preferences, so formatter defaults
  apply. Explicit service defaults/current alignment/audio/export/timeline/
  lifecycle acceptance are owned by 2.1–2.4. No code in those surfaces changed.
- Sweep enforcement: optional field export/type shape and result union are
  compiler-enforced; grouping/score/hard timing/provenance are public-test
  enforced. Carry the global-clock/explicit regeneration conventions and the
  exact named Phase 2 closure owners, which a future extension could otherwise
  overlook despite passing narrow formatter tests.
- Dependency/configuration resweep: no formal blocking changes; shipped
  `openspec/specs/narration-subtitle-pipeline/spec.md` contains the archived
  allocation change's hard synchronization/global-clock requirements, loaded
  completely at startup and retained. Existing Node/TypeScript/Vitest only;
  no new env var, model, binary, provider, port, credential or dependency.
  Real model/FFprobe/media preflight remains ICL-2 under tasks 3.1–3.4.
- Completion levels: tasks 1.1–1.2 boundary implementation; tasks 1.3–1.4
  verification only. Runtime capability is not claimed. ICL-1/PIL-38 may carry
  In progress only because exact later owners 2.1–2.4 are present. ICL-2 stays
  Open to 3.1–3.4. No Closed/Deferred transition or whole-change completion.

## Phase gate

Phase 1, Section 1 complete: 4/4 phase tasks, 4/12 overall. Schema `spec-driven`,
branch `improve-caption-phrase-grouping`. This is a completed-phase boundary,
not whole-change/runtime/media completion.

Current exact gate:
- `npm test -- --maxWorkers=2 > /tmp/caption-phase1-full.log 2>&1` outside sandbox
  → exit 0, **330 files passed / 1,525 tests passed**, five files / six existing
  opt-in tests skipped; 186.98 s. No failures. New independent quality suite
  passes; original 5,000-word deterministic test 1.886 s and new continuous
  512-word case 1.028 s in this complete run.
- Post-suite `npm run build` → exit 0 (`tsc --noEmit`). This is the effective
  exact build command for subsequent phases.
- `openspec validate improve-caption-phrase-grouping --strict` → exit 0, valid.
- `git diff --check` → exit 0.
- Focused 18-file / 98-test proof and failure corrections are recorded once in
  [task 1.4](#task-1-4). Oracle/complexity and public RED mappings are in
  [task 1.3](#task-1-3) and [batch 1.1–1.2](#batch-1-1-1-2).

Integration/public-surface/configuration/dependency/completion resweep:
- Re-read the complete project index, relevant PIL-38, PIL-31 archived block
  and its final-gate evidence (archive fallback recovered
  `openspec/changes/archive/2026-10-21-fix-caption-display-allocation/evidence/phase-2.md#final-gate`),
  complete local records and the touched formatter/public export/service call
  boundaries. Earlier real-model proof is historical hard-contract evidence;
  it is not evidence that new phrase preferences improve the saved project.
- [Complete contract sweep](#public-surface-and-contract-audit): objective,
  options, complete result/issue value sets, global clock, phrase IDs, direct
  final-interval scoring, lossless continuation, complexity, exact consumers
  and refinement all reconciled. Literal references: new optional fields at
  `src/narration/caption-formatter.ts:29` and `:31`, public function at `:71`,
  root export `src/index.ts:276`, cue provenance `src/narration/index.ts:125`,
  normal service call `src/narration/narration-subtitle-service.ts:658`, default
  options `:1324`. Later phase must preserve source evidence and explicit
  regeneration, without a read/startup rewrite or new short-cue policy blocker.
- No declared blocker, new external dependency/configuration, unexposed phase
  capability or ownerless work. Prior archived allocation artifacts and unrelated
  duration work untouched. Only formatter, new test directory, two existing
  test fixtures and current change/project tracking files changed.
- Project index verified: 38 unique IDs, **34 Closed / 3 Deferred / 1 In progress**;
  archive locations agree with statuses. PIL-38 In progress aggregates local
  ICL-1 In progress (2.1–2.4 production/default/provenance/runtime/lifecycle) and
  ICL-2 Open (3.1–3.4 actual source/runtime/media/setup/documentation acceptance).
  No Closed/Deferred transition attempted. Local **1 In progress / 1 Open**.
  Reciprocal project/local links and current evidence anchors resolve.
- PIL-6/36/37 stay outside this phase with their existing named triggers/owners;
  none is consumed or newly deferred. No new ownership decision required.
- Completion-level audit passed: 1.1–1.2 are verified boundary implementation,
  1.3–1.4 verification only. Each unverified runtime/media path has an exact
  Phase 2 owner; no runtime-complete or rendered-video claim is made.
- Test-owned /tmp workspaces are cleaned by fixtures. Supplemental logs remain
  under /tmp; no live project, media, runtime listener, PID or repository-local
  smoke artifact was created by apply. All selected public/type/full gates pass.

No prior handoff existed. Write a single Phase 1 handoff with next task 2.1,
required context and this proof; Phase 2 implementation has not started.

## Superseded handoff Phase 1 section 1 completion

Historical completed-phase handoff, superseded by the Phase 2 Section 2 mid-phase handoff. Links rebased from the change root to this evidence directory. Original boundary: 4/12 overall, Phase 1 complete.

<!-- PHASE-HANDOFF:1 -->
# Phase 1 Handoff — Section 1 complete

**Change/schema/branch:** `improve-caption-phrase-grouping` / `spec-driven` / `improve-caption-phrase-grouping`
**Progress:** 4/12 overall · Phase 1: 4/4
**Gate:** 330 files / 1,525 passed / six existing opt-in skipped; post-suite build, strict validation and diff checks passed. [Exact gate](phase-1.md#phase-gate).
**Build check:** `npm run build`
**Test directory:** `tests/28_improve-caption-phrase-grouping/`

**Decisions carried forward:**
- `formatCaptionCues` in `src/narration/caption-formatter.ts` remains the pure public boundary, exported from `src/index.ts`. Optional `preferredMinimumWords` defaults to 5 (positive integer); optional `preferredMinimumCueDurationSeconds` defaults to 1 (finite positive, may exceed hard maximum). Omitted/undefined inputs apply defaults.
- Full six-part lexicographic score: natural sentence/pause crossings, short-word deficit, final integer-interval dwell deficit, cue count, negative clause breaks, absolute display-edge displacement. Stable word/endpoint ordering resolves exact ties. Defaults and all hard validity/synchronization constraints remain unchanged.
- Candidates may cross artificial phrase boundaries in one segment, preserving every ordered first-occurrence `phraseIds` value. Never cross segment audio or rewrite aligned words/text/source timestamps.
- Exact global integer endpoint search, lower-envelope prefix states, two affine dwell start-range tables and a witnessed admissible natural/word bound retain optimal complete continuations. No beam, arbitrary group cap, sampling or feasibility-only quality fallback. The final scored witness is emitted directly.
- Preserve original cumulative segment offsets exactly once when converting relative output to global exports. Regeneration must use existing explicit operations, retaining history/audio and downstream staleness behavior.

**Patterns established:**
- The independent oracle enumerates splits and all integer endpoints, compares the full preferred score and hard intervals, and never imports production score/window/allocator helpers.
- Existing synchronization and mounted failure fixtures now force multiple cues through hard layout, so cross-phrase feasibility cannot erase their intended impossible join. Assertions on recovery, synchronization and readiness remain intact.
- All details, complete union values and exact caller references are in the Required context below.

**Approved contract sketches used by later phases:**
- [User-approved scope/interface/batch](phase-1.md#approved-scope-and-interfaces).
- [Complete public contract/union/consumer sweep](phase-1.md#public-surface-and-contract-audit).

**Design divergence:** No product contract/preference-order divergence. Stronger lexicographic prefix dominance and witnessed suffix-bound pruning are justified lossless implementation refinements; [proof and complexity](phase-1.md#exactness-and-complexity-argument).

**Next phase covers:** Phase 2, Sections 2–3 — Production exports and lifecycle; Media acceptance, documentation and closure (8 tasks).
**Next task:** 2.1 — Wire production soft defaults, audit all `phraseIds` producers/consumers, and prove ordered provenance, alignment/source evidence and byte-identical narration audio through service tests. Do not repeat TTS or mutate live media to improve grouping.
**Focused checks for next phase:**
- `npm test -- tests/28_improve-caption-phrase-grouping tests/26_align-caption-quality-contracts tests/13_production-narration-timeline/caption-formatter.test.ts tests/13_production-narration-timeline/subtitle-export-bundle.test.ts` — 98 passed at this gate; run outside the sandbox for subprocess stdout capture.
- `npm run build` — exact carried build command.

**Required context:**
- [Tasks/approved phase plan](../tasks.md), [complete proposal](../proposal.md), [design decisions and risks](../design.md), [complete change narration spec](../specs/narration-subtitle-pipeline/spec.md), [complete shipped narration spec](../../../specs/narration-subtitle-pipeline/spec.md).
- [Public contract and complete union/consumer sweep](phase-1.md#public-surface-and-contract-audit), [exactness/complexity](phase-1.md#exactness-and-complexity-argument), [local obligations](../integration-ledger.md).
- `src/narration/caption-formatter.ts`, its root exports, existing cue type in `src/narration/index.ts`, and the call/defaults in `src/narration/narration-subtitle-service.ts` — cross-check the contracts above before wiring.
- Prior allocation is archived at `openspec/changes/archive/2026-10-21-fix-caption-display-allocation/`; its hard requirements are already in the shipped spec. Preserve its artifacts and unrelated duration work.

**Supporting evidence:**
- [Public RED/GREEN scenario mapping](phase-1.md#batch-1-1-1-2).
- [Independent oracle and performance](phase-1.md#task-1-3).
- [Focused checks and corrected test fixtures](phase-1.md#task-1-4).
- [Current full suite/build/audit and counts](phase-1.md#phase-gate).

**Integration closure status:** Project index 34 Closed / 3 Deferred / 1 In progress (38 IDs); local 1 In progress / 1 Open. [PIL-38](../../../../planning/integration-ledger.md#pil-38-preferred-caption-grouping-must-reach-production-exports-and-timeline) aggregates [ICL-1 and ICL-2](../integration-ledger.md). ICL-1 remains In progress for exact tasks 2.1–2.4; ICL-2 remains Open for exact tasks 3.1–3.4. No new Closed/Deferred transition. PIL-6 (future agent handoff shell), PIL-36 (operator video intake), PIL-37 (source screenshot byte upload) retain unrelated existing owners/triggers. No runtime/media/render acceptance claim.
**Resume:** Clear context → `/opsx:apply improve-caption-phrase-grouping`. Begin normal Phase 2 interface approval; Phase 2 has not started.
<!-- END-PHASE-HANDOFF:1 -->
