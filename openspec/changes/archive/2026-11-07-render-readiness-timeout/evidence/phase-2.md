# Phase 2 — visible package outcomes and integrated acceptance

## User-directed completion-time handoff

On 2026-11-07 the user clarified that correctness/functionality matters more
than whether readiness takes 10 or 20 seconds, then explicitly requested a
handoff requiring the next session to **finish both validation passes, obtain
the actual completed time, report it, and let the user decide acceptability**.
The user selected **write the handoff and stop for a fresh session**.

This is a planning/handoff update, not a new implementation or measurement.
It authorizes a longer finite **diagnostic-only** ceiling in an isolated runtime
copy to obtain the current implementation's actual completion time. It does not
approve removing a full pass, choosing a new production deadline, changing
timing/spec/test acceptance, another optimization, 6.4 completion or starting
6.5 before that report and user decision. Thirty seconds was an assistant
example, not a selected policy. The earlier one-pass suggestion was not approved.
Normal application inspection remains 15 s and discovery five seconds pending
the user's decision. Existing 10 s/15 s artifact text must not prevent the newly
authorized diagnostic or be silently rewritten before the user sees the result.

The [current design checkpoint](../design.md#user-directed-completion-time-checkpoint)
and current task/ledger state record that ordering. Progress remains **26/28
overall / Phase 2 12/14**; last completed **6.3**, pending **6.4/6.5**. No task
checkbox or ledger status changes. The next work is 6.4's completion measurement,
not repeating 6.3, reducing validation, doing another normal-budget timeout trial
or proceeding with a premature final gate.

Boundary assessment: the user reported **273K context usage** earlier and about
**100K** reorientation cost; no current platform headroom/percentage is available.
This session accumulated optimization/TDD, authority/lifetime/race, default
runtime/process, representative measurement and changed product-priority context.
The next workload is a bounded completion measurement: preserve/hash the actual
workload and sources, use current optimized default worker/HTTP/real tools with
both parent/inner deadlines extended only in a diagnostic copy, establish final
outcome and both-pass completion, cleanup, then report time and wait. A fresh
session reduces the risk of carrying the obsolete ten-second optimization goal
or the unapproved one-pass suggestion into that work. Recoverability is strong:
current source/workload fingerprints, full normal-budget results, exact harnesses,
public contracts, preserved approval and explicit user checkpoint are durable.
Targeted Required context avoids whole historical evidence/profile reloads.

Build continuity: **`npm run build`** (`tsc --noEmit`), from the original approved
scope, remains unchanged. Final repository suite **`npm test -- --maxWorkers=1`**
remains 6.5's owner. Source/runtime behavior did not change after task 6.3's
18-file/258-test and build verification. Task 6.4's real measurement completed
as a harness but failed ready acceptance; all preservation/source/cleanup proof
remains as recorded under that task. No runtime tests are rerun solely for this
Markdown handoff. Focused publication verification is strict OpenSpec, diff,
source/harness/JSON integrity, Markdown file/anchor and task/ledger consistency.

The prior task-6.2 handoff is preserved completely under
[Superseded handoff](#superseded-task-62-handoff-before-completion-time-checkpoint),
with rebased links and historical markers. Its original source SHA-256 is
recorded there. The new handoff is written to a temporary sibling, checked for
progress/branch/build/contracts/references, then replaces it as the single active
incomplete Phase 2 handoff. No phase/final completion is claimed.

Publication verified: **40 archived handoff links / 32 current handoff links**
resolve to existing files and anchors; the complete rebased historical content
and original handoff SHA-256 are retained. The temporary sibling was verified,
then atomically replaced `handoff.md`; it no longer exists. Exactly one current
incomplete Phase 2 marker remains in the handoff. All **224** production hashes
and the task 6.4 harness fingerprint still match; all six task 6.4 JSON artifacts
parse. Tasks remain **26 checked / two pending** and project/local status counts
remain **55 Closed / three Deferred / four In progress / two Open** and **two
Closed / one In progress**. `openspec validate render-readiness-timeout --strict`
and `git diff --check` pass (exit 0). No runtime tests/build/profile were run for
this planning-only handoff, and no production source or preserved project was
modified by it.

## Task 6.4 — measurement attempted, acceptance failed

The user chose **continue with 6.4** after task 6.3 and the context/quota
checkpoint. Classification: **verification**; selected completion level:
**runtime capability verification**, **not complete**. This checks the real
default HTTP/runtime/tools/worker path rather than implementing new behavior.
No artificial RED: the actual HTTP outcomes, normal-policy assertions, source
fingerprints and complete workload preservation guard the public effect if the
classification is wrong. No production source changed in this task.

**Result: zero successful-ready responses. Task 6.4 remains unchecked; progress
stays 26/28 overall / Phase 2 12/14.** Three instrumented and three telemetry-
disabled sequential attempts all returned HTTP 200 / blocked with typed
15-second timeouts. This neither satisfies three successful-ready samples nor
the under-ten-second target. ICL-1/PIL-62 remains In progress with no waiver or
deferral. Task 6.5 has not started; no new optimization is selected or attempted.

### Preservation, identities and runtime method

The historical task 5.1/6.1 `/tmp` snapshots no longer existed. The live project
`/mnt/e/Video_Projects/story-of-jesus` remained accessible and matched the durable
`preservation-baseline.json` completely: **404 files / 169,192,064 bytes**, no
changed/missing/extra files. Only after that full SHA-256 verification, copied it
to a new recovered snapshot and independently verified every member again:
`/tmp/readiness-task64-4r9y8qj8/snapshot/story-of-jesus`.
The harness created another fresh disposable copy at
`/tmp/readiness-task64-4r9y8qj8/run/workspace/story-of-jesus`, verifying all bytes
before constructing a server. No server was started on live storage.

Before/after evidence: [live baseline check](profiles/task-64/before-preservation.json),
[recovered snapshot](profiles/task-64/snapshot-verification.json),
[full post-run preservation/source audit](profiles/task-64/preservation.json).
All three trees still contain the same **404 files**, unchanged and without
extras. All **224 production source files** match their pre-measurement hashes;
the tracked source diff fingerprint also matches before/after. Detailed
[source hashes](profiles/task-64/source-manifest.json) distinguish the uncommitted
task 6.3 implementation from HEAD `0c80bb4b1782e2ddb3feecd95a95749e5685a50a`.
The report records its exact tracked source diff SHA-256 and the summary records
the harness/source-manifest hashes. No content regeneration/import/approval,
provider call, render start, journal repair or source/budget edit occurred.

Authoritative byte-preserved workload, also retained in the [summary](profiles/task-64/summary.json):
- Project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`; task
  `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`.
- Package `story-of-jesus-devotional` v1,
  `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`;
  current recorded approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`,
  bound to that exact version/hash. These are persisted identities; no timeout
  response is claimed to have established current executable authority.
- **119 members / 18 audio tracks / two captions / 38 previews / 320943 ms**;
  numeric decision document **2,722,860 bytes / 11 history events**;
  eleven narration journals **20,449,278 bytes** plus one **14,608-byte** timeline
  journal. Complete baseline hash equality establishes the same workload.

`curl --max-time 3 -sS http://127.0.0.1:5174/api/health` returned **exit 7,
connection refused**, both in and outside the sandbox. Actual backend revision
and live-9p HTTP performance remain unavailable. No replacement live backend
was launched to remove this limitation.

Executed outside sandbox for the known loopback/child-process requirements:

```bash
NODE_ENV=test node --import tsx openspec/changes/render-readiness-timeout/evidence/measure-task64-readiness.mts /tmp/readiness-task64-4r9y8qj8/run /tmp/readiness-task64-4r9y8qj8/snapshot/story-of-jesus > /tmp/readiness-task64-measurement.log 2>&1
```

→ **exit 0 for the measurement/cleanup harness; successful-ready acceptance
failed**. No harness retry or raised-budget run. The [new normal-budget harness](measure-task64-readiness.mts)
imports current default backend startup/server directly. It asserts production
constants **15,000 ms inspection / 5,000 ms discovery**, supplies only the existing
workspace root plus optional observation callback, and uses the default read-only
worker, trusted configuration, real tools and independent domain validators.
Only GET preflight and health routes execute. A 25-second client observation
ceiling never extends the runtime deadline; the disconnect trial aborts at two
seconds. Actual diagnostic cleanup has a separate finite observation ceiling.
No task 6.1 120-second diagnostic source copy is used.

Environment: Node **v22.19.0**, WSL2 kernel
**6.6.87.2-microsoft-standard-WSL2**, warm ext4 disposable copy. Hashing/copying
warms file pages; no cold-cache or live-9p claim. The first instrumented sample is
the first preflight on that copy. Subsequent samples use fresh worker graphs;
the telemetry-disabled comparison restarts the server against the same unchanged
copy, with health probes in both sessions. OS/module/tool cache conditions and
ordering can affect timing. Real discovery returns HyperFrames **0.7.26**, managed
Chrome **131.0.6778.85**, FFmpeg/FFprobe **4.4.2**; disk passes the unchanged
**1 GiB** threshold. No download/provider/model/configuration change.

### Latency and instrumentation result

Every sample below is **HTTP 200 / blocked / inspection-timeout**, effective
runtime budget **15,000 ms**, with read-only retry guidance. These are timeout
**response latencies**, not successful-ready latency or full graph durations:

| Mode | Three sequential samples (ms) | Min / median / max (ms) | Ready |
|---|---|---|---|
| Instrumented | 15010.431 / 15001.098 / 15000.873 | 15000.873 / 15001.098 / 15010.431 | 0/3 |
| Parent telemetry disabled | 15002.488 / 15001.270 / 15001.601 | 15001.270 / 15001.601 / 15002.488 | 0/3 |

**Successful-ready min/median/max: unavailable. Instrumentation overhead:
unquantifiable from these censored attempts, not zero.** Turning off the optional
parent observer and diagnostic relay still times out. Required worker progress
tracking remains part of default runtime in both modes; this comparison does not
remove its intrinsic cost or isolate exclusive worker CPU. Recorded
`process.cpuUsage` fields are not used as worker CPU-profile attribution.

All three instrumented attempts **start two member validations and two timeline
validations** and reach **12 compact numeric reads / 24 source reads / 24 document
loads**. Only the first package/timeline validation settles successfully; the
second is unfinished at expiry. First package readiness takes **7,772 / 8,151 /
8,223 ms**, and first timeline validation **4,043 / 4,343 / 4,083 ms**. Current
normal-budget results prove graph progress but not completion or a speedup ratio
against the previous 72-second, differently instrumented diagnostic run.

Reached activation checks are **316 / 312 / 315**, activation file reads
**5,214 / 5,139 / 5,200**. These counts are deadline-truncated, unlike the earlier
complete profile. Inclusive settled recovery span totals are **16.41 / 17.13 /
16.24 s** and numeric source span totals **22.56 / 23.52 / 23.10 s**: overlapping
concurrent spans **must not be summed or interpreted as exclusive CPU/I/O cost**.
One second-pass source-input read can still be active; other samples are inside
second-pass timeline validation. This identifies unfinished boundaries without
establishing the remaining root cause. Tools finish in roughly **9–1,051 ms**
individually, not at the operation ceiling.

Full responses, timed-out check names, counts, elapsed spans and actual cleanup
are durable in [measurement.json](profiles/task-64/measurement.json). Each new
request starts its own graph; source/member/document reads are repeated, and
there is no successful result to reuse. Preserved source plus task 6.3's fresh-
request/authority tests continue to exclude a completed-result cache. No smaller
fixture or mocked tool is substituted as representative acceptance.

### Admission, disconnect and actual cleanup

- Overlap contender returns HTTP 200 / `inspection-busy` in **1.540 ms**. Its
  diagnostic record contains **zero package/member/timeline/numeric/activation
  graph invocations**. Owner times out in **15002.287 ms** and its actual cleanup
  fulfills in **26.265 ms**, outstanding work empty. Contention and timeout are
  reported separately from successful-ready performance.
- Disconnect aborts the HTTP client at **2002.516 ms**. Worker/root/tool cleanup
  fulfills in **14.969 ms**, no outstanding work; cancelled work never publishes
  a ready response. The next fresh request is admitted and runs a new graph,
  timing out in **15001.601 ms** rather than returning busy or cached authority.
  That retry's actual cleanup is **18.438 ms**.
- The three instrumented samples' actual cleanup spans are **20.113 / 19.190 /
  20.514 ms**. Harness waits of ~**75 ms** include polling plus a 50 ms admission-
  continuation allowance and are not cleanup-duration claims. No uncancellable
  work remains in any instrumented record.
- Instrumented server close **0.978 ms**, telemetry-disabled close **0.436 ms**;
  both awaited the default shutdown/drain path and then independently confirmed
  listeners closed. Subsequent telemetry-disabled requests were admitted; final
  server close proves remaining actual settlement. Per-span cleanup durations
  are unavailable in that mode, not fabricated from a sleep.
- Maximum observed health round trip **16.010 ms** with diagnostics and
  **3.124 ms** without; in-process probes do not measure scheduling before their
  own start. Harness process exits **0**, both listeners closed, and every
  copied/live/source byte audit passes. Disposable snapshots/logs intentionally
  remain under `/tmp/readiness-task64-4r9y8qj8`; no repo-local runtime artifacts.

### Pause state and remaining decision

The measurement harness is complete, but the selected task acceptance is not.
**Do not check 6.4 or start 6.5 as though ready performance passed.** Preserve the
new snapshot and evidence. A fresh-session profile of the optimized worker,
including remaining synchronous work and actual I/O, is the suggested next
investigation; any longer diagnostic ceiling must again be explicit/finite and
must not change normal budgets. No bottleneck or broader optimization is selected
from these incomplete spans. Obtain the user's next scope decision before
extending the implementation/design or beginning another optimization cycle.

ICL-1/PIL-62 stays **In progress**, with failed normal-budget representative
acceptance, current authority/cleanup/preservation proof, and **6.4–6.5** remaining.
ICL-2/PIL-63 and ICL-3/PIL-64 stay **Closed**: no UI/configuration behavior changed,
and actual current worker/discovery/admission/disconnect cleanup still passes.
No new dependency/configuration obligation, blocker declaration, closure,
deferral or archive/index transition. Project **55 Closed / three Deferred /
four In progress / two Open**; local **two Closed / one In progress**.

Build decision remains **`npm run build`**; full repository suite remains
**`npm test -- --maxWorkers=1`**, owned by 6.5. Task 6.4 changed only the harness,
measurement/evidence and current planning/ledger state; all production source
hashes match task 6.3's verified source. No build/full-suite rerun is claimed for
these verification artifacts. Strict OpenSpec/diff and evidence consistency
checks accompany publication. No implementation-verified notice or verify/archive
recommendation is appropriate while representative successful readiness fails.

Publication checks: `openspec validate render-readiness-timeout --strict` and
`git diff --check` pass (exit 0). `openspec instructions apply --change
render-readiness-timeout --json` still reports **26 complete / two remaining**,
exactly 6.4/6.5 unchecked. A Python consistency audit verifies all six named
sequential samples are HTTP 200 / blocked with only 15,000 ms typed timeout/retry
issues, zero ready responses, all diagnostic work settled, both listeners closed,
harness/source-manifest hashes matching the summary, all six durable JSON
artifacts present, and unchanged project/local ledger status counts. This is
evidence integrity and honest pause-state verification, not acceptance success.

## Task 6.3

Classification: **behavior**. Completion level: **boundary implementation**;
tasks **6.4** (default-budget representative HTTP/real tools/worker acceptance)
and **6.5** (full repository/final closure) own the remaining runtime proof.
This implements the unchanged user-approved [three-part scope](../design.md#proposed-measured-optimization--task-62-approval-pending).
ICL-1/PIL-62 remains In progress. No new dependency/configuration, ledger status
transition, live mutation or render. This is not successful-ready latency proof.

### Resume and public RED

Resumed incomplete Phase 2 at 6.3, preserving the recorded per-task user
continue-or-handoff checkpoint. Correct branch, initial worktree clean; HEAD
`0c80bb4b1782e2ddb3feecd95a95749e5685a50a` commits the 6.1/6.2 artifacts which
the handoff described as uncommitted. Diff from its recorded
`5e32f9a8ead328f40b461174366eb2873c05049c` contains only those planning/profiling
artifacts, **no production source/tests**. All five durable CPU-profile hashes
match `profiles/task-61/cpu-summary.json`. Required current specs, approved
design, carried authority/launch/read-only worker contracts and subject-specific
ledger proof were cross-checked. The approved interface is unchanged.

Resume command:
`npm test -- tests/34_render-readiness-timeout/inspection-worker.test.ts tests/34_render-readiness-timeout/inspection-diagnostics.test.ts --maxWorkers=1`
→ **exit 0, two files / 11 tests passed** (7.96 s).

Coherent cycles, observed before each family's implementation, without removing
correct code or substituting application-module mocks:

- `npm test -- tests/34_render-readiness-timeout/preparation-reuse.test.ts --maxWorkers=1`
  → **two failed**. Equal fresh evidence hashed eight groups again (**16 rather
  than eight**); mutating returned group support corrupted subsequent validation.
  Implemented detached pure preparation and detached results.
- `npm test -- tests/34_render-readiness-timeout/scene-preparation.test.ts --maxWorkers=1`
  → **two failed**. Coverage and derived-caption validation each built four crop
  contexts rather than two for one boundary. Implemented one bound preparation
  per synchronous caller, including shared reference/binding/context preparation.
  Final tests extend this to **two refined boundaries**, four crop hashes per
  public call and eight after the next independent call.
- `npm test -- tests/34_render-readiness-timeout/journal-preparation.test.ts --maxWorkers=1`
  → **one failed / five passed**. Two fresh activation stamps validated the same
  terminal backup four times rather than once. Implemented exact Buffer-equal
  parsing/backup-validation reuse only inside live read-only inspection.
- Review uncovered an indexing regression for an extra stale pacing boundary.
  `npm test -- tests/34_render-readiness-timeout/scene-preparation.test.ts -t 'extra boundary' --maxWorkers=1`
  → **one failed / 12 unselected**, `Unknown scene boundary index`. Coverage now
  checks that the source boundary exists before selecting the prepared index,
  preserving typed validation issues instead of throwing.

Real crypto updates are wrapped for deterministic work observation; hashes and
filesystem reads/validation are never replaced. Ordinary tests make no latency
assertion. Later scenarios in each coherent family were already green and were
verified without manufacturing another RED.

### Delivered boundaries and acceptance-to-proof map

- `read-inspection-operation.ts`: module-private tokens plus semantic role keep
  **one current detached actual input/value per role**. Plain data use complete
  deep equality; Buffer inputs use detached `Buffer.from` plus `Buffer.equals`.
  Changed inputs replace the prior variant, thrown preparation never seeds an
  entry, and the retention predicate excludes pending journals. Pure preparation
  is separate from pass-local service-read promises. Fresh passes still discard
  all service reads. Abort clears/disables preparation immediately; finally does
  the same on settlement/failure, including inherited async descendants. Nested
  scopes construct independent stores. No caller-provided authority/cache key.
- `numeric-acoustic-references.ts`: original support/index preparation captures
  the complete input except caller-specific authorities, which every resolve
  evaluates independently. Plan/candidate evidence remain in the exact support
  tuple; the smaller original group-binding tuple intentionally excludes them.
  The unchanged canonical prefix/suffix and full group bytes still produce the
  original hashes. Per-entry hash memoization is limited to actual source group
  IDs. Resolver defaults and results are detached; no ready/blocked acceptance
  is retained or transferred between consumers.
- `speech-edge-contexts.ts`, `scene-acoustic-boundaries.ts`,
  `pacing-validation.ts`, `pacing-derived-timing.ts`: an internal prepared validator
  captures detached source/boundaries/evidence after portable shape validation.
  It resolves reference authority once, computes binding/contexts once, validates
  the complete envelope, then resolves indexed boundaries using the captured
  source. Its methods accept no replacement source/evidence or trusted-valid
  flag. Coverage and caption callers retain separate acceptance, confidence,
  crop, quiet-range, native insertion and combined speech-order checks.
  Standalone public validation/resolution constructs fresh preparation.
- `narration-activation.ts`: only live read-only inspection can retain the
  terminal status after complete journal/backup validation. Exact scope is project
  ID + resolved project root + transaction ID + validator policy + actual Buffer
  equality. No large parsed backup graph is retained. Directory listing, current
  journal reads, containment/symlink checks, before/after locks, staging and sorted
  current-byte activation hashing still execute. Pending/malformed/failing
  validation is never reused. Ordinary mutation/recovery keeps its full lease
  path and original validation.

| Acceptance | Executed public proof |
|---|---|
| Two fresh passes with reduced preparation, no completed cache | `inspection-authority-characterization.test.ts`: real package service/persistence/member inspector and production upstream/renderer adapters keep **two timeline/member passes**, eight group hashes per request (rather than hashing again in the second pass); a second request adds eight and an independent package read adds eight. Timeline and tool boundaries are controlled; no representative performance claim. |
| Exact original hashes/history semantics | Existing `binding-preparation.test.ts` retains **553-group** old hashes with/without phrase proof, Unicode/escaping/undefined/order semantics. `prepared-reference.test.ts` verifies selected-expression-local history replay, replacements/revocation and rehashed historical corruption. |
| Actual input and per-caller authority | `preparation-reuse.test.ts`: same-object source changes, order, groups, optional phrase proof, plan/candidate changes, independent authority sets, wrong binding/meaning, replaced variant, detached returned data, independent/nested projects/requests, late descendants and cancellation. Selection-only changes may reuse original group hashes but always reevaluate acceptance. |
| Source/document rereads and raw/envelope independence | `preparation-source-freshness.test.ts`: real default numeric runtime (synthetic PCM/recognition fixtures) observes **two source and two document reads per compact read, four each after a fresh pass**. Same-size actual decision-document, raw-word and persisted-envelope corruption rejects after valid preparation; restored bytes recover and reads preserve tampered evidence. |
| Scene corroboration and independent consumers | `scene-preparation.test.ts`: coverage and derived-caption callers each prepare four contexts once across **two refined boundaries**, independently on subsequent calls. Shape/hash/binding/reference/crop/confidence/quiet-range/source-order/source-word tampering blocks after prior success; standalone resolution revalidates and extra stale boundaries report issues. Existing acoustic/caption/numeric-scene suites retain thresholds and source ordering. |
| Terminal journals remain current and read-only | `journal-preparation.test.ts`: two fresh stamps perform **one** terminal backup validation; next inspection performs another, ordinary recovery still performs both. Corrupt/pending/project/lock/staging states block, normal recovery repairs, real committed/rolled-back transactions and deleted/new journals change stamps, same-size corrupt backup bytes reject, and a newly introduced outside-root symlink blocks despite earlier successful validation. |
| Launch, deadlines, admission, cleanup and preserved history | Existing 30-case launch freshness, authority races, worker/read-only preservation, discovery/HTTP disconnect/application shutdown, deadline/admission and canonical-tail suites are included in the affected selection below. No preflight preparation is passed to enqueue or immediate pre-command validation. |

### Verification and limitations

- Final focused command:
  `npm test -- tests/34_render-readiness-timeout/preparation-reuse.test.ts tests/34_render-readiness-timeout/journal-preparation.test.ts tests/34_render-readiness-timeout/scene-preparation.test.ts tests/34_render-readiness-timeout/inspection-authority-characterization.test.ts tests/33_narration-timeline-fix-and-loading-performance/binding-preparation.test.ts tests/33_narration-timeline-fix-and-loading-performance/prepared-reference.test.ts --maxWorkers=1`
  → **exit 0, six files / 54 tests passed**, 6.60 s, including the final source
  guard, bounded group map and ordinary-recovery assertions.
- `npm test -- tests/34_render-readiness-timeout/preparation-source-freshness.test.ts --maxWorkers=1`
  → **exit 0, one file / four tests passed**, 53.96 s.
- `npm run build` → **exit 0**, `tsc --noEmit`, after fixture-only typing fixes
  (crypto observation accepts unknown, model fixture uses the pinned literal type).
- The initial multi-boundary fixture retained unrelated old timeline spans; full
  coverage correctly rejected it. The fixture now constructs exact source/pause
  placements and cue ownership. Initial raw-tamper selection assumed punctuation-
  free `12`; it now selects the actual numeric source word. These fixture failures
  are not claimed as missing production behavior or environmental failures.
- Initial affected sandbox run: **seven files failed / 152 passed / one skipped;
  14 failed / 2,053 passed / two opt-in skipped**, 271.38 s. Failures were six
  producer empty-stdout JSON parses, five loopback/application startup EPERM,
  acoustic child-output timeout and two discovery-output assertions. Exact cases
  were inspected; the required outside-sandbox retry is recorded below. No tool
  timeout/output assertion or product policy was relaxed.

### Final task verification and integration state

The outside-sandbox affected retry used:

```bash
npm test -- tests/10_storyboard-renderer-output tests/13_production-narration-timeline tests/15_render-package-handoff-lifecycle tests/29_add-natural-scene-pauses tests/30_improve-caption-boundary-reconciliation tests/31_reconcile-anchored-caption-spans tests/32_resolve-numeric-acoustic-references tests/33_narration-timeline-fix-and-loading-performance tests/34_render-readiness-timeout --maxWorkers=1
```

→ **exit 1, 2,071 passed / one failed / two opt-in skipped** across **159 passing /
one failing / one skipped files**, 388.91 s. All 14 sandbox-specific failures
cleared, including real producer output, loopback and application shutdown.
The only failure was the extra-boundary RED above: this run began before the
final source guard and had already loaded the old validator. It is superseded
for that changed surface by the fresh final-source selection below; it is **not**
a clean full-affected or repository gate. It also verifies all **140 mounted
package-refresh cases**. No UI contract changed.

Fresh final-source regression command, outside sandbox for disposable loopback
and real child/process cleanup:

```bash
npm test -- tests/34_render-readiness-timeout/preparation-reuse.test.ts tests/34_render-readiness-timeout/preparation-source-freshness.test.ts tests/34_render-readiness-timeout/journal-preparation.test.ts tests/34_render-readiness-timeout/scene-preparation.test.ts tests/34_render-readiness-timeout/inspection-authority-characterization.test.ts tests/34_render-readiness-timeout/launch-freshness.test.ts tests/34_render-readiness-timeout/inspection-worker.test.ts tests/34_render-readiness-timeout/default-inspection-wiring.test.ts tests/34_render-readiness-timeout/inspection-deadline.test.ts tests/34_render-readiness-timeout/inspection-admission.test.ts tests/34_render-readiness-timeout/discovery-cleanup.test.ts tests/29_add-natural-scene-pauses/pacing-coverage.test.ts tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/32_resolve-numeric-acoustic-references/numeric-scene-boundaries.test.ts tests/33_narration-timeline-fix-and-loading-performance/binding-preparation.test.ts tests/33_narration-timeline-fix-and-loading-performance/prepared-reference.test.ts --maxWorkers=1
```

→ **exit 0, 18 files / 258 tests passed**, 62.58 s. This includes all **32**
canonical-tail/placement cases, **30** launch-freshness cases, **11** default
HTTP/worker/application-signal cases, **seven** worker preservation/deadline cases,
**12** real-child discovery cases, **23** deadline and **ten** admission cases,
**21** pacing coverage and all new preparation/tamper/source-read cases.
All tests use disposable roots; HTTP abort/application SIGTERM/SIGINT actually
settle workers/children. No new app listener or repo-local generated runtime
artifact remains. Supplemental logs are `/tmp/readiness-63-{final-regressions,
final-focused,source-green,regressions-unsandboxed,build}.log`; durable proof is
the commands/results/scenario map here, not those temporary paths.

Final `npm run build` → **exit 0** (`tsc --noEmit`),
`openspec validate render-readiness-timeout --strict` → **exit 0**, and
`git diff --check` → **exit 0**. Source review confirms normal budget constants,
member/WAV hashing, numeric source/document readers, independent raw/envelope
readers, package/approval barriers and enqueue/pre-command guards are unchanged.
The new cross-module exports are internal `reuseInspectionPreparation`,
`prepareSpeechEdgeContexts` and `prepareSceneAcousticValidation`; none is added to
`src/index.ts`/`src/timeline/index.ts`, DTOs or route/command registration. Their
actual source/lifetime contracts match the approved sketches. No public bypass,
persisted identity/format, provider/model, credential, binary, port, feature flag
or env setting was introduced. Existing Node >=22 supplies `node:util` equality.
No declared blocked-by change, consumed capability newly left unexposed or new
configuration obligation.

Ledger delta: **ICL-1/PIL-62 remains In progress**, with task 6.3's deterministic
work/authority proof and exact **6.4–6.5** runtime/performance/final owners.
**ICL-2/PIL-63 remains Closed**: unchanged UI plus 140 mounted saved-action/race
cases. **ICL-3/PIL-64 remains Closed**: unchanged tools/configuration/protocol,
current real-worker/deadline/child/HTTP/signal cleanup and read-only preservation
pass. No subject-specific unmet obligation was revealed; no reopen, closure,
deferral, index or archive transition. Reciprocal project/local records agree:
**64 unique PIL IDs**, **55 Closed / three Deferred / four In progress / two
Open**; local **two Closed / one In progress**. Other acoustic/Deferred owners
are unchanged.

Task **6.3 complete**, **26/28 overall / Phase 2 12/14**. Next **6.4**.
Stop at the recorded user per-task continue-or-handoff checkpoint; no task 6.4
measurement has started. Build remains `npm run build`; final repository suite
remains `npm test -- --maxWorkers=1` for **6.5**. This is a verified task boundary,
not a completed-section/phase handoff or an implementation-verified notice.

Final repository suite,
representative normal-budget measurement, current live/snapshot preservation
resweep and full integration closure remain **6.4–6.5**. The normal inspection
budget is still **15,000 ms**, discovery **min(5,000 ms, remaining)**. No live or
retained snapshot content was touched and no live final render was started.

## Performance follow-up plan and handoff

On 2026-11-06, after the failed Section 5 final acceptance gate, the user asked
whether to use a fresh session and whether a handoff in the existing change
was sufficient. Agreed to keep this original requirement in the same change,
update tasks/design/ledger and prepare a fresh-session handoff. The user then
authorized **“ok, update what you need”**. No separate OpenSpec proposal, new
implementation, profile, live mutation or render was requested or performed.

Classification: **mechanical** artifact/state update; completion **not
runtime-facing**. No behavior RED or runtime regression rerun: only planning,
current ownership, evidence and handoff Markdown changed since task 5.4.
The relevant checks are strict OpenSpec, task/phase/count consistency,
source-hash continuity, ledger links/statuses, Markdown anchors and predecessor
preservation. If this classification were wrong, those checks and source-hash
comparison would expose an accidental runtime change; no new tests were added.

Extended the current Phase 2 to **Sections 4–6 / 14 tasks**, total **six sections /
28 tasks**, **23 checked / five pending**. Kept all original 23 completed task
semantics/checks and proof. Section 6 is explicit about the unresolved original
performance goal: 6.1 actual-worker profiling on a verified disposable copy;
6.2 measured approach/interface approval; 6.3 public TDD optimization; 6.4 at
least three fresh representative successful-ready default HTTP measurements,
under normal budgets with min/median/max and instrumentation/storage conditions;
6.5 final regressions/build/preservation/docs/public-surface/ledger gate.

Proposal/design now state that bounded timeout/cleanup and duplicate-work/UI
improvements exist but do not solve representative readiness completion.
Diagnostic-only longer **finite** observation may be used on a disposable copy,
with exact nested deadline/worker CPU/cleanup ownership checked before running.
Normal inspection/discovery remain **15,000 / at most 5,000 ms**. No completed
cache, relaxed authority, journal deletion/compaction, source/media rewrite,
new operator config or live final render is introduced. No further optimization
is preselected: numeric and journal costs remain candidates until profiling.
Task 6.2 retains the concrete user approval checkpoint before behavior edits.

The user authorized this scope/plan continuation and preparation, not a specific
future optimization. Per-task continue-or-handoff decisions remain binding.
Phase 2 stays incomplete, with the same test directory and `npm run build` /
`npm test -- --maxWorkers=1` decisions. The earlier `all_done`/23-of-23 state
and decision-pending wording in the failed gate are historical: new tasks are
pending and exact next task is **6.1**.

ICL-1/PIL-62 remains **In progress**, now assigned to **6.1–6.5** explicitly.
ICL-2/PIL-63 and ICL-3/PIL-64 stay Closed; no project index status/count or
archive transition. Project **55 Closed / 3 Deferred / 4 In progress / 2 Open**,
64 IDs; local **two Closed / one In progress**. Reopen a closed subject only
when future code changes invalidate its concrete proof. Other owners unchanged.

Boundary assessment: the prior session loaded substantial backend/frontend
implementation, measurements and full audit/test evidence. Remaining work needs
fresh worker-CPU reasoning and a measured optimization decision. No numerical
context meter is available. Handoff risk is reduced by exact workload hashes,
persisted reports, source/contract references, ownership, commands and five
explicit tasks; unresolved tacit algorithm choices were not invented. Fresh
context is recommended and user-authorized.

Existing current snapshot and measured-copy directories were read-only checked
as present at handoff preparation. Prior post-suite full-tree checks remain
the last byte-verification evidence; the next session must reverify before
profiling. Original temporary snapshots had disappeared and exact recapture
was authorized earlier. Do not assume `/tmp` durability or silently recapture
different bytes. No full-tree hash repeat or live/backend operation was needed
for these artifact-only edits.

The complete previous Section 4 handoff is retained under
[historical predecessor](#superseded-section-4-handoff-before-performance-follow-up),
with historical markers and links rebased from change root to evidence base.
Reversing just those transformations reproduces its complete original bytes:
SHA-256 `3eb94ac7a1619581dfe5b9dd7d6bb2fd1e09da24393649f1942a51d1bd3d17d5`.
Supplemental original copy `/tmp/readiness-before-performance-follow-up-handoff.md`.
Publish the temporary sibling handoff only after count/link/ownership/command
checks pass, then repeat them against the single current handoff. No completed-
phase handoff or Implementation verified notice is permitted by these changes.

Focused artifact verification: `openspec validate render-readiness-timeout
--strict` and `git diff --check` pass. `openspec instructions apply --change
render-readiness-timeout --json` now reports **ready / 23 complete / five
remaining**, next **6.1**. `python3 /tmp/audit-readiness-follow-up.py
openspec/changes/render-readiness-timeout/handoff.md.next` passes: **135 scoped
links/anchors**, six sections / 28 tasks / five pending, all original 23 task
descriptions/check states preserved, Phase 2 9/14, 64 consistent project records
and reciprocal ICL statuses, all **37 source hashes unchanged**, and predecessor
reverse-transform SHA-256 equality. Publish with atomic sibling replacement,
then rerun the same audit against `handoff.md`; runtime regressions/build remain
the executed unchanged-source 5.3 proof, not a new handoff-time gate.

Publication completed: sibling atomically replaced `handoff.md`; rerun against
the published file passed the same **135 links**, counts, reciprocal ledgers,
37 source hashes and predecessor recovery check. Strict OpenSpec and diff
checks pass. The temporary sibling no longer exists; exactly one current
incomplete-Phase-2 marker remains, next **6.1**. Stop for the fresh session.

## Task 5.4

User selected **continue** after task 5.3. Classification: **verification**;
completion level **not runtime-facing** (whole-change surface/configuration/
closure audit). No RED: no source/test behavior is changed. If classification
were wrong, the executed default-startup/HTTP/client/browser proof, current
full regressions/build, source inventory and reciprocal ledger/link audit would
expose missing reachability or unsupported closure. No new dependency or
material interface is introduced. Approved Phase 2 scope remains Sections 4–5.

### Whole-change public-surface sweep

Reconstructed the complete surface set from proposal/design, all three delta
specs, shipped shell/package/renderer/numeric contracts, tasks/current handoff,
Phase 1 public-surface sweep, Phase 2 4.2–4.5 proof and current diff/history
against `01ba5399aee7c3cf8a4ec0cf86ed3ca6ab6fe1c9`. This includes **37 changed
source files**, not merely this session's documentation changes.
[Current source hashes and complete literal inventory](profiles/final-surface-audit.json).
The existing [complete backend contracts](phase-1.md#phase-1-public-surface-sweep)
were cross-checked against current code and remain binding; the current frontend
extensions and conventions follow below.

| Surface re-read | Current contract / subject-specific proof |
|---|---|
| `src/backend/start.ts:454`, `src/render/production-render-runtime.ts:156`, production inspection factory/readers/worker/executor | Trusted serializable workspace/repository/environment/pacing/speech-edge/disk configuration installs the default read-only worker. No HTTP-supplied filesystem config or backend startup/provider construction inside workers. Phase 1 default-wiring/worker proof, current 322-case change suite and task 5.1 real default HTTP/cleanup measurement. |
| `src/backend/server.ts:138`, `:160`, `:680`, `:711`; startup SIGTERM/SIGINT | Fastify preClose drains renderer/workflow reads; socket abort listeners are disposed. Direct and aggregate render GETs plus additive narrow workflow GET propagate cancellation. Default startup/HTTP/client/signal tests and task 5.1 cleanup pass. |
| `src/render/render-inspection.ts:18`, `node-tool-discovery.ts:5`, production tool adapters | 15,000 ms response budget; discovery min(5,000 ms, remaining), kill/reap on close, parent-owned processes. Worker stop/exit and uncancellable parent work own actual settlement. No render/output timeout policy change. Current discovery/deadline/admission tests and measured tool versions/cleanup. |
| Renderer service, package service/input/upstream, shared operation scope, approval/timeline/numeric/speech/activation readers | Private service-instance keys reuse equivalent work only during one pass. Two fresh domain passes, actual bytes/source/document rereads, independent raw/envelope acceptance, activation stamps and exact approval remain. Fresh enqueue and immediate pre-command reads are outside preflight reuse. Current authority/30-case launch/numeric/timeline/package regressions plus [launch proof](phase-1.md#task-26). |
| `src/production-workflow/production-workflow-service.ts:51`, `:93`, bounded reads, auxiliary factory/read worker | Workflow resources use state/value, render children state/data. Narrow read contains package/task evidence and render siblings, no request-preparation/quality/dashboard dependency. Full workflow remains independently bounded and domain-only for inspection, never render authority. Auxiliary workers inspect durable data without repair/preparation/tools/assessment execution. Current workflow/partial-client/default-startup tests. |
| `src/backend/workflow-projection.ts:176` | Canonical dashboard semantics retained: known absence versus transient failure does not hide explicit stale domain evidence. Projection regressions and actual before/after browser projection match. |
| `src/shared/shell-contracts.ts:714`, `:1012`; `src/frontend/api-client.ts:208`, `:387` | Distinct `ShellProductionPackageReadinessDto`; `readProductionPackageReadiness(projectId, packageTaskId?, {signal?}?)` encodes scope and reaches registered `GET /api/projects/:projectId/production-workflow/package-readiness`. Direct/stage client reads also accept optional signal. Existing endpoints remain. Current route/client suites and actual browser narrow GETs. |
| `src/frontend/use-package-action.ts:39`, `:89`; `App.tsx:160`, `:2008`, `:3340`; app reducer | Saved-action acknowledgment precedes independently owned narrow readiness/dashboard reads. Shared stage/dashboard generations, navigation/package/task scope, pending-mutation and post-settlement-read guards reject old authority. Retry is one narrow GET; saved/retained evidence never grants Start. Flat ApprovalRecord has no projectId; route/workflow/preflight provide scope. Current 140 mounted cases and [actual 11-check browser proof](task-45-runtime-smoke-report.json). |
| Package evidence panel, lifecycle presentation, App controls and styles | Freshness labels preserve readable preview/readiness/approval. Inspection-only retry supports initial/reopened failure without fabricated saved feedback. Genuine domain recovery remains; missing/busy/check failures cannot enable Start. Exact task/tab survive dashboard completion; scoped wrapping works at 390px. Current mounted tests and task 4.5 browser. |
| `README.md`, `docs/render-package.md` | First-use tools/mount/access/disk setup, effective budgets, named failure/read-only retry and safe diagnostics are findable. Target miss is explicit. Task 5.2's 53 subject tests / 22-link audit and current full regression pass. |

Complete new frontend value sets, checked against current source:
- `PackageActionState.kind`: **import | approve | inspect**; phase:
  **mutating | checking | refreshed | refresh-failed**.
- `PackageRefreshOutcome.status`: **success | failed | superseded**;
  `PackageMutationOutcome.status`: **saved | domain-failed | superseded**.
- `PackageEvidenceFreshness`: **current | checking | unavailable | prior**;
  presentation `readinessInspection`: **checking | unavailable** (optional).
- Internal owner readStatus: **idle | checking | success | failed**. It is not
  persisted or exposed over HTTP; readiness failure retains partial evidence,
  superseded work publishes nothing, dashboard outcome cannot authorize Start.
- All **25** reducer action literals (including the three package actions)
  are captured in the inventory, not just the new cases. Their publication
  still requires project/task and request-generation ownership.

Backend literal inventory cross-check retains all **45 render issue codes**,
all **ten attempt statuses**, active subset, severities, tool availability,
five inspection tools, four inspection-failure codes, six shell unavailable
codes, resource states, diagnostic event/outcome, discovery failure reason and
worker message/auxiliary discriminants. Full sets are in the linked inventory
and Phase 1 contract section. `ProductionWorkflowResource.code` remains an
open string, not an exhaustive inspection enum. Preflight stays ready/blocked;
unavailable/busy/timeout never becomes a ready or missing-package verdict.
Optional internal package evidence is omitted when unvalidated; direct public
preflight strips it. No persisted package/approval schema migration.

Still-binding conventions future work could violate despite a clean build:
keep worker inspection provider-free and strictly read-only, do not replace
actual validation with claimed hash/revision keys, keep raw/envelope acceptance
independent, keep admission until actual settlement, and never extend a saved
UI result/preflight scope over mutation or command-launch boundaries. Preserve
initial/reopened retry as inspection only. Normal startup/read recovery remains
outside terminable workers, so profiling preserved live storage cannot start a
replacement backend without a separate preservation decision.

### Design, dependency and configuration resweep

Decisions 1–5 and measured implementation selection still match the code.
Approved elaborations already recorded in Phase 1 remain: existing blocked
preflight rather than a new top-level status, optional separately validated
domain evidence, shared workflow deadline/read-only auxiliaries, domain-only
full workflow and canonical absence precedence. Phase 2 adds inspection-only
retry and stricter flat-approval/current-authority/read-generation handling
within the approved seams; no new mutation identity metadata was necessary.
**Material shortfall:** minimal graph reuse plus worker isolation has not
demonstrated representative successful readiness. No authority weakening,
completed cache or budget extension was substituted for that acceptance.

No formal blocked-by change. Consumed shipped package read/state/version/
candidate/import/readiness/approval/execution, current numeric authority,
timeline, handoff selection/status/import/rerun and renderer status/log/output/
launch boundaries remain independently reachable; no relevant consumed
capability was newly left unexposed. Public root command/export registries,
package/lockfile, provider/configuration schema, `.env.example`, start/stop
scripts, deployment and migration surfaces have no change against baseline.
Existing discovered-project and canonical dashboard paths remain intact.

PIL-15/17/60/61 remain indexed Closed for their historical runtime/lifecycle/
numeric/discovery scope. Historical numeric/discovery links into the former
active change resolve by schema fallback to
`archive/2026-11-03-narration-timeline-fix-and-loading-performance`; its final
audit explicitly retained residual authoritative-read cost and no latency SLA.
Current renderer/package/numeric/discovery regressions preserve those contracts.
No historical closure is repurposed as this workload's successful-ready proof.
Other acoustic PIL-45–49 and Deferred PIL-6/36/37 are independently owned and
remain unchanged; this change does not consume their unimplemented capability.

| External requirement | Verified behavior and discoverable setup |
|---|---|
| Node >=22, tsx, trusted repository/workspace roots | Default real-worker and startup tests pass; failed worker/loader/read dependencies become named non-ready checks. `.nvmrc`, package scripts, README setup and render guide cover installation/access. |
| Repository HyperFrames 0.7.26 | Task 5.1 real default discovery succeeds. Missing/invalid pinned installation returns tool-unavailable without global fallback; current tool tests pass. README → render guide first-use commands and npm ci. |
| Managed Chrome or existing CHROME_PATH/CHROME_BIN | Task 5.1 resolves managed 131.0.6778.85; browser unavailable and bounded discovery failure have actionable messages. Guide documents executable/version/backend environment/restart checks. No new setting. |
| FFmpeg/FFprobe on backend PATH | Task 5.1 detects both 4.4.2; missing/rejected probes and process cleanup pass current tests. Guide documents both binaries and PATH/restart. |
| Readable current source/package/journal files, writable project/attempt storage and >=1 GiB free | Current storage/error/domain/tamper tests and task 5.1 default disk check pass; 404-file live/snapshot preservation passes. Guide distinguishes unavailable mounts/access from low space. |
| Existing speech-edge/pacing/environment config | Trusted serializable values retained; no executable provider override in worker config. Current numeric/timeline/raw/envelope/cached evidence/missing-runtime regressions pass. Existing narration setup/recovery remains owner; no provider/model/download is introduced. |

No new credential, env key, provider/model, binary, port, storage service or
optional dependency. Linux cleanup proof is not a Windows process-tree claim.
Eight opt-in encoder/creative tests remain explicitly unrun as recorded in
5.3; no live render is a prerequisite or substitute for this audit.

### Subject-specific closure checklist

| Record | Implemented / reachable / verified | Configuration-safe / dependency-complete / current proof | Decision |
|---|---|---|---|
| ICL-1 / PIL-62 | Authority, bounded default runtime and launch guards pass; **representative successful-ready proof fails to exist** | Current tools/setup and consumer reachability pass; task 5.1 still times out on preserved workload | **In progress**, failed performance acceptance, no deferral |
| ICL-2 / PIL-63 | Current hook/reducer/App/client/route/default startup reach import/approval acknowledgment, failure, cleanup, retry and matching ready through mounted and real browser paths | No new config; safe tool absence remains separately handled by ICL-3. 140 current mounted cases, all workflow regressions, build, 11 browser checks and exact selected-task/no-duplicate-side-effect evidence | **Closed** |
| ICL-3 / PIL-64 | Parent discovery kill/reap, strict worker/default lifecycle and deadlines installed/reachable; actual copied-workload cleanup settles | Current 12 discovery + 23 deadline + ten admission + four tool + four diagnostic checks, default worker/HTTP/signal tests, real detected tools, README/guide setup and task 5.1 preservation/cleanup | **Closed** |

PIL-63/64 full records move to the project archive with index/local status and
evidence links updated together. Project counts become **55 Closed / 3 Deferred /
4 In progress / 2 Open**, 64 unique IDs; change-local **two Closed / one In progress**.
No new record or unsupported Deferred transition. ICL-1 remains owned by this
change's final acceptance gate. Its exact next decision is whether to extend
this change's design/tasks with a measured performance follow-up; no further
optimization is authorized or implemented by merely completing an audit.

Task **5.4 complete as an audit**, **23/23 task checkboxes**, Phase 2 9/9 tasks;
this does **not** mean full implementation verified. Final completion is blocked
by ICL-1/PIL-62. No live/captured source bytes or production code changed.

## Final gate — acceptance remains open

**NOT PASSED: ICL-1/PIL-62 remains In progress.** The task list is exhausted,
but representative successful-ready latency is unproven: all three full reads
on the byte-identical captured workload returned ~15 s typed timeouts.
Actual live-backend revision/reachability remains unavailable. No timeout,
synthetic ready fixture, completed audit or checked task substitutes for that
acceptance. See [measurement](#task-51) and [closure checklist](#subject-specific-closure-checklist).

The immediately preceding `npm test -- --maxWorkers=1` (**3,355 passed / eight
opt-in skipped**) and `npm run build` (**exit 0**) from [5.3](#task-53) apply to
the unchanged final source/test tree. These checks are not repeated for
ledger/evidence-only edits. Whole-change surface/dependency/configuration audit
above is complete; its clean subsets do not override the failed final closure.
Strict OpenSpec/diff and reciprocal ledger/link validation follow publication.

No Implementation verified notice or completed-phase handoff is published.
Existing handoff is historical once CLI reports `all_done`; its instruction to
resume 5.1 must not override this audit/pause. A later all_done apply must audit
the whole change again and must not silently clear this performance obligation.
Do not recommend verification/archive as a fully completed implementation.
Next material decision: approve additional measured optimization scope/contract
and tasks, or explicitly revise acceptance/ownership with honest graceful
behavior and named scope. Current work does not waive or defer the target.

Publication verification: `openspec validate render-readiness-timeout --strict`
and `git diff --check` both **exit 0**. CLI apply reports **all_done / 23 checked**;
this is task state only. Python current index/record/local audit verifies all
**64 unique PIL IDs**, matching titles/status/location, no duplicate full
records, reciprocal ICL/PIL links and **93 scoped file/anchor links**. Project
counts **55 Closed / 3 Deferred / 4 In progress / 2 Open**; local **two Closed /
one In progress**. All **37 source hashes** match the audit inventory, confirming
no runtime edit since the passing suite/build. No final verified notice,
archive recommendation, new optimization or live render was published.

## Task 5.3

User selected **continue** after 5.2. Classification: **verification**;
completion level **not runtime-facing** (current repository regression/build
proof, not a new runtime capability). No RED or new test: runtime/source/test
behavior is unchanged. If classification were wrong, repository assertions,
the compiler, canonical-tail cases and baseline-byte comparison would expose
a changed contract or preservation error. Existing Phase 2 scope/interfaces,
`tests/34_render-readiness-timeout/` and build command remain unchanged.

Executed on branch `render-readiness-timeout`, HEAD `bc6c9b5` plus the 5.1
measurement/evidence and 5.2 documentation changes; no source/test edits during
this task. Reused recorded execution constraints: full suite runs outside the
sandbox for localhost, process signals and child-output capture. No opt-in
render/creative environment flag was enabled. Ordinary tests use disposable
projects; no live final render, import, approval or package authoring ran.

### Required regression and build proof

- `npm run build` → **exit 0**, `tsc --noEmit`; supplemental
  `/tmp/readiness-task53-build.log`.
- `npm test -- --maxWorkers=1` → **exit 0**, **427 files / 3,355 tests passed**,
  **six files / eight opt-in tests skipped**, 433 files / 3,363 total cases,
  **772.58 s**. Node v22.19.0 / Vitest 3.2.6, one worker. Supplemental
  `/tmp/readiness-task53-full.log`. No failure, retry, changed assertion or
  source correction. Nine previously recorded discovery-browser act warnings
  remain; the mounted package suite passes all 140 cases.
- `openspec validate render-readiness-timeout --strict` → **exit 0**;
  `git diff --check` → **exit 0** on final source/documentation state.

[Durable file-by-file result map](profiles/task-53-regressions.json) records
every executed/skipped test file and directory counts. The full run includes
the requested affected regressions, so no redundant focused rerun is needed:

| Subject | Current full-run proof |
|---|---|
| Change-local default runtime, route/client, inspection authority, deadlines, worker/discovery cleanup, admission, launch and mounted refresh | 11 files / **322 passed**, including 140 mounted UI cases |
| Original renderer | 11 files / **35 passed** |
| Package lifecycle | 22 files / **95 passed** |
| Complete local renderer/runtime | **58 passed**, one opt-in render skipped |
| Production narration/timeline | 27 files / **77 passed** |
| Natural pauses, pacing, reconciliation and placement | 26 files / **291 passed** |
| Numeric speech/acoustic reference authority | 25 files / **952 passed** |
| Earlier loading-performance/original evidence | 7 files / **35 passed** |
| Caption boundary and anchored-span regressions | **228 passed**, two opt-in span-render cases skipped |
| Render outputs/workflow presentation | 7 files / **67 passed** |

Other workflow, approval, persisted restart, shell/frontend, materialization,
source and recovery tests are included in the same repository result map.
This suite proves current regression behavior, not an uncapped representative
ready latency or external acoustic-model/encoder acceptance.

### Canonical-tail and preservation proof

`git diff 01ba539 -- src/render-package/pacing-package-placement.ts
tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts` is empty:
the existing canonical-tail fix and tests remain unchanged from this change's
baseline. The full suite passes **all 32** placement-inspector cases. Both
original and refined timelines accept canonical/nested placements and rounded
up/down final tails; shifted chunks/scenes/captions, nested overrun, too-short
package duration and root-clock mismatch remain rejected. No tolerance or
authority assertion was relaxed to improve readiness latency.

Post-suite Python inventory/byte-length/SHA-256 comparison against the complete
durable `preservation-baseline.json` passes **404 files / 169,192,064 bytes**
for each live project, recreated snapshot and measured copy, with **zero changed,
missing or additional files**. [Durable preservation report](profiles/task-53-preservation.json).
This includes current/historical package members, approval/task/source/audio/
caption/numeric/journal bytes, not merely the manifest. No application runtime
was launched on live storage. Git status has only the known docs/planning/
measurement files and these two new proof reports; no unexpected test-owned
repository project, PID or log artifact appeared.

### Explicit proof limitations and remaining closure

Eight opt-in cases remain unexecuted: representative real production sample
(one), real local render smoke (one), package creative smoke (two), image real
render (one), package execution browser (one), and anchored-span render (two).
No environment flag was enabled to turn the repository suite into a render
gate. The earlier task-4.5 browser smoke remains subject-specific evidence; it
does not replace these encoder/creative/model proofs. Real-browser Playwright
and model/provider acceptance are not newly claimed by `npm test`.

Actual backend at port 5174 was inaccessible in task 5.1; no running live
revision/performance proof is inferred. That task's same captured-workload
preflights all timed out at ~15 s. **Successful-ready under ten seconds remains
unproven**, independent of this clean regression/build result.

Ledger delta: subject-specific current regression/build/preservation proof
added to ICL-1/PIL-62, ICL-2/PIL-63 and ICL-3/PIL-64; all remain **In progress**.
Task 5.4 owns the final runtime/public-surface/dependency/configuration audit and
must retain representative ready-performance acceptance open until resolved
by executed proof or explicit artifact/ownership decision. No Closed/Deferred
transition or project index count change. Task **5.3 complete**, **22/23 overall ·
Phase 2 8/9**. Stop before 5.4 for the user's recorded per-task continuation
choice. This is the required task regression/build check, not a completed final
integration gate or whole-change completion notice.

## Task 5.2

User chose **continue** after task 5.1. Classification: **mechanical**,
completion level **not runtime-facing**. This updates findable setup/recovery
documentation only; no behavior RED because no runtime behavior changes.
If classification were wrong, the existing public tool/deadline/admission/
diagnostic suites and comparison with policy constants would expose a changed
contract. No new tests or production code were written.

Updated [README](../../../../../README.md) with immediate save/checking/read-only
retry guidance, effective budgets and links to detailed setup/diagnostics.
Updated [render guide](../../../../../docs/render-package.md) with:
- First-use Node, lockfile-pinned HyperFrames, managed/configured Chrome,
  FFmpeg/FFprobe and actual project mount/access/free-space checks; existing
  CHROME_PATH/CHROME_BIN and backend PATH/restart guidance. No new env setting,
  credential, provider, model, port or runtime dependency.
- 15,000 ms renderer/shared workflow budget, per-command min(5,000 ms,
  remaining), admission through actual cleanup, independent projects, no
  completed cache, and unchanged rendering/output-inspection policies.
- Busy/timeout/check-failed/cancelled and genuine domain-blocker recovery,
  saved-action versus current readiness, initial/reopened read-only retry,
  independent prior outputs and current matching Start guards.
- A single controlled existing-backend GET, safe opt-in diagnostic sink on a
  disposable copy, request/span/count/cancellation/settlement interpretation,
  tool/storage setup and the exact task-5.1 measurement limitations. The
  successful-ready target remains open; no timeout is called a speedup.

Reviewed source policy in `render-inspection.ts`, `node-tool-discovery.ts`,
`production-render-tool-adapters.ts`, `bounded-workflow-reads.ts`, current
startup injection, shared issue fields, package-action handling, package/Node
metadata and existing tool/diagnostic tests. Task 5.1's real default-runtime
discovery confirms installed versions/paths and disk threshold; it is not
repeated as a new live-project smoke. The new commands do not instruct live
mutations or a render for readiness diagnosis. Existing optional render/creative
smokes remain clearly separate and were not run for this documentation task.

Verification command:

```bash
npm test -- tests/17_complete-local-render-runtime/production-render-tool-adapters.test.ts tests/34_render-readiness-timeout/discovery-cleanup.test.ts tests/34_render-readiness-timeout/inspection-deadline.test.ts tests/34_render-readiness-timeout/inspection-admission.test.ts tests/34_render-readiness-timeout/inspection-diagnostics.test.ts --maxWorkers=1
```

Initial sandbox result: 51 passed / two discovery-output assertions failed:
expected child stdout/stderr arrived empty; excessive child output timed out
instead of reaching the output cap. No source/test changes were made. One
approved rerun of the same command outside the sandbox passed **exit 0,
5 files / 53 tests**, **1.96 s**, including all 12 real-child discovery cases.
This isolates the sandbox capture restriction; it does not waive a product
failure. Supplemental logs: `/tmp/readiness-task52-doc-contracts.log` and
`/tmp/readiness-task52-doc-contracts-unsandboxed.log`.

Acceptance-to-proof map: tool prerequisites and actionable missing/bad/disk
checks → four production-tool tests; 15-second named failure/cancellation →
23 deadline tests; five-second/remaining/kill/reap → 12 discovery tests;
busy/no cache/settlement → ten admission tests; safe spans/counts → four
diagnostics tests. Frontend retry/save/current-authority instructions reuse
the executed 4.2–4.5 proof and current task-5.1 resume rerun, without claiming
a new browser smoke. Python Markdown file/heading/anchor validation passed
**22 local links** across README and render guide. `openspec validate
render-readiness-timeout --strict` and `git diff --check` both **exit 0**.
No build rerun for documentation-only changes; `npm run build` and repository
regressions remain task 5.3/final-gate obligations.

Ledger delta: **ICL-3/PIL-64 remains In progress**, now with effective-budget,
setup/recovery/diagnostic documentation proven against existing public tests;
5.3–5.4 own final first-use/configuration/preservation audit. No Closed/Deferred
transition, new integration obligation or formal blocked-by change. ICL-1's
representative successful-ready acceptance remains open. Task **5.2 complete**,
**21/23 overall · Phase 2 7/9**. Stop before 5.3 for the recorded per-task
continuation choice. No phase/final gate or implementation-complete claim.

## Task 5.1

Classification: **verification**; completion level **not runtime-facing**
(measurement of the existing default runtime, not a new successful-ready
capability). No behavior RED: no runtime policy or implementation changed.
If classification were wrong, real HTTP outcomes, admission/cleanup telemetry
and full-tree byte comparisons would expose changed effects. The relevant
scenario is renderer “Actual workload demonstrates latency and authority”,
with separate deadline, overlap and abandoned-inspection measurements.

### Resume, recovery and method

Resumed incomplete Phase 2, approved Sections 4–5/interfaces and per-task
continuation checkpoints unchanged. Clean branch `render-readiness-timeout`,
HEAD `bc6c9b5325d07d33a85a3735b3d66a17f0b44f37` (“Section 4 Complete”)
contains the source/evidence described as uncommitted at handoff publication.
Focused resume command:
`npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
→ **exit 0, 1 file / 140 tests passed**, 7.98 s. This is a resume check,
not the repository/final gate. Build decision remains `npm run build`.

Both historical `/tmp` snapshots were absent. Apply paused before measurement;
the user authorized recreation with **“ok, proceed then”** after being told
the live project matched all 404 durable baseline records. Python SHA-256
inventory/byte-length/hash comparison before and after `shutil.copytree`
verified an exact new snapshot (404 files, 169,192,064 bytes):
[recapture record](profiles/after-recapture.json). Recovery root:
`/tmp/readiness-task51-uw88hk9g/snapshot/story-of-jesus`. The older nonexistent
paths are historical, not current required inputs.

Inspected the baseline profiler and default worker/runtime/diagnostic ownership.
Added [measurement harness](measure-readiness.mts), retaining **default tools,
strictly read-only worker, 15,000 ms inspection / 5,000 ms maximum discovery**;
no budget overrides, mocked tools, mutations, provider/model calls or render
start. NODE_ENV=test is required before dynamic startup imports. The harness
copies the verified snapshot to another fresh workspace, performs five GETs
(one baseline, two overlapping, one disconnect, one fresh after cleanup), waits
for actual diagnostic cleanup/settlement between experiments, and closes the
server. There is no page reload fan-out. Existing approved interfaces apply;
no new public contract, configuration or optimization was selected.

Initial sandbox command failed at `execFileSync(git)` with `EPERM` before
HTTP listen/requests. It left only a disposable measurement copy. Retried once
outside the sandbox at a different output path, as required by execution safety:

```bash
NODE_ENV=test node --import tsx openspec/changes/render-readiness-timeout/evidence/measure-readiness.mts /tmp/readiness-task51-uw88hk9g/measurement2 /tmp/readiness-task51-uw88hk9g/snapshot/story-of-jesus > /tmp/readiness-task51-measurement2.log 2>&1
```

→ **exit 0**, all response/settlement experiments and server close completed.
Durable [full responses, environment, spans, invocation counts and lifecycle
timeline](profiles/after-measurement.json) carry the proof independently of
the temporary log. Only the new harness/evidence/ledger/task state differ from
the recorded source revision; no production source or tests changed.

### Workload, environment and actual-project limitation

Recorded 2026-11-06T18:12:41Z; Node v22.19.0, WSL2 Linux
6.6.87.2-microsoft-standard-WSL2, AMD Ryzen 5 7600X. Live storage is Windows
E: **9p**; recreated snapshot/measurement workspace is local **ext4**, with
warm filesystem caches after hashing/copying. HyperFrames **0.7.26**, managed
Chrome headless shell **131.0.6778.85**, FFmpeg/FFprobe **4.4.2** all resolved
through default runtime checks. Free disk ~971.76 GB versus required
1,073,741,824 bytes. No dependency was downloaded or configured.

Same persisted workload as baseline: project
`5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`; imported task
`local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`; package
`story-of-jesus-devotional` v1,
`sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`;
approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f` bound to that exact
version/hash. 119 members / 18 audio tracks / two captions / 38 previews,
1920×1080, 30 FPS, 320943 ms. Numeric document 2,722,860 bytes / 11 history
events. Clarified baseline shorthand: **12 transaction journals total**, of
which 11 are narration journals and one production-timeline journal. All match
the durable baseline; no workload changed to obtain results.

`curl --max-time 3 -sS http://127.0.0.1:5174/api/health` again returned
connection refused (**exit 7**). Actual running backend revision/reachability
remains unavailable. No backend was started on live storage, because its
ordinary read-side recovery may write. This is a captured-workload measurement,
not an actual-project HTTP or live-storage latency claim.

### Results and acceptance map

| Experiment | Caller result | Actual cleanup / ownership |
|---|---|---|
| Baseline | HTTP 200, blocked `inspection-timeout`, **15012.40 ms** | Cleanup span **23.64 ms**, request-through-cleanup **15024.88 ms**, no outstanding operations |
| Overlap owner | HTTP 200, blocked `inspection-timeout`, **15001.63 ms** | Cleanup **16.46 ms**, no outstanding operations |
| Overlap contender, 250 ms later | HTTP 200, blocked `inspection-busy`, **1.12 ms** | Only one parent `preflight` invocation, no worker/package/timeline/tool graph |
| Client disconnect | AbortError after **2000.67 ms**, no response authority | Cancellation observed, cleanup **19.79 ms**, request-through-cleanup **2020.99 ms**, no outstanding operations |
| Fresh after cleanup | HTTP 200, blocked `inspection-timeout`, **15001.44 ms** | New worker/package/tool graph, cleanup **25.83 ms**, no outstanding operations |

These caller times include HTTP overhead; the effective operation clock is
15,000 ms. Cleanup time is measured separately rather than asserted to fit
inside the response budget. Harness settlement polls include a final 50 ms
admission-release allowance; the ~100 ms poll observation is not worker-exit
duration. Default `inspection-cleanup` awaits worker termination/exit, observes
the root result and drains uncancellable parent reads; all four spans fulfilled.
Subsequent fresh work proves admission release, with no cached completed result.
Parent and worker each emit a `preflight` span (two for admitted work), which
does not mean two inspection graphs. The contender emits only its parent span.

All five environment checks passed for each admitted operation. Baseline
inclusive parent-tool elapsed times: disk 6.12 ms, FFmpeg 210.43 ms, FFprobe
175.14 ms, HyperFrames 371.68 ms, browser 1998.82 ms. Package/upstream/timeline/
speech/numeric/activation checks remained unfinished when the clock fired;
their names and read-only retry guidance appear in the response. A timeout is
not a missing approval/package or authoring failure. No incomplete authority
was reported ready; no package identity had reached validated diagnostic
publication, so the manifest/approval identities above are persisted workload
identifiers, not a successful validation claim.

Baseline reached one package/member-validation invocation, one shared upstream
timeline graph (two timeline input-reader passes), six compact numeric reads,
12 numeric source reads, nine numeric document reads, 146 activation checks and
2370 activation file reads **before cancellation**. These are truncated work
counts and cannot be compared as a complete graph with the historical four
package / five timeline / 30 numeric / 780 activation counts. Repeated nested
reads remain observable; this run does not establish exclusive CPU/I/O cost or
select a further optimization. Process CPU samples in JSON are process-wide,
include worker threads and overlapping health probes, and are not per-stage
attribution. No new V8 CPU profile or uncapped successful-read experiment ran.

189 health probes all returned HTTP 200, maximum **17.67 ms**. Same-process
probes are diagnostic only and miss scheduling before a probe starts. Server
close completed in **0.91 ms**, subsequent connection failed, profiler exited
0. No render child started; parent discovery settled, and no worker remained
owned by the runtime after shutdown.

Before/after preservation: [404-file comparison](profiles/after-preservation.json)
confirms **no changed, missing or additional files** in live project, recreated
snapshot or measured runtime copy. Temporary copies remain intentionally
available under `/tmp/readiness-task51-uw88hk9g`; they are not active servers.

**Successful-ready under ten seconds remains unproven: all three full admitted
requests timed out.** Historical ~185 s baseline and ~365 s duplicate overlap
were abandoned reads, not ready responses; current ~15 s failures are not a
successful-ready speedup. This verifies bounded responses, cancellation,
cleanup and overlap admission on the same preserved workload only. Target
acceptance remains open under **ICL-1/PIL-62**, with task 5.4 prohibited from
closing it without representative successful-ready proof or an explicitly
approved artifact/ownership decision. Further optimization requires a measured
design/interface checkpoint; no budget extension or weakened authority is
authorized by this result.

Ledger delta: ICL-1/PIL-62 stays **In progress**, now with representative bounded
failure/cleanup proof and an explicit unresolved ready-latency acceptance.
ICL-2/PIL-63 and ICL-3/PIL-64 stay In progress for 5.2–5.4 owners. No formal
blocked-by change or new external requirement. Task **5.1 complete as a
measurement**, **20/23 overall · Phase 2 6/9**; stop before 5.2 for the user's
continue-or-handoff choice. No Phase 2/final gate or whole-change closure.

Post-record checks: `openspec validate render-readiness-timeout --strict` and
`git diff --check` both **exit 0**. `openspec instructions apply --change
render-readiness-timeout --json` confirms **20 complete / three remaining**,
next 5.2. Reciprocal ICL-1/PIL-62 measurement links resolve to this section;
statuses/index counts remain unchanged. No build rerun is needed for these
measurement/evidence-only changes; `npm run build` remains required at 5.3.

## Approved scope and interfaces

User approved the Phase 2 interface checkpoint with “it does” on 2026-11-05.
Scope: Sections 4–5, nine tasks, starting at 4.1; overall 14/23 complete.
After every completed task, ask whether to continue or create a mid-phase
handoff; do not begin the next task before that choice.

Reuse `tests/34_render-readiness-timeout/`. Build check: `npm run build`.
Phase/final repository check remains `npm test -- --maxWorkers=1`.

Approved seams:
- Bind package mutation feedback and refresh ownership to project, selected
  task, exact known package identity and navigation/request generation.
- Acknowledge domain-successful import/approval immediately. Consume existing
  `readProductionPackageReadiness(projectId, packageTaskId?, {signal?}?)`
  independently of full `openProject` dashboard reconciliation.
- Refresh returns explicit success, failed or superseded outcomes. Retain
  canonical dashboard projection and independently guard its publication.
- Preserve labeled prior evidence and real domain blockers. Read-only retry
  performs no import, approval, request creation, authoring or render start.
- Start requires latest matching authoritative ready preflight, no active
  attempt and existing recovery guards. Saved approval alone is insufficient.
- If necessary, minimal typed mutation identity metadata must derive from the
  authoritative result, without another readiness read or browser inference.

Resume cross-check: branch `render-readiness-timeout`, clean HEAD `812f872`
(“Phase 1 Complete”). Compared with handoff baseline `76f8e2c`: no production
source differences; intervening commit contains Phase 1 tests, fixture corrections,
evidence, task/ledger and handoff publication already described by that handoff.
Backend route/client/service/worker/shutdown contracts and frontend's still-serial
dashboard refresh match the carried contracts. Complete Phase 1 gate and public
surface sweep were read, alongside approved DTO/worker policy and authority/launch
proof. No Phase 1 gate was rerun or newly claimed.

Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project index `planning/integration-ledger.md`: 64 IDs, 53 Closed / 3 Deferred /
5 In progress / 3 Open at startup. Archive: `planning/integration-ledger-closed.md`;
relevant historical PIL-15/17/60/61 retain their original scope and status.
Local `integration-ledger.md`: 2 In progress / 1 Open at startup. Reciprocal
PIL-62–64 links/statuses agree. No formal blocked-by change. ICL-1/PIL-62 carries
performance/preservation to 5.1/5.3–5.4; ICL-2/PIL-63 owns frontend 4.1–4.5/5.3–5.4;
ICL-3/PIL-64 carries docs/setup to 5.2–5.4. Other acoustic/Deferred owners remain
unchanged. No new external configuration. Existing tool/storage audit remains
ICL-3; no closure or deferral is claimed.

## Task 4.1

Classification: exploratory/design — mounted public-App reproductions only,
before tasks 4.2–4.4 implement the new state/refresh/presentation/gating behavior.
Completion level: not runtime-facing. As in task 2.1, explicit current-behavior
assertions characterize gaps; no skipped or expected-failure tests, runtime
implementation or behavior RED–GREEN claim. Subsequent behavior tasks must
replace gap assertions with desired public behavior and prove meaningful RED.

Skipped-RED risk: public mounted DOM, exact API arguments/call counts, deferred
promise settlement, existing domain-recovery/conflict/selection regressions and
TypeScript build detect unintended runtime effects; source diff must contain no
production edits. No wall-clock latency assertions or live project access.

Integration delta: ICL-2/PIL-63 → In progress for reproduction work. UI acceptance
remains 4.2–4.5/5.3–5.4; no new obligation or dependency, no closure/deferral.
Executed acceptance-to-proof map:
- `frontend-package-refresh-characterization.test.tsx`: **16 mounted App cases**.
  Two actions × three deferred boundaries (dashboard/workflow/preflight) prove
  mutation completion lacks saved acknowledgment and readiness-specific progress;
  dashboard delay prevents either relevant existing read from starting, and the
  narrow client is never called. Releasing the promise finishes the refresh but
  still supplies no saved acknowledgment. Two actions × three rejected boundaries
  preserve readable package identity but display only a generic route error, with
  no saved outcome or read-only retry. Two actions × workflow/preflight busy
  responses display the named check message without saved acknowledgment/retry.
- Each case asserts exact import output paths or submitted approval version/hash,
  one mutation, zero other mutation/request/rerun/render calls, exact selected task
  on workflow reads, retained URL/selector and explicitly selected Render tab.
  Fixtures inject the public API client boundary, mount the real App/presentation/
  reducer and use deferred promises/work counts, without elapsed-time assertions.
- Pending and rejected reimport refresh preserves executable **old ready preflight**;
  workflow-only busy likewise leaves Start enabled despite unavailable domain
  readiness/approval. Preflight busy blocks Start. Initial approval fixtures begin
  with missing approval and blocked preflight, so pending/error retains disabled
  Start; neither case is confused with saved approval proving ready state.
  Workflow busy after task import also falsely recommends Recover render package
  authoring / Generate rerun instructions, solely from unavailable checks.
- Existing selected-task recovery suite: **3 cases** retain HTTP-success invalid/
  recovery-required member/upstream diagnostics and exact-task rerun, prior package
  evidence, successful same-task retry and no replacement request.
- Existing package controls: **4 cases** retain exact version/hash approval,
  readable preview during mutation, and typed replacement conflict. Existing
  selector/navigation: **11 cases** retain explicit selection, partial discovery,
  not-found recovery, URL restoration and ignored old-task mutation/status results.

Verification (final test/source tree):
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-mutation-recovery.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx --maxWorkers=1`
  → **exit 0, 5 files / 34 tests passed**, no skips, 5.49 s. Supplemental log:
  `/tmp/readiness-task41-focused.log`. No React act warnings on the final run.
- `npm run build` → **exit 0**, `tsc --noEmit`, after final test edits.
  Supplemental `/tmp/readiness-task41-build.log`.
- `openspec validate render-readiness-timeout --strict` and `git diff --check`
  → exit 0. `git diff --name-only -- src` → empty: production source untouched.
- Post-checkbox `openspec instructions apply --change render-readiness-timeout
  --json` confirms 15 complete / eight remaining. Targeted Python audit passes
  PIL-62–64 index/full-record/local status agreement, both new task-proof links,
  new-file whitespace and exact CLI progress; final strict validation/diff pass.

Investigation/corrections: the first fixture accidentally applied workflow busy
before the mutation, preventing approval from being reachable; limited it to
post-mutation reads. Wrapped async mutation completion in `act` to flush updates.
The initial assumption that pending reimport disables Start was disproved by
three mounted assertions; source confirms Start only consumes the prior preflight
and recovery guard, not parent pending state. Characterization now records that
existing gap. These are fixture/expectation corrections, not implementation RED
or repaired product behavior. No production code, test timeout or acceptance
requirement was weakened. Subsequent implementation must change these assertions.

Public surfaces changed: none. No backend/default route/client/browser runtime,
successful-ready performance, live project or captured-snapshot proof is claimed.
All clients are controlled test boundaries. No local server, encoder, tool,
provider, download or project storage mutation was used; no smoke artifacts need
cleanup. ICL-1/PIL-62 and ICL-3/PIL-64 remain In progress with their exact later
owners. ICL-2/PIL-63 now In progress for verified reproductions, **not** runtime
acceptance. Project counts: **53 Closed / 3 Deferred / 6 In progress / 2 Open**;
local: **3 In progress**. No new dependency or unexposed capability.

Task 4.1 complete as characterization: **15/23 overall, Phase 2 1/9**. Next task
4.2 owns immediate identity-bound acknowledgment, explicit refresh outcomes and
independent narrow/dashboard reads; 4.3 owns retry/freshness labels and pending-only
recovery qualification; 4.4 owns latest matching preflight gating/race acceptance;
4.5 owns default runtime/browser integration; 5.3–5.4 retain final audits. Stop
after this task for the user's continue-or-mid-phase-handoff choice. No new
handoff is published unless selected; the existing Phase 1 handoff remains the
historical resume checkpoint until replaced under the state/evidence protocol.

## Task 4.2

User selected **continue** after 4.1 and reiterated “try to continue” during work.
Phase 2 interface approval and per-task continuation choice remain binding.
Classification: **behavior** — changes saved-action acknowledgment, read scheduling,
typed refresh outcomes and owned publication through the mounted App.
Completion level: **boundary implementation**; default HTTP/client/projection and
browser acceptance remains **4.5**, with final regression/audit **5.3–5.4**.
Tests: `tests/34_render-readiness-timeout/`; build: `npm run build`.

Scenarios: shell “Successful import precedes delayed refresh”, “Successful approval
precedes delayed refresh”, “Slow dashboard does not hide saved package action”,
“Refresh failure differs from navigation supersession” and “HTTP success is not
domain success”. This task implements the state/refresh part of “Refresh failure
offers inspection retry”; the actual read-only retry UI and readable-evidence
freshness labels remain 4.3. Latest matching Start authority and comprehensive
project/task/package/request/navigation race acceptance remain 4.4.

Coherent family: domain-successful import/approval retains its exact known saved
identity and result, immediately exposes checking, starts the existing narrow
read without waiting for canonical dashboard reconciliation, distinguishes read
failure/success/supersession, and publishes only into the owning context. Saved
outcome survives unavailable identity evidence without treating it as authority.

Public RED before production changes:
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
  → **16/16 failed**, missing saved acknowledgment after resolved import/approval.
  Converted task 4.1 gap assertions to desired behavior and supplied the existing
  narrow client fixture. No correct production code was removed to manufacture RED.
  Supplemental `/tmp/readiness-task42-red.log`.
- Additional public domain check:
  `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx -t 'structured domain failure|activated successor' --maxWorkers=1`
  → approval domain-failure case failed because its resolved issues disappeared;
  import domain-failure case already passed. Successor-identity test initially
  replaced the mutation stub without marking the fixture mutated, so its narrow
  gate never entered: fixture correction, not product RED. Retained approved-result
  identity assertion; production now preserves structured approval issues as well.
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx -t 'identity is unavailable' --maxWorkers=1`
  → **2/2 failed** (23 unselected): unavailable refreshed preview/readiness hid the
  saved acknowledgment. Own-context absence now preserves saved feedback; explicit
  incompatible readable identity still supersedes it. Absence is never authority.

Delivered interfaces and ownership:
- New `src/frontend/use-package-action.ts`: `usePackageAction` receives the typed
  API client, current project/task/stage/navigation/package context, narrow-resource
  and dashboard publication callbacks, and the existing safe-error formatter.
  `run(kind, mutation, reviewedIdentity?)` returns `saved | domain-failed |
  superseded`. `PackageActionState.phase` is `mutating | checking | refreshed |
  refresh-failed`, retaining generation, scope, mutation result and exact known
  identity. `PackageRefreshOutcome<T>` is `success/value | failed/failures/value? |
  superseded`; failures name check/code/message, with original partial DTO fields
  retained on value for check budget/recovery details. Narrow and dashboard outcomes
  have independent state; a domain blocker is a completed read, not a failed save.
- Import identity is read from existing `result.renderPackage.identity`; approval
  reads existing `approval.artifactVersion/artifactHash` with the submitted reviewed
  package identity. No backend DTO/schema or extra identity-fetching read is needed.
  A successful untyped legacy import lacking metadata never invents an identity
  from the old preview. Success labels describe the completed action, not current
  validity. Actual default result shape was cross-checked in handoff and approval
  public service types and import publication code.
- Hook owns its generation and AbortController. New package mutation or context
  disposal aborts its previous narrow read. Project/task/stage/navigation and known
  displayed package identity gate publication; old completion is superseded and
  cannot display another context's error or reclaim a tab. Uncancellable dashboard
  work is ignored after supersession; no frontend claim of backend cleanup is made.
- App wires the hook through `StageContentProps`/`RenderTab` into package controls.
  Successful import/approval bypasses full `refreshWorkflow`; neither waits for
  `openProject`. Other actions and existing domain-recovery refreshes retain their
  prior contracts. Explicit `domain-failed` approval results preserve issues.
- Reducer `package-readiness-result` merges only narrow package/render fields,
  keeping existing request/quality resources; `package-dashboard-result` applies
  service-owned canonical dashboard/project/recovery without changing stage data,
  tab, selected task, pending work or route error. Project/task checks also apply
  at reducer publication. Dashboard publication advances the existing project
  revision sequence to protect against older discovery metadata.
- Mounted saved-action panel shows import/approval saved + checking/refreshed/
  refresh-failed, exact known saved package metadata and independent dashboard
  failure. Successful package controls remain disabled during checking to prevent
  repeat clicks. Backend check messages already displayed by partial resources
  are not duplicated in the acknowledgment panel.

Acceptance map and remaining scope:
- Six delayed-boundary cases: both actions, dashboard/workflow/preflight delay;
  dashboard remains pending while narrow succeeds, other delays show immediate
  acknowledgment/checking; relevant read starts once, no full-read fan-out.
- Six rejection cases: saved outcome remains, narrow failure differs from dashboard
  failure, successful readiness survives dashboard failure, no duplicate mutation.
- Four busy cases: typed workflow/preflight busy retains saved outcome and explicit
  refresh-failed status; check message remains visible. Existing obsolete authoring
  guidance and missing retry assertions are still **4.3 gap characterizations**;
  workflow-only busy's old ready Start eligibility remains **4.4**, not acceptance.
- Four navigation cases: late readiness rejection is ignored after Sources selection,
  and delayed dashboard success cannot reclaim Render. Broader mutation/retry/
  request-generation races remain **4.4**; this is not their final closure.
- Two domain-failure cases: resolved invalid import/approval retains exact issue,
  prior package and selected task; no success acknowledgment or narrow read. Import
  retains same-task rerun while approval does not generate instructions.
- Two no-readable-identity cases: saved result survives unavailable preview plus
  unavailable readiness/approval, with failed inspection and no automatic render.
- One successor case: import acknowledgment uses activated successor version/hash
  before the old displayed preview refreshes. It cannot infer success identity
  from that preview. Final matching readiness/Start acceptance remains 4.4.
- Existing selected-task recovery, replacement conflict and selection/navigation
  suites remain passing. No runtime/setup dependency, credential, model, provider,
  binary, port, env variable, persistence schema or unexposed capability is added.
  React/client/route are existing dependencies; strict default backend narrow
  registration remains Phase 1, consumed here at the injected UI/client boundary.

Final verification:
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
  → **exit 0, 1 file / 25 tests passed**, 2.40 s; final focused source after the
  unavailable-identity correction. Supplemental `/tmp/readiness-task42-green.log`.
- `npm test -- tests/*/*.test.tsx --maxWorkers=1`
  → **exit 0, 44 files / 245 tests passed**, no skips, **91.09 s**, final source
  and all 25 new package cases included. This covers existing package/selected-task,
  quality tracking/review, editorial progression, image, caption/numeric, discovery,
  project navigation, reducer and shell presentation consumers. Supplemental
  `/tmp/readiness-task42-frontend-final.log`. The earlier 44-file / 243-test pass
  preceded the last two identity-unavailability cases/correction and is historical.
- `npm run build` → **exit 0**, `tsc --noEmit`, final source/test tree;
  supplemental `/tmp/readiness-task42-build.log`.
- `openspec validate render-readiness-timeout --strict`, `git diff --check` and
  new-file whitespace checks pass. Final regression emits nine React act warnings
  confined to the existing discovery-browser tests; the new package suite emits
  none. Repository-wide/phase/final gate and real browser/runtime tests are not
  claimed.
- Post-checkbox `openspec instructions apply --change render-readiness-timeout
  --json` confirms 16 complete / seven remaining. Targeted Python status/link/
  whitespace/progress audit passes PIL-62–64 index/full-record/local agreement,
  both task-4.1/task-4.2 proof links in local/PIL-63 records and new-file whitespace.

Implementation corrections: the first GREEN candidate duplicated partial-resource
busy messages in the saved-action panel; display those details once in existing
resource presentation and retain panel details for transport failures. Final
25-case focus and 245-case regression include this correction. No acceptance,
domain validation, timeout or legacy recovery assertion was relaxed.

ICL-2/PIL-63 stays **In progress**, now with saved acknowledgment/independent read
boundary proof; **4.3** owns retry/evidence presentation, **4.4** owns final Start/
race guards, **4.5** owns default route/client/projection/browser acceptance and
**5.3–5.4** own final audit. ICL-1/PIL-62 and ICL-3/PIL-64 unchanged. Project:
**53 Closed / 3 Deferred / 6 In progress / 2 Open**; local: **3 In progress**.
No closure/deferral, new external dependency, live/captured project action,
provider/tool execution, real render or generated server/browser artifacts.

Task **4.2 complete**: **16/23 overall, Phase 2 2/9**. Task 4.3 is still pending.
Pause for the user's continue-or-mid-phase-handoff choice; do not start task 4.3.

## Task 4.3

User selected **continue** after discussing scope/usage for 4.3. Reuse the approved
Phase 2 interfaces and `tests/34_render-readiness-timeout/`. Classification:
**behavior** — changes readable-evidence freshness, recovery guidance and read-only
retry. Completion level: **boundary implementation**, with default HTTP/client/
projection/browser proof owned by **4.5**, comprehensive Start/identity/race guards
by **4.4** and final audit by **5.3–5.4**. Build remains `npm run build`.

Spec scenarios: shell “Successful import precedes delayed refresh”, “Successful
approval precedes delayed refresh”, “Refresh failure offers inspection retry”,
“HTTP success is not domain success” and partial-state preservation. Coherent
family: retain saved action and display-only readable evidence during pending or
failed inspection; qualify authoring guidance caused only by uncertainty, keep
actual domain recovery, and retry only the existing narrow read with explicit
checking/failure/refreshed outcomes and no mutation or render side effect.

Ledger delta: ICL-2/PIL-63 remains In progress with new evidence; no new obligation,
status transition or closure/deferral. Existing React, typed client, narrow backend
route, per-project admission and 15-second inspection remain dependencies; no new
configuration, credential, provider/model, binary, port, package or env variable.
The external setup/doc audit remains ICL-3/PIL-64, tasks 5.2–5.4.

Public RED before implementation:
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
  → **18 failed / 17 passed**: missing read-only retry, freshness labels/current
  checking guidance, retained partial preview/approval evidence and exact current
  blocker subjects. Converted 4.3 gap assertions rather than disabling them.
  Supplemental `/tmp/readiness-task43-red.log`.
- Additional recovery refinement:
  `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx -t 'qualifies prior|explicitly inspected' --maxWorkers=1`
  → **one failed / two passed / 35 unselected**. A task's old recovery-required
  status remained primary after successful import while its new check was pending.
  Added post-save inspected-task provenance; preserved actual later recovery and
  its survival across transport failure.
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx -t 'definitive missing approval' --maxWorkers=1`
  → **two failed / 38 unselected**. Prior approval was labeled unavailable even
  when the latest completed check definitively reported missing approval. Added
  a distinct prior-evidence label without turning a domain blocker into failed
  inspection.
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx -t 'identity visible' --maxWorkers=1`
  → **one failed / 40 unselected**. Readable readiness identity disappeared when
  preview alone was unavailable. Metadata now renders independently of preview
  availability. No correct production behavior was removed to manufacture RED.

Delivered interfaces and authority separation:
- `PackageReadableEvidence` is a display-only snapshot of readable preview,
  readiness and approval records. `usePackageAction` captures it at mutation start,
  retains only last readable per-resource evidence across unavailable reads, and
  includes the returned saved approval record without claiming current approval.
  It remains scoped to the existing owning action/project/task/context. These
  values are **never merged into current route resources**, used to approve, or
  used as render authority. No backend/completed readiness cache was introduced.
- `usePackageAction.retry()` requires an owned failed inspection and starts one
  `readProductionPackageReadiness(projectId, taskId, {signal})`. Read status locks
  duplicate clicks synchronously; a separate read generation and AbortController
  guard publication. Saved mutation identity/result and independent dashboard
  outcome persist. Retry invokes no `openProject`, full workflow/render-stage read,
  import, approval, request creation, rerun/authoring instruction, provider or render.
- `PackageRefreshFailure` retains optional elapsed/budget fields from typed
  partial-resource/preflight diagnostics. The saved-action panel offers enabled
  **Retry readiness check** on failure and disables it during retry; details name
  check/outcome/effective budget/elapsed without duplicating backend messages.
  Successful retry removes prior check failure/details and returns to refreshed.
- New `PackageEvidencePanel` displays package/version/hash, manifest-declared
  preview references and render settings, readiness/approval history, warnings and
  attribution references. Per-resource freshness is `current | checking |
  unavailable | prior`: pending/failed checks explicitly label last-read evidence;
  definitive current absence preserves history with a separate prior label.
  Partial readiness identity is visible even without a readable preview. Display
  is text only; it does not fetch browser files or infer valid media/currentness.
- `presentPackageLifecycle` accepts optional readiness-inspection state and a
  known domain-recovery flag. Pending/unavailable-only evidence changes the step
  to checking/unavailable, removes primary rerun guidance and gives approval a
  wait/retry prerequisite. Imported authoring history alone cannot prove failure.
  Actual member/upstream/task/structured mutation issues still require recovery.
  Successful import qualifies its earlier task failure, while the hook's
  `inspectedTaskStatus` retains explicit task recovery read after save, including
  across a subsequent failed retry. Approval does not undo authoring recovery.
- App wires retry through existing stage/package props, passes only real raw
  resources to action eligibility, renders snapshot evidence separately, and shows
  exact member/upstream subjects from current domain blockers. Prior empty messages
  are qualified while checking; actual settled blockers remain visible. No Start
  gating behavior is claimed here: full matching preflight/race work remains 4.4.

Acceptance-to-proof map — **41** mounted package cases in the updated public App
suite, including prior 4.1/4.2 cases:
- Six import/approval × busy/timeout/transport cycles: saved acknowledgment survives
  first pending read and failure; preview path, dimensions/FPS/duration, rights
  warning and approval ID remain readable with last-read labels; typed checks
  retain 15,000 ms budget. Read-only retry sends exact project/task once with a new
  signal, stays pending without duplicate clicks, then displays current evidence
  and clears failed-check details on success. Mutation count remains one; other
  mutations/rerun/request/render remain zero; initial/full/dashboard counts do not
  increase on retry. Explicit Render tab, selected handoff and URL persist.
- Four changed-member/upstream cases retain message, exact member/input subject
  and authoring recovery beside an independently failed check; retry remains
  available without automatic mutation.
- Two explicit-task-recovery cases retain genuinely inspected failure when a
  later read-only retry rejects; one prior-task-recovery case confirms successful
  import qualifies obsolete failure during its first pending check.
- Two definitive missing-approval cases distinguish domain absence from inspection
  failure, preserve prior approval as history, retain ordinary approval recovery,
  and offer no meaningless inspection retry. One preview-unavailable case retains
  independently readable readiness/package identity without mutation.
- Earlier immediate acknowledgment, busy/check failures, domain-invalid imports/
  approvals, selected-task recovery, basic navigation supersession and successor
  identity cases stay passing. Assertions about old ready Start eligibility remain
  explicitly owned by 4.4; they are not whole-workflow acceptance.

Verification/corrections so far:
- Initial implementation: focused new package + existing presentation command
  passed **2 files / 50 tests** plus build.
- Expanded focused suite initially found two old package-control fixtures lacked
  the now-consumed narrow API method. They correctly reached unavailable inspection
  and could no longer approve from prior evidence. Updated only test API fixtures
  to expose the narrow package/render read and empty handoff collection, and wait
  for inspection before secondary actions/approval. Exact submitted package identity,
  warnings/attribution, prior evidence and HTTP 409 conflict assertions remain.
  No production bypass or acceptance relaxation was added.
- A test-only TypeScript error arose from spreading a value-carrying approval
  resource into an empty fixture; use an actual empty resource (`value:undefined`).
  Production types did not change for that correction.
- Final focused selection before final regression:
  `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts tests/19_fix-render-package-handoff-selection/frontend-package-mutation-recovery.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx --maxWorkers=1`
  → **exit 0, 6 files / 74 tests passed**, 8.06 s; supplemental
  `/tmp/readiness-task43-focused.log`. Two final test refinements then made
  member/upstream subjects representative and the legacy secondary-action wait
  explicit; final regression below includes those changes.

Final verification (final source/test tree):
- `npm test -- tests/*/*.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts --maxWorkers=1`
  → **exit 0, 45 files / 276 tests passed**, no skips, **98.60 s**, including all
  **41** package refresh/retry cases. Supplemental
  `/tmp/readiness-task43-frontend-final.log`. Nine React act warnings remain confined
  to the existing discovery-browser tests; package refresh/retry emits none.
- `npm run build` → **exit 0**, `tsc --noEmit`, final source/test tree;
  supplemental `/tmp/readiness-task43-build.log`.
- `openspec validate render-readiness-timeout --strict` and `git diff --check`
  pass. No repository-wide, phase/final, real browser or default HTTP gate is claimed.
- Post-checkbox CLI apply reports **17 complete / six remaining**. Targeted Python
  audit passes reciprocal PIL-62–64 status/index agreement, all three task-4.1–4.3
  evidence links in local/PIL-63 records, new-file whitespace and exact CLI counts.

Integration state: ICL-2/PIL-63 stays **In progress** for **4.4** Start/identity/race
guards, **4.5** default route/client/projection/browser proof, and **5.3–5.4** final
audit. ICL-1/PIL-62 and ICL-3/PIL-64 remain In progress with their unchanged Section
5 owners. Project counts unchanged: **53 Closed / 3 Deferred / 6 In progress /
2 Open**; local: **3 In progress**. No closure/deferral or new dependency.

Task **4.3 complete**: **17/23 overall, Phase 2 3/9**. Task **4.4** remains pending.
Stop for the user's continue-or-mid-phase-handoff choice before starting it.
No live/captured project was read or mutated, no runtime server/encoder/model was
started and no generated smoke artifacts need cleanup. All new proof is through
mounted App with controlled client boundaries, not default HTTP/browser acceptance.

## Task boundary handoff after 4.3

User explicitly chose “Ok do the handoffs” after the completed-task checkpoint.
This is a **user-selected task boundary**, not a completed section or phase:
Section 4 has 4.1–4.3 complete, 4.4–4.5 pending; Section 5 has four tasks pending.
Overall **17/23**, Phase 2 **3/9**. No task 4.4 test or implementation was started.

Boundary assessment:
- Session load: user reported **302K context used**, and estimated approximately
  **100K reorientation** for another agent. These are user-provided figures, not
  measured platform telemetry. Loaded state spans backend/worker authority,
  package mutation/refresh/presentation, 41 mounted cases and integration evidence.
- Next workload: 4.4 is substantial behavior/race work across Start eligibility,
  raw package/approval/preflight identity, mutation/retry/dashboard ownership,
  navigation and late results. It remains one task and must begin meaningful public
  RED; no batch or further implementation was approved by the handoff choice.
- Recoverability: code, exact commands and evidence are durable; Phase 2 interfaces
  are approved, next task is exact, and current obligations have named in-change
  owners. A targeted handoff can retain invariants without bulk-loading all Phase 1
  execution history. Recommend fresh context to avoid interruption during the race
  matrix, accepting the user's stated reorientation cost; user chose that path.

Handoff verification:
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts tests/19_fix-render-package-handoff-selection/frontend-package-mutation-recovery.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx --maxWorkers=1`
  → **exit 0, 6 files / 74 tests passed**, no skips, **6.99 s**. Supplemental
  `/tmp/readiness-task43-handoff-focused.log`. This is the exact focused resume
  command; it includes final test-fixture/subject refinements and all 41 package cases.
- Last complete frontend/presentation check and build remain the final task-4.3
  **45 files / 276 tests** and `npm run build` results. No code changed since those
  checks; handoff work modifies documentation only. This is not a Phase 2 gate.
- Existing completed Phase 1 handoff is preserved in its originating evidence file
  under [historical checkpoint](phase-1.md#superseded-phase-1-completed-handoff).
  Historical markers and relative links were transformed for the evidence base;
  reversing those transformations compared byte-for-byte equal before replacement.
  Current handoff is replaced only after the new sibling file and links are audited.

Specific 4.4 audit targets (not additional acceptance or proof):
- **Proven remaining gap:** `RenderTab.canStart` still uses normalized ready status,
  active-attempt and recovery guards. Pending/failed inspection can leave an old
  ready preflight executable; workflow-only busy is explicitly characterized in
  the current mounted suite. Convert that gap assertion to desired public RED.
- `readRenderStageData` currently omits raw `preflight.renderPackage` identity in
  its normalized view. The real preflight `renderPackage` extends
  `RenderPackageExecutionInput` and contains exact project/package/version/hash and
  `approvalId`. Available workflow approval is an **ApprovalRecord itself** with
  approvalId/artifactVersion/artifactHash, not a required nested `approval` wrapper.
  Some old UI fixtures are intentionally underspecified/wrapped; strengthen them
  to the real public contract when testing authority rather than weakening gating.
- Hook `owns` accepts origin or saved package identity and absent current identity
  to preserve truthful saved feedback. That feedback condition is not sufficient
  to authorize Start. Retained `PackageReadableEvidence` never supplies authority.
- Unproven race targets: independent hook generations versus generic
  `stageReadSequence`, polling and `refreshWorkflow` publication; narrower reducer
  actions currently validate project/task but carry no unified read generation.
  Check that old successes/errors cannot clear newer checking/busy/error ownership.
- Import's local callback still uses `displayedIdentityRef` for project/task before
  writing recovery feedback; test mutation completion after navigation/unmount/
  package replacement, not only late narrow-read responses. These are source-audit
  targets to reproduce, not claims of executed failures or required new designs.

Integration counts and ownership remain those in [task 4.3](#task-43): project
53 Closed / 3 Deferred / 6 In progress / 2 Open; local 3 In progress. No archive
record transition or new runtime dependency. No live/captured project operation,
provider/tool execution, render, local server or generated smoke artifact.

Publication checks: `python3 /tmp/readiness-task43-handoff-audit.py handoff.md.next`
passes all 64 unique project index IDs/counts, reciprocal PIL-62–64/local status,
17/23 task and Phase 2 3/9 counts, next task 4.4, matching branch/build field,
**102 scoped file/anchor links**, historical predecessor reverse-transform/SHA-256,
single active marker in the new handoff and new-file whitespace. New handoff was
published by same-directory replacement after this pass. Post-publication
`python3 /tmp/readiness-task43-handoff-audit.py handoff.md` also passes with the
same counts and 102 links; strict OpenSpec validation and `git diff --check` pass
on the published state. The audit summary and focused proof
are durable here; temporary script/log paths are supplemental.

## Task 4.4

### Resume and scope

Resumed incomplete Phase 2 on `render-readiness-timeout`, schema `spec-driven`,
17/23 overall and Phase 2 3/9. User confirmed **“Use 45ee884 and resume 4.4”**:
the previous handoff's uncommitted/HEAD `812f872` description was superseded by
clean commit `45ee884` (“Task 4.3 Done”). Task/source/contracts and ledger claims
otherwise reconciled. Reused [approved interfaces](#approved-scope-and-interfaces),
`tests/34_render-readiness-timeout/`, and build `npm run build`. The exact handoff
resume command (six named package/presentation/selection files) passed **74/74
across six files**, 7.88 s before edits. CLI instruction remained “Read context
files, work through pending tasks, mark complete as you go. Pause if you hit
blockers or need clarification.” No batch or next task was started.

Read proposal/design, task plan, complete change capability specs, shipped shell/
package/renderer contracts, required Phase 1 public sweep/approved worker DTO
and Phase 2 approval/4.2/4.3/handoff proof; inspected current hook, reducer, package
evidence/presentation, App reads/controls and actual preflight/approval shapes.
Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project index/active `planning/integration-ledger.md`, archive
`planning/integration-ledger-closed.md`; relevant historical PIL-15/17/60/61 retain
historical reachability/authority scope. No formal blocked-by change. Verified 64
unique index IDs and reciprocal PIL-62–64/local links/statuses: **53 Closed / 3
Deferred / 6 In progress / 2 Open**, local **3 In progress**.

Classification: **behavior** — observable Start eligibility, mutation/read response
ownership and recovery side effects. Completion level: **boundary implementation**
through the mounted App/typed-client boundary; **4.5** owns default HTTP/client/
projection/browser acceptance, **5.3–5.4** own final regression and audit. This task
consumes/progresses ICL-2/PIL-63; no new obligation or status transition. Existing
React/client/backend read contracts are consumed; no new dependency, env setting,
credential, provider/model, port, persisted schema or configuration is introduced.
Existing tool/storage setup documentation remains ICL-3/PIL-64, tasks 5.2–5.4.

### Public RED and corrections

Coherent family: latest exact current ready evidence grants Start, and every
mutation/read completion respects its project/task/package/navigation/read owner.
Shell scenarios: “Successful approval precedes delayed refresh”, “Ready retry
enables only current package”, “Late refresh cannot change another context”,
“Refresh failure differs from navigation supersession”, “Slow dashboard does not
hide saved package action” and “HTTP success is not domain success”; renderer
ready-package/exact-approval and missing/stale approval requirements also apply.

- Initial public RED, before production edits:
  `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
  → **22 failed / 38 passed**. Failures observe pending/busy Start, mismatched or
  missing package/approval/attempt/task authority, refresh failure expiry and old
  narrow/dashboard publication. Existing active-attempt guarding already passed.
  Replaced explicit unsafe gap assertions; preserved correct implementation.
- Expanded mutation/navigation family: **one failed / 77 passed**; obsolete
  domain-invalid import continued generating rerun feedback after leaving and
  returning to Render. Mutation callback now receives its ownership predicate,
  checked before rerun invocation and before feedback publication.
- Generic refresh overlapping a newer action: **two failed / 108 passed**;
  superseded generic loading remained owned after narrow readiness. A narrow
  start releases only unowned superseded stage loading, retaining an assessment
  action token. Generic read generation now begins before dashboard await.
- Mutation/request cases exposed old transport errors (**two failures**) and
  superseded local operation release (**six failures**). Mutation rejection and
  local cleanup now respect the exact owner/operation sequence.
- Reads completed while a mutation is still pending exposed **six failures** in
  the request-change matrix. Per-project pending mutation counts and the read
  generation at settlement veto Start until a later read begins. This prevents
  pre-settlement readiness becoming authority after obsolete feedback is ignored.
- Complete ready preflight without an authoring-task selection initially failed
  **one selected test**; a current approved package does not require a selected
  task. Explicit task selection still requires matching readable handoff evidence.
- Activated-successor negative initially failed **one selected test**: old ready
  evidence consistent with the origin package cannot unlock the saved successor.
  Saved identity is only an additional veto; complete current evidence remains
  required. A separate matching-successor positive passes.
- Build corrections were TypeScript union narrowing in the new guard and test
  fixtures. No compiler error or product assertion was relabeled as infrastructure.
  The first broader frontend run found two legacy ready fixtures without real
  package/approval contracts. Strengthened those fixtures and retained exact
  legacy-versus-production Start delegation, output and polling assertions.

Supplemental RED logs are `/tmp/readiness-task44-red.log`,
`/tmp/readiness-task44-races-red.log`, `/tmp/readiness-task44-races2-red.log`,
`/tmp/readiness-task44-mutation-red.log`, `/tmp/readiness-task44-release-red.log`,
`/tmp/readiness-task44-inflight-red.log`, `/tmp/readiness-task44-no-task-red.log`
and `/tmp/readiness-task44-successor-red.log`. Durable outcomes and causes above
are authoritative; temporary logs are not required to recover them.

### Delivered contracts and acceptance map

- `App.tsx` checks raw **available ready** preflight with no blocking issues,
  complete project/package/version/hash/approval identity and readable terminal/no
  attempt state. When workflow resources are present, current preview/readiness
  and the flat current **ApprovalRecord** must match that exact identity and
  approval ID. Explicit task selection also requires current matching handoff
  evidence and no domain/task recovery. Existing global recovery and mutation
  failure guards remain. Missing workflow in an explicitly injected renderer-only
  shell can use its complete approved preflight when no task is selected.
  Retained display evidence never grants authority; a known saved identity can
  only veto a different ready package.
- Pending mutation/check, busy/timeout/check failure, unknown attempt, generic
  refresh pending/error and stale identity all revoke Start. A dashboard-only
  delay/failure does not revoke independently successful current readiness.
  A later matching readiness retry or generic read restores eligibility without
  another mutation. No new frontend wall-clock TTL was invented.
- `usePackageAction` joins App's existing stage/read and dashboard generations
  through injected `beginReadiness`, `beginDashboard` ownership predicates and
  `readinessGeneration`. These are frontend orchestration seams, not HTTP or
  persisted schemas. Generic refresh and polling respect the same stage read
  sequence; generic refresh reserves it before awaiting dashboard. Saved feedback
  remains separate from authority and older narrow/dashboard success or failure
  cannot publish over a newer read/context.
- The hook tracks pending mutations per project and the read generation when
  each settles. Newer feedback/navigation can supersede acknowledgment, but
  cannot convert a read started before mutation settlement into current render
  authority. The hook's `authorityBlocked` is a veto wired only to Start, with
  visible Refresh Render guidance. It is not a completed readiness cache.
- Mutation runners provide an `isCurrent` callback. Import's existing selected
  rerun recovery consults it before invoking rerun and before feedback publication;
  stale transport/domain results cannot affect the new context. An operation
  sequence releases only the superseded local operation, leaving newer controls
  and busy/error ownership intact.
- Reducer `package-readiness-start` clears obsolete unowned stage loading/error
  at initiation, preserving an assessment-owned stage token. Result publication
  retains current project/task validation and canonical dashboard projection.
  Saved dashboard callbacks retain separate generation ownership.

Final mounted package suite: **134 cases**, comprising the prior 41 and 93 new
cases/expanded acceptance. Mapping:
- Both actions × delayed dashboard/workflow/preflight, failure and busy cases:
  immediate acknowledgment, pending/failed Start disabled, successful narrow
  readiness remains usable while dashboard is pending/failed; read-only retry
  and duplicate-call/selection assertions retained.
- Fourteen authority negatives: preflight project/package/version/hash, approval
  ID/version/hash, divergent preview, missing preflight identity/approval,
  unknown/active attempt, wrong selected task, task recovery. Current ready
  positives include no selected authoring task and the saved successor.
- Generic refresh expiry/failure → fresh ready; old narrow ready/failure versus
  newer busy; old dashboard success/failure versus newer error; old generic
  success/failure versus newer saved action/readiness.
- **30 mutation cases**: both actions × success/domain failure/transport failure
  × navigation-return/project-reopen/task/package/request changes. Obsolete
  acknowledgment/error/rerun is absent, Start respects settlement, controls are
  released, and only a subsequent fresh read restores eligibility.
- **24 retry cases**: both actions × late success/failure × project/task/
  navigation/package/newer busy/newer error. No old publication, mutation/render
  side effect, new-context error or loss of newer busy/error state.
- **16 dashboard cases**: both actions × late success/failure × project/task/
  navigation-return/package replacement. New package recovery survives; old
  feedback/error/navigation does not return. Current recovery also blocks Start.
- Existing structured domain failure, exact replacement-conflict, selected-task
  recovery, canonical projection, independent outputs and polling/delegation
  assertions remain covered by the frontend regression and focused legacy suites.

### Final verification and state

- `npm test -- tests/*/*.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts --maxWorkers=1`
  → **exit 0, 45 files / 353 tests passed**, no skips, **95.42 s** on final
  production behavior. This run contains the 118-case version of the package
  suite. The 16 additional dashboard matrix cases were added during that run;
  all other test files and behavior code remained unchanged. Supplemental
  `/tmp/readiness-task44-frontend-final.log`.
- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
  → **exit 0, 1 file / 134 tests passed**, no skips, **8.67 s**, including all
  16 added dashboard cases. Supplemental `/tmp/readiness-task44-focus-final.log`.
  No production behavior changed after these passing checks; only the guard's
  explanatory comment and evidence/ledger/checklist documentation changed.
- `npm run build` → **exit 0**, final production and expanded test tree,
  `tsc --noEmit`; supplemental `/tmp/readiness-task44-build-final.log`.
- Nine existing act warnings remain confined to discovery-browser tests; the
  package suite emits none. This is not a full repository/Phase 2/final gate.
  Required final commands remain `npm test -- --maxWorkers=1` and `npm run build`.

No live/captured project operation, provider/tool execution, real render, new
local server/browser process or generated smoke artifact was created. Only
frontend source/tests and this change's task/evidence/ledger documents changed.
Backend fresh launch/member/upstream/approval checks and all Phase 1 deadline/
cleanup/read-only worker invariants remain unchanged. Representative ready
performance is still unproven and owned by 5.1; no performance closure is claimed.

ICL-2/PIL-63 remains **In progress**, now with task-4.4 boundary proof. **4.5** owns
default route/client/projection/browser integration; **5.3–5.4** own final
regressions and audit. ICL-1/PIL-62 and ICL-3/PIL-64 remain unchanged. No Closed or
Deferred transition. Task **4.4 complete**, **18/23 overall · Phase 2 4/9**.
Stop for the user's continue-or-mid-phase-handoff decision before task 4.5.
The previous handoff is still the historical task-4.3 resume checkpoint; this
entry records the current completed-task boundary pending that decision.

Post-checkbox audit: `openspec validate render-readiness-timeout --strict` and
`git diff --check` pass. `openspec instructions apply --change
render-readiness-timeout --json` confirms **18 complete / five remaining**.
Targeted status/progress/link audit confirms Phase 2 4/9, PIL-62–64/local status
agreement and both task-4.4 evidence anchors. No next-task implementation or
handoff replacement was performed before the user's boundary choice.

## Task 4.5 — in progress

User selected **continue** after task 4.4. Same Phase 2 scope, approved interfaces,
`tests/34_render-readiness-timeout/`, and build `npm run build`. Task remains
**unchecked**: default browser acceptance has not completed. No Section 5 work
has begun and no section/phase/final gate or integration closure is claimed.

Initially classified **verification**, completion target **runtime capability**:
run existing default-startup/route/client/projection and mounted suites plus a
controlled disposable browser smoke. RED initially skipped because no new
behavior was planned; the concrete checks would expose absent registration,
wrong DTO consumption, stale authority, duplicate mutations and lost selection.
ICL-2/PIL-63 is progressed, still In progress; final ownership remains 5.3–5.4.
No new configuration, runtime dependency, provider/model or credential.

### Executed integration and behavior correction

- `npm test -- tests/34_render-readiness-timeout tests/19_fix-render-package-handoff-selection tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-startup.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-backend-lifecycle.test.ts tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx --maxWorkers=1`
  initially ran inside the sandbox: **six failed / 367 passed**. Four failures
  were explicit localhost `listen EPERM`; two discovery process assertions also
  failed (missing child output and timeout instead of output-limit error).
  Rerunning the exact command with the necessary sandbox escalation passed
  **23 files / 373 tests**, no skips. Do not count the first result as a passing
  gate or erase its genuine assertion failures. All six failed scenarios pass
  in the unrestricted rerun. Supplemental logs:
  `/tmp/readiness-task45-integration.log` and
  `/tmp/readiness-task45-integration-unrestricted.log`.
- Integration contract inspection found a task-4.4 guard error: actual flat
  `ApprovalRecord` has **no projectId**. Its enclosing project-scoped workflow
  response and route provide project scope. Reclassified the correction as
  **behavior**, retained owned package/preflight project checks, and replaced
  the package fixture's fabricated approval fields with `currentApproval
  satisfies ApprovalRecord` (stage/artifactId/version/hash/approvalId/actor/time).
- Public RED before the correction:
  `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx -t 'without an authoring-task|saved successor' --maxWorkers=1`
  → **two failed / 132 unselected**, ready Start disabled for real-shaped flat
  approval. Removed only the nonexistent approval.projectId requirement;
  exact enclosing workflow/preflight/package project, approval ID, artifact
  version/hash and all other freshness/ownership guards remain.
  Supplemental `/tmp/readiness-task45-approval-red.log`.
- GREEN:
  `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
  → **134/134 passed**, 7.82 s, supplemental
  `/tmp/readiness-task45-approval-green.log`.
- Final production/test tree frontend regression:
  `npm test -- tests/*/*.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts --maxWorkers=1`
  → **45 files / 369 tests passed**, no skips, **91.58 s**. Nine pre-existing
  act warnings remain in discovery-browser cases; no package-suite warning.
  Supplemental `/tmp/readiness-task45-frontend.log`.
- `npm run build` → **exit 0**, `tsc --noEmit`, supplemental
  `/tmp/readiness-task45-build.log`. `node --check
  openspec/changes/render-readiness-timeout/evidence/task-45-runtime-smoke.mjs`
  and `git diff --check` pass. No behavior changed after those checks.

### Browser verification harness and exact pause

Inspectable manual smoke (not a new test suite):
[`task-45-runtime-smoke.mjs`](task-45-runtime-smoke.mjs), invoked from repository
root with `node --import tsx
openspec/changes/render-readiness-timeout/evidence/task-45-runtime-smoke.mjs`.
Requires sandbox escalation for disposable loopback servers/Chromium.

Planned proof uses existing `defaultProject`/persisted-package helpers to make a
new `/tmp/video-creator-workspace-*` project with deterministic search/PCM speech/
alignment. All package/task/upstream/member/approval services, startup/worker,
HTTP routes, typed client, canonical projection, Vite and Chromium remain real.
Only tool availability is deterministic, with controlled disk pending/rejection.
Synthetic prior-success metadata is seeded through public attempt persistence
and workspace registration to verify display preservation; it is not encoder,
playable-media or representative performance evidence. No Start-render call is
made. No live/captured approved project is used or modified.

The intended browser sequence is HTTP-200 invalid member import with exact-task
recovery → restored member, valid import → saved/checking → named disk inspection
failure → one narrow GET retry (still unapproved) → exact approval → saved/checking
→ failure → one narrow GET retry → matching ready, plus late-dashboard tab/task
preservation, prior-output evidence and narrow viewport inspection. **These
acceptance claims remain unproven until the smoke completes.**

Executed launcher corrections/failure:
1. The first launcher imported backend startup before setting NODE_ENV=test;
   import attempted auto-start on 127.0.0.1:5174 and was denied `EPERM` inside
   the sandbox. Moved the test environment assignment ahead of all dynamic
   startup imports. No app mutation or render occurred; worktree inventory
   showed only intended tracked edits and the new evidence harness.
2. The first unrestricted disposable setup created/sealed the package but the
   harness incorrectly expected finalizer status `finalized`; actual existing
   status is `created`. Corrected the harness to its public finalizer contract.
   Temporary project was cleaned up. Evidence root
   `/tmp/readiness-task45-browser-R2T7MT` retains failure report.
3. The next run sealed the disposable package and reached real browser default
   GET routes (discovery, project projection, render, production workflow all
   HTTP 200). It then checked Render-tab visibility before navigation completed,
   attempted the hidden desktop `.vc-workflow-disclosure > summary`, and timed
   out after 20 seconds. Screenshot/page text show Render actually loaded, the
   exact selected task and seeded prior output remained visible; **no browser
   import/approval or readiness-retry acceptance was reached**. Cleanup awaited
   browser, Vite, Fastify and fixture workspace shutdown/removal. Failure report,
   screenshot and synthetic page text:
   `/tmp/readiness-task45-browser-uyV1im/{report.json,failure.png,failure-page.txt}`.

Diagnosed correction: await attachment of the production tablist and target tab
before its visibility/disclosure decision. The manual harness has **not yet been
edited or rerun** for that correction. Apply's execution-safety reference says
invocation mistakes may “rerun at most twice”; that correction limit was reached.
An asynchronous user question requests explicit permission to fix synchronization
and resume the smoke, or write an incomplete handoff. Dependent browser work is
paused awaiting that answer; unaffected frontend/build checks above completed.

Progress remains **18/23**, Phase 2 **4/9**. Task 4.5 is In progress, Section 4 and
Phase 2 incomplete. ICL-2/PIL-63 remains In progress with this contract correction
and partial verification; runtime/browser acceptance is still owned by 4.5.
No Closed/Deferred transition. ICL-1/PIL-62 performance/preservation and
ICL-3/PIL-64 setup/docs remain with Section 5. The current active handoff still
represents the old 4.3 checkpoint; task-4.4 proof and this in-progress section are
required current context before resuming. No handoff replacement is claimed.

## Task 4.5 — verified acceptance

This section supersedes the **pause/current-state instructions** in
[4.5 in progress](#task-45--in-progress), preserving its unique contract RED,
integration results and initial smoke history as historical evidence. The user
explicitly authorized “yea fix it and continue” after the harness retry-limit
pause. Task 4.5 is now complete; Section 4 is complete, Phase 2 remains incomplete.

Classification ultimately **behavior**, completion level **runtime capability**
for the default shell's import/approval/readiness/retry path. It began as
verification; real contract and browser failures required scoped behavior fixes.
No batch or Section 5 task was started. Existing Phase 2 interface approval,
`tests/34_render-readiness-timeout/` and `npm run build` remain binding.

### Integration findings, RED and implementation

1. **Real approval shape:** the earlier public RED (two selected failures) and
   134-case GREEN prove the correction to flat `ApprovalRecord`, which carries
   approval ID/artifact version/hash but no projectId. Scope remains bound by
   the route/workflow and package/preflight identities; no guard was weakened
   against another project/package/version/hash/approval. See the preceding
   [executed correction](#executed-integration-and-behavior-correction).
2. **Initial/reopened busy has no saved action:** the real browser successfully
   proved both saved-action flows and ready Start, then returned to Render.
   Direct preflight could be ready while the independent full workflow returned
   the legitimate inspection-busy resource. Start correctly stayed disabled,
   but the UI exposed no narrow retry outside saved-action feedback. This is a
   product reachability gap, not a failed harness invocation. Public runtime
   RED: `/tmp/readiness-task45-browser-diIxhr/report.json`, with selected task,
   readable preview/output and ready preflight beside busy workflow authority.
3. Added three public mounted RED cases before the initial-retry implementation:
   `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx -t 'without a saved action' --maxWorkers=1`
   → **three failed / 134 unselected**, missing Retry readiness check for initial
   workflow busy/timeout or direct-preflight busy. Supplemental
   `/tmp/readiness-task45-initial-retry-red.log`.
4. `PackageActionState.kind` now additionally permits **inspect**. The hook's
   existing `retry()` can create an inspection-only owner in the current context
   when no failed saved action owns it. It performs one existing narrow GET,
   reuses the same context/read-generation/cancellation/evidence guards and
   publishes no mutation or dashboard work. Existing failed saved-action retry
   retains its original acknowledgment. Inspection-only feedback is labeled
   **Render readiness check**, never Package imported/Approval saved, and has
   no saved identity or result that could confer authority. Duplicate clicks are
   suppressed synchronously by the existing owner/read-status mechanism.
5. The package UI exposes initial retry for unavailable package evidence or
   unavailable/inspection-failed preflight, including reopened busy resources.
   Genuine domain recovery remains visible; the new retry does not clear it or
   rerun import/approval/authoring/render. Readable partial readiness stays
   labeled current when only preview is unavailable. An initial GREEN candidate
   incorrectly changed that label; restored it and retained the original test.
   Type narrowing for failure details was corrected before final build.
6. Added passing inspection-only transport-failure→retry and late-success/failure
   after navigation cases. Their first invocation waited for DOM inside an act
   callback that held the navigation update; moved the DOM wait before act.
   This was test synchronization, not application RED. Final package suite is
   **140 cases**: all previous 134 plus six initial/inspection-only recovery cases.
7. The browser's functional assertions then passed, but its 390px check exposed
   long canonical paths/hashes overflowing the package panel. Public visual RED:
   `/tmp/readiness-task45-browser-YCajP3/failure.png` and its failed document-width
   assertion. Scoped `.workflow-panel` styles use a shrinkable grid column and
   text wrapping, with a constrained handoff select. No new low-signal CSS unit
   test was added; the exact browser width assertion and screenshot verify it.

These are frontend wiring/presentation changes to the approved read-only retry
contract. There is no new backend endpoint/query, public persisted schema,
credential, provider/model, port, runtime dependency, cache or launch policy.
The additive frontend action discriminant and initial ownership branch are the
new consumer contracts to carry into the final public-surface audit.

### Smoke synchronization and cleanup

The two-line tab attachment wait corrected the user-approved navigation issue.
Subsequent actual inspection-busy responses identified distinct response versus
cleanup and dashboard-read ownership; the admission policy was retained.
The harness now observes existing **inspection-cleanup settled** diagnostics
before fresh retries, keeps dashboard delivery independent, awaits the exact
released dashboard response, and waits for reopened task resources before
examining controls. Controlled disk entry has a bounded wait.

An intermediate unbounded disk gate waited after approval's narrow read had
already returned busy. A read-only preflight request to the specifically
identified disposable backend released that gate so the harness's finally block
could run. `/tmp/readiness-task45-browser-QQXHY1/report.json` records awaited
browser/Vite/Fastify/workspace cleanup. No mutation or render was used for that
recovery. All completed failed harness runs retained failed status; none is
substituted for the final passing run.

### Executed default-runtime browser acceptance

Exact command, run outside the sandbox for disposable loopback/Chromium access:

```bash
node --import tsx openspec/changes/render-readiness-timeout/evidence/task-45-runtime-smoke.mjs
```

**Exit 0: 11 checks passed.** Inspectable
[harness](task-45-runtime-smoke.mjs) and durable
[full result/request report](task-45-runtime-smoke-report.json). Supplemental log
`/tmp/readiness-task45-browser-pass.log`; screenshots under
`/tmp/readiness-task45-browser-CMFwXE/`. The final narrow screenshot was visually
inspected. The durable JSON/assertions/results below carry the proof; temporary
screenshots/logs are supplemental.

Actual startup and reachability:
- Existing disposable production fixture prepares current sources/editorial,
  PCM audio/alignment, pacing/timeline, registered graphics and a sealed package
  through public services/helpers in a fresh `/tmp` workspace. Startup rebuilds
  a fresh default graph, default read-only inspection workers, Fastify routes and
  canonical projection. Vite serves the real App; Chromium uses its real typed
  client over HTTP, with no fabricated route DTOs.
- Search, speech/alignment and tool availability are existing deterministic
  external boundaries. Controlled disk waiting/rejection creates actual named
  inspection failures through the default worker/parent integration. Prior
  output metadata is seeded through public attempt persistence and workspace
  registration; this is readable-history proof, not playable-media/encoder proof.
- Browser traffic records **21 HTTP 200 responses**. A successful transport can
  carry domain-invalid import or blocked/busy/check-failed readiness; those
  outcomes are inspected and never treated as successful mutation/ready authority.

Acceptance-to-proof map:
- **HTTP success is not domain success:** change a sealed candidate member, then
  import the exact selected task. HTTP 200 / `invalid` retains its exact member
  path/task recovery and seeded prior output, shows no saved action and disables
  Start. Restore the fixture bytes before the deliberate successful import.
- **Immediate import acknowledgment:** HTTP 200 / imported is visible while both
  the disk check and separate dashboard delivery are held. Prior output remains
  inspectable and Start stays disabled. A thrown disk check becomes blocked
  preflight with **inspection-check-failed / check=disk**, saved acknowledgment
  survives, and the read-only retry remains enabled.
- **Fresh import retry:** after actual cleanup, one GET to package-readiness with
  the exact selected task and no other browser request refreshes current package
  evidence. Start remains disabled because real package approval is missing.
- **Immediate exact approval acknowledgment:** one approval submits sealed version
  and hash, returns approved, and shows Approval saved/checking before the held
  check/dashboard. The same real disk-failure path preserves saved approval and
  disabled Start. After actual cleanup, one narrow GET returns current ready
  preflight, exact matching package/flat approval IDs and enables Start.
- **Late dashboard and selection:** navigate explicitly to Sources before releasing
  approval's dashboard response. Sources and task URL remain selected; stale
  saved feedback does not return. Reopen Render, retain the exact handoff and
  prior output, and use the newly available inspection-only retry if a normal
  concurrent read reports busy. That retry is exactly one narrow GET, enables
  Start only after current matching readiness and never invents a saved action.
- **No duplicate side effects:** browser totals are **two imports** (one intentional
  invalid, one valid), **one approval**, **one genuine invalid-import rerun
  instruction**, **zero package-request creations**, **zero render starts** and
  zero browser page errors. Five narrow GETs comprise two post-save checks and
  three explicit retries; each retry's isolated request delta is exactly one GET.
  Fixture setup created its task before browser counting, not as an implicit UI
  replacement request. Canonical before/after open projections both select Render.
- **Narrow inspection:** at **390 × 844**, exact-package Start remains enabled and
  document scroll width does not exceed client width. Paths/hashes wrap and
  readable package/approval/preview/output evidence remains visible.
- **Preservation/cleanup:** candidate entrypoint bytes equal the original after
  the temporary tamper/restore cycle. Awaited browser, Vite, backend and fixture
  workspace cleanup all completed; the durable report records all four true.
  No generated server/PID files remain in the repository. No live/captured
  approved project, provider execution or render was used.

### Final task checks

- `npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
  → **exit 0, 140/140**, 7.80 s; final scoped proof before the CSS-only correction.
  Supplemental `/tmp/readiness-task45-focus-final2.log`.
- `npm test -- tests/*/*.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts --maxWorkers=1`
  → **exit 0, 45 files / 375 tests**, no skips, **96.03 s**, on final source/test
  tree including the CSS correction and all 140 package cases. Supplemental
  `/tmp/readiness-task45-frontend-final.log`. Existing nine discovery act warnings
  remain; the package suite emits none.
- `npm run build` → **exit 0**, final `tsc --noEmit`; supplemental
  `/tmp/readiness-task45-build-final2.log`.
- The earlier **23-file / 373-test** integration run remains subject-specific
  backend/default route/worker/typed-client proof on unchanged backend code;
  it is not presented as a new post-UI-correction suite. The actual final browser
  run above reaches those unchanged default services with the new frontend.
- `node --check openspec/changes/render-readiness-timeout/evidence/task-45-runtime-smoke.mjs`
  and `git diff --check` pass. Strict OpenSpec, task/status/link audit follow the
  checkbox update below; no further source behavior change is planned.

ICL-2/PIL-63 remains **In progress**, now with default shell runtime acceptance;
**5.3–5.4** still own repository-wide regressions and final integration audit.
ICL-1/PIL-62 retains **5.1/5.3–5.4** representative performance/preservation;
ICL-3/PIL-64 retains **5.2–5.4** setup/docs/configuration. This synthetic workload
with deterministic tool availability is **not representative under-ten-second
successful-ready proof**. No Closed/Deferred transition or whole-change gate.
Task **4.5 complete**: **19/23 overall · Phase 2 5/9 · Section 4 all five done**.
Stop before Section 5 for the user's continuation/handoff decision.

## Section 4 continuation assessment

Recommendation: **write a mid-phase handoff and continue in a fresh session**.
- Current load: substantial UI authority, race ownership, real default runtime,
  browser synchronization and verification evidence is loaded. No platform
  context meter is available; no numerical remaining-token claim is made.
  The UI findings are resolved and recorded rather than left as tacit state.
- Next workload: Section 5 has four tasks covering the same-workload actual/
  captured successful-ready measurements, budget/tool/setup documentation,
  repository-wide regression/build/preservation checks, and final public-surface/
  dependency/configuration/ledger closure. Representative performance remains
  genuinely unproven and may require a material follow-up decision. That backend
  measurement and final-audit scope benefits from focused fresh context.
- Recoverability: task/ledger state, exact commands, 4.4/4.5 scenario evidence,
  actual flat ApprovalRecord contract, inspection-only action type, read ownership
  and durable browser report are inspectable. Next task is unambiguously 5.1;
  build remains `npm run build`, final suite `npm test -- --maxWorkers=1`.
  A new handoff can point at these exact sections and Phase 1's workload baseline
  without loading superseded browser failures. The current handoff still records
  the older 4.3 checkpoint until the user chooses its replacement.

No Section 5 classification, measurement, documentation change or final gate has
started. No new handoff is claimed before the user's choice.

Post-checkbox task-4.5 audit: strict OpenSpec validation, diff whitespace and smoke
syntax checks pass. CLI confirms **19/23 complete, four remaining, next 5.1**.
Targeted audit verifies all current task-4.2–4.5 ledger evidence anchors,
reciprocal PIL-62–64/local In-progress statuses, Phase 2 5/9 and the durable
11-check passing report/cleanup. Project counts remain 53 Closed / 3 Deferred /
6 In progress / 2 Open; local 3 In progress. No source changed after final
passing browser/frontend/build checks. No section handoff replacement or
Section 5 work occurred before the user's boundary decision.

## Superseded task-4.3 handoff after Section 4

Historical Phase 2 task-boundary checkpoint at 17/23 after 4.3. It is superseded
by the completed Section 4 handoff at 19/23. Its worktree metadata and unfinished
4.4/4.5 instructions describe that earlier boundary, not current state. Relative
links are rebased for this evidence directory; active markers are historical.
Reversing only those transformations reproduces the complete prior handoff
byte-for-byte (SHA-256 83f862b4dff9d352eb1948eaa5eb64bee2e26fe59c68d7a2a9dae526e3b2b2bb).

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 Task Handoff — INCOMPLETE

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**User choice:** “Ok do the handoffs” after task 4.3; stop for fresh context.
**Boundary:** User-selected task boundary; Section 4 and Phase 2 remain incomplete.
**Progress:** **17/23 overall · Phase 2 3/9**. Sections 1–3 complete; Section 4:
4.1–4.3 complete, 4.4–4.5 pending; Section 5: all four tasks pending.
**Last completed task:** 4.3 — readable evidence, qualified recovery, read-only retry.
**Next task:** **4.4** — latest matching ready preflight, no active attempt/current
recovery guards, and project/task/package/navigation/request-generation races.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` (`tsc --noEmit`), passed on final source; unchanged
[approved decision](phase-2.md#approved-scope-and-interfaces).
**Worktree:** HEAD `812f872` (“Phase 1 Complete”); all Phase 2 changes are uncommitted.
Preserve tracked edits and **untracked** hook/panel/test/evidence files. No commit
or task-4.4 implementation was created in this session.

## Resume decisions

- Resume **incomplete Phase 2 at 4.4**. Reuse approved scope/interfaces after
  handoff/code/ledger cross-check and focused rerun; no repeated Phase 2 approval
  unless an interface or contract materially changes.
- Ask **after every completed task** whether to continue or create a mid-phase
  handoff. Do not batch tasks or start the next task without that choice.
- User reported 302K context used and ~100K reorientation cost. Fresh context was
  selected for substantial race work; [assessment and audit targets](phase-2.md#task-boundary-handoff-after-43).
  Read exact required sections below, not whole historical evidence files by default.
- Behavior tasks require public RED–GREEN–REFACTOR. 4.1 was test-only
  characterization; its old gap assertions were deliberately replaced in 4.2/4.3.
  Some **Start eligibility gaps remain** in the 41-case mounted suite for 4.4 to
  replace with meaningful failing acceptance. Do not preserve unsafe Start behavior.

## Verified current state

- Import/approval acknowledges authoritative **domain success** immediately for
  the initiating project/task and known exact saved package. Existing import
  `result.renderPackage.identity` and approval `artifactVersion/artifactHash`
  suffice; no backend response/schema change was added.
- `usePackageAction` starts narrow readiness and canonical `openProject` dashboard
  reconciliation independently. Mutation outcomes: `saved | domain-failed |
  superseded`; read outcomes: `success | failed | superseded`. State phase:
  `mutating | checking | refreshed | refresh-failed`. Failed reads do not undo save.
- Retry performs **only** `readProductionPackageReadiness(projectId, taskId,
  {signal})`, preserving saved result/identity and dashboard outcome. Per-read
  generation/status and cancellation suppress duplicate retry clicks. No repeat
  import/approval/request/rerun/authoring/render or dashboard/full-stage fan-out.
- `PackageReadableEvidence` is display-only history. `PackageEvidencePanel`
  freshness: `current | checking | unavailable | prior`; preserved preview refs,
  settings, identity, warnings and approval records are not current authority.
  Actual member/upstream/task/HTTP-success domain failures remain visible. Post-save
  `inspectedTaskStatus` distinguishes prior failed authoring from newly read recovery.
- Narrow reducer merge replaces current package/render resources, keeps other
  request/quality evidence; dashboard reducer applies canonical projection without
  reclaiming tab/stage data or clearing unrelated pending/error state. Basic late
  read/navigation cases pass. **Full authority/generation/race acceptance is 4.4.**
- Existing package-control test client now implements the narrow API boundary;
  exact approval identity and HTTP 409 replacement-conflict assertions are retained.

## Next-task risks and exact seams

**Observed unfinished behavior:** `RenderTab.canStart` in
[`App.tsx`](../../../../../src/frontend/App.tsx) still accepts old normalized ready status
plus no active attempt/recovery. It does not yet revoke Start on pending/error or
compare exact current package/approval/preflight identities. `readRenderStageData`
also drops raw preflight package evidence in its normalized view.

**Do not confuse feedback ownership with authority:** hook `owns()` allows origin
or saved identity, and absent readable identity, to retain truthful acknowledgment.
Retained evidence and saved approval must never unlock Start.

Actual `ShellRenderPreflightDto` aliases `RenderPreflightResult`; its optional
`renderPackage: RenderPackagePreflightSummary` extends execution input and carries
project/package/version/hash and **approvalId**. Available workflow approval is the
**ApprovalRecord itself**, with approvalId/artifactVersion/artifactHash. Some existing
UI fixtures use underspecified ready preflight or nested approval wrappers. Expand
fixtures to real authority contracts; do not let their omissions weaken new guards.

Source-audit targets, **not executed failure claims**: hook/read generations versus
generic `refreshWorkflow`/stage loading/polling; reducer publication currently has
project/task checks without a unified request generation; local import recovery
feedback uses project/task ref checks before hook completion. Exercise mutation,
retry and dashboard late success/failure after project/task/package/navigation or
newer request changes, including newer busy/error ownership. Precise targets are
in the linked [handoff assessment](phase-2.md#task-boundary-handoff-after-43).

## Focused verification to rerun on resume

```bash
npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts tests/19_fix-render-package-handoff-selection/frontend-package-mutation-recovery.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx --maxWorkers=1
```

Handoff rerun: **6 files / 74 tests passed**, 6.99 s. Last complete frontend check:
`npm test -- tests/*/*.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts --maxWorkers=1`
→ **45 files / 276 tests passed**, 98.60 s; `npm run build` passed. No source changed
after those final checks. Nine act warnings are confined to existing discovery
tests; package tests emit none. [Exact task proof](phase-2.md#task-43),
[handoff proof](phase-2.md#task-boundary-handoff-after-43).
This is **not** a Phase 2/full-repository/final gate. Retain
`npm test -- --maxWorkers=1` and `npm run build` for the required final gate.

## Required context

- Complete [tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md)
  and change specs: [shell](../specs/local-frontend-backend-shell/spec.md),
  [renderer](../specs/storyboard-renderer-output/spec.md),
  [package](../specs/render-package-lifecycle/spec.md).
- Complete shipped [shell](../../../../specs/local-frontend-backend-shell/spec.md),
  [renderer](../../../../specs/storyboard-renderer-output/spec.md),
  [package](../../../../specs/render-package-lifecycle/spec.md) for 4.4; shipped
  [numeric](../../../../specs/numeric-speech-normalization/spec.md) before dependent numeric
  or representative-backend work, preserving Phase 1 authority semantics.
- [Phase 2 interface approval](phase-2.md#approved-scope-and-interfaces),
  [4.2 interfaces/ownership](phase-2.md#task-42),
  [4.3 interfaces/scenario map](phase-2.md#task-43),
  [current boundary/audit targets](phase-2.md#task-boundary-handoff-after-43).
- [Phase 1 public contract sweep](phase-1.md#phase-1-public-surface-sweep)
  and [approved backend DTO/worker contract](phase-1.md#task-32-interface-checkpoint--approved).
  Reuse their read-only worker, deadline/cleanup and launch invariants below.
  Do not bulk-load superseded handoffs or repeated historical test logs.
- Current [`use-package-action.ts`](../../../../../src/frontend/use-package-action.ts),
  [`app-state.ts`](../../../../../src/frontend/app-state.ts),
  [`package-evidence-panel.tsx`](../../../../../src/frontend/package-evidence-panel.tsx),
  [`production-workflow-presentation.ts`](../../../../../src/frontend/production-workflow-presentation.ts),
  and App context/generic refresh, RenderTab, package controls and render-data parser.
  Cross-check typed API/DTO and actual render-package/approval shapes as consumed;
  [new mounted cases](../../../../../tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx)
  plus the focused legacy selection/conflict/reconciliation tests anchor behavior.
- [Local ledger](../integration-ledger.md); [project index/active](../../../../../planning/integration-ledger.md)
  PIL-62–64; [archive](../../../../../planning/integration-ledger-closed.md) PIL-15/17/60/61
  only for relied-on historical contracts. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Backend and preservation invariants

- **15,000 ms** inspection/workflow budget; discovery **min(5,000 ms, remaining)**;
  render/output policies unchanged. Response deadline is not actual cleanup.
  Renderer admission stays per project through worker exit/root/uncancellable I/O
  settlement; workflow admission is per project/resource/task. No completed cache.
- Preserve both fresh domain passes, actual member/source/document rereads,
  compact numeric authority with independent raw/envelope checks, activation
  barriers, exact approval binding, and fresh enqueue/immediate pre-command checks.
- Workers remain strictly read-only/provider-free. Pending narration recovery
  blocks before writes; ordinary narration owns repair. Auxiliary reads cannot
  initialize/reconcile/execute providers/tools/assessments/download or import startup.
  Full workflow preflight is domain-only/forced blocked; narrow/direct/Start run
  full checks. Optional domain-evidence absence is not a missing-package verdict.
- `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`
  returns projectId, packageHandoffs, packageHandoff, packagePreview, packageReadiness,
  packageApproval, render. Workflow resources use **state/value**, nested render
  resources **state/data**, both `available | blocked | empty | unavailable`.
  Named inspection busy/timeout/cancel/check failure is read-only retry, not authoring
  failure. Existing domain blocked/empty results retain their genuine recovery.
- Shutdown permanently stops service instances; create fresh graphs for restarted
  fixtures. Preserve canonical dashboard projection and known missing-package versus
  transient unavailable/stale precedence. No new config/dependency/persisted schema.
- **Do not mutate/import/approve/regenerate or render** live
  `/mnt/e/Video_Projects/story-of-jesus`. Preserve captured roots
  `/tmp/render-readiness-captured/workspace/story-of-jesus` and
  `/tmp/readiness-baseline-2/workspace/story-of-jesus`; consult
  [preservation baseline](preservation-baseline.json) before recapture.
  No live/captured work, render or new download was performed in 4.1–4.3.

## Integration status and remaining owners

Project **53 Closed / 3 Deferred / 6 In progress / 2 Open** (64 IDs); local
**3 In progress**. No Closed/Deferred transition. No formal blocking change;
other Deferred/acoustic owners unchanged.
- **ICL-1/PIL-62:** 5.1 successful-ready measurement/performance follow-up;
  5.3–5.4 final regression/preservation/authority audit. Original copied graph
  ~185 s, overlap ~365 s; controlled package passes reduced four to two, timeline
  calls to two. **Representative successful-ready under ten seconds is unproven**;
  bounded timeout is not performance acceptance. Actual backend was inaccessible
  in baseline; parent I/O can outlive response and retain admission.
- **ICL-2/PIL-63:** 4.1–4.3 are verified UI boundaries; **4.4** matching Start/
  complete race guards, **4.5** default HTTP/client/projection/browser acceptance,
  **5.3–5.4** final audit remain. No whole frontend/runtime closure claimed.
- **ICL-3/PIL-64:** **5.2** effective budgets/busy/check failure/retry/diagnostic
  docs and existing tool/storage first-use setup; **5.3–5.4** final configuration
  audit. Existing tool/worker cleanup proof remains Phase 1; no new env/key/model.
  Eight opt-in render/browser/creative tests from the Phase 1 gate remain unrun.

**History:** prior completed Phase 1 handoff is safely
[archived](phase-1.md#superseded-phase-1-completed-handoff).
**Resume:** clear context → `$openspec-apply-change render-readiness-timeout`.
Resume **4.4** after incomplete-phase cross-check/focused rerun; stop after that
completed task for the user's continue-or-handoff decision.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Section 4 handoff verification

User explicitly selected **“create the handoffs”** after the completed Section 4
checkpoint. This is a user-selected incomplete-Phase-2 section handoff, not a
Phase 2/final gate: **19/23 overall, Phase 2 5/9**, Section 4 all five tasks done,
Section 5 all four pending, exact next task **5.1**. No Section 5 work was started.
Recommendation and context/workload/recoverability factors are recorded in
[the assessment](#section-4-continuation-assessment).

Focused handoff command:
`npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
→ **exit 0, 1 file / 140 tests passed**, no skips, **7.64 s**; supplemental
`/tmp/readiness-section4-handoff-focus.log`. No production/test source changed
since task 4.5's final **45 files / 375 frontend tests**, final `npm run build`,
and **11-check default browser smoke**. Handoff edits are documentation only;
final task proof and browser report remain authoritative. Final repository check
`npm test -- --maxWorkers=1` and build remain required at 5.3/final gate.

Current branch `render-readiness-timeout`, publication-time HEAD `45ee884`.
Preserve all uncommitted 4.4/4.5 changes, plus untracked manual browser harness
and durable JSON report. No commit or new browser/backend/project operation was
created for this handoff. Existing live/captured workload was not measured or
changed. Baseline metadata was inspected for accurate resume pointers only.

Project index still has **64 unique IDs: 53 Closed / 3 Deferred / 6 In progress /
2 Open**; local **3 In progress**. PIL-62–64/ICL-1–3 reciprocal statuses and proof
links are reconciled. No closure/deferral/archive transition. Final configuration
and performance owners remain the exact Section 5 tasks named in the current
handoff and ledgers; other acoustic and Deferred owners remain unchanged.

The previous complete 4.3 handoff is preserved under
[historical checkpoint](#superseded-task-43-handoff-after-section-4), with historical
markers and relative links rebased. Reversing only those transformations compares
byte-for-byte with the old handoff (13,190 bytes); its SHA-256 is recorded with the
archive copy. A temporary original recovery copy is supplemental at
`/tmp/readiness-section4-prior-handoff.md`.

The new `handoff.md.next` is published only after auditing progress/next task,
branch/build continuity, code contracts, all scoped file/anchor links, reciprocal
ledgers, browser report, predecessor preservation and the single active marker.

Publication checks passed on both `handoff.md.next` and the atomically replaced
`handoff.md`: 19/23 and Phase 2 5/9 counts, next 5.1, 64 unique project index IDs,
reciprocal PIL-62–64/ICL statuses, **123 scoped file/anchor links**, actual source
contracts/build continuity, the passing 11-check runtime report, one active
mid-phase marker and complete prior-handoff reverse-transform SHA-256 equality.
`openspec validate render-readiness-timeout --strict` and `git diff --check` pass;
CLI confirms 19 complete / four remaining / next 5.1. The temporary sibling no
longer exists. New handoff is the single authoritative incomplete-phase resume
source. No source/test changes or Section 5 work occurred during publication.

## Superseded Section 4 handoff before performance follow-up

Historical incomplete-Phase-2 Section 4 checkpoint; superseded by the user-authorized Section 6 continuation. Original source base was the change root. Complete content retained below with relative links rebased and markers made historical. Original SHA-256: `3eb94ac7a1619581dfe5b9dd7d6bb2fd1e09da24393649f1942a51d1bd3d17d5`.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 Section Handoff — INCOMPLETE

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**User choice:** “create the handoffs” after completed task 4.5 / Section 4.
**Boundary:** Section 4 complete; Phase 2 remains incomplete. Stop for fresh context.
**Progress:** **19/23 overall · Phase 2 5/9**. Sections 1–4 complete; 5.1–5.4 pending.
**Completed section:** 4 — Separate mutation success from readiness refresh.
**Next section:** 5 — Measure and close the default operator workflow.
**Last completed task:** 4.5 — default route/client/projection/browser acceptance.
**Next task:** **5.1** — read-only same-workload successful-ready measurements,
15-second bounded failure, overlap/admission and actual cleanup evidence.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` (`tsc --noEmit`), unchanged
[approved decision](phase-2.md#approved-scope-and-interfaces).
**At publication:** HEAD `45ee884` (“Task 4.3 Done”); 4.4/4.5 source/test/document
changes are uncommitted. Preserve all tracked changes and the **untracked**
`evidence/task-45-runtime-smoke.mjs` and `evidence/task-45-runtime-smoke-report.json`.
No commit was created by apply. Compare code/evidence if later commits change metadata.

## Resume scope and user protocol

- Resume **incomplete Phase 2 at 5.1**, not a fresh phase. Cross-check this handoff,
  relevant ledger/proof and code, then rerun its focused command before edits.
  Reuse the approved Phase 2 scope/interfaces unless materially changed.
- Ask **after every completed task** whether to continue or write a mid-phase
  handoff. Do not batch tasks or begin the next task before the user's choice.
- Section 4/runtime acceptance is verified. The earlier 4.5 in-progress/pause
  section and preserved 4.3 checkpoint are historical; **no harness approval or
  unresolved UI bug is pending**. Use the final verified-acceptance proof below.
- Recommendation was fresh context: substantial UI/race/runtime verification
  context was loaded; Section 5 shifts to profiling/docs/final closure. Decisions,
  exact commands and remaining owners are recoverable. No numerical context
  meter was available. [Boundary assessment](phase-2.md#section-4-continuation-assessment).

## Focused verification to rerun on resume

```bash
npm test -- tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1
```

Handoff rerun: **1 file / 140 tests passed**, 7.64 s, no skips. Current final
frontend/presentation regression:
`npm test -- tests/*/*.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.test.ts --maxWorkers=1`
→ **45 files / 375 tests passed**, 96.03 s; `npm run build` passed on final source.
Nine existing act warnings are confined to discovery-browser cases; package cases
emit none. Actual default-runtime browser smoke: **11 checks passed** with all
cleanup complete; [durable report](task-45-runtime-smoke-report.json).
These are Section 4/task checks, **not a Phase 2/full-repository/final gate**.
Final commands remain `npm test -- --maxWorkers=1` and `npm run build`.
[Task proof](phase-2.md#task-45--verified-acceptance),
[handoff proof](phase-2.md#section-4-handoff-verification).

## Contracts carried into measurement and final audit

- **15,000 ms** renderer/workflow inspection budget; discovery
  **min(5,000 ms, remaining)**. Render execution/output inspection policies are
  separate. A response deadline is not actual settlement: renderer admission
  remains per project through worker exit/root/uncancellable I/O cleanup;
  workflow admission is per project/resource/task. No completed-result cache.
- Preserve both fresh domain passes, actual member/source/document reads,
  compact numeric authority, independent raw/envelope checks, activation barriers,
  exact approval binding and fresh enqueue/immediate pre-command validation.
  Workers remain strictly read-only/provider-free; inspection must not repair,
  initialize/reconcile registrations, execute providers/assessments/tools in
  workers, download assets or import application startup. Ordinary mutation
  paths retain repair ownership. Shutdown permanently stops service instances;
  restarted fixtures need a fresh graph.
- Full workflow preflight is domain-only/forced blocked; direct/narrow/Start do
  full checks. Optional absent domain evidence is not a missing-package verdict.
  Preserve canonical dashboard projection and known missing/stale/transient
  precedence. [Exact backend contracts](phase-1.md#phase-1-public-surface-sweep).
- Narrow route:
  `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`.
  It returns projectId, packageHandoffs, packageHandoff, packagePreview,
  packageReadiness, packageApproval, render. Workflow resources use **state/value**;
  nested render resources **state/data**; both use available/blocked/empty/unavailable.
  Preflight remains ready/blocked; inspection failures are named read-only retry.
- The real workflow approval value is a flat **ApprovalRecord** with approvalId,
  artifactVersion/artifactHash and stage/artifactId/actor/time: **no projectId**.
  Project scope comes from route/workflow plus package/preflight identities.
  Ready preflight's renderPackage carries project/package/version/hash/approvalId.
  Do not weaken these contracts to fit old incomplete or wrapped fixtures.
- `usePackageAction` retains immediate domain-success acknowledgment and independent
  narrow readiness/dashboard outcomes. Its action kind now additionally supports
  **inspect** for initial/reopened unavailable checks: one narrow GET, no saved
  acknowledgment, mutation or dashboard read. Existing saved-action retry retains
  the saved result. Feedback is not render authority; prior evidence is display-only.
- Start requires latest complete matching preflight/package/approval/task evidence,
  readable non-active attempt state and current recovery guards. Saved identity
  can veto but never grant authority. Shared stage/dashboard request generations,
  context cancellation and per-project pending-mutation/settlement-read barriers
  reject obsolete results and reads begun before a mutation settled.
- Normal initial/reopened concurrent reads may legitimately report busy. The UI
  now exposes read-only retry even without a saved action; preserve busy/cleanup
  policy rather than inventing a cache. Scoped package evidence wrapping keeps
  paths/hashes/selects within narrow viewports.
  [4.4 authority/races](phase-2.md#task-44),
  [4.5 current UI contracts](phase-2.md#integration-findings-red-and-implementation).

## Task 5.1 workload and preservation boundary

**Representative successful-ready under ten seconds is still unproven.**
A timeout, a smaller synthetic fixture or mocked tool availability is not its proof.
Baseline graph ~185 s; controlled two-graph overlap ~365 s. Controlled package
validation is now two complete passes instead of four duplicate graphs, timeline
calls two; this is work reduction, not representative ready-latency acceptance.
At baseline the actual backend was unreachable; recheck availability/revision,
never infer a running revision from git HEAD.

- Preserved live project: `/mnt/e/Video_Projects/story-of-jesus`.
  **Do not mutate/import/approve/regenerate or render it.** Do not start a new
  application backend on live storage as a substitute for an existing read-only
  backend measurement: read-side recovery can write. No live/captured operation
  was used by tasks 4.1–4.5; their mutation/browser fixtures were disposable.
- Preserve both existing snapshots:
  `/tmp/render-readiness-captured/workspace/story-of-jesus` and
  `/tmp/readiness-baseline-2/workspace/story-of-jesus`.
  Verify snapshot/workload identities and [404-file preservation baseline](preservation-baseline.json)
  before recapture or new measurement copies. Do not overwrite these roots.
- Recorded workload: project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`, task
  `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`, package
  `story-of-jesus-devotional` v1, 119 members / 18 audio tracks / two captions /
  38 previews, 320943 ms; 12 journals and 11 numeric events. Exact hashes,
  approval ID and storage/revision context are in required baseline evidence.
- Inspect the existing profiler before adapting/running it. Its baseline-era
  90-second abandoned requests/main-process CPU samples are not current ready
  or worker-cleanup proof. Use a fresh `/tmp` output/copy, NODE_ENV=test before
  startup imports, real current responses and actual cleanup, and record effective
  policy/environment/revision/workload separately. Keep failures/target misses
  open; material optimization/contract changes require the skill's checkpoint.

## Required context

Before **5.1** and any dependent edits:
- Complete [tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md),
  and change capability specs: [shell](../specs/local-frontend-backend-shell/spec.md),
  [renderer](../specs/storyboard-renderer-output/spec.md),
  [package](../specs/render-package-lifecycle/spec.md).
- Complete shipped [renderer](../../../../specs/storyboard-renderer-output/spec.md),
  [package](../../../../specs/render-package-lifecycle/spec.md) and
  [numeric authority](../../../../specs/numeric-speech-normalization/spec.md) for profiling
  and preserving authority. Read complete [shipped shell](../../../../specs/local-frontend-backend-shell/spec.md)
  before dependent shell/final-surface work.
- [Baseline identities/preservation](phase-1.md#task-11),
  [executed baseline/limitations](phase-1.md#task-13),
  [selected optimization](phase-1.md#task-14),
  [profiler source](profile-readiness.mts),
  [baseline data](profiles/before-baseline.json),
  [overlap data](profiles/before-overlap.json),
  [baseline preservation proof](profiles/preservation-after-baseline.json).
  Read targeted metadata/evidence, not the entire 404-entry hash list or CPU
  profile by default; use full records when performing their actual checks.
- [Phase 1 public contracts](phase-1.md#phase-1-public-surface-sweep),
  [approved worker/DTO policy](phase-1.md#task-32-interface-checkpoint--approved),
  [approved Phase 2 interfaces](phase-2.md#approved-scope-and-interfaces).
  Relevant runtime/worker/diagnostic sources named there before changing them.
- [Local ledger](../integration-ledger.md), [project index/active](../../../../../planning/integration-ledger.md)
  PIL-62–64; [archive](../../../../../planning/integration-ledger-closed.md) historical
  PIL-15/17/60/61 only when relied upon. Shared schema:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

Before **5.3–5.4** frontend/public-surface closure:
- [4.4 proof/contracts](phase-2.md#task-44),
  [final 4.5 runtime/scenario proof](phase-2.md#task-45--verified-acceptance),
  [browser harness](task-45-runtime-smoke.mjs) and its
  [durable passing report](task-45-runtime-smoke-report.json).
  Skip superseded failed harness chronology unless diagnosing a related failure.
- Current [`use-package-action.ts`](../../../../../src/frontend/use-package-action.ts),
  [`app-state.ts`](../../../../../src/frontend/app-state.ts),
  [`App.tsx`](../../../../../src/frontend/App.tsx),
  [`package-evidence-panel.tsx`](../../../../../src/frontend/package-evidence-panel.tsx),
  [`production-workflow-presentation.ts`](../../../../../src/frontend/production-workflow-presentation.ts),
  [`styles.css`](../../../../../src/frontend/styles.css), typed client/DTO and the
  [140-case package suite](../../../../../tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx).
  Exact kind/phase/outcome and read-owner semantics are carried above.

## Supporting evidence — RED/GREEN and verified claims

- [4.4](phase-2.md#task-44): public authority/race RED (22 initial failures)
  through final mounted ownership/Start proof; no saved/history authority.
- [4.5](phase-2.md#task-45--verified-acceptance): actual approval-contract
  RED (two cases), initial retry RED (three), browser reachability/overflow RED,
  final 140-case package / 375-case frontend GREEN, build and 11 browser checks.
  This section supersedes the earlier in-progress pause. Its
  [durable report](task-45-runtime-smoke-report.json) substantiates exact
  HTTP outcomes/request counts, deterministic-boundary limitations and cleanup.
- [Handoff verification](phase-2.md#section-4-handoff-verification):
  current focused 140-test rerun, task/count/link/ledger and predecessor checks.
- [Phase 1 gate](phase-1.md#phase-gate) and
  [baseline](phase-1.md#task-13): relied-on backend authority/cleanup and
  historical measurement proof. Neither substitutes for Section 5's current
  representative-ready/final gates. Do not bulk-load superseded handoffs.

## Integration status and remaining owners

Project **53 Closed / 3 Deferred / 6 In progress / 2 Open** (64 IDs); local
**3 In progress**. No Closed/Deferred transition or formal blocked-by change.
Other Deferred/acoustic owners remain unchanged.
- **ICL-1/PIL-62:** **5.1** representative successful-ready measurement and any
  performance follow-up; **5.3–5.4** final regression/preservation/authority audit.
  Current small-fixture ready/worker responsiveness is not the investigated
  workload's performance acceptance; parent I/O may outlive responses.
- **ICL-2/PIL-63:** 4.1–4.5 now reach verified default shell runtime, including
  initial/reopened inspection retry. **5.3–5.4** own repository-wide regressions
  and final integration/preservation/configuration audit; no whole-change closure.
- **ICL-3/PIL-64:** **5.2** effective budgets, busy/check-specific failure/read-only
  retry/diagnostic docs and existing pinned HyperFrames/Chrome/FFmpeg/FFprobe/
  storage first-use setup; **5.3–5.4** final configuration audit. No new key/model/
  provider/port/env setting. Eight opt-in render/creative tests skipped at the
  Phase 1 gate were not replaced by this deterministic-tool browser smoke.

**History:** [previous 4.3 handoff](phase-2.md#superseded-task-43-handoff-after-section-4),
[completed Phase 1 handoff](phase-1.md#superseded-phase-1-completed-handoff).
**Resume:** Clear context → `$openspec-apply-change render-readiness-timeout`.
Continue at **5.1** after incomplete-phase cross-check/focused rerun, then pause
for the user's continue-or-handoff choice after that completed task.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Task 6.1

Classification: **verification**, completion **not runtime-facing**. Profile the
existing public HTTP readiness boundary without changing production behavior.
No behavior RED: a failing behavior test would not identify current CPU cost;
if misclassified, real HTTP outcome, exact source-difference audit, focused worker
checks and full project hash comparison detect changed runtime effects. Scenario:
renderer **Actual workload demonstrates latency and authority** and **Dependency
timing supports diagnosis**. ICL-1/PIL-62 remains In progress; no new obligation,
configuration or public interface. Tasks 6.2–6.5 still own selection, approval,
implementation, normal-budget acceptance and closure.

### Resume and method

Correct branch, clean initial worktree; HEAD
`5e32f9a8ead328f40b461174366eb2873c05049c` contains the Section 5/6 artifacts
that the prior handoff described as uncommitted. All production source hashes in
`profiles/final-surface-audit.json` still match: no stale implementation claim.
Focused resume check:
`npm test -- tests/34_render-readiness-timeout/inspection-worker.test.ts tests/34_render-readiness-timeout/inspection-diagnostics.test.ts --maxWorkers=1`
→ **exit 0, two files / 11 tests passed**, 7.68 s, including CPU deadline/actual
worker-exit and implicit-initialization/read-only protections. This is not the
final suite. Build remains `npm run build`; final suite remains
`npm test -- --maxWorkers=1`. Prior approved interfaces remain applicable.

Before/after full SHA-256 inventories verify **404 files / 169,192,064 bytes**
in live project, preserved snapshot and fresh measured copy, no changed, missing
or additional files. [Before](profiles/task-61/before-preservation.json),
[after/source-difference audit](profiles/task-61/preservation.json).
Snapshot `/tmp/readiness-task51-uw88hk9g/snapshot/story-of-jesus` is intact;
new output root `/tmp/readiness-task61-_5dkxbzc/run2` is disposable.
`curl --max-time 3 -sS http://127.0.0.1:5174/api/health` → **exit 7, connection
refused**. Actual backend revision/storage latency remains unavailable. No
replacement backend started on live storage.

Audited parent `beginRenderInspection` plus nested worker call: both otherwise
use the 15,000 ms constant. [Diagnostic harness](profile-worker-readiness.mts)
copies `src` under the new output root, symlinks installed `node_modules`, and
imports that copy's default backend startup. Exactly two source copies differ:
`render-inspection.ts` changes the diagnostic constant to **120,000 ms** (parent
and worker); `node-inspection-executor.ts` adds an inspector Session inside the
worker bootstrap, saving periodic and final V8 profiles before result delivery.
No production source file changes. Discovery remains min(5,000 ms, remaining),
including actual parent-owned tools. Default startup supplies identical trusted
pacing/environment/speech-edge/storage configuration and provider-free read-only
worker readers. Both fresh domain passes and every authority validator execute.
Only direct GET preflight plus health probes; no workflow refresh, mutation,
import, approval, content generation, provider execution or render starts.

Parent still owns finite deadline, worker terminate/exit, root settlement and
parent tool cleanup; saved profile segments survive later forced termination.
Periodic sample flushes can be delayed by synchronous CPU (observed segment two
~26.25 s, not an assumed ten-second yield). The parent deadline is independent
of that worker scheduling. This successful run required no ceiling termination;
focused existing worker tests prove that termination path. Segment write/observer
cost is included in this diagnostic, not quantified as production overhead.

Initial sandbox invocation failed at `spawnSync git EPERM` before listen or any
HTTP call; only its disposable copy was created. One required outside-sandbox
retry used a new path:

```bash
NODE_ENV=test node --import tsx openspec/changes/render-readiness-timeout/evidence/profile-worker-readiness.mts /tmp/readiness-task61-_5dkxbzc/run2 /tmp/readiness-task51-uw88hk9g/snapshot/story-of-jesus > /tmp/readiness-task61-profile2.log 2>&1
```

→ **exit 0**; request, actual settlement and server close completed. Original
failed copy remains a diagnostic artifact under its parent, no active server.
All durable data is in [measurement](profiles/task-61/measurement.json),
[CPU summary](profiles/task-61/cpu-summary.json), and five `.cpuprofile` files
beside it. Profiles cover **71,816.872 ms** of the actual worker isolate,
including module startup, with file hashes, durations and sample counts in the
summary. Leaf time assigns each sample once; inclusive stacks overlap and must
not be added together or equated with exclusive CPU/device-I/O duration.

### Complete diagnostic graph and cost findings

HTTP **200 / ready**, **72,000.944 ms**; exact package
`story-of-jesus-devotional` v1,
`sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`.
Same project/task/approval and 119-member / 18-track / two-caption / 38-preview /
320943 ms persisted workload; 12 journals, 11 numeric history events, numeric
document 2,722,860 bytes. Full byte identity before and after establishes the
same captured workload. Node v22.19.0 / WSL2 / Ryzen 5 7600X, ext4 copy warmed by
hashing/copying; no cold-cache/live-9p timing claim. Actual tool versions:
HyperFrames 0.7.26, Chrome 131.0.6778.85, FFmpeg/FFprobe 4.4.2.

Complete work counts (not earlier timeout-truncated counts): **two package input /
member validations, two timeline validations, four timeline input-reader passes,
12 compact numeric reads, 24 numeric source reads, 24 numeric document loads,
318 activation recovery checks, 9,540 containment calls, 5,247 activation file
reads, 4,611 exists checks and 477 directory reads**. Two preflight diagnostic
spans represent parent+worker, not duplicate graphs. Timeline readiness inclusive
elapsed totals ~70.912 s across the two fresh passes; member validation totals
**1.288 s**. Numeric source reads inclusive elapsed totals ~55.599 s; overlapping
spans include scheduling and are not additive wall cost.

Worker sample attribution:
- Hash update leaf samples total **30.907 s** (native/JS update entries).
  `prepareAcousticReferenceResolver` inclusive **27.260 s**, `hashText`
  **26.793 s**, reached through repeated timeline acoustic/reference resolution.
- Scene coverage/pacing validation inclusive **31.990 s**; scene speech-edge
  evidence **30.886 s**, context construction **12.196 s**, scene-edge binding
  hashing **9.478 s**. These include overlapping numeric/hash stacks.
- Activation recovery inclusive **10.912 s** (leaf **7.953 s**), journal validation
  inclusive **2.936 s**; this remains material repeated work but is not the only
  demonstrated cost. String decoding leaf **5.184 s**, GC **7.896 s**.
- Parent real tools: disk **12.01 ms**, FFmpeg **210.12 ms**, FFprobe **178.86 ms**,
  HyperFrames **376.96 ms**, browser **1064.43 ms**. No discovery hang explains
  the remaining minute. Worker sampled idle is ~0.534 s; sampled CPU stacks and
  journal/read volume are evidence, not an exclusive physical I/O benchmark.

These identify remaining cost families; **no optimization is selected or
implemented in 6.1**. Task 6.2 must examine actual input/policy equality and
repeated resolver/context/journal work, select the smallest supported reduction,
and obtain user approval before behavior edits. No completed cache, authority
weakening or normal budget extension is implied by this profile.

### Settlement, limitations and task state

Actual `inspection-cleanup` fulfilled in **29.722 ms**, outstanding work empty;
harness observation after response **99.786 ms** includes poll/admission-release
allowance and is not cleanup duration. Server close **1.091 ms**, subsequent
health fetch failed (listener closed), process exited 0. Maximum observed health
round trip **18.979 ms**; same-process probes miss scheduling before their start.
No encoder started. Full preservation/source-difference checks above passed.

This ready response uses a longer **diagnostic-only** budget and instrumentation.
It **does not satisfy** under-ten-second or normal 15-second successful-ready
acceptance. No new overlap/disconnect trial was necessary to measure this one
complete graph; prior normal-budget cleanup evidence remains historical and
6.4 must remeasure final behavior. Default normal policy is still 15,000 ms and
discovery five seconds. Full suite/build and final gate remain with 6.5.

Task **6.1 complete**, **24/28 overall / Phase 2 10/14**, next **6.2**.
ICL-1/PIL-62 stays In progress with complete worker-cost evidence; ICL-2/PIL-63
and ICL-3/PIL-64 stay Closed. No archive/index transition or new dependency.
Stop for the user's continue-or-mid-phase-handoff choice before starting 6.2.

Task 6.1 publication checks: strict OpenSpec validation and `git diff --check`
passed (exit 0); task count is 24 checked / four pending, reciprocal profile
links resolve, normal source policy stays 15,000 ms, and the saved report
confirms ready plus closed listener. No production source/tests changed.

## Task 6.2 — proposed approach, awaiting approval

User selected **continue** after the task 6.1 quota checkpoint. Classification:
**exploratory-design**, completion **not runtime-facing**. This task selects and
documents the measured optimization; it does not change behavior. No artificial
RED: unchanged production source hashes plus strict OpenSpec/diff checks protect
against an unintended implementation change. Task 6.3 owns meaningful public
RED for each implemented behavior family. No new runtime test is justified for
this planning-only update.

Read the complete current production-timeline spec, numeric/group binding and
reference preparation modules, scene context/evidence/boundary/coverage and
derived-caption consumers, numeric source/runtime/read/history boundaries,
activation recovery/stamp/journal validation and existing preparation/authority/
activation tests. Source paths resolve the profile names under `src/timeline/`;
`numeric-acoustic-references.ts` is not in `src/narration/`. No missing behavior
contract was inferred from a nonexistent test filename. Existing source/timing
and authority contracts from the resumed complete specs remain applicable.

### Measured basis and exact selection

[Proposed design/interface sketch and acceptance map](../design.md#proposed-measured-optimization--task-62-approval-pending)
contains the concrete proposal. This uses task 6.1's actual worker samples,
complete 72.001-second ready graph and deterministic invocation counts; no
second expensive diagnostic run or behavior edit was performed.

Source explains the repeated work:
- `src/timeline/numeric-acoustic-references.ts:118` eagerly computes complete
  binding hashes for every support group. Per-document history preparation
  reuse does not cover other equal consumers in the inspection.
- `scene-acoustic-boundaries.ts:138` invokes numeric reference resolution through
  binding hash, its own reference and context construction; the per-boundary
  resolver calls the whole validator again. Coverage and derived-caption paths
  validate globally and then repeat it for every refined boundary.
- `narration-activation.ts:65` parses and validates every journal on each recovery;
  `:100` deliberately brackets the complete sorted-byte stamp with two recovery
  checks. Eleven narration journals contain 20,449,278 bytes. Repeated parse,
  base64 backup decoding/hash and project-backup checks are pure work after
  containment/current journal bytes are read, whereas directory/lock/staging/
  current-byte checks remain necessary effects.

Propose three bounded changes: exact-actual-input numeric support/group-binding
preparation reuse, a source/evidence-bound prepared scene validator per
synchronous caller, and terminal-journal validation reuse after fresh byte
comparison only inside read-only inspection. Keep WAV reads/both hash contracts,
source/document rereads and independent raw/envelope acceptance unchanged.

The design fixes exact tuples/policies, detached input/result ownership,
operation lifetime/invalidation, separate pass-local service reads versus
pure preparation, default runtime reachability, no new DTO/configuration, and
all authority/cleanup/launch boundaries. It maps new public work-count tests,
553-group historical identity compatibility, authority/optional-proof/tamper
negatives, scene/PCM/confidence checks, real completed transaction/lock/staging/
corrupt journal cases, isolation/cancellation and existing launch tests to
acceptance. It leaves all representative normal-budget measurements to 6.4 and
full regressions/build/audit to 6.5.

Inclusive profile costs overlap and no latency subtraction or guaranteed
sub-ten-second result is claimed. If this scope is insufficient, retain the
miss under ICL-1/PIL-62 and obtain a measured follow-up decision; do not silently
add source caching, journal compaction or broader authority reuse.

### Current decision and integration state

**Approval pending. Task 6.2 remains unchecked; progress 24/28 overall, Phase 2
10/14.** No task 6.3 test or implementation has begun. Present the concrete
interface checkpoint to the user. Combine approval with the user's required
next-task continue-or-handoff choice; do not start 6.3 without both decisions.
If handoff is chosen, preserve this proposal's exact approval state and links.

Ledger delta: no status/ownership transition. ICL-1/PIL-62 remains In progress
for 6.2 approval, 6.3 implementation, 6.4 ready performance and 6.5 closure.
ICL-2/PIL-63 and ICL-3/PIL-64 stay Closed, with reopen required only if changed
subject-specific behavior invalidates proof. Existing normal 15 s inspection /
5 s discovery and read-only/cancellation/admission ownership remain unchanged.
No declared blocker, new external dependency, credential, provider, model,
configuration/setup step, runtime registration, migration or public response
contract; no new closure obligation or archive/index transition.

Task 6.2 proposal checks: `openspec validate render-readiness-timeout --strict`
and `git diff --check` both exit 0; production source hash continuity matches
the prior audited source; design/evidence headings and pending approval/task
state agree (24 checked / four pending). No production/test changes this task.

## Task 6.2 approval and mid-phase handoff

The user explicitly said **“Ok i approve the proposal and create the handoff”**
on 2026-11-06. This approves the complete three-part [design/interface sketch](../design.md#proposed-measured-optimization--task-62-approval-pending)
and selects a fresh-session handoff before task 6.3. It supersedes the prior
pending-approval state in [proposal evidence](#task-62--proposed-approach-awaiting-approval).
Task **6.2 complete as exploratory-design**, not runtime-facing; no runtime
implementation, public RED, optimization test or new performance run has begun.
No renewed approval of the unchanged approach is needed on verified resume.
Material scope/contract changes still require a checkpoint.

Progress **25/28 overall · Phase 2 11/14**, Sections 1–5 complete, Section 6
partially complete (6.1 and 6.2); next task **6.3**. This is a user-selected
**task-boundary** mid-phase handoff, not Section 6 or Phase 2 completion.
The user controls quota and requested a choice after every task; no numerical
quota/context meter was available or inferred. No task batching is authorized.

Boundary assessment: this session loaded the previous contracts/ledgers,
representative worker diagnostics and cross-module source/transaction/design
reasoning. Task 6.3 is materially larger: implement three approved cost reductions
with public RED–GREEN–REFACTOR, actual-input equality and race rejection,
read-only recovery, lifetime/isolation and launch coverage. Task 6.4 measures
final real HTTP readiness and cleanup; 6.5 runs required whole-repository gates.
The measured profile, exact approved scope, unchanged source hashes and explicit
acceptance map make a fresh-session handoff recoverable. User selected that path;
no further implementation was performed.

Current build decision stays **`npm run build`** (`tsc --noEmit`), with original
[approval](#approved-scope-and-interfaces); final suite stays
**`npm test -- --maxWorkers=1`**. Neither was rerun for planning/handoff-only
Markdown changes, and this handoff makes no new suite/build/final-gate claim.
Task 6.1's focused worker/diagnostic check passed **11 tests / two files**; its
actual-worker profile, ready result at the diagnostic-only longer ceiling,
complete settlement and 404-file live/snapshot/copy preservation are durable
under [task 6.1](#task-61) and `profiles/task-61/`.

Ledger reconciliation: project index has 64 unique IDs, **55 Closed / three
Deferred / four In progress / two Open**; local **two Closed / one In progress**.
ICL-1/PIL-62 remains In progress, now owned by **6.3–6.5** (approved optimization,
normal-budget same-workload success, final regressions/audit/closure). ICL-2/
PIL-63 and ICL-3/PIL-64 remain Closed, with reopening only if implementation
invalidates their subject-specific proof. Other acoustic/Deferred owners remain
unchanged, no formal blocker/new configuration/dependency/deferral/closure.

The previous handoff is preserved completely below under a historical heading,
with relative Markdown links rebased to its new evidence-file directory and
markers labeled historical. Exactly one current handoff will point to 6.3.

## Superseded handoff before task 6.1 worker profiling

Historical Phase 2 mid-phase handoff, last task 5.4 / next 6.1.
Superseded by the approved task-6.2 boundary; it does not select resumption.
Original complete content follows; only links and historical marker labels are rebased.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 Handoff — representative performance remains INCOMPLETE

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**User choice:** fresh-session continuation within this same change; “ok, update what you need” authorized tasks/design/ledger/handoff updates on 2026-11-06.
**Progress:** **23/28 overall · Phase 2 9/14**. Sections 1–5 tasks are complete;
Section 6 has five pending tasks. Phase 1 complete; Phase 2 remains incomplete.
**Last completed task:** 5.4, integration audit. Its final gate **did not pass**.
**Next task:** **6.1**, profile the remaining representative worker workload.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` (`tsc --noEmit`), unchanged from the
[approved decision](../evidence/phase-2.md#approved-scope-and-interfaces).
**Required final suite:** `npm test -- --maxWorkers=1`.
**Source revision at publication:** HEAD `bc6c9b5325d07d33a85a3735b3d66a17f0b44f37`;
Section 5 docs, measurement harness/reports, task/evidence/ledger and this plan
update are uncommitted. Preserve all tracked and untracked work. No commit,
new profile, optimization, live mutation or render was performed for this handoff.

## Resume scope and checkpoints

- Resume **incomplete Phase 2 at 6.1**. The earlier 23/23 `all_done` state and
  instruction to restart 5.1 are historical, superseded by the authorized
  Section 6 plan. Do not reimplement the saved-action/deadline work or declare
  completion from the old clean suite.
- The user authorized keeping the original performance work in this change,
  updating its plan and using a fresh session. Section 6's scope and diagnostic
  direction are recorded in design. No specific additional optimization or
  materially different interface is approved. Prepare the exact diagnostic
  harness/cleanup seam before running it; use the interface checkpoint for a
  newly uncovered material seam. Task 6.2 explicitly requires review/approval
  of the measured optimization before behavior edits.
- Preserve the existing instruction to ask **after each completed task** whether
  to continue or write a handoff; do not batch or silently begin the next task.
- Reconcile code, required evidence, task/ledger state and focused checks before
  dependent edits. No new runtime test is needed merely to validate Markdown.
  Publication checks and the last unchanged-source suite are recorded in
  [handoff evidence](../evidence/phase-2.md#performance-follow-up-plan-and-handoff).
- Fresh context is recommended: the previous session completed measurements,
  full regressions, enum/runtime/configuration audit and closure decisions.
  Section 6 needs focused worker CPU analysis and a new measured approach.
  No numerical context-meter claim is made; all relied-on state is durable.

## What works, and what does not

The change reduces controlled complete package validation from four passes to
two, timeline validation from five to two, rejects duplicate concurrent
inspection, bounds failures, owns cleanup and makes saved-action/retry outcomes
visible. **It still has not demonstrated successful ready preflight on the
investigated approved project.** Three complete-budget default-runtime reads
on its identical captured workload returned typed timeouts at about 15 seconds.
Do not describe a timeout/worker termination or synthetic fixture ready result
as solving that project's readiness performance.

Current proof: **3,355 tests / 427 files passed**, six opt-in files / eight tests
skipped, **772.58 s**, plus `npm run build`, all 32 canonical-tail cases,
strict OpenSpec/diff and full 404-file preservation. This is executed
[Section 5 proof](../evidence/phase-2.md#task-53), not a waiver of Section 6's
post-optimization full suite/build/acceptance gate. Nine existing discovery
act warnings remain. [11-check browser proof](../evidence/task-45-runtime-smoke-report.json)
verifies UI/HTTP/retry/authority reachability using deterministic tool/speech
boundaries; no representative latency or encoder claim.

## Exact next work and boundaries

1. **6.1:** create a fresh disposable copy after byte/identity verification;
   collect actual worker CPU profile, elapsed/nested operations and work counts.
   A longer **finite, explicit diagnostic-only** ceiling on that copy may reveal
   the complete graph. Audit inner worker/workflow clocks: a longer parent
   policy alone may leave an inner 15-second cutoff. Capture termination/actual
   settlement if the ceiling expires. Existing profiler samples of parent CPU
   and truncated counts alone do not identify the remaining bottleneck.
2. **6.2:** record the measured minimal optimization, actual-input/policy equality,
   lifetime/barriers/public seams and acceptance tests; obtain the concrete
   interface/approach approval. Numeric/journal costs are candidates, not a
   predetermined cause or solution.
3. **6.3:** public-interface TDD and work-count/authority negatives; retain all
   protections below. No completed cache or relaxed validation.
4. **6.4:** at least three fresh sequential ready responses through default
   HTTP/runtime/worker/real tools at the normal budget; report min/median/max,
   under-ten-second target, cache/storage/identity and telemetry overhead,
   including an uninstrumented comparison. Separate timeout/overlap/disconnect/
   cleanup and byte preservation. Leave target misses open.
5. **6.5:** affected/full regressions, exact build, canonical-tail/preservation,
   current docs and whole-change audit/ledger closure; repeat final gate. No
   Implementation verified notice or archive recommendation until acceptance passes.

Normal inspection stays **15,000 ms**; discovery remains **min(5,000 ms,
remaining)**. Diagnostic budget changes must stay in the disposable harness,
not normal policy/env/config. Rendering/output timeouts are separate.

Keep workers strictly read-only/provider-free, tools parent-owned, admission
held through actual worker exit/root/uncancellable read/child cleanup, and no
completed-result cache. Preserve two fresh domain passes, actual member hashing,
source/document rereads and actual-content equality, independent raw/envelope
acceptance, activation transaction stamps and exact approval. Enqueue and
immediate pre-command validation remain independent fresh authority. Do not
delete/compact journals, modify source/media/approvals, regenerate/import or
start a live render to obtain a better measurement.

## Workload and preservation

- Live project: `/mnt/e/Video_Projects/story-of-jesus` (Windows E: 9p).
  Do not start a substitute backend on live storage: ordinary read recovery can
  write. Last existing-backend health check at port 5174 was connection refused;
  running live revision is unverified. Recheck availability/revision without
  inferring it from git. Actual-project HTTP performance is an explicit limitation.
- Current preserved snapshot:
  `/tmp/readiness-task51-uw88hk9g/snapshot/story-of-jesus`.
  Measured copy:
  `/tmp/readiness-task51-uw88hk9g/measurement2/workspace/story-of-jesus`.
  Both exist at handoff preparation; [post-suite preservation report](../evidence/profiles/task-53-preservation.json)
  verifies all **404 files / 169,192,064 bytes**, no changes/missing/extras, in
  live project and both roots. Reverify before profiling; never overwrite them.
- Older `/tmp/render-readiness-captured` and `/tmp/readiness-baseline-2` roots
  disappeared. The user authorized an exact recapture from the verified live
  baseline. If new temporary paths disappear, compare full durable baseline
  before recovery; changed/missing source evidence needs explicit resolution.
- Project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`; task
  `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`; package
  `story-of-jesus-devotional` v1,
  `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`;
  approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`.
  119 members / 18 tracks / two captions / 38 previews / 320943 ms;
  numeric document 2,722,860 bytes / 11 history events. Twelve transaction
  journals total: eleven narration and one timeline (corrected shorthand).
- Last environment: Node v22.19.0, Linux WSL2, ext4 disposable storage/warm
  caches; HyperFrames 0.7.26, managed Chrome 131.0.6778.85, FFmpeg/FFprobe 4.4.2.
  Task 5.1 tools passed; max observed health round trip 17.67 ms; 16–26 ms
  cleanup spans, no outstanding work, listener closed/process exited 0. These
  are bounded-failure/cleanup facts, not successful-ready proof.

## Required context

- Complete [tasks/extended plan](../tasks.md), [proposal](../proposal.md),
  [design including Section 6](../design.md#representative-performance-follow-up--section-6),
  [renderer delta](../specs/storyboard-renderer-output/spec.md),
  [package delta](../specs/render-package-lifecycle/spec.md),
  [shell delta](../specs/local-frontend-backend-shell/spec.md).
- Complete shipped [renderer](../../../../specs/storyboard-renderer-output/spec.md),
  [package](../../../../specs/render-package-lifecycle/spec.md),
  [numeric](../../../../specs/numeric-speech-normalization/spec.md); complete
  [shell](../../../../specs/local-frontend-backend-shell/spec.md) before dependent UI/route work.
- [Task 5.1 method/results](../evidence/phase-2.md#task-51),
  [current responses/spans/counts](../evidence/profiles/after-measurement.json),
  [current harness](../evidence/measure-readiness.mts),
  [durable 404-file baseline](../evidence/preservation-baseline.json),
  [post-suite preservation](../evidence/profiles/task-53-preservation.json).
  Inspect full hash inventory when verifying bytes; do not bulk-read it as narrative.
- [Original baseline/profile interpretation](../evidence/phase-1.md#task-13),
  [measured initial choice](../evidence/phase-1.md#task-14),
  [authority sharing](../evidence/phase-1.md#task-22),
  [worker recovery policy](../evidence/phase-1.md#task-23),
  [launch guards](../evidence/phase-1.md#task-26),
  [backend public contracts](../evidence/phase-1.md#phase-1-public-surface-sweep),
  [current whole-change sweep](../evidence/phase-2.md#whole-change-public-surface-sweep).
  Read referenced runtime/worker/operation/diagnostic sources before changing the harness.
- [Local ledger](../integration-ledger.md), project [active/index](../../../../../planning/integration-ledger.md)
  PIL-62, [archive](../../../../../planning/integration-ledger-closed.md) PIL-63/64.
  Schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Integration state and supporting evidence

Project **55 Closed / 3 Deferred / 4 In progress / 2 Open** (64 IDs); local
**two Closed / one In progress**. No formal blocked-by change.
- **ICL-1/PIL-62 In progress:** tasks **6.1–6.5** own profiling, approved
  optimization, same-workload ready proof and final closure. No waiver/deferral.
- **ICL-2/PIL-63 Closed:** saved-action/readiness/retry/current Start/browser
  acceptance; **ICL-3/PIL-64 Closed:** default worker/discovery cleanup and
  actionable setup/docs. [Closure checklist](../evidence/phase-2.md#subject-specific-closure-checklist).
  Reopen only if new work invalidates their verified subject-specific contract.
- Other acoustic/Deferred owners unchanged. No new credentials/provider/model/
  binary/port/config requirement; existing setup remains documented.

[Task 5.3 suite/build/preservation](../evidence/phase-2.md#task-53) and
[failed final gate](../evidence/phase-2.md#final-gate--acceptance-remains-open)
explain why completed audits were not completion. The new
[plan authorization/publication evidence](../evidence/phase-2.md#performance-follow-up-plan-and-handoff)
supersedes that gate's old task-exhaustion/decision-pending instructions.
[Complete prior handoff](../evidence/phase-2.md#superseded-section-4-handoff-before-performance-follow-up)
is historical; it must not select the resume point.

**Resume in a fresh session:** `$openspec-apply-change render-readiness-timeout`.
Start at **6.1**, not a new proposal or an implementation-complete audit.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Task 6.2 handoff publication verification

Planning/handoff-only verification after approval, no new production/test edits:
- `openspec validate render-readiness-timeout --strict` → **exit 0**.
- `git diff --check` → **exit 0**.
- Python standard-library audit (`pathlib`, `re`, `json`, `hashlib`, `collections`)
  resolved every new handoff Markdown file/anchor, reversed the archived link/
  marker rebase and matched the predecessor's entire original content, counted
  **25 checked / three pending** task boxes and 64 unique project index IDs,
  reconciled PIL-62/63/64 active/archive and local statuses, and SHA-256-verified
  all **five** worker profile files against the durable CPU summary.
- Every production source hash in `profiles/final-surface-audit.json` matches,
  normal inspection constant remains **15,000 ms**, and the new handoff carries
  exactly one active Phase 2 mid-phase block and **`npm run build`** unchanged.
- Local ledger **one In progress / two Closed**; project index **55 Closed /
  three Deferred / four In progress / two Open**; no status/archive transition.

Verified a temporary sibling handoff before replacing `handoff.md`. Prior handoff
was retained until its complete historical copy/rebased links were verified.
Current handoff resumes **6.3** with the explicit approved approach and per-task
quota checkpoints. No implementation, public RED, performance acceptance,
phase/final gate or live render is claimed. Stop here as requested.


<a id="superseded-task-62-handoff-before-completion-time-checkpoint"></a>

## Superseded handoff after task 6.2 — before completion-time checkpoint

Historical incomplete Phase 2 task-boundary handoff, originally after task 6.2.
It is preserved completely below with relative links rebased from the change
root to this evidence directory and markers labelled historical. Its source
SHA-256 was `0ffa5ccc08f5603217b02b95a6c603f9b5525fb358d8bfaecdeb1a5c25137d8f`. It does not select a current resume point.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 Task Handoff — INCOMPLETE

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**User choice:** “Ok i approve the proposal and create the handoff” (2026-11-06).
Task-boundary handoff after 6.2; Section 6 and Phase 2 remain incomplete.
**Progress:** **25/28 overall · Phase 2 11/14**. Sections 1–5 complete; Section 6
has 6.1/6.2 complete and **6.3–6.5 pending**.
**Last completed task:** **6.2**, measured optimization/interface proposal approved.
**Next task:** **6.3**, implement that approved scope with public-interface TDD.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` (`tsc --noEmit`), unchanged from the
[approved decision](phase-2.md#approved-scope-and-interfaces).
**Required final suite:** `npm test -- --maxWorkers=1`.
**Source revision:** HEAD `5e32f9a8ead328f40b461174366eb2873c05049c`.
Production source/tests are unchanged this session. Task 6.1 harness/profiles and
6.1/6.2 design/evidence/task/ledger/handoff updates are uncommitted. Preserve all
tracked/untracked work; no commit or render was requested/performed.

## Resume decision and task scope

Resume **incomplete Phase 2 at 6.3**, using the existing plan and the explicit
[task 6.2 approval](phase-2.md#task-62-approval-and-mid-phase-handoff).
Read the complete approved [optimization and acceptance map](../design.md#proposed-measured-optimization--task-62-approval-pending).
The heading is now Approved; its previous proposal anchor remains for links.
Do not repeat approval of this unchanged approach. Pause for a materially
changed equality/authority/interface contract. No behavior edit or task 6.3 test
has started; meaningful public RED is still mandatory before implementation.

After **every completed task**, ask the user whether to continue or write a
mid-phase handoff; the user judges quota. No batching or silent start of the
next task. The user chose a handoff now, not immediate implementation.

Boundary assessment: accumulated worker profiling, source/transaction and
cross-module design reasoning; 6.3 covers three cost reductions and substantial
work-count/authority/lifetime/cleanup proof. Exact approved design, complete
worker samples and unchanged source baseline make resumption recoverable.
No numerical quota/context percentage is available. [Detailed boundary proof](phase-2.md#task-62-approval-and-mid-phase-handoff).

## Approved implementation boundaries

1. **Numeric pure preparation:** reuse original support/group binding preparation
   only for equal actual complete input/policy in a live internally owned
   inspection. Detached snapshots; unchanged canonical bytes/hashes; every
   caller independently resolves its own plan/authority/candidate/history rules.
   No ready/blocked acceptance copied between consumers.
2. **Scene validator:** bind a prepared internal validator to exact detached
   inputs, boundaries and evidence per synchronous validation call. Compute
   reference/context/binding preparation once, then retain all envelope,
   reference/crop, per-boundary confidence, PCM quiet-range and order checks.
   Existing standalone public calls still validate independently; no caller
   `validated` flag or stale handle can substitute new source inputs.
3. **Terminal journals:** only during live read-only inspection, reuse parsing/
   backup validation for fully validated committed/rolled-back journals after
   fresh **actual Buffer equality**, under exact project/root/transaction/policy.
   Keep fresh containment, directory/lock/staging checks and sorted current-byte
   activation stamps with both recovery checks. Pending/malformed/failure results
   do not seed success. Normal recovery/mutation lease behavior stays unchanged.

Extend the internal inspection's pure-preparation lifetime separately from
pass-local service reads; fresh passes still reread domain evidence. Pure work
may survive between passes only after complete actual equality is re-established.
Replace changed snapshots rather than retaining unbounded history variants;
isolate projects/nested calls and clear/disable on settlement/cancellation,
including inherited async descendants. Keep retained state private/immutable.
Exact tuples, interface sketches and scenario-to-test matrix are in the approved
design and must be read before implementing, not reconstructed from this summary.

Preserve **two fresh domain passes**, every manifest member's containment/byte
hashing, actual source/document rereads/equality, independent raw/persisted
reconciliation acceptance, current approval/activation barriers and independent
fresh enqueue/immediate pre-command validation. No completed readiness cache,
source-read suppression, journal compaction/deletion, source/media regeneration,
new operator config, changed persisted identity or normal-budget extension.
Source WAV reads and both audio hash contracts stay unchanged in this scope.
Normal inspection **15,000 ms**; discovery **min(5,000 ms, remaining)**.
Default workers stay provider-free/read-only, tools parent-owned and admission
held through actual worker exit/root/uncancellable reads/child cleanup.

Public/runtime interfaces remain the Phase 1/2 contracts:
- Worker execution/result/partial/progress/tool protocol and trusted startup
  configuration remain unchanged; no new HTTP DTO, env var or registration.
- Direct preflight is `ready | blocked`, timeout/busy/check failures remain
  non-ready with `retry-readiness-check`; internal package evidence is not public.
- Narrow package workflow retains `state/value` resources and nested render
  `state/data` siblings; UI saved success/checking/retry/current Start contracts
  remain as verified. Complete discriminants are in the Required context sweep.

## Profile and preservation — what is proven

Task 6.1 created a fresh byte-identical ext4 copy and profiled the **actual worker
isolate** through default startup/HTTP and real tools. Diagnostic-only copied
sources changed just parent+inner inspection budget to **120,000 ms** and added
worker CPU sampling. Production source/budgets are unchanged.

HTTP **200 / ready in 72,000.944 ms**, cleanup **29.722 ms**, zero outstanding
work; server close **1.091 ms**, listener confirmed closed, process exit 0.
Five durable profiles cover **71,816.872 ms**. Two package/member passes, two
timeline validations / four input-reader passes, 12 compact numeric reads,
24 source and document reads, 318 activation checks / 5,247 activation file reads.
Tools settle in ~1.1 s; member validation totals 1.288 s. Inclusive samples:
reference preparation 27.260 s, scene evidence validation 30.886 s, contexts
12.196 s, activation recovery 10.912 s; GC leaf 7.896 s. Stacks overlap—do not
sum them or promise proportional speedup. [Complete method/results](phase-2.md#task-61),
[full response/spans/counts](profiles/task-61/measurement.json),
[CPU summary and profile hashes](profiles/task-61/cpu-summary.json).

**72 s under a longer diagnostic ceiling is not successful-ready acceptance**
under the normal 15-second budget or the under-ten-second target. No specific
post-optimization latency is promised. If 6.4 misses, keep acceptance open and
report remaining measured cost; do not broaden/relax scope silently.

All **404 files / 169,192,064 bytes** match full durable baseline before/after
in live/snapshot/measured copy, with no extra files; source-hash continuity
matches prior audited production source. [Preservation/source audit](profiles/task-61/preservation.json).
- Live project `/mnt/e/Video_Projects/story-of-jesus` (9p).
- Preserved snapshot `/tmp/readiness-task51-uw88hk9g/snapshot/story-of-jesus`.
- Latest disposable measurement `/tmp/readiness-task61-_5dkxbzc/run2/workspace/story-of-jesus`.
- Older task 5.1 measured copy `/tmp/readiness-task51-uw88hk9g/measurement2/workspace/story-of-jesus`.
Reverify identities/full baseline before further measurement; never overwrite
these roots. If temporary roots disappear, recover only from byte-verified
matching evidence; divergent/missing required bytes need explicit resolution.

Project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`; task
`local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`; package
`story-of-jesus-devotional` v1,
`sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`;
approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`.
119 members / 18 audio tracks / two captions / 38 previews / 320943 ms;
numeric document 2,722,860 bytes / 11 history events. Twelve journals total:
eleven narration (20,449,278 bytes), one timeline (14,608 bytes).

Existing backend port 5174 again refused connection; running revision unavailable.
Do not start a substitute backend on live storage, where ordinary read recovery
can write. Actual-project HTTP/live-9p performance remains a stated limitation.
Environment: Node v22.19.0, WSL2/ext4 warm copy, HyperFrames 0.7.26, Chrome
131.0.6778.85, FFmpeg/FFprobe 4.4.2. No download/config/provider call/encoder.
Temporary diagnostic copies remain intentionally under `/tmp/readiness-task61-_5dkxbzc`;
none has an active listener. Initial sandbox copy failed before listen; its
outside-sandbox retry completed. Durable evidence does not rely on `/tmp` logs.

## Verification to recheck on resume

Before task 6.3 edits, reconcile code/tasks/ledger and supporting proof, then run:

```bash
npm test -- tests/34_render-readiness-timeout/inspection-worker.test.ts tests/34_render-readiness-timeout/inspection-diagnostics.test.ts --maxWorkers=1
```

Last executed task 6.1: **two files / 11 tests passed**, 7.68 s. This covers
worker CPU-deadline/exit/read-only invariants and diagnostics; it does not prove
new optimization or representative latency. Planning-only publication checks
are strict OpenSpec, diff, source/profile integrity and task/ledger/link counts
under the approval/handoff evidence. No runtime test rerun solely for Markdown.
After implementation, 6.3 uses the approved new RED/work-count/negative matrix;
6.4 real default-budget measurements and 6.5 full suite/build remain required.

## Required context

- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), especially
  the approved task 6.2 section and its full acceptance map.
- Complete change delta specs: [renderer](../specs/storyboard-renderer-output/spec.md),
  [package](../specs/render-package-lifecycle/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md).
- Complete shipped specs: [renderer](../../../../specs/storyboard-renderer-output/spec.md),
  [package](../../../../specs/render-package-lifecycle/spec.md),
  [numeric](../../../../specs/numeric-speech-normalization/spec.md),
  [timeline](../../../../specs/production-timeline/spec.md); complete
  [shell](../../../../specs/local-frontend-backend-shell/spec.md) before dependent UI/routes.
- [Task 6.1 proof](phase-2.md#task-61),
  [task 6.2 proposal/source reasoning](phase-2.md#task-62--proposed-approach-awaiting-approval),
  [approval/boundary evidence](phase-2.md#task-62-approval-and-mid-phase-handoff),
  [worker CPU summary](profiles/task-61/cpu-summary.json),
  [response/spans/counts](profiles/task-61/measurement.json).
- Read source before edits: `src/diagnostics/read-inspection-operation.ts`,
  `src/render/{storyboard-renderer-service,render-inspection,production-inspection-worker,node-inspection-executor}.ts`,
  `src/timeline/{numeric-acoustic-references,numeric-reference-authority,timeline-acoustic-reference-groups,speech-edge-contexts,scene-acoustic-boundaries,pacing-validation,pacing-derived-timing}.ts`,
  `src/narration/{numeric-speech-runtime,numeric-speech-service,narration-activation}.ts`.
  Existing prepared-binding/reference tests in `tests/33_narration-timeline-fix-and-loading-performance/`
  and new/existing authority/worker/launch tests in `tests/34_render-readiness-timeout/`.
- [Authority sharing](phase-1.md#task-22),
  [read-only worker recovery](phase-1.md#task-23),
  [fresh launch guards](phase-1.md#task-26),
  [complete backend public contracts](phase-1.md#phase-1-public-surface-sweep),
  [approved DTO/worker policy](phase-1.md#task-32-interface-checkpoint--approved),
  [current whole-change sweep](phase-2.md#whole-change-public-surface-sweep).
- [Local ledger](../integration-ledger.md), project [active/index](../../../../../planning/integration-ledger.md)
  PIL-62, relevant [archive](../../../../../planning/integration-ledger-closed.md) PIL-63/64.
  Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
- For 6.4, [diagnostic harness](profile-worker-readiness.mts),
  [normal-budget harness](measure-readiness.mts),
  [404-file baseline](preservation-baseline.json),
  [prior normal-budget measurements](phase-2.md#task-51).
  Never run the 120 s harness as normal-budget acceptance.

## Integration state and remaining work

Project **55 Closed / three Deferred / four In progress / two Open** (64 IDs);
local **two Closed / one In progress**. No declared blocked-by change.
- **ICL-1/PIL-62 In progress:** 6.3 implements the approved proposal and proves
  work reduction/authority, 6.4 requires at least three fresh default HTTP/real
  tools/worker **ready** responses at normal 15 s budget, reports min/median/max
  versus <10 s and instrumentation overhead, overlap/disconnect/actual cleanup,
  no completed cache/full preservation; actual backend only if revision-accessible.
  6.5 owns affected/full regressions, canonical-tail/live/snapshot preservation,
  measured operator docs, whole-change public/dependency/config audit and renewed
  final gate. No live render. No successful-ready waiver or deferral.
- **ICL-2/PIL-63 Closed:** saved-action/retry/current Start/browser contracts.
- **ICL-3/PIL-64 Closed:** default worker/discovery cleanup and actionable setup.
  Reopen only if new behavior invalidates [subject-specific proof](phase-2.md#subject-specific-closure-checklist).
- Other acoustic/Deferred owners remain unchanged. No new dependency, credential,
  provider/model/binary/port/env setting or registration.

Prior full regression **3,355 tests / 427 files passed**, eight opt-in tests
skipped, build clean and 32 canonical-tail cases are [Section 5 evidence](phase-2.md#task-53),
not a final gate for the yet-unimplemented optimization. Preserve current
full-byte/launch and UI partial-resource semantics. No implementation-complete
notice or verify/archive recommendation until representative acceptance and
6.5 final gate actually pass.

The previous handoff is [historical](phase-2.md#superseded-handoff-before-task-61-worker-profiling).

**Resume in a fresh session:** `$openspec-apply-change render-readiness-timeout`.
Start at **6.3**, keep the per-task continue-or-handoff checkpoints.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Completion-time diagnostic — awaiting user decision

Resumed incomplete Phase 2 at the authorized task 6.4 diagnostic checkpoint.
Classification: **verification**, intended completion level **runtime capability
verification**, task acceptance remains pending. No behavior RED: this measures
existing default HTTP/runtime behavior; the HTTP outcome, two-pass settled counts,
source/policy fingerprints and full preservation assertions detect a misclassified
runtime effect. Reused the approved interface; no new production contract or
dependency. No declared blocked-by change. Project active/index
`planning/integration-ledger.md` and archive `planning/integration-ledger-closed.md`
resolve local PIL-62/63/64; shared schema read from
`/home/miika/project-skills/.claude/shared/ledger-schema.md`.

Resume check:
`npm test -- tests/34_render-readiness-timeout/inspection-worker.test.ts tests/34_render-readiness-timeout/inspection-diagnostics.test.ts --maxWorkers=1`
→ **exit 0, two files / 11 tests passed**, 7.81 s.
All 224 current production hashes matched the prior task 6.4 manifest before
execution. Live and snapshot inventories matched all 404 baseline files before
creating the fresh measurement copy; the harness verified them again before/after.

Executed outside sandbox for loopback HTTP/real subprocesses:

```bash
NODE_ENV=test node --import tsx openspec/changes/render-readiness-timeout/evidence/measure-completion-time.mts /tmp/readiness-completion-20261107-1120 /tmp/readiness-task64-4r9y8qj8/snapshot/story-of-jesus > /tmp/readiness-completion-20261107-1120.log 2>&1
```

→ **exit 0; HTTP 200 / ready in 15,315.039420 ms (15.315 seconds)**, no blocking
issues. One authorized completion measurement, not three acceptance samples.
Current HEAD `0c80bb4b1782e2ddb3feecd95a95749e5685a50a` plus unchanged task 6.3
sources; exact source manifest, diff and harness fingerprints are retained in
[summary](profiles/completion-time/summary.json) and
[full response/diagnostics/preservation](profiles/completion-time/measurement.json).
[Harness](measure-completion-time.mts) derives from the prior measurement harness.

Only the copied `src/render/render-inspection.ts` constant changes from 15,000 to
**120,000 ms**, affecting both parent and inner worker. All other copied source
hashes match; the repository policy remains **15,000 ms** and discovery remains
**5,000 ms**, bounded by remaining inspection time. Default copied backend startup,
HTTP direct GET preflight, production worker and actual validators run with the
real repository root for pinned tools/trusted configuration. Client observation
ceiling **135,000 ms**, no early abort. No V8 sampling or profiler/result flush.
No mutation, import, approval, authoring, provider call or render start.

Acceptance/scenario map:
- **Ready after both full passes and final barriers:** source review of
  `readPackagePreflight` requires first ready, fresh second ready, identity equality
  and final activation barriers before returning ready. Both `package-readiness`
  spans fulfill in **7,749.565 / 7,108.752 ms**. These are package-readiness portions,
  not disjoint complete request-duration partitions. Member validation,
  `timeline.validateCurrent`, approval and execution-input each settle **twice**,
  zero rejected; final activation-barriers fulfill in **50.639 ms**.
- **Current identity:** `story-of-jesus-devotional` v1,
  `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`,
  approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`, project
  `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`. Same 119 members / 18 tracks /
  two captions / 38 previews / 320943 ms workload. Fresh worker/graph, no prior
  completed result supplied; source manifest matches the no-completed-cache
  implementation verified in task 6.3.
- **Rereads retained:** 12 validated numeric reads, 24 source reads, 24 document
  loads; 318 activation recovery checks / 5,247 activation file reads. Inclusive
  concurrent timings overlap and are not summed as exclusive CPU attribution.
- **Real tools:** HyperFrames 0.7.26, managed Chrome 131.0.6778.85,
  FFmpeg/FFprobe 4.4.2; all checks available, disk passes existing 1 GiB minimum.
- **Cleanup:** actual inspection cleanup fulfills in **24.629 ms**, zero
  outstanding work. Poll/continuation wait **75.566 ms** is not a cleanup-duration
  claim. Awaited shutdown **0.883 ms**, listener independently confirmed closed,
  harness process exits 0. Default cleanup awaits worker termination/exit and
  parent reads/tools. No repo-local generated runtime data or listener remains;
  disposable root/log intentionally retained under `/tmp` for inspection.
- **Preservation:** all **404 files / 169,192,064 bytes** in live, snapshot and
  new copy match the full durable `preservation-baseline.json` before and after,
  with no missing/changed/extra files. All **224 repository source hashes** remain
  unchanged; diagnostic copy differs only by the audited constant. Baseline and
  source-manifest hashes plus full manifest are linked from the durable results.

Conditions/limits: Node v22.19.0 / WSL2 6.6.87.2, new disposable **warm ext4** copy;
hashing and copying warm file pages. Span diagnostics and 250 ms health probes
remain enabled; maximum observed health round trip **16.882 ms**. Their overhead
is **unquantified**, not zero; this is one instrumented successful sample without
CPU sampling, not cold-cache or live-9p latency. Port 5174 health probe returned
exit 7 / connection refused both inside and outside sandbox; actual backend
revision and actual live-storage HTTP time remain unavailable. No live backend
was started. This measurement does not replace prior bounded-failure, overlap or
disconnect evidence and does not claim the old normal-budget acceptance passed.

**Required checkpoint:** report **ready in 15.315 seconds**, both passes intact,
then wait for the user to decide acceptable timing and operational deadline.
No replacement deadline/waiver, further optimization, 6.4 checkbox or 6.5 work
is authorized yet. Progress stays **26/28 overall / Phase 2 12/14**.
Ledger delta: ICL-1/PIL-62 remains **In progress**, now with successful diagnostic
time and user-decision owner; ICL-2/PIL-63 and ICL-3/PIL-64 remain **Closed**.
Counts unchanged: project **55 Closed / three Deferred / four In progress / two
Open**, local **two Closed / one In progress**. No closure/deferral transition.
Build remains `npm run build`; final full suite `npm test -- --maxWorkers=1`
belongs to 6.5 after the user decision, not this diagnostic checkpoint.

Publication checks: `openspec validate render-readiness-timeout --strict` and
`git diff --check` both pass (exit 0). Current handoff/local-ledger file/anchor
checks, diagnostic measurement/harness SHA-256 checks, single active handoff and
26-checked/two-pending task assertions pass. Prior handoff preserved completely
below before replacement. No final suite/build or acceptance closure is claimed.

## Superseded diagnostic checkpoint handoff before completion measurement

Historical complete handoff; SHA-256 of original: `d28c33c2abdce7e19a384a5f7e2639ff6ac28e8de7e3ccc625e6084ed71a7e00`. Links rebased from change root.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 Diagnostic Checkpoint Handoff — INCOMPLETE

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**User choice (2026-11-07):** Write this handoff. The next session must let
**both existing validation passes finish**, measure the actual completion time,
**report that time to the user, and wait for the user's acceptability decision**.
**Progress:** **26/28 overall · Phase 2 12/14**. Sections 1–5 complete; Section 6
has 6.1–6.3 complete and **6.4/6.5 pending**. Section 6 and Phase 2 are incomplete.
**Last completed task:** **6.3**, approved three-part optimization implemented
and verified. **6.4 was attempted, not completed**: six normal-budget timeouts.
**Next task:** **6.4 diagnostic completion-time measurement and mandatory report**.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` (`tsc --noEmit`), retained from the
[approved decision](../evidence/phase-2.md#approved-scope-and-interfaces).
**Required final suite:** `npm test -- --maxWorkers=1`, later task 6.5.
**Source revision:** HEAD `0c80bb4b1782e2ddb3feecd95a95749e5685a50a`, plus
uncommitted task 6.3 production/tests and task 6.3/6.4 evidence/planning files.
Preserve all tracked/untracked work. No commit or live render was requested.

## User's current priority and exact stopping point

The user said functionality/correctness matters more than whether readiness
takes 10 or 20 seconds. The **15-second limit is the application's deadline**,
not merely a test expectation; the six measurements were killed at that limit.
The actual completion time of the optimized implementation is still unknown.

The user then explicitly requested:
> “make sure the next session finishes both validation passes so we can get the
> actual time it complete, then it should report that time to me and then we
> decide if it is acceptable time or not”

Treat that as the active instruction. **Proceed with the completion measurement
after resume/preservation checks; do not ask again whether this diagnostic is
authorized.** Preserve both full validation passes and all authority checks.
The earlier assistant suggestion to remove the second pass was **not approved**
and is not the resume plan.

Use a generous **finite diagnostic-only ceiling**, such as the previously used
**120 seconds**, in an isolated runtime/source copy so both passes can complete.
This is authorized measurement, not a production timeout change or a performance
acceptance claim. Preserve tool discovery at **five seconds**. If the finite
ceiling expires or a real domain blocker appears, report that limitation instead
of inventing a completion time or silently running unbounded work.

**Once both passes finish, report to the user and stop:**
- HTTP/preflight outcome and exact end-to-end elapsed time; explicitly say
  whether the final result is `ready` after both passes and final barriers.
- First/second-pass durations when available, effective diagnostic ceiling,
  storage/cache conditions and telemetry/profiling overhead limitations.
- Actual cleanup and unchanged project/source/package/approval bytes.
- Ask whether that observed time is acceptable and **wait**.

Do not choose a new production deadline (30 seconds was only an example), waive
or replace timing requirements, remove a validation pass, implement another
optimization, mark 6.4 complete, begin 6.5 or publish implementation completion
before that user decision. The user has relaxed the importance of the old speed
target, **not yet approved a specific replacement deadline/acceptance contract**.
Record their decision before updating specs/tasks/tests/runtime/docs as needed.

## How to obtain the actual time

1. Reconcile the current source with the durable task 6.4 source manifest and
   rerun the focused resume check below. Keep the existing approved two-pass
   implementation; no behavior edit is needed to measure it.
2. Reverify the full 404-file baseline and identities, then create a **new**
   disposable measurement copy. Never reuse a prior result as readiness.
3. Adapt the existing diagnostic-copy mechanism in
   [profile-worker-readiness.mts](../evidence/profile-worker-readiness.mts) or derive
   a minimal completion harness from
   [measure-task64-readiness.mts](../evidence/measure-task64-readiness.mts).
   Use **current optimized sources**, default startup/HTTP/worker and real tools.
   Copy sources under a new `/tmp` root and change only that copy's inspection
   constant for diagnosis; verify the patch applies to **both parent and inner
   worker deadlines**. A parent-only policy override leaves an inner 15 s cutoff.
   Import the copied startup/server so the worker also executes that copy.
4. Keep the real repository root for pinned tools and trusted config. Discovery
   remains min(5,000 ms, remaining). A client observation ceiling must exceed the
   diagnostic ceiling: the normal-budget harness's **25 s client abort is too
   short** for a general 120 s completion measurement. Do not use the narrow/full
   workflow's other 15 s bounds as an accidental outer cutoff; use direct GET
   `/api/projects/:projectId/render/preflight`.
5. Prefer a minimal completion measurement without V8 CPU sampling first.
   The old profile harness adds sampling and waits for a final profile flush;
   do not mislabel that duration as uninstrumented application latency. Existing
   span diagnostics can establish both full passes settled; report observation
   overhead honestly. Verify final `ready`, matching identities, two completed
   member/timeline passes, final authority barriers and actual worker/tool cleanup.
6. Save durable results, exact command, source/policy fingerprints and full
   before/after inventories. **Report the measured time and wait for the user.**
   Do not delay that checkpoint with another optimization or the full suite.

This is a read-only diagnostic on disposable storage. No source/media/package
regeneration, import/approval, recovery writes on preserved roots, provider call,
encoder or live final render. Normal repository/runtime inspection stays
**15,000 ms** until the user decides the replacement policy after seeing results.

## Verified implementation and measurement state

Task 6.3 implemented detached exact-input numeric support/group-hash preparation,
one source/evidence-bound scene validator per synchronous caller, and Buffer-equal
terminal-journal validation reuse only inside live read-only inspection.
Pure preparation is separate from pass-local service reads; fresh passes still
reread source/documents and fully validate member bytes. Cancellation/settlement
clears reuse, including late descendants. No completed-result cache.

Preserve canonical hashes, expression-local history rules, independent raw and
persisted timing acceptance, both WAV identity contracts, containment/approval/
activation barriers, two fresh domain passes and independent enqueue/immediate
pre-command validation. Per-project admission stays held through actual worker,
root read and parent discovery settlement. Tool processes remain parent-owned;
workers remain provider-free and strictly read-only. Public preflight remains
`ready | blocked`; busy/timeout/check failures remain non-ready with read-only
retry. UI saved-action/checking/retained-evidence/current Start rules are unchanged.

- Task 6.3 final-source selection: **18 files / 258 tests passed**, including
  30 launch, 32 canonical-placement, worker/HTTP/signal/discovery cleanup,
  deadline/admission, original 553-group hashes, preparation/tamper and real
  numeric source/document/raw/envelope checks; `npm run build` passed.
- Broader affected run: **2,071 passed / one failed / two opt-in skipped**.
  It began before the final extra-boundary guard and retained that known RED;
  the fresh 258-test selection verifies its correction. Do not call the broad
  run clean or treat it as a final whole-repository gate. All 140 mounted package
  refresh cases passed. [Detailed proof](../evidence/phase-2.md#task-63).
- Task 6.4: **three instrumented + three telemetry-disabled requests all timed
  out** under normal 15 s policy. Zero ready results. First package pass completes
  in **7.772–8.223 s**; second is unfinished at expiry. Both passes are started,
  not both completed. Actual current full readiness duration is unknown.
- Busy contender **1.540 ms**, zero duplicate graph. Disconnect/worker/tool
  cleanup and next-request admission pass; actual cleanup ~15–26 ms, both
  listeners closed and process exit 0. All **404 files / 169,192,064 bytes** match
  before/after in live, recovered snapshot and measured copy; **224 production
  source hashes unchanged** during measurement. [Results and limitations](../evidence/phase-2.md#task-64--measurement-attempted-acceptance-failed).
- Instrumentation overhead is **unknown**, since both modes hit the ceiling.
  The old task 6.1 **72 s** ready result used pre-optimization sources, a 120 s
  diagnostic ceiling and CPU sampling. It is **not** the current completion time.

## Workload, storage and environment

Project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`; task
`local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`; package
`story-of-jesus-devotional` v1,
`sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`;
approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`.
**119 members / 18 tracks / two captions / 38 previews / 320943 ms**;
numeric document **2,722,860 bytes / 11 history events**; 12 journals total.

- Live: `/mnt/e/Video_Projects/story-of-jesus` (9p), fully verified at 6.4.
- Recovered snapshot: `/tmp/readiness-task64-4r9y8qj8/snapshot/story-of-jesus`.
- Latest measured copy: `/tmp/readiness-task64-4r9y8qj8/run/workspace/story-of-jesus`.
- Old task 5.1/6.1 `/tmp` copies were **gone** during 6.4. Never rely on them.

Reverify the current full baseline before copying/measuring. If `/tmp` roots
disappear, recover only from a byte-verified matching source; divergent/missing
required bytes need resolution. Never overwrite retained roots.
Port **5174** refused health connections inside and outside sandbox; running
backend revision is unavailable. Do not start a substitute backend on live
storage, whose ordinary read recovery may write. Actual live-9p HTTP latency is
an explicit limitation. Normal measurement is on warm ext4 under Node v22.19.0 /
WSL2, HyperFrames 0.7.26, Chrome 131.0.6778.85, FFmpeg/FFprobe 4.4.2.
Run loopback/real-child measurements outside sandbox using normal approval rules.

## Required context — targeted resume

Read these exact sections/files; avoid loading entire historical evidence or
large CPU profiles for the initial completion measurement:
- Complete [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md),
  especially [current user checkpoint](../design.md#user-directed-completion-time-checkpoint).
- Complete delta specs: [renderer](../specs/storyboard-renderer-output/spec.md),
  [package](../specs/render-package-lifecycle/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md).
  Old 10 s target/15 s normal deadline remain recorded; the current user directive
  authorizes a longer diagnostic, then a user decision, not automatic policy edits.
- Complete shipped [renderer](../../../../specs/storyboard-renderer-output/spec.md),
  [package](../../../../specs/render-package-lifecycle/spec.md),
  [numeric](../../../../specs/numeric-speech-normalization/spec.md) and
  [timeline](../../../../specs/production-timeline/spec.md). Shipped
  [shell](../../../../specs/local-frontend-backend-shell/spec.md) before UI/route edits.
- [Task 6.3 proof](../evidence/phase-2.md#task-63),
  [task 6.4 proof](../evidence/phase-2.md#task-64--measurement-attempted-acceptance-failed),
  [user directive/boundary](../evidence/phase-2.md#user-directed-completion-time-handoff),
  [current summary](../evidence/profiles/task-64/summary.json),
  [measurement](../evidence/profiles/task-64/measurement.json),
  [source manifest](../evidence/profiles/task-64/source-manifest.json),
  [preservation](../evidence/profiles/task-64/preservation.json),
  [404-file baseline](../evidence/preservation-baseline.json).
- Both harnesses linked above. Inspect relevant source:
  `src/render/{storyboard-renderer-service,render-inspection,production-inspection-worker,node-inspection-executor,production-inspection-executor}.ts`
  and default startup/server construction. Read `readPackagePreflight` and the
  fresh-pass comparison/barriers before claiming both passes completed.
  For underlying optimization questions, use the approved task 6.2 design and
  `src/diagnostics/read-inspection-operation.ts` plus numeric/scene/activation
  files mapped in task 6.3; do not alter them during initial measurement.
- [Complete backend public contracts](../evidence/phase-1.md#phase-1-public-surface-sweep),
  [current whole-change sweep](../evidence/phase-2.md#whole-change-public-surface-sweep),
  [launch proof](../evidence/phase-1.md#task-26).
- [Local ledger](../integration-ledger.md), project [active/index](../../../../../planning/integration-ledger.md)
  PIL-62 and relevant [archive](../../../../../planning/integration-ledger-closed.md)
  PIL-63/64. Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Resume verification and remaining owners

Recheck before measuring:

```bash
npm test -- tests/34_render-readiness-timeout/inspection-worker.test.ts tests/34_render-readiness-timeout/inspection-diagnostics.test.ts --maxWorkers=1
```

Current handoff publication changes only planning/evidence; strict OpenSpec,
diff, link/source/data-integrity and task/ledger checks are the focused checks.
No new runtime suite/build claim is made for Markdown. The 258-test/build proof
belongs to task 6.3; 6.5 still owns final-source whole-repository validation.

Project **55 Closed / three Deferred / four In progress / two Open** (64 IDs);
local **two Closed / one In progress**. No declared blocked-by change.
**ICL-1/PIL-62 In progress:** 6.4 now resumes with the authorized diagnostic
completion-time measurement, **report and user decision before any further work**.
After that decision, revise acceptance/deadline artifacts only as authorized,
rerun representative current-policy readiness and complete 6.4 honestly.
6.5 then owns full regressions/build, canonical-tail/live/snapshot preservation,
measured docs and final dependency/public-surface/closure audit.
ICL-2/PIL-63 (UI) and ICL-3/PIL-64 (tools/config/cleanup) stay Closed; reopen only
if new subject-specific evidence invalidates closure. Other acoustic/Deferred
owners stay unchanged. No new dependency, provider/model/credential/env setting.

The preceding task-6.2 handoff is [historical](../evidence/phase-2.md#superseded-task-62-handoff-before-completion-time-checkpoint).
**Resume in a fresh session:** `$openspec-apply-change render-readiness-timeout`.
Start at **6.4's completion measurement**, report the actual completed time, then
**wait for the user's acceptability decision**. Do not resume 6.3 or jump to 6.5.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Task 6.4 — approved 30-second policy

On 2026-11-07 the user accepted the 15.315-second two-pass diagnostic and
explicitly instructed: “increase the current 15second timeout limits to
30seconds and continue with the tasks”. This authorizes 6.4 then 6.5 and
supersedes the previous wait, under-ten-second target and 15-second inspection
policy. Discovery remains five seconds. No removed validation pass, further
optimization, new configuration or live render is authorized or implemented.

Classification: **behavior** for the approved timeout family, followed by
**verification** for representative measurements. Completion level: **runtime
capability**, pending successful default-policy measurement. Public scenario:
GIVEN an unfinished renderer/workflow inspection, WHEN 15 seconds pass, THEN
it remains pending; at 30 seconds it returns named retryable non-ready failure,
retaining partial evidence and ownership through cleanup. Existing concurrent
admission, disconnect, delayed-success and source-authority scenarios remain.
ICL-1/PIL-62 stays In progress for 6.4 measurement/6.5 final audit; the existing
cleanup/UI records remain Closed unless new proof invalidates them. No new
external dependency or consumed capability left unexposed.

Public RED, before changing production:
- `npm test -- tests/34_render-readiness-timeout/inspection-deadline.test.ts -t 'names unfinished' --maxWorkers=1`
  → exit 1, **nine failed**: all public dependency cases returned timeout at
  15,000 ms instead of remaining pending. Fourteen unselected.
- `npm test -- tests/34_render-readiness-timeout/workflow-readiness.test.ts -t 'full workflow shares one' --maxWorkers=1`
  → exit 1, **one failed**: full workflow published 15,000 ms failures before
  the new 30-second boundary. Twelve unselected.

GREEN: `renderInspectionBudgetMs = 30_000` is shared by parent, worker and
bounded workflow resources. Missing-renderer fallback metadata now uses this
same constant instead of a stale literal. No other runtime policy/authority
change. Updated existing public boundary tests retain 15-second pending and
30-second failure assertions; discovery remaining-budget fixture moves its clock
to 28,800 ms to retain the same 1,200 ms remaining-budget contract.

`npm test -- tests/34_render-readiness-timeout/inspection-deadline.test.ts tests/34_render-readiness-timeout/workflow-readiness.test.ts tests/34_render-readiness-timeout/partial-client-failures.test.ts tests/34_render-readiness-timeout/inspection-admission.test.ts --maxWorkers=1`
→ **exit 0, four files / 102 tests passed**, 3.07 s. This proves public boundary
behavior, partial client results, workflow shared deadline and admission; it
alone is not representative runtime readiness acceptance.

### Task 6.4 current-policy runtime acceptance

Changed-surface runtime/UI GREEN, outside sandbox for loopback/real children:
`npm test -- tests/34_render-readiness-timeout/default-inspection-wiring.test.ts tests/34_render-readiness-timeout/discovery-cleanup.test.ts tests/34_render-readiness-timeout/frontend-package-refresh-characterization.test.tsx --maxWorkers=1`
→ **exit 0, three files / 163 tests passed**, 11.34 s. Default startup/typed
client/partial outputs, SIGTERM/SIGINT/disconnect/worker/process cleanup, five-
second discovery/remaining budget and 140 mounted saved-action/retry/race cases.

Measurement command, outside sandbox, no production-policy override:

```bash
NODE_ENV=test node --import tsx openspec/changes/render-readiness-timeout/evidence/measure-task64-approved-policy.mts /tmp/readiness-30s-20261107-1130 /tmp/readiness-task64-4r9y8qj8/snapshot/story-of-jesus > /tmp/readiness-30s-20261107-1130.log 2>&1
```

→ **exit 0**. [Harness](measure-task64-approved-policy.mts),
[full responses/spans/inventories](profiles/task-64-approved-policy/measurement.json),
[summary/fingerprints](profiles/task-64-approved-policy/summary.json).
Parent and inner worker import current default policy **30,000 ms**; discovery
**5,000 ms**; client observation ceiling **40,000 ms**. All six main sequential
samples are **HTTP 200 / ready / zero blocking issues**, same exact package hash
and approval as the completion diagnostic; no mocked tools or copied-source
patch. Two fresh package/member/timeline/approval/execution passes and final
activation barriers all fulfill for every observed sample, zero rejections.

| Mode | Three fresh samples (ms) | Min / median / max (ms) |
|---|---|---|
| Span observer enabled | 15292.717 / 15090.098 / 15257.619 | 15090.098 / 15257.619 / 15292.717 |
| Optional observer disabled | 14820.039 / 14859.370 / 14693.369 | 14693.369 / 14820.039 / 14859.370 |

The user-accepted ~15-second readiness now completes under the approved policy.
The old ten-second target is explicitly superseded by the user's timing decision;
these results are not claimed to meet it. Observed median difference **437.581 ms**
is not exclusive instrumentation overhead: sequential modes, warm OS/module/tool
caches and ordering confound causal attribution, and required worker progress
tracking exists in both modes. Node v22.19.0 / WSL2 / fresh **warm ext4** copy,
no CPU sampling, health probes every 250 ms in both sessions. Full SHA-256
verification/copy warms pages. No cold-cache/live-9p performance claim.
Real tools: HyperFrames 0.7.26, managed Chrome 131.0.6778.85, FFmpeg/FFprobe 4.4.2,
existing disk threshold passes. Project/package/approval identities, 119 members,
18 tracks, two captions, 38 previews and 320943 ms remain as recorded above.

Overlap contender: **1.126 ms / inspection-busy / 30,000 ms metadata**, zero
package graph invocations; owner returns ready in **14,924.250 ms**. Disconnect
at **2,001.288 ms**, actual cleanup **14.757 ms**, no outstanding work; the next
fresh graph is admitted and returns ready in **15,084.799 ms**. Actual observed
cleanup spans range **14.757–22.785 ms**, all fulfill. Polling/continuation waits
~75 ms are not cleanup-duration claims. Both listeners close after awaited drain
(**0.926 / 0.465 ms**); process exits 0. No worker/tool remains outstanding.
Each new request creates independent work; observed samples each fully validate
two passes, and telemetry-disabled mode starts a new runtime. Current source
plus preparation/fresh-request regression excludes a completed-result cache.

All **404 files / 169,192,064 bytes** in live, recovered snapshot and new measured
copy match the complete durable baseline before/after, no changed/missing/extra
files; all **224 production source hashes** match before/after. Actual existing
backend on port 5174 remains unavailable/revision unidentified as probed during
the completion diagnostic; no substitute server was started on live storage.
No import/approval/regeneration/provider call/render or approved-byte edit.

**Task 6.4 complete at runtime-capability level**, **27/28 overall / Phase 2
13/14**. ICL-1/PIL-62 stays **In progress** only for exact next owner **6.5**:
full final-source regressions/build, preservation, docs and closure audits.
ICL-2/PIL-63 and ICL-3/PIL-64 remain Closed; no new dependency or closure delta.

## Task 6.5 — final gate

Classification: **verification** (with measured operator documentation updates),
completion level **not runtime-facing**. No RED: running the final suite/build,
source/dependency/ledger audits and preservation checks verifies the already
implemented runtime. If misclassified, the full public renderer/package/numeric/
timeline/workflow/frontend suite and source/fingerprint audit expose effects.
No new dependency/configuration capability; ICL-1/PIL-62 closure is attempted only
after current subject-specific ready/authority/cleanup and gate proof pass.

### Task 6.5 whole-change public-surface and dependency resweep

The final surface set is reconstructed from the complete proposal/design/specs,
tasks, current handoff and Phase 1/2 contracts plus `git diff
01ba5399aee7c3cf8a4ec0cf86ed3ca6ab6fe1c9 --name-only -- src`: **42 source files**,
not only this session's edits. [Current hashes and complete literal inventory](profiles/task-65-surface-audit.json).
Nine public-contract/client/UI files are byte-identical to the earlier
[whole-change/browser audit](#whole-change-public-surface-sweep); complete render
literal arrays were extracted and compared again. Workflow resource/handoff
unions are unchanged. The earlier complete [backend discriminants/contracts](phase-1.md#phase-1-public-surface-sweep)
and frontend value sets remain exact; the JSON retains all sets, not selected
cases. New task-6.3 cross-module helpers remain internal, absent from root/timeline/
narration public indexes; they add no HTTP or persisted schema.

Re-read and checked current startup/default render runtime, read-only worker and
auxiliary factories/readers, server registration/disconnect/shutdown, bounded
workflow, tool adapters/discovery, renderer admission/two-pass/launch guards,
shared operation scope, typed client, hook/reducer/App matching authority and
retained-evidence presentation. Concrete contracts and evidence owners:

| Surface | Current convention and executed/public proof |
|---|---|
| `src/backend/start.ts`, `src/render/production-render-runtime.ts`, inspection factory/executor/worker/readers | Trusted serializable workspace/repository/environment/pacing/speech/disk config installs the default worker. Workers remain provider-free/read-only, tools parent-owned, no startup or repair inside workers. Task 6.4 real default HTTP/tools plus worker/default-startup tests. |
| `src/backend/server.ts`, application signal handlers | Direct/aggregate render and narrow `GET /api/projects/:projectId/production-workflow/package-readiness` carry cancellation; `packageTaskId` stays optional. Fastify preClose drains workflow/renderer reads. Current real SIGTERM/SIGINT/HTTP abort and task 6.4 listener/cleanup evidence. |
| `src/render/render-inspection.ts:18`, bounded workflow reads, workflow fallback | Shared **30,000 ms** parent/inner-worker/workflow limit, approved by the user. Named blocked failures, no unknown/unfinished ready publication. Fallback metadata consumes the same constant. Public 15-second-pending/30-second-failure RED–GREEN proves new policy. |
| `src/render/node-tool-discovery.ts:5`, production tool adapters | **5,000 ms**, min(remaining budget), kill/reap and await close. Rendering/output probing keep their independent policies. Discovery fixtures prove cap, remaining budget, cancellation/timeout and actual process exit. |
| Renderer/package/input/upstream/approval/timeline/numeric/activation | Two fresh complete member/source/document passes, actual equality/containment/hash checks, independent raw/envelope acceptance and final activation barriers remain. Independent enqueue and immediate pre-command checks remain outside completed preflight. No completed-result cache. Task 6.3 tamper/work-count/30-case launch proof plus current full regressions and task 6.4 observed two-pass graph. |
| Operation preparation, numeric references, scene/context/pacing callers, activation | Pure preparation is detached/exact-input/private; pass-local service reads are reset. Terminal journal parsing reuse requires fresh byte equality, locks/staging/containment and current activation stamps. Cancellation/settlement disable reuse including late descendants. Standalone calls remain fresh; source/WAV/raw/envelope acceptance is not cached. Task 6.3 public tests retained in final suite. |
| Workflow service/bounded reads/auxiliary | Resources remain state/value; render children state/data; no aggregate failure discards siblings. Narrow read omits request/quality/dashboard dependency. Full workflow's domain-only inspection cannot authorize Start. Read-only auxiliaries retain parent repair ownership. Current workflow/partial-client/default-route tests. |
| Shared DTOs, typed client, canonical projection, hook/reducer/App/presentation | Complete unions and exact route/client signatures match earlier inventory. Saved success precedes independently owned narrow readiness/dashboard reads. Retry is read-only; exact project/task/package/approval/read/navigation ownership gates publication and Start, with active-attempt/recovery guards. Current 140 mounted cases and unchanged earlier 11-check browser paths, validated by identical UI/DTO source hashes. |
| README/render guide, root package/config/export/command/provider registries | Current 30 s/5 s policy, ~15 s measurements/limits and caller observation allowance documented. No new credential/provider/model/env key/flag/port/binary or persisted migration. Root registry/package/config surfaces unchanged from baseline. |

Full new frontend/backend discriminant sets remain in the current JSON and
linked mandatory sweeps. In particular, preflight is `ready | blocked`, workflow
resource availability is `available | blocked | empty | unavailable`, inspection
failures are `inspection-timeout | inspection-busy | inspection-cancelled |
inspection-check-failed`, recovery is `retry-readiness-check`, and mutation/
refresh/owner states never substitute for current backend authority. Workflow
unavailable `code` stays an open string. Preserve all full value sets in the
linked inventory when extending these surfaces; do not narrow to this summary.

**Design divergence:** the user explicitly accepted 15.315-second readiness and
changed current inspection policy from 15 to 30 seconds, superseding the old
under-ten-second target. Current proposal/design/spec/task/docs reflect that
approved change. No unapproved pass removal, validation/cache/format change or
further optimization. Earlier policy/failed measurements remain historical.

**Dependency surface:** no formal blocked-by change. Shipped package lifecycle/
readiness/approval/execution, timeline, numeric current authority, handoff task
selection/import/rerun and renderer status/log/output/launch interfaces remain
independently reachable through existing owners. No consumed relevant capability
is newly hidden or left without an owner. Acoustic PIL-45–49 and Deferred
PIL-6/36/37 retain their separate owners and are not prerequisites for this change.
Historical PIL-15/17/60/61 closures are not repurposed as latency evidence; current
runtime acceptance is task 6.4. No new ledger/deferral is needed.

**External configuration:** Node >=22/tsx and trusted readable workspace/repository,
pinned HyperFrames, managed/configured Chrome via existing CHROME_PATH/CHROME_BIN,
FFmpeg/FFprobe on backend PATH, readable source/package/journals, writable attempt
storage and existing >=1 GiB free-space policy retain actionable failure paths
and discoverable first-use setup in README/render guide. Default tools actually
pass in 6.4; missing/bad tool/disk, worker/startup, cancellation and cleanup cases
are in the final suite. Existing speech-edge/pacing config is serialized without
provider overrides; no provider/model/download/config introduced. No optional
new dependency requires a new absence flow. Linux process cleanup scope is
retained; no native Windows process-tree or live-storage latency claim.

No live final render is part of closure. Opt-in encoder/creative suites remain
explicitly outside this authorized read-only acceptance; their skip count will
be recorded with the final suite result. Build decision stays `npm run build`;
no alternate or skipped build is selected.

### Task 6.5 verification and subject-specific closure

Final-source command, outside sandbox for required subprocess/loopback fixtures:
`npm test -- --maxWorkers=1 > /tmp/readiness-30s-final-suite.log 2>&1`
→ **exit 0; 431 files / 3,392 tests passed; six files / eight opt-in tests skipped**,
816.18 s. The full selection includes every affected renderer/package/timeline/
numeric/workflow/frontend namespace; [exact per-namespace counts](profiles/task-65-gate.json).
No failed test, retry, policy relaxation or hidden invocation correction. Skips
are the six explicitly opt-in files: real-local-render-smoke (one), representative-
sample-real-local (one), real-package-creative-smoke (two), image-real-render
(one), render-package-execution-browser (one) and span-render (two). No live
final render or provider/model execution was introduced to obtain closure.

`npm run build > /tmp/readiness-30s-final-build.log 2>&1`
→ **exit 0**, effective build **`tsc --noEmit`**. Production sources/tests are
unchanged from the completed suite; subsequent edits are docs/planning/evidence
only. These final-source suite/build executions serve task 6.5 and this final
whole-change gate, without a redundant rerun for ledger Markdown.

Current public scenario map within the full passing run:
- **Two-pass authority and actual equality:** 17 inspection characterization,
  11 pure-preparation, four real numeric source/document/raw/envelope, 13 scene
  preparation and eight journal-preparation cases. Each independent/fresh pass
  rereads actual evidence; exact hashes/history and standalone fresh behavior
  remain. The original **553-group** hash compatibility matrix also passes.
- **Fresh render authority:** all **30 launch-freshness** cases reject changed
  member/upstream/package/approval at enqueue and immediately pre-command,
  preserve historical bytes and never call the command from stale authority.
- **Canonical tail/clock:** all **32 pacing-placement-inspector** cases,
  **21 pacing coverage** cases and the real producer package-placement case pass;
  source-clock substitutions remain rejected and history preserved.
- **Bounded ownership:** **23 deadline**, **ten admission**, **seven worker**,
  **11 default startup/HTTP/client/signal**, **12 real-child discovery**,
  **13 workflow** and **56 partial-client** cases pass. They cover named checks,
  15-second pending/30-second timeout, shared workflow budget, late responses,
  partial resources, project isolation and admission until actual cleanup.
- **Operator flow:** all **140 mounted package-refresh** cases pass, including
  immediate saved success, delayed/failing/busy refresh, read-only retry and
  project/task/package/navigation ownership; wider shell/projection/UI tests pass.
  Existing 11-check default route/client/browser proof remains supported by
  unchanged public UI/DTO sources; task 6.4 supplies current real-tool runtime
  readiness/cleanup proof rather than synthetic latency.
- **Configuration failure:** four production tool-adapter cases and current
  discovery/default startup/error suites retain actionable missing/bad tools,
  browser/disk failures, cancellation and cleanup. Updated README/render guide
  preserve first-use setup and now report the effective 30 s/5 s budgets,
  40-second diagnostic caller ceiling, measured success and warm-storage limits.

Final preservation audit rehashes every file after the suite:
[full inventories/source hashes](profiles/task-65-preservation.json).
Live `/mnt/e/Video_Projects/story-of-jesus`, snapshot
`/tmp/readiness-task64-4r9y8qj8/snapshot/story-of-jesus` and measured
`/tmp/readiness-30s-20261107-1130/workspace/story-of-jesus` each match all
**404 files / 169,192,064 bytes**, no changed/missing/extra file or symlink.
All **224 production source hashes** equal the successful task 6.4 runtime
measurement, including its approved 30-second policy. Package, approval,
source/media, immutable versions and transaction history are unchanged.
Disposable roots/logs remain intentionally under `/tmp`; no repo-local generated
runtime artifact or test-owned active server remains. Actual backend/live-mounted
HTTP latency remains unavailable, not silently replaced by a live startup.

Six-item closure checklist, applied to all relevant records:

| Record | Implemented/reachable/verified | Configuration-safe/dependency-complete/current proof | Disposition |
|---|---|---|---|
| ICL-1 / PIL-62 | Default startup installs read-only bounded worker, package/approval/upstream adapters, direct/aggregate/narrow routes and independent launch guards. Task 6.4 proves six fresh ready real-tool HTTP samples under the accepted 30-second policy, both full passes and final barriers; full suite verifies races/freshness/launch. | Current setup failures/docs, overlap/disconnect/actual cleanup and three-tree preservation pass. No hidden dependency or unowned path. User-approved timing supersedes old target explicitly. Subject-specific proof is 6.4 runtime acceptance plus this final gate. | **Closed** |
| ICL-2 / PIL-63 | Existing hook/reducer/App/client/route/projection/default-browser path remains reachable; all 140 mounted and wider UI/client tests pass. Exact identity/read ownership and read-only retry retain Start guards. | No new config/format. UI/DTO source hashes match browser-proven version, and current default route/client/startup suite passes with new metadata budget. Same closure evidence plus current suite is verified, not a generic latency inference. | **Closed**, reconfirmed |
| ICL-3 / PIL-64 | Current worker/parent discovery kill/reap, SIGTERM/SIGINT/HTTP cancellation and cleanup ownership pass, including actual representative disconnect settlement. | Real tools available; missing/bad tool/disk paths actionable and setup findable. Docs now match approved 30 s inspection/five-second discovery. No new dependency/env/provider/model/credential/port or native-Windows claim. | **Closed**, reconfirmed |

No new obligation or deferral. Project transition PIL-62 moves its full current
record from active to archive with index/local links updated together. All three
change-local records are Closed. Unrelated acoustic PIL-45/48/49 remain In
progress, PIL-46/47 Open, with owner `improve-acoustic-boundary-recovery`; none is
a declared prerequisite or consumed unfinished capability here. Deferred
PIL-6/36/37 retain the independently verified graceful behavior and named future
handoff/video-intake/source-upload triggers, unchanged and outside this change.
No current change-local boundary-only obligation lacks runtime proof or a named
owner. No placeholder or hidden runtime/configuration obligation remains.

## Superseded continuation handoff at final closure

Historical complete handoff; original SHA-256: `9a638d520216d41f258ca35ae70b2919206549f401ebcd22d38b44ddbd7a8042`. Links rebased from change root; no active resume instructions.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 — approved continuation in progress

Change/schema/branch: `render-readiness-timeout` / `spec-driven` /
`render-readiness-timeout`.
Progress: **26/28 overall; Phase 2 12/14**. Last completed **6.3**; **6.4/6.5 pending**.
Build check: **`npm run build`** (`tsc --noEmit`), retained from
[approval](../evidence/phase-2.md#approved-scope-and-interfaces).
Final repository suite: **`npm test -- --maxWorkers=1`**, owned by 6.5.

**Current user decision (2026-11-07):** 15.315 seconds accepted; increase current
15-second inspection limits to **30 seconds** and continue **6.4 then 6.5**.
The prior decision pause below is superseded. Both validation passes and
five-second discovery remain. [Current policy/proof](../evidence/phase-2.md#task-64--approved-30-second-policy).

## Current checkpoint

The authorized completion diagnostic returned **HTTP 200 / ready in 15.315 seconds**.
Both full validation passes and final authority barriers finished. Package-readiness
portions: **7.750 / 7.109 seconds**. Actual cleanup **24.629 ms**, listener closed;
all 404 files in live/snapshot/copy and all 224 production source hashes unchanged.
Diagnostic-only parent/worker ceiling **120 s**, discovery **5 s**, client **135 s**.
Repository/production inspection deadline remains **15 s**. Warm ext4 copied
workload, span diagnostics/health probes enabled, no CPU sampling; overhead unknown.
One successful diagnostic sample; actual backend on port 5174 remains unavailable.

**Next action: report this observed time and wait for the user's acceptability
and timing-policy decision. Do not repeat the measurement automatically, remove
a pass, select a replacement deadline, optimize again, check 6.4, begin 6.5 or
claim implementation complete before that decision.** The original normal-budget
acceptance has not passed. Record the user's chosen policy/scope before dependent
spec/tasks/tests/runtime/docs changes. Both validation passes and all current-byte,
source/document/raw/envelope/approval/activation/launch checks remain mandatory.

## Required context and supporting evidence

- [Current measurement proof](../evidence/phase-2.md#completion-time-diagnostic--awaiting-user-decision),
  [summary](../evidence/profiles/completion-time/summary.json),
  [full result](../evidence/profiles/completion-time/measurement.json),
  [harness](../evidence/measure-completion-time.mts).
- [Tasks](../tasks.md), [current binding user checkpoint](../design.md#user-directed-completion-time-checkpoint),
  [original user direction](../evidence/phase-2.md#user-directed-completion-time-handoff).
- [Complete previous handoff and its context](../evidence/phase-2.md#superseded-diagnostic-checkpoint-handoff-before-completion-measurement)
  before implementation resumes; load its complete capability specs and carried
  contracts when needed. It is historical; its instruction to obtain an unknown
  completion time has been fulfilled by the current diagnostic.
- [Local ledger](../integration-ledger.md), project [index](../../../../../planning/integration-ledger.md)
  PIL-62 and [archive](../../../../../planning/integration-ledger-closed.md) PIL-63/64.

ICL-1/PIL-62 **In progress**, pending user timing decision then 6.4 acceptance and
6.5 final checks. ICL-2/PIL-63 and ICL-3/PIL-64 **Closed**; no new unmet obligation.
Counts unchanged: project **55 Closed / three Deferred / four In progress / two
Open**; local **two Closed / one In progress**. No declared blocking change.

Preserve all existing tracked/untracked work. No commit or live render requested.
Temporary measurement root `/tmp/readiness-completion-20261107-1120` intentionally
retained; live/snapshot roots remain unchanged. Production source is unchanged
from the task 6.3/6.4 manifest. Full regression/build closure still belongs to 6.5.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Final gate — implementation verified

Change `render-readiness-timeout`, schema `spec-driven`, branch
`render-readiness-timeout`: **28/28 tasks complete; both phases complete**.
Final-source full suite **3,392 passed / eight opt-in skipped**, **431 passing /
six skipped files**, exit 0; **`npm run build`** (`tsc --noEmit`), exit 0.
[Commands/scenario/closure proof](#task-65-verification-and-subject-specific-closure),
[whole-change surface/dependency/configuration sweep](#task-65-whole-change-public-surface-and-dependency-resweep),
[representative runtime](#task-64-current-policy-runtime-acceptance),
[gate inventory](profiles/task-65-gate.json),
[full final preservation](profiles/task-65-preservation.json).

User-approved 30-second inspections/five-second discovery and both full passes
remain intact; six representative samples ready ~14.7–15.3 s, exact identities,
current actual bytes/barriers, no completed cache, fresh launch authority and
actual cleanup verified. No live final render. Warm ext4 copied-workload and
unavailable actual-backend limitations remain explicit in runtime proof.

ICL-1/PIL-62 Closed after six-item checklist and moved to archive with matching
index/local links. ICL-2/PIL-63 and ICL-3/PIL-64 Closed and reconfirmed with current
subject-specific evidence. **Local: three Closed. Project: 56 Closed / three
Deferred / three In progress / two Open, 64 unique IDs.** Remaining project
Open/In progress acoustic records and Deferred triggers belong to separate
capabilities; none is a blocking dependency or incomplete path in this change.
No unsupported deferral, placeholder or unowned current runtime/config obligation.

The preceding incomplete-phase handoff is preserved above before safe retirement.
The completion notice is not a phase handoff and cannot waive a later `all_done`
whole-change audit. Publication validation is recorded below after execution.

Publication checks executed: `openspec validate render-readiness-timeout --strict`
→ exit 0; `git diff --check` → exit 0. Script verifies all **64 unique project
IDs**, every index/full-record title/status/location, reciprocal local/PIL links,
**108 scoped Markdown file/anchor links**, both current diagnostic measurement
hashes, all **42 current surface hashes**, **28 checked / zero pending tasks**,
and CLI **all_done / 28 complete**. Counts match **56 Closed / three Deferred /
three In progress / two Open** project and **three Closed** local.

The prepared completion notice's links and claims passed before replacing the
single handoff; its complete predecessor remains preserved above with rebased
links and original SHA-256. No active incomplete-phase resume marker or temporary
handoff remains. This is fully verified implementation of the approved scope,
not an archival operation and not permission to omit a later all_done audit.
