## MODIFIED Requirements

### Requirement: Caption formatting is deterministic and readable
The system SHALL format production speech timing into non-overlapping caption cues using configured line length, line count, cue duration, reading speed, punctuation, and safe-gap rules.

Production formatting SHALL consume an explicit shared publication-compatible readability contract, defaulting to the existing 20 characters/second ceiling, and SHALL validate the analyzer-compatible text count against the final millisecond-exported cue intervals after clipping, rounding and safe-gap allocation. It SHALL preserve source text and audio bounds and SHALL return actionable cue/segment timing issues when that contract cannot be satisfied rather than reporting invalid exports ready.

#### Scenario: Split a long phrase
- **WHEN** a phrase exceeds configured line or reading-speed limits
- **THEN** the formatter creates ordered cues at deterministic word and punctuation boundaries with at most the configured characters and lines

#### Scenario: Preserve timing safety
- **WHEN** source word or phrase timestamps are short, overlapping, or separated by small gaps
- **THEN** the formatter produces positive non-overlapping cue durations within the audio bounds or returns a structured formatting issue

#### Scenario: Production defaults agree with publication
- **WHEN** normal production speech timing is formatted and exported with default options
- **THEN** every ready cue is non-overlapping and at or below the current publication reading-speed ceiling under the same measurement convention

#### Scenario: Millisecond rounding preserves threshold compliance
- **WHEN** a cue lies at the reading-speed boundary before serialization or has duration affected by clipping and safe gaps
- **THEN** the formatter validates its final serialized interval and adjusts deterministic allocation within real available timing or returns an unsatisfied-timing issue without exporting a ready over-limit cue

#### Scenario: Fast speech cannot fit unchanged timing
- **WHEN** all permitted splitting and available slack cannot fit a cue within the publication-compatible speed and audio bounds
- **THEN** generation reports the affected cue/segment, measured and required timing and upstream remediation, preserves previous valid history, and does not extend the video or drop text

#### Scenario: Custom production options remain policy compatible
- **WHEN** injected caption options allow faster reading than the effective publication contract
- **THEN** the service returns actionable incompatible-option evidence or enforces the compatible limit before marking production exports ready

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
