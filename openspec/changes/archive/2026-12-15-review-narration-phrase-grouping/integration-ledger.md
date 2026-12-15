# Integration Closure Ledger

Project index and active records are in the [project ledger](../../../../planning/integration-ledger.md).

<a id="icl-1"></a>
#### ICL-1: Keep pronunciation decisions applicable through compatible approvals

Status: Closed
Project row: PIL-83
Source: [Decision continuity design](design.md#preserve-decisions-and-derive-current-authority-independently)
Needed by: `review-narration-phrase-grouping`
Required closure:
- Wire active readable script preparation separately from current approved generation. Apply scoped revalidation to legacy and grouped new-synthesis choices, including repeated “point” in a long section, without updating historical approval or audio evidence.
- Preserve revocation and supersession across source transitions. Return targeted recovery when the exact occurrence cannot be proved.
Verification:
- Exact active-script preparation reads during pending approval. Current generation and measured audio authority keep their existing gates. [Task 2.1 proof](evidence/phase-1.md#task-21)
- Atomic preparation persistence is verified. [Task 2.2 proof](evidence/phase-1.md#task-22)
- Exact and uniquely shifted matches, current approval binding, and logical revocation are verified. [Task 2.3 proof](evidence/phase-1.md#task-23)
- Public preparation reads and mutations are verified through default startup, with exact pending approval and remaining occurrences projected. [Task 3.1 proof](evidence/phase-2.md#task-31)
- Grouped synthesis uses current approved authority and explicit regeneration. [Task 4.1 proof](evidence/phase-3.md#task-41)
- Mounted verification confirms immutable history, retained compatible reviews and targeted changed/duplicate recovery after approvals and restart. [Task 5.1 proof](evidence/phase-3.md#task-51)

<a id="icl-2"></a>
#### ICL-2: Make batch review and editorial recovery available from Narration

Status: Closed
Project row: PIL-84
Source: [Batch review design](design.md#save-a-set-of-reviews-independently-of-editorial-approval)
Needed by: `review-narration-phrase-grouping`
Required closure:
- Expose grouping suggestions, batch save and persisted outcomes through default startup, commands, typed HTTP/client, workflow projection and the mounted panel. Keep unsaved work recoverable through stale requests and follow-up read failure.
- Preserve active editorial approvals for pronunciation-only saves. Let reviews and necessary linked editorial edits accumulate before the final pass over affected approval stages.
Verification:
- The shared validator verifies complete rejected phrases, exact wording and typed rejection. [Task 1.2 proof](evidence/phase-1.md#task-12)
- Atomic service-level saves and idempotent acknowledgement are verified. [Task 2.2 proof](evidence/phase-1.md#task-22)
- Commands and typed HTTP/client return committed state independently of follow-up workflow reads. [Task 3.1 proof](evidence/phase-2.md#task-31)
- Mounted grouping, keyboard confirmation, draft retention and read-only refresh recovery are verified. [Task 3.2 proof](evidence/phase-2.md#task-32)
- Linked editing and a single pass over pending approvals preserve applicable prior decisions. [Task 3.3 proof](evidence/phase-2.md#task-33)
- Mounted verification confirms one grouped batch with current approvals and a separate pending-review flow with two linked edits followed by one approval pass. [Task 5.1 proof](evidence/phase-3.md#task-51)

<a id="icl-3"></a>
#### ICL-3: Use the confirmed grouping through the approved production pipeline

Status: Closed
Project row: PIL-85
Source: [Production consumer design](design.md#consume-the-same-grouping-across-generation-and-measurement)
Needed by: `review-narration-phrase-grouping`
Required closure:
- Bind grouped speech to the approved plan, actual provider request, verified audio, caption publication and timeline references. Keep currentness, original evidence and independent acoustic/PCM checks in the normal flow.
Verification:
- Default startup reaches approved synthesis, measured caption export and timeline verification from the same complete group. Revocation stales downstream readiness, and independent acoustic and PCM validation remain in force. [Task 4.1 proof](evidence/phase-3.md#task-41) · [Task 4.2 proof](evidence/phase-3.md#task-42) · [Task 4.3 proof](evidence/phase-3.md#task-43)
- The configured engines published verified grouped narration, refreshed captions after restart and generated a ready timeline. [Task 5.2 proof](evidence/phase-3.md#task-52) [Passed full verification and final audit](evidence/phase-3.md#final-gate).

## Dependency and configuration audit

The change has no formal `blocked-by` declaration. It consumes shipped numeric read, set, revoke and reviewed wording contracts through tasks 2.1–3.2, linked edit and approval contracts through tasks 3.3 and 5.1, and approved synthesis, measured caption refresh/export and acoustic-reference verification through tasks 4.1–5.2. Current bounded existing-audio preview and listening confirmation stay available through the shipped path. Tasks 2.1 and 2.2 require compatibility for those callers. The prior [PIL-69 through PIL-71 closures](../../../../planning/integration-ledger-closed.md#pil-69) establish the predecessor behavior. The new records cover grouping, batch review and approval continuity. The audit found no unexposed prerequisite capability requiring deferral or a new owner.

The proposal adds no credential, environment variable, external tool, port, feature flag, model, provider or storage service. Tasks 2.2 and 5.2 reuse the existing narration storage, setup and runtime contracts, including actionable handling of current storage and provider failures. [Current narration setup and diagnostics](../../../../docs/narration-runtime.md)
