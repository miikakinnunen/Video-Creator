# Integration Closure Ledger

Project ledger entries [PIL-79](../../../planning/integration-ledger.md#pil-79) and [PIL-80](../../../planning/integration-ledger.md#pil-80) track the capture response and operator recovery.

<a id="icl-1"></a>

#### ICL-1: Pending source capture returns the persisted batch independently of follow-up reads

Status: Open
Project row: PIL-79
Source: Issue 6 and the capture route audit
Needed by: `acknowledge-editorial-and-source-saves`
Required closure:
- Build the pending capture POST's workflow snapshot from its persisted collection using canonical source readiness. Preserve the existing response envelope and per-source results when independent source reads fail. Tasks 1.2 and 3.3 own the route and shell wiring.
Verification:
- Planned route test with unavailable subsequent source workflow reads, plus mounted capture coverage for confirmed empty, successful and issue-bearing batches, retained issues and one mutation across refresh retry. Tasks 1.2, 3.3 and 4.1 own verification.

<a id="icl-2"></a>

#### ICL-2: Covered mutation outcomes reach shell feedback and read-only recovery

Status: Open
Project row: PIL-80
Source: Issue 6 and the shell reconciliation audit
Needed by: `acknowledge-editorial-and-source-saves`
Required closure:
- Connect Script edits, editorial approvals including the generated-image branch, and pending source capture to action-specific outcomes and current dashboard/stage reads. Preserve draft input, evidence, approval advancement and explicit navigation. For an uncertain write, reconcile the originating target before another submission. Tasks 1.1 and sections 2–3 own closure.
Verification:
- Planned mounted cases in `tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx` and generated-image review tests cover delayed reads, retained acknowledgments, failed or superseded reads, ambiguous write recovery, and retry request counts. Section 4 owns final verification.

## Proposal audits

- The issue and roadmap declare no blocking change. The planned tasks consume the shipped Script edit and active-artifact read, version-bound editorial approval and its generated-image branch, pending-source capture and source readiness, and canonical dashboard and stage reads. The package saved-result pattern is a design reference. The proposal leaves no capability of a declared dependency without an owner.
- Existing runtime routes, services and source capture adapters cover the proposed work. It introduces no environment variable, credential, tool, binary, port, feature flag, provider selection, remote endpoint or storage configuration that needs setup instructions or a new first-use check.
