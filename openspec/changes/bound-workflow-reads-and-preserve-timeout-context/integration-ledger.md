# Integration Closure Ledger

> Maintained by apply runs. [Project ledger](../../../planning/integration-ledger.md).

## Proposal audits

- **Dependency surface** — Issue 7 specifies implementation order and declares no blocking change or new prerequisite. The shell reuses the shipped canonical dashboard, typed partial inspection responses, and existing read-only reconciliation. The tasks cover those interfaces and exercise the specialist recovery flows where ordinary reads share their transport. The audit found no planned deferral or unresolved ownership.
- **External dependencies and configuration** — The change uses the existing local routes, browser abort and timer facilities, and in-code budgets. There are no new runtime tools, credentials, endpoints, or settings requiring fresh-environment setup or startup validation.

<a id="icl-1"></a>

#### ICL-1: Bounded reads reach project, stage, and reconciliation controls

Status: In progress
Project row: PIL-81
Source: [Issue 7](../../../planning/issues/2026-12-11-workflow-feedback-issues.md#issue-7--workflow-reads-can-wait-indefinitely-and-lose-timeout-context) and [design](design.md#decisions)
Needed by: `bound-workflow-reads-and-preserve-timeout-context`
Required closure:
- Connect bounded reads and abort signals to dashboard opening, stage entry, explicit refresh, and ordinary post-action reconciliation through the default client. Bind delayed status and retry to the owning selection, preserve readable evidence and saved acknowledgments, and release pending state on deadline.
Verification:
- [Stage dispatch, signal forwarding, and Storyboard partial reads verified](evidence/phase-1.md#task-13).
- [Deadline boundary verified](evidence/phase-1.md#task-11).
- Remaining — tasks 2.1, 2.2, 3.1, and 3.3 own mounted shell wiring and verification for delayed completion, stalled reads, navigation changes, independent success, and read-only retry.

<a id="icl-2"></a>

#### ICL-2: Transport and inspection diagnostics reach the appropriate shell feedback

Status: In progress
Project row: PIL-82
Source: [Issue 7](../../../planning/issues/2026-12-11-workflow-feedback-issues.md#issue-7--workflow-reads-can-wait-indefinitely-and-lose-timeout-context) and [read-failure requirements](specs/local-frontend-backend-shell/spec.md#requirement-ordinary-read-failures-preserve-their-source)
Needed by: `bound-workflow-reads-and-preserve-timeout-context`
Required closure:
- Retain non-JSON HTTP status and typed backend details through transport and shell feedback. Keep gateway failures, browser deadlines, backend inspection timeouts or busy checks, and structured prerequisites distinct. Preserve package readiness, cross-tab render tracking, and exact-output authority.
Verification:
- [Transport failure boundary verified](evidence/phase-1.md#task-12).
- [Deadline boundary verified](evidence/phase-1.md#task-11).
- Remaining — tasks 2.1, 2.2, and 3.1–3.3 own mounted failure feedback, typed inspection outcomes, and package, tracking, and exact-output regression proof.
