## MODIFIED Requirements

### Requirement: Frontend opens to project browser

The system SHALL load the Vite/React app into a professionally structured project browser as the first screen, allowing operators to create, select, reopen, and resume projects through one unambiguous primary action per project.

#### Scenario: Initial app view lists available projects

- **WHEN** an operator opens the local app
- **THEN** the first visible view is a project browser with available projects and create/open controls

#### Scenario: Project rows communicate workflow progress

- **WHEN** the project browser has current authoritative workflow state for a loadable project
- **THEN** its structured row or card identifies the project title, current or last valid workflow step, stage progress, last update, and one clearly labeled resume action without duplicating the project in separate control lists

#### Scenario: Project selection opens before readiness completes

- **WHEN** an operator selects a project with a valid manifest and its authoritative readiness read remains pending
- **THEN** the app opens that project's workspace with title, stage navigation, and an accessible checking status while the read remains pending
- **AND** the app presents no recommended or completed stage based only on manifest metadata

#### Scenario: Project switching preserves explicit selection

- **WHEN** an operator switches from one project to another
- **THEN** the app loads metadata and readiness for the newly selected project and clears visible state owned by the previous project

Initial loading SHALL use lightweight manifest discovery without awaiting full domain workflow projection. Discovery-only cards SHALL explicitly show pending workflow status, title/update metadata and one Open project action, without fabricated stage labels or completed-stage counts. Card failures SHALL remain recoverable without hiding other projects. Automatic discovery SHALL NOT launch a full-workspace fan-out of expensive status reads. Project/request-generation guards SHALL prevent older results from overwriting newer authoritative state.

The default shell SHALL use a typed project-entry read backed by validated workspace metadata. That read SHALL support opening the workspace without invoking or awaiting domain workflow projection. The shell SHALL request the canonical dashboard separately to obtain current authoritative readiness and its recommended stage. Until the required evidence is available, readiness-dependent actions SHALL remain unavailable. Independently readable stage content SHALL remain inspectable.

#### Scenario: A delayed workflow does not hide discovered projects

- **WHEN** one discovered project's workflow reader is deferred and another project has a valid manifest
- **THEN** both cards become visible through initial discovery without invoking or awaiting either full workflow reader, with explicit pending status and usable Open project actions

#### Scenario: Pending project resumes at its authoritative stage

- **WHEN** an operator opens a discovery-only card, makes no explicit stage selection, and the current dashboard read succeeds
- **THEN** the shell presents current readiness and selects the backend-reported stage

#### Scenario: A stage remains inspectable while readiness is pending

- **WHEN** the operator selects a stage before the canonical dashboard response arrives
- **THEN** the shell shows independently available stage content and keeps actions without current prerequisite evidence unavailable
- **AND** the canonical response updates workflow guidance while preserving the operator's selected stage and package-task context

#### Scenario: A project entry failure remains local

- **WHEN** the lightweight project-entry read fails or the manifest is missing or invalid
- **THEN** that project exposes scoped recovery on the browser while other discovered projects remain visible and operable

#### Scenario: Older responses cannot regress current progress

- **WHEN** an older discovery, entry, or dashboard response arrives after a newer dashboard or mutation result or project switch
- **THEN** project identity and request-generation checks preserve newer authoritative progress and explicit selection, and a metadata refresh does not replace authoritative progress with pending state

Open/create success and failure responses SHALL respect navigation request ownership. Returning to the browser or starting newer navigation SHALL invalidate older navigation responses. Stale responses SHALL NOT replace the selected workspace, clear newer pending work or attach errors to another project. A late completed creation SHALL be reconciled into its project card without reclaiming navigation.

#### Scenario: Later project opening owns navigation

- **WHEN** opening A is followed by opening B, B succeeds, and an entry or readiness response for A arrives later
- **THEN** B remains selected and A cannot replace its workspace, stage, or package-task selection

#### Scenario: An obsolete failure cannot clear newer work

- **WHEN** an older open/create request fails while newer navigation is pending or after returning to the browser
- **THEN** it cannot clear the newer request's pending state or overwrite current error/navigation state

#### Scenario: Late creation reconciles without navigating

- **WHEN** a project creation finishes after the operator has started newer navigation
- **THEN** the created project is retained in browser data without replacing the newer selected project

The project-entry and background dashboard reads SHALL have abortable observation deadlines and checking feedback in their respective surfaces. The browser SHALL grant the initial background dashboard read and each retry of it 20 minutes from the start of that observation. After a background dashboard failure or expiry, the mounted workspace SHALL retain the current context and offer a fresh read of that project's dashboard.

#### Scenario: Background readiness can finish after the former opening deadline

- **WHEN** the current background dashboard read is still pending after 315 seconds and succeeds before its 20-minute deadline
- **THEN** the browser keeps waiting while the workspace is usable and applies the authoritative result when it arrives

#### Scenario: Background readiness stalls and can be retried

- **WHEN** the background dashboard read reaches its browser deadline
- **THEN** the shell aborts the observation, reports that the browser stopped waiting, and offers a read-only retry in the workspace
- **AND** retry retains the open project and explicit stage selection, starts a new canonical dashboard read, and suppresses any late result from the expired read

#### Scenario: Dashboard retry after creation reopens the existing project

- **WHEN** project creation is confirmed and the subsequent dashboard read fails or expires
- **THEN** the created project remains available and recovery reads the existing project dashboard by ID without resubmitting creation
