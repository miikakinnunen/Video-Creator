# Integration Closure Ledger

> Maintained by apply runs. Project ledger: [active index](../../../../planning/integration-ledger.md); [closed records](../../../../planning/integration-ledger-closed.md). Executed proof is linked per record; remaining acceptance stays explicit.

## Audit scope

No formal blocked-by dependency. Required shipped public interfaces and preserved ownership are mapped in [design audits](design.md#dependency-and-configuration-audits). Existing PIL-15/17 closures prove historical reachability, not bounded preflight; PIL-60/61 concern shipped numeric reuse/discovery and do not promise this latency contract. This proposal does not reopen those historical closures or PIL-45–49 acoustic-review ownership. No dependency capability is newly left unexposed or assigned an invented future owner.

External configuration audit: existing repository-pinned HyperFrames, managed/configured Chrome, FFmpeg/FFprobe and project storage/disk checks are consumed; no new dependency, credential, provider, model or port is planned. ICL-3 owns bounded first-use failure and setup documentation verification.

<a id="icl-1"></a>

#### ICL-1: Bounded render readiness must preserve current package authority

Status: Closed
Project row: PIL-62
Source: [approved current design](design.md#current-timing-policy--approved-2026-11-07), [tasks](tasks.md) and proposal dependency/configuration audits
Needed by: render-readiness-timeout
Required closure:
- Default package/approval/renderer inspection and direct/aggregate/narrow routes preserve actual member/source/document identity, independent raw/envelope acceptance, activation/approval barriers and fresh enqueue/pre-command validation.
- User-approved 60-second inspections and five-second discovery return named failures; admission stays held until actual worker/tool/read cleanup. No completed-result cache. Representative successful readiness, authority, UI/retry and setup are verified separately.
Verification:
- Current 60-second policy: 362 readiness regressions and build pass, including pending-at-30, ready-at-45, timeout-at-60, real worker/HTTP/cleanup and independent launch checks. Discovery remains five seconds; no new representative timing is claimed. [Executed policy follow-up](evidence/policy-60s.md).
- Original 30-second-policy proof: six fresh representative default HTTP/real-tool reads returned ready with both full passes/final barriers (min/median/max 15.090/15.258/15.293 s with observer; 14.693/14.820/14.859 s without), exact package/approval, busy exclusion and actual disconnect/fresh-retry cleanup. User explicitly accepted ~15 s and approved 30 s inspection. [Current runtime proof](evidence/phase-2.md#task-64-current-policy-runtime-acceptance).
- Final suite: 431 files / 3,392 tests passed, eight opt-in skipped; `npm run build` passed. Current 30 launch, 32 canonical-placement, two-pass/tamper, 140 mounted and real lifecycle/configuration checks pass; all 404 files in live/snapshot/copy and 224 production sources match successful runtime evidence. Six-item closure and whole-change surface/dependency audits pass. [Final gate](evidence/phase-2.md#task-65-verification-and-subject-specific-closure).
- Historical measured costs, original failed 15-second acceptance and approved preparation TDD remain [Phase 1](evidence/phase-1.md#phase-gate), [task 6.3](evidence/phase-2.md#task-63) and [original 6.4 failure](evidence/phase-2.md#task-64--measurement-attempted-acceptance-failed); they do not select current policy or completion state.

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
- Task 5.4 closes the six-item checklist: default shell/HTTP/client/browser reachability, exact identity/read ownership, read-only retry, no duplicate mutation/render, current regressions/build and configuration/preservation audit pass. No remaining runtime wiring/configuration owner for this record; representative latency was separately unresolved at that gate and is now closed under ICL-1. [Final subject-specific closure](evidence/phase-2.md#subject-specific-closure-checklist).

- Task 6.5 reconfirms all 140 mounted saved-action/retry/identity cases and current default route/client/startup plus unchanged browser-proven UI/DTO surfaces. [Current closure checklist](evidence/phase-2.md#task-65-verification-and-subject-specific-closure).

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
- Current effective 60-second renderer/worker/workflow and five-second discovery policy is documented in README/setup/design/specs and verified by the 362-test readiness selection plus build; historical measurements retain their policy. [Executed policy follow-up](evidence/policy-60s.md).
- Default discovery/worker/workflow cancellation and Linux process cleanup are verified, including actual HTTP abort, application SIGTERM/SIGINT, admission through parent settlement and unconfirmed-exit handling. Full Phase 1 gate passes 3,215 tests (eight opt-in skipped) and build. [Cleanup scenario map](evidence/phase-1.md#phase-gate), [discovery](evidence/phase-1.md#task-24), [default lifecycle](evidence/phase-1.md#task-31), [workflow cleanup](evidence/phase-1.md#task-32).
- Task 5.2 documents effective 15-second inspection/five-second discovery limits, cleanup/busy/check-specific recovery, read-only retry, safe diagnostics and first-use pinned HyperFrames/Chrome/FFmpeg/FFprobe/storage setup in README and docs/render-package.md. Existing public tool/deadline/discovery/admission/diagnostic checks pass: 5 files / 53 tests (outside sandbox for child-output capture). [Documentation and subject-specific verification](evidence/phase-2.md#task-52).
- Task 5.3 verifies current real-child discovery cleanup, default worker/startup/deadline/admission and graceful tool/disk failures in the clean repository suite plus build, retaining eight opt-in render/creative skips. [Current regression and limitations](evidence/phase-2.md#task-53).
- Task 5.4 closes first-use/configuration/preservation ownership: current real-worker/parent-tool cleanup, actionable missing/bad tool/disk behavior, findable effective-budget/setup/diagnostic docs and copied-workload actual cleanup satisfy the six-item checklist. Linux scope retained; no new credential/provider/model/port/env setting or download. [Final subject-specific closure](evidence/phase-2.md#subject-specific-closure-checklist). Historical configuration proof: [Configuration/public-surface resweep](evidence/phase-1.md#phase-1-public-surface-sweep).

- Task 6.5 reconfirms real process/default lifecycle and representative disconnect settlement, actionable configuration failures and updated 30 s/5 s setup/diagnostic docs. [Current closure checklist](evidence/phase-2.md#task-65-verification-and-subject-specific-closure).
