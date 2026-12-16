# Integration Closure Ledger

> Project ledger: [Active records and index](../../../planning/integration-ledger.md).

## Proposal audits

- Dependency surface. No pending change is a prerequisite. The current repository already exposes timing generation, cached caption refresh, source-bound listening review, subtitle exports and production timeline generation. Tasks 2.1–3.2 exercise these operations as consumers of the matching result. The existing closure records [PIL-44](../../../planning/integration-ledger-closed.md#pil-44-versioned-caption-refresh-must-be-reachable-through-default-runtime-and-operator-actions), [PIL-50](../../../planning/integration-ledger-closed.md#pil-50), [PIL-52](../../../planning/integration-ledger-closed.md#pil-52), [PIL-53](../../../planning/integration-ledger-closed.md#pil-53) and [PIL-85](../../../planning/integration-ledger-closed.md#pil-85) identify the baseline integrations. The completed phrase-grouping change's current measured grouping contract is exercised in tasks 1.2 and 3.1. The audit identified no unexposed prerequisite operation or deferral.
- External dependencies and configuration. The planned matching path uses in-process logic and the existing audio, alignment and evidence contracts. The audit found zero new runtime tools, providers, model selections, dependencies, flags, ports, credentials or setup steps. Task 2.2 covers operator recovery documentation and task 3.1 verifies the existing default runtime path.

<a id="icl-1"></a>
#### ICL-1: Long-section matching reaches caption publication and Narration recovery

Status: Closed
Project row: PIL-86
Source: [Design decisions](design.md#decisions) and [runtime publication tasks](tasks.md#2-runtime-publication-and-narration-recovery)
Needed by: `match-long-narration-sections`
Required closure:
- Carry the bounded result or localized failure through default startup, timing generation, reuse-current, the typed client and mounted Narration. Preserve the existing review workflow, exact source checks and atomic publication.
Verification:
- [Default timing and source-bound publication](evidence/phase-2.md#task-21), [mounted recovery](evidence/phase-2.md#task-22), and the [isolated Book of Enoch replay](evidence/phase-2.md#task-32) verify the default runtime, localized failures and unchanged cached inputs.

<a id="icl-2"></a>
#### ICL-2: Long-section caption proof reaches exports and timeline verification

Status: Closed
Project row: PIL-87
Source: [Source-bound publication and replay](design.md#keep-publication-and-replay-source-bound)
Needed by: `match-long-narration-sections`
Required closure:
- Enable existing source JSON/SRT/VTT and timeline consumers to validate the current windowed result after restart with exact original word identities, timings and grouped speech evidence. Preserve short-section outputs, historic reads, downstream freshness and independent verification gates.
Verification:
- [Mounted export and production timeline](evidence/phase-2.md#task-31) and [compatibility checks](evidence/phase-2.md#task-33) verify exact original support, grouped speech, restart, freshness and the independent gates.
