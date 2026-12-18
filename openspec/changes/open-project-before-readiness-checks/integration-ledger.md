# Integration Closure Ledger

> Maintained by apply runs. [Project ledger](../../../planning/integration-ledger.md).

<a id="icl-1"></a>
#### ICL-1: Lightweight entry reaches the default project workspace

Status: Closed
Project row: PIL-89
Source: Proposal and design. [Existing discovery proof](../archive/2026-11-03-narration-timeline-fix-and-loading-performance/evidence/phase-2.md#task-42).
Needed by: `open-project-before-readiness-checks`
Required closure:
- Wire the manifest-backed entry DTO through the default route, client, and Open action, with project-scoped recovery for missing or invalid metadata.
- Mount the workspace and make stage inspection available while the canonical dashboard is deferred. Preserve authoritative canonical route behavior and keep manifest discovery free of workflow fan-out.
Verification:
- [Default route and client](evidence/phase-1.md#task-11) verify zero readiness calls on entry and scoped recovery. [Default browser entry](evidence/phase-1.md#task-31) verifies keyboard navigation and independent stage inspection. [Focused regressions and closure](evidence/phase-1.md#task-32) passed.

<a id="icl-2"></a>
#### ICL-2: Background readiness preserves action authority and navigation

Status: Closed
Project row: PIL-90
Source: Proposal and design. [Existing bounded read and recovery proof](../archive/2026-12-13-bound-workflow-reads-and-preserve-timeout-context/evidence/phase-2.md#task-33).
Needed by: `open-project-before-readiness-checks`
Required closure:
- Publish canonical readiness through an abortable observation owned by the mounted project. Apply the recommended stage before explicit navigation, retain selected stage and package context afterward, and keep actions without current prerequisite evidence unavailable.
- Apply the dedicated 20-minute browser deadline to initial background readiness and its retry. Surface scoped failure and read-only retry without reopening the workspace or repeating a mutation. Suppress stale success and failure after project switch, return to browser, retry, or newer authoritative results.
Verification:
- [Mounted deadline and read-only recovery](evidence/phase-1.md#task-22) and [request ownership](evidence/phase-1.md#task-23) verified. [Default browser proof](evidence/phase-1.md#task-31) covers retry and sibling navigation during deferred readiness. [Focused regressions and closure](evidence/phase-1.md#task-32) passed.
