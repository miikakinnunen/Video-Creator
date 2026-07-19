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

Status: Open
Project row: PIL-17
Source: Proposal, design Decisions 2–5, and dependency-surface audit reopening prior reachability closure
Needed by: —
Required closure:
- Wire collision-safe handoff creation and validated list operations through public exports, command coverage, default startup, production facade, shared DTOs, Fastify routes, API client, and the Render/Outputs UI.
- Prove explicit and recommended selection survive project-scoped refresh/reload, and structured failed import remains visible for the same selected task without discarding prior package evidence.
- Keep the separately deferred research/script/storyboard local-shell workflow in PIL-6 honest and unchanged.
Verification:
- Focused agent-handoff, production-workflow, backend route/client, frontend navigation/recovery, and restart smoke tests plus full tests, TypeScript build, and `git diff --check`

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Collision-Safe Handoff Creation

- [ ] 1.1 Add RED service/startup tests proving restart-local and concurrent candidate ID collisions cannot alter existing request, status, result, attempt, or version bytes
- [ ] 1.2 Add typed collision/exhaustion contracts and deterministic fixtures for bounded unique task reservation
- [ ] 1.3 Implement exclusive task identity reservation and bounded retry in handoff creation while preserving existing validation, registration, and dependency-failure behavior
- [ ] 1.4 Run the focused agent-handoff collision/preservation suite and TypeScript build gate

## 2. Durable Handoff Discovery

- [ ] 2.1 Add public handoff task summary, per-task discovery issue, filtered list input/result, service method, command operation, and root export contracts
- [ ] 2.2 Add RED service and command tests for render-package filtering, restart discovery, deterministic ordering, missing projects, and partial results with invalid task metadata
- [ ] 2.3 Implement domain-owned task enumeration and independent request/status/result validation without exposing private paths or creating storage during reads
- [ ] 2.4 Run the complete agent-handoff suite and TypeScript build gate

## 3. Production Aggregate and API Selection

- [ ] 3.1 Extend production workflow and shared shell contracts with a partially available render-package handoff collection, selected task identity, and explicit/recommended selection state
- [ ] 3.2 Add RED facade tests for explicit selection, newest-valid-non-imported recommendation, imported fallback, invalid-entry exclusion, not-found selection, and readable sibling preservation
- [ ] 3.3 Implement aggregate discovery/selection composition while retaining the existing selected `packageHandoff` resource and exact mutation delegation
- [ ] 3.4 Add route, API-client, default-startup wiring, and contract tests for listing/selected-task reads without changing domain-invalid HTTP response semantics
- [ ] 3.5 Run production-workflow facade/route/client suites and the TypeScript build gate

## 4. URL-Backed Operator Selection

- [ ] 4.1 Add RED reducer/navigation tests for reading, adopting, replacing, and clearing project-scoped `packageTaskId` URL state across stage actions, project switches, remounts, and browser reloads
- [ ] 4.2 Add RED frontend tests for rendering all valid render-package task summaries, explicit selection, recommended default adoption, invalid-task diagnostics, and missing explicit selection
- [ ] 4.3 Lift selected task ownership to the shell, synchronize it with the URL, pass it through every Render/Outputs aggregate refresh, and implement the accessible handoff selector without implicit request creation
- [ ] 4.4 Run focused app-state, frontend package-workflow, project-switch, and browser-restoration tests plus the TypeScript build gate

## 5. Selected-Task Mutation Feedback and Final Gates

- [ ] 5.1 Add RED frontend tests proving resolved `invalid` and `recovery-required` import bodies remain visible, preserve prior package evidence, fetch exact-task rerun guidance, and refresh without losing selection
- [ ] 5.2 Implement persistent project-scoped mutation feedback and selected-task status/import/rerun recovery handling while retaining transport-error behavior and exact task identity
- [ ] 5.3 Add backend/frontend smoke coverage for restart discovery, reopening an authored earlier task beside a newer failed task, failed and successful selected-task import, and no replacement request side effect
- [ ] 5.4 Run the complete handoff and production-workflow suites, full test suite, TypeScript build, and `git diff --check`
