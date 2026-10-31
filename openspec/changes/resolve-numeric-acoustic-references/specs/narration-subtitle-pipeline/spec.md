## MODIFIED Requirements

### Requirement: TTS providers generate script segments independently
The system SHALL generate narration through a pluggable TTS provider interface that supports independent segment generation, uses the selected `tts` provider, and reports a segment as renderable only after a readable playable audio stream has been independently inspected. Numeric expressions SHALL be resolved through the shared speech-plan policy before requested provider execution. The provider SHALL receive exact composed spoken text while approved display text remains unchanged. Independently verified audio SHALL bind the exact speech plan/request, script approval and provider identity; unresolved required choices or activation races SHALL NOT produce a falsely current narration result.

#### Scenario: Use selected production local TTS provider
- **WHEN** `kokoro-local` is selected and a caller generates narration
- **THEN** the system invokes the Kokoro adapter, validates its temporary WAV with FFprobe, atomically promotes it, and records measured media and provider provenance for each requested segment

#### Scenario: Reject unavailable provider configuration
- **WHEN** the selected TTS provider is not configured or cannot be constructed
- **THEN** the system returns a provider issue with a remediation message and preserves existing valid narration state

#### Scenario: Generate one segment without touching others
- **WHEN** a caller requests generation for one script segment
- **THEN** the system writes or updates audio metadata for that segment without replacing audio metadata for other generated segments

#### Scenario: Reject invalid provider output
- **WHEN** a provider returns a missing, unreadable, path-escaping, empty, zero-duration, or unsupported audio output
- **THEN** the system rejects the result with a typed media-validation issue and does not promote it or report the segment as generated-renderable

#### Scenario: Mock output is non-renderable
- **WHEN** `mock-tts` generates deterministic development metadata
- **THEN** the system labels the result as mock and does not allow it to satisfy narration, subtitle, timeline, or render readiness

#### Scenario: Numeric synthesis has durable spoken provenance
- **WHEN** approved display text contains `12`, `1989` or `12.5%` with resolved numeric readings
- **THEN** provider requests use composed speech words and verified audio records exact plan/request provenance while preview/caption display retains the approved numeric notation

#### Scenario: Pronunciation choice required before synthesis
- **WHEN** a requested synthesis batch contains unresolved required currency/date interpretation
- **THEN** generation returns numeric-pronunciation-required before provider calls for that batch and retains prior valid audio

### Requirement: Subtitle timing is generated from narration timing
The system SHALL create versioned production speech timing from verified narration audio and SHALL NOT report subtitle readiness from estimated duration-only metadata. Effective caption wording SHALL consume the current validated script-word reconciliation result, preserve raw recognition and measured timing, and distinguish accepted replacements from unresolved correspondence. Numeric speech-plan/choice mappings SHALL be validated against current source identity and raw measured support before caption publication; speech words SHALL NOT replace numeric display solely to satisfy the acoustic model. Changed retrospective reference authority SHALL permit explicit cached caption refresh when current raw alignment is reusable, without implicit TTS/recognition.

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

### Requirement: Bounded script-word reconciliation preserves recognition
The system SHALL apply the approved isolated-substitution contract, preserve raw timing and bind validated correction provenance to raw timing and approved wording. Reads SHALL NOT rewrite legacy data. Accepted one-to-one reviewed spelling equivalents SHALL also select the approved script token for effective captions and record the replacement even when correspondence already reports a match. The reviewed equivalence families currently include `Schrödinger`/`Schrodinger` and the complete instrument name `Geiger counter`/`jiger counter`. Generic isolated substitutions SHALL use the sentence-edge bounded unique context policy without requiring a name-specific exception. One-to-one spelling replacements SHALL require individual measured words and finite positive corrected-segment duration, with unsafe or bundled replacement measurements remaining blocked. Supported numeric expressions SHALL use the shared versioned normalization and complete-expression meaning, including valid selected speech-plan/choice mappings; compound expressions retain their reviewed matching. Different token counts SHALL retain indivisible measured timing and current display representation behavior. Numeric sign/value/unit/ordinal/date/sequence differences SHALL remain protected. Legacy correction envelopes retain their recorded semantics on read; explicit refresh creates new authority without rewriting recognition or inventing internal timings.

#### Scenario: Refresh captions from cached alignment
- **WHEN** explicit source-caption generation selects reuse-current with current verified raw timing
- **THEN** it reconciles and formats captions without alignment or TTS calls, preserves raw recognition/history, and stales prior paced outputs when source identities change

#### Scenario: Unsafe or stale correction
- **WHEN** correspondence is ambiguous, words are missing/extra, protected numbers/negations differ, timing is unsafe or a correction envelope no longer matches raw timing or approved text
- **THEN** consumption blocks with measured identities, observed/approved text and actionable recovery rather than inventing timestamps or silently invoking a model

#### Scenario: Correction remains visible on reload
- **WHEN** a current source timing document records an accepted substitution
- **THEN** caption and pacing reads consistently resolve its effective wording after reload and the narration stage warns that intended caption correction does not establish spoken-audio correctness

#### Scenario: Accepted spelling equivalence still replaces caption wording
- **WHEN** approved `Schrödinger` corresponds to measured `Schrodinger`, or approved `Geiger counter` corresponds to measured `jiger counter`, including near sentence boundaries
- **THEN** the effective caption uses the approved spelling with correction provenance, while raw words, confidence, identities and measured endpoints remain unchanged

#### Scenario: Reviewed instrument equivalence requires the complete name
- **WHEN** a measured `jiger` lacks the corresponding `counter` token and does not qualify for the existing isolated-substitution contract
- **THEN** recognition remains unresolved rather than treating every isolated `jiger` as an accepted substitute

#### Scenario: Numeric punctuation carries meaning through reconciliation
- **WHEN** current approved `12.5%`, USD money or an ISO date corresponds uniquely to the established spoken expression
- **THEN** reconciliation maps the complete expression through shared semantic authority, retains display notation and original group support and never strips symbols to match a bare numeric fragment

#### Scenario: Changed numeric meaning is not a caption correction
- **WHEN** speech changes a sign, percentage/currency unit, ordinal, date interpretation or digit sequence
- **THEN** surrounding anchors or a pronunciation choice cannot authorize that semantic substitution

#### Scenario: Legacy correction semantics remain frozen
- **WHEN** algorithm-1 or algorithm-2 correction data is read after algorithm 3 is available
- **THEN** the reader validates it under its original semantics without rewriting it, and explicit generate/refresh is required to produce a version-3 successor

#### Scenario: Recognition splits a complete numeric expression into measured pieces
- **WHEN** original recognition phrase text contains `12.5%` and exact ordered measured pieces are `12`, `.5` and `%`
- **THEN** current correspondence uses the original phrase-to-piece proof to retain numeric display with all three original IDs and full outer support as one indivisible group, without rewriting raw text, confidence or timing

#### Scenario: Numeric piece joining lacks original source proof
- **WHEN** original phrase text disagrees with measured pieces, a required numeric symbol is missing, or the original phrase itself has unsupported spaced notation
- **THEN** a saved synthesis plan cannot manufacture agreement and current correspondence remains blocked without globally relaxing numeric grammar
