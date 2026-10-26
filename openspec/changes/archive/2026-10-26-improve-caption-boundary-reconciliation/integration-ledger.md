# Integration Closure Ledger
> Maintained by apply runs. Project ledger: [active index](../../../../planning/integration-ledger.md); [archive](../../../../planning/integration-ledger-closed.md).
> All three obligations are Closed against the final audit and current executed proof; prior session fixes alone were not acceptance evidence.

<a id="icl-1"></a>
#### ICL-1: Corrected script words must remain consistent across caption and pacing consumers

Status: Closed
Project row: PIL-43
Source: [design](design.md) and [dependency/configuration audits](planning-audit.md)
Needed by: `improve-caption-boundary-reconciliation; improve-acoustic-boundary-recovery`
Required closure:
- Generate, cached refresh, reload, source exports and paced captions must resolve the same versioned effective words while preserving original recognition, audio, IDs and timing; the acoustic consumer must not treat correction as cut evidence. Owner: Tasks 2.1–3.4 and 4.1–4.3.
Verification:
- Closed after algorithm-2/public rejection/legacy proof, default startup/route/command/mounted UI, source/paced JSON/SRT/VTT and 66 original IDs across restart, immutable raw/audio/history, warnings and existing acoustic-consumer safety checks. Current full suite: 366 files / 1,857 passed; post-suite build passed. [Six-item closure audit](evidence/final-audit.md#icl-1-and-pil-43), [scenario evidence](evidence/phase-1.md). New sibling reviewed/package consumption remains Open as PIL-49.

<a id="icl-2"></a>
#### ICL-2: Versioned caption refresh must be reachable through default runtime and operator actions

Status: Closed
Project row: PIL-44
Source: [design](design.md) and [dependency/configuration audits](planning-audit.md)
Needed by: `improve-caption-boundary-reconciliation`
Required closure:
- Wire version-aware reconciliation and explicit reuse-current through existing timing service/command/route/client/default startup and the secondary Narration refresh control; preserve legacy validation, no-model refresh and successor invalidation. Owner: Tasks 2.4, 3.1–3.3 and 4.1–4.3.
Verification:
- Closed after existing timing route/shared DTO/client/typed command/secondary Narration control and default startup refresh proof, missing/stale/invalid cache recovery without model calls, v1/v2 migration/tamper/read-only and successor/history/warning checks. Current full suite/build passed. [Six-item closure audit](evidence/final-audit.md#icl-2-and-pil-44), [runtime proof](evidence/phase-1.md#task-31), [history proof](evidence/phase-1.md#task-33).

<a id="icl-3"></a>
#### ICL-3: Preserve synced baseline requirements and existing session fixes

Status: Closed
Project row: none
Source: [planning audit](planning-audit.md#baseline-and-existing-work)
Needed by: `improve-caption-boundary-reconciliation`
Required closure:
- Inventory session fixes, preserve completed pacing-task/ledger/evidence history and compare the new delta with the synced canonical requirement bodies before final archive. Owner: Tasks 1.1 and 4.3.
Verification:
- Closed after committed-session inventory, frozen v1 compatibility, merge simulation retaining all 65 narration and 175 shell baseline scenarios and all unaffected bodies, no archived/canonical/shared-matcher edits, and strict validation. [Baseline/merge audit](evidence/final-audit.md#baseline-and-specification-merge), [closure](evidence/final-audit.md#icl-3), [initial inventory](evidence/phase-1.md#task-11).
