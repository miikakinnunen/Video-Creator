## MODIFIED Requirements

### Requirement: Narration stage exposes one current workflow read model
The system SHALL expose and render one narration-stage read model containing segment audio validity, measured duration, timing quality and cue count, active exports, invalidations, warnings, readiness, last successful action, effective scene pacing policy and its current/stale/blocked state, a machine-readable recommended next action, typed source-bound references for optional transition review, and omitted-pause outcomes. The stage SHALL load boundary candidates and saved decisions through the dedicated review operation when the user opens a transition. Current coherent omitted-pause successors SHALL remain eligible for package/render progression; the stage SHALL distinguish optional pacing improvement from hard prerequisites. The stage SHALL expose backend eligibility and the original timed passage for a reviewable wording and sentence-break decision, together with the proposed break in the approved script and the corresponding observed passage. Blocking failures and non-blocking caption-correction warnings SHALL have distinct presentation; identical diagnostic identities SHALL appear once without hiding distinct words or timestamps. Existing stale-script narration regeneration, timing-generation recovery and optional versus required numeric pronunciation presentation SHALL remain available; boundary review SHALL NOT replace those recovery actions or require confirmation of resolved words.

#### Scenario: Read current narration workflow
- **WHEN** the Narration/Subtitles tab loads or refreshes after an action
- **THEN** the backend returns the complete current stage model and the frontend renders mutually consistent segment, timing, export, and readiness state

#### Scenario: Display legacy recovery
- **WHEN** the stage model contains metadata-only legacy narration
- **THEN** the frontend identifies it as non-renderable and presents the production regeneration action instead of showing the stage complete

#### Scenario: Listen to a caption correction
- **WHEN** an operator selects **Listen to original audio** on a current caption correction with verified source support
- **THEN** the shell plays a bounded excerpt from that original registered recording around the measured interval
- **AND** opening or playing the excerpt records no approval, and a stale warning cannot load audio from a different narration version

#### Scenario: Listen to a blocking caption mismatch
- **WHEN** a current caption blocker identifies a measured interval in the original registered narration
- **THEN** the shell offers **Listen to original audio** on that blocker and preserves the playback control when duplicate reports of the blocker are merged
- **AND** playback leaves the blocker and all review state intact, and stale preview IDs cannot load audio from a different narration version

#### Scenario: Accept the approved wording of a measured caption mismatch
- **WHEN** a bounded nonnumeric wording mismatch has current measured word support and lacks enough exact context for automatic correction
- **THEN** the shell enables **Accept approved wording** after the operator plays the complete excerpt
- **AND** that decision applies only to the same approved script and original alignment when captions are refreshed, without changing audio or raw recognition
- **AND** changed numeric meaning and negation remain ineligible, and accepted words do not supply automatic anchor or cut evidence

#### Scenario: Confirm an equivalent numeric representation
- **WHEN** an eligible measured caption blocker differs in presentation and the app verifies identical numeric meaning and surrounding lexical wording
- **THEN** the shell enables **Confirm equivalent number** after the operator plays the complete excerpt
- **AND** refresh can use that source-bound decision without regenerating audio or repeating editorial approvals

#### Scenario: Formatting failure has distinct recovery guidance
- **WHEN** current verified audio has a durable caption formatting blocker
- **THEN** the stage recommends reviewing the caption failure rather than treating missing formatted cues as proof of missing speech alignment, and exposes affected segment/cue, meaningful timing measurements and remediation

#### Scenario: Alignment genuinely requires generation
- **WHEN** speech alignment is missing or bound to superseded audio without a current formatting blocker
- **THEN** the stage continues to recommend timing generation and distinguishes that prerequisite from a rejected display allocation

#### Scenario: Pause policy changes after restart
- **WHEN** the default production pause changes and the operator refreshes the narration stage
- **THEN** the stage identifies the pacing mismatch and recommends timeline regeneration from existing narration rather than TTS generation

#### Scenario: Show the actual boundary failure once
- **WHEN** pacing fails on an incoming word with unsupported reference, runtime setup, endpoint uncertainty, crop disagreement or ambiguous quiet intervals
- **THEN** the stage identifies the actual scene/section/segment/word and recovery category, separates caption warnings, and does not report the first scene as the owner of an unrelated later failure


#### Scenario: Preserve stale-script narration recovery
- **WHEN** existing verified audio and exports belong to a superseded script version
- **THEN** the stage recommends explicit narration generation and enables that action before downstream timing/timeline preparation

#### Scenario: Older timing needs current numeric authority
- **WHEN** current pronunciation plans/choices pass validation but persisted timing predates the required numeric reconciliation format
- **THEN** the stage reports missing current timing and offers Generate subtitle timing, which reuses only current valid cached alignment, without requiring per-word pronunciation confirmation

#### Scenario: Resolved pronunciation remains optional
- **WHEN** an occurrence has a resolved reading and no current occurrence-specific blocker or stale decision
- **THEN** its pronunciation controls are labeled optional; an unresolved interpretation or genuine recording-specific issue is highlighted for its exact occurrence without marking unrelated resolved words as requiring confirmation

#### Scenario: Review a proposed sentence break in Narration
- **WHEN** an eligible caption blocker has one current proposed measured sentence break and needs listening review
- **THEN** Narration shows the observed and proposed passages with their breaks, plays the original excerpt across the mismatch and break, and enables **Confirm wording and sentence break** after full playback
- **AND** saving shows that the decision is ready to apply with **Refresh captions from existing alignment**, and stale candidates or replies cannot save or activate a decision for a changed source

#### Scenario: Show ordinary recovery for an ineligible break
- **WHEN** the backend cannot locate one safe reviewable passage or cannot serve its full original preview
- **THEN** Narration explains the issue and offers **Retry subtitle timing** while retaining scoped segment regeneration for incorrect speech
