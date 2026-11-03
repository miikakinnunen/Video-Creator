## ADDED Requirements

### Requirement: Typed manifest discovery is reachable from initial browser loading
The default backend SHALL expose `GET /api/projects/discovery` backed by workspace manifest discovery, returning a distinct typed discovery DTO with project identity, title/update metadata, pending workflow state and guided discovery issues. The typed API client and initial frontend load SHALL use it. Existing `GET /api/projects` SHALL retain its authoritative summary contract. Discovery SHALL NOT invoke narration, timeline, render or other domain readiness/projection services.

#### Scenario: Discovery reaches the browser through normal startup
- **WHEN** the frontend starts against the default backend with workspace manifests and a workflow service that would remain pending
- **THEN** the discovery route/client supplies cards without calling that service or waiting for full projection

#### Scenario: Invalid manifest retains guided recovery
- **WHEN** discovery encounters invalid project metadata or non-project folders
- **THEN** it preserves workspace guided recovery for invalid projects and excludes non-project folders without presenting either as validated workflow state

## MODIFIED Requirements

### Requirement: Frontend opens to project browser

The system SHALL load the Vite/React app into a professionally structured project browser as the first screen, allowing operators to create, select, reopen, and resume projects through one unambiguous primary action per project.

#### Scenario: Initial app view lists available projects

- **WHEN** an operator opens the local app
- **THEN** the first visible view is a project browser with available projects and create/open controls

#### Scenario: Project rows communicate workflow progress

- **WHEN** the project browser has current authoritative workflow state for a loadable project
- **THEN** its structured row or card identifies the project title, current or last valid workflow step, stage progress, last update, and one clearly labeled resume action without duplicating the project in separate control lists

#### Scenario: Project selection opens last valid stage

- **WHEN** an operator selects a project with existing workflow state
- **THEN** the app opens the project dashboard at the last valid stage reported by the backend

#### Scenario: Project switching preserves explicit selection

- **WHEN** an operator switches from one project to another
- **THEN** the app reloads dashboard state for the newly selected project and no longer shows stale state from the previous project

Initial loading SHALL use lightweight manifest discovery without awaiting full domain workflow projection. Discovery-only cards SHALL explicitly show pending workflow status, title/update metadata and one Open project action, without fabricated stage labels or completed-stage counts. Card failures SHALL remain recoverable without hiding other projects. Opening SHALL obtain current authoritative dashboard/resume state. Automatic discovery SHALL NOT launch a full-workspace fan-out of expensive status reads. Project/request-generation guards SHALL prevent older results from overwriting newer authoritative state.

#### Scenario: A delayed workflow does not hide discovered projects
- **WHEN** one discovered project's workflow reader is deferred and another project has a valid manifest
- **THEN** both cards become visible through initial discovery without invoking or awaiting either full workflow reader, with explicit pending status and usable Open project actions

#### Scenario: Pending project opens at its authoritative stage
- **WHEN** an operator opens a discovery-only card
- **THEN** the existing open route recalculates current readiness and selects the backend-reported stage rather than a manifest-derived or browser-invented stage

#### Scenario: A project status failure remains local
- **WHEN** opening or refreshing one card fails
- **THEN** that project exposes recoverable failure/retry state while other discovered projects remain visible and operable

#### Scenario: Older responses cannot regress current progress
- **WHEN** an older discovery or project-detail response arrives after a newer dashboard/mutation result or project switch
- **THEN** project identity and request-generation checks preserve the newer authoritative progress and selected project, while a metadata refresh does not replace it with pending state


Open/create success and failure responses SHALL respect navigation request ownership. Returning to the browser or starting newer navigation SHALL invalidate older navigation responses; stale responses SHALL NOT replace the selected dashboard, clear newer pending work or attach errors to another project. A late completed creation SHALL be reconciled into its project card without reclaiming navigation.

#### Scenario: Later project opening owns navigation
- **WHEN** opening A is followed by opening B, B succeeds, and A succeeds later
- **THEN** B remains selected and A cannot replace its dashboard or package-task selection

#### Scenario: An obsolete failure cannot clear newer work
- **WHEN** an older open/create request fails while newer navigation is pending or after returning to the browser
- **THEN** it cannot clear the newer request's pending state or overwrite current error/navigation state

#### Scenario: Late creation reconciles without navigating
- **WHEN** a project creation finishes after the operator has started newer navigation
- **THEN** the created project is retained in browser data without replacing the newer selected project


### Requirement: Shell workflow progression is projected from current domain evidence
The local backend SHALL project the canonical ordered shell stages from current source approval, active editorial artifacts, editorial approvals, narration readiness, render workflow, output evidence, and relevant persisted failure or stale state. Authoritative project list, open, select, resume, and readiness responses SHALL use the same projection and SHALL NOT depend on raw manifest stage keys matching shell stage identifiers.

#### Scenario: Approved sources resume at editorial import
- **WHEN** a project has a current source approval and no active editorial artifact bundle
- **THEN** the shell reports Sources complete and resumes at Research Brief with guidance to generate and import the artifact bundle

#### Scenario: Imported bundle resumes at Research Brief
- **WHEN** a project has current approved sources and a valid active research/script/storyboard artifact bundle without a current research approval
- **THEN** the shell reports Research Brief as the current resume stage even when the manifest registers the bundle under a producer-oriented `artifacts` stage

#### Scenario: Editorial approvals advance in order
- **WHEN** the active bundle is ready and Research Brief, Script, or Storyboard receives its current approval
- **THEN** the projection advances the resume stage to Script, Storyboard, or Narration/Subtitles respectively

#### Scenario: Blocking review flag keeps editorial recovery visible
- **WHEN** an active artifact bundle contains an unresolved blocking review flag
- **THEN** the shell resumes at the earliest affected editorial review stage, displays the blocker, and does not enable approval that the artifact service rejects

#### Scenario: Reopen preserves projected progression
- **WHEN** an operator closes and reopens or reloads a project after source approval, artifact import, or editorial approval
- **THEN** the backend recomputes the same resume stage and readiness from durable domain state

#### Scenario: Partial downstream read preserves earlier progression
- **WHEN** a later-stage dependency is unavailable while source, artifact, or approval state remains readable
- **THEN** the shell preserves the readable earlier-stage projection and marks only affected later stages unavailable or blocked

The separate manifest-discovery response SHALL identify workflow status as pending and SHALL NOT claim authoritative progression. The existing authoritative project-list contract and source-read/initialization ordering SHALL remain unchanged.

#### Scenario: Discovery and authoritative listing have explicit separate contracts
- **WHEN** a caller uses manifest discovery instead of the existing canonical project-list route
- **THEN** discovery returns pending workflow state without full readiness reads, while canonical list/open/select/resume/readiness continue to agree on authoritative progression

