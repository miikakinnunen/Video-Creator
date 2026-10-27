## MODIFIED Requirements

### Requirement: Narration actions surface outcomes and invalidation
The system SHALL return an action outcome plus the refreshed narration-stage model for every successful narration mutation and SHALL display what changed and what must happen next. It SHALL offer an explicit secondary refresh of source captions from current cached alignment without requesting TTS or speech-recognition inference, and SHALL retain ordinary timing generation as a separate action.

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

#### Scenario: Refresh captions from unchanged alignment
- **WHEN** current verified audio and reusable raw alignment exist and the operator chooses Refresh captions from existing alignment
- **THEN** the existing timing route selects reuse-current, returns corrected source-caption state and downstream invalidation, and invokes neither TTS nor Whisper

#### Scenario: Cached refresh prerequisite is missing
- **WHEN** reusable alignment is missing or stale
- **THEN** the refresh action explains that prerequisite and normal timing generation remains the relevant recovery without silently changing the selected operation

#### Scenario: Automatically corrected recognition is successful
- **WHEN** normal subtitle timing generation or explicit cached refresh resolves a qualifying anchor-span conflict
- **THEN** the existing route/command returns success and the Narration UI continues normal progression without a blocking error or extra approval, while exposing concise original/approved passage and interval details with a non-blocking listening warning

#### Scenario: Unresolved correspondence identifies its actual passage
- **WHEN** a conflict cannot satisfy the bounded reconciliation contract
- **THEN** the action and reload stage expose its original observed/approved passages, affected segment, available timing/anchor evidence, reason and relevant existing retry or segment-regeneration recovery without blaming a later matched word or instructing the operator to edit a correct script to fit recognition

