## Context

`ArtifactTab.saveArtifactEdit`, `ArtifactTab.runApproval`, and `SourcesTab.runSourceAction` currently hand off to `App.refreshWorkflow`. Generic route feedback and Sources' pending flag can span both the write and the reads. The package action hook demonstrates how to publish a persisted result before starting dependent reads. The shell's canonical dashboard projection still owns progression, and the stage reads still own displayed workflow evidence.

There are two route details that affect this change. The capture POST currently awaits another workflow read in `sourceOperationResponse` after the capture service returns its updated collection. Storyboard approval has a generated-image branch that combines persisted approval with an independent confirmation or attachment outcome.

## Goals / Non-Goals

- Give Script field saves, editorial approvals, and capture of pending sources named progress and reliable result feedback at their normal controls.
- Preserve readable evidence, editable drafts, and navigation ownership through read failures and retries.
- Keep ordinary-read deadlines and HTTP error-format changes with issue 7. Other source actions, artifact import, stage notes, review-flag resolution, regeneration, and production actions retain their existing paths.

## Decisions

### Derive feedback from the submitted operation's result

Use explicit result discrimination at the API boundary or action handler. An `edited` response acknowledges the Script save, including an accepted no-op. An `approved` response acknowledges the reviewed stage and artifact identity. A `captured` response describes a completed batch and the outcomes of its returned source records. Empty, mixed and all-issue batches need distinct feedback and their existing per-source recovery guidance. Contain the capture POST's dependency on a second storage read by deriving its existing workflow snapshot from the persisted collection returned on success. Reuse the canonical source-readiness calculation and workflow DTO mapping so existing consumers receive a compatible response. The normal read routes remain the source of subsequent observations.

Integrate the generated-image Storyboard approval path without collapsing approval, confirmation, and attachment into a single outcome. Preserve its exact result, candidate, approval, and artifact guards. A typed confirmation or attachment issue can accompany a saved approval and must keep its own recovery message.

A structured response that establishes rejection keeps the existing validation or recovery details and the submitted draft. A transport or decoding error after dispatch, an unexpected successful-looking payload, or a backend failure whose commit status is unclear yields an unknown outcome. A status code alone cannot establish that the write was rejected.

### Reconcile with reads owned by the shell

Publish the confirmed outcome before starting dashboard or stage reads. Extend reconciliation to give these actions an explicit read outcome and preserve each successful read when another fails. Keep prior readable evidence with stale-status feedback and distinguish route/read errors from legitimate domain blockers. Retry only the dashboard and stage reads needed to establish or refresh current state. Do not retry a mutation from the refresh control. The generic refresh paths and package-specific authority checks keep their existing contracts.

Capture the action project, originating stage, navigation generation, and target identity when submitting. Use a synchronous in-flight guard against duplicate submission and scope read results with the existing request generations. Keep saved feedback visible through a successful same-action automatic approval advance. A late outcome must never replace a newer project's or stage's feedback or reclaim an explicitly selected tab. When the original project remains open, allow the current projection to reconcile under the existing navigation guards.

### Recover ambiguous writes with current evidence

Keep unresolved action identity in the shell for the active session so leaving and returning to a tab cannot bypass offered recovery. Reconcile against the exact Script field path and value, approval stage and version/hash, or submitted pending source IDs and their individual states. If fresh evidence matches the intended state, show it as observed current state. If evidence differs or covers only part of the target, show what is known and allow deliberate resubmission only after the relevant reads complete and the operator can review the result. If the reads fail or are superseded, keep the uncertainty and the read-only recovery available when that context is active. Preserve unrelated drafts and avoid using old data or a dashboard stage badge as proof of the write.

## Risks / Trade-offs

- Readback can establish current state even when it cannot identify who caused it. Report the observed state and reserve a confirmed-save acknowledgment for a valid mutation response.
- A successful POST may change which stage needs refresh. Keep automatic approval advance tied to canonical projection and explicit navigation precedence. Preserve the acknowledgment and available evidence during the transition.
- Mixed capture may update issues even when no source becomes ready. Keep the existing per-source recovery links and derive feedback from the returned rows.

## Migration Plan

Ship the capture response handling and shell flow together using the existing request paths and response envelope. Use current persisted projects without a data migration.

## Open Questions

None.
