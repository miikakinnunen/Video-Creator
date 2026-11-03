## Context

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
