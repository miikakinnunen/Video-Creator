<!-- PHASE-PLAN sections=5 tasks=24 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Artifact Review Backend Read Model (Sections 1–2 · medium · 10 tasks)
  · Section 1: Backend Artifact Review Read Model (6 tasks, medium)
  · Section 2: Approval And Handoff Composition (4 tasks, medium)

Phase 2 — Frontend Review And Narration UX (Sections 3–5 · medium · 14 tasks)
  · Section 3: Frontend Artifact Review Visibility (6 tasks, medium)
  · Section 4: Narration Preview Blocked-State UX (4 tasks, medium)
  · Section 5: Verification (4 tasks, light)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion. The frontend and narration work consume the backend shell read-model decisions, so the backend adapter and approval composition form the clean handoff point.

Why not an even split:
- Splitting after Section 2 keeps the domain-to-shell adapter coherent before the browser consumes it; moving narration earlier would mix two route families before the artifact review contract is stable.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Track this change's runtime wiring, external dependencies, configuration
> obligations, and links to project-level PIL records.

#### ICL-1: Artifact review route adapts active artifact sets into shell-visible review state

Status: Closed
Project row: PIL-4
Source: Proposal/design/specs for `surface-artifact-review-shell`
Needed by: Browser review and approval of imported Research Brief, Script, and Storyboard artifacts
Required closure:
- Implement and verify the active artifact shell read model containing artifact summaries, approval summaries, and handoff summaries.
Verification:
- Backend route tests and frontend workflow tests show imported artifact content visible and approvable from Research Brief, Script, and Storyboard tabs.
- Phase 1 backend evidence: `npm test -- tests/12_surface-artifact-review-shell/active-artifact-route.test.ts` (7 tests passed), `npm test` (289 tests passed), and `npm run build` passed.
- Phase 2 frontend evidence: `npm test -- tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx` (4 tests passed); the artifact scenarios verify all three review tabs, backend-supplied edit coordinates, and import feedback during refresh.
- Final gate: `npm test` (112 files, 294 tests passed) and `npm run build` passed; startup audit confirmed `createLocalShellServerDependencies` injects the real artifact service, and disposable runtime smoke reached `GET /artifacts/active` with HTTP 200.

#### ICL-2: Narration preview reads surface blocked workflow state without transport failure

Status: Closed
Project row: PIL-5
Source: Proposal/design/specs for `surface-artifact-review-shell`
Needed by: Operator progression from approved Script to narration generation
Required closure:
- Implement and verify HTTP 200 blocked preview payloads for expected narration preview read states while preserving HTTP 409 for blocked mutating narration operations.
Verification:
- Backend route tests and frontend workflow tests show missing narration audio rendered inside the Narration/Subtitles tab without a Shell API failure.
- Phase 2 backend evidence: `npm test -- tests/12_surface-artifact-review-shell/narration-preview-route.test.ts` (1 test passed) verifies missing audio returns a blocked payload with HTTP 200.
- Phase 2 frontend evidence: `npm test -- tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx` (4 tests passed); the narration scenarios verify missing-audio guidance renders as tab content without a route alert and missing script approval remains visible after blocked generation.
- Approval-guard evidence: `npm test -- tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx tests/09_narration-subtitle-pipeline/narration-service-generation.test.ts` (7 tests passed).
- Final gate: `npm test` (112 files, 294 tests passed) and `npm run build` passed; disposable runtime smoke through the real startup graph returned HTTP 200 with `status: blocked` and `code: missing-audio` from `GET /narration/preview`.

#### ICL-3: Agent handoff task creation, discovery, status, and result import remain outside the manual artifact workflow

Status: Deferred
Project row: PIL-6
Source: `planning/issues/2026-07-08-handoff-workflow-issues.md` and apply clarification for `surface-artifact-review-shell`
Needed by: Future `wire-agent-handoff-local-shell` change described in `planning/issues/2026-07-08-handoff-workflow-issues.md`
Required closure:
- Construct and inject the agent handoff service, add task creation/discovery/status/import routes, and connect the source-to-artifact workflow to a canonical artifact-set handoff request.
- Until that change, keep manual JSON import as the supported workflow and return an empty `handoffs` collection without implying that an agent task was created.
Verification:
- `npm test -- tests/12_surface-artifact-review-shell/active-artifact-route.test.ts` verifies the manual active-artifact read model returns `handoffs: []` as a readable no-handoff state.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Backend Artifact Review Read Model

- [x] 1.1 Add backend route coverage proving `GET /api/projects/:projectId/artifacts/active` returns `artifacts`, `approvals`, and `handoffs` for a valid active artifact set.
- [x] 1.2 Create a shell artifact review adapter that converts `loadActiveArtifactSet` results into Research Brief, Script, and Storyboard `ShellArtifactSummaryDto` entries.
- [x] 1.3 Map research brief summaries to editable `research_summary` fields with stable labels and edit paths accepted by the artifact service.
- [x] 1.4 Map script sections to editable `script_section_text` fields for all required explainer sections.
- [x] 1.5 Map storyboard scenes to editable `storyboard_scene_field` fields for supported scene text fields.
- [x] 1.6 Include artifact version/hash metadata and stage-specific validation/review issues in each artifact summary.

## 2. Approval And Handoff Composition

- [x] 2.1 Add backend route coverage proving ready imported artifacts expose approval summaries that allow Research Brief, Script, and Storyboard approval.
- [x] 2.2 Compose approval reads for `research_brief`, `script`, and `storyboard` into the active artifact read model.
- [x] 2.3 Compute `canApprove` from artifact readiness plus current approval state so missing/stale approvals can be recorded from review tabs.
- [x] 2.4 Preserve the active artifact response contract with an empty `handoffs` collection for the supported manual-import workflow; defer task discovery and pending-status summaries to `wire-agent-handoff-local-shell`.

<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 289 tests passing · build clean · branch: surface-artifact-review-shell
**Build check:** `npm run build`
**Test directory:** tests/12_surface-artifact-review-shell/

**Decisions carried forward:**
- `src/shared/shell-contracts.ts` `ShellArtifactSummaryDto`: active summaries may carry `artifactVersion` and the stage-specific `artifactHash` used by approval requests.
- `src/backend/workflow-summaries.ts` `createShellArtifactReviewSummaries`: editable paths are the backend contract—research uses `<summaryId>`, script uses `<section kind>`, and storyboard uses `<sceneId>.<visualDescription|narration|onScreenText|notes>`.
- `src/backend/workflow-summaries.ts` `createShellApprovalSummaries`: `canApprove` is true only when artifact readiness is `ready` and approval status is not `current`.
- `src/backend/server.ts` `GET /api/projects/:projectId/artifacts/active`: returns all three artifact and approval summaries; the supported manual-import workflow returns `handoffs: []`.
- `planning/issues/2026-07-08-handoff-workflow-issues.md`: agent task creation/discovery/status/result import belongs to future `wire-agent-handoff-local-shell`, not this change.

**Patterns established:**
- Phase 2 frontend editors must submit the backend-supplied `stageId`, `path`, `kind`, and `value` verbatim instead of reconstructing edit paths.
- Phase 2 must treat an empty `handoffs` collection as normal manual-workflow state and must not imply that regeneration started an agent task.

**Design divergence (if any):**
- Original design mentioned missing/pending handoff summaries; implementation returns an empty collection because the supported manual `video-script` skill workflow creates no handoff task. Pending-status support is explicitly Deferred to `wire-agent-handoff-local-shell` in PIL-6/ICL-3.

**Next phase covers:** Sections 3–5 — Frontend Artifact Review Visibility, Narration Preview Blocked-State UX, and Verification
**Integration closure status:** project 3 closed / 1 open / 1 in progress / 1 deferred; change 0 closed / 1 open / 1 in progress / 1 deferred. High-risk carried work: PIL-4/ICL-1 In progress for frontend reachability; PIL-5/ICL-2 Open for narration preview. PIL-6/ICL-3 Deferred to future `wire-agent-handoff-local-shell` with verified `handoffs: []` behavior.
**Focused checks for next phase:**
- `npm test -- tests/12_surface-artifact-review-shell/active-artifact-route.test.ts`
- `npm test -- tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx`
**Resume:** Clear context → `/opsx:apply surface-artifact-review-shell`
<!-- END-PHASE-HANDOFF:1 -->

## 3. Frontend Artifact Review Visibility

- [x] 3.1 Add frontend smoke coverage proving imported artifact content is visible on Research Brief, Script, and Storyboard tabs after active artifact state loads.
- [x] 3.2 Render research brief summary editors from backend `editableFields`.
- [x] 3.3 Render script section editors from backend `editableFields`.
- [x] 3.4 Render storyboard scene field editors from backend `editableFields`.
- [x] 3.5 Keep successful import feedback visible while refreshed artifact review state loads.
- [x] 3.6 Verify inline edits still call the existing artifact edit route with the stage, path, kind, and value supplied by the read model.

## 4. Narration Preview Blocked-State UX

- [x] 4.1 Add backend route coverage proving `GET /api/projects/:projectId/narration/preview` returns HTTP 200 with a blocked payload for missing audio preview state.
- [x] 4.2 Keep mutating narration routes returning blocked operations as HTTP 409.
- [x] 4.3 Add frontend smoke coverage proving the Narration/Subtitles tab renders missing-audio preview guidance inside the tab instead of a shell API failure.
- [x] 4.4 Verify narration generation still remains blocked without current script approval and surfaces the existing missing-approval guidance.

## 5. Verification

- [x] 5.1 Run focused backend shell route tests for artifact review and narration preview.
- [x] 5.2 Run focused frontend shell workflow tests for artifact review tabs and narration blocked preview.
- [x] 5.3 Run `npm run build`.
- [x] 5.4 Run the combined local shell test suite or document any unrelated failures.
