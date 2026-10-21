## MODIFIED Requirements

### Requirement: Subtitle timing is generated from narration timing
The system SHALL create versioned production speech timing from verified narration audio and SHALL NOT report subtitle readiness from estimated duration-only metadata.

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


### Requirement: Caption formatting is deterministic and readable
The system SHALL format production speech timing into non-overlapping caption cues using configured line length, line count, cue duration, reading speed, punctuation, and safe-gap rules.

Production formatting SHALL consume an explicit shared publication-compatible readability contract, defaulting to the existing 20 characters/second ceiling, and SHALL validate the analyzer-compatible text count against the final millisecond-exported cue intervals after clipping, rounding and safe-gap allocation. It SHALL preserve source text and audio bounds and SHALL return actionable cue/segment timing issues when that contract cannot be satisfied rather than reporting invalid exports ready.

Display intervals SHALL be independent of exact source word spans under a documented synchronization policy. The default SHALL permit up to 300 ms edge displacement into neighboring speech, including delayed starts and early ends, and borrowing of actual adjacent silence within the configured maximum cue duration. Every display SHALL positively intersect its own aligned speech span, remain inside its measured segment, and preserve every aligned word in order without changing source timing or audio. Candidate grouping SHALL retain phrase membership. Existing callers without synchronization options SHALL receive this default.

Allocation SHALL find a complete feasible ordered display allocation whenever one exists within the declared candidate grouping and timing windows, with stable deterministic selection. Punctuation or local display preferences SHALL NOT discard the only feasible continuation. The same synchronization, readability, duration and gap constraints SHALL hold after global offset and cross-segment allocation.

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

#### Scenario: Touching phrases remain feasible
- **WHEN** a two-second segment contains separate phrases `One.` aligned at 0–1 seconds and `Two.` aligned at 1–2 seconds under production limits
- **THEN** formatting succeeds deterministically with unchanged text/alignment, positive 0.4–7 second display durations and at least a 40 ms gap within the audio, allowing a display such as 0–1 and 1.04–2 seconds

#### Scenario: Earlier display preserves a feasible continuation
- **WHEN** a later group requires earlier display within its allowed window or an alternative split to leave a readable suffix
- **THEN** the formatter retains and reconstructs a complete feasible allocation instead of rejecting it after a locally preferred allocation

#### Scenario: Synchronization bounds prevent arbitrary displacement
- **WHEN** satisfying numeric reading limits would require displacement across speech beyond the 300 ms production tolerance or a display with no intersection with its own speech span
- **THEN** generation remains blocked with synchronization-specific segment/cue recovery evidence without moving source words, dropping text or increasing the tolerance automatically

#### Scenario: Actual silence remains available
- **WHEN** a readable cue requires more than 300 ms of genuine preceding or trailing silence and fits configured duration and segment bounds
- **THEN** formatting can borrow that adjacent silence without shifting across additional neighboring speech

#### Scenario: Segment join preserves a feasible suffix
- **WHEN** neighboring segments require sharing display slack to reserve a 40 ms gap and a feasible continuation exists within their own segment bounds and synchronization windows
- **THEN** the final globally timed allocation preserves the gap and every downstream cue's readability without changing audio duration or applying the segment offset twice

#### Scenario: Failure measurements describe the constrained content
- **WHEN** no permitted allocation exists because of a duration, layout, synchronization or missing-word-timing constraint
- **THEN** failure identifies affected content and the constraint, includes available/required seconds only when meaningful for that constrained content, and does not represent an aggregate remaining-text estimate as a proven local duration deficit

