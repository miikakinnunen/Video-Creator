<!-- PHASE-PLAN sections=6 tasks=24 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Design and guidance contract (Sections 1–2 · medium · 7 tasks)
  · Section 1: Open Design Source of Truth (3 tasks, medium)
  · Section 2: Guided Workflow Presentation Model (4 tasks, medium)

Phase 2 — Visual foundation and application shell (Sections 3–4 · heavy · 8 tasks)
  · Section 3: Production-Studio Design System (4 tasks, heavy)
  · Section 4: Project Browser and Workspace Navigation (4 tasks, heavy)

Phase 3 — Stage migration and acceptance (Sections 5–6 · heavy · 9 tasks)
  · Section 5: Guided Stage Surfaces (5 tasks, heavy)
  · Section 6: Regression and Browser Validation (4 tasks, medium)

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

- [ ] 3.1 Translate the accepted Open Design tokens into repository-owned CSS custom properties for color, typography, spacing, radius, elevation, focus, status, and responsive layout without adding a runtime UI framework.
- [ ] 3.2 Add reusable semantic presentation components for project cards, workflow steps, status badges, guidance panels, prerequisite lists, action groups, empty states, recovery notices, inspector/details regions, and media/evidence cards.
- [ ] 3.3 Add component tests for accessible names, semantic status text, focusable controls, non-color state communication, loading announcements, and layered operator-versus-diagnostic feedback.
- [ ] 3.4 Establish the responsive workspace primitives for wide navigation/content/health composition and narrow navigation/content-first reflow without horizontal page overflow.

## 4. Project Browser and Workspace Navigation

- [ ] 4.1 Add failing workflow tests for structured non-duplicated project cards containing title, current or last-valid step, progress, update time, and one unambiguous resume action.
- [ ] 4.2 Replace the duplicated project controls with the Open Design-authored browser and refresh the complete dashboard after project creation so current provider and readiness state is shown.
- [ ] 4.3 Add failing workflow tests for the numbered accessible navigator, inspectable blocked/upcoming stages, semantic stage states, selected-stage persistence, project switching, and the `outputs` to Review & Publish presentation label.
- [ ] 4.4 Implement the responsive workspace shell and guided navigator while preserving the seven internal stage identifiers, existing route loads, URL-backed render-package selection, recovery gating, and keyboard behavior.

## 5. Guided Stage Surfaces

- [ ] 5.1 Introduce the shared selected-stage composition for purpose, current state, recommended next action, prerequisites or blockers, working content, completion condition, and secondary diagnostics.
- [ ] 5.2 Migrate Sources, Research Brief, Script, and Storyboard to the shared composition while preserving source recovery, artifact import/edit, approval, notes, regeneration, and accessible action labels.
- [ ] 5.3 Migrate Narration & Subtitles and Render to the shared composition while preserving their machine-readable next actions, async progress, package handoff selection, partial reads, polling, recovery, quality review, and mutation prerequisites.
- [ ] 5.4 Migrate Outputs to the operator-facing Review & Publish composition while preserving its distinct deliverable-consumption boundary, output selection, video/caption playback, download, path copy, stale evidence, and decision history.
- [ ] 5.5 Replace raw transport-first alerts and visually undifferentiated diagnostics with concise action-oriented feedback plus expandable technical detail, preserving typed validation issues and readable partial evidence.

## 6. Regression and Browser Validation

- [ ] 6.1 Update existing frontend tests only where intentional labels or hierarchy changed, retaining behavior assertions for every existing route-backed workflow and recovery path.
- [ ] 6.2 Add headed browser coverage for the project browser, representative mid-pipeline stage, and Review & Publish at desktop and narrow widths, including keyboard navigation, primary-action visibility, media containment, and horizontal-overflow checks.
- [ ] 6.3 Compare the implemented representative screens against the accepted Open Design artifacts, run the Open Design review loop for material deviations, and resolve design-system or interaction inconsistencies.
- [ ] 6.4 Run the TypeScript build, focused frontend suites, full relevant regression suite, and Playwright workflow; document any intentionally deferred non-redesign findings without weakening the acceptance gates.
