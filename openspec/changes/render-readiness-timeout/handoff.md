<!-- MID-PHASE-HANDOFF:1 -->
# Phase 1 Task Handoff — INCOMPLETE

> User-selected task-boundary handoff inside Section 2. Resume Phase 1 at task 2.4.
> Section 2 and Phase 1 remain incomplete.

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**Trigger/user choice:** After task 2.3 the user said “create the handoff”. Ask whether to continue or create a mid-phase handoff after **every completed task** on resume; this explicit preference overrides section-only checkpoint granularity.
**Boundary assessment:** Orientation, deadline/worker ownership, the approved recovery-policy correction, public RED/GREEN, two regression runs and integration evidence accumulated. Next work introduces discovery subprocess kill/reap. A fresh session is appropriate; exact decisions are recoverable from code and linked proof. [Assessment](evidence/phase-1.md#task-23-handoff-assessment).
**Progress:** **7/23 overall; Phase 1: 7/14**. Approved Phase 1 covers Sections 1–3; Phase 2 covers Sections 4–5 (nine tasks).
**Completed section:** Section 1 only. Section 2 tasks 2.1–2.3 complete; 2.4–2.6 pending.
**Current/next section:** 2 — Implement consistent bounded inspection; Section 3 follows its continuation checkpoint.
**Last completed task:** 2.3 — deadline, named failures, cancellation and read-only terminable worker boundary.
**Next task:** **2.4 — five-second/remaining-budget discovery commands, timeout/disconnect kill/reap and actionable tool/disk failures.** No 2.4 tests or implementation started.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` — passed on final task 2.3 source; retain at phase/final gates. [Original approval](evidence/phase-1.md#approved-scope-and-interfaces), [final proof](evidence/phase-1.md#task-23-final-verification).
**Worktree:** HEAD `18ab74cb691e79f1e6607ccbbee72f5ca0ab97ae` (`Tasks 2.1 and 2.2 Done`). Task 2.3 code/tests/artifacts and this handoff are **uncommitted**; preserve them. No commit created this session.

## Verification to retain and rerun

- Fresh handoff check: `npm test -- tests/34_render-readiness-timeout --maxWorkers=1` → **4 files / 48 tests passed** (23 deadline/settlement, seven worker, 14 authority, four diagnostics). Rerun before editing on resume.
- Final affected command: `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts --maxWorkers=1` → **54 files / 268 tests passed**, one opt-in real-render file/test skipped. Includes all 32 canonical placement cases.
- Final repository command: `npm test -- --maxWorkers=1` → **420 files / 3,081 tests passed**, six opt-in files / eight tests skipped (426 / 3,089 total), 732.58 s; outside sandbox for disposable loopback fixtures. `npm run build` passed. This proves regression, not Phase 1 completion or representative ready performance.
- Strict OpenSpec, diff, reciprocal ledger/count/file-anchor checks: [handoff verification](evidence/phase-1.md#task-23-handoff-verification).
- The earlier full run was interrupted (exit 130) after the approved read-only correction made it obsolete. The final run above started after all source edits and passed. Earlier TypeScript errors and the changed diagnostics assertion were corrected; [task proof/history](evidence/phase-1.md#task-23).

## Approved contracts and current implementation

Read [task 2.3 contracts/scenarios](evidence/phase-1.md#task-23-delivered-contracts-and-acceptance-map) and [read-only policy](design.md#approved-worker-recovery-policy--task-23). User approved the worker contract (“it does”), then explicitly chose strict read-only worker inspection after public tests demonstrated implicit initialization/recovery writes. These approvals remain binding.

- `src/render/render-inspection.ts`: `beginRenderInspection` returns separate **`result` and `settled`** promises. Default budget is **15,000 ms**, with injectable budget/monotonic clock. Deadline/abort/error gives a non-ready response; actual settlement waits for worker exit, root work and uncancellable parent reads. **Task 2.5 must hold admission through `settled`, not merely `result`.** No admission or completed cache exists yet.
- `currentInspection()` supplies the operation's real **`signal` and remaining milliseconds** to parent adapters. Named trace stages and operation-sharing/final-barrier helpers check cancellation. The older `inspectionDiagnostics.signal` remains observational; do not treat it as cancellation ownership.
- Public `readPreflight({projectId, signal?})` uses the existing `blocked` envelope for failure, with issue codes **`inspection-timeout`**, **`inspection-check-failed`**, **`inspection-cancelled`**, constant `check`, `elapsedMs`, `budgetMs`, and recovery **`retry-readiness-check`**. Failure omits executable package evidence, preserves settled domain/tool blockers and cannot later publish ready. Existing start guards still reject `blocked`. No persisted schema changed.
- Internal executor contract: **`start({projectId}, {progress, partial, checkTool}) -> {result, stop}`**. `stop()` must await real worker exit. `createNodeInspectionExecutor` uses trusted module/configuration, the installed tsx loader, worker progress/partial results and parent tool RPC. Worker startup/failure text is sanitized. No HTTP caller supplies module paths or authority.
- `createProductionInspectionExecutor` requires a serializable workspace root and optional repository/environment/pacing/speech-edge/minimum-disk choices. Function-valued process executors are excluded. `production-inspection-worker.ts` composes `production-inspection-readers.ts` from existing read-only editorial/source/approval factories and shared speech-timing (including raw/envelope), numeric, timeline, visual, package and reference validators. It does **not** import backend startup or instantiate narration providers.
- **No recovery writes in a terminable worker.** `inspectNarrationWithoutRecovery` scopes existing narration journal/lock validation; pending recovery/staging cleanup blocks before a write lease. Initial worker guard returns named **`activation-recovery`** check failure with existing guidance. Normal domain recovery remains the repair owner and still works. Project tree/journal/staging preservation is verified. Do not replace this with automatic worker rollback/initialization.
- All tool requests stay in the parent. Discovery subprocess deadlines/kill/reap are **not delivered yet**. Real CPU-loop worker tests demonstrate parent responsiveness and actual termination on timeout/disconnect; the deterministic settlement test proves worker exit alone cannot release outstanding parent reads.
- **Boundary only:** production runtime accepts `inspectionExecutor`/`inspectionPolicy` overrides; automatic default installation, route disconnect wiring, runtime shutdown and diagnostic correlation remain **3.1–3.4**. Until that installation, inline default CPU can still delay its timer despite cancellation checkpoints/elapsed guard. The under-ten-second representative-ready target remains unproven.

## Authority invariants carried from task 2.2

- Internal `runReadInspection` constructs fresh project authority. Private service tokens share complete equivalent reads **only within a pass**; no caller-provided revision/hash context, persistent numeric/document cache or completed-result cache.
- Package readiness begins each pass and captures its activation guard before shared upstream/timeline work. First pass runs parent tools once; ready publication requires a **second fresh domain pass**, equal package/execution/approval identities and final activation verification. Keep actual source/document rereads, raw/envelope independence, member byte/containment checks and exact approval binding.
- Controlled proof remains two complete member and timeline validations per ready operation, one per pass; later requests/independent public operations validate afresh. Fourteen authority cases reject changed bytes, mixed package/approval/upstream identity and whole completed activation races.
- Preflight context never authorizes enqueue or command launch. Existing fresh launch validation remains; **2.6** owns the expanded launch matrix. Fixtures mutate at actual `createAttemptWorkspace`, not a fragile read-call count.
- `src/render-package/production-reference-inspector.ts` is the unchanged reference parser extracted from startup; both compositions use it. Internal worker/operation/read-only helpers are not added to `src/index.ts`.

## Exact next work and later owners

- **2.4:** Use parent `currentInspection()` signal/remaining budget for discovery, capped at **5,000 ms**. Own child termination and reap on deadline/disconnect; prove cleanup with a real controlled child plus deterministic timing. Preserve missing-tool/browser/disk remediation. Keep discovery policy separate from rendering and FFprobe output inspection: the existing shared `runFile` is used by both discovery and output inspection, so do not globally shorten it. Inspect `production-render-runtime.ts`, `production-render-tool-adapters.ts`, `node-render-execution-adapters.ts`, `ffprobe-render-output-inspector.ts` before edits.
- **2.5:** Per-project admission, retryable busy/checking, project isolation, no duplicate graph/cache, retained until actual worker/parent-child/read settlement.
- **2.6:** Fresh enqueue/pre-command member/upstream/approval authority, disposable launch fixtures, history/byte preservation.
- **3.1–3.4:** Default worker/runtime/route/client installation and shutdown/diagnostics; bounded independent resources; backend gate/handoff. Selected narrow route remains additive `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`, without dashboard/request-preparation/quality fan-out. Exact DTO still requires checking shared types. Preserve canonical dashboard separately.
- **4.1–4.5:** Immediate identity-bound mutation acknowledgment, explicit refresh/retry/supersession, readable evidence and latest matching ready gating/navigation ownership.
- **5.1–5.4:** Same-workload successful-ready measurements, setup docs, preservation and final audit. Bounded timeout is not successful-ready proof. No live final render is authorized.

## Preserved workload and execution constraints

Section 1's last verified identity: project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`, task `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762`, package `story-of-jesus-devotional` v1, hash `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`, approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f`. Tasks 2.1–2.3 did not access/mutate that workload; no fresh live preservation audit is claimed.

- Live root `/mnt/e/Video_Projects/story-of-jesus` (9p); baseline **404 files / 169,192,064 bytes**, 119 members, 18 tracks, 12 activation journals, 11 numeric history events. **Do not regenerate/import/approve, alter live state or start a live render.** Preserve the committed canonical-tail fix.
- Retain snapshot `/tmp/render-readiness-captured/workspace/story-of-jesus` and measured copy `/tmp/readiness-baseline-2/workspace/story-of-jesus`. If lost, recapture only after matching [baseline hashes](evidence/preservation-baseline.json); changed data cannot become the same-workload baseline.
- Historical single graph **184,970 ms**, caller abort **90,745 ms**; overlap **365,414 / 365,340 ms**. Four package / five timeline / 30 compact numeric reads per preflight. Tools ~1.1 s; CPU hashing/serialization/GC and activation dominate. Health round-trip under overlap was 56.6 s. Inclusive spans overlap; do not sum. These are copied-workload baseline timings, not current ready-performance evidence.
- Actual backend was unreachable during Section 1; actual running revision/HTTP latency remains unverified. Do not start a live backend as a substitute (ordinary read-side recovery may write).
- Current tested Node **v22.19.0**; existing installed tsx/HyperFrames/tools only, no new dependency/credential/env/model/provider. Use one worker for broad process-heavy suites. Socket fixtures require execution outside the sandbox. All task 2.3 smoke mutations used disposable roots; no manual app server/live render started. Logs under `/tmp/render-readiness-task23-*` supplement durable proof.

## Required context

- Complete [tasks](tasks.md), [proposal](proposal.md), [design](design.md), including measured selection, authority implementation and approved recovery policy.
- Complete change specs: [renderer](specs/storyboard-renderer-output/spec.md), [package lifecycle](specs/render-package-lifecycle/spec.md), [shell](specs/local-frontend-backend-shell/spec.md).
- Complete shipped [renderer](../../specs/storyboard-renderer-output/spec.md), [package lifecycle](../../specs/render-package-lifecycle/spec.md), [numeric speech](../../specs/numeric-speech-normalization/spec.md). Load shipped shell spec before using route/UI contracts.
- [Phase approval](evidence/phase-1.md#approved-scope-and-interfaces), [worker approval](evidence/phase-1.md#task-23-interface-approval), complete [task 2.3](evidence/phase-1.md#task-23) and [task 2.2](evidence/phase-1.md#task-22): exact ownership/protocol, recovery decision, public proof, authority ordering and limitations.
- Read/cross-check `src/render/render-inspection.ts`, `node-inspection-executor.ts`, `production-inspection-executor.ts`, `production-inspection-worker.ts`, `production-inspection-readers.ts`, `production-render-runtime.ts`, `production-render-tool-adapters.ts`, `storyboard-renderer-service.ts`; `src/diagnostics/read-inspection*.ts`, `src/narration/narration-activation.ts`, package service/upstream/reference helpers, and all `tests/34_render-readiness-timeout/` before dependent edits.
- [Local ledger](integration-ledger.md), [project index](../../../planning/integration-ledger.md) and PIL-62–64. Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`; apply archive fallback for old change references.

## Supporting evidence

- [Task 2.3 contracts/scenario map](evidence/phase-1.md#task-23-delivered-contracts-and-acceptance-map), [recovery correction and public mutation RED](evidence/phase-1.md#task-23-worker-read-side-recovery-safety-finding), [final regression/build](evidence/phase-1.md#task-23-final-verification), [handoff check](evidence/phase-1.md#task-23-handoff-verification).
- [Task 2.2 authority implementation](evidence/phase-1.md#task-22), [its final suite/build](evidence/phase-1.md#task-22-final-verification), [baseline/preservation](evidence/phase-1.md#task-11), [diagnostics](evidence/phase-1.md#task-12), [measurements](evidence/phase-1.md#task-13), [selection](evidence/phase-1.md#task-14).
- [Baseline spans](evidence/profiles/before-baseline.json), [CPU summary](evidence/profiles/before-cpu-summary.json), [overlap](evidence/profiles/before-overlap.json), [post-baseline preservation](evidence/profiles/preservation-after-baseline.json). Do not rerun the expensive baseline merely to resume.
- [Archived performance methodology](../archive/2026-11-03-narration-timeline-fix-and-loading-performance/evidence/profiles/README.md).
- [Predecessor handoff after task 2.2](evidence/phase-1.md#superseded-handoff-after-task-22) is historical only; it cannot choose the next task.

## Integration state

Project [active/index](../../../planning/integration-ledger.md), [archive](../../../planning/integration-ledger-closed.md): **53 Closed / 3 Deferred / 5 In progress / 3 Open**, 64 unique IDs. [Local ledger](integration-ledger.md): **2 In progress / 1 Open**. Scoped reciprocal statuses/links match; none closed/deferred this session.

- **ICL-1 ↔ PIL-62 In progress:** operation/authority/deadline/worker boundaries verified. Remaining 2.4–2.6, default runtime/routes/client/backend gate 3.1–3.4, measurements/preservation/final audit 5.1/5.3/5.4.
- **ICL-2 ↔ PIL-63 Open:** mutation/refresh/retry/navigation/default UI 4.1–4.5/5.3/5.4.
- **ICL-3 ↔ PIL-64 In progress:** worker/cancellation/settlement/read-only proof verified. Discovery kill/reap/admission/default cancellation 2.4–2.5/3.1; documentation/setup/final audit 5.2–5.4.
- No formal blocker. Acoustic PIL-45–49 remain independently owned by `improve-acoustic-boundary-recovery`; unrelated Deferred PIL-6/36/37 unchanged.

**Resume:** Clear context → `$openspec-apply-change render-readiness-timeout` (or `/opsx:apply render-readiness-timeout`). Cross-check this handoff, required context, evidence/code/ledger and rerun the focused check; resume **2.4 in the same approved Phase 1**. Reuse unchanged approvals; checkpoint material new contracts. After every completed task ask continue-or-handoff. Do not enter Phase 2 before the Phase 1 gate/handoff.
<!-- END-MID-PHASE-HANDOFF:1 -->
