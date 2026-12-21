# Integration Closure Ledger

Project [active ledger](../../../../planning/integration-ledger.md) and [archive](../../../../planning/integration-ledger-closed.md).

<a id="icl-1"></a>

#### ICL-1: Structured blocker destinations reach the canonical workflow reads

Status: Closed
Project row: PIL-77
Source: Issue 5 and the readiness contract in the design
Needed by: show-workflow-blocker-owners
Required closure:
- Carry supported recovery destinations from domain evidence through the shared readiness contract and canonical dashboard and readiness reads under default startup.
- Cover editorial flag owners and bundle approval dependents, stale source approval, and narration prerequisites for Script and Storyboard. Preserve readiness statuses, diagnostics, mutation gates, and canonical resume behavior.
Verification:
- Default dashboard and readiness HTTP reads delivered flag, Sources, and Script approval destinations. Persisted pacing recovery verified the Storyboard approval destination. The projection preserved approval and resume semantics and covered missing ownership. [Canonical readiness closure](evidence/phase-1.md#canonical-readiness-closure).

<a id="icl-2"></a>

#### ICL-2: Workflow blocker owners and recovery sections are reachable in the default shell

Status: Closed
Project row: PIL-78
Source: Issue 5 and the workflow navigation design
Needed by: show-workflow-blocker-owners
Required closure:
- Surface owner and waiting labels, a collapsed attention cue, and read-only recovery actions backed by the existing navigation and target focus path. Preserve the observed render status in the narrow selector.
- Reconcile labels and actions after resolution while preserving explicit inspection. Support keyboard activation, focus fallback, and payloads that omit destinations.
Verification:
- Default Chrome at 390 px verified keyboard recovery, section focus, cue removal and continuity of render tracking with zero browser mutations. Mounted checks proved fallback, cancellation and retention of explicit selection through refresh. [Default shell recovery closure](evidence/phase-1.md#default-shell-recovery-closure).

## Proposal audits

- The issue and its implementation order declare no blocking change. The proposal consumes the shipped canonical dashboard and editorial flag recovery contracts recorded in PIL-24 and PIL-26, the existing source and narration readiness signals, and the render observation and reconciliation paths recorded in PIL-75 and PIL-76. Tasks 1.1–3.2 cover the new readiness field from the existing routes through sidebar presentation, recovery navigation, and refresh. The dependency-surface audit identified no unexposed capability of a declared blocker and no deferral requiring ownership.
- The change uses the existing runtime and test tooling. The external dependency and configuration audit found no new environment keys, credentials, tools, binaries, ports, flags, providers, storage, or webhooks.
