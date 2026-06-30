<!-- PHASE-PLAN sections=6 tasks=25 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Approval Contracts And Artifact Metadata (Sections 1–2 · heavy · 9 tasks)
  · Section 1: Approval Model Foundation (5 tasks, medium)
  · Section 2: Artifact Metadata Bridge (4 tasks, medium)

Phase 2 — Approval Service And Workflow Decisions (Sections 3–4 · heavy · 10 tasks)
  · Section 3: Approval Persistence And Creation (5 tasks, heavy)
  · Section 4: Freshness, Invalidation, And Unlocks (5 tasks, heavy)

Phase 3 — Entrypoint And Verification (Sections 5–6 · medium · 6 tasks)
  · Section 5: Command Surface And Exports (3 tasks, medium)
  · Section 6: Integration Verification (3 tasks, light)

Boundary reasoning:
- Phase 1 → Phase 2: Strong cohesion, but the contract and artifact metadata bridge create a clean handoff for service behavior.
- Phase 2 → Phase 3: Weak cohesion because command wiring and final verification exercise the completed service surface without changing the core approval rules.

Why not an even split:
- Approval creation, stale detection, regenerate invalidation, and unlock decisions are the risky center of the slice, so they stay together instead of being divided by task count alone.
<!-- END-PHASE-PLAN -->

## 1. Approval Model Foundation

- [x] 1.1 Add `src/approvals` module with exported approval stage constants, approval status constants, unlock target constants, invalidation reason constants, and validation issue codes.
- [x] 1.2 Define TypeScript contracts for approval records, approval state files, approval history entries, stale approval warnings, invalidation operations, regenerate requests, unlock decisions, and approval validation issues.
- [x] 1.3 Add deterministic fixture builders under `tests/07_approval-workflow/fixtures` for current artifact metadata, active approvals, stale approvals, invalidated approvals, and locked/unlocked stage decisions.
- [x] 1.4 Add foundation tests that assert public approval constants, types-facing helpers, and fixture builders match the supported approval stages and PRD record shape.
- [x] 1.5 Export the approval model through `src/approvals/index.ts` without exposing approval file layout details.

## 2. Artifact Metadata Bridge

- [x] 2.1 Extend the artifact public contract with approval-stage metadata read types for `research_brief`, `script`, and `storyboard` current version/hash lookup.
- [x] 2.2 Implement artifact service behavior that returns current approval metadata when an active valid artifact exists and a structured unavailable result when it does not.
- [x] 2.3 Implement artifact change result data for accepted imports/edits that identifies approval stage, previous metadata when known, and current metadata.
- [x] 2.4 Add tests proving rejected artifact imports/edits do not emit approval-affecting metadata changes.
<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 147 tests passing · build clean · branch: 07-approval-workflow
**Build check:** npm run build
**Test directory:** tests/07_approval-workflow/

**Decisions carried forward:**
- src/approvals/index.ts:8: `approvalStages` full value set is `research_brief`, `script`, `storyboard`.
- src/approvals/index.ts:11: `approvalReadStatuses` full value set is `current`, `missing`, `stale`, `invalidated`, `superseded`.
- src/approvals/index.ts:14: `unlockTargets` full value set is `script_generation`, `storyboard_planning`, `storyboard_review`, `narration_generation`, `subtitle_generation`, `render_preparation`.
- src/approvals/index.ts:24: `approvalInvalidationReasons` full value set is `artifact-edited`, `upstream-artifact-edited`, `regenerate-requested`, `manual-invalidation`.
- src/approvals/index.ts:32: `approvalValidationIssueCodes` full value set is `unsupported-approval-stage`, `missing-required-field`, `metadata-unavailable`, `blocked-artifact-readiness`, `stale-artifact-readiness`, `stale-artifact-version`, `mismatched-artifact-hash`, `missing-approval`, `stale-approval`, `invalidated-approval`, `superseded-approval`.
- src/artifacts/index.ts:73: `ArtifactApprovalStage` is exactly `research_brief`, `script`, `storyboard`.
- src/artifacts/index.ts:141: `ArtifactApprovalMetadataReadResult.status` full value set is `available`, `unavailable`; unavailable reasons at src/artifacts/index.ts:154 are `not-found`, `invalid`, `missing-version`.
- src/artifacts/research-script-storyboard-artifact-service.ts:386: Phase 2 should consume current artifact metadata through `readApprovalMetadata(input)` instead of reading artifact files directly.
- tests/07_approval-workflow/fixtures/approval-fixtures.ts:18: approval fixtures use `approvalFixtureNow = "2026-06-30T09:00:00.000Z"` and `approvalFixtureProjectId = "project-test"`.

**Patterns established:**
- Approval model exports live in `src/approvals/index.ts` and intentionally expose no approval file layout constants.
- Artifact accepted-change results use `approvalChanges` only on successful `imported`/`edited` results; invalid import/edit results do not expose `approvalChanges`.
- `ArtifactApprovalChange` records are emitted only when the stage-specific artifact hash changes; an artifact-set version bump alone does not emit an approval change for unchanged stages.

**Design divergence (if any):**
- design.md said approval callers need artifact version/hash metadata; implemented `artifactHash` as a stage-specific content hash while `artifactVersion` remains the active artifact-set version because the existing artifact model versions the bundle, not each individual artifact.

**Next phase covers:** Sections 3–4 — Approval Persistence And Creation; Freshness, Invalidation, And Unlocks
**Resume:** Clear context → `/opsx:apply approval-workflow`
<!-- END-PHASE-HANDOFF:1 -->

## 3. Approval Persistence And Creation

- [ ] 3.1 Add `approval-workflow-service` with injected clock, ID generation, workspace service, artifact metadata reader, and artifact readiness reader dependencies.
- [ ] 3.2 Implement project-local approval workspace preparation for active approval state, approval history, invalidation diagnostics, and generated project-relative references.
- [ ] 3.3 Implement approval creation for research brief, script, and storyboard stages that validates required fields and persists active approval records.
- [ ] 3.4 Ensure approval creation rejects unsupported stages, blocked/stale artifact readiness, stale artifact versions, and mismatched artifact hashes without mutating existing approval state.
- [ ] 3.5 Register successful approval references with the workspace manifest using the approved artifact ID, version, hash, approver, timestamp, and optional notes.

## 4. Freshness, Invalidation, And Unlocks

- [ ] 4.1 Implement approval reads that distinguish current, missing, stale, invalidated, and superseded approvals by recomputing freshness against current artifact metadata.
- [ ] 4.2 Implement stale approval warning results that include approved metadata, current metadata, affected stage, and human-readable recovery detail.
- [ ] 4.3 Implement explicit approval invalidation for accepted artifact changes, preserving history and routing downstream stale-stage updates through the workspace dependency map.
- [ ] 4.4 Implement request-regenerate supersession for research, script, and storyboard stages with the correct dependent approval and unlock consequences.
- [ ] 4.5 Implement stage unlock decision reads for script generation, storyboard planning/review, narration/subtitles, and render preparation.

## 5. Command Surface And Exports

- [ ] 5.1 Add `src/entrypoint/approval-command.ts` with scriptable commands for approve, read, invalidate, request-regenerate, stale-warnings, and unlock-decision operations.
- [ ] 5.2 Add public exports from `src/index.ts` for approval constants, types, service factory, and command entrypoint.
- [ ] 5.3 Add command tests covering recognized operations, missing command handling, invalid input handling, and structured command result codes.

## 6. Integration Verification

- [ ] 6.1 Add integration tests that approve current artifact metadata, then detect stale approvals after accepted artifact edits while rejected edits preserve approval state.
- [ ] 6.2 Add integration tests that request-regenerate flows supersede affected approvals and lock downstream stages until new current approvals are recorded.
- [ ] 6.3 Run `npm run build` and the focused `tests/07_approval-workflow` test suite, then run the full test suite if focused tests pass.
