# Integration Closure Ledger

> Project ledger [active records and index](../../../planning/integration-ledger.md).

## Proposal audits

- Dependency surface. No declared blocking change. The repository already exposes fresh timing, cached refresh, readiness, caption export and production timeline generation. Tasks 1.3 and 2.1–2.3 exercise those consumers using the timing and publication paths verified in [PIL-72](../../../planning/integration-ledger-closed.md#pil-72), [PIL-86](../../../planning/integration-ledger-closed.md#pil-86) and [PIL-87](../../../planning/integration-ledger-closed.md#pil-87). Task 1.2 covers the existing localized failure and review behavior. The listening-confirmed removal mentioned in the issue is separate feature work. The audit found no unexposed prerequisite operations.
- External dependencies and configuration. This change uses in-process matching, the existing provider wiring and saved source evidence. It introduces zero tools, credentials, settings, provider or model selections, ports, services or setup steps. The existing [narration runtime guide](../../../docs/narration-runtime.md#clean-machine-setup) describes current prerequisites. Task 2.1 exercises the default runtime.

<a id="icl-1"></a>
#### ICL-1: Verified sentence-edge removal reaches caption publication and replay

Status: Closed
Project row: PIL-88
Source: [Design decisions](design.md#decisions) and [workflow acceptance tasks](tasks.md#2-timing-workflow-and-project-acceptance)
Needed by: `reconcile-extra-words-at-caption-sentence-boundaries`
Required closure:
- Carry the new policy from fresh timing and provider-free cached refresh into persisted replay, caption export and production timeline consumption. Preserve original WAV, alignment, approved wording and removal evidence, preserve historical proof behavior and enforce existing downstream freshness. An unsupported later conflict must preserve prior publication and identify its actual location.
Verification:
- [Proof replay](evidence/phase-1.md#task-13), [default timing, refresh and restart](evidence/phase-1.md#task-21), [exports, timeline and retention](evidence/phase-1.md#task-22), and the [Book of Enoch refresh and closure audit](evidence/phase-1.md#task-23) verify the original removal evidence, runtime reachability and localized recovery.
