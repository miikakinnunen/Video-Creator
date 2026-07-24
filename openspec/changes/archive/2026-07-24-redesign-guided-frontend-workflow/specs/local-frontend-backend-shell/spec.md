## MODIFIED Requirements

### Requirement: Frontend opens to project browser

The system SHALL load the Vite/React app into a professionally structured project browser as the first screen, allowing operators to create, select, reopen, and resume projects through one unambiguous primary action per project.

#### Scenario: Initial app view lists available projects

- **WHEN** an operator opens the local app
- **THEN** the first visible view is a project browser with available projects and create/open controls

#### Scenario: Project rows communicate workflow progress

- **WHEN** the project browser displays a loadable project
- **THEN** its structured row or card identifies the project title, current or last valid workflow step, stage progress, last update, and one clearly labeled resume action without duplicating the project in separate control lists

#### Scenario: Project selection opens last valid stage

- **WHEN** an operator selects a project with existing workflow state
- **THEN** the app opens the project dashboard at the last valid stage reported by the backend

#### Scenario: Project switching preserves explicit selection

- **WHEN** an operator switches from one project to another
- **THEN** the app reloads dashboard state for the newly selected project and no longer shows stale state from the previous project

### Requirement: Dashboard exposes workflow stage tabs

The system SHALL provide an accessible ordered workflow navigator for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs; it SHALL present these stages as numbered production steps, SHALL keep every stage inspectable, and SHALL present Outputs to operators as the Review & Publish deliverable-consumption step while preserving the existing `outputs` stage identifier. Render SHALL guide package handoff through publish review, while Outputs SHALL remain a distinct deliverable-consumption surface for technical, review, and publish candidates.

#### Scenario: Stage navigation uses backend state

- **WHEN** an operator changes workflow steps
- **THEN** the app displays state and available actions for the selected stage using backend responses

#### Scenario: Navigator communicates stage state

- **WHEN** project stage badges and readiness summaries identify completed, current, blocked, failed, stale, or not-yet-started work
- **THEN** the navigator presents a corresponding operator-facing complete, current, needs-attention, blocked, stale, or upcoming state using text or accessible labeling in addition to color

#### Scenario: Blocked and future stages remain inspectable

- **WHEN** an operator selects a stage whose mutation prerequisites are not satisfied
- **THEN** the app opens that stage, explains its purpose and unmet prerequisites, and leaves invalid mutations unavailable without preventing inspection

#### Scenario: Narration and subtitles use route-backed controls

- **WHEN** the operator opens the Narration/Subtitles step for a project
- **THEN** the app displays backend narration preview, provider/readiness issues, segment generation controls, segment regeneration controls, subtitle export controls, and burned-in subtitle readiness for the selected project

#### Scenario: Narration preview blocked state is normal tab content

- **WHEN** the operator opens the Narration/Subtitles step before narration audio has been generated
- **THEN** the backend returns a structured blocked preview payload without a route-level failure and the frontend displays the missing-audio guidance inside the step

#### Scenario: Render stage uses route-backed production workflow

- **WHEN** the operator opens the Render step for a project
- **THEN** the app presents an explicit package-request, external-authoring, import, approval, render, assessment, and review sequence with one lifecycle-valid primary next action and labeled supporting evidence

#### Scenario: Outputs stage exposes consumable deliverables

- **WHEN** the operator opens the Review & Publish step with a successful discovered render
- **THEN** the app displays labeled technical-render, review-candidate, publish-candidate, stale-assessment, and decision history metadata, embeds the selected video and captions when available, and offers download and copy-project-relative-path actions without duplicating Render's mutation workflow

## ADDED Requirements

### Requirement: Frontend design originates in Open Design

The frontend visual and interaction design SHALL be authored and reviewed in a dedicated Open Design project before production UI implementation, and the implementation SHALL preserve the accepted artifact's design system and representative workflow composition while adapting it to repository behavior and accessibility contracts.

#### Scenario: Representative designs establish the system

- **WHEN** implementation of the redesign begins
- **THEN** Open Design contains retrievable artifacts for the project browser, a representative Script or Storyboard workspace, and the Review & Publish experience across normal, blocked or needs-attention, and completed states

#### Scenario: Narrow-width behavior is designed before implementation

- **WHEN** the Open Design artifact set is reviewed
- **THEN** it demonstrates how workflow navigation, next-action guidance, primary content, and contextual health reflow at a narrow viewport without hiding required actions

#### Scenario: Open Design output is validated before translation

- **WHEN** representative artifacts have been generated
- **THEN** they receive a design critique and browser-preview validation before their tokens, components, and layouts are translated into the React frontend

### Requirement: Workspace guides the current production step

The frontend SHALL use existing dashboard, readiness, recovery, and stage action responses to explain the selected step's purpose, current status, lifecycle-valid recommended action when one exists, prerequisites or blockers, and completion condition without making browser-derived guidance authoritative for mutation validity.

#### Scenario: Actionable stage presents one primary next action

- **WHEN** the selected stage exposes a currently valid recommended or primary operation
- **THEN** the workspace emphasizes that operation, explains why it is next, and retains supporting operations at lower visual priority

#### Scenario: Blocked stage explains prerequisites

- **WHEN** the selected stage has no valid mutation because required configuration, input, approval, or upstream evidence is missing or stale
- **THEN** the workspace identifies the blocker and required resolution instead of presenting an invalid primary action

#### Scenario: Completed stage explains continuation

- **WHEN** the selected stage satisfies its current completion condition
- **THEN** the workspace identifies it as complete and points to the next incomplete or needs-attention step using current backend state

#### Scenario: Guidance never overrides route-backed validity

- **WHEN** frontend presentation guidance and current route-backed action state are evaluated
- **THEN** mutation availability follows the route-backed state and the frontend does not enable an operation solely because a display heuristic recommends it

### Requirement: Workflow surfaces use a consistent professional hierarchy

The frontend SHALL apply one responsive production-studio visual system and shared stage composition across all seven workflow stages, distinguishing navigation, project context, primary work, status, actionable feedback, recovery, evidence, and optional diagnostics through consistent tokens and components.

#### Scenario: Routine and exceptional information have distinct priority

- **WHEN** a stage contains normal content, a recommended action, warnings, blocking issues, recovery choices, and technical diagnostics
- **THEN** the recommended action and blocking recovery are visually and semantically prominent while raw paths, payloads, logs, and diagnostic metadata remain available in secondary inspector regions

#### Scenario: Partial evidence remains visible

- **WHEN** one stage subread fails while other workflow content or evidence remains readable
- **THEN** the app preserves the readable content, presents concise action-oriented failure guidance, and keeps technical error detail secondary

#### Scenario: Semantic states do not depend on color

- **WHEN** the UI renders stage, approval, render, assessment, recovery, or deliverable status
- **THEN** text or accessible labeling communicates the state and any color or icon treatment is supplementary

#### Scenario: Narrow workspace preserves task priority

- **WHEN** the application is used at a narrow viewport
- **THEN** workflow navigation remains operable, the selected step and recommended action precede secondary project health and diagnostics, controls do not require horizontal page scrolling, and media remains contained within the viewport

### Requirement: Guided frontend behavior has regression coverage

The system SHALL include frontend presentation and workflow tests for the project browser, workflow navigator, stage guidance, semantic status, recovery hierarchy, and responsive structure while retaining existing mutation and route-integration coverage.

#### Scenario: Presentation helpers cover workflow states

- **WHEN** frontend unit tests exercise complete, current, blocked, stale, upcoming, partial-data, and recovery fixtures
- **THEN** the derived navigator status and guidance remain consistent with the supplied typed shell responses

#### Scenario: Workflow tests preserve operator actions

- **WHEN** the redesigned frontend workflow tests run
- **THEN** project selection, stage inspection, source operations, artifact review and approval, narration operations, render packaging, quality review, output consumption, and recovery remain reachable through accessible roles and labels

#### Scenario: Browser validation covers representative widths

- **WHEN** the headed browser workflow runs against the redesigned shell
- **THEN** it verifies the project browser, a mid-pipeline stage, and Review & Publish at desktop and narrow widths without inaccessible navigation, clipped primary actions, or horizontal page overflow
