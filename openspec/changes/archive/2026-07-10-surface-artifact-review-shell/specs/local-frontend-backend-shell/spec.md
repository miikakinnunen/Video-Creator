## MODIFIED Requirements

### Requirement: Dashboard exposes workflow stage tabs

The system SHALL provide dashboard tabs for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs.

#### Scenario: Stage navigation uses backend state

- **WHEN** an operator changes stage tabs
- **THEN** the app displays state and available actions for the selected stage using backend responses

#### Scenario: Narration and subtitles use route-backed controls

- **WHEN** the operator opens the Narration/Subtitles tab for a project
- **THEN** the app displays backend narration preview, provider/readiness issues, segment generation controls, segment regeneration controls, subtitle export controls, and burned-in subtitle readiness for the selected project

#### Scenario: Narration preview blocked state is normal tab content

- **WHEN** the operator opens the Narration/Subtitles tab before narration audio has been generated
- **THEN** the backend returns a structured blocked preview payload without a route-level failure and the frontend displays the missing-audio guidance inside the tab

#### Scenario: Render stage uses route-backed preflight and render controls

- **WHEN** the operator opens the Render tab for a project
- **THEN** the app displays backend render preflight status, blocking issues, warnings, render start controls, current attempt status, and preserved logs for the selected project

#### Scenario: Outputs stage shows discovered render artifacts

- **WHEN** the operator opens the Outputs tab for a project
- **THEN** the app displays backend-discovered successful video outputs, registered `.srt` and `.vtt` subtitle artifacts, retry history status, and no-outputs-yet state when no successful render exists

### Requirement: Artifacts can be imported and edited inline

The system SHALL allow operators to import, validate, view, edit, and annotate research brief, script, and storyboard artifacts through the local shell.

#### Scenario: Artifact import validation is visible

- **WHEN** an operator imports an artifact set or handoff output
- **THEN** the app displays the backend validation result and does not present invalid content as active workflow state

#### Scenario: Imported artifact set is visible for review

- **WHEN** a project has a valid active research/script/storyboard artifact set
- **THEN** the Research Brief, Script, and Storyboard tabs display stage-specific artifact content from the active set without requiring the operator to inspect `active.json`

#### Scenario: Active artifact route returns shell read model

- **WHEN** the frontend reads active artifacts for a project with a valid active artifact set
- **THEN** the backend returns a shell read model containing `artifacts`, `approvals`, and `handoffs` arrays rather than the raw artifact service load result

#### Scenario: Research brief fields are reviewable

- **WHEN** the Research Brief tab loads an active artifact set
- **THEN** the tab displays editable research summary fields and any validation or review issues relevant to the research brief stage

#### Scenario: Script fields are reviewable

- **WHEN** the Script tab loads an active artifact set
- **THEN** the tab displays editable script section fields for the required explainer sections and any validation or review issues relevant to the script stage

#### Scenario: Storyboard fields are reviewable

- **WHEN** the Storyboard tab loads an active artifact set
- **THEN** the tab displays editable storyboard scene fields for supported scene text fields and any validation or review issues relevant to the storyboard stage

#### Scenario: Inline edit persists through artifact service

- **WHEN** an operator edits an approved editable field or stage note in the Research Brief, Script, or Storyboard tab
- **THEN** the backend persists the edit through the artifact model and the refreshed stage view shows the updated value

#### Scenario: Artifact import success is visible

- **WHEN** an operator imports a valid artifact set from pasted JSON
- **THEN** the frontend displays a successful import message with the active version and refreshes artifact review state

### Requirement: Approval and regeneration actions use workflow contracts

The system SHALL expose approval state and request-regenerate controls that use the approval workflow and agent handoff contracts.

#### Scenario: Approval control reflects artifact readiness

- **WHEN** a stage artifact is ready for review
- **THEN** the app enables approval controls using approval workflow state returned by the backend

#### Scenario: Ready imported artifacts can be approved from review tabs

- **WHEN** Research Brief, Script, or Storyboard artifact content is ready and has no current approval
- **THEN** the corresponding review tab enables approval with the current artifact version and stage-specific artifact hash supplied by the shell read model

#### Scenario: Regeneration request creates handoff work

- **WHEN** an operator requests regeneration for a supported stage
- **THEN** the backend records the approval workflow action and creates or updates the corresponding handoff request according to the existing handoff contract
