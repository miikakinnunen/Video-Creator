## MODIFIED Requirements

### Requirement: Numeric speech operations are reachable through the normal application
The system SHALL construct/inject the shared speech service at default startup and expose read/set/revoke pronunciation operations plus bounded existing-audio preview through public commands and typed HTTP/client contracts. Mutations SHALL require expected revision, exact expression/source binding and validated new-synthesis or existing-audio mode. Normal startup, existing public commands and typed HTTP/client operations SHALL support both rejected-phrase decision variants and return updated availability and recovery. Default startup, public commands and typed HTTP/client operations SHALL also expose grouped new-synthesis review and a revision-checked atomic save for multiple reviewed occurrences. Successful saves SHALL return authoritative updated review state independently of the follow-up workflow read. Missing dependencies and stale requests SHALL return actionable typed results without pretending to save. Preview SHALL accept server-owned expression identity/binding rather than arbitrary paths/times.

#### Scenario: End-to-end pronunciation operation
- **WHEN** an operator reads, saves or revokes a reading through the Narration UI or a scriptable caller
- **THEN** the real service validates/persists it, refreshed stage/workflow state reflects actual prerequisites and restart returns consistent decision history/readiness

#### Scenario: Preview rejects source escape or stale audio
- **WHEN** preview input targets unknown expression ownership, stale binding, changed audio or out-of-bounds support
- **THEN** normal HTTP returns bounded typed recovery without exposing arbitrary project files or allowing blind confirmation

#### Scenario: Saved review updates the next action before any audio exists
- **WHEN** an operator saves the last current eligible pronunciation decision through the Narration panel with no active audio
- **THEN** the stage refresh shows **Generate narration** and saving invokes neither synthesis nor recognition

#### Scenario: Another occurrence remains unresolved
- **WHEN** an operator saves a decision but another requested occurrence still blocks generation
- **THEN** the stage points to the remaining pronunciation review

### Requirement: Narration provides numeric spoken previews and pronunciation recovery
The system SHALL display numeric source text alongside selected spoken wording and selection reason, allow supported alternatives/validated custom text, distinguish draft/saved/stale/revoked decisions and provide save/revoke actions with correct next-step guidance. New-synthesis unresolved semantics SHALL be reachable before audio generation. Existing-audio choices SHALL require contained preview/listening confirmation. Supported numeric recovery SHALL preserve script/caption display and existing recordings; eligible rejected ranges SHALL expose **Use wording as written** and **Set spoken wording**, even with zero available interpretations. The UI SHALL show the original phrase in context, the exact text to be spoken, saved or stale state, and the next explicit action. Semantic errors and ineligible unsupported content SHALL retain ordinary edit/regenerate recovery. Keyboard, narrow layout and stale project/action guards SHALL cover these controls.

#### Scenario: New narration previews a year and percentage
- **WHEN** the operator prepares `in 1989` and `12.5%` for synthesis
- **THEN** Narration shows nineteen eighty nine and twelve point five percent with editable eligible readings and synthesis records the chosen plan

#### Scenario: Resolve a digit-only historical year
- **WHEN** `1989` appears in both script and recognition and automatic reading selection is unresolved
- **THEN** Narration offers a bounded audio preview and year/cardinal/digit reading choices plus validated entry, saves explicit listening confirmation and guides cached refresh/timeline regeneration without requiring script edits or TTS

#### Scenario: Save wording does not claim a safe cut
- **WHEN** a pronunciation is saved but independent cut evidence fails
- **THEN** UI retains the acoustic blocker and does not show timeline/package success from the saved wording or earlier exports

#### Scenario: Project navigation and concurrent save
- **WHEN** a preview/save/revoke response belongs to an earlier project or obsolete revision
- **THEN** current draft/playback/readiness remains protected and the operator receives current-state recovery

#### Scenario: Source speech has a different numeric value
- **WHEN** the operator attempts to enter a different number or unit to match erroneous speech
- **THEN** the server and UI reject the override and direct ordinary script/alignment/audio correction rather than labeling it pronunciation recovery

#### Scenario: Resolve an eligible highlighted phrase directly
- **WHEN** a current rejected occurrence has no selectable interpretation
- **THEN** the Narration panel offers both actions without requiring an interpretation selection, previews the intended provider text, supports save and revoke, and keeps script and caption display wording visible

#### Scenario: Report a measured mismatch after recovery
- **WHEN** recognition later conflicts with the expected spoken wording or lacks reliable measured support
- **THEN** the workflow identifies the affected phrase, shows approved, expected and available observed text, and offers the current bounded original audio when supported
- **AND** it reports the specific recognition or timing failure and directs timing, audio or editorial recovery as appropriate

#### Scenario: Review and save the rejected phrases in one visit
- **WHEN** Narration presents two or more eligible rejected phrases
- **THEN** the operator can open each phrase in context, accept a validated grouping suggestion or adjust its boundaries, preview the wording and save the confirmed set in Narration
- **AND** no editorial approval is required between items, saved status survives reload, and existing current Research Brief, Script and Storyboard approvals stay current

#### Scenario: Finish reviews before one necessary approval pass
- **WHEN** a project contains both recoverable pronunciation items and phrases requiring actual editorial wording edits
- **THEN** Narration exposes all recoverable items, links the others to existing editorial editing, and keeps review and save available while the updated active script waits for approval
- **AND** the operator can finish the required edits and reviews without intermediate approvals, approve each actually affected editorial stage once for the resulting version, and return to Narration with unaffected prior and newly saved decisions still resolved

#### Scenario: Report a saved batch when workflow refresh is unavailable
- **WHEN** the batch commits but the follow-up workflow read fails or times out
- **THEN** the panel acknowledges the save, preserves unsubmitted drafts, and provides read-only recovery of current readiness without replaying the mutation
