# Integration Closure Ledger

> Maintained by apply runs. Project ledger: [active index](../../../planning/integration-ledger.md); [closed records](../../../planning/integration-ledger-closed.md). Executed proof is linked per record; remaining acceptance stays explicit.

## Audit scope

No formal blocked-by dependency. Required shipped public interfaces and preserved ownership are mapped in [design audits](design.md#dependency-and-configuration-audits). Existing PIL-15/17 closures prove historical reachability, not bounded preflight; PIL-60/61 concern shipped numeric reuse/discovery and do not promise this latency contract. This proposal does not reopen those historical closures or PIL-45–49 acoustic-review ownership. No dependency capability is newly left unexposed or assigned an invented future owner.

External configuration audit: existing repository-pinned HyperFrames, managed/configured Chrome, FFmpeg/FFprobe and project storage/disk checks are consumed; no new dependency, credential, provider, model or port is planned. ICL-3 owns bounded first-use failure and setup documentation verification.

<a id="icl-1"></a>

#### ICL-1: Bounded render readiness must preserve current package authority

Status: In progress
Project row: PIL-62
Source: [design decisions](design.md#decisions), [tasks](tasks.md) and proposal dependency/configuration audits
Needed by: render-readiness-timeout
Required closure:
- Wire operation-scoped validated inspection through default package/approval/renderer adapters, preflight and partial render/workflow routes; retain current bytes, upstream/document/activation barriers and independent launch revalidation.
- Prove named deadline failures, per-project admission and cleanup without duplicate work or a completed cache; measure representative successful-ready latency separately from bounded failure. Sections 1–5 provide implemented authority/bounded-failure/UI evidence; tasks 6.1–6.5 own the remaining measured optimization, representative successful-ready proof and renewed final gate.
Verification:
- Phase 1 backend integration is verified: default read-only worker/runtime, direct/aggregate/narrow HTTP/client paths, independent workflow resources, deadline/admission through actual cleanup, and fresh enqueue/pre-command guards. Final gate passes 3,215 tests (eight opt-in skipped) and build. [Phase gate and subject-specific scenario map](evidence/phase-1.md#phase-gate).
- Authority and performance scope: actual bytes/source/document/approval/activation barriers remain; controlled complete member validation is two passes instead of four duplicate graphs. Original copied workload took ~185 s, overlap ~365 s; representative successful-ready latency remains unproven. [Authority](evidence/phase-1.md#task-22), [launch](evidence/phase-1.md#task-26), [measurements](evidence/phase-1.md#task-13).
- Task 5.1 measured the byte-identical 404-file captured workload on current default runtime: three admitted reads timed out at ~15 s, one overlap returned busy in 1.12 ms without a graph, disconnect/worker/tool cleanup settled, and all live/snapshot/measured bytes stayed unchanged. Actual backend remains unreachable. Successful-ready under ten seconds is still unproven; bounded failure does not close that acceptance. [Current measurement and limitations](evidence/phase-2.md#task-51).
- Task 5.3 verifies current authority/launch/timeline/numeric/renderer regressions in the clean 3,355-test repository run plus build, all 32 canonical-tail cases, and byte-identical 404-file live/snapshot/measured preservation. [Current regression and preservation proof](evidence/phase-2.md#task-53).
- Section 5 audit completed; representative successful readiness remains unproven. The user authorized continuing this same change: 6.1 profiles the preserved worker workload, 6.2 selects/reviews the measured optimization, 6.3 implements with public TDD, 6.4 measures default successful readiness, and 6.5 owns final regressions/audit/closure. No normal-budget extension, authority weakening, target waiver or deferral. [Authorized scope and resume](evidence/phase-2.md#performance-follow-up-plan-and-handoff), [design](design.md#representative-performance-follow-up--section-6).

- Task 6.1 completed the preserved representative worker graph: diagnostic-only 120-second ceiling returned ready at 72.001 s, with actual worker CPU profiles, complete counts, real tools, actual cleanup and full 404-file preservation. Normal 15-second successful-ready acceptance remains unresolved; 6.2–6.5 own approved optimization and closure. [Worker profile and limitations](evidence/phase-2.md#task-61).

- Task 6.2 optimization/interface proposal is user-approved; implementation has not begun. Tasks 6.3–6.5 own exact-input pure preparation, per-call scene validation preparation and byte-equal terminal-journal validation, then normal-budget representative success and final closure. ICL-1/PIL-62 remains In progress. [Approval and task-boundary handoff](evidence/phase-2.md#task-62-approval-and-mid-phase-handoff).


<a id="icl-2"></a>

#### ICL-2: Saved package actions must reach explicit readiness outcomes in the shell

Status: Closed
Project row: PIL-63
Source: [design decisions](design.md#decisions), [tasks](tasks.md) and proposal dependency/configuration audits
Needed by: render-readiness-timeout
Required closure:
- Wire identity-bound import/approval success, checking, failed and refreshed states through typed mutation/client/refresh/presentation contracts, independent of slow project opening.
- Preserve exact selected-task domain failures and readable evidence; provide read-only retry and latest matching preflight gating with project/task/package/navigation ownership. Tasks 4.1–4.5 and 5.3/5.4 own closure.
Verification:
- Saved-action acknowledgment, retained evidence/read-only retry, current matching Start and project/task/package/navigation/read ownership are verified through mounted controls and final frontend regression: 45 files / 375 tests plus build. [Saved action](evidence/phase-2.md#task-42), [evidence/retry](evidence/phase-2.md#task-43), [authority/races](evidence/phase-2.md#task-44), [current runtime/scenario proof](evidence/phase-2.md#task-45--verified-acceptance).
- Task 4.5 proves default startup/worker, real HTTP/typed client/canonical projection, Vite and Chromium reachability: 11 browser checks, HTTP-success domain failure, import/approval checking→failure→cleanup→read-only retry→ready, matching flat approval, initial/reopened retry without fabricated save, prior-output metadata, exact task/tab selection and 390px wrapping. Browser has one valid/one intentionally invalid import, one approval, no duplicate mutation or render start; cleanup completed. [Durable runtime report](evidence/task-45-runtime-smoke-report.json). Tool/speech boundaries are deterministic; no representative performance or encoder proof is claimed.
- Task 5.3 verifies all 140 mounted package-refresh cases and wider frontend/workflow regressions in the clean 3,355-test repository run, plus build and live/snapshot preservation. [Current regression proof](evidence/phase-2.md#task-53).
- Task 5.4 closes the six-item checklist: default shell/HTTP/client/browser reachability, exact identity/read ownership, read-only retry, no duplicate mutation/render, current regressions/build and configuration/preservation audit pass. No remaining runtime wiring/configuration owner for this record; representative latency remains separately unresolved under ICL-1. [Final subject-specific closure](evidence/phase-2.md#subject-specific-closure-checklist).

<a id="icl-3"></a>

#### ICL-3: Render inspection deadlines and local tools need actionable setup and cleanup

Status: Closed
Project row: PIL-64
Source: [design decisions](design.md#decisions), [tasks](tasks.md) and proposal dependency/configuration audits
Needed by: render-readiness-timeout
Required closure:
- Bound tool-discovery processes without shortening render/output execution, terminate/reap on timeout/disconnect and surface named tool/disk/inspection recovery.
- Document effective inspection budgets and existing pinned HyperFrames, managed/configured Chrome, FFmpeg/FFprobe and project-storage prerequisites in findable setup docs. No new credentials/provider/model/port are introduced. Tasks 2.3–2.5, 3.1 and 5.2–5.4 own closure.
Verification:
- Default discovery/worker/workflow cancellation and Linux process cleanup are verified, including actual HTTP abort, application SIGTERM/SIGINT, admission through parent settlement and unconfirmed-exit handling. Full Phase 1 gate passes 3,215 tests (eight opt-in skipped) and build. [Cleanup scenario map](evidence/phase-1.md#phase-gate), [discovery](evidence/phase-1.md#task-24), [default lifecycle](evidence/phase-1.md#task-31), [workflow cleanup](evidence/phase-1.md#task-32).
- Task 5.2 documents effective 15-second inspection/five-second discovery limits, cleanup/busy/check-specific recovery, read-only retry, safe diagnostics and first-use pinned HyperFrames/Chrome/FFmpeg/FFprobe/storage setup in README and docs/render-package.md. Existing public tool/deadline/discovery/admission/diagnostic checks pass: 5 files / 53 tests (outside sandbox for child-output capture). [Documentation and subject-specific verification](evidence/phase-2.md#task-52).
- Task 5.3 verifies current real-child discovery cleanup, default worker/startup/deadline/admission and graceful tool/disk failures in the clean repository suite plus build, retaining eight opt-in render/creative skips. [Current regression and limitations](evidence/phase-2.md#task-53).
- Task 5.4 closes first-use/configuration/preservation ownership: current real-worker/parent-tool cleanup, actionable missing/bad tool/disk behavior, findable effective-budget/setup/diagnostic docs and copied-workload actual cleanup satisfy the six-item checklist. Linux scope retained; no new credential/provider/model/port/env setting or download. [Final subject-specific closure](evidence/phase-2.md#subject-specific-closure-checklist). Historical configuration proof: [Configuration/public-surface resweep](evidence/phase-1.md#phase-1-public-surface-sweep).
