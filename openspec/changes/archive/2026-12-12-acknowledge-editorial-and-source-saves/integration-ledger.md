# Integration Closure Ledger

Project ledger entries [PIL-79](../../../../planning/integration-ledger-closed.md#pil-79) and [PIL-80](../../../../planning/integration-ledger-closed.md#pil-80) track the capture response and operator recovery.

<a id="icl-1"></a>

#### ICL-1: Pending source capture returns the persisted batch independently of follow-up reads

Status: Closed
Project row: PIL-79
Source: Issue 6 and the capture route audit
Needed by: `acknowledge-editorial-and-source-saves`
Required closure:
- Build the pending capture POST's workflow snapshot from its persisted collection using canonical source readiness. Preserve the existing response envelope and per-source results when independent source reads fail. Tasks 1.2 and 3.3 own the route and shell wiring.
Verification:
- Task 1.2 verified the registered capture route returns the persisted batch and canonical workflow with independent readers unavailable. [Task 1.2 evidence](evidence/phase-1.md#task-12)
- Tasks 3.3–4.1 verified mounted batch feedback, retained evidence, inline recovery, and a single capture POST across retries. [Closure audit](evidence/phase-2.md#task-42) [Task 3.3 evidence](evidence/phase-2.md#task-33) · [Task 4.1 evidence](evidence/phase-2.md#task-41)

<a id="icl-2"></a>

#### ICL-2: Covered mutation outcomes reach shell feedback and read-only recovery

Status: Closed
Project row: PIL-80
Source: Issue 6 and the shell reconciliation audit
Needed by: `acknowledge-editorial-and-source-saves`
Required closure:
- Connect Script edits, editorial approvals including the generated-image branch, and pending source capture to action-specific outcomes and current dashboard/stage reads. Preserve draft input, evidence, approval advancement and explicit navigation. For an uncertain write, reconcile the originating target before another submission. Tasks 1.1 and sections 2–3 own closure.
Verification:
- Task 1.1 verified confirmed, explicitly rejected, and unknown outcomes at the frontend boundary. [Task 1.1 evidence](evidence/phase-1.md#task-11)
- Task 2.1 verified the synchronous submission guard and retained target identity at the mounted shell boundary. [Task 2.1 evidence](evidence/phase-1.md#task-21)
- Task 2.2 verified independent read outcomes and read-only retry at the mounted shell boundary. [Task 2.2 evidence](evidence/phase-1.md#task-22)
- Task 2.3 verified exact-target readback, automatic advancement, and explicit navigation precedence. [Task 2.3 evidence](evidence/phase-1.md#task-23)
- Task 3.1 verified the normal Script save, its retained draft, exact readback, and failed-read recovery without a repeat write. [Task 3.1 evidence](evidence/phase-2.md#task-31)
- Task 3.2 verified acknowledgment through approval advancement, exact readback, and generated-image recovery alongside saved approval. [Task 3.2 evidence](evidence/phase-2.md#task-32)
- Task 3.3 verified batch feedback, exact pending-ID readback, and retained source evidence. Task 4.1 verified request counts and mounted/browser ownership. [Closure audit](evidence/phase-2.md#task-42) [Task 3.3 evidence](evidence/phase-2.md#task-33) · [Task 4.1 evidence](evidence/phase-2.md#task-41)

## Proposal audits

- The issue and roadmap declare no blocking change. The planned tasks consume the shipped Script edit and active-artifact read, version-bound editorial approval and its generated-image branch, pending-source capture and source readiness, and canonical dashboard and stage reads. The package saved-result pattern is a design reference. The proposal leaves no capability of a declared dependency without an owner.
- Existing runtime routes, services and source capture adapters cover the proposed work. It introduces no environment variable, credential, tool, binary, port, feature flag, provider selection, remote endpoint or storage configuration that needs setup instructions or a new first-use check.
