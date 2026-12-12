# Integration Closure Ledger

Project [active ledger](../../../../planning/integration-ledger.md) and [archive](../../../../planning/integration-ledger-closed.md).

<a id="icl-1"></a>

#### ICL-1: Current-attempt observation reaches the default shell

Status: Closed
Project row: PIL-75
Source: Issues 3–4 and the attempt-only route in the design
Needed by: recover-render-tracking-across-tabs
Required closure:
- Wire durable attempt lookup and restart reconciliation through the default renderer, typed GET, abortable shell client and project observer. Preserve the existing combined status and output contracts.
- Prove active, terminal, absent, blocked and unavailable responses. Keep steady-state observation free from package, output, log, quality and mutation work. Existing restart repair may record the interruption and its diagnostic log entry. Prove pause and resume use reads alone.
Verification:
- Default route and Chrome verified cross-tab tracking, narrow keyboard recovery, and read-only resume of the same attempt. [Runtime proof and checklist](evidence/phase-2.md#subject-specific-closure-checklist)

<a id="icl-2"></a>

#### ICL-2: Terminal attempts reach the dashboard and visible output evidence

Status: Closed
Project row: PIL-76
Source: Issue 4 and the terminal reconciliation design
Needed by: recover-render-tracking-across-tabs
Required closure:
- Publish verified terminal state independently of the canonical dashboard and selected evidence reads. Preserve read ownership across project, stage, attempt, package task and output changes.
- Prove refreshed Review & Publish outputs, retained historical selection, partial read recovery, package launch authority and exact-output quality. Reuse the shipped contracts tracked by PIL-21, PIL-22, PIL-24, PIL-62 and PIL-63.
Verification:
- Chrome verified terminal discovery and playable media while Review & Publish stayed selected. Mounted regressions verified independent failures and retries, exact historical selection, and launch and publication authority. [Runtime proof and checklist](evidence/phase-2.md#subject-specific-closure-checklist)

## Proposal audits

- The change uses shipped renderer lifecycle, package-readiness, canonical workflow and output/quality contracts. No pending change is a prerequisite. The plan covers the new status operation through default startup, typed HTTP/client and mounted workflow. Existing combined status, logs, outputs, media delivery, package actions and exact-output quality remain existing consumer paths.
- The change adds no external runtime dependency, configuration key, credential, tool installation, port or storage migration. The existing typed unavailable path covers a shell constructed without a renderer.
