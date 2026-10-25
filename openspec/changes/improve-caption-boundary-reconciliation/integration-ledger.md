# Integration Closure Ledger
> Maintained by apply runs. Project ledger: [active index](../../../planning/integration-ledger.md); [archive](../../../planning/integration-ledger-closed.md).
> New obligations are Open. Prior session fixes are partial implementation, not closure evidence for this proposal.

<a id="icl-1"></a>
#### ICL-1: Corrected script words must remain consistent across caption and pacing consumers

Status: Open
Project row: PIL-43
Source: [design](design.md) and [dependency/configuration audits](planning-audit.md)
Needed by: `improve-caption-boundary-reconciliation; improve-acoustic-boundary-recovery`
Required closure:
- Generate, cached refresh, reload, source exports and paced captions must resolve the same versioned effective words while preserving original recognition, audio, IDs and timing; the acoustic consumer must not treat correction as cut evidence. Owner: Tasks 2.1–3.4 and 4.1–4.3.
Verification:
- Planned, not executed for this proposal: reconciliation service/route/export/restart and corrected-word-to-timeline integration tests; concrete executed evidence required during apply.

<a id="icl-2"></a>
#### ICL-2: Versioned caption refresh must be reachable through default runtime and operator actions

Status: Open
Project row: PIL-44
Source: [design](design.md) and [dependency/configuration audits](planning-audit.md)
Needed by: `improve-caption-boundary-reconciliation`
Required closure:
- Wire version-aware reconciliation and explicit reuse-current through existing timing service/command/route/client/default startup and the secondary Narration refresh control; preserve legacy validation, no-model refresh and successor invalidation. Owner: Tasks 2.4, 3.1–3.3 and 4.1–4.3.
Verification:
- Planned, not executed for this proposal: default-startup timing route, typed command and mounted frontend refresh tests with model-call spies, legacy/tampered provenance and stale-history tests.

<a id="icl-3"></a>
#### ICL-3: Preserve synced baseline requirements and existing session fixes

Status: Open
Project row: none
Source: [planning audit](planning-audit.md#baseline-and-existing-work)
Needed by: `improve-caption-boundary-reconciliation`
Required closure:
- Inventory session fixes, preserve completed pacing-task/ledger/evidence history and compare the new delta with the synced canonical requirement bodies before final archive. Owner: Tasks 1.1 and 4.3.
Verification:
- Planned, not executed for this proposal: Requirement-heading/scenario comparison, legacy-envelope fixture and final strict change validation; record the canonical spec and archived evidence paths during apply.

