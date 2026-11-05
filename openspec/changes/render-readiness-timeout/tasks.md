<!-- PHASE-PLAN sections=5 tasks=23 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Measured and bounded readiness (Sections 1–3 · heavy · 14 tasks)
  · Section 1: Establish the production bottleneck (4 tasks, medium)
  · Section 2: Implement consistent bounded inspection (6 tasks, heavy)
  · Section 3: Wire typed partial resources and backend verification (4 tasks, medium)

Phase 2 — Visible package outcomes and integrated acceptance (Sections 4–5 · heavy · 9 tasks)
  · Section 4: Separate mutation success from readiness refresh (5 tasks, heavy)
  · Section 5: Measure and close the default operator workflow (4 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion. The frontend consumes the settled backend outcome/deadline contract; a handoff captures measured bottlenecks, operation ownership and typed failure semantics before cross-module UI state work.

Why not an even split:
- Diagnosis, authority reuse, cleanup and backend wiring must be verified together; splitting them would hand off an unsafe or unreachable inspection abstraction. Phase 2's smaller task count still contains substantial UI race and end-to-end acceptance work.
<!-- END-PHASE-PLAN -->

Integration obligations: [standalone ledger](integration-ledger.md). Source scope and constraints: [design](design.md), [issue](../../../planning/issues/2026-11-03-render-readiness-timeout.md).

## 1. Establish the production bottleneck

- [x] 1.1 Read the archived performance change/evidence and shipped specs; establish current worktree and running backend revision, authoritative project/task/package/approval identities, storage/workload counts and preservation baseline. Do not repeat mutations, author content or start a live render.
- [x] 1.2 Add injectable request/operation diagnostics around all preflight dependencies and nested package/approval/timeline/numeric/activation work actually reached, including elapsed outcomes, invocation counts, outstanding operations and cancellation state; keep source content and absolute paths out of public diagnostics.
- [x] 1.3 Capture one controlled preflight baseline on the preserved actual project when accessible and a disposable captured snapshot; distinguish elapsed I/O/tool/CPU cost, deadline/disconnect behavior and surviving work. After settlement, characterize one controlled overlapping read without page reload fan-out; retain durable evidence and limitations.
- [x] 1.4 Classify measured costs against the archived change as integration gap, regression, acknowledged residual work or unrelated dependency. Record the selected minimal optimization, synchronous-work scheduling/isolation choice and narrow-refresh route strategy in design/evidence before implementing Section 2; do not assume numeric validation is responsible.

## 2. Implement consistent bounded inspection

- [x] 2.1 Reproduce repeated reads and authority races with focused renderer/package tests, using actual-content changes, package/approval replacements and activation changes; retain stale-member/approval and canonical-tail placement regressions.
- [x] 2.2 Implement an internal operation context/inspection seam and wire the measured equivalent readiness, approval-metadata and execution-input work through it. Preserve independent public operations, compact numeric reads, full member validation, actual-content equality, source/document rereads, activation barriers and separate raw/envelope checks.
- [x] 2.3 Implement a 15-second inspection deadline and named typed timeout/error results, with cancellation through expensive stages. Make measured synchronous CPU work yield in bounded stages or run in a terminable worker so deadline dispatch works; demonstrate the chosen scheduling mechanism rather than relying only on Promise.race.
- [x] 2.4 Bound tool-discovery commands to five seconds or remaining budget, kill/reap on timeout/disconnect and preserve actionable tool/disk setup errors. Keep discovery policy separate from render execution and output inspection; test process cleanup with a controlled child fixture.
- [x] 2.5 Add per-project preflight admission with retryable busy/checking outcomes, no duplicate dependency graph and no completed-result cache. Hold admission through actual cleanup/settlement, isolate projects and test concurrent reads, disconnects, retries and late completion without false ready publication.
- [x] 2.6 Verify independent fresh validation at render enqueue and immediately before command launch, including member/upstream/approval changes after ready preflight. Use disposable launch fixtures; no stale preflight context authorizes execution and approved project/history bytes remain preserved.

## 3. Wire typed partial resources and backend verification

- [x] 3.1 Wire bounded inspection through default runtime/adapters, direct preflight and aggregate render-stage routes; extend shared typed outcomes/client handling as needed. Preserve independently available attempt/log/output resources and safe check-specific diagnostics.
- [x] 3.2 Give production-workflow resources needed by the package/readiness refresh an independently bounded failure path. Implement the narrow refresh strategy chosen in 1.4, preserving canonical dashboard projection and existing endpoints; cover any additive endpoint through default startup and the typed client.
- [x] 3.3 Extend preflight/approval, package-start, tool and partial-route/client suites for delayed/non-resolving dependencies, unexpected failures, cross-project isolation, actual-content invalidation and no completed cache. Use deferred promises/fake clocks/work counts instead of wall-clock assertions in ordinary tests.
- [x] 3.4 Run affected backend integration/regression suites and build; update ledger evidence and write the Phase 1 handoff with measured bottlenecks, interfaces, deadline/cleanup ownership, policy constants, residual latency and exact Phase 2 acceptance still open.

## 4. Separate mutation success from readiness refresh

- [x] 4.1 Add mounted frontend reproductions where import/approval succeeds immediately but project/workflow/preflight refresh is deferred, fails or returns busy. Preserve HTTP-success domain failure and exact selected-task conflict/recovery coverage.
- [x] 4.2 Implement identity-bound mutation success/checking/refreshed/refresh-failed state and explicit refresh success/failed/superseded outcomes. Expose minimal authoritative mutation-result identity metadata if required; do not await full openProject before showing acknowledgment or starting narrow readiness refresh, and reconcile dashboard independently.
- [x] 4.3 Preserve labeled readable package/approval/preview evidence, qualify obsolete authoring recovery while checks are pending, retain actual domain blockers, and show specific check failures with a read-only Retry readiness check action that performs no mutation or render start.
- [ ] 4.4 Require latest authoritative matching ready preflight, no active attempt and current recovery guards for Start render. Test pending/error expiry plus project/task/package/navigation/request-generation changes during mutation, readiness retry and dashboard reconciliation, including late successes/failures and newer busy/error ownership.
- [ ] 4.5 Verify success→checking→failure→retry→ready and structured domain failure through default route/client/projection wiring plus mounted/browser Render workflow. Assert duplicate import/approval/request/render calls remain absent, explicit task/tab selection survives and partial outputs remain inspectable.

## 5. Measure and close the default operator workflow

- [ ] 5.1 Repeat read-only preflight measurements on the same captured approved workload and accessible actual project with revision/environment/workload identifiers; report successful-ready latency against the under-ten-second target, 15-second bounded failure, overlapping admission and cleanup separately. A timeout is not ready-performance proof; leave acceptance open if representative successful readiness cannot be demonstrated.
- [ ] 5.2 Document effective budgets, busy/check-specific failures, read-only retry and diagnostic procedure in README/docs/render-package.md, including existing pinned HyperFrames, Chrome path/managed-browser, FFmpeg/FFprobe and project-storage/disk prerequisites with actionable first-use checks. No new credential/provider/model configuration is introduced.
- [ ] 5.3 Run affected renderer/package/timeline/numeric/frontend/workflow regressions, the required repository suite and build, and strict OpenSpec/diff checks. Verify current canonical-tail placement coverage and preserved live package/approval/source bytes; record any inaccessible environment or opt-in limitation explicitly.
- [ ] 5.4 Audit all changed default runtime/route/client/UI surfaces and dependency/configuration obligations, update local/project ledger statuses only from executed subject-specific proof, and write final evidence. Keep successful-ready target misses, missing cleanup proof or unresolved authority/race acceptance open; do not start a live final render as closure evidence.
