# Integration Closure Ledger

> Maintained by apply runs. [Project ledger](../../../planning/integration-ledger.md).

<a id="icl-1"></a>
#### ICL-1: Lightweight entry reaches the default project workspace

Status: Open
Project row: PIL-89
Source: Proposal and design. [Existing discovery proof](../archive/2026-11-03-narration-timeline-fix-and-loading-performance/evidence/phase-2.md#task-42).
Needed by: `open-project-before-readiness-checks`
Required closure:
- Wire the manifest-backed entry DTO through the default route, client, and Open action, with project-scoped recovery for missing or invalid metadata.
- Mount the workspace and make stage inspection available while the canonical dashboard is deferred. Preserve authoritative canonical route behavior and keep manifest discovery free of workflow fan-out.
Verification:
- Planned in tasks 1.1–1.2 and 3.1. Default-route tests check zero readiness calls for entry. A browser scenario observes the mounted workspace and working navigator before the deferred readiness read completes.

<a id="icl-2"></a>
#### ICL-2: Background readiness preserves action authority and navigation

Status: Open
Project row: PIL-90
Source: Proposal and design. [Existing bounded read and recovery proof](../archive/2026-12-13-bound-workflow-reads-and-preserve-timeout-context/evidence/phase-2.md#task-33).
Needed by: `open-project-before-readiness-checks`
Required closure:
- Publish canonical readiness through an abortable observation owned by the mounted project. Apply the recommended stage before explicit navigation, retain selected stage and package context afterward, and keep actions without current prerequisite evidence unavailable.
- Apply the dedicated 20-minute browser deadline to initial background readiness and its retry. Surface scoped failure and read-only retry without reopening the workspace or repeating a mutation. Suppress stale success and failure after project switch, return to browser, retry, or newer authoritative results.
Verification:
- Planned in tasks 2.1–2.3 and 3.1–3.2. Mounted and browser scenarios cover success, deadline, retry, switching, and stale responses. Focused canonical, mutation-reconciliation, and render regressions check existing consumers.
