<!-- PHASE-PLAN sections=5 tasks=21 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Safe Task Identity (Section 1 · heavy · 4 tasks)
  · Section 1: Collision-Safe Handoff Creation (4 tasks, heavy)

Phase 2 — Durable Discovery Boundary (Section 2 · heavy · 4 tasks)
  · Section 2: Durable Handoff Discovery (4 tasks, heavy)

Phase 3 — Aggregate and HTTP Reachability (Section 3 · heavy · 5 tasks)
  · Section 3: Production Aggregate and API Selection (5 tasks, heavy)

Phase 4 — Operator Selection State (Section 4 · heavy · 4 tasks)
  · Section 4: URL-Backed Operator Selection (4 tasks, heavy)

Phase 5 — Recovery Feedback and Closure (Section 5 · heavy · 4 tasks)
  · Section 5: Selected-Task Mutation Feedback and Final Gates (4 tasks, heavy)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion; discovery depends on durable task identity, but collision-safe creation has a complete byte-preservation gate before the read model expands.
- Phase 2 → Phase 3: Strong producer/consumer cohesion with a valuable public-boundary handoff; the handoff list contract and command tests freeze decisions before shell composition begins.
- Phase 3 → Phase 4: Moderate cohesion; typed aggregate/route/client behavior is a stable backend gate before browser navigation and accessibility state are introduced.
- Phase 4 → Phase 5: Strong UI cohesion, split because durable navigation/selection is independently testable and mutation recovery adds a second heavy state-and-error behavior family.

Why not an even split:
- Work follows five vertical behavior seams rather than equal task counts, keeping every apply phase to one heavy implementation concern and giving each fresh session concrete tests, contracts, and decisions to inherit.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Track this change's runtime wiring, external dependencies, configuration
> obligations, and links to project-level PIL records.

#### ICL-1: Durable render-package handoff selection must be reachable through the default local shell

Status: Closed
Project row: PIL-17
Source: Proposal, design Decisions 2–5, and dependency-surface audit reopening prior reachability closure
Needed by: —
Required closure:
- Wire collision-safe handoff creation and validated list operations through public exports, command coverage, default startup, production facade, shared DTOs, Fastify routes, API client, and the Render/Outputs UI.
- Prove explicit and recommended selection survive project-scoped refresh/reload, and structured failed import remains visible for the same selected task without discarding prior package evidence.
- Keep the separately deferred research/script/storyboard local-shell workflow in PIL-6 honest and unchanged.
Verification:
- Focused agent-handoff, production-workflow, backend route/client, frontend navigation/recovery, and restart smoke tests plus full tests, TypeScript build, and `git diff --check`
- Phase 1 task 1.3: `npm test -- tests/05_agent-skill-handoff tests/19_fix-render-package-handoff-selection` passed 16 files / 25 tests; `npm run build` passed.
- Phase 1 gate: `npm test` passed 225 files / 746 tests with 2 opt-in real-environment smokes skipped; `npm run build` and `git diff --check` passed.
- Phase 2 focused gate: `npm test -- tests/05_agent-skill-handoff tests/19_fix-render-package-handoff-selection` passed 17 files / 28 tests; `npm run build` and `git diff --check` passed.
- Phase 2 gate: `npm test` passed 226 files / 749 tests with 2 opt-in real-environment smokes skipped; `npm run build` and `git diff --check` passed. Boundary discovery is complete; Phase 3 owns aggregate/API/startup consumption and Phases 4–5 own durable operator selection and recovery reachability.
- Phase 3 focused gate: 4 production-workflow facade/route/client/startup files passed 19 tests; the full gate passed 227 files / 755 tests with 2 opt-in real-environment smokes skipped, plus `npm run build` and `git diff --check`. Aggregate/API/startup consumption is complete; Phases 4–5 own URL-backed operator selection and persistent exact-task mutation recovery.
- Phase 4 focused gate: 4 app-state/navigation/package-workflow/shell files passed 37 tests; the full gate passed 229 files / 763 tests with 2 opt-in real-environment smokes skipped, plus `npm run build` and `git diff --check`. URL-backed selection, recommendation adoption, project switching, Render/Outputs refreshes, and the accessible selector are complete; Phase 5 owns persistent exact-task mutation feedback and final closure.
- Phase 5 focused gate: `npm test -- tests/05_agent-skill-handoff tests/18_surface-production-workflow-and-quality tests/19_fix-render-package-handoff-selection` passed 54 files / 173 tests with one opt-in real-local smoke skipped. Restart HTTP and mounted-App smokes prove durable discovery, earlier-task reopening beside a newer failed task, persistent structured feedback, successful same-task retry, prior evidence preservation, and no replacement request.
- Final gate: `npm test` passed 231 files / 767 tests with 2 opt-in real-environment smokes skipped; `npm run build` and `git diff --check` passed. Whole-change startup, route/client, command/export, URL/UI, dependency, configuration, and public-surface audits were clean; PIL-17 is Closed and archived.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Collision-Safe Handoff Creation

- [x] 1.1 Add RED service/startup tests proving restart-local and concurrent candidate ID collisions cannot alter existing request, status, result, attempt, or version bytes
- [x] 1.2 Add typed collision/exhaustion contracts and deterministic fixtures for bounded unique task reservation
- [x] 1.3 Implement exclusive task identity reservation and bounded retry in handoff creation while preserving existing validation, registration, and dependency-failure behavior
- [x] 1.4 Run the focused agent-handoff collision/preservation suite and TypeScript build gate

<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–1 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 746 tests passing · build clean · branch: fix-render-package-handoff-selection
**Build check:** `npm run build`
**Test directory:** tests/19_fix-render-package-handoff-selection/

**Decisions carried forward:**
- `src/agent-handoff/agent-skill-handoff-service.ts` / `AgentSkillHandoffDependencies.taskIdentityReservationAttempts`: creation tries at most the injected positive test bound or the service default of 100 candidates.
- `CreateAgentHandoffTaskResult`: bounded collisions return `{ status: "collision-exhausted", attempts }`; reservation I/O failures return `{ status: "dependency-failed", dependency: "taskIdentity.reserve", message }`.
- `createTaskRequest`: task directories under `agent-handoff/tasks/<taskId>` are reserved by exclusive directory creation before any artifact write; only `EEXIST` retries and pre-existing bytes are never mutated.
- `src/backend/start.ts` continues using restart-local `local-shell-N` candidates; collision safety belongs to the handoff service and requires no startup allocator migration.

**Patterns established:**
- Keep task layout private to the handoff domain, preserve independently valid task bytes, and return typed partial/dependency state rather than exposing filesystem errors or paths.
- Read-only discovery in Phase 2 must not call `ensureTaskWorkspace`, because that boundary intentionally creates storage and registers artifacts.

**Approved contract sketches used by later phases:**
- The public service and root export preserve `createTaskRequest` while exposing typed collision/exhaustion results; Phase 2 extends this same service/root-export surface with filtered list input, summaries, per-task issues, and a list result.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 2–2 — Durable Handoff Discovery
**Focused checks for next phase:**
- `npm test -- tests/05_agent-skill-handoff tests/19_fix-render-package-handoff-selection` — verifies the complete handoff service plus collision contracts and preservation behavior.
- `npm run build` — verifies public service/root-export type completeness.
**Integration closure status:** Project index: 18 Closed, 1 In progress, 1 Deferred; change-local: 1 In progress. High-risk `PIL-17` / `ICL-1` carries to Phase 2 discovery and Phases 3–5 reachability. Deferred `PIL-6` remains owned by the future `wire-agent-handoff-local-shell` change and is unchanged.
**Resume:** Clear context → `/opsx:apply fix-render-package-handoff-selection`
<!-- END-PHASE-HANDOFF:1 -->

## 2. Durable Handoff Discovery

- [x] 2.1 Add public handoff task summary, per-task discovery issue, filtered list input/result, service method, command operation, and root export contracts
- [x] 2.2 Add RED service and command tests for render-package filtering, restart discovery, deterministic ordering, missing projects, and partial results with invalid task metadata
- [x] 2.3 Implement domain-owned task enumeration and independent request/status/result validation without exposing private paths or creating storage during reads
- [x] 2.4 Run the complete agent-handoff suite and TypeScript build gate

<!-- PHASE-HANDOFF:2 -->
### ↳ Phase 2 Handoff — Sections 2–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 749 tests passing · build clean · branch: fix-render-package-handoff-selection
**Build check:** `npm run build`
**Test directory:** tests/19_fix-render-package-handoff-selection/

**Decisions carried forward:**
- `src/agent-handoff/agent-skill-handoff-service.ts` / `AgentHandoffTaskSummary`: summaries expose `taskId`, `taskKind`, `targetSkill`, `createdAt`, `updatedAt`, optional `taskStatus`, combined `validation`, and `resultAvailable` without storage paths.
- `ListAgentHandoffTasksResult`: successful discovery uses `status: "listed"`; per-task artifacts are exactly `request | status | result`, issue codes are exactly `missing | invalid | unreadable`, and collection read failure uses dependency `taskDiscovery.read`.
- `listTasks`: valid requests remain summarized when status or result metadata is damaged; invalid requests yield issues without an untrustworthy summary; ordering is descending `updatedAt`, then descending `createdAt`, then ascending `taskId`.
- `src/entrypoint/agent-handoff-command.ts`: the public operation is `command: "list-tasks"` and its result code is `agent-handoff-tasks-listed`.

**Patterns established:**
- Handoff discovery loads the project and reads the domain-owned `agent-handoff/tasks` collection directly; it never calls `ensureTaskWorkspace`, creates storage, exposes private paths, or aborts valid siblings for one damaged task.
- Request, status, and result artifacts are validated independently through the existing public validators, and task identity must match the durable directory entry.

**Approved contract sketches used by later phases:**
- `AgentSkillHandoffService.listTasks(ListAgentHandoffTasksInput): Promise<ListAgentHandoffTasksResult>` and the root-exported summary/issue types are the Phase 3 producer boundary for `packageHandoffs` aggregate composition and API contracts.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 3–3 — Production Aggregate and API Selection
**Focused checks for next phase:**
- `npm test -- tests/05_agent-skill-handoff tests/19_fix-render-package-handoff-selection` — verifies collision-safe creation plus the complete durable discovery service/command boundary.
- `npm run build` — verifies handoff, production workflow, shared DTO, route, and client type completeness as Phase 3 consumes the new contracts.
**Integration closure status:** Project index: 18 Closed, 1 In progress, 1 Deferred; change-local: 1 In progress. High-risk `PIL-17` / `ICL-1` carries to Phase 3 aggregate/API/startup consumption and Phases 4–5 UI selection/recovery. Deferred `PIL-6` remains owned by the future `wire-agent-handoff-local-shell` change and is unchanged. Dependency-surface audit found no declared blockers; Phase 2 introduced no external configuration or package dependency.
**Resume:** Clear context → `/opsx:apply fix-render-package-handoff-selection`
<!-- END-PHASE-HANDOFF:2 -->

## 3. Production Aggregate and API Selection

- [x] 3.1 Extend production workflow and shared shell contracts with a partially available render-package handoff collection, selected task identity, and explicit/recommended selection state
- [x] 3.2 Add RED facade tests for explicit selection, newest-valid-non-imported recommendation, imported fallback, invalid-entry exclusion, not-found selection, and readable sibling preservation
- [x] 3.3 Implement aggregate discovery/selection composition while retaining the existing selected `packageHandoff` resource and exact mutation delegation
- [x] 3.4 Add route, API-client, default-startup wiring, and contract tests for listing/selected-task reads without changing domain-invalid HTTP response semantics
- [x] 3.5 Run production-workflow facade/route/client suites and the TypeScript build gate

<!-- PHASE-HANDOFF:3 -->
### ↳ Phase 3 Handoff — Sections 3–3 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 755 tests passing · build clean · branch: fix-render-package-handoff-selection
**Build check:** `npm run build`
**Test directory:** tests/19_fix-render-package-handoff-selection/

**Decisions carried forward:**
- `src/production-workflow/production-workflow-service.ts` / `ProductionPackageHandoffCollection`: `packageHandoffs` contains validated summaries, detailed discovery issues, and a discriminated `selection` whose states are exactly `none | explicit | recommended`; selected states carry `taskId`.
- `createProductionWorkflowService.read`: explicit `packageTaskId` is authoritative; otherwise the facade recommends the first discovery-ordered task with `resultAvailable: false`, falling back to the first valid task.
- `packageHandoff` remains the selected task-status resource; an explicit ID absent from a successfully discovered collection returns issue code `package-handoff-task-not-found` without reading or creating a replacement task.
- Partial discovery issues return `packageHandoffs.state: "blocked"` with the readable collection in `value`; package preview, readiness, approval, render, and quality siblings remain independent.

**Patterns established:**
- Treat `packageHandoffs` as the collection/selection resource and `packageHandoff` as the exact selected-task status resource; retain exact mutation delegation and never infer task identity inside mutation methods.
- Preserve explicit selected-task reads when collection discovery itself is unavailable, but reject an explicit ID when a successfully read collection proves it is absent.

**Approved contract sketches used by later phases:**
- `ProductionPackageHandoffSelection`, `ProductionPackageHandoffCollection`, `ProductionWorkflowReadModel.packageHandoffs`, and their shared-shell aliases are root/shared exports for Phase 4 navigation and selector state.
- The existing client boundary remains `readProductionWorkflow(projectId, packageTaskId?)`; the URL query key is exactly `packageTaskId`, and omission requests recommendation while presence requests explicit selection.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 4–4 — URL-Backed Operator Selection
**Focused checks for next phase:**
- `npm test -- tests/19_fix-render-package-handoff-selection/production-workflow-handoff-selection.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx` — verifies the aggregate selection contract plus the Render workflow and top-level shell navigation surfaces Phase 4 will extend.
- `npm run build` — verifies shared DTO, API-client, reducer, and React prop completeness.
**Integration closure status:** Project index: 18 Closed, 1 In progress, 1 Deferred; change-local: 1 In progress. High-risk `PIL-17` / `ICL-1` now has aggregate/API/default-startup evidence and carries to Phase 4 URL/UI selection plus Phase 5 mutation recovery. Deferred `PIL-6` remains owned by the future `wire-agent-handoff-local-shell` change and is unchanged. Dependency/configuration resweep found no declared blockers, new packages, services, environment variables, credentials, tools, ports, or configuration keys.
**Resume:** Clear context → `/opsx:apply fix-render-package-handoff-selection`
<!-- END-PHASE-HANDOFF:3 -->

## 4. URL-Backed Operator Selection

- [x] 4.1 Add RED reducer/navigation tests for reading, adopting, replacing, and clearing project-scoped `packageTaskId` URL state across stage actions, project switches, remounts, and browser reloads
- [x] 4.2 Add RED frontend tests for rendering all valid render-package task summaries, explicit selection, recommended default adoption, invalid-task diagnostics, and missing explicit selection
- [x] 4.3 Lift selected task ownership to the shell, synchronize it with the URL, pass it through every Render/Outputs aggregate refresh, and implement the accessible handoff selector without implicit request creation
- [x] 4.4 Run focused app-state, frontend package-workflow, project-switch, and browser-restoration tests plus the TypeScript build gate

<!-- PHASE-HANDOFF:4 -->
### ↳ Phase 4 Handoff — Sections 4–4 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 763 tests passing · build clean · branch: fix-render-package-handoff-selection
**Build check:** `npm run build`
**Test directory:** tests/19_fix-render-package-handoff-selection/

**Decisions carried forward:**
- `src/frontend/app-state.ts` / `ShellAppState.packageTaskSelection`: selected task identity is stored as the exact `{ projectId, taskId }` pair and is cleared by project-open and return-to-browser transitions.
- `src/frontend/App.tsx`: the URL query key is exactly `packageTaskId`; explicit selector changes use browser history navigation, while aggregate recommendations adopt with replacement navigation and never create a request.
- `src/frontend/App.tsx` / `loadStageData`: every Render and Outputs aggregate read accepts and forwards the shell-owned selected task ID to `readProductionWorkflow(projectId, packageTaskId)`.
- `src/frontend/App.tsx` / `ProductionPackageWorkflow`: the handoff selector is controlled by shell selection when the validated collection exists; a partial legacy aggregate without the collection retains its backend-selected `packageHandoff` fallback.

**Patterns established:**
- Keep mutation status, import, rerun, and recovery refreshes bound to the shell-owned project/task pair; preserve the URL selection and independently readable package/render/quality siblings across structured domain failures.
- Treat automatic recommendation as replace-navigation and explicit operator choice as authoritative navigation; neither path may invoke request creation.

**Approved contract sketches used by later phases:**
- `ShellAppState.packageTaskSelection`, the `select-package-task` reducer action, the exact `packageTaskId` URL key, and the controlled `selectedTaskId`/`onSelectTask` package-workflow seam are the Phase 5 ownership boundary for persistent mutation feedback and exact-task recovery.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 5–5 — Selected-Task Mutation Feedback and Final Gates
**Focused checks for next phase:**
- `npm test -- tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx` — verifies shell-owned URL selection, selector behavior, package actions, project switching, and browser restoration before recovery feedback changes.
- `npm run build` — verifies reducer, React prop, shared DTO, and API-client type completeness.
**Integration closure status:** Project index: 18 Closed, 1 In progress, 1 Deferred; change-local: 1 In progress. High-risk `PIL-17` / `ICL-1` now has URL/UI selection reachability evidence and carries only persistent exact-task mutation recovery plus final gates to Phase 5. Deferred `PIL-6` remains owned by the future `wire-agent-handoff-local-shell` change and is unchanged. Dependency/configuration resweep found no declared blockers, new packages, services, environment variables, credentials, tools, ports, or configuration keys.
**Resume:** Clear context → `/opsx:apply fix-render-package-handoff-selection`
<!-- END-PHASE-HANDOFF:4 -->

## 5. Selected-Task Mutation Feedback and Final Gates

- [x] 5.1 Add RED frontend tests proving resolved `invalid` and `recovery-required` import bodies remain visible, preserve prior package evidence, fetch exact-task rerun guidance, and refresh without losing selection
- [x] 5.2 Implement persistent project-scoped mutation feedback and selected-task status/import/rerun recovery handling while retaining transport-error behavior and exact task identity
- [x] 5.3 Add backend/frontend smoke coverage for restart discovery, reopening an authored earlier task beside a newer failed task, failed and successful selected-task import, and no replacement request side effect
- [x] 5.4 Run the complete handoff and production-workflow suites, full test suite, TypeScript build, and `git diff --check`
