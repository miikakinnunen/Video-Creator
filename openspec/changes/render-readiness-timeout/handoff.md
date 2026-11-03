<!-- MID-PHASE-HANDOFF:1 -->
# Phase 1 Task Handoff — INCOMPLETE

> User-selected task-boundary handoff inside Section 2. Resume Phase 1 at task 2.3.
> Section 2 and Phase 1 remain incomplete.

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**Trigger/user choice:** After task 2.2, user chose “create the handoffs”. The user explicitly requested a continue-or-mid-phase-handoff choice after **every completed task** for this session; carry that preference on resume. This overrides default section-only checkpoint granularity.
**Boundary assessment:** Two tasks, authority/barrier design, cross-module wiring and full regression evidence accumulated. Next work introduces worker/deadline/cancellation ownership. Recommend a fresh session; decisions are recoverable from code and exact proof. [Assessment](evidence/phase-1.md#task-22-handoff-assessment).
**Progress:** **6/23 overall; Phase 1: 6/14**. Phase 1 covers Sections 1–3; Phase 2 covers Sections 4–5 (nine tasks). Original phase scope/interfaces remain approved (“i approve”); task 2.2 continuation was explicitly authorized.
**Completed section:** Section 1 only. Section 2 tasks 2.1–2.2 are complete; 2.3–2.6 remain pending.
**Current/next section:** 2 — Implement consistent bounded inspection; Section 3 follows its continuation checkpoint.
**Last completed task:** 2.2 — internal inspection reuse with fresh authority barriers.
**Next task:** **2.3 — 15-second inspection deadline, named typed timeout/error outcomes, cancellation and terminable worker scheduling.** No task 2.3 tests/code have started.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` — passed after final task 2.2 code; retain at phase/final gates. [Original approval](evidence/phase-1.md#approved-scope-and-interfaces), [current proof](evidence/phase-1.md#task-22-final-verification).
**Worktree:** HEAD `31fd6223e594ced1c6460e43f9a9f418ca9b9302` (`Section 1 Done`), with task 2.1–2.2 implementation/tests/artifacts **uncommitted**. Preserve them. No commit created this session.

## Verification to retain and rerun

- Fresh handoff check: `npm test -- tests/34_render-readiness-timeout --maxWorkers=2` → **2 files / 18 tests passed** (14 authority + four diagnostics). Rerun this focused check before resuming.
- Task 2.2 final focused command: `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output/renderer-preflight.test.ts tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime/production-render-runtime.test.ts tests/17_complete-local-render-runtime/renderer-durable-lifecycle.test.ts tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=2` → **28 files / 158 tests passed**.
- Task 2.2 repository run: `npm test -- --maxWorkers=1` → **418 files / 3,051 tests passed**, six opt-in files / eight tests skipped (424 / 3,059 total), 724.78 s; outside sandbox for disposable socket tests. Build passed. This is executed regression evidence, not Phase 1 completion or readiness-performance acceptance.
- Task 2.2 numeric smoke → **16 public race/absence checks passed**; exact source/import rebasing command and preservation proof are in task evidence. Do not depend solely on its `/tmp` script/log.
- `openspec validate render-readiness-timeout --strict`, `git diff --check`, reciprocal ledger/task/file-anchor audits: see [handoff verification](evidence/phase-1.md#task-22-handoff-verification).
- Initial concurrent run had fixture call-count failures, sandbox socket denial and child-output instability. Fixtures now mutate at actual preparation; affected process tests and final serial repository suite pass. Do not silently treat the original failed run as green. [Failure/correction history](evidence/phase-1.md#task-22).

## RED/GREEN and current implementation

[Task 2.1](evidence/phase-1.md#task-21) characterized four member validations and unsafe stale-ready races. [Task 2.2](evidence/phase-1.md#task-22) changed those into public acceptance: initial **7/7 RED**, then GREEN; production timeline sharing separately failed four-versus-two before wiring, then passed. The authority suite's current assertions require rejection; do not restore task 2.1's historical unsafe-ready assertions.

- `src/diagnostics/read-inspection-operation.ts` owns an internal AsyncLocalStorage project operation: `runReadInspection`, `shareInspectionRead`, `freshInspectionPass`, `retainInspectionBarrier`, `verifyInspectionBarriers`. Private service tokens share validated read promises only within a pass. Root settlement disables reuse even for descendants. No caller-supplied context/hash authority, completed cache, numeric/document cache or mutation authority; not exported by `src/index.ts`.
- `createRenderPackageService` shares its complete private readiness read across readiness, approval metadata and execution consumers in a pass. It captures real narration activation identity before upstream reads and checks it at final publication. Standalone public operations remain fresh, including while another request is pending.
- `readPackagePreflight` constructs the operation. Each pass reads package readiness first so its activation barrier precedes any shared timeline evidence; then approval/execution/direct timeline consumers reuse equivalent package/timeline validation. Tools run concurrently with the first domain pass and execute once.
- Ready publication requires a **second fresh domain pass**, matching package/execution/approval evidence and final activation guard. Package ID/version/hash, member and exact approval mismatches block with existing typed issues. Final changed-member failures preserve their exact member diagnostics. Stale results withhold executable `renderPackage` evidence. Keep this ordering when introducing workers.
- `createProductionRenderRuntime`'s default timeline reader and `createProductionRenderPackageUpstreamReader` use the same timeline-service token. Controlled proof: **two member validations and two timeline validations per ready inspection**, one per pass; later requests/public operations validate afresh. This does not prove representative actual-workload numeric counts or latency.
- Existing source/document rereads, actual-content equality, compact numeric authority, raw/envelope checks, complete member-byte/containment checks and independent launch validation remain intact. No public DTO, route or persisted schema changed in 2.2.
- Launch fixture regressions now inject changes at `createAttemptWorkspace`, rather than a second-read count. Existing fresh worker rejection remains proven; expanded enqueue/pre-command authority matrix is still task 2.6. Diagnostic tests expect two domain passes and one tool pass.
- Original diagnostic seam remains: opt-in `StoryboardRendererServiceDependencies.inspectionDiagnostics` / `ProductionRenderRuntimeOverrides.inspectionDiagnostics`, safe identity/correlation/counts/elapsed/outstanding events in `src/diagnostics/read-inspection.ts`; nested package/approval/timeline/numeric/activation instrumentation. The diagnostics signal is still observational, not cancellation ownership.

## Carried strategy and unfinished acceptance

Read [measured selection](design.md#measured-implementation-selection--task-14) and [implemented authority details](design.md#operation-authority-implementation--task-22).

- Selected scheduling remains a **terminable worker** for expensive default domain inspection. Parent owns the **15-second** deadline, response/admission and discovery children; worker must not orphan tools. Discovery has **five seconds or remaining operation budget** and kill/reap ownership in 2.4. Preserve render/output-inspection budgets.
- A Promise.race alone is insufficient: demonstrate deadline dispatch under synchronous CPU and actual worker termination/default-runtime behavior. Keep admission until actual worker exit, child cleanup and uncancellable work settle. No worker/deadline/cancellation/admission implementation is delivered yet (2.3–2.5).
- Do not let preflight evidence authorize enqueue or command execution; retain independent current validation. Task 2.6 owns expanded member/upstream/approval race and preservation proof.
- Selected narrow read remains additive `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`, with typed partial resources for selected handoffs, package preview/readiness/approval and render attempt/log/output evidence under one inspection. No dashboard/request-preparation/quality dependency. Exact DTO still requires checking against current shared types; 3.1–3.3 own default route/client wiring, independent full-workflow bounds and partial failures. Phase 2 owns immediate identity-bound mutation acknowledgment and separate canonical dashboard reconciliation.
- Reuse recorded interface approval when unchanged; checkpoint any materially new worker protocol, union/DTO or ownership contract before implementing it. Use deferred promises/fake clocks/work counts for ordinary tests, plus real controlled worker/child fixtures for lifecycle proof.
- **Under-ten-second successful-ready target remains unproven.** Two-pass work-count tests, timeout responses and abandoned roots are not representative successful-ready acceptance. Task 5.1 must measure the same captured workload and accessible actual project; preserve an Open acceptance if readiness misses the target.

## Preserved workload and execution constraints

Section 1's last verified identity: project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`, task `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`, package `story-of-jesus-devotional` v1, hash `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`, approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`. Task 2.1–2.2 did not access/mutate this workload; no fresh live identity/hash audit is claimed.

- Live root `/mnt/e/Video_Projects/story-of-jesus` (9p); baseline **404 files / 169,192,064 bytes**, 119 members, 18 audio tracks, 12 activation journals, 11 numeric history events. **Do not regenerate/import/approve, alter live state or start a live render.** Preserve committed canonical-tail rounding fix and its 32-case placement suite.
- Retain unchanged snapshot `/tmp/render-readiness-captured/workspace/story-of-jesus` and measured copy `/tmp/readiness-baseline-2/workspace/story-of-jesus` (ext4). If lost, recapture only after matching every [baseline hash](evidence/preservation-baseline.json); changed live data cannot become the same-workload baseline.
- Historical baseline: graph settled **184,970 ms**, caller aborted **90,745 ms**; overlap **365,414 / 365,340 ms**; four package / five timeline / 30 compact numeric reads per preflight. Tools settled within ~1.1 s; CPU hashing/serialization/GC and activation work dominate, with overlap health round-trip **56.6 s**. Inclusive spans overlap; do not sum them as wall time. This is copied-workload evidence, not ready-performance proof.
- Actual backend was unreachable inside/outside sandbox during Section 1; actual running revision/project HTTP latency remains unverified. Do not start a live backend to substitute for preserved-live read evidence (read-side recovery may write).
- Node v22.19.0 and installed repository dependencies/HyperFrames 0.7.26, FFmpeg/FFprobe/Chrome were available during prior checks. Existing requirements only; no new provider/key/model/env var. Socket tests/profiling need execution outside network sandbox. Prefer one worker for broad process-heavy tests: concurrent child-output instability was observed, while the final serial suite passed.
- Tests mutate only disposable roots. No application server/PID/log changes or unrelated generated worktree files remain. Preserve comparison snapshots; `/tmp` task-22 logs and rebased smoke script are supplemental, not sole durable proof.

## Required context

- Complete [tasks](tasks.md), [proposal](proposal.md), [design](design.md), including measured selection and task 2.2 authority implementation: approved scope, worker/narrow-route decisions and exact remaining tasks.
- Complete change specs: [renderer](specs/storyboard-renderer-output/spec.md), [package lifecycle](specs/render-package-lifecycle/spec.md), [shell](specs/local-frontend-backend-shell/spec.md).
- Complete shipped [numeric speech](../../specs/numeric-speech-normalization/spec.md), [package lifecycle](../../specs/render-package-lifecycle/spec.md), [renderer](../../specs/storyboard-renderer-output/spec.md); complete shipped shell spec before using its route/UI contracts.
- [Approved interfaces](evidence/phase-1.md#approved-scope-and-interfaces), [task 2.2](evidence/phase-1.md#task-22) completely: still-binding internal scope/pass/activation ordering, scenario proof, failures and limitations.
- Read/cross-check `src/diagnostics/read-inspection-operation.ts`, `src/render/storyboard-renderer-service.ts` (inspection and enqueue/worker validation), `src/render-package/render-package-service.ts`, `src/render-package/production-upstream-reader.ts`, `src/render/production-render-runtime.ts`, and `tests/34_render-readiness-timeout/` before modifying worker orchestration. Inspect existing tool adapters/command execution boundaries for 2.3/2.4; do not change their render-execution budgets.
- [Local ledger](integration-ledger.md), project [index](../../../planning/integration-ledger.md) and PIL-62–64. Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`; use archive fallback for stale prior-change paths.

## Supporting evidence

- [Baseline identities/preservation](evidence/phase-1.md#task-11), [diagnostics](evidence/phase-1.md#task-12), [measurement/limitations](evidence/phase-1.md#task-13), [selection](evidence/phase-1.md#task-14).
- [Initial reproductions](evidence/phase-1.md#task-21), [implementation/RED-GREEN/scenarios](evidence/phase-1.md#task-22), [final suite/build](evidence/phase-1.md#task-22-final-verification), [fresh handoff proof](evidence/phase-1.md#task-22-handoff-verification).
- [Baseline spans/counts](evidence/profiles/before-baseline.json), [CPU leaf summary](evidence/profiles/before-cpu-summary.json), [overlap](evidence/profiles/before-overlap.json), [post-baseline preservation](evidence/profiles/preservation-after-baseline.json). Original CPU profile retained beside those files; do not rerun baseline merely to resume.
- Archived performance [methodology/residuals](../archive/2026-11-03-narration-timeline-fix-and-loading-performance/evidence/profiles/README.md), Representative application comparison section; relevant archived numeric race proof resolved in task 2.2.
- [Superseded Section 1 handoff](evidence/phase-1.md#superseded-handoff-after-section-1) is historical only; it cannot select the next task.

## Integration state and exact remaining owners

Project active/index: [planning/integration-ledger.md](../../../planning/integration-ledger.md); archive: [planning/integration-ledger-closed.md](../../../planning/integration-ledger-closed.md). **53 Closed / 3 Deferred / 4 In progress / 4 Open**, 64 unique records. Local [ledger](integration-ledger.md): **1 In progress / 2 Open**. Scoped reciprocal links/statuses match; none closed/deferred this session.

- ICL-1 ↔ PIL-62 **In progress**: diagnostics, measurements and task 2.2 authority/reuse boundary verified. Worker/deadline/admission and expanded launch proof: **2.3–2.6**; default routes/client/partial resources/backend gate: **3.1–3.4**; representative successful-ready/preservation/final audit: **5.1/5.3/5.4**.
- ICL-2 ↔ PIL-63 **Open**: identity-bound mutation acknowledgment, refresh/retry/navigation/default UI acceptance: **4.1–4.5/5.3/5.4**.
- ICL-3 ↔ PIL-64 **Open**: deadline/discovery kill/reap/setup behavior: **2.3–2.5/3.1**; actionable documentation/final setup audit: **5.2–5.4**. Existing test passes are not the new cleanup-policy proof.
- No declared blocking change. Acoustic PIL-45–49 remain independently owned by `improve-acoustic-boundary-recovery`; unrelated Deferred PIL-6/36/37 unchanged.

**Resume:** Clear context and run `$openspec-apply-change render-readiness-timeout` (or `/opsx:apply render-readiness-timeout`). Cross-check this handoff, required context, current code/ledgers and focused checks, then resume **task 2.3 in the same approved Phase 1**. After each completed task ask whether to continue or write a mid-phase handoff; apply the normal section checkpoint after Section 2. Do not start Phase 2 before the Phase 1 gate/handoff.
<!-- END-MID-PHASE-HANDOFF:1 -->
