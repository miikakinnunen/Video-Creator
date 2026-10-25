## MODIFIED Requirements

### Requirement: Subtitle exports are written and registered
The system SHALL generate `.srt`, `.vtt`, and rich timing JSON from the same current formatted cue list and register only current active exports as project artifacts.

SRT, VTT and rich timing exports SHALL use one explicit global video timestamp domain for the current canonical cue list. Regeneration SHALL register successor identities and invalidate dependent timeline/package readiness rather than rewriting historical approved exports.

#### Scenario: Export subtitle files
- **WHEN** formatted cues exist for current production speech timing
- **THEN** the system writes and registers `.srt`, `.vtt`, and rich timing JSON whose cue identities and timing agree

#### Scenario: Reject export before cues exist
- **WHEN** a caller requests subtitle export before current formatted cues are generated
- **THEN** the system rejects the export with a missing-timing issue and does not register subtitle artifacts

#### Scenario: Supersede invalidated exports
- **WHEN** audio or speech timing changes after exports were registered
- **THEN** active export records and manifest registrations no longer advertise the superseded files even when historical files are retained for inspection

#### Scenario: Rich cues and visible subtitles share global clock
- **WHEN** a cue belongs to a later scene or later narration segment
- **THEN** the rich JSON, SRT and VTT carry the same globally timed start and end without requiring a containing-scene offset

#### Scenario: Caption successor refreshes production request inputs
- **WHEN** caption regeneration produces changed exports
- **THEN** the current timeline and dependent package become stale until normal timeline generation and request preparation bind the new export identities, while prior approved history remains available

#### Scenario: Paced production exports share the time map
- **WHEN** timeline generation inserts silence inside a narration segment
- **THEN** active production JSON, SRT and VTT use identical mapped global intervals and word order, retain source provenance, and bind to the same pacing successor without changing source alignment

#### Scenario: Source export invalidates paced outputs
- **WHEN** source timing or source caption export is regenerated after a paced successor exists
- **THEN** production readiness becomes stale until pacing is rebuilt and does not mix source-clock exports with the previous paced timeline


## ADDED Requirements

### Requirement: Paced production audio derives from immutable source narration
The system SHALL materialize inspected immutable PCM WAV chunks from explicit source sample ranges and schedule inserted silence according to the canonical pacing plan. It SHALL preserve original WAVs, source alignment and source-to-production provenance. Pause-only regeneration SHALL reuse current source audio/alignment without invoking TTS or alignment models.

#### Scenario: Pause tuning preserves speech
- **WHEN** the pause target changes from 1.0 to 1.2 seconds with current source alignment
- **THEN** only derived scheduling/media/export identities change and every original source sample is retained once, without resynthesis, stretching or changed intra-scene delivery

#### Scenario: Reject unusable derived media
- **WHEN** a source chunk is missing, altered, unreadable or inconsistent with its declared source range
- **THEN** production readiness is blocked with the affected media identity and recovery and no mixed successor is activated

### Requirement: Caption allocation respects paced scene speech boundaries
The system SHALL format production captions through the shared source-to-production map with selected scene speech boundaries constraining grouping. It SHALL preserve all aligned words and provenance, final serialized readability, safe gaps, duration bounds and permitted synchronization slack. Outgoing captions SHALL clear by the scene switch, incoming captions SHALL NOT appear before the incoming scene, and no cue SHALL bridge an inserted scene pause. It SHALL distinguish source formatting inputs from paced production outputs to avoid cyclic readiness.

#### Scenario: Cue crosses a selected transition
- **WHEN** a previously grouped source cue contains words on both sides of a selected scene boundary
- **THEN** production allocation regroups at the boundary and validates each resulting cue against the existing publication-compatible constraints without stretching it across the artificial silence

#### Scenario: Retimed captions cannot satisfy constraints
- **WHEN** boundary-aware allocation cannot meet current synchronization and readability requirements
- **THEN** generation returns a structured cue/segment issue with scene recovery context, preserves prior successful history and does not report production exports or timeline ready

### Requirement: Bounded script-word reconciliation preserves recognition
The system SHALL apply the approved isolated-substitution contract, preserve raw timing and bind validated correction provenance to raw timing and approved wording. Reads SHALL NOT rewrite legacy data. Accepted one-to-one reviewed spelling equivalents SHALL also select the approved script token for effective captions and record the replacement even when correspondence already reports a match. The reviewed equivalence families currently include `Schrödinger`/`Schrodinger` and the complete instrument name `Geiger counter`/`jiger counter`; they SHALL NOT create a general sentence-edge substitution fallback. Supported numeric/compound expressions with different token counts SHALL retain their indivisible measured timing and existing representation behavior.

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

### Requirement: Refined production captions preserve raw and derived timing separately
The system SHALL bind production-only edge endpoint changes to validated
independent acoustic evidence and original measured identities/ranges. It SHALL
validate source-clock displacement separately from existing production display
slack, preserve source recognition/captions/audio and all word identities/order,
and publish derived captions only with the matching timeline/media successor.

#### Scenario: Native insertion lies inside a measured edge word range
- **WHEN** verified acoustic evidence derives compatible outgoing/incoming endpoints around a selected quiet interval
- **THEN** production formatting uses the separately derived endpoints before source-to-production mapping, no cue spans inserted silence, and rich JSON preserves original range and evidence provenance

#### Scenario: Derived captions cannot satisfy publication constraints
- **WHEN** endpoint displacement, positive word duration/order, readability, synchronization, scene clearing or serialized intervals cannot all be satisfied
- **THEN** generation returns structured caption recovery and activates no partial successor or relaxed caption limit

#### Scenario: Pause tuning reuses validated acoustic evidence
- **WHEN** only pause duration or visual lead-in changes while all acoustic/semantic input bindings remain current
- **THEN** generation reuses validated cached edge evidence without TTS or alignment inference and derives new production scheduling/captions from unchanged source inputs
