<!-- PHASE-PLAN sections=6 tasks=24 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Design and guidance contract (Sections 1–2 · medium · 7 tasks)
  · Section 1: Open Design Source of Truth (3 tasks, medium)
  · Section 2: Guided Workflow Presentation Model (4 tasks, medium)

Phase 2 — Visual foundation and application shell (Sections 3–4 plus regression alignment · heavy · 9 tasks)
  · Section 3: Production-Studio Design System (4 tasks, heavy)
  · Section 4: Project Browser and Workspace Navigation (5 tasks, heavy)

Phase 3 — Stage migration and acceptance (Sections 5–6 · heavy · 8 tasks)
  · Section 5: Guided Stage Surfaces (5 tasks, heavy)
  · Section 6: Regression and Browser Validation (3 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion; the accepted Open Design system and tested presentation model form a stable handoff before shared components and shell composition change.
- Phase 2 → Phase 3: Strong consumer boundary; the completed tokens, components, browser, and navigator provide the reusable structure needed to migrate complex stage behavior without redesigning foundations mid-phase.

Why not an even split:
- The seven stage migrations share behavioral regression risk and must stay coupled to their browser/design validation, while the external design gate and presentation contract are small enough to resolve together before broad UI edits.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Track this change's runtime wiring, external dependencies, configuration
> obligations, and links to project-level PIL records.

#### ICL-1: Open Design artifacts must remain available as the implementation source of truth

Status: Closed
Project row: PIL-23
Source: Proposal external dependency and configuration audit
Needed by: —
Required closure:
- Confirm Open Design MCP generation and validation capabilities are reachable with an available agent, or stop with actionable setup guidance rather than bypassing the required design process.
- Generate, critique, browser-validate, and retain the representative artifact bundle before translating it into production React and CSS.
- Record the project ID, artifact entry path, retrieval procedure, and development prerequisite in `open-design-handoff.md`, and confirm no Open Design runtime dependency is added to the application.
Verification:
- Open Design run/artifact evidence, critique and browser-preview results, retrievability check, handoff-file inspection, and `package.json`/build dependency inspection
- Runs `cc90c40c-4d99-4256-ab06-7fdc87e0d116`, `6152845e-5cd9-402b-8ce9-40561871005b`, `f22b48d6-6256-4193-90c1-883f6757188b`, and `5ff2f21e-04c9-473b-9e5d-e4c54e17fa09` succeeded; explicit `get_artifact` retrieval returned the complete bundle without truncation; browser validation passed at 1440x900 and 390x844 with zero document overflow; `open-design-handoff.md` records setup and retrieval; repository dependency inspection found no Open Design runtime package.

#### ICL-2: Shared presentation boundaries must become reachable through the production workspace

Status: Closed
Project row: none
Source: Phase 2 Task 3.2 boundary implementation
Needed by: Tasks 4.2 and 4.4 for project-browser and workspace reachability; Tasks 5.1–5.5 for stage-surface adoption
Required closure:
- Export and verify the semantic presentation components through the public frontend module.
- Wire project-card and workflow-navigation boundaries into the live application in Tasks 4.2 and 4.4.
- Carry the shared stage, feedback, inspector, and evidence boundaries into every stage surface in Tasks 5.1–5.5.
Verification:
- Focused public component tests for the boundary; later App workflow tests and browser smoke for runtime closure
- Tasks 4.1–4.4 public App tests pass for structured project cards, authoritative post-create dashboard refresh, semantic navigator state, inspectable future/blocked stages, and project switching.
- Real backend/Vite smoke against a disposable workspace reached the structured card and seven-step workspace; desktop measured `scrollWidth === clientWidth === 1280` and narrow measured `scrollWidth === clientWidth === 390` while an upcoming selected stage remained distinct from lifecycle-current Sources.
- Task 5.1 public frontend RED/GREEN proves `SelectedStageComposition` presents purpose, semantic state, route-owner-supplied primary action, prerequisites, working content, completion condition, and collapsed diagnostics without owning mutations; the focused redesign suite passes 25/25 and `npm run build` is clean.
- Task 5.2 public App RED/GREEN proves Sources, Research Brief, Script, and Storyboard adopt the shared composition while preserving source and artifact controls; 55 focused redesign/source/artifact tests pass and `npm run build` is clean. Real backend/Vite smoke created a project in a disposable `/tmp` workspace, reached all four composed stage regions, retained source/import/note controls, and reported no document overflow before complete browser/server/workspace cleanup.
- Task 5.3 public App RED/GREEN proves Narration & Subtitles and Render adopt the shared composition while retaining blocked/next-action controls and the package/render workflow; 192 focused tests pass (1 opt-in real-sample skip) across narration, polling, partial reads, package selection/recovery, and quality review, and `npm run build` is clean. Real backend/Vite smoke reached both composed regions with gated narration controls and the render package/start controls, with no route alert or overflow before complete cleanup.
- Task 5.4 public App RED/GREEN proves the internal `outputs` route adopts the shared `7 Review & Publish` composition while retaining its deliverable-consumption surface; 99 focused output/quality/selection tests pass and `npm run build` is clean. Real backend/Vite smoke reached the composed Review & Publish surface with no route alert or overflow before complete cleanup.
- Task 5.5 public App RED/GREEN proves actionable operator feedback precedes collapsed transport detail while readable evidence and typed validation remain available; 160 focused tests pass across 30 files and `npm run build` is clean. Real backend/Vite smoke intentionally stopped the backend after a successful read, then verified concise recovery guidance, preserved stage controls, collapsed retained fetch detail, and no overflow before complete cleanup. Together Tasks 5.1–5.5 and their real startup smokes make every shared presentation boundary reachable across all seven stages.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Open Design Source of Truth

- [x] 1.1 Verify the Open Design MCP daemon exposes an available generation agent plus the required design and browser-validation capabilities, provide actionable connect/install guidance if unavailable, then create a dedicated project and generate a structured design brief from the accepted persona, visual direction, workflow sequence, responsive constraints, semantic states, and repository behavior.
- [x] 1.2 Use Open Design to produce retrievable project-browser, representative Script or Storyboard workspace, and Review & Publish artifacts covering normal, blocked or needs-attention, and completed states plus narrow-width behavior.
- [x] 1.3 Run Open Design critique and browser-preview validation, resolve material hierarchy, workflow, accessibility, and overflow findings in the Open Design project, and write `open-design-handoff.md` with the development prerequisite, project ID, artifact entry path, and retrieval procedure.

<!-- MID-PHASE-HANDOFF:1 -->
### ↳ Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 1 completed · recommendation: handoff because the current session loaded extensive Open Design generation/review/browser evidence while Section 2 requires four focused public-interface TDD tasks · user chose: handoff
**Boundary assessment:** No platform context meter was available; the current session loaded the complete change artifacts, ledger protocols, frontend seams, four Open Design runs, and live desktop/narrow browser evidence. Section 2 contains four behavior tasks covering a pure presentation model, its scenario matrix, action-validity constraints, partial-data preservation, and reusable fixtures, with no new runtime wiring seam identified. Handoff recoverability is high because the accepted design, exact run IDs, retrieval procedure, task/ledger state, and next public RED are durable and independently verifiable; reloading the complete capability spec and focused frontend contracts is cheaper and safer than retaining unrelated generation logs.
**Progress:** 3/24 · Phase 1: 3/7
**Completed section:** Section 1 — Open Design Source of Truth
**Next section:** Section 2 — Guided Workflow Presentation Model
**Last completed task:** 1.3 — Open Design critique, browser validation, and durable handoff
**Next task:** 2.1 — Add failing frontend tests for ordered complete, current, needs-attention, blocked, stale, and upcoming display states
**Test directory:** tests/21_redesign-guided-frontend-workflow/

**Focused verification:**
- `openspec instructions apply --change "redesign-guided-frontend-workflow" --json` → ready; 3/24 tasks complete; task 2.1 is the first pending task
- Open Design `get_artifact({ project: "video-creator-guided-frontend", entry: "video-creator-prototype.html", include: "all" })` → 5 files returned without truncation
- `/home/miika/.nvm/versions/node/v24.18.0/bin/agent-browser --version` → `agent-browser 0.32.3`
- `test -s openspec/changes/redesign-guided-frontend-workflow/open-design-handoff.md && jq -e '([(.dependencies // {}), (.devDependencies // {})] | add | keys | map(select(test("open.?design|agent-browser"; "i"))) | length) == 0' package.json` → passed; handoff exists and no Open Design/browser runtime dependency was added
- `git diff --check` → passed

**RED/GREEN evidence since previous handoff:**
- 1.1–1.3: not RED/GREEN behavior tasks; Open Design generation, explicit artifact retrieval, design critique, and live browser validation supplied the selected exploratory/design proof. Browser validation passed at 1440x900 (`scrollWidth === clientWidth === 1425`) and 390x844 (`scrollWidth === clientWidth === 375`) after focused fixes.

**Changed public surfaces and carried decisions:**
- `openspec/changes/redesign-guided-frontend-workflow/open-design-handoff.md`: Open Design project `video-creator-guided-frontend`, entry `video-creator-prototype.html`, fixed-port startup, retrieval contract, accepted production-ledger direction, and run evidence.
- Open Design `DESIGN.md` and artifact bundle: exact seven-stage order remains authoritative; `outputs` is presented as Review & Publish; blocked/upcoming stages remain inspectable; frontend guidance never authorizes mutations; narrow order is navigation, stage, action, evidence, health, diagnostics.
- No application public surface or backend contract changed in Section 1.
- Section 2 interface approval remains carried: add a pure frontend presentation boundary that consumes existing `ShellDashboardDto`, readiness, last-valid-stage, selection, and exposed stage action data, then returns display-only ordered step states and guidance without enabling mutations.

**Required artifacts and evidence:**
- `openspec/changes/redesign-guided-frontend-workflow/specs/local-frontend-backend-shell/spec.md`: load the complete capability spec before deriving task 2.1 scenarios.
- `openspec/changes/redesign-guided-frontend-workflow/open-design-handoff.md`: accepted labels, states, hierarchy, and retrieval evidence; do not rerun Open Design unless the artifact or handoff is stale.
- `src/shared/shell-contracts.ts`, `src/backend/workflow-summaries.ts`, `src/frontend/app-state.ts`, and `src/frontend/production-workflow-presentation.ts`: focused current interfaces for the public RED and pure presenter boundary.
- Existing frontend tests under `tests/08_local-frontend-backend-shell/` and later workflow frontend suites: behavioral conventions and reusable shell fixtures to inspect before adding the new test directory.

**Integration ledger state:** Project index: 22 Closed, 1 Deferred, 0 Open, 0 In progress; change-local: ICL-1 Closed. PIL-23 is archived Closed and cross-linked to ICL-1. PIL-6 remains Deferred to the named future `wire-agent-handoff-local-shell` change and is unrelated to this redesign section.
**Unresolved obligations:**
- None from Section 1. Section 2 must preserve the carried rule that presentation guidance selects only route-exposed valid operations and never becomes mutation authority.

**Resume:** Clear context → `/opsx:apply redesign-guided-frontend-workflow`
<!-- END-MID-PHASE-HANDOFF:1 -->

## 2. Guided Workflow Presentation Model

- [x] 2.1 Add failing frontend tests for deriving ordered complete, current, needs-attention, blocked, stale, and upcoming display states from existing dashboard stage badges, readiness summaries, last-valid-stage state, and selection.
- [x] 2.2 Implement pure frontend workflow presentation helpers for stage number, operator-facing label, summary, blockers, completion guidance, and optional lifecycle-valid recommended action without changing backend contracts.
- [x] 2.3 Add tests proving guidance selects only operations exposed by current stage models, treats complete stages as continuation guidance, preserves partial readable state, and never enables mutations through presentation heuristics.
- [x] 2.4 Add reusable fixtures/builders for normal, empty, blocked, stale, recovery, partial-data, in-progress, and completed project-workflow states without weakening existing domain fixtures.

<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 845 tests passing (2 opt-in skips) · build clean · branch: redesign-guided-frontend-workflow
**Build check:** `npm run build`
**Test directory:** tests/21_redesign-guided-frontend-workflow/

**Decisions carried forward:**
- `openspec/changes/redesign-guided-frontend-workflow/open-design-handoff.md`: Open Design project `video-creator-guided-frontend` and entry `video-creator-prototype.html` remain the retrievable visual source of truth; the daemon is a documented development prerequisite, not a runtime dependency.
- `src/frontend/workflow-presentation.ts:13`: `WorkflowDisplayStatus` is exactly `complete | current | needs-attention | blocked | stale | upcoming`.
- `src/frontend/workflow-presentation.ts:59`: the public step sequence is Sources, Research Brief, Script, Storyboard, Narration & Subtitles, Render, Review & Publish while the last step retains internal ID `outputs`.
- `src/frontend/workflow-presentation.ts:70`: `presentWorkflow` is a boundary implementation only; Tasks 4.4 and 5.1 own UI reachability.

**Patterns established:**
- Lifecycle currentness comes from explicit in-progress evidence or `lastValidStage`; `selected` remains a separate inspection marker so selecting future work does not falsify its state.
- Guidance may return only an enabled action already supplied by the stage model and never changes action availability or performs a mutation.
- Readiness summaries remain primary readable content while issue messages are separately retained as blockers, including partial-data and stale states.

**Approved contract sketches used by later phases:**
- `presentWorkflow({ dashboard, actions?, recommendedActionId? })` returns ordered `steps` plus selected-stage `guidance`; the public types and export are fixed by `src/frontend/workflow-presentation.ts` and `src/frontend/index.ts`.
- Normalized actions contain `id`, `label`, `enabled`, and optional `primary`; the presenter may select among them but route-backed stage components remain mutation authority.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 3–4 — Production-Studio Design System and Project Browser and Workspace Navigation
**Focused checks for next phase:**
- `npm test -- tests/21_redesign-guided-frontend-workflow/workflow-presentation.test.ts` — verifies the carried presentation boundary, action-validity rule, and fixture families.
- `npm run build` — verifies the public frontend types and export remain importable.
**Integration closure status:** Project index: 22 Closed, 1 Deferred, 0 Open, 0 In progress; change-local: ICL-1 Closed. PIL-23 remains archived Closed with current Open Design retrievability/setup evidence. PIL-6 remains validly Deferred to `wire-agent-handoff-local-shell` and is unrelated to this redesign. Phase 1 introduced no runtime registration, route, persistence, package, environment, credential, port, or provider obligation.
**Resume:** Clear context → `/opsx:apply redesign-guided-frontend-workflow`
<!-- END-PHASE-HANDOFF:1 -->

## 3. Production-Studio Design System

- [x] 3.1 Translate the accepted Open Design tokens into repository-owned CSS custom properties for color, typography, spacing, radius, elevation, focus, status, and responsive layout without adding a runtime UI framework.
- [x] 3.2 Add reusable semantic presentation components for project cards, workflow steps, status badges, guidance panels, prerequisite lists, action groups, empty states, recovery notices, inspector/details regions, and media/evidence cards.
- [x] 3.3 Add component tests for accessible names, semantic status text, focusable controls, non-color state communication, loading announcements, and layered operator-versus-diagnostic feedback.
- [x] 3.4 Establish the responsive workspace primitives for wide navigation/content/health composition and narrow navigation/content-first reflow without horizontal page overflow.

## 4. Project Browser and Workspace Navigation

- [x] 4.1 Add failing workflow tests for structured non-duplicated project cards containing title, current or last-valid step, progress, update time, and one unambiguous resume action.
- [x] 4.2 Replace the duplicated project controls with the Open Design-authored browser and refresh the complete dashboard after project creation so current provider and readiness state is shown.
- [x] 4.3 Add failing workflow tests for the numbered accessible navigator, inspectable blocked/upcoming stages, semantic stage states, selected-stage persistence, project switching, and the `outputs` to Review & Publish presentation label.
- [x] 4.4 Implement the responsive workspace shell and guided navigator while preserving the seven internal stage identifiers, existing route loads, URL-backed render-package selection, recovery gating, and keyboard behavior.
- [x] 6.1 Update existing frontend tests only where intentional labels or hierarchy changed, retaining behavior assertions for every existing route-backed workflow and recovery path.

<!-- PHASE-HANDOFF:2 -->
### ↳ Phase 2 Handoff — Sections 3–4 plus regression alignment complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 861 tests passing (2 opt-in skips) · build clean · branch: redesign-guided-frontend-workflow
**Build check:** `npm run build`
**Test directory:** tests/21_redesign-guided-frontend-workflow/

**Decisions carried forward:**
- `src/frontend/styles.css`: the repository-owned `--vc-*` token families are the production visual contract for color, status, typography, spacing, radius, elevation, focus, and responsive layout; no runtime UI framework was added.
- `src/frontend/presentation-components.tsx`: semantic presentation components are display-only boundaries. They render authoritative presentation data and delegate callbacks; they do not load routes, enable invalid actions, or decide mutation validity.
- `src/frontend/App.tsx`: project cards expose one `Resume <stage>` control, project creation refreshes through `openProject`, and the workspace consumes `presentWorkflow`, `WorkflowStep`, and `WorkspaceShell` without replacing route loaders, URL-backed package selection, polling, recovery gates, or mutation owners.
- `src/frontend/workflow-presentation.ts`: a new project with no last-valid stage keeps Sources lifecycle-current even while a future stage is selected; selection remains inspection state rather than lifecycle authority.
- Task 6.1 was moved into this phase with user approval because intentional project-card and navigator labels made the mandatory Phase 2 full-suite gate red. Existing route tests now locate a named project card's sole Resume action and semantic numbered workflow tabs, preserving their downstream behavior assertions.

**Patterns established:**
- Project cards are named articles containing identity, semantic status, current/last-valid step, progress, an exact update time, and one unambiguous resume action.
- Workflow tabs retain all seven internal IDs while exposing numbered operator labels and non-color semantic states. The final internal `outputs` stage is presented as Review & Publish.
- Wide composition is navigation/content/health with optional diagnostics; narrow composition reflows navigation then content, actions/evidence within content, health, and diagnostics without horizontal page overflow.
- Existing frontend regression tests share `tests/21_redesign-guided-frontend-workflow/helpers/project-browser.ts` for the intentional card and navigator hierarchy rather than coupling route behavior to fixture-specific lifecycle labels.

**Approved contract sketches used by the next phase:**
- `PresentationStatus` extends the six workflow states with `empty | loading | recovery | partial-data`; the exported components and prop interfaces in `src/frontend/presentation-components.tsx` are the shared stage-surface vocabulary.
- `WorkspaceShell({ navigation, content, health, diagnostics? })` owns semantic layout only. Stage composition and data ownership remain with `App` and its route-backed stage surfaces.
- `WorkflowStep` accessible names follow `<number> <operator label> <semantic state>` and expose selection separately through `aria-selected`.
- `presentWorkflow` remains pure and may recommend only an enabled action already supplied by the owning stage model.

**Runtime and regression evidence:**
- Real backend/Vite smoke against a disposable workspace reached the structured project browser and all seven workflow steps. Desktop measured `scrollWidth === clientWidth === 1280`; narrow measured `scrollWidth === clientWidth === 390`; selecting upcoming Research Brief preserved Sources as lifecycle-current.
- Focused redesign and migrated regression batch: 105/105 passing.
- Full suite: 861 passing, 2 opt-in skips, 0 failures.
- `npm run build`: clean TypeScript build.
- `git diff --check`: clean.

**Design divergence (if any):**
- Project cards currently render the exact backend ISO timestamp inside semantic `<time>` markup; the accepted design describes this more conversationally as last activity. Task 6.3 should compare and resolve the presentation without weakening the exact `dateTime` evidence.

**Next phase covers:** Tasks 5.1–5.5 and 6.2–6.4 — shared guided stage composition, migration of all seven route-backed stage surfaces, layered operator/diagnostic feedback, headed browser coverage, Open Design comparison, and final acceptance.
**Focused checks for next phase:**
- `npm test -- tests/21_redesign-guided-frontend-workflow` — verifies tokens, presentation components, project browser, workflow presenter, and responsive shell contracts.
- `npm test -- tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx tests/13_production-narration-timeline/narration-operator-workflow.test.tsx tests/18_surface-production-workflow-and-quality tests/19_fix-render-package-handoff-selection tests/20_improve-render-outputs-workflow` — verifies preserved route, recovery, package, quality, and output behavior through the new navigation hierarchy.
- `npm run build` — verifies public component, presenter, and application contracts.
**Integration closure status:** Project index: 22 Closed, 1 Deferred, 0 Open, 0 In progress; change-local: ICL-1 Closed, ICL-2 In progress. PIL-23 remains archived Closed and Open Design remains a development-only source of truth. PIL-6 remains validly Deferred to `wire-agent-handoff-local-shell` and unrelated. Phase 2 added no package, environment, credential, port, provider/model, persistence, backend route, or runtime registration obligation. ICL-2 is now proven reachable through the project browser and navigator; Tasks 5.1–5.5 remain its exact owners for stage-wide adoption.
**Resume:** Clear context → `/opsx:apply redesign-guided-frontend-workflow`
<!-- END-PHASE-HANDOFF:2 -->

## 5. Guided Stage Surfaces

- [x] 5.1 Introduce the shared selected-stage composition for purpose, current state, recommended next action, prerequisites or blockers, working content, completion condition, and secondary diagnostics.
- [x] 5.2 Migrate Sources, Research Brief, Script, and Storyboard to the shared composition while preserving source recovery, artifact import/edit, approval, notes, regeneration, and accessible action labels.
- [x] 5.3 Migrate Narration & Subtitles and Render to the shared composition while preserving their machine-readable next actions, async progress, package handoff selection, partial reads, polling, recovery, quality review, and mutation prerequisites.
- [x] 5.4 Migrate Outputs to the operator-facing Review & Publish composition while preserving its distinct deliverable-consumption boundary, output selection, video/caption playback, download, path copy, stale evidence, and decision history.
- [x] 5.5 Replace raw transport-first alerts and visually undifferentiated diagnostics with concise action-oriented feedback plus expandable technical detail, preserving typed validation issues and readable partial evidence.

<!-- MID-PHASE-HANDOFF:3 -->
### ↳ Phase 3 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 5 completed · recommendation: handoff because this session loaded the complete change and ledger context, implemented five stage-surface tasks, exercised broad regression suites, and ran four real backend/browser smoke cycles while Section 6 is a distinct acceptance workload · user chose: handoff
**Boundary assessment:** No platform context meter was available. Section 6 contains three acceptance tasks: headed desktop/narrow browser coverage, comparison with the accepted Open Design bundle and review-loop resolution, and final build/regression/Playwright gates. No new public implementation seam or runtime integration obligation is known. Handoff recoverability is high because the route-preservation decisions, RED/GREEN evidence, smoke results, Open Design retrieval contract, and exact next task are durable in repository artifacts; a fresh session can begin directly with browser acceptance rather than retaining implementation-session detail.
**Progress:** 21/24 · Phase 3: 5/8
**Completed section:** Section 5 — Guided Stage Surfaces
**Next section:** Section 6 — Regression and Browser Validation
**Last completed task:** 5.5 — Layer actionable operator feedback above expandable technical diagnostics while preserving typed issues and partial evidence
**Next task:** 6.2 — Add headed desktop/narrow browser coverage for the project browser, a representative mid-pipeline stage, and Review & Publish
**Test directory:** tests/21_redesign-guided-frontend-workflow/

**Focused verification:**
- `npm test -- tests/21_redesign-guided-frontend-workflow` → 9 files passed, 27 tests passed
- `npm run build` → clean TypeScript build
- `git diff --check` → passed
- `openspec instructions apply --change "redesign-guided-frontend-workflow" --json` → ready; 21/24 complete; tasks 6.2–6.4 remain

**RED/GREEN evidence since previous handoff:**
- 5.1 behavior boundary: RED proved `SelectedStageComposition` was absent and could not render; GREEN proved its public purpose, state, owner-supplied primary action, prerequisites, working content, completion condition, and collapsed diagnostics contract. The focused redesign suite passed 25/25 and the build was clean.
- 5.2 runtime behavior: RED proved Sources and editorial routes lacked the shared selected-stage region; GREEN covered Sources, Research Brief, Script, and Storyboard while preserving their controls. Fifty-five focused tests and the build passed; a disposable real backend/Vite smoke reached all four regions with controls intact and no overflow.
- 5.3 runtime behavior: RED proved Narration & Subtitles lacked the shared region; GREEN covered Narration & Subtitles and Render while retaining gating, package selection, polling, recovery, partial reads, and quality behavior. The 192-test focused batch passed with one opt-in skip and the build was clean; real runtime smoke reached both stages with controls intact and no alerts or overflow.
- 5.4 runtime behavior: RED proved Review & Publish lacked the shared region; GREEN preserved the distinct deliverable-consumption surface. Ninety-nine focused tests and the build passed; real runtime smoke reached the composed route with no alert or overflow.
- 5.5 runtime behavior: RED exposed a raw transport string as the primary unnamed alert after a refresh failure; GREEN presents concise actionable feedback first and retains transport detail in a collapsed diagnostic region. The 160-test focused batch and build passed; real runtime smoke stopped the backend after a successful read and verified recovery guidance, preserved controls, collapsed fetch detail, and no overflow.

**Changed public surfaces and carried decisions:**
- `src/frontend/presentation-components.tsx`: `SelectedStageComposition` and `ActionableFeedback` are exported display-only boundaries; `InspectorRegion` and `RecoveryNotice` support layered diagnostic and recovery presentation.
- `src/frontend/App.tsx`: all seven route-backed stages use the shared guided composition; route owners still supply valid actions and retain mutation authority. The internal `outputs` ID remains operator-facing Review & Publish.
- `src/frontend/styles.css`: selected-stage and actionable-feedback styling extends the repository-owned `--vc-*` design system without adding a runtime UI framework.
- Operator guidance is concise and action-oriented; typed validation, readable partial evidence, and technical transport detail remain available. Presentation must not manufacture action validity or bypass recovery gates.
- Existing URL-backed render-package selection, route loading, polling, project switching, artifact operations, media/output consumption, and keyboard behavior remain owned by their existing application paths.

**Required artifacts and evidence:**
- `openspec/changes/redesign-guided-frontend-workflow/open-design-handoff.md`: retrieve project `video-creator-guided-frontend`, entry `video-creator-prototype.html`, before Task 6.3; the daemon remains a development prerequisite only.
- `tests/21_redesign-guided-frontend-workflow/selected-stage-composition.test.tsx`, `feedback-layering.test.tsx`, and `workflow-navigator.test.tsx`: focused contracts for shared composition, feedback hierarchy, and all seven stages.
- `tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx`: intentional regression adjustment for the layered safe error message; preserve the underlying recovery behavior.
- Phase 2's recorded design divergence remains for Task 6.3: compare the exact backend ISO timestamp shown in semantic `<time>` markup with the accepted design's conversational last-activity treatment without weakening exact `dateTime` evidence.

**Integration ledger state:** Project index: 22 Closed, 1 Deferred, 0 Open, 0 In progress; change-local: ICL-1 Closed, ICL-2 Closed. PIL-23 remains archived Closed and cross-linked to the Open Design dependency. PIL-6 remains validly Deferred to `wire-agent-handoff-local-shell` and is unrelated. Section 5 added no package, environment, credential, port, provider/model, persistence, backend route, or runtime registration obligation.
**Unresolved obligations:**
- Task 6.2 must prove headed desktop/narrow behavior, keyboard navigation, primary-action visibility, media containment, and absence of horizontal overflow on the three representative surfaces.
- Task 6.3 must retrieve and compare the accepted Open Design bundle, run review for material deviations, resolve relevant inconsistencies, and explicitly settle the recorded timestamp-presentation divergence.
- Task 6.4 must run and record the final TypeScript, focused frontend, relevant regression, and Playwright gates; any unrelated finding may be deferred only with explicit documentation and without weakening acceptance.

**Resume:** Clear context → `/opsx:apply redesign-guided-frontend-workflow`
<!-- END-MID-PHASE-HANDOFF:3 -->

## 6. Regression and Browser Validation

- [x] 6.2 Add headed browser coverage for the project browser, representative mid-pipeline stage, and Review & Publish at desktop and narrow widths, including keyboard navigation, primary-action visibility, media containment, and horizontal-overflow checks.
- [x] 6.3 Compare the implemented representative screens against the accepted Open Design artifacts, run the Open Design review loop for material deviations, and resolve design-system or interaction inconsistencies.
- [x] 6.4 Run the TypeScript build, focused frontend suites, full relevant regression suite, and Playwright workflow; document any intentionally deferred non-redesign findings without weakening the acceptance gates.

<!-- MID-PHASE-HANDOFF:3 -->
### ↳ Phase 3 Paused — Task Boundary Handoff after 6.3
> User-selected mid-phase handoff. Phase 3 remains incomplete; resume directly at Task 6.4 and do not repeat completed Task 6.3 work.

**Status:** INCOMPLETE — this is not phase completion
**Recommendation:** Handoff and stop because Task 6.3 is fully verified, Task 6.4 is a distinct final-gate workload, and the remaining session quota is constrained.
**User choice:** Write a mid-phase handoff and stop for a fresh session.
**Trigger:** Weekly quota fell to 4% during Task 6.3. The user requested a recoverable handoff, pushed it, resumed on a protected successor branch, completed 6.3, then explicitly chose not to continue into 6.4.
**Progress:** 23/24 tasks complete · Phase 3: 7/8 complete
**Completed boundary:** Tasks 6.2–6.3 — representative headed browser coverage and accepted-design comparison/review closure
**Last completed task:** 6.3 — Open Design comparison, material-deviation resolution, and review loop
**Next task:** 6.4 — final build, focused, regression, and Playwright gates
**Branch:** `redesign-guided-frontend-workflow-3` (the user explicitly protected branch `-2` and authorized changes only on this successor)
**Test directory:** `tests/21_redesign-guided-frontend-workflow/`

**Task 6.3 state and design-review evidence:**
- Retrieved Open Design project `video-creator-guided-frontend`, entry `video-creator-prototype.html`; retrieval was complete (`truncated: false`).
- Initial Open Design design-review run `19029225-a722-4845-a8c1-bec282e7c0af` succeeded. Its studio URL was `http://127.0.0.1:44461/projects/video-creator-guided-frontend/conversations/2aaaf5bf-1f33-4ec7-bf8a-4cc7f04fefcf`; the generated report is `/home/miika/tools/open-design/.od/projects/video-creator-guided-frontend/implementation-review.md`.
- The initial review recommended FAIL pending seven observable corrections: a prominent route-valid selected-stage action; compact narrow navigation; complete ARIA tab semantics; project health beyond provider summary; selected Review & Publish deliverable before the catalogue; clearer heading/control hierarchy; and human-readable visible activity time while preserving machine-readable time.
- Changes addressing all seven findings received the required post-fix Open Design re-review. Run `bea9c784-d42f-49d6-8cf1-57ec2fda436d` succeeded with **PASS**, reporting no material remaining deviations; the final report is `/home/miika/tools/open-design/.od/projects/video-creator-guided-frontend/implementation-review-final.md`. No new product/design choice was opened.

**Accepted implementation:**
- `src/frontend/presentation-components.tsx`: conversational visible activity time with exact `<time dateTime>`, primary Resume styling, and numbered workflow tabs with IDs, `aria-controls`, roving `tabIndex`, and Arrow/Home/End keyboard focus.
- `src/frontend/App.tsx`: responsive `<details>` workflow disclosure; selected stage as a tab-labelled `tabpanel`; route-valid recommended-action links that point to existing owner controls; expanded project-health summary; selected Review & Publish deliverable before the output catalogue; and primary Download styling hook. Route owners retain mutation and validity authority.
- `src/frontend/styles.css`: heading/control hierarchy, primary/secondary actions, compact disclosure styles, project-health layout, and selected-deliverable styling.
- `tests/21_redesign-guided-frontend-workflow/guided-workflow.playwright.ts`: public assertions for conversational time, route-valid primary action, project health, compact narrow disclosure, keyboard focus/selection, deliverable ordering, Download emphasis, media containment, and no horizontal overflow.
- `tests/21_redesign-guided-frontend-workflow/workflow-navigator.test.tsx`: expectations aligned to the intentional `tab`/`tabpanel` relationship.

**Latest verification:**
- `npm test -- tests/21_redesign-guided-frontend-workflow` → **PASS**, 9 files and 27/27 tests, after the latest disclosure adjustment.
- `npm run build` → **PASS**, clean TypeScript build after the final disclosure-state adjustment.
- First post-change headed Playwright run: desktop passed; narrow failed because selection auto-collapsed the controlled disclosure and a later focus attempt could not reach the hidden Script tab.
- The narrow failure was corrected by keeping an opened disclosure open across stage selection and removing obsolete reopen clicks from the test. Focused Vitest remained 27/27 green.
- The resumed headed rerun `npx playwright test tests/21_redesign-guided-frontend-workflow/guided-workflow.playwright.ts --headed` → **PASS**, 2/2 at 1440×900 and 390×844.

**Completion evidence and next boundary:**
1. `npm test -- tests/21_redesign-guided-frontend-workflow` passed 9 files and 27/27 tests.
2. `npm run build` and `git diff --check` passed.
3. Corrected headed Playwright passed both accepted viewports with action, navigation, keyboard, health, ordering, timestamp, containment, and overflow assertions.
4. Open Design re-review run `bea9c784-d42f-49d6-8cf1-57ec2fda436d` passed all seven prior findings and accepted anchor guidance, native media controls, and system-font fallbacks as non-material production adaptations.
5. The user selected this handoff. A fresh session should begin Task 6.4 without repeating Task 6.3's implementation or review loop unless a cross-check finds the recorded evidence stale.

**Task 6.4 exact final-gate scope:**
1. `npm run build`
2. `npm test -- tests/21_redesign-guided-frontend-workflow`
3. `npm test -- tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx tests/13_production-narration-timeline/narration-operator-workflow.test.tsx tests/18_surface-production-workflow-and-quality tests/19_fix-render-package-handoff-selection tests/20_improve-render-outputs-workflow`
4. `npx playwright test` — run the complete configured Playwright workflow, not only the representative 6.3 file. Browser-command approval from the earlier session was session-scoped; follow the permissions applicable to the fresh session.
5. `git diff --check`, public-surface/dependency resweep, and integration-ledger cross-check. Document an unrelated finding only if it is explicitly deferred without weakening any redesign acceptance gate.
6. If all checks pass, mark 6.4 complete and run the apply skill's final-gate protocol before suggesting verify/archive. Do not describe Phase 3 or the change as complete before that gate.

**Integration closure:** No new package, environment variable, credential, backend route, persistence path, provider/model, port, or runtime registration obligation was introduced. Project index remains 22 Closed, 1 Deferred, 0 Open, 0 In progress; change-local ICL-1 and ICL-2 remain Closed. PIL-23 is archived Closed; PIL-6 remains unrelated and validly Deferred.
**Boundary state:** Task 6.3 is complete. Task 6.4 has not started. The only current repository modification is this task-state/handoff update; the implementation arrived clean at pushed commit `62ac780` on branch `redesign-guided-frontend-workflow-3`.

**Resume:** Clear context → `/opsx:apply redesign-guided-frontend-workflow`
<!-- END-MID-PHASE-HANDOFF:3 -->
