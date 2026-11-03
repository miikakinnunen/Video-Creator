# Phase 1 — measured and bounded readiness

## Approved scope and interfaces

User approved the Phase 1 plan and interface checkpoint in this conversation
(2026-11-03, “i approve”). Scope: Sections 1–3, fourteen tasks; Phase 2 remains
Sections 4–5, nine tasks. Tests: `tests/34_render-readiness-timeout/`.
Build check: `npm run build` (existing project TypeScript check).

Approved seams: injectable request/operation diagnostics; internally constructed
inspection context carrying current validated authority; 15-second inspection
deadline, discovery capped at five seconds/remaining budget; per-project admission
held through settlement; typed named timeout/busy/check failures through default
runtime/routes/client with independent partial resources. No completed cache;
enqueue and command launch independently revalidate. CPU scheduling and narrow
refresh strategy must follow Section 1 measurements before implementation.
ICL-1/PIL-62 and ICL-3/PIL-64 are Phase 1 obligations with final measurement/setup
acceptance in Section 5. ICL-2/PIL-63 stays Open for Phase 2 frontend delivery.

Startup context: complete current proposal/design/tasks and all three change specs,
local ledger; project index and PIL-62–64; shared schema at
`/home/miika/project-skills/.claude/shared/ledger-schema.md`. No formal blocked-by
metadata. Related acoustic PIL-45–49 retain their independent owner. Project
index: 53 Closed, 3 Deferred, 3 In progress, 5 Open; local: 3 Open.

## Task 1.1

Classification: exploratory/design; completion: not runtime-facing.
Proof is inspection and a verified byte snapshot, so a failing behavior test
would not observe new behavior. If classification is wrong, the snapshot hash
comparison and later default preflight measurement expose identity/preservation
errors. Ledger delta: none; consumes existing ICL-1 without changing its planned
runtime obligation. No external dependency introduced.

Worktree initially clean, branch `render-readiness-timeout`, HEAD
`01ba5399aee7c3cf8a4ec0cf86ed3ca6ab6fe1c9`. Archived performance proposal/design,
delta specs, completion notice, Phase 2 task 5.2/final-gate evidence and profiling
README reviewed. Shipped numeric, package and renderer specs reviewed. Historical
numeric 14.817→2.477 s and authoritative open 131.869→23.649 s measurements concern
a different six-segment captured workload, not this package. Existing compact
reader, actual-document equality, raw/envelope checks and activation barriers
remain required. No historical proof promises a preflight deadline.

Read-only persisted identity inspection confirms:
- Project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a` at
  `/mnt/e/Video_Projects/story-of-jesus`.
- Task `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762` remains imported.
- Active package `story-of-jesus-devotional`, version 1,
  `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`.
- Approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`, exact version/hash,
  saved `2026-11-03T09:06:50.907Z`.
- 119 members, 18 audio tracks, two captions, 38 previews; 1920×1080, 30 FPS,
  320943 ms. Source storage: 9p Windows E: mount; captured storage: local ext4.

`curl --max-time 3 -sS http://127.0.0.1:5174/api/health` returned connection
refused (exit 7); no backend process/PID was visible in the sandbox. Running
backend revision is **unverified/unavailable**, rather than inferred from HEAD.
No preflight or render request has been made at this step. Controlled measurement
must use an explicitly revision-identified disposable runtime; actual application
reachability is a recorded limitation if it remains unavailable.

Python 3 read-only full-tree SHA-256 capture and `shutil.copytree` completed
successfully: **404 files, 169192064 bytes**, every copied file hash verified.
Baseline: [relative filenames, byte lengths and hashes](preservation-baseline.json).
Disposable snapshot: `/tmp/render-readiness-captured/workspace/story-of-jesus`;
retain this unchanged as the source for before/after measurement copies.
No application-owned import/approval/task/media/package mutation was invoked.

Canonical-tail rounding fix is already committed in
`src/render-package/pacing-package-placement.ts`; its inspector suite retains
rounded-down/up positive and retimed/nested/root negatives. It has not been
reverted or attributed as the timeout cause. No public surface changed in 1.1.

## Task 1.2

Classification: behavior; completion: boundary implementation (controlled default
runtime measurement owner: task 1.3; disconnect/deadline propagation: 2.3/3.1).
Scenario: default-runtime preflight diagnostics correlate request/project/package,
all nine dependency spans and nested invocation counts without source content.
Coherent family: timing/settlement, correlation, nested work, safe diagnostics,
outstanding work and observed cancellation. No changes to authority decisions.

Public RED: `npm test -- tests/34_render-readiness-timeout/inspection-diagnostics.test.ts --maxWorkers=2`
failed 3/3 assertions: no emitted dependency events, no outstanding-work event,
zero request IDs. GREEN: same command passed all four final scenarios, including
real package input-reader nesting and cancellation observation. Completion proof:
- ready public preflight: nine dependencies plus root, elapsed timing, same request
  ID and validated package identity, invocation counts, empty final outstanding;
- rejecting dependency: safe rejected outcome, disk work remains tracked until
  actual settlement, raw exception path/content absent;
- overlapping projects: independent request IDs/counts, failing sink cannot affect
  results;
- real input-reader nesting: upstream/member spans have owning parent, cancellation
  is observed without changing domain read results or exposing source paths.

`npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output/renderer-preflight.test.ts tests/15_render-package-handoff-lifecycle tests/33_narration-timeline-fix-and-loading-performance --maxWorkers=2`
passed 31 files / 140 tests (before adding the fourth nested-diagnostics test).
Final `npm test -- tests/34_render-readiness-timeout --maxWorkers=2` passed 4/4.
`npm run build` passed after correcting callback narrowing/async wrapper errors;
no runtime policy or validation check was removed to fix the build.

Surfaces: optional `StoryboardRendererServiceDependencies.inspectionDiagnostics`
and `ProductionRenderRuntimeOverrides.inspectionDiagnostics`; internal opt-in
`inspectRead`/`traceInspection` sink uses AsyncLocalStorage, injectable monotonic
clock and optional observed AbortSignal. Default startup already forwards runtime
overrides. Named nested instrumentation covers package state/input/approval reads,
package upstream/member/pacing, approval metadata/workspace, timeline inputs and
persisted verification, compact numeric source/document barriers, production
speech timing and narration activation/recovery. No telemetry is automatically
sent over HTTP, persisted or enabled without a sink; exception text and returned
objects are excluded. Tracking survives aggregate rejection for late settlement.

Ledger delta: ICL-1/PIL-62 → In progress; all deadline/admission/authority/runtime
acceptance remains owned by 2.1–3.4 and final 5.1/5.3/5.4. No new external
configuration/dependency (uses Node built-ins and existing runtime overrides).

## Task 1.3

Classification: exploratory/design; completion: not runtime-facing (measurement).
No behavior RED: executes the existing public HTTP boundary without policy
changes. If misclassified, default HTTP completion, exact invocation counts,
CPU evidence and 404-file preservation checks expose a changed runtime effect.
Ledger delta: none; ICL-1 remains In progress for measured optimization/deadline
and final representative successful-ready proof. ICL-3 remains Open for policy,
child cleanup and setup. No production mutation, inference or render was run.

Exact successful command (outside sandbox for disposable localhost binding):
`NODE_ENV=test node --import tsx openspec/changes/render-readiness-timeout/evidence/profile-readiness.mts /tmp/readiness-baseline-2`
→ exit **0** after baseline, settlement, one two-request overlap, settlement and
server close. Initial sandbox invocation failed at localhost bind with EPERM,
before any request; its owned `/tmp/readiness-baseline-1` copy was removed.
A separate outside-sandbox actual-backend health check also returned connection
refused, exit 7. Therefore no actual-project HTTP preflight could be measured;
starting a default backend on live storage would introduce read-side recovery
writes and was not substituted for a preserved-live read.

Method: default `createLocalShellServerDependencies` and `createLocalShellServer`,
real localhost HTTP preflight, existing tools and current captured approved
project; fresh ext4 runtime copy, warm OS caches. Code identity: HEAD
`01ba5399aee7c3cf8a4ec0cf86ed3ca6ab6fe1c9` plus instrumentation source diff
SHA-256 `2cf8a2682affe724bb30ce6ae44b8b78bddf969ddef7f57216084089b1e2dd9b`.
Node v22.19.0, Linux x64, installed HyperFrames 0.7.26; FFmpeg/FFprobe and Chrome
binaries at existing system locations. No model/provider/key was introduced.
Snapshot has 12 activation journals, 11 numeric history events and a 2,722,860-byte
numeric document. Task 1.1 records package/member/storage counts.

Results (one sample per condition, instrumentation overhead applies):
- [Baseline spans, counts, response and health](profiles/before-baseline.json):
  caller abort at **90,745.113 ms**, no preflight JSON; graph root fulfilled after
  **184,970.328 ms**, outstanding work finally empty. Work survived disconnect
  for roughly 94 seconds. Root fulfillment is not a recorded ready result: the
  deliberately abandoned HTTP response cannot establish its terminal domain
  status. No successful-ready performance acceptance is claimed.
- Four package state/input/member validations, five timeline validations, ten
  timeline input-reader passes, **30 compact numeric reads**, 60 numeric source
  reconstructions, 60 numeric document reads, 780 activation recoveries,
  23,400 activation path-containment calls and 12,870 activation file reads.
  Main package readiness/approval spans ~148 s, execution input ~185 s; direct
  timeline ~90.7 s. Inclusive/concurrent spans **must not be added as wall time**.
- Discovery settled: HyperFrames 359 ms, browser 1098 ms, FFmpeg 72 ms, FFprobe
  69 ms, disk 9 ms. Fulfilled checks do not alone establish tool availability;
  their timings rule out an unresolved tool process in this sample.
- [V8 CPU profile](profiles/before-baseline.cpuprofile),
  [leaf summary](profiles/before-cpu-summary.json): hashing dominates sampled
  CPU, with ~67 s of samples in numeric group-binding `hashText` stacks;
  canonical serialization, GC (~22 s), activation recovery and string decoding
  also substantial. These are sampled diagnostic costs, not per-stage exclusive
  timings. First 90 s process CPU usage: 63.4 s user / 44.2 s system (includes
  process threads). Filesystem awaits include scheduling/contention, not pure
  device latency. Distinguish the observed high filesystem work volume from
  exclusive physical I/O duration, which this experiment does not isolate.
- [Controlled overlap](profiles/before-overlap.json), launched **only after all
  baseline spans settled**: both callers abort at ~90,004 ms; roots settle at
  **365,414 / 365,340 ms**, each with four package validations, five timeline
  validations and 30 numeric reads. Two full graphs, no admission/coalescing;
  both have zero outstanding spans at final observation. No page reload fan-out.
- Baseline max HTTP health round-trip 1069 ms; overlap max **56,609 ms**. Probes
  are in the same process, every 250 ms after completion; they miss delays before
  a probe starts and are not independent-load latency guarantees. The large
  actual round-trip still demonstrates loss of HTTP responsiveness during
  overlap. The 25.5 ms startup log field originally named processToReadyMs is
  only listen/onReady time, excluding process/import/copy/dependency construction;
  the runner field is corrected to listenToReadyMs for subsequent runs.

Final preservation checks passed for **all 404 hashes and no additional files**
in actual project, unchanged captured snapshot and measured runtime copy:
[preservation proof](profiles/preservation-after-baseline.json). Profiler process
exited 0, disposable HTTP listener closed (subsequent health connection refused),
no render child was started. Keep the original captured snapshot and measured
copy under `/tmp` for same-workload after comparison. Raw temporary log:
`/tmp/readiness-baseline-2.log`; durable results above carry the proof if it is lost.

Limitations: actual application backend stopped/unreachable; ext4 copied storage
is not live 9p storage; no machine-cold or production-load claim; intentionally
abandoned responses are not ready-performance proof; current cancellation state
is observational, with actual deadline/disconnect ownership still to implement.

## Task 1.4

Classification: exploratory/design; completion: not runtime-facing. No behavior
RED because this task selects and documents an approach without implementation.
If misclassified, the unchanged runtime source diff, measured-count/profile map
and strict artifact validation expose a runtime change or unsupported conclusion.
Ledger delta: none; ICL-1/PIL-62 In progress, ICL-2/PIL-63 and ICL-3/PIL-64 Open.

Recorded the [measured implementation selection](../design.md#measured-implementation-selection--task-14):
upper graph integration gap + acknowledged residual hashing/journals, no evidenced
regression or hung tool in this sample; consolidate operation-local package and
timeline reads with actual validated authority; preserve independent acceptance
barriers and launch validation. Select terminable domain-inspection worker with
parent deadline/admission/discovery ownership, supported by 56.6 s overlap health
latency. Select an additive narrow package/readiness endpoint (typed partial
resources, same selected-task binding) because the existing full workflow always
includes unrelated request/quality work. Preserve independent canonical dashboard
reconciliation. Whole-graph reuse first; any further pure preparation reuse must
be measured and retain actual-content/policy equality and independent raw/envelope
checks. Ready performance is explicitly unresolved; bounded failure is not its proof.

No Section 2 test or implementation has been started. Worker/DTO implementation
must honor the approved phase seams and the concrete ownership sketch in design;
any materially different contract still requires a checkpoint.

Task 1.4 verification: `openspec validate render-readiness-timeout --strict`
passed; `git diff --check` passed. Planning-only selection, no new source/test
behavior after task 1.2 verification. Task 1.3's executed profiler is the public
runtime proof for the measurement claims; the 15-second policy is not implemented.

## Section 1 continuation assessment

Section 1 is complete: 4/23 overall tasks, 4/14 in Phase 1. Phase 1 remains
incomplete. Last completed task 1.4; next task 2.1, inside Section 2's six tasks.
Build check carried unchanged: `npm run build`, passed after diagnostic changes.

Current session load: complete apply protocols, current and archived change
artifacts, cross-module diagnostics, test failures/corrections, long CPU/HTTP
measurements and ledger reasoning have accumulated. No context percentage is
available or asserted. Continuing into six substantial authority/deadline/cleanup/
concurrency tasks increases reasoning and verification risk.

Next-section workload: authority-race reproductions, operation context reuse,
worker scheduling/termination, parent subprocess cleanup, admission through actual
settlement and independent enqueue/launch freshness; broad package/timeline/
numeric/default-runtime impact and process-fixture proof. The selected approach
is documented, but its runtime acceptance remains unimplemented. No next-section
tests or code have been started.

Recoverability: tasks/checks/approval/public diagnostic interfaces are durable;
exact baseline, overlap, CPU profile and preservation results are checked in this
evidence directory. Design records measured selection and ownership; ledgers map
each remaining obligation to exact tasks. Same captured snapshot remains under
`/tmp/render-readiness-captured/workspace/story-of-jesus` for after measurement;
if lost, recapture only after matching every baseline file hash. Exact next task
and stable test directory are known. Reorientation cost is lower than carrying
all current investigation context into the next six heavy tasks.

Recommendation: **write a mid-phase handoff and continue in a fresh session**.
Await user choice before writing the authoritative handoff or starting Section 2.
No phase gate/completion or runtime-readiness claim is made.

## Section 1 handoff verification

User selected the recommended mid-phase handoff: “ok, create the handoff notes”.
Phase 1 is incomplete at 4/14 tasks (4/23 overall); next task 2.1. Initial phase
scope/interfaces remain approved; no Section 2 work started. Context assessment
is above; canonical `handoff.md` carries exact contracts and remaining owners.

Fresh checks before publishing handoff:
- `npm test -- tests/34_render-readiness-timeout --maxWorkers=2` passed: 1 file,
  4 tests, including nested cancellation observation, root/nine-dependency
  correlation, late settlement/redaction and overlap/failing sink isolation.
- `openspec validate render-readiness-timeout --strict` passed.
- Python index/local/reciprocal/task audit passed: 64 unique project index IDs;
  ICL-1/PIL-62 In progress, ICL-2/PIL-63 Open, ICL-3/PIL-64 Open; 4 checked and
  19 pending task boxes. Project: 53 Closed, 3 Deferred, 4 In progress, 4 Open;
  local: 1 In progress, 2 Open. No unrelated statuses changed.
- Build decision retained: `npm run build`, passed after diagnostic code; no
  application source changes since that task verification. No phase/full-suite
  gate is implied by this documentation handoff.

Current ledger wording was corrected to remove the stale claim that baseline
measurement task 1.3 remains pending. No obligation was closed or deferred.
Handoff publication uses a temporary sibling, verifies file/anchor links, task
progress, branch and evidence before replacement. No previous active handoff
existed, so no historical handoff needed retirement.

Final publication audit: all 28 handoff file/anchor links resolve; exactly one
MID-PHASE-HANDOFF:1 block; 4/23 and 4/14 progress and next task 2.1 match tasks.
`git diff --check` and strict OpenSpec validation passed after publication.
