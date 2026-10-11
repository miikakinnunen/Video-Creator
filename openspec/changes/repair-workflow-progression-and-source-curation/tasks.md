<!-- PHASE-PLAN sections=5 tasks=20 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Authoritative workflow projection (Sections 1–2 · heavy · 8 tasks)
  · Section 1: Canonical Workflow Projection (4 tasks, heavy)
  · Section 2: Dashboard and Route Wiring (4 tasks, heavy)

Phase 2 — Operator recovery surfaces (Sections 3–4 · medium · 8 tasks)
  · Section 3: Pre-capture Source Curation (4 tasks, medium)
  · Section 4: Review-flag Recovery (4 tasks, medium)

Phase 3 — State reconciliation and proof (Section 5 · heavy · 4 tasks)
  · Section 5: Mutation Reconciliation and End-to-End Regression (4 tasks, heavy)

Boundary reasoning:
- Phase 1 → Phase 2: moderate cohesion; recovery surfaces consume the authoritative projection but can be implemented after its route contract is stable.
- Phase 2 → Phase 3: strong integration dependency but a clean verification boundary; final reconciliation must exercise both new recovery paths together against persisted state.

Why not an even split:
- Projection and route wiring form one inseparable backend state model, while the final phase needs enough room for cross-surface reducer behavior and a real-service restart regression.
<!-- END-PHASE-PLAN -->

### Apply preparation and Section 1 evidence (2026-10-10)

- User approved the three-phase plan and Phase 1 interface approach, then explicitly approved the bounded batch 1.1–1.4.
- Stable test directory for all phases: `tests/22_repair-workflow-progression-and-source-curation/`.
- Approved public boundary: `projectShellWorkflow(ShellWorkflowProjectionInput): ShellWorkflowProjectionDto`, exported from `src/backend/index.ts`. Inputs are independently available/empty/blocked/unavailable public service results; approval reads retain their editorial stage keys. The pure projection owns no persistence or service calls.
- Shared contract supplies all seven stage badges, readiness entries, and compatible `lastValidStage` together. The latter means earliest stage requiring operator work. Completed producer manifest stages do not substitute for domain approvals; explicit blocked/stale/failed manifest evidence is preserved through producer-key aliases.
- Completion level for 1.2–1.4: boundary implementation. Section 2 (2.2–2.4) owns default-startup/project route composition and partial-read recovery; Phase 3 (5.1–5.3) owns frontend mutation reconciliation and whole-workflow persistence proof.
- RED: `npm test -- tests/22_repair-workflow-progression-and-source-curation/workflow-projection.test.ts` initially failed all 23 scenarios because the public projection did not exist. Additional public RED exposed bundle-wide approval gating (ready/actionable instead of blocked) and lost failed/active technical attempt status (blocked instead of failed/in-progress).
- GREEN: `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 7 files / 81 tests, including all 31 projection scenarios. `npm run build` and `git diff --check` passed.
- Scenario mapping: approved sources without artifacts → external generation/import test; imported bundle and sequential editorial approvals → four-row approval matrix; unresolved flags → three affected-stage scenarios plus bundle-wide gating; unavailable downstream services → narration/production and stage-keyed approval scenarios; stale/failed/blocked evidence → source/artifact/approval/manifest/technical-attempt scenarios; narration and output handoff → timeline and publish-candidate scenarios.
- No new external configuration or runtime dependencies. Next task is 2.1, pending the required section-continuation choice. This records verified Section 1 evidence, not a phase-completion handoff.

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Track this change's runtime wiring, external dependencies, configuration
> obligations, and links to project-level PIL records.

#### ICL-1: Canonical workflow projection reaches all dashboard and resume consumers

Status: Closed
Project row: PIL-24
Source: Proposal/design dependency-surface audit
Needed by: Completed Phase 3 tasks 5.1–5.4; final closure audit verified
Required closure:
- Wire one service-derived projection through default startup, project list/open/select/resume/readiness routes, and frontend mutation reconciliation.
- Preserve partial availability and explicit inspection navigation.
Verification:
- Projection, route, restart, reducer, and frontend workflow tests plus TypeScript build and full suite.
- Section 1 boundary proof: `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 7 files / 81 tests; all 31 projection scenarios passed. `npm run build` and `git diff --check` passed. Route/startup/reconciliation closure remains with the named later tasks.
- Section 2 runtime route proof: the same focused command passed 8 files / 90 tests, including 9 default-service project-route scenarios using disposable workspaces and restarted dependency graphs. List/open/select/resume/readiness agree after source approval, import, and ordered approvals; source changes, missing/throwing services, keyed approval failures, and direct renderer failure/active state remain visible. `npm run build` and `git diff --check` passed. Phase 3 still owns frontend mutation reconciliation and the combined curation/review-flag regression.
- Phase 1 gate: the focused command passed 8 files / 92 tests, including stale package/review resources. `npm test` passed 249 files / 906 tests with 2 opt-in tests skipped; `npm run build` and `git diff --check` passed. Runtime route/startup/configuration and public-surface audits are recorded in the Phase 1 handoff; Phase 3 tasks 5.1–5.3 remain the exact owner of this record's unfinished closure.
- Final closure (2026-10-11): focused recovery/projection/reconciliation/default-service checks passed 53 files / 215 tests; `npm test -- --maxWorkers=2` outside the sandbox passed 257 files / 940 tests with 2 opt-in tests skipped; final `npm run build` and `git diff --check` passed. Combined persisted regression reaches removal, reapproval, import, two flag resolutions, ordered approvals, and the narration-to-Render handoff across restarted default dependency graphs through the production API client. UI/reducer tests verify refreshed dashboards and preserved explicit inspection. Startup/route/client/UI/export/configuration and dependency audits passed; no remaining runtime wiring owner or new external dependency.

#### ICL-2: Pending-source removal is reachable before capture

Status: Closed
Project row: PIL-25
Source: User-reported source-curation gap and proposal dependency-surface audit
Needed by: Completed Phase 3 tasks 5.1–5.4; final closure audit verified
Required closure:
- Expose existing non-destructive removal on every active pending source row through route/client/UI wiring.
- Prove removed candidates remain auditable and are excluded from capture/readiness after reload.
Verification:
- Source-service, route/client, Sources-tab, and persisted integration tests.

- Section 3 evidence (2026-10-11): focused source/shell/change/artifact-review tests passed 28 files / 123 tests; `npm run build` and `git diff --check` passed. Public service RED/GREEN proves idempotent removal; UI RED/GREEN proves pending removal and pending controls; real client/default-service route smoke proves persistence/restart/capture exclusion. Full dashboard reconciliation remains owned by 5.1–5.3.
- Final closure (2026-10-11): focused recovery/projection/reconciliation/default-service checks passed 53 files / 215 tests; `npm test -- --maxWorkers=2` outside the sandbox passed 257 files / 940 tests with 2 opt-in tests skipped; final `npm run build` and `git diff --check` passed. Combined persisted regression reaches removal, reapproval, import, two flag resolutions, ordered approvals, and the narration-to-Render handoff across restarted default dependency graphs through the production API client. UI/reducer tests verify refreshed dashboards and preserved explicit inspection. Startup/route/client/UI/export/configuration and dependency audits passed; no remaining runtime wiring owner or new external dependency.

#### ICL-3: Review-flag resolution is reachable from editorial review

Status: Closed
Project row: PIL-26
Source: Diagnosed artifact-recovery reachability gap and proposal dependency-surface audit
Needed by: Completed Phase 3 tasks 5.1–5.4; final closure audit verified
Required closure:
- Carry review flags through shell DTOs and register route/client/UI resolution wiring to the artifact service.
- Prove version, readiness, approval, and projected progression refresh after resolution.
Verification:
- Artifact-summary, route/client, editorial-tab, and real-service integration tests.

- Section 4 evidence (2026-10-11): focused command across change/source/artifact/approval/shell tests passed 51 files / 194 tests; `npm run build` and `git diff --check` passed. Real client/default-service resolution advances persisted bundle version/hash, returns domain stage metadata, preserves other blockers, and enables approval after the final blocker. Three-tab UI coverage includes notes, grounding guidance, pending controls, error preservation, and refreshed approval identity. Combined workflow regression and full dashboard reconciliation remain owned by Phase 3 tasks 5.1–5.3.
- Final closure (2026-10-11): focused recovery/projection/reconciliation/default-service checks passed 53 files / 215 tests; `npm test -- --maxWorkers=2` outside the sandbox passed 257 files / 940 tests with 2 opt-in tests skipped; final `npm run build` and `git diff --check` passed. Combined persisted regression reaches removal, reapproval, import, two flag resolutions, ordered approvals, and the narration-to-Render handoff across restarted default dependency graphs through the production API client. UI/reducer tests verify refreshed dashboards and preserved explicit inspection. Startup/route/client/UI/export/configuration and dependency audits passed; no remaining runtime wiring owner or new external dependency.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Canonical Workflow Projection

- [x] 1.1 Add failing projection tests for approved sources without artifacts, imported artifacts with missing approvals, unresolved blocking flags, sequential editorial approvals, and unavailable downstream services.
- [x] 1.2 Extend shared shell contracts so one projected result carries canonical stage badges, readiness summaries, and a deterministic compatible resume stage.
- [x] 1.3 Implement the backend workflow projection from source, artifact, approval, narration, render/output, and relevant manifest evidence without relying on raw manifest keys matching shell IDs.
- [x] 1.4 Preserve explicit blocked, stale, failed, and unavailable evidence while selecting the earliest stage that requires operator work.

## 2. Dashboard and Route Wiring

- [x] 2.1 Add failing route tests proving project list, open, select, resume, and readiness return mutually consistent projected workflow state from real service-shaped inputs.
- [x] 2.2 Replace raw manifest-stage/default-empty dashboard composition with the canonical projection across project routes.
- [x] 2.3 Make projection reads partial-failure tolerant so an unavailable downstream service does not hide readable earlier stages.
- [x] 2.4 Configure or remove legacy workspace-stage dependency assumptions so artifact registration and shell projection cannot publish contradictory progression.

<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ `npm test` passed 249 files / 906 tests, with 2 opt-in real-environment tests skipped · build clean · branch: `repair-workflow-progression-and-source-curation`
**Build check:** `npm run build`
**Test directory:** tests/22_repair-workflow-progression-and-source-curation/
**Progress:** 8/20 tasks complete · Phase 1: 8/8

**Decisions carried forward:**
- `src/backend/workflow-projection.ts:20` exports `ShellWorkflowProjectionInput`; `projectShellWorkflow` is the pure canonical progression boundary. It accepts source/artifact/approval/narration/production resources plus optional direct `rendererStatus` evidence. It owns no service calls or persistence.
- `src/shared/shell-contracts.ts:417` exports `ShellWorkflowProjectionDto` with `lastValidStage`, `stages`, and `readiness`. `lastValidStage` retains its legacy name but means the earliest stage requiring operator work; projection results always supply a canonical stage, including `outputs` when every stage is complete. The existing project DTO retains its nullable type for compatibility.
- `src/backend/workflow-summaries.ts:57` requires `createShellProjectSummary(project, projection)`. Raw manifest statuses can no longer independently choose project progression. `createShellWorkflowSummaries` remains a legacy per-resource adapter and must not replace canonical dashboard composition.
- `src/backend/server.ts:1011` composes public domain reads once per project request and reuses the result for summary, selected stage, and readiness. List/create/open/select/resume/readiness all use this composition. Explicit resume `stageId` continues to support inspection without changing the projection.
- `src/backend/start.ts:129` retains producer-oriented workspace registration IDs and intentionally needs no parallel downstream stage graph for shell progression. Domain source currency, artifact readiness, and stage-specific approval hashes remain authoritative. Negative manifest evidence supplements them through canonical/producer aliases.
- A stale current source approval also marks available editorial evidence stale before source reapproval, because artifact reads can still reference the stored approved source hash. This is shell evidence composition, not a change to source hashing, artifact validation, or approval rules.
- Direct renderer status preserves failed/active attempts that the production facade summarizes as blocked/empty. Blocked package/review resources retain their typed stale values so stale package and quality badges are not flattened to generic blocked state.

**Patterns established:**
- Resources are recovered independently. Missing and throwing dependencies produce actionable unavailable diagnostics without private exception text; later failures never erase readable earlier progression. Future mutation responses must refresh this same dashboard projection.
- Source initialization finishes before its consumers; independent artifact/narration/production/renderer groups then run concurrently. Editorial approval reads are sequential within their group because first-use reads share a state file. A final workspace read refreshes metadata registered by domain "ensure" reads.
- Preserve explicit inspection navigation. Automatic advancement after import/current-stage approval remains Phase 3 work; do not persist another shell workflow or introduce an agent execution claim.
- Runtime tests use the default dependency factory and disposable `/tmp` workspaces, close Fastify instances, and clean up project files. No repository project data, servers, PID files, or logs were created by the phase smoke.

**Approved contract sketches used by later phases:**
- Canonical stage order: `sources`, `research_brief`, `script`, `storyboard`, `narration_subtitles`, `render`, `outputs` (`src/shared/shell-contracts.ts:44`). Stage statuses: `ready`, `blocked`, `in-progress`, `completed`, `failed`, `stale`, `unavailable`.
- Resource states: `available`, `blocked`, `empty`, `unavailable`. `blocked` may retain a typed `value`; preserve its evidence instead of assuming the wrapper contains no readable state.
- Source read statuses: `ready`, `not-found`, `invalid`, `dependency-missing`, `dependency-failed`; source approval: `missing`, `approved`, `stale`. Artifact readiness: `ready`, `blocked`, `stale`.
- Editorial approval read statuses: `current`, `missing`, `stale`, `invalidated`, `superseded`, `not-found`, `dependency-missing`, `dependency-failed`; keep results keyed to `research_brief`, `script`, and `storyboard` even on failure. Bundle-wide readiness gates approval; stage-relevant blockers remain on the affected review stage.
- Narration readiness: `ready`, `blocked`, `stale`, `warning`. Recommended actions: `generate-audio`, `generate-timing`, `export-subtitles`, `generate-timeline`, `ready-for-render`. Only the canonical ready-for-render handoff completes this shell stage.
- Renderer statuses: `none`, `queued`, `preparing`, `rendering`, `inspecting`, `promoting`, `succeeded`, `failed`, `cancelled`, `blocked`. Output discovery: `available`, `no-outputs-yet`. Package readiness: `ready`, `stale`, `blocked`. Quality classification read statuses: `current`, `stale`, `blocked`; candidate values: `technical-render`, `review-candidate`, `publish-candidate`. Outputs complete only for a current publish classification matching the current output hash.
- Exact project routes remain `GET /api/projects`, `POST /api/projects`, `GET /api/projects/:projectId`, `POST /api/projects/:projectId/select`, `POST /api/projects/:projectId/resume`, and `GET /api/projects/:projectId/readiness`. Dashboard/readiness cards contain `stageId`, `status`, `actionable`, `summary`, `issues`; `/readiness` returns these full cards rather than badge-only entries.

**Design divergence (if any):**
- None. Dependency-aware read ordering, direct renderer evidence, and source-currency composition implement design decisions 1–2 and their partial-availability/freshness requirements. Shared route URLs and compatibility DTO fields are preserved; no project migration was introduced.

**Verification and public-surface audit:**
- User approved the Section 2 continuation and bounded batch 2.1–2.4. Initial public route RED failed all 7 scenarios: incorrect/missing resume targets and raw manifest-based summary selection. Further RED exposed lost renderer failure/active states and blocked wrappers losing stale package/review values.
- `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` → 8 files / 92 tests passed (33 projection scenarios and 9 default-service route scenarios).
- Default-service Fastify smoke returned HTTP 201 on creation and HTTP 200 for source fallback/approval, bundle import, editorial approvals, list/open/select/resume/readiness, and explicit inspection resume. Reconstructed dependency graphs read the same persisted stage after import and every approval. Missing/throwing services preserve earlier stages; source edits expose source/editorial staleness; direct renderer reads preserve failed/in-progress badges.
- `npm test` → 249 files / 906 tests passed, 2 opt-in tests skipped. `npm run build` and `git diff --check` passed. No unrelated environmental failures.
- Public/startup sweep covered backend/shared exports, projection input/output types, project summary adapter, every project route registration, default factory, and existing frontend client contracts. Later phases must consume refreshed `ShellDashboardDto`; the existing client `readReadiness` return type remains `unknown`, so it is not a second typed source of progression.
- No declared `blocked-by` changes. Consumed source/artifact/approval/narration/production/renderer read capabilities are exposed by the composition. Pending source removal and flag resolution surfaces are recorded in ICL-2/3 and PIL-25/26; frontend reconciliation remains ICL-1/PIL-24.
- No new env var, credential, binary, port, provider/model selection, feature flag, persistence format, or hosted dependency. Missing/throwing downstream resources were verified without external requests. Existing setup remains discoverable in `README.md`, `.env.example`, `docs/narration-runtime.md`, `docs/render-package.md`, and `docs/production-workflow-quality.md`; missing-provider/tool recovery checks passed in the full suite.

**Next phase covers:** Sections 3–4 — Pre-capture Source Curation and Review-flag Recovery
**Focused checks for next phase:**
- `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/03_source-discovery-capture tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` — verifies recovery behavior against the canonical projection and existing public service/UI contracts.
- `npm run build` — verifies public DTO, client, route, and UI type compatibility.

**Integration closure status:** Project index: 22 Closed, 1 Deferred, 1 In progress, 2 Open. Change-local: 1 In progress, 2 Open. PIL-24/ICL-1 remains In progress solely for Phase 3 tasks 5.1–5.3 (frontend mutation reconciliation and combined persisted recovery proof); all Phase 1 runtime route tasks are verified. PIL-25/ICL-2 is Open for Phase 2 Section 3, with combined regression in 5.3. PIL-26/ICL-3 is Open for Phase 2 Section 4, with combined regression in 5.3. PIL-6 stays Deferred to `wire-agent-handoff-local-shell`; manual artifact import and empty editorial handoffs still passed their existing route/UI tests. Index/local/archive links and relevant Closed dependency records were cross-checked; no phase-owned runtime obligation lacks an exact later owner.
**Resume:** Clear context → `/opsx:apply repair-workflow-progression-and-source-curation`
<!-- END-PHASE-HANDOFF:1 -->

### Phase 2 preparation and task evidence (2026-10-11)

- User approved Phase 2 interface checkpoint. Existing source route/service remains authoritative; proposed review-flag resolution route requires notes and delegates versioning to the artifact service.
- Task 3.1: regression-test-only mechanical work; existing public service already implements pending removal, audit identity, capture/readiness exclusion, and approval staleness. No RED manufactured by removing correct code. `npm test -- tests/22_repair-workflow-progression-and-source-curation/source-curation.test.ts` passed 1 test. If classification were wrong, these public service assertions would fail. No ledger status change; ICL-2/PIL-25 remains Open until runtime UI wiring and reload proof.

- Task 3.2: behavior, boundary implementation (runtime UI proof: 3.3–3.4). Public RED showed repeated removal changed source audit timestamps; GREEN preserves the existing source and collection on repeated removal. `npm test -- tests/22_repair-workflow-progression-and-source-curation/source-curation.test.ts tests/03_source-discovery-capture` passed 18 files / 28 tests; `npm run build` passed. ICL-2/PIL-25 moved to In progress.

- Task 3.3: behavior, boundary implementation (default-service route/client proof: 3.4). Public UI RED: healthy pending candidate had no Remove control. GREEN: every active row offers removal, removed rows have no recovery controls, conflicting source controls are disabled through awaited refresh. Frontend scenario covers counts, sibling preservation, and reload. `npm test -- tests/22_repair-workflow-progression-and-source-curation/source-curation.frontend.test.tsx tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx` passed 2 files / 26 tests; `npm run build` passed. ICL-2/PIL-25 remains In progress.

- Task 3.4: mechanical regression-test work, runtime capability proof for Section 3. No new behavior RED: client/route reachability already exists and UI behavior was proved RED/GREEN in 3.3. If classification were wrong, default-service client/route/restart assertions and the UI pending-state test would fail. Temporary workspace smoke uses the real default dependency factory and real API client with Fastify injection transport: creation 201, intake/fallback/approval/removal/read/reopen/capture/dashboard 200; no external fetch occurs after removed pending candidate; removed and sibling records persist across restart. Tests clean up server instances and workspace files. Final focused check: `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/03_source-discovery-capture tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 28 files / 123 tests; `npm run build` and `git diff --check` passed. Captured-removal regression also preserves local content/artifact references and siblings. Task 3.3's runtime wiring owner 3.4 is fulfilled.
- Section 3 complete: 12/20 overall, Phase 2 4/8. Section-continuation decision pending before 4.1. No phase-completion claim. ICL-2/PIL-25 carries only full dashboard mutation reconciliation and combined integration proof to Phase 3 tasks 5.1–5.3; source state/readiness/approval currency refresh and runtime removal are verified.

## 3. Pre-capture Source Curation

- [x] 3.1 Add source-service tests proving a pending candidate can be removed, remains auditable, is excluded from capture/readiness, and makes a prior source approval non-current.
- [x] 3.2 Harden source removal for active and already-removed records with an explicit idempotent or no-op result while preserving unrelated records and artifacts.
- [x] 3.3 Add a Remove source control to every active source row, including healthy pending discovery candidates, and hide or disable it for removed rows.
- [x] 3.4 Add frontend and route tests for pending removal, action-pending state, refreshed counts, preserved sibling rows, and reload behavior.

### Section 4 task evidence (2026-10-11)

- User explicitly approved continuing into Section 4 in this session.
- 4.1 behavior, boundary implementation (runtime owner 4.2–4.4): public adapter RED returned no review flags; GREEN preserves complete flags and resolution metadata, filters matching editorial stages, and places source-claims-map flags on Research Brief. Optional DTO field preserves compatibility with existing clients/fixtures; backend always emits the array. `npm test -- tests/22_repair-workflow-progression-and-source-curation/review-flag-summary.test.ts tests/12_surface-artifact-review-shell` passed 4 files / 13 tests; `npm run build` passed. ICL-3/PIL-26 → In progress.

- 4.2 behavior, runtime capability: public route RED returned 404 for the missing operation; GREEN validates trimmed notes (400), finds flags (404), delegates to `editArtifact` using the canonical review flag edit, and returns typed refreshed summaries/approvals/dashboard. Real API client/default-service temporary workspace smoke verifies persisted version increase and resolved notes/timestamp. `npm test -- tests/22_repair-workflow-progression-and-source-curation/review-flag-routes.test.ts` passed 1 test; `npm run build` passed. Existing startup injects artifact/approval services; no new runtime configuration. ICL-3/PIL-26 remains In progress for UI and additional blocker/reload proof.

- 4.3 behavior, boundary implementation (default-service mutation proof 4.2 and integration extension 4.4): UI RED lacked review flag message/controls. GREEN displays stable identity/kind/blocking/resolution/history, requires trimmed notes, awaits stage refresh, preserves source-grounding guidance, and uses resulting approval version/hash. `npm test -- tests/22_repair-workflow-progression-and-source-curation/review-flag.frontend.test.tsx` passed 1 test; `npm run build` passed. Client method is optional for older injected clients; absent clients receive disabled controls and actionable guidance. Full dashboard reconciliation remains Phase 3 owner 5.1–5.3.

- 4.4 mechanical regression-test work, runtime capability evidence for Section 4: existing 4.1–4.3 RED/GREEN implements the behavior; new real-service one/two-blocker and three-tab UI scenarios verify resolution preserves other blockers, final resolution enables approval, bundle version/hash advances, stage hash matches domain metadata, and resolved state survives dependency-graph restart. Failure retains unresolved concern and notes; pending disables all flag controls; missing service returns actionable 501. `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/03_source-discovery-capture tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 51 files / 194 tests; `npm run build` and `git diff --check` passed. No RED manufactured for already implemented regression scenarios; these public assertions protect against misclassification. ICL-3/PIL-26 remains In progress solely for Phase 3 tasks 5.1–5.3 (full dashboard reconciliation and combined persisted regression).

## 4. Review-flag Recovery

- [x] 4.1 Extend shell DTOs and artifact summary tests with stage-relevant review-flag identity, kind, message, blocking state, resolution state, notes, and timestamps.
- [x] 4.2 Add a typed review-flag resolution route that requires non-empty notes, delegates to the artifact service, and returns refreshed version/readiness/approval evidence.
- [x] 4.3 Render unresolved flags and explicit resolution-note controls on affected editorial tabs, including source-update/regeneration guidance for source-grounding flags.
- [x] 4.4 Add service-route and frontend tests proving resolution advances artifact identity, refreshes approval eligibility, and does not silently dismiss other blockers.

<!-- PHASE-HANDOFF:2 -->
### ↳ Phase 2 Handoff — Sections 3–4 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ `npm test -- --maxWorkers=2` passed 255 files / 919 tests, with 2 opt-in tests skipped · build clean · branch: `repair-workflow-progression-and-source-curation`
**Build check:** `npm run build`
**Test directory:** tests/22_repair-workflow-progression-and-source-curation/
**Progress:** 16/20 overall · Phase 2: 8/8

**Decisions carried forward:**
- `src/sources/source-discovery-capture-service.ts:436`: `removeSource` preserves identity, provenance, captured artifact references and local evidence. Repeated removal returns the existing `updated` result with unchanged source/collection and no persistence write; its public documentation explicitly defines idempotence. `updateSource` returns without persisting when the updater returns the same source object.
- `src/frontend/App.tsx` SourcesTab offers exactly one Remove source button per non-removed row independently of issue actions. Removed rows retain readable history but have no active recovery controls. All source action buttons share `sourceControlsDisabled`; source actions await their refresh so pending controls cover the read as well as mutation.
- `src/shared/shell-contracts.ts:347` adds optional `ShellArtifactSummaryDto.reviewFlags` for older consumers; the backend always supplies an array. `ShellReviewFlagDto` preserves the domain flag shape including the required affected `path`, optional `claimId`, and optional resolution notes/timestamp/actor as defined by `ReviewFlag`.
- `src/backend/workflow-summaries.ts:229` includes matching artifact flags on each editorial tab and source-claims-map flags on Research Brief. Resolved and accepted-risk flags remain in the audit read model.
- `src/shared/shell-contracts.ts:370` exports `ResolveReviewFlagRequestBody` (`notes: string`) and `ResolveReviewFlagResponseDto` (`status: "resolved"`, `flagId`, `artifactVersion`, `artifacts`, `approvals`, `dashboard`). `src/frontend/api-client.ts:101` adds optional `resolveReviewFlag(projectId, flagId, body)` for compatibility with older injected clients; the production factory always implements it.
- `src/backend/server.ts:395` registers `POST /api/projects/:projectId/artifacts/review-flags/:flagId/resolve`. Notes are trimmed and required (400 / `resolution-notes-required`); unknown flags return 404; unavailable artifact service returns actionable 501; failed domain reads/edits or dashboard refresh return non-success transport status. Success delegates the domain `review_flag_resolution_notes` edit with the flag's actual artifactKind and ID, and returns fresh review/approval/dashboard evidence.
- `src/backend/server.ts:1153` shares `readArtifactReview` between the active GET and resolution response. Approval reads are sequential to preserve first-use state initialization safety. Routes do not write project files.
- `src/frontend/App.tsx:1113` submits explicit note-bearing resolution, awaits selected-stage refresh, retains notes/concerns after errors, and disables flag controls during the operation. Unresolved flags offer resolution controls; resolved/accepted-risk flags show history. Grounding concerns keep source update/reapproval/regeneration guidance visible. Absent legacy client capability shows disabled controls with setup guidance.
- Resolution advances the bundle version/hash; stage-specific approval hashes still derive from stage artifact content and may remain unchanged. Always use domain `readApprovalMetadata`/summary metadata; do not synthesize stage hashes from flag history or change the approval hashing rules.

**Patterns established:**
- Mutations preserve domain ownership of persistence, readiness, hashes, versions, and approval eligibility. No optimistic dismissal or manually invented workflow state.
- Phase 2 refreshes stage state; `App`'s existing `onActionComplete` callback still refreshes only the selected stage. Phase 3 must reconcile full dashboards for all workflow-changing actions and preserve explicit inspection selection. The resolution response already contains fresh dashboard evidence but the UI does not consume it yet.
- Temporary workspaces and Fastify injection exercise real default dependency graphs and the production API client, with no external requests, repository project data, servers, or PID files. Each smoke closes server instances and removes its workspace.

**Approved contract sketches used by later phases:**
- Review flag kind values (`src/artifacts/index.ts:34`): `unsupported_claim`, `hype`, `sensational_phrasing`, `political_dunking`, `fake_certainty`, `ungrounded_claim`, `tone_concern`.
- Resolution values (`src/artifacts/index.ts:45`): `unresolved`, `resolved`, `accepted_risk`. Resolution submits only the existing domain transition to `resolved`; do not drop retained accepted-risk history.
- Flag artifact kinds (`src/artifacts/index.ts:21`): `research_brief`, `script`, `storyboard`, `source_claims_map`. Existing canonical stage/resource/approval/renderer enums remain as recorded in Phase 1.
- Public exports remain `src/shared/index.ts` and `src/backend/index.ts`; typed resolution method URL and response fields above are the Phase 3 consumption seam.

**Design divergence (if any):**
- None in runtime behavior. Optional DTO/client additions preserve backward compatibility. Source-claims-map flags appear in Research Brief to make non-tab grounding evidence reachable. Bundle/version and stage-hash rules stay with existing services.
- Gate-only test correction: `tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx` now waits for Import to become enabled before clicking. An initial full run found the pre-existing initial-read timing race; the corrected test retains every pending-state/conflict assertion and changes no runtime behavior.

**Verification and integration audit:**
- Source idempotence RED changed audit timestamps on repeated removal; UI RED lacked healthy pending removal. Review-summary RED lacked flags; resolution route RED returned 404; editorial UI RED lacked flag messages/controls. All mapped GREEN tests pass.
- Focused command: `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/03_source-discovery-capture tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` → 51 files / 194 tests passed. `npm run build` and `git diff --check` passed.
- Default-service/client smoke: creation 201; intake/fallback/approval/removal/capture/reopen/resolution/review reads 200; invalid/blank resolution notes 400; absent flag 404; missing artifact service 501. Source removal survives restart, retains captured evidence and siblings, is excluded from capture/readiness, and reports stale approval. One/two-blocker resolution persists notes/timestamps and new bundle versions, preserves other flags, and enables approval only after the final blocker. UI tests cover all editorial tabs, pending/failure controls, retained notes, and refreshed approval identity.
- Initial sandbox full suite: 915 passed / 4 failed / 2 skipped. Minimal Node spawn diagnosed `EPERM` causing three empty-output process failures; workflow integration timeout passed in isolation. User-approved unrestricted execution with two workers cleared those failures; first unrestricted run exposed the gate-only disabled-button timing race above. Final `npm test -- --maxWorkers=2` outside sandbox → 255 files / 919 tests passed, 2 opt-in tests skipped. Final `npm run build` and `git diff --check` passed. No unresolved environmental failure.
- Public/startup sweep covered source operation contract, source route/client/UI wiring, flag DTO and shared exports, summary mapping, resolution registration/client/UI, default service factory, existing provider setup and backend configuration. Startup already injects sources/artifacts/approvals. No new env var, credential, binary, port, feature flag, provider/model, persistence format, or hosted dependency. Missing service/client states are actionable; existing setup is in README.md and .env.example. No declared blocked-by changes; all newly consumed source/artifact read/edit/approval boundaries relevant to this phase are exposed, with full dashboard reconciliation and combined proof assigned below.
- Project index/local links and relevant Closed archive records PIL-2/PIL-4 cross-check successfully. PIL-6 still has verified manual import / readable empty handoffs and its named future owner; focused and full tests retain that graceful behavior. No archive transition occurred.

**Next phase covers:** Section 5 — Mutation Reconciliation and End-to-End Regression
**Focused checks for next phase:**
- `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/03_source-discovery-capture tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` — recovery contracts, projection, route/client/UI and persisted service evidence.
- `npm run build` — shared contracts, client, reducer and UI compatibility.
**Integration closure status:** Project index: 22 Closed, 1 Deferred, 3 In progress. Change-local: 3 In progress. PIL-24/ICL-1, PIL-25/ICL-2, and PIL-26/ICL-3 remain In progress solely for Phase 3 tasks 5.1–5.3: full dashboard mutation reconciliation, explicit-inspection-safe advancement, and combined persisted workflow proof. Section 3/4 route/client/UI capability is verified; unfinished dashboard behavior is boundary-only with this exact owner. PIL-6 remains Deferred to `wire-agent-handoff-local-shell`. No ownerless runtime obligation or configuration dependency.
**Resume:** Clear context → `/opsx:apply repair-workflow-progression-and-source-curation`
<!-- END-PHASE-HANDOFF:2 -->


## 5. Mutation Reconciliation and End-to-End Regression

- [x] 5.1 Add reducer/client tests for refreshing the full dashboard after source, artifact, approval, regeneration, review-flag, and narration mutations while preserving explicit inspection selection.
- [x] 5.2 Reconcile dashboard plus selected-stage state after workflow-changing actions; advance successful import to Research Brief and successful recommended-stage approvals to the newly projected stage.
- [x] 5.3 Add a temporary-workspace real-service integration test covering pending-source removal, source approval, artifact import, reload/resume, review-flag resolution, ordered editorial approvals, and narration handoff progression.
- [x] 5.4 Run focused source/artifact/approval/shell tests, the real-service regression, TypeScript build, and the full test suite; document any unrelated environmental failures.

### Phase 3 batch 5.1–5.2 evidence (2026-10-11)

- User approved the Phase 3 interface and bounded batch 5.1–5.2. Both tasks are behavior work. App/reducer/client public boundaries use one service-derived dashboard refresh plus selected-stage evidence; no new persistence, configuration, or service dependency.
- Public RED: reconciliation tests failed for stale dashboard guidance after source/field/regeneration/flag/narration mutations, absent import/ordered-approval advancement, and missing reducer reconciliation. Additional RED proved dropped dashboard evidence after a selected-stage read failure or inspection during a pending read. Fixture/query corrections preceded meaningful assertions; no correct implementation was removed to manufacture RED.
- GREEN: `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/03_source-discovery-capture tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 52 files / 214 tests, including 20 new reconciliation scenarios. `npm run build` passed before the final focused test additions; build and full suite remain task 5.4 gates.
- Scenario mapping: source approval/removal → two source rows; artifact edit/regeneration → two editorial rows; narration/audio/timing/export/segment regeneration → four narration rows; flag resolution → refreshed exact approval identity with explicit inspection; ordered approvals → three advancement rows; successful import → Research Brief; rejected import → no advancement; pending approval/read navigation → inspection preservation; dashboard/stage failure → retained readable evidence and actionable feedback; reducer → atomic state, package feedback, and project/selection guards.
- Existing shell test now explicitly returns to Script after asserting import selects Research Brief, preserving its original Script-note contract.
- Public surfaces: `src/frontend/App.tsx` action completion consumes optional `import` / `approval` advancement; `src/frontend/app-state.ts` adds `workflow-refresh-success` with authoritative dashboard and optional selected-stage evidence. Dashboard-only success retains readable state when a stage read fails or becomes obsolete. Source/artifact/approval/narration mutations all use existing injected API methods and domain metadata.
- Completion: frontend runtime wiring is implemented and focused UI/client/reducer paths are verified; combined real-default-service reachability and persistence proof remains exactly task 5.3. ICL-1–3 / PIL-24–26 remain In progress until that proof and final gates. No new or ownerless integration obligation.

### Task 5.3 persisted runtime proof (2026-10-11)

- Classification: mechanical test-only addition for existing public behavior; completion level: runtime capability evidence. No production behavior changed and no artificial RED was manufactured. If this classification were wrong, the default-service/client regression would fail at an HTTP status, domain result, persisted identity, or projected stage assertion.
- `npm test -- tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts` passed 1 test. `npm run build` passed after type/fixture corrections; the final fixture and focused/full suites remain task 5.4 checks.
- Default dependency graphs and the production API client reach source discovery/removal/capture/reapproval, import, explicit flag resolutions, ordered approvals, narration audio/timing/export/timeline, list/open/readiness/resume. Creation returned 201 and all following operations 200. External search, speech generation, and alignment alone use deterministic adapters; real source/artifact/approval/narration/timeline/projection services persist to a disposable workspace and are reconstructed repeatedly.
- Removal preserves siblings and provider provenance, survives restart, excludes the candidate from capture/readiness, and makes source approval stale. Two note-bearing flag resolutions advance bundle versions, preserve the other blocker, and expose current exact stage approval metadata. Every editorial approval survives dependency-graph restart with the expected next stage. Audio, word timings, subtitles, and timeline reach ready-for-render and the shell resumes at Render after restart.
- Scope: the narration handoff regression uses a fully spoken script. Exploration also reproduced an existing domain mismatch for a valid empty competing_interpretations section: narration speaks its absenceReason while timeline allocation omits that section, then correctly blocks with incomplete-audio/caption-coverage and duration-mismatch. This is unrelated to shell reconciliation/projection and no narration generation or allocation behavior was changed. Follow-up evidence is in `planning/issues/2026-10-11-narration-absence-reason-timeline-mismatch.md`.
- Hygiene: test instances close in finally and disposable project/audio files are removed. No repository project data, network requests, listening servers, PID files, or logs were generated. Ledger delta: combined persistence/reachability proof now satisfies the runtime obligations; PIL-24–26 / ICL-1–3 await task 5.4/final closure audit before archival.

### Final implementation gate — Phase 3 complete (2026-10-11)

- Progress: 20/20 tasks complete; Phase 3 Section 5: 4/4. This is whole-change completion evidence, not a phase handoff.
- Task 5.4 classification: verification; not runtime-facing. Exact focused command: `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/03_source-discovery-capture tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 53 files / 215 tests, including 20 frontend/reducer reconciliation scenarios and the combined persisted workflow test.
- Sandbox full run: `npm test -- --maxWorkers=2` passed 937 tests, failed 3 process-boundary tests, skipped 2. The finalizer subprocess returned empty stdout/stderr; the media process test returned empty output. A standalone Node spawn probe succeeded, so no unsupported EPERM diagnosis is claimed for this session. The user-approved unrestricted rerun of the identical command cleared all three failures without code changes: 257 files / 940 tests passed, 2 opt-in tests skipped. No unresolved environmental failure.
- Final post-suite `npm run build` and `git diff --check` passed. Optional real-environment render/tool smokes remain opt-in; this run does not claim external model inference or rendering. Default service persistence and runtime registration were exercised through Fastify injection and the production client with deterministic adapters only at external search/speech/alignment boundaries.
- Whole-change public surface set: backend/shared/frontend exports; `projectShellWorkflow` and its resource/approval inputs; canonical project summary adapter; list/create/open/select/resume/readiness registrations; source removal service/route/client/UI; review-flag DTO, summary mapping, resolution registration/client/UI; frontend entry point, action completion callback, reducer reconciliation, and stage loader; default startup/provider registry/configuration; existing setup in README.md, .env.example, docs/narration-runtime.md, docs/render-package.md, and docs/production-workflow-quality.md. All were re-read and cross-checked against current proof.
- Complete status/value sets were reviewed: seven canonical shell IDs; ready/blocked/in-progress/completed/failed/stale/unavailable stage states; available/blocked/empty/unavailable resources; all seven flag kinds and unresolved/resolved/accepted_risk audit states; existing source/artifact/approval/narration/renderer unions recorded in prior handoffs. New frontend advancement values are exactly `import` and `approval`; generic completion refreshes without advancement. `workflow-refresh-success` accepts dashboard-only evidence when selected-stage evidence is unavailable or obsolete; provided stage evidence is applied only for the same project and unchanged inspected tab. Domain hashes/versions remain authoritative.
- Public conventions: future mutation actions must await/consume the canonical dashboard refresh rather than synthesize badges or call project-open reducer transitions. Preserve package-task selection/feedback and explicit inspection. Only a successful imported response selects Research Brief; only a successful approval on the prior recommended stage selects the new recommendation. Route failures preserve readable evidence and actionable errors. No migration or persisted shell workflow was introduced.
- Dependency audit: no declared blocked-by changes. The consumed source discovery/capture/removal/readiness, artifact import/edit/resolution/readiness/metadata, editorial approval/regeneration, narration progression/timeline, and production/renderer evidence surfaces relevant to this change are exposed. Editorial agent execution/result-import remains intentionally outside scope under PIL-6, whose empty readable handoffs/manual import behavior and named owner `wire-agent-handoff-local-shell` were reconfirmed by current focused/full tests and the original issue record.
- Configuration audit: no introduced env vars, credentials, binaries, ports, flags, provider/model selections, storage endpoints, hosted dependencies, or persistence formats. Existing Brave/provider/tool prerequisites retain actionable missing/invalid/unavailable behavior and discoverable setup. Current missing/throwing downstream, absent resolution service/client, provider validation, runtime verifier, and renderer recovery tests pass.
- Closure checklist for ICL-1–3 / PIL-24–26: implemented, default-startup reachable, verified at UI/client/service persistence boundaries, configuration-safe, dependency-complete, and current exact Verification fields. Closed project blocks moved to planning/integration-ledger-closed.md with index/local links preserved. Audited project index: 25 Closed / 1 Deferred / 0 Open / 0 In progress. Change-local: 3 Closed / 0 unresolved. Existing PIL-2/PIL-4 archive evidence remains current; PIL-6 retains verified manual import/readable empty editorial handoffs with its exact future owner.
- Design divergence: none in scoped runtime behavior. An unrelated existing narration absenceReason/timeline mismatch is documented at `planning/issues/2026-10-11-narration-absence-reason-timeline-mismatch.md`; the handoff regression uses a fully spoken, valid bundle with matching storyboard narration. This change preserves actionable blocked state for the unsupported combination and changes no narration policy.
- Hygiene: no repository project data, listening servers, PID files, or smoke artifacts were generated. Test workspaces/audio files are removed by finally cleanup. Diagnostic logs are under /tmp. All requested implementation tasks and in-scope integration obligations are verified; `/opsx:verify` and `/opsx:archive` may follow.
