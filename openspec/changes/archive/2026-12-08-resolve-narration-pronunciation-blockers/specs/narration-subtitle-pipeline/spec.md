## MODIFIED Requirements

### Requirement: Subtitle timing is generated from narration timing
The system SHALL create versioned production speech timing from verified narration audio and SHALL NOT report subtitle readiness from estimated duration-only metadata. Effective caption wording SHALL consume the current validated script-word reconciliation result, preserve raw recognition and measured timing, and distinguish accepted replacements from unresolved correspondence. Numeric speech-plan/choice mappings SHALL be validated against current source identity and raw measured support before caption publication; speech words SHALL NOT replace numeric display solely to satisfy the acoustic model. Changed retrospective reference authority SHALL permit explicit cached caption refresh when current raw alignment is reusable, without implicit TTS/recognition. The system SHALL use the current audio-bound reviewed range in initial subtitle generation and cached caption refresh. It SHALL reconcile the expected spoken range against uniquely supported original measured recognition and publish the exact approved display wording in rich JSON, SRT and VTT under normal readability rules. The correspondence SHALL retain original measured IDs and outer support, grouping inseparable spans without fabricating internal word timings. The system SHALL preserve raw recognition, source audio and historical captions. A speech decision alone SHALL NOT establish what the recording said or waive a semantic mismatch, missing support, ambiguity or formatting failure.

#### Scenario: Generate production timing from audio
- **WHEN** all required narration segments have verified audio streams
- **THEN** the system transcribes or aligns each segment into phrase timing with optional word timing, confidence, provenance, and bindings to current audio hashes

#### Scenario: Block timing without required audio
- **WHEN** at least one required script segment lacks verified renderable audio
- **THEN** the system reports subtitle timing as blocked with the affected segment IDs

#### Scenario: Reject stale timing after audio change
- **WHEN** stored speech timing references a superseded segment audio hash
- **THEN** the system reports that timing as stale and excludes it from subtitle and timeline readiness

#### Scenario: Distinguish formatting failure from alignment absence
- **WHEN** alignment exists for verified unchanged audio but bounded caption allocation fails
- **THEN** the system persists a specific formatting blocker, preserves successful history and audio, withdraws invalid active caption registrations, and keeps export/timeline/render readiness blocked after restart without claiming that alignment is merely absent

#### Scenario: Successful caption successor clears failure
- **WHEN** normal timing generation subsequently produces valid current captions and export/timeline regeneration completes
- **THEN** durable formatting failures clear, successor artifacts are registered with matching current identities, previous successful history remains inspectable, and readiness reflects the current successor inputs

#### Scenario: Accepted equivalent still uses approved spelling
- **WHEN** measured “Schrodinger” or a contextual recognition variant corresponds uniquely to approved “Schrödinger” or “Geiger”
- **THEN** the effective caption uses approved spelling even if lexical matching already accepted the variant, with recorded correction provenance and unchanged original measurements

#### Scenario: Cached refresh upgrades explicit correction policy
- **WHEN** an operator explicitly refreshes source captions from current unchanged alignment under the new reconciliation policy
- **THEN** generation writes a versioned correction/caption successor without TTS or Whisper calls and invalidates changed downstream bindings normally

#### Scenario: Existing-audio pronunciation refresh preserves measured support
- **WHEN** a current listening-confirmed numeric reading changes correspondence/reference authority for unchanged source WAVs and reusable raw alignment
- **THEN** explicit refresh creates correctly bound caption successors without changing original IDs/timing/confidence or invoking TTS/recognition and normally invalidates downstream production state

#### Scenario: Valid recognition survives unresolved caption correspondence
- **WHEN** structurally valid recognition for current verified audio cannot yet produce reconciled captions
- **THEN** the system retains source-bound reusable raw timing separately from caption readiness, preserves the original-location failure after reload, and permits explicit cached refresh without TTS or Whisper calls

#### Scenario: Export approved wording after pronunciation recovery
- **WHEN** an operator saves an eligible decision, generates narration, and recognition uniquely supports the recorded expected phrase with safe timing
- **THEN** subtitle timing and export succeed for the reviewed range and rich JSON, SRT and VTT use the approved wording with measured support and current provenance

#### Scenario: Recognition writes two spoken mission numbers as digits
- **WHEN** approved `sixteen and seventeen` has a current unchanged review and measured recognition returns `16 and 17` with unique original support
- **THEN** reconciliation verifies both ordered numeric meanings and the connector, preserves all measured IDs and exports the approved words

#### Scenario: Recorded speech or timing differs
- **WHEN** measured recognition says `16 and 19`, a known value is missing, or the reviewed phrase lacks uniquely established positive measured support
- **THEN** timing or export remains blocked with the specific mismatch, and earlier exports are not presented as current for that recording and plan

#### Scenario: Restart, cache refresh and revocation follow provenance
- **WHEN** the backend restarts with a current plan and verified cached measurement
- **THEN** explicit cached refresh retains the approved captions without rerunning recognition or synthesis
- **AND** after a decision changes or is revoked, dependent outputs become stale and the operator is directed to explicitly regenerate the affected narration before timing and export
