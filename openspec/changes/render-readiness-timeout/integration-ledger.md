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
- Task 2.2 boundary proof: per-pass validated package/timeline reuse, fresh final member/upstream/approval reads, mixed-identity rejection and whole-operation narration activation barrier; 14 authority cases, 16 numeric race/absence checks, 3051 repository tests and build pass. Deadline/worker/admission and route acceptance remain 2.3–3.4; representative ready latency remains 5.1. [Authority and verification proof](evidence/phase-1.md#task-22).
- Measured copied approved workload: 185 s graph settlement; overlapping graphs ~365 s each; 4 package / 5 timeline / 30 compact numeric validations per request, live/snapshot/copy 404-file preservation verified. Actual backend unreachable; successful-ready acceptance unproven. [Measurement and limits](evidence/phase-1.md#task-13). Operation reuse has boundary proof in task 2.2; worker isolation and narrow refresh remain tasks 2.3–3.4.
- Diagnostic boundary verified: public preflight timing/correlation, safe nested events, cancellation observation and late settlement; [task 1.2 proof](evidence/phase-1.md#task-12). Bounded runtime closure remains with tasks 2.1–3.4/5.1/5.3/5.4.
- Remaining acceptance: non-resolving dependency deadlines, terminable worker/default-runtime wiring, admission/disconnect cleanup, expanded enqueue/pre-command races and partial route/client resources (2.3–3.4); representative actual/captured-project ready-performance and preservation checks (5.1/5.3/5.4). Executed authority/tamper and existing launch regressions are mapped in task 2.2 proof above.

<a id="icl-2"></a>

#### ICL-2: Saved package actions must reach explicit readiness outcomes in the shell

Status: Open
Project row: PIL-63
Source: [design decisions](design.md#decisions), [tasks](tasks.md) and proposal dependency/configuration audits
Needed by: render-readiness-timeout
Required closure:
- Wire identity-bound import/approval success, checking, failed and refreshed states through typed mutation/client/refresh/presentation contracts, independent of slow project opening.
- Preserve exact selected-task domain failures and readable evidence; provide read-only retry and latest matching preflight gating with project/task/package/navigation ownership. Tasks 4.1–4.5 and 5.3/5.4 own closure.
Verification:
- Planned, not executed: delayed post-success import/approval refresh, error/busy/retry/ready and obsolete-response mounted/frontend tests plus default startup HTTP/client/projection and browser workflow; assert no repeated mutations or stale Start render enablement.

<a id="icl-3"></a>

#### ICL-3: Render inspection deadlines and local tools need actionable setup and cleanup

Status: Open
Project row: PIL-64
Source: [design decisions](design.md#decisions), [tasks](tasks.md) and proposal dependency/configuration audits
Needed by: render-readiness-timeout
Required closure:
- Bound tool-discovery processes without shortening render/output execution, terminate/reap on timeout/disconnect and surface named tool/disk/inspection recovery.
- Document effective inspection budgets and existing pinned HyperFrames, managed/configured Chrome, FFmpeg/FFprobe and project-storage prerequisites in findable setup docs. No new credentials/provider/model/port are introduced. Tasks 2.3–2.5, 3.1 and 5.2–5.4 own closure.
Verification:
- Planned, not executed: real controlled-child discovery timeout/cleanup tests, existing production tool-adapter/default-startup missing-tool and disk failure tests, deterministic deadline tests, README/docs/render-package.md setup review and bounded read-only smoke.
