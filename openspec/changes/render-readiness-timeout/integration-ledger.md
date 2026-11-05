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
- Prove named deadline failures, per-project admission and cleanup without duplicate work or a completed cache; measure representative successful-ready latency separately from bounded failure. Tasks 1.1–3.4 and 5.1/5.3/5.4 own closure.
Verification:
- Phase 1 backend integration is verified: default read-only worker/runtime, direct/aggregate/narrow HTTP/client paths, independent workflow resources, deadline/admission through actual cleanup, and fresh enqueue/pre-command guards. Final gate passes 3,215 tests (eight opt-in skipped) and build. [Phase gate and subject-specific scenario map](evidence/phase-1.md#phase-gate).
- Authority and performance scope: actual bytes/source/document/approval/activation barriers remain; controlled complete member validation is two passes instead of four duplicate graphs. Original copied workload took ~185 s, overlap ~365 s; representative successful-ready latency remains unproven. [Authority](evidence/phase-1.md#task-22), [launch](evidence/phase-1.md#task-26), [measurements](evidence/phase-1.md#task-13).
- Remaining owner: 5.1 measures the same approved actual/captured workload and owns any required performance follow-up; 5.3–5.4 own final regression, preservation and authority audit. No backend runtime wiring remains assigned to a completed Phase 1 task. Current bounded failure is not under-ten-second ready-performance proof.


<a id="icl-2"></a>

#### ICL-2: Saved package actions must reach explicit readiness outcomes in the shell

Status: In progress
Project row: PIL-63
Source: [design decisions](design.md#decisions), [tasks](tasks.md) and proposal dependency/configuration audits
Needed by: render-readiness-timeout
Required closure:
- Wire identity-bound import/approval success, checking, failed and refreshed states through typed mutation/client/refresh/presentation contracts, independent of slow project opening.
- Preserve exact selected-task domain failures and readable evidence; provide read-only retry and latest matching preflight gating with project/task/package/navigation ownership. Tasks 4.1–4.5 and 5.3/5.4 own closure.
Verification:
- Saved-action acknowledgment, retained evidence/read-only retry, current matching Start and project/task/package/navigation/read ownership are verified through mounted controls and final frontend regression: 45 files / 375 tests plus build. [Saved action](evidence/phase-2.md#task-42), [evidence/retry](evidence/phase-2.md#task-43), [authority/races](evidence/phase-2.md#task-44), [current runtime/scenario proof](evidence/phase-2.md#task-45--verified-acceptance).
- Task 4.5 proves default startup/worker, real HTTP/typed client/canonical projection, Vite and Chromium reachability: 11 browser checks, HTTP-success domain failure, import/approval checking→failure→cleanup→read-only retry→ready, matching flat approval, initial/reopened retry without fabricated save, prior-output metadata, exact task/tab selection and 390px wrapping. Browser has one valid/one intentionally invalid import, one approval, no duplicate mutation or render start; cleanup completed. [Durable runtime report](evidence/task-45-runtime-smoke-report.json). Tool/speech boundaries are deterministic; no representative performance or encoder proof is claimed.
- Remaining owner: 5.3–5.4 run repository-wide regressions and final integration/preservation/configuration audit. Current frontend runtime acceptance is verified, but this record and whole-change closure remain In progress pending those final checks.

<a id="icl-3"></a>

#### ICL-3: Render inspection deadlines and local tools need actionable setup and cleanup

Status: In progress
Project row: PIL-64
Source: [design decisions](design.md#decisions), [tasks](tasks.md) and proposal dependency/configuration audits
Needed by: render-readiness-timeout
Required closure:
- Bound tool-discovery processes without shortening render/output execution, terminate/reap on timeout/disconnect and surface named tool/disk/inspection recovery.
- Document effective inspection budgets and existing pinned HyperFrames, managed/configured Chrome, FFmpeg/FFprobe and project-storage prerequisites in findable setup docs. No new credentials/provider/model/port are introduced. Tasks 2.3–2.5, 3.1 and 5.2–5.4 own closure.
Verification:
- Default discovery/worker/workflow cancellation and Linux process cleanup are verified, including actual HTTP abort, application SIGTERM/SIGINT, admission through parent settlement and unconfirmed-exit handling. Full Phase 1 gate passes 3,215 tests (eight opt-in skipped) and build. [Cleanup scenario map](evidence/phase-1.md#phase-gate), [discovery](evidence/phase-1.md#task-24), [default lifecycle](evidence/phase-1.md#task-31), [workflow cleanup](evidence/phase-1.md#task-32).
- Existing actionable HyperFrames/browser/FFmpeg/FFprobe/disk failures and findable setup are retained. Remaining owner: 5.2 documents effective inspection/discovery budgets, busy/check-specific recovery, read-only retry and diagnostics; 5.3–5.4 own final first-use/configuration/preservation audit. No new credential/provider/model/port/env setting or download. [Configuration/public-surface resweep](evidence/phase-1.md#phase-1-public-surface-sweep).
