## MODIFIED Requirements

### Requirement: Narration stage exposes one current workflow read model
The system SHALL expose and render one narration-stage read model containing segment audio validity, measured duration, timing quality and cue count, active exports, invalidations, warnings, readiness, last successful action, effective scene pacing policy and its current/stale/blocked state, and a machine-readable recommended next action.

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

#### Scenario: Pause policy changes after restart
- **WHEN** the default production pause changes and the operator refreshes the narration stage
- **THEN** the stage identifies the pacing mismatch and recommends timeline regeneration from existing narration rather than TTS generation


## ADDED Requirements

### Requirement: Existing timeline action generates paced production successors
The system SHALL wire the existing generate-timeline route and command to the production pacing orchestration with the shared runtime policy. The shell SHALL show success only after derived audio, production captions and timeline activate consistently, refresh workflow guidance and direct the operator to successor package preparation. Pacing failures SHALL expose scene/segment identities and actionable recovery through existing narration presentation and survive reload.

#### Scenario: Generate with defaults through normal startup
- **WHEN** the operator invokes Generate timeline with current approved editorial inputs, source WAVs, alignment and source captions
- **THEN** the default backend produces the one-second scene-pause successor without invoking TTS and returns the refreshed stage with package preparation as the next action

#### Scenario: Failure remains visible after reload
- **WHEN** pacing cannot establish a safe scene boundary or caption allocation
- **THEN** the action and refreshed stage show the affected identities and storyboard/alignment/caption recovery, remain incomplete and preserve the same actionable state on reload

#### Scenario: Pause-only command tuning
- **WHEN** a scriptable caller supplies a valid explicit pacing override
- **THEN** it reaches the same orchestration and returns effective policy, successor identities and readiness without requiring project-layout knowledge or claiming the overridden policy is current under a different runtime default

### Requirement: Acoustic refinement uses the existing production recovery workflow
The system SHALL lazily resolve the independent speech-edge provider through
normal backend startup and existing timeline operations when strict aligned-gap
verification requires refinement. Missing or invalid local model/runtime assets,
unsafe evidence and storage failures SHALL have actionable existing-stage recovery
and SHALL NOT silently fall back to unverified cuts or source regeneration.

#### Scenario: Refinement needs an unavailable local model
- **WHEN** current inputs require acoustic refinement but the pinned model/runtime is unavailable or fails identity validation
- **THEN** Generate timeline returns tool-specific setup and regeneration guidance, preserves prior successful state and exposes the same blocker after reload without a runtime download

#### Scenario: Cached edge evidence survives backend restart
- **WHEN** backend restart retains verified source-bound acoustic evidence and only the configured pause changes
- **THEN** existing route and command reuse that evidence, stale the old policy-bound successor and produce a new successor without invoking TTS or alignment
