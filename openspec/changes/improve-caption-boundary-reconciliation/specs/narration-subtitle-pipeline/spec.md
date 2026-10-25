## MODIFIED Requirements

### Requirement: Subtitle timing is generated from narration timing
The system SHALL create versioned production speech timing from verified narration audio and SHALL NOT report subtitle readiness from estimated duration-only metadata. Effective caption wording SHALL consume the current validated script-word reconciliation result, preserve raw recognition and measured timing, and distinguish accepted replacements from unresolved correspondence.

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


## ADDED Requirements

### Requirement: Sentence-edge caption correction uses bounded unique context
The system SHALL permit an isolated nonnumeric, non-negation one-to-one substitution using at least four exact original lexical anchor words within the same approved sentence, at most eight neighboring positions on each side, including at least two consecutive anchors on one side. It SHALL allow all required anchors on the available side at a sentence start or end. It SHALL require unique monotonic correspondence and qualifying anchor placement in both full narration segment sequences. Corrected tokens SHALL NOT become evidence for neighboring substitutions. Insufficient context, repeated candidate placement, missing/extra words, adjacent unresolved substitutions, protected differences or unsafe measured timing SHALL remain blocked with observed/approved words, measured IDs/time and actionable recovery.

#### Scenario: Correct a sentence-start name without a name exception
- **WHEN** a previously unlisted name at sentence start has one measured substitute and at least four following exact original anchor words establishing a unique placement
- **THEN** captions use the approved name, preserving original word ID/time/confidence, with sentence-start correction provenance

#### Scenario: Correct a word near a sentence end
- **WHEN** “Geiger” is recognized as “jiger” before “counter.” and at least four qualifying preceding original anchors establish unique placement
- **THEN** correction succeeds without needing two following words and without adding an instrument-specific exception

#### Scenario: Preserve interior correction
- **WHEN** an isolated substitution has two unique exact original words on each side and valid timing
- **THEN** correction remains accepted with the same effective script word and immutable measured evidence

#### Scenario: Insufficient or repeated context
- **WHEN** a short sentence has fewer than four exact anchors or qualifying context occurs in multiple candidate locations in either segment sequence
- **THEN** correction blocks rather than taking the first match or crossing a sentence boundary

#### Scenario: Protect meaning and measured evidence
- **WHEN** correspondence changes a negation or numeric value, inserts/deletes words, contains adjacent unresolved substitutions, or uses overlapping/out-of-bounds/duplicate measured words
- **THEN** generation blocks with precise recovery, preserves prior valid history and invents no timestamp

#### Scenario: Old correction remains readable without reinterpretation
- **WHEN** a persisted version-1 envelope is read after algorithm version 2 is introduced
- **THEN** its original semantics are validated without rewriting it, while an unsupported or stale envelope yields explicit refresh guidance

#### Scenario: Correction survives export and restart
- **WHEN** source captions with a version-2 replacement are exported and consumed by pacing after restart
- **THEN** source and paced captions use the same effective spelling and measured identities, retain raw recognition and expose one correction decision per replaced word
