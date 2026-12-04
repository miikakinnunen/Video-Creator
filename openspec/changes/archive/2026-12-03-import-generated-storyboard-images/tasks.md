<!-- PHASE-PLAN sections=3 tasks=12 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Generated-result contract and import (Section 1 · heavy · 4 tasks)
  · Section 1: Generated-result contract and import (4 tasks, heavy)

Phase 2 — Storyboard review and approved attachment (Section 2 · heavy · 5 tasks)
  · Section 2: Storyboard review and approved attachment (5 tasks, heavy)

Phase 3 — Render proof and rollout documentation (Section 3 · medium · 3 tasks)
  · Section 3: Render proof and rollout documentation (3 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Review consumes the persisted result and preview contract, which can be verified independently through production HTTP.
- Phase 2 → Phase 3: The workflow produces ordinary scene-image assignments. Real companion output and decoded frame evidence verify the full path after the app flow is stable.

Why not an even split:
- Keep guarded publication, approval/retry behavior, and external lifecycle evidence in cohesive reviewable groups.
<!-- END-PHASE-PLAN -->

## 1. Generated-result contract and import

- [x] 1.1 Define the v1 project-local file contract, bounded manifest and batch limits, and valid, empty, stale and invalid handoff fixtures. Check the exact skill-facing example and producer write order against the `video-script-with-images` handoff reference linked by design decision 5.
- [x] 1.2 Implement validation of editorial content, project and byte identities, contained image files and scene/requirement mappings. Reuse production image decoding and prove invalid or incomplete results leave current state intact.
- [x] 1.3 Stage immutable candidate bytes and publish a recoverable receipt bound to the exact imported editorial version. Verify duplicate imports, concurrent edits, interrupted publication and restart recovery.
- [x] 1.4 Wire the default backend's import, result state and guarded preview routes through the production services. Exercise real project-local reads, typed recovery, tampered-byte rejection and cross-project preview isolation through HTTP.

## 2. Storyboard review and approved attachment

- [x] 2.1 Update the retained Open Design storyboard flow for generated import, scene previews, inclusion, approval, and recovery. Retain critique and desktop/narrow browser preview evidence before React translation.
- [x] 2.2 Bind the operator's confirmed candidate selection to the current result and storyboard approval. Exercise fresh approval, explicit confirmation on an already-approved version, and recovery if approval succeeds before confirmation is saved.
- [x] 2.3 Apply candidates through guarded production image intake. Resume after explicit reconciliation, preserve existing/manual assignments and presentation, and verify partial failure, retries, superseded authorization and restart.
- [x] 2.4 Connect typed client/UI state to editorial import, storyboard preview and confirmation, reconciliation, and retry. Refresh authoritative scene and workflow state, retaining manual controls and rejecting stale responses.
- [x] 2.5 Verify import through preview, approval and automatic attachment from default startup at desktop and narrow widths, including skip, an actionable failed attachment, and recovery without reapproving unchanged editorial content.

## 3. Render proof and rollout documentation

- [x] 3.1 Run `video-script-with-images` against the handoff contract. Verify the scene proposal and opt-in flow and import its real written output through the normal app. Verify empty output and unavailable-generation recovery.
- [x] 3.2 Use an imported generated result in the current package authoring, import, approval and render flow. Verify exact frozen member bytes and visible images at the intended canonical scene times from decoded video, alongside an ordinary composition graphic.
- [x] 3.3 Document fresh setup, generated vs pasted import entry points, and scene-specific recovery. Run scoped regressions, build and strict OpenSpec validation. Audit and close app, skill compatibility and render obligations with retained proof.

[Integration closure ledger](integration-ledger.md)

[Follow-up on staged images after editorial revisions](editorial-revision-follow-up.md)
