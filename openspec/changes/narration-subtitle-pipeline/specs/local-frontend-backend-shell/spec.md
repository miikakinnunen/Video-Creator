## MODIFIED Requirements

### Requirement: Dashboard exposes workflow stage tabs

The system SHALL provide dashboard tabs for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs.

#### Scenario: Stage navigation uses backend state

- **WHEN** an operator changes stage tabs
- **THEN** the app displays state and available actions for the selected stage using backend responses

#### Scenario: Narration and subtitles use route-backed controls

- **WHEN** the operator opens the Narration/Subtitles tab for a project
- **THEN** the app displays backend narration preview, provider/readiness issues, segment generation controls, segment regeneration controls, subtitle export controls, and burned-in subtitle readiness for the selected project

#### Scenario: Later render and output stages show readiness placeholders

- **WHEN** Render or Outputs pipelines are not implemented yet
- **THEN** the corresponding tabs show readiness or unavailable states backed by backend route responses without attempting rendering or publishing
