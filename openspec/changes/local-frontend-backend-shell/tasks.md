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

- [x] 1.1 Add Fastify, Vite, React, React DOM, and the minimal TypeScript/test dependencies needed for the local shell.
- [x] 1.2 Add package scripts for backend development, frontend development, shell build, and shell smoke tests.
- [x] 1.3 Create backend, frontend, and shared route-contract module folders without changing existing service public APIs.
- [x] 1.4 Configure TypeScript/Vite test settings so existing Node service tests and new frontend tests can run without module-resolution conflicts.

## 2. Shared Contracts and Workflow Summaries

- [x] 2.1 Define shared project, provider, source, asset, artifact, approval, stage readiness, placeholder, and recovery DTO types.
- [x] 2.2 Define shared request body types for project creation, source recovery actions, asset upload metadata, artifact import/edit, approval, regeneration, and recovery choices.
- [x] 2.3 Implement a backend project summary adapter for project browser rows, selected project dashboard state, and last-valid-stage resume.
- [x] 2.4 Implement backend stage summary adapters that compose provider, source, artifact, approval, and handoff service outputs without owning persistence.
- [x] 2.5 Implement placeholder summary adapters for Narration/Subtitles, Render, and Outputs that return explicit readiness/unavailable states.

## 3. Backend Route Implementation

- [x] 3.1 Create the Fastify server factory with injectable service dependencies and a local-only startup entry point.
- [x] 3.2 Implement project routes for list, create, open/read dashboard state, switch selected project, and resume stage.
- [x] 3.3 Implement provider and stage-readiness read routes for dashboard and tab state.
- [x] 3.4 Implement source routes for issue listing, retry, remove, paste text, upload screenshot metadata, and continue-with-warning.
- [x] 3.5 Implement asset read/upload, artifact import/edit/stage-note, approval, and request-regenerate routes through existing services.
- [x] 3.6 Implement recovery routes and typed error responses for external changes, stale state, validation failures, and corrupted metadata.
<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–3 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 188 tests passing · build clean · branch: 08-local-frontend-backend-shell
**Build check:** npm run build
**Test directory:** tests/08_local-frontend-backend-shell/

**Decisions carried forward:**
- src/shared/shell-contracts.ts: `shellStageIds` full value set is `"sources"`, `"research_brief"`, `"script"`, `"storyboard"`, `"narration_subtitles"`, `"render"`, `"outputs"` — lines 15–24.
- src/shared/shell-contracts.ts: `reviewableArtifactStageIds` full value set is `"research_brief"`, `"script"`, `"storyboard"` — line 27.
- src/shared/shell-contracts.ts: `placeholderStageIds` full value set is `"narration_subtitles"`, `"render"`, `"outputs"` — line 30.
- src/shared/shell-contracts.ts: `placeholderReadinessStatuses` full value set is `"not-implemented"`, `"waiting-on-approved-artifact"`, `"preflight-unavailable"`, `"no-outputs-yet"` — lines 32–38.
- src/shared/shell-contracts.ts: `shellRecoveryKinds` full value set is `"external-change"`, `"stale-stage"`, `"validation-failure"`, `"corrupted-metadata"`, `"not-found"` — lines 40–47.
- src/shared/shell-contracts.ts: `shellRecoveryChoiceKinds` full value set is `"reload-project"`, `"use-latest"`, `"discard-local-state"`, `"import-backup"`, `"create-repaired-copy"`, `"continue-with-warning"` — lines 49–57.
- src/shared/shell-contracts.ts: approval requests require `stage`, `artifactVersion`, `artifactHash`, `approver`, optional `notes` — lines 417–429.
- src/backend/server.ts: public factory is `createLocalShellServer(dependencies, options)` and all domain services are injected through `LocalShellServerDependencies` — lines 36–75.
- src/backend/server.ts: registered API route literals include `/api/health`, `/api/projects`, `/api/providers`, `/api/projects/:projectId`, `/api/projects/:projectId/readiness`, `/api/projects/:projectId/sources/issues`, source action routes under `/api/projects/:projectId/sources/:sourceId/*`, asset routes under `/api/projects/:projectId/assets*`, artifact routes under `/api/projects/:projectId/artifacts/*`, `/api/projects/:projectId/approvals`, `/api/projects/:projectId/regenerate`, `/api/projects/:projectId/recovery`, `/api/projects/:projectId/select`, and `/api/projects/:projectId/resume` — lines 79–368.
- src/backend/workflow-summaries.ts: last-valid-stage resume considers only explicit workspace statuses `"ready"`, `"in-progress"`, and `"completed"`; missing future stages render as ready badges but do not become resume targets — lines 28–29 and 224–230.
- src/backend/workflow-summaries.ts: placeholder summaries currently return narration/subtitles waiting on storyboard approval, render preflight unavailable, and outputs no-outputs-yet — lines 83–108.
- package.json: shell script names are `dev:backend`, `dev:frontend`, `build:shell`, and `test:shell` — lines 10–18.
- vite.config.ts: frontend root is `src/frontend`, build output is `dist/frontend`, dev host is `127.0.0.1`, and dev port is `5173` — lines 9–19.
- src/backend/start.ts: backend startup defaults to host `127.0.0.1`, port `5174`, `VIDEO_CREATOR_WORKSPACE_ROOT`, `VIDEO_CREATOR_BACKEND_PORT`, and `VIDEO_CREATOR_BACKEND_HOST` — lines 10–30.

**Patterns established:**
- Frontend code should import DTO/request types from `src/shared/index.ts` and call backend route literals rather than reading project files directly.
- Backend route handlers return typed recovery-style `{ kind, message, choices }` responses for missing dependency/not-found surfaces instead of throwing.
- Backend routes translate shell request bodies into existing service method inputs; domain validation and persistence remain in existing services.
- Vitest uses projects: normal repo tests run in the `node` project; future `*.frontend.test.ts(x)` tests under `tests/08_local-frontend-backend-shell/` run in `jsdom`.

**Design divergence (if any):**
- design.md said stage-note routes go through existing services, implemented `/api/projects/:projectId/artifacts/stage-note` as a typed shell response because the current artifact service has no stage-note persistence method. Phase 2 UI may display/edit notes against this route shape, but durability needs a later service method or artifact edit mapping before treating notes as persisted.

**Next phase covers:** Sections 4–5 — Frontend App Shell and Frontend Workflow Tabs and Actions
**Resume:** Clear context → `/opsx:apply local-frontend-backend-shell`
<!-- END-PHASE-HANDOFF:1 -->

## 4. Frontend App Shell

- [x] 4.1 Create the Vite/React entry point, API client, and application state model for project selection and stage state.
- [x] 4.2 Build the first-screen project browser with create, select, reopen, loading, empty, and validation states.
- [x] 4.3 Build the project dashboard frame with project identity, provider summary, recovery banner area, and stage tab navigation.
- [x] 4.4 Implement last-valid-stage resume and project switching behavior so stale state from the previous project is cleared.
- [x] 4.5 Implement stage data loading, refresh, optimistic-disabled action states, and route error display for all tabs.

## 5. Frontend Workflow Tabs and Actions

- [x] 5.1 Build the Sources tab with source cards, issue cards, and retry/remove/paste-text/upload-screenshot/continue-with-warning actions.
- [x] 5.2 Build Research Brief, Script, and Storyboard tabs with artifact import validation display, active artifact rendering, inline editable fields, and stage notes.
- [x] 5.3 Build approval controls and request-regenerate controls that reflect approval readiness and handoff state.
- [x] 5.4 Build Narration/Subtitles, Render, and Outputs tabs as readiness placeholders backed by backend state.
- [x] 5.5 Add accessible labels, keyboard-reachable controls, and responsive layouts for project browser, tabs, issue cards, editors, and recovery choices.
<!-- PHASE-HANDOFF:2 -->
### ↳ Phase 2 Handoff — Sections 4–5 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 197 tests passing · build clean · branch: 08-local-frontend-backend-shell
**Build check:** npm run build
**Test directory:** tests/08_local-frontend-backend-shell/

**Decisions carried forward:**
- src/frontend/app-state.ts: `ShellActionKey` full value set is `"project-list"`, `"project-create"`, `"project-open"`, `"stage-action"` — line 9.
- src/frontend/app-state.ts: `ShellAppAction` full value set is `"load-projects-start"`, `"load-projects-success"`, `"route-error"`, `"create-project-start"`, `"open-project-start"`, `"open-project-success"`, `"project-created"`, `"return-to-browser"`, `"select-stage"`, `"set-recovery"`, `"stage-action-start"`, `"stage-load-success"`, `"stage-action-complete"` — lines 30–43.
- src/frontend/api-client.ts: public API client is `ShellApiClient`; route methods and literals are defined in `createShellApiClient`, including `/api/projects`, `/api/projects/:projectId`, `/api/projects/:projectId/readiness`, `/api/projects/:projectId/sources/issues`, source action routes, `/api/projects/:projectId/artifacts/active`, artifact import/edit/stage-note routes, approvals, regenerate, and recovery — lines 33–74 and 95–142.
- src/frontend/App.tsx: stage content is selected by `stageId`: `"sources"` renders `SourcesTab`, `reviewableArtifactStageIds` render `ArtifactTab`, and `placeholderStageIds` render `PlaceholderTab` — lines 274–285.
- src/frontend/App.tsx: selected-stage data loads through `loadStageData`; `"sources"` calls `readSourceIssues`, reviewable artifact stages call `readActiveArtifacts`, and every other stage calls `readReadiness` — lines 813–823.
- src/frontend/App.tsx: stage route payloads are accepted as `unknown` and narrowed by local guards for `sources`, `artifacts`, `approvals`, `handoffs`, and `placeholders`; Phase 3 should extend those guards rather than assuming raw service shapes in components — lines 421–427, 656–718, and 765–806.
- src/frontend/App.tsx: approval UI sends `approver: "local-operator"` and regeneration UI sends `requestedBy: "local-operator"` — lines 533–551.
- src/frontend/main.tsx: browser mount expects DOM id `"root"` and wires `App` with `createShellApiClient()` plus `styles.css` — lines 8–20.
- src/frontend/index.ts: frontend public module exports `api-client`, `app-state`, and `App` — lines 6–8.
- package.json: React type packages are now dev dependencies `@types/react` and `@types/react-dom` — lines 20–31.
- tsconfig.json: frontend compilation depends on DOM libs `"DOM"` and `"DOM.Iterable"` — line 4.

**Patterns established:**
- Frontend tests inject `ShellApiClient` into `App` and assert through visible roles/labels; continue this seam for Phase 3 recovery and verification tests.
- Frontend state uses reducer events and `pendingActions` for optimistic-disabled controls; route failures are surfaced through `routeError` alerts instead of throwing from components.
- Source and artifact tab actions call backend routes through `ShellApiClient`; components do not read project files or call domain services directly.
- Responsive/accessibility styling is centralized in `src/frontend/styles.css`; controls should remain native buttons/inputs/textareas with visible labels.

**Design divergence (if any):**
- design.md said shared route contracts over ad hoc fetch shapes; implemented stage payload rendering with guarded `unknown` payloads because Phase 1 backend routes still return a mix of shell DTOs and existing service payloads. Phase 3 should either tighten backend DTOs or keep extending the guards in `App.tsx`.
- design.md said stage-note routes go through existing services; UI calls `/api/projects/:projectId/artifacts/stage-note`, but Phase 1 already documented that this route is typed shell state and not durable artifact-service persistence yet.
- design.md said creating a project opens the dashboard; because `POST /api/projects` returns only `{ project }`, `App.tsx` constructs a lightweight dashboard with empty providers/readiness for newly created projects until later route refresh work is added.

**Next phase covers:** Sections 6–7 — Recovery and Integration Polish; Smoke Tests and Verification
**Resume:** Clear context → `/opsx:apply local-frontend-backend-shell`
<!-- END-PHASE-HANDOFF:2 -->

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
