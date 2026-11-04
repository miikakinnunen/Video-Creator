<!-- MID-PHASE-HANDOFF:1 -->
# Phase 1 Section Handoff — INCOMPLETE

> User-selected Section 2 boundary. Resume Phase 1 at task 3.1.
> Phase 1 remains incomplete; this is not a phase gate or implementation completion.

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**Trigger/user choice:** User said “create the handoff” after task 2.6 completed Section 2. Continue-or-handoff after **every completed task** remains the user's explicit preference; section and phase gates still apply.
**Boundary assessment:** Three behavior tasks accumulated discovery process ownership, admission/duplicate Start compatibility and launch authority reasoning. Section 3 adds default lifecycle and server/client seams; durable code/design/proof makes a fresh session preferable. [Assessment](evidence/phase-1.md#section-2-continuation-assessment).
**Progress:** **10/23 overall; Phase 1 10/14**. Approved Phase 1 is Sections 1–3 (14 tasks); Phase 2 is Sections 4–5 (nine tasks).
**Completed sections:** 1 — Establish the production bottleneck; 2 — Implement consistent bounded inspection.
**Next section:** 3 — Wire typed partial resources and backend verification (four pending tasks).
**Last completed task:** 2.6 — independent current enqueue/pre-command validation and disposable preservation matrix.
**Next task:** **3.1 — wire bounded inspection through default runtime/adapters, direct preflight and aggregate render-stage routes; shared typed outcomes/client handling; preserve independent attempt/log/output resources and safe diagnostics.** No 3.1 tests or implementation started.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` — passed on final task 2.6 source. Carry unchanged to phase/final gates. [Original approval](evidence/phase-1.md#approved-scope-and-interfaces), [current proof](evidence/phase-1.md#task-26).
**Worktree:** HEAD `16c9853809d5ecce5368903306dc797e69637e49`, subject “2.4 Done” actually contains task 2.3. Tasks 2.4–2.6 source/tests/artifacts and this handoff are **uncommitted**; preserve them. No commit created this session.

## Verification to rerun and retain

- Fresh handoff check: `npm test -- tests/34_render-readiness-timeout --maxWorkers=1` → **7 files / 100 tests passed**, outside sandbox, 11.31 s. Rerun before dependent edits. Cases: 23 deadline/settlement, seven worker, 14 authority, four diagnostics, 12 discovery, ten admission, 30 launch freshness. [Handoff verification](evidence/phase-1.md#section-2-handoff-verification).
- Affected regression: `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=1` → **57 files / 320 tests passed**, one opt-in real-render file/test skipped. All 32 canonical placement cases pass. Final preservation assertions then passed in the focused launch run and current handoff run. [Task 2.6 proof](evidence/phase-1.md#task-26).
- `npm run build` passed after final source/tests; strict OpenSpec/diff and scoped ledger/anchor checks pass. This is section-boundary evidence, not a Phase 1 gate.
- Last whole-repository run was **task 2.3**, before current changes: 420 files / 3,081 tests passed, six opt-in files / eight tests skipped. Historical only. Section 3.4/phase gate must run required current suites/build; retain `npm test -- --maxWorkers=1` and `npm run build` under the skill's gate protocol. [Historical full run](evidence/phase-1.md#task-23-final-verification).
- Use Node **v22.19.0** and one worker for process-heavy suites. Outside-sandbox execution is required for reliable child-output/loopback fixtures: redirected sandbox runs reproducibly lost Node child stdout/stderr, while unchanged outside runs passed. Do not relax assertions or discovery budgets. [Exact limitation](evidence/phase-1.md#task-24).

## Carried inspection and worker contracts

- `beginRenderInspection` returns distinct **`result` / `settled`** promises; default inspection budget **15,000 ms** and injectable monotonic policy. Publication can finish before worker/root/uncancellable parent reads. `settled` owns actual cleanup, not detached response waiters.
- `currentInspection()` supplies the real **signal and remaining budget** to parent adapters. Trace checkpoints check cancellation; `inspectionDiagnostics.signal` remains observational.
- `readPreflight({projectId, signal?})` retains `blocked` for non-ready, with **`inspection-timeout`**, **`inspection-check-failed`**, **`inspection-cancelled`**, **`inspection-busy`**, named `check`, elapsed/effective budget and **`retry-readiness-check`**. Failed/obsolete evidence cannot publish ready or executable package input. Preserve settled domain blockers and tool evidence.
- Internal executor: **`start({projectId}, {progress, partial, checkTool}) -> {result, stop}`**; `stop()` must await actual worker exit. Trusted module/configuration only; no HTTP-supplied paths or authority. Worker uses existing tsx, sends named progress/partial/result messages, and calls parent-owned tools via RPC.
- `createProductionInspectionExecutor` consumes serializable workspace/repository/environment/pacing/speech-edge/minimum-disk choices; function process executors are excluded. Worker composes provider-free, read-only source/editorial/approval readers plus existing package/timeline/numeric/speech/visual validators. It does not import backend startup or instantiate narration providers.
- **Approved strict read-only worker policy remains binding.** `inspectNarrationWithoutRecovery` validates activation journals/locks but blocks pending recovery/staging cleanup before any write lease. Named `activation-recovery` returns existing guidance. Ordinary narration recovery remains the repair owner; do not introduce automatic worker initialization/rollback. [Approval and mutation RED/correction](evidence/phase-1.md#task-23-worker-read-side-recovery-safety-finding).
- **Boundary only:** automatic default worker installation, request disconnect propagation, runtime shutdown, diagnostic correlation and route/client reachability remain **3.1–3.4**. Until default installation, inline CPU can delay the timer despite checkpoints. The representative under-ten-second ready target remains unproven.

## Delivered discovery, admission and launch contracts

- **Discovery (2.4):** `ProductionRenderToolAdaptersDependencies.run(command, {timeoutMs, signal?})` receives **min(5,000 ms, remaining inspection budget)**. Independent discovery still caps at 5,000 ms. `node-tool-discovery.ts` owns shell-free spawn, POSIX process group SIGKILL and rejection only after `close`/reaping; Windows direct-child branch is not Windows tree acceptance. Preserve UTF-8 output, nonzero exits and previous 1 MiB per-stream bound. Timeout/cancellation names the tool/check with retry guidance; missing HyperFrames/Chrome/FFmpeg/FFprobe/disk retain setup remediation. No further browser candidate after timeout/cancellation. Real controlled-child cleanup is verified. Default tools select this runner; rendering and output FFprobe retain separate unchanged policies/`runFile`.
- **Admission (2.5):** each renderer service/runtime has a project-keyed occupancy map; a competing preflight returns `inspection-busy`, check `inspection-admission`, with no graph/tool/worker start or executable evidence. Other projects remain independent. Release only when **`settled` fulfills**, including after ready; unconfirmed/failed cleanup keeps admission held. No completed readiness result/cache/context is retained.
- **Concurrent Start compatibility:** a separate in-flight-only Start map lets duplicate Start calls await the same mutation outcome and report its new attempt as `active-attempt`, without a second graph/encoder/enqueue. Delete the entry on success/rejection. A Start competing with an ordinary read inspection gets busy. This is not shared preflight authority or a completed-result cache.
- **Launch (2.6):** `enqueueApprovedPackageRender` resolves actual execution input outside completed preflight before creating an attempt, rejects stale package/member/upstream/approval evidence and compares exact identities. Preserve worker/workspace and prepared-view barriers. `runScheduledAttempt` independently resolves input **after asynchronous command construction and immediately before `commandExecutor.run`**, with or without a prepared view. Block/fail and clean the view on change. No old preflight context authorizes enqueue/launch.
- A current newly approved successor or replacement approval before a new Start may run; changes inside that Start reject against its original requested identity. Matrix uses real package persistence/member bytes and JSON authority boundaries; SHA-256 histories/prior-output preservation is proven on disposable roots. No live render. Extra Start/launch authority reads are separate from preflight and have no representative cost measurement yet.
- Test launch read counts now include the independent checks: normal non-view success is **5** (two preflight passes, enqueue, workspace, final launch); workspace failure stops at **4**. Do not restore fragile call-count mutation triggers; use actual workspace/view/command boundaries.

## Authority invariants retained from task 2.2

- Private service tokens share complete equivalent validation **only within one pass** of an internally constructed operation. No caller revision/hash context, global numeric/document cache, or completed-result cache.
- Each package pass captures its activation guard before shared upstream/timeline work. Tools run once; ready requires a **second fresh domain pass**, equal package/execution/approval identities and final activation barrier. Preserve actual source/document rereads, raw/envelope independence, member byte/containment/hash checks and exact approval binding.
- Fourteen authority cases and numeric race proof reject mixed/changed evidence and completed activation transactions. Controlled ready preflight remains two complete member/timeline validations, one per pass; later public calls validate again.
- Shared reference parser is `src/render-package/production-reference-inspector.ts`; both production reader graphs use it. Worker/operation/read-only helpers are internal, not added to `src/index.ts`.

## Exact remaining ownership

- **3.1:** default worker/runtime wiring, direct and aggregate preflight routes, disconnect cancellation, lifecycle/shutdown/diagnostic correlation, safe typed outcomes, independent attempt/log/output resources. Preserve admission through parent child/read settlement and strict worker read-only policy.
- **3.2:** independently bounded workflow reads and selected additive narrow route **`GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`**. No dashboard/request-preparation/quality fan-out. Use current typed partial-resource discriminants; exact DTO still requires checking shared types, with checkpoint for materially new contracts. Preserve canonical dashboard reconciliation and existing endpoints separately.
- **3.3–3.4:** delayed/error/race/default-client backend coverage and required regressions/build/Phase 1 gate; handoff to Phase 2 only after that gate. Phase 2 is not authorized by this checkpoint.
- **4.1–4.5:** immediate identity-bound mutation acknowledgment, independent guarded refresh/retry/dashboard, readable evidence, latest matching ready gating/navigation ownership.
- **5.1–5.4:** same-workload successful-ready measurements, docs/setup, preservation/final audit. A bounded timeout is not successful-ready latency acceptance. No live final render is authorized.

## Preserved workload and execution constraints

Section 1's last verified identity (not a fresh live audit): project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`, task `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`, package `story-of-jesus-devotional` v1, hash `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`, approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`.

- Live root `/mnt/e/Video_Projects/story-of-jesus` (9p); baseline **404 files / 169,192,064 bytes**, 119 members, 18 tracks, 12 activation journals, 11 numeric history events. **Do not regenerate/import/approve, alter live state or start a live render.** Preserve the canonical-tail fix.
- Retain `/tmp/render-readiness-captured/workspace/story-of-jesus` and `/tmp/readiness-baseline-2/workspace/story-of-jesus`; if lost, recapture only after matching [baseline hashes](evidence/preservation-baseline.json). Do not silently substitute changed data as the same workload.
- Historical copied graph **184,970 ms**, caller abort **90,745 ms**; overlap **365,414 / 365,340 ms**. Four package / five timeline / 30 compact numeric reads per old preflight; tools ~1.1 s. Hashing/serialization/GC and activation dominated; health round-trip under overlap 56.6 s. Inclusive spans overlap; do not sum. Current ready latency is unmeasured.
- Actual backend was unreachable during Section 1; actual running revision/HTTP latency remains unknown. Do not start a live backend to substitute: ordinary read-side recovery may write. Tasks 2.1–2.6 did not access/mutate the approved live/captured workload.
- No new dependency, credential, env, provider, model or binary; existing installed Node/tsx/HyperFrames/local tools only. Real child tests and all mutation/launch work used disposable fixtures; no manual app server started.

## Required context

- Complete [tasks](tasks.md), [proposal](proposal.md), [design](design.md), especially measured reuse/scheduling, strict read-only worker policy, narrow route strategy and admission/launch implementation contracts.
- Complete change specs: [renderer](specs/storyboard-renderer-output/spec.md), [package lifecycle](specs/render-package-lifecycle/spec.md), [shell](specs/local-frontend-backend-shell/spec.md).
- Complete shipped [renderer](../../specs/storyboard-renderer-output/spec.md), [package lifecycle](../../specs/render-package-lifecycle/spec.md), [numeric speech](../../specs/numeric-speech-normalization/spec.md), [shell](../../specs/local-frontend-backend-shell/spec.md) before route/client work.
- [Phase scope/interfaces](evidence/phase-1.md#approved-scope-and-interfaces), [worker approval](evidence/phase-1.md#task-23-interface-approval), complete [task 2.3](evidence/phase-1.md#task-23), [task 2.2](evidence/phase-1.md#task-22), [task 2.4](evidence/phase-1.md#task-24), [task 2.5](evidence/phase-1.md#task-25), [task 2.6](evidence/phase-1.md#task-26): relied-on contracts, scenario maps and limitations.
- Read/cross-check repo-root files: `src/render/render-inspection.ts`, `node-inspection-executor.ts`, `production-inspection-executor.ts`, `production-inspection-worker.ts`, `production-inspection-readers.ts`, `production-render-runtime.ts`, `production-render-tool-adapters.ts`, `node-tool-discovery.ts`, `storyboard-renderer-service.ts`, `index.ts`; `src/diagnostics/read-inspection*.ts`, `src/narration/narration-activation.ts`, package service/upstream/reference helpers, all `tests/34_render-readiness-timeout/`. Follow default registration into backend/shared/client before dependent edits.
- [Local ledger](integration-ledger.md), [project index](../../../planning/integration-ledger.md) and relevant PIL-62–64 blocks. Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`; apply archive fallback for old references.

## Supporting evidence

- [Section 2 handoff verification](evidence/phase-1.md#section-2-handoff-verification), [section assessment](evidence/phase-1.md#section-2-continuation-assessment), [discovery](evidence/phase-1.md#task-24), [admission](evidence/phase-1.md#task-25), [launch matrix](evidence/phase-1.md#task-26).
- [Worker contracts/map](evidence/phase-1.md#task-23-delivered-contracts-and-acceptance-map), [read-side recovery correction](evidence/phase-1.md#task-23-worker-read-side-recovery-safety-finding), [historical worker suite/build](evidence/phase-1.md#task-23-final-verification), [authority proof](evidence/phase-1.md#task-22).
- [Baseline/preservation](evidence/phase-1.md#task-11), [diagnostics](evidence/phase-1.md#task-12), [measurements](evidence/phase-1.md#task-13), [selection](evidence/phase-1.md#task-14), [spans](evidence/profiles/before-baseline.json), [CPU](evidence/profiles/before-cpu-summary.json), [overlap](evidence/profiles/before-overlap.json), [post-baseline preservation](evidence/profiles/preservation-after-baseline.json). Do not repeat expensive profiling just to resume.
- [Archived methodology](../archive/2026-11-03-narration-timeline-fix-and-loading-performance/evidence/profiles/README.md), [superseded task-2.3 checkpoint](evidence/phase-1.md#superseded-handoff-after-task-23) (historical only).

## Integration state

Project [active/index](../../../planning/integration-ledger.md), [archive](../../../planning/integration-ledger-closed.md): **53 Closed / 3 Deferred / 5 In progress / 3 Open**, 64 IDs. [Local](integration-ledger.md): **2 In progress / 1 Open**. Reciprocal statuses/links match; no closure/deferral this session.

- **ICL-1 ↔ PIL-62 In progress:** operation authority, bounded worker/read-only policy, discovery/admission and launch boundaries verified. Remaining default runtime/routes/client/lifecycle gate **3.1–3.4**, real ready performance/preservation/final audit **5.1/5.3/5.4**.
- **ICL-2 ↔ PIL-63 Open:** mutation acknowledgment/refresh/retry/navigation/default UI **4.1–4.5/5.3/5.4**.
- **ICL-3 ↔ PIL-64 In progress:** deadline/worker/child cleanup and admission boundaries verified; default overlap/disconnect/shutdown/setup smoke **3.1–3.4**, documentation/setup/final audit **5.2–5.4**.
- No formal blocking change. Acoustic PIL-45–49 retain independent `improve-acoustic-boundary-recovery` ownership; unrelated Deferred PIL-6/36/37 unchanged.

**Resume:** Clear context → `$openspec-apply-change render-readiness-timeout` (or `/opsx:apply render-readiness-timeout`). Cross-check required code/evidence/ledger and rerun the focused check before **3.1 in the same approved Phase 1**. Reuse unchanged approvals; checkpoint materially new contracts. Ask continue-or-handoff after each completed task. Do not begin Phase 2 before the Phase 1 gate/handoff.
<!-- END-MID-PHASE-HANDOFF:1 -->
