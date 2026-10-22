## MODIFIED Requirements

### Requirement: Caption formatting is deterministic and readable
The system SHALL format production speech timing into non-overlapping caption cues using configured line length, line count, cue duration, reading speed, punctuation, and safe-gap rules.

Production formatting SHALL consume an explicit shared publication-compatible readability contract, defaulting to the existing 20 characters/second ceiling, and SHALL validate the analyzer-compatible text count against the final millisecond-exported cue intervals after clipping, rounding and safe-gap allocation. It SHALL preserve source text and audio bounds and SHALL return actionable cue/segment timing issues when that contract cannot be satisfied rather than reporting invalid exports ready.

Production formatting SHALL prefer coherent groups of approximately five or more whitespace-delimited words and display intervals of at least one second when feasible. These SHALL be soft viewing preferences, not additional validity thresholds. Among complete schedules satisfying hard constraints, the formatter SHALL prefer natural sentence/pause boundaries, reduce avoidable short-group word and display-time deficits, and reduce unnecessary cue changes with deterministic ties. An earlier completion time alone SHALL NOT outrank a better complete grouping.

Formatting SHALL retain a complete feasible continuation under the existing hard constraints and SHALL NOT report otherwise feasible speech as unsatisfied merely because preferred grouping cannot be met. The system SHALL preserve source text in order, aligned word timing, measured audio bounds, configured synchronization windows and safe gaps, and final exported-clock readability. It SHALL allow grouping across artificial transcription phrase boundaries within one narration segment, retain all contributing phrase identities in order, and SHALL NOT combine narration segments or invent timing evidence.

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


#### Scenario: Continuous speech stays in a coherent group
- **WHEN** the aligned phrase “Keep three parts of the apparatus in view,” has a complete one-cue allocation satisfying hard timing, two-line capacity and reading-speed limits
- **THEN** production formatting emits that phrase as one cue with a comfortable feasible interval rather than successive “Keep three”, “parts of”, “the apparatus” and “in view,” fragments merely to finish earlier

#### Scenario: Soft word target avoids artificial fragments
- **WHEN** continuous speech has both a feasible grouping with at least five words per cue and a more fragmented schedule with avoidable one- or two-word cues, without a difference in natural sentence/pause boundary crossings
- **THEN** the formatter selects the less fragmented complete grouping even if it finishes slightly later

#### Scenario: Genuine short utterance remains valid
- **WHEN** a short utterance such as “Yes.” is separated from subsequent speech by a sentence boundary and real pause and can satisfy hard timing independently
- **THEN** formatting preserves a valid short cue rather than joining unrelated speech only to reach five words or rejecting the utterance for missing a soft target

#### Scenario: Timing constraints force a short cue
- **WHEN** every complete hard-feasible allocation requires a short group or a sub-one-second display due to audio/segment boundaries, line capacity or synchronization constraints
- **THEN** formatting returns a valid deterministic complete allocation with that exception rather than dropping words, changing audio or returning a preference-only failure

#### Scenario: Comfortable dwell wins when slack exists
- **WHEN** a cue can be displayed for at least one second within the unchanged hard timing bounds and the complete schedule can reduce its dwell deficit without worsening higher-priority natural-boundary or word-group preferences
- **THEN** formatting prefers that interval over an unnecessary 0.4-second flash and preserves a feasible suffix

#### Scenario: Artificial phrase boundaries do not force short captions
- **WHEN** adjacent transcription phrases belong to continuous speech in one narration segment with no natural sentence ending or substantial pause between them and a combined cue satisfies hard limits
- **THEN** formatting can combine their contiguous words into a preferred readable group and records every contributing phrase ID in order without modifying alignment

#### Scenario: Longer prefix does not hide a feasible suffix
- **WHEN** a locally attractive long caption would leave no valid allocation for later words but another complete schedule exists
- **THEN** formatting selects a complete valid schedule using the best feasible grouping rather than committing the local preference or reporting false infeasibility

#### Scenario: Defaults preserve existing production and injected callers
- **WHEN** production or injected callers omit the new optional grouping preferences
- **THEN** the formatter applies documented soft defaults without changing existing hard duration, layout, reading-speed, synchronization or safe-gap limits and still handles feasible custom timing scales

