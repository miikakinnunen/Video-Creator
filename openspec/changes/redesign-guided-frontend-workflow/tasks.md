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

Status: Open
Project row: PIL-23
Source: Proposal external dependency and configuration audit
Needed by: —
Required closure:
- Confirm Open Design MCP generation and validation capabilities are reachable with an available agent, or stop with actionable setup guidance rather than bypassing the required design process.
- Generate, critique, browser-validate, and retain the representative artifact bundle before translating it into production React and CSS.
- Record the project ID, artifact entry path, retrieval procedure, and development prerequisite in `open-design-handoff.md`, and confirm no Open Design runtime dependency is added to the application.
Verification:
- Open Design run/artifact evidence, critique and browser-preview results, retrievability check, handoff-file inspection, and `package.json`/build dependency inspection

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Open Design Source of Truth

- [ ] 1.1 Verify the Open Design MCP daemon exposes an available generation agent plus the required design and browser-validation capabilities, provide actionable connect/install guidance if unavailable, then create a dedicated project and generate a structured design brief from the accepted persona, visual direction, workflow sequence, responsive constraints, semantic states, and repository behavior.
- [ ] 1.2 Use Open Design to produce retrievable project-browser, representative Script or Storyboard workspace, and Review & Publish artifacts covering normal, blocked or needs-attention, and completed states plus narrow-width behavior.
- [ ] 1.3 Run Open Design critique and browser-preview validation, resolve material hierarchy, workflow, accessibility, and overflow findings in the Open Design project, and write `open-design-handoff.md` with the development prerequisite, project ID, artifact entry path, and retrieval procedure.

## 2. Guided Workflow Presentation Model

- [ ] 2.1 Add failing frontend tests for deriving ordered complete, current, needs-attention, blocked, stale, and upcoming display states from existing dashboard stage badges, readiness summaries, last-valid-stage state, and selection.
- [ ] 2.2 Implement pure frontend workflow presentation helpers for stage number, operator-facing label, summary, blockers, completion guidance, and optional lifecycle-valid recommended action without changing backend contracts.
- [ ] 2.3 Add tests proving guidance selects only operations exposed by current stage models, treats complete stages as continuation guidance, preserves partial readable state, and never enables mutations through presentation heuristics.
- [ ] 2.4 Add reusable fixtures/builders for normal, empty, blocked, stale, recovery, partial-data, in-progress, and completed project-workflow states without weakening existing domain fixtures.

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
