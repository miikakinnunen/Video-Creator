## MODIFIED Requirements

### Requirement: Narration stage exposes one current workflow read model
The system SHALL expose and render one narration-stage read model containing segment audio validity, measured duration, timing quality and cue count, active exports, invalidations, warnings, readiness, last successful action, and a machine-readable recommended next action.

#### Scenario: Read current narration workflow
- **WHEN** the Narration/Subtitles tab loads or refreshes after an action
- **THEN** the backend returns the complete current stage model and the frontend renders mutually consistent segment, timing, export, and readiness state

#### Scenario: Display legacy recovery
- **WHEN** the stage model contains metadata-only legacy narration
- **THEN** the frontend identifies it as non-renderable and presents the production regeneration action instead of showing the stage complete

#### Scenario: Formatting failure has distinct recovery guidance
- **WHEN** current verified audio has a durable caption formatting blocker
- **THEN** the stage recommends reviewing the caption failure rather than treating missing formatted cues as proof of missing speech alignment, and exposes affected segment/cue, meaningful timing measurements and remediation

#### Scenario: Alignment genuinely requires generation
- **WHEN** speech alignment is missing or bound to superseded audio without a current formatting blocker
- **THEN** the stage continues to recommend timing generation and distinguishes that prerequisite from a rejected display allocation


### Requirement: Narration actions surface outcomes and invalidation
The system SHALL return an action outcome plus the refreshed narration-stage model for every successful narration mutation and SHALL display what changed and what must happen next.

#### Scenario: Show timing success and export invalidation
- **WHEN** production timing is regenerated successfully
- **THEN** the frontend displays the success timestamp, states that subtitle exports and the production timeline were invalidated, and recommends subtitle export

#### Scenario: Show segment regeneration consequences
- **WHEN** one segment audio is regenerated successfully
- **THEN** the frontend identifies the segment, displays the new measured duration, and recommends timing regeneration while showing downstream artifacts as stale

#### Scenario: Gate actions by prerequisites
- **WHEN** an action's required script approval, production audio, timing, or formatted cues are absent
- **THEN** the frontend disables or de-emphasizes that action and displays the prerequisite from the stage model

#### Scenario: Stage status follows current readiness
- **WHEN** earlier files exist but active audio, timing, exports, or timeline bindings are missing or stale
- **THEN** the frontend does not show narration complete and displays the current blocking reason and next action

#### Scenario: Subtitle failure remains distinct from earlier audio success
- **WHEN** subtitle generation is blocked after successful segment audio regeneration
- **THEN** the UI labels the earlier success by its operation and presents the current subtitle failure with segment/cue identifiers, meaningful available/required time and actionable remediation without displaying the blocked action as successful

#### Scenario: Retry is explicit and honest
- **WHEN** a persistent formatting blocker is displayed
- **THEN** reviewing that failure is the primary guidance, timing retry remains an available secondary action when audio prerequisites hold, and the UI explains that an unchanged retry may reproduce the failure

#### Scenario: Reload retains actionable blocked state
- **WHEN** the operator reloads or refreshes a narration stage with a durable caption failure
- **THEN** the stage still exposes the same blocker and recovery, remains incomplete despite historical successful files or actions, and renders safely when optional duration fields are absent

#### Scenario: Successful recovery updates guidance
- **WHEN** caption generation succeeds after a formatting failure
- **THEN** the refreshed stage clears the failed-caption guidance and recommends subtitle export followed by timeline generation as those current prerequisites become available

