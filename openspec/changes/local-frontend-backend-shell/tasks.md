<!-- PHASE-PLAN sections=7 tasks=33 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Backend foundation (Sections 1–3 · heavy · 15 tasks)
  · Section 1: Project Setup and Module Boundaries (4 tasks, medium)
  · Section 2: Shared Contracts and Workflow Summaries (5 tasks, heavy)
  · Section 3: Backend Route Implementation (6 tasks, heavy)

Phase 2 — Frontend operator workflow (Sections 4–5 · heavy · 10 tasks)
  · Section 4: Frontend App Shell (5 tasks, heavy)
  · Section 5: Frontend Workflow Tabs and Actions (5 tasks, heavy)

Phase 3 — Recovery and verification (Sections 6–7 · medium · 8 tasks)
  · Section 6: Recovery and Integration Polish (4 tasks, medium)
  · Section 7: Smoke Tests and Verification (4 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion; the frontend consumes the shared contracts and backend summaries from Phase 1, and a handoff can cleanly capture route shapes and any dependency/config decisions.
- Phase 2 → Phase 3: Weak cohesion; recovery polish and smoke verification exercise the completed backend/frontend surface and are best handled after visible workflows exist.

Why not an even split:
- Splitting evenly would separate backend contracts from route implementation or separate frontend shell state from its workflow tabs, both of which are more cohesive than the final recovery and verification pass.
<!-- END-PHASE-PLAN -->

## 1. Project Setup and Module Boundaries

- [ ] 1.1 Add Fastify, Vite, React, React DOM, and the minimal TypeScript/test dependencies needed for the local shell.
- [ ] 1.2 Add package scripts for backend development, frontend development, shell build, and shell smoke tests.
- [ ] 1.3 Create backend, frontend, and shared route-contract module folders without changing existing service public APIs.
- [ ] 1.4 Configure TypeScript/Vite test settings so existing Node service tests and new frontend tests can run without module-resolution conflicts.

## 2. Shared Contracts and Workflow Summaries

- [ ] 2.1 Define shared project, provider, source, asset, artifact, approval, stage readiness, placeholder, and recovery DTO types.
- [ ] 2.2 Define shared request body types for project creation, source recovery actions, asset upload metadata, artifact import/edit, approval, regeneration, and recovery choices.
- [ ] 2.3 Implement a backend project summary adapter for project browser rows, selected project dashboard state, and last-valid-stage resume.
- [ ] 2.4 Implement backend stage summary adapters that compose provider, source, artifact, approval, and handoff service outputs without owning persistence.
- [ ] 2.5 Implement placeholder summary adapters for Narration/Subtitles, Render, and Outputs that return explicit readiness/unavailable states.

## 3. Backend Route Implementation

- [ ] 3.1 Create the Fastify server factory with injectable service dependencies and a local-only startup entry point.
- [ ] 3.2 Implement project routes for list, create, open/read dashboard state, switch selected project, and resume stage.
- [ ] 3.3 Implement provider and stage-readiness read routes for dashboard and tab state.
- [ ] 3.4 Implement source routes for issue listing, retry, remove, paste text, upload screenshot metadata, and continue-with-warning.
- [ ] 3.5 Implement asset read/upload, artifact import/edit/stage-note, approval, and request-regenerate routes through existing services.
- [ ] 3.6 Implement recovery routes and typed error responses for external changes, stale state, validation failures, and corrupted metadata.

## 4. Frontend App Shell

- [ ] 4.1 Create the Vite/React entry point, API client, and application state model for project selection and stage state.
- [ ] 4.2 Build the first-screen project browser with create, select, reopen, loading, empty, and validation states.
- [ ] 4.3 Build the project dashboard frame with project identity, provider summary, recovery banner area, and stage tab navigation.
- [ ] 4.4 Implement last-valid-stage resume and project switching behavior so stale state from the previous project is cleared.
- [ ] 4.5 Implement stage data loading, refresh, optimistic-disabled action states, and route error display for all tabs.

## 5. Frontend Workflow Tabs and Actions

- [ ] 5.1 Build the Sources tab with source cards, issue cards, and retry/remove/paste-text/upload-screenshot/continue-with-warning actions.
- [ ] 5.2 Build Research Brief, Script, and Storyboard tabs with artifact import validation display, active artifact rendering, inline editable fields, and stage notes.
- [ ] 5.3 Build approval controls and request-regenerate controls that reflect approval readiness and handoff state.
- [ ] 5.4 Build Narration/Subtitles, Render, and Outputs tabs as readiness placeholders backed by backend state.
- [ ] 5.5 Add accessible labels, keyboard-reachable controls, and responsive layouts for project browser, tabs, issue cards, editors, and recovery choices.

## 6. Recovery and Integration Polish

- [ ] 6.1 Surface external change and stale-stage warnings before affected actions and require explicit recovery choices.
- [ ] 6.2 Surface corrupted metadata and validation failure states with guided choices returned by backend routes.
- [ ] 6.3 Ensure artifact edits, source recovery actions, approvals, and regeneration requests refresh all affected stage summaries.
- [ ] 6.4 Verify the shell does not perform real TTS, subtitle generation, rendering, FFmpeg execution, output publishing, thumbnails, analytics, or timeline editing.

## 7. Smoke Tests and Verification

- [ ] 7.1 Add backend route smoke tests for project list/create/open/switch/resume, provider reads, and stage readiness.
- [ ] 7.2 Add backend route smoke tests for source issue actions, artifact import/edit validation, approval/regeneration, and recovery responses.
- [ ] 7.3 Add frontend workflow smoke tests for project browser selection, project switching, stage tab navigation, provider display, source issue cards, artifact editing/import validation, approval state, regeneration state, and recovery display.
- [ ] 7.4 Run build and smoke test commands, then fix failures without weakening existing service coverage.
