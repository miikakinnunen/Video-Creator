## Context

**Current status (2026-11-06):** Sections 1–5 implemented bounded inspection,
reduced duplicate validation and verified UI/cleanup, but the representative
approved workload still times out. The original performance goal is unresolved.
The user authorized keeping the work in this change and updating tasks/design
and a fresh-session handoff. Section 6 continues the same Phase 2; see
[representative performance follow-up](#representative-performance-follow-up--section-6).

The [issue](../../../planning/issues/2026-11-03-render-readiness-timeout.md) records successful package import and explicit approval, followed by a preflight request with zero response bytes in 300 seconds. That is caller-visible latency evidence, not proof of deadlock, a tool failure, or a numeric regression. Recheck current persisted identities and the running backend revision before reproducing.

`readPackagePreflight` in `src/render/storyboard-renderer-service.ts` awaits package readiness, approval, execution-input resolution, timeline readiness and five environment checks together. Execution-input resolution checks package readiness again; approval metadata can also require package readiness. Package input validation reads current upstream timeline/materialization/registry and inspects member bytes. The default `runFile` in `src/render/production-render-runtime.ts` has no subprocess timeout. These paths establish repeated work and an unbounded external boundary, not their measured contribution.

`ProductionPackageWorkflow.runPackageOperation` clears its operation label before an unawaited shared refresh. `refreshWorkflow` opens the full project, loads stage data and then publishes state; Render/Outputs await both render and production-workflow resources. Errors can become `undefined` rather than an explicit outcome. Package presentation recommends recovery for imported tasks when ready evidence is absent.

The earlier change is archived at [2026-11-03-narration-timeline-fix-and-loading-performance](../archive/2026-11-03-narration-timeline-fix-and-loading-performance/design.md). Its [profiles](../archive/2026-11-03-narration-timeline-fix-and-loading-performance/evidence/profiles/README.md) show numeric improvements and residual 23–24 second authoritative open/list reads on a captured six-segment workload. Those measurements do not cover this approved 18-track package's preflight. Preserve the shipped compact current reader, actual-content comparisons, history/index reuse, raw/envelope validation and activation barriers.

## Goals / Non-Goals

**Goals:** Establish the actual slow dependency; make default preflight responsive or specifically unavailable within a documented deadline; reduce measured repetition while preserving authority; make saved import/approval outcomes visible immediately; provide read-only retry without stale render eligibility.

**Non-Goals:** A live final render; regeneration or modification of approved package, audio, captions, graphics, approvals or task state; general project-open acceleration; journal compaction; global or persistent validation caches; new acoustic semantics; implementation of the unfinished acoustic-review change; redesign of the frontend visual system.

## Decisions

### 1. Measure the production path before choosing the optimization

Add injectable request/operation timing diagnostics at service boundaries and nested expensive reads. Record request ID, project ID, known package version/hash, elapsed time, outcomes, invocation counts and active/abandoned operations; avoid source content and absolute paths in public responses. Separate waiting for I/O, subprocesses and synchronous CPU using profiles when elapsed spans are insufficient. Instrumentation must cover all nine top-level dependencies and the nested package, approval, timeline, numeric and activation readers actually reached, without globally changing their semantics.

For baseline, verify backend source/process identity and current project/task/package/approval identities. Capture one controlled preflight on the preserved project, observing completion or diagnostic deadline and whether server work survives disconnect. Use a disposable captured copy for invasive instrumentation or mutation/race tests. No diagnostic starts a render. Compare a second controlled overlapping-call experiment only after the first operation has settled or been cleaned up. Record environment, storage location, journal/member counts and warm/cold conditions; do not attribute latency to numeric work without measured evidence.

Alternatives rejected: rerunning package authoring; repeatedly refreshing the browser; assuming the previous issue's cause applies; implementing a cache before locating the cost.

### 2. Reuse validated work inside one explicit readiness operation

Introduce an internal operation context/inspection seam owned by the package/readiness orchestration, with typed project/package and upstream identity, current member evidence, approval evidence, cancellation/deadline and operation-local memoized pure/read work. Keep stable public package operations callable independently. Wire production renderer, package and approval adapters to consume the same inspection only where profiling demonstrates repeated equivalent inputs; use the existing compact numeric authority path rather than rebuilding it.

The context cannot authorize itself from a caller-supplied revision/hash. Construct it from real current reads. Retain fresh before/after source/document/activation checks, independent raw timing and persisted-envelope validation, exact approval binding and package/member containment/hash checks. Reject mixed package versions, changed approvals, activation changes and tampered actual bytes. Do not reuse across mutation commits, render enqueue or command launch. Each launch boundary performs the existing independent current validation; a previous preflight result is never launch authority.

Default concurrency policy: at most one expensive preflight operation per project in a runtime. A competing inspection gets a typed retryable busy/checking outcome without starting another dependency graph; other projects remain independent. Busy state is not stored as package failure. The slot is released after actual settlement/cleanup, not merely after sending a timeout; a retry cannot overlap abandoned work. No completed-result cache or cross-request sharing is introduced. If profiling shows a different sharing policy is necessary, revise the design with exact keys, waiter cancellation and mutation invalidation before implementation.

Alternatives rejected: broad long-lived cache, accepting saved approval as readiness, removing byte verification, or passing a preflight snapshot into render launch to bypass freshness.

### 3. Bound readiness and own unfinished work

Initial policy: a 15-second end-to-end preflight deadline, with tool-discovery commands capped at five seconds and never beyond the remaining operation budget. Target successful preflight under ten seconds on the captured investigated workload. Inject policy/clock/process boundaries for deterministic tests; document the effective constants rather than adding a new environment variable. Short timeout policy applies to discovery only, not HyperFrames rendering or output inspection.

Return typed blocking/unavailable results naming the pending/failed check, timeout/busy category, elapsed/budget metadata and read-only retry or setup remediation. Preserve existing domain blockers and safe partial tool evidence. Never map timeout to ready, missing approval or regenerate-package by default. Unexpected dependency errors also become named failures rather than an unclassified rejected aggregate.

Propagate cancellation/deadline checks through expensive stages. Kill and reap discovery child processes on deadline/disconnect; detach response waiters safely, release resources and prevent late results from publishing ready state. Read-only filesystem operations that cannot be cancelled remain tracked, with admission preventing duplicate work until they settle. A `Promise.race` does not count as cancellation. If profiling finds synchronous CPU spans that prevent timely deadline dispatch, split measured work into bounded yielding stages or isolate that work in a terminable worker, preserving fresh authority checks at the owning service. Select and document the smallest measured solution during Section 2; the deadline acceptance cannot be met by a timer that is blocked behind the same computation.

Scope the bounded operation to direct preflight and aggregate render-stage preflight. Independent status/log/output reads retain their results when preflight fails. A production-workflow subread used by the Render refresh must likewise settle or be independently bounded, so it cannot keep a combined frontend refresh pending indefinitely. Preserve canonical dashboard projection; it can reconcile independently of the narrower render refresh.

### 4. Separate mutation acknowledgment from authoritative refresh

Represent package action state explicitly as mutating, succeeded/checking, refreshed or refresh-failed, plus the mutation's structured domain result. Snapshot project ID, selected task, displayed package version/hash and request/navigation generation at initiation. Only domain-success results acknowledge success; HTTP-success invalid/recovery-required imports retain exact selected-task diagnostics and rerun behavior. If a mutation result lacks package identity, add minimal typed result metadata derived from the authoritative mutation result, without a second readiness read or browser inference.

Show “Package imported. Checking render readiness…” or “Approval saved. Checking render readiness…” as soon as mutation completion is known. Preserve readable preview/package/approval evidence with explicit freshness labels. A saved outcome is evidence of the completed action, not proof the package is still current. Remove obsolete authoring recovery only when it arose from pending/unavailable readiness; retain actual member/upstream failures and conflict guidance.

Make refresh return a typed success, failed or superseded outcome rather than conflating exceptions/navigation with `undefined`. Refresh relevant package/render resources without awaiting full `openProject`; reconcile the authoritative dashboard separately, guarded by its own ownership. Ensure the server-side workflow aggregate also has a bounded failure path for resources required by this refresh. If reusing existing endpoints, preserve independently settled resources rather than retaining a `Promise.all` dependency on an unrelated dashboard. Add a narrow endpoint only if profiling proves the existing resource boundary cannot satisfy this separation; keep such a decision documented with route/client coverage.

On failure, retain the saved action acknowledgment and show a specific read-only “Retry readiness check” action. Retry cannot call import, approval, request creation, authoring or rendering. Expired/failed/pending preflight clears render eligibility; Start render requires latest authoritative ready preflight for the displayed exact package, no active attempt, and existing recovery guards. Every completion—including dashboard refresh, failures and retries—must respect project/task/package and navigation/request generation. Late responses cannot reclaim tabs, overwrite another task or clear newer busy/error state.

Alternatives rejected: only awaiting the existing callback; enabling render optimistically; hiding the delay behind an indefinite spinner; suppressing genuine package recovery.

### 5. Verify through default wiring and realistic evidence

Extend existing renderer preflight/approval, package-start, tool-adapter, partial-resource route/client, selected-task mutation/navigation and workflow-projection suites. Use deferred promises/fake clocks for deadline and delayed-refresh contracts, actual-content tamper tests and process fixtures that prove child cleanup. Assert work counts and admission behavior rather than wall-clock speed in ordinary tests. Keep current canonical-tail placement regression coverage.

Default-startup HTTP and mounted/browser tests must exercise immediate mutation success followed by pending, failed, retry and ready refresh; domain failure; concurrent reads; project/task/package changes; stale approval/member rejection after preflight and before command invocation; independent outputs; disconnect cleanup; no duplicate mutation/render. Use disposable fixtures for import/approval and launch tests. Record before/after read-only measurements on the actual project if accessible and the same captured snapshot. A timeout with an actionable check is a bounded failure, not successful-ready performance acceptance. If no successful representative preflight can be demonstrated, leave that acceptance and ledger obligation open and report the specific blocker.

## Risks / Trade-offs

- [Operation reuse hides a changed source] → Exact validated identities, fresh barrier checks, tamper/race negatives and independent launch validation.
- [Deadline returns while CPU or child work continues] → Cooperative/worker isolation selected from profiling, kill/reap subprocesses, tracked cleanup and admission held until settlement.
- [Busy policy rejects legitimate overlapping UI reads] → The UI treats busy as retryable checking, avoids refresh fan-out and never repeats mutations; measure overlapping default consumers before closure.
- [Narrow refresh regresses dashboard or selected task] → Separate request ownership and canonical later reconciliation; mounted late-success/failure/navigation tests.
- [Ten-second target is unrealistic on project storage] → Measure compute versus I/O on the actual workload; report target misses explicitly and do not weaken verification or claim bounded failure meets ready performance.

## Migration Plan

No persisted schema or approval migration. Ship internal bounded inspection and typed route/client support first, then frontend lifecycle behavior. Preserve existing independently callable APIs and package versions. Roll back application changes without rewriting approved media or approval/task files. Document discovery deadlines, busy/check failure recovery, existing HyperFrames/browser/FFmpeg/FFprobe/disk setup and diagnostic procedure in README/docs/render-package.md.

## Dependency and configuration audits

No formal blocked-by dependency. Shipped contracts consumed: renderer preflight/start/status/logs/outputs; package readiness/approval metadata/execution reads; approval currentness; timeline readiness; compact numeric authority; shell routes, partial resources and request ownership. Their other existing operations remain reachable through their current owners; no new unexposed dependency capability or future ownership is introduced. Open acoustic-review PIL-45–49 records remain owned by `improve-acoustic-boundary-recovery`; this change must preserve their current recovery semantics and does not depend on their completion.

Existing external prerequisites are repository-pinned HyperFrames, managed/configured Chrome (`CHROME_PATH`/`CHROME_BIN` candidates), FFmpeg/FFprobe on PATH, readable package/source storage and writable project storage/disk threshold. No new key, model, provider, service, port or download is required. Tasks cover bounded first-use checks and findable setup/retry documentation for these existing dependencies; profiling requires a revision-identifiable local backend and installed repository dependencies. Project PIL and local ICL records track actual runtime wiring and setup verification as Open obligations, without reopening historical closures that never promised a preflight deadline.

## Open Questions

- Which measured dependencies dominate the approved package path, and does the running backend match this branch? Section 1 resolves this before optimization.
- Does bounded yielding suffice for measured CPU spans, or is a worker needed? Section 2 must resolve and document this before claiming deadline compliance.
- Can the existing production-workflow resource be independently bounded and refreshed narrowly, or does it need an additive narrow read? Resolve from the measured route graph before Phase 2 implementation; retain typed client and default-startup closure either way.

## Measured implementation selection — task 1.4

The [task 1.3 experiment](evidence/phase-1.md#task-13) is the selection baseline,
not successful-ready acceptance. Single graph settles in 185 s after a 90 s
caller disconnect; two overlapping graphs each take 365 s. Actual backend is
unreachable; all 404 live/captured/copied files remain byte-identical. Counts are
four package validations, five timeline validations and thirty compact numeric
reads **per preflight**. Tool spans all settle within ~1.1 s. V8 samples identify
repeated numeric binding hashing plus serialization, GC and activation recovery.
HTTP health round-trip reaches 56.6 s during overlap. Instrumentation and warm
ext4 copies limit extrapolation to the actual 9p project storage.

### Cost classification against the archived change

- **Integration gap:** renderer readiness, approval metadata and execution input
  independently rebuild equivalent package/upstream/member evidence; execution's
  approval read rebuilds it again. Default timeline readiness reconstructs inputs
  before delegating to validation, which reconstructs them again; speech timing,
  caption and direct numeric consumers independently read compact authority.
  The archived change did not coordinate these package/preflight graphs.
- **Acknowledged residual work:** complete suffix byte hashing per numeric group,
  canonical serialization, raw/envelope validation, repeated source reconstruction
  and retained-journal barriers remain expensive even on the shipped compact
  path. This experiment reaches `readCurrent` rather than discarded UI projection.
- **No evidenced regression:** current same-input/numeric/authority suites pass;
  this newly approved eighteen-track package was not the earlier six-segment
  preflight workload, and no comparable archived ready-preflight measurement
  exists. Neither a regression nor a universal absence of regressions is inferred.
- **External dependency risk, not this measured bottleneck:** unbounded tool
  discovery still requires five-second timeout/kill/reap behavior, but no tool
  hangs in this baseline. Actual 9p I/O remains an unmeasured additional cost.

### Selected minimal reuse and scheduling

Implement one internal inspection owner for validated package/current approval/
execution/timeline inputs. Construct it from real reads; share measured equivalent
work only while that operation is alive. Consolidate the four package graphs and
repeated timeline input work. Where remaining profiling proves identical pure
numeric group-binding/support preparation is recomputed by independent consumers,
reuse that pure preparation only for **identical actual validated inputs and
policy**, keeping independent raw and persisted-envelope acceptance checks.
Do not replace source/document rereads, byte comparisons, containment/member hashes,
activation barriers or exact approval binding with claimed identity keys. Finish
with current authority barriers; reject races rather than combine evidence. Do
not broaden the existing numeric binding format or add a completed-result cache.

Select **terminable worker isolation for the expensive default domain-inspection
graph**, rather than relying on a Promise.race or adding opportunistic timer
checks around synchronous hashing/serialization. Parent runtime owns the 15 s
clock, per-project admission and response publication. Worker owns only bounded
read-side package/approval/timeline/numeric inspection, not render enqueue or
command execution. Keep tool discovery children owned by the parent with their
separate five-second/remaining-budget cancellation and kill/reap handling; worker
termination must not orphan discovery children. Do not terminate the worker before
its owned cleanup is known, or free admission before worker exit and remaining
uncancellable work/child cleanup settle. Prove timer responsiveness and actual
termination in default-runtime tests; injected boundary tests alone cannot close
this obligation. Existing startup configuration supplies internal workspace and
repository locations; HTTP callers cannot provide worker filesystem paths.
No additional binary, credential, model, env variable or package is introduced.

### Approved worker recovery policy — task 2.3

The full default startup graph performs implicit initialization and narration
transaction recovery during some reads. A terminable worker must not run these
writes. User approved strict read-only worker inspection after the source audit.
Compose existing read-only editorial, approval and source readers with the shared
production speech-timing, numeric, timeline, visual and package validators. Keep
raw/envelope reads and all current-byte/activation/final-pass barriers. The worker
must not import the backend startup module or construct provider executors.

Within worker inspection, validate the same narration journals/locks and decline
pending recovery or staging cleanup before acquiring any write lease. Return a
named `activation-recovery` check failure with existing recovery guidance. Normal
domain narration recovery remains the repair owner; ordinary callers retain its
existing behavior. Parent response settlement and actual worker/uncancellable
read settlement are separate; task 2.5 holds admission through the latter.

Whole-graph duplication reduction is the first optimization; remeasure before
broadening pure-work reuse. Isolation guarantees only bounded failure, not an
under-ten-second ready result. If the minimal safe reuse misses the ready target,
retain the miss as Open acceptance rather than weaken currentness or silently
extend the budget. Independent enqueue and pre-command revalidation remain outside
and cannot consume a preflight's validated context.

### Selected narrow refresh route strategy

The existing full workflow always reads package request preparation, full package
readiness/approval and quality resources; Render/Outputs currently await that
aggregate plus render-stage, after `openProject` in mutation refresh. No current
endpoint supplies the required package evidence with a single readiness graph.
The measured graph repetition and this unconditional route graph justify an
**additive narrow read** rather than making the existing full aggregate mandatory
for immediate acknowledgment and readiness.

Target `GET /api/projects/:projectId/production-workflow/package-readiness`, with
optional `packageTaskId`, and a distinct typed client result containing project
identity plus typed resources for selected handoff collection/status, manifest-owned
package preview/readiness/approval, and render-stage preflight/attempt/log/output.
Use the existing partial-resource discriminants (`available`, `blocked`, `empty`,
`unavailable`) and named retryable busy/timeout/check failures; an omitted check
must not become ready. The exact DTO must be checked against current shared types
before implementation. One operation owns the expensive package/approval/preflight
reads; durable task/preview/attempt/log/output resources remain independently
readable and bounded when inspection fails or admission is busy. No authoring
request preparation, quality assessment or full dashboard projection is required
on this read, and it performs no mutation/render start.

Preserve existing endpoints and canonical dashboard projection. Independently
bound required resources in the full workflow too; do not merely move an
unbounded wait behind a different aggregate. Default runtime/HTTP/typed-client
wiring is owned by 3.1–3.3; immediate mutation acknowledgment, narrow refresh and
independent guarded dashboard reconciliation are owned by Phase 2 task 4.2.

### Still-open implementation acceptance

Tasks 2.1–3.4 own operation authority/race protection, worker cancellation/exit,
parent discovery cleanup, per-project admission, typed route/client reachability
and backend gate. ICL-1/PIL-62 remains In progress, ICL-3/PIL-64 Open; final
representative successful-ready timing and setup acceptance remain 5.1–5.4.
ICL-2/PIL-63 stays Open for Phase 2 UI. Nothing in this selection certifies that
current preflight is bounded, current UI feedback is fixed or a render may start.

### Admission implementation — task 2.5

Each renderer service/runtime owns a project-keyed admission map. A competing
preflight returns the existing blocked envelope with `inspection-busy`, check
`inspection-admission`, elapsed occupancy/effective inspection-budget metadata
and `retry-readiness-check`, without any package/timeline/tool validation or
executable evidence. Different projects proceed independently. Only fulfilled
`beginRenderInspection().settled` releases the slot, including after a ready
response; timeout/disconnect/error response publication alone never releases it.
Unconfirmed/failed cleanup keeps admission held rather than claiming work is
gone. No completed inspection result or authority is retained/shared.

Preserve the existing concurrent Start contract: another Start for the same
runtime/project awaits only the in-flight mutation result and reports its newly
queued attempt as `active-attempt`. It does not inspect or enqueue again; this
in-flight mutation entry is removed on success/failure and is not readiness
authority or a completed-result cache. A Start competing with an ordinary read
inspection gets the same retryable busy blocker. Existing independent launch
validation remains mandatory. Default route/disconnect/worker/shutdown acceptance
is still 3.1–3.4. Expanded launch authority proof is recorded under task 2.6 below.

### Launch authority implementation — task 2.6

Enqueue now resolves current execution input outside the completed preflight
operation, validates actual package/member/upstream/approval evidence and compares
it with the exact requested package before creating an attempt. This closes the
worker-result delivery window; an obsolete ready result cannot authorize enqueue.
Keep the independent worker/workspace and prepared-view validation barriers.

After any asynchronous command construction/tool discovery, resolve execution
input again immediately before `commandExecutor.run` and compare exact package,
approval, settings and member identities. A failure records a blocked/failed
attempt with existing issue/recovery semantics and cleans a prepared execution
view. This applies with or without an execution view. No preflight context or
completed cache authorizes either boundary. Freshly approved replacement inputs
before a new Start remain allowed; changed inputs during that Start are rejected.

These are independent Start/launch authority reads, not additional preflight
passes or discovery/render timeout policy. Their real workload cost is not
measured by the disposable launch matrix; final performance/runtime acceptance
remains 3.1–3.4/5.1–5.4. No schema, public parameter or configuration is added.

### Operation authority implementation — task 2.2

The internal inspection scope is constructed by renderer orchestration, not from a
caller-supplied context/hash. Private service-instance tokens share only identical
reads in a single validation pass. The default renderer timeline adapter and
package upstream reader use the same timeline service token. The scope is disabled
at settlement, including for async descendants; subsequent public calls are fresh.
No numeric document, source, reconciliation or mutation reader is memoized.

A successful inspection uses two passes: share complete package/member/upstream
validation for readiness, approval metadata and execution consumers in the first
pass; after environment checks settle, discard pass results and repeat the domain
reads from current evidence. Compare the exact package/execution/approval evidence
between passes. Within either pass, mismatched package ID/version/hash, member
identity or approval binding cannot be ready. Existing typed stale/member/upstream
issues and refresh guidance report races; no new public DTO or persisted schema.

The package owner captures the real narration activation stamp before upstream
inspection; all consumers run after that owner's readiness read has begun and
validated. Direct timeline inspection cannot populate the shared slot before the
initial activation stamp. A final stamp check detects a transaction that starts
and completes during the operation even if active source files remain unchanged.
Tools still execute concurrently with the domain reads and are not repeated for
the final pass. A new request and render launch do not receive the prior scope.

Focused evidence reduces four complete package/member validations to two per
successful preflight (one per pass), and default upstream/renderer timeline wiring
performs two timeline validations in total in the controlled fixture. Standalone
package operations still validate independently. Deliberately retain the runtime
pacing-blocker and semantic-coverage reads, each reader's source/document rereads,
independent raw/envelope checks, member containment/hash checks and launch
revalidation. Representative numeric counts and successful-ready latency must be
measured in 5.1; these work counts are not under-ten-second acceptance. Worker,
deadline, cleanup and admission policy remain tasks 2.3–2.5, with default route
acceptance in Section 3. See [task proof](evidence/phase-1.md#task-22).

### Default inspection wiring — task 3.1

Default backend startup supplies trusted serializable inspection configuration
to the production render runtime, which automatically installs the read-only
production worker. Preserve effective pacing, environment, speech-edge paths and
disk policy; exclude executable function overrides from worker configuration.
Independently injected graphs may omit configuration or explicitly select
`inspectionExecutor:null`; this is an injection boundary, not an operator flag.

Renderer `shutdownInspections()` owns cancellation and actual inspection
settlement. Runtime shutdown combines it with render execution shutdown; backend
dependencies expose shutdown to Fastify `preClose`. The application handles
SIGTERM/SIGINT through server close so discovery children are killed/reaped
before clean exit. Admission remains held through unfinished parent reads and
worker exit, including after a response has already returned.

Direct preflight and aggregate render routes propagate abandoned-socket
cancellation and remove listeners on completion. Typed client preflight/stage
methods accept an optional AbortSignal. Existing typed blocked outcomes carry
named timeout/busy/check failures and retry metadata without changing DTO
discriminants or discarding sibling attempt/log/output results. Optional worker
telemetry rebases nested spans/counts into the parent request, records actual
cancellation, and tracks worker exit and parent-tool cleanup separately.

Task 3.1 proves this default render inspection path using disposable real-worker,
HTTP/client and application-signal fixtures. Production-workflow resource bounds
and the additive narrow route remain 3.2; broader acceptance/gate remains 3.3–3.4;
successful-ready workload latency and final setup/preservation remain 5.1–5.4.
See [executed proof](evidence/phase-1.md#task-31).

## Representative performance follow-up — Section 6

### Observed gap and authorized scope

The current [same-workload measurement](evidence/phase-2.md#task-51) produced
three ~15-second typed timeouts, not a successful-ready result. Tool/disk checks
passed, overlap admission and worker/discovery cleanup worked, and the 404-file
live/snapshot workload remained byte-identical. Package/timeline/numeric/
activation work was still unfinished. Those truncated counts identify work
reached, not exclusive remaining cost or a completed graph profile.

The earlier optimization reduced complete controlled package validation from
four passes to two and timeline validation from five to two; it also prevents
duplicate concurrent graphs and preserves HTTP responsiveness. These gains
do not establish that the representative project can finish readiness quickly.
The clean 3,355-test/build gate verifies implemented contracts, not latency.
ICL-1/PIL-62 stays In progress; the UI/retry and tool/setup records stay Closed
unless new changes invalidate their subject-specific proof.

The user approved extending this existing change rather than creating a new
proposal, with a fresh handoff before execution. This is a plan update, not
evidence that further optimization has been selected or implemented. The
original specs and under-ten-second successful-ready target remain unchanged.

### Diagnostic approach — task 6.1

Recheck source revision, preserved identities, full inventory/hash baseline
and snapshot availability before making a new disposable copy. Retain the live
project and existing snapshots unchanged. If temporary snapshots disappear,
recover only from a verified byte-identical source; divergent/missing required
bytes must be resolved explicitly before claiming the same workload.

Profile the actual read-only worker with worker CPU evidence (not just a V8
profile of the now-responsive parent), named elapsed spans, work counts and
actual settlement. For diagnosis only, an isolated harness may use a longer
**finite and explicitly recorded** ceiling on the disposable copy so the
remaining graph can finish or yield useful bounded evidence. Inspect nested
worker/workflow deadlines: changing the parent policy alone must not silently
leave an inner 15-second cutoff and produce another truncated "full profile".
The exact harness seam and cleanup ownership must be checked before running it;
retain the same production validators, both fresh domain passes and real tools.
No operator env flag, public budget setting or persistent config is introduced.

Normal default inspection remains **15,000 ms** and each tool-discovery command
at most **5,000 ms**; do not lengthen discovery or render/output policies for
profiling. A longer diagnostic run must still be cancellable/terminable with
actual worker/child/read settlement and preservation checks. If the ceiling
expires or authority is blocked, retain the profile and exact limitation;
do not label it ready or assume a bottleneck from unfinished spans alone.

### Optimization decision and implementation — tasks 6.2–6.3

Select the smallest cost reduction justified by the new profile, distinguishing
CPU/hash/serialization work, repeated validation, journal/containment reads,
I/O and telemetry overhead. Numeric preparation/journal traversal are candidates
from earlier evidence, not a predetermined fix. Record actual input/policy
equality, reuse lifetime, preserved barriers, affected public/module seams and
deterministic work-count/authority proof. Review that concrete interface/design
checkpoint with the user before behavior changes. A materially different
architecture must revise this design before implementation.

Preserve actual member bytes/hashes and complete validation, independent
source/document rereads and actual-content equality, raw/persisted timing
acceptance, current approval and activation stamps, two fresh domain passes,
and independent enqueue/immediate pre-command revalidation. No completed-result
cache, journal deletion/compaction, source/media regeneration, silent recovery
writes in workers or relaxed authority checks. Public-interface TDD must prove
both the intended work reduction and tamper/race rejection; ordinary tests
use deterministic counts rather than wall-clock speed thresholds.

### Successful readiness and final closure — tasks 6.4–6.5

Repeat at least three sequential fresh reads of the same approved representative
workload through default HTTP, real tools, the production worker and the normal
15-second budget. Report min/median/max against the under-ten-second target,
first/warm/cache/storage conditions, validated package/approval identity and
telemetry overhead (including an uninstrumented comparison). Verify per-request
freshness and no completed cache. Keep timeout, overlap, disconnect, actual
cleanup and preservation proof separate. An accessible actual backend may be
measured read-only with verified running revision; do not start a replacement
backend on preserved live storage merely to remove the availability limitation.

No successful-ready target miss can be hidden by successful synthetic fixtures,
shorter workloads, mocked tool availability, longer normal budgets or a passing
regression suite. Leave the acceptance open when these conditions are unmet.
After optimization, rerun the affected/full repository tests and build,
canonical-tail/preservation and public-surface/configuration audits; update
operator measurement status and ledger proof before repeating final closure.
No live final render is part of this acceptance.
