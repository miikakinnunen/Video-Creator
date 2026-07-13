# production-timeline Specification

## Purpose
Define the canonical, versioned production timeline that synchronizes approved editorial artifacts with verified narration, production speech timing, and formatted captions for rendering.

## Requirements
### Requirement: Production timeline is generated from current approved inputs
The system SHALL create a versioned canonical production timeline only from the current approved script and storyboard plus current renderable narration audio, production speech timing, and formatted caption cues.

#### Scenario: Generate current production timeline
- **WHEN** every approved script section and storyboard scene has current verified audio, production timing, formatted cues, and structured linkage
- **THEN** the system writes and registers a production timeline bound to the exact input artifact versions and hashes

#### Scenario: Block timeline with stale input
- **WHEN** any script, storyboard, narration, timing, or caption input is missing, estimated, invalid, or stale
- **THEN** the system returns structured issues identifying the affected inputs and does not replace the previous valid timeline

### Requirement: Production timeline links editorial and media identities
The system SHALL link every production scene span to stable storyboard scene IDs, approved script section IDs, narration segment IDs, audio artifact references, and caption cue IDs using structured fields.

#### Scenario: Trace scene inputs
- **WHEN** a caller reads a valid production timeline scene
- **THEN** the caller can resolve its approved script, narration audio, and caption inputs without parsing notes or matching free text

#### Scenario: Reject ambiguous scene linkage
- **WHEN** a storyboard scene has missing, duplicated, unknown, or text-divergent script-section linkage
- **THEN** timeline generation is blocked with scene- and section-specific recovery issues

### Requirement: Real narration audio is the canonical production clock
The system SHALL derive spoken spans from measured narration audio and SHALL represent pauses and transitions separately from spoken duration.

#### Scenario: Allocate scene spans within narration
- **WHEN** one approved script section is linked to one or more ordered storyboard scenes
- **THEN** the system allocates that section's measured spoken span across those scenes using deterministic positive editorial timing weights

#### Scenario: Preserve explicit non-speech time
- **WHEN** the production plan includes a pause or transition
- **THEN** the timeline stores it as an explicit non-speech span rather than extending or falsifying narration duration

### Requirement: Timeline validation enforces complete synchronized coverage
The system SHALL validate ordering, overlap, explained gaps, scene coverage, audio coverage, caption coverage, and final duration agreement within an explicit tolerance.

#### Scenario: Accept synchronized coverage
- **WHEN** every scene, spoken audio interval, and required caption cue is covered exactly once and final durations agree within tolerance
- **THEN** timeline readiness is ready with total duration and coverage summaries

#### Scenario: Reject unexplained drift
- **WHEN** final scene end, measured audio plus explicit non-speech spans, caption coverage, or timeline duration disagree beyond tolerance
- **THEN** timeline readiness is blocked with the mismatched durations and affected identities

#### Scenario: Reject gaps or overlaps
- **WHEN** timeline spans overlap or contain a gap not represented by an explicit pause or transition
- **THEN** timeline readiness is blocked with the affected span and scene identities

### Requirement: Timeline freshness follows every bound input
The system SHALL mark the active production timeline stale when any bound script, storyboard, narration audio, speech timing, or caption artifact changes.

#### Scenario: Audio regeneration stales timeline
- **WHEN** a linked narration segment is regenerated with a new audio hash
- **THEN** the active production timeline becomes stale and identifies the changed segment

#### Scenario: Editorial change stales timeline
- **WHEN** the approved script or storyboard version/hash changes
- **THEN** the active production timeline becomes stale until current approved inputs are linked and regenerated

### Requirement: Production timeline operations are scriptable
The system SHALL expose a minimal entrypoint for generating, reading, validating, and checking readiness of the production timeline without exposing project file layout.

#### Scenario: Exercise timeline through entrypoint
- **WHEN** automated tests call the production timeline entrypoint
- **THEN** they can generate and validate linkage, coverage, duration, and stale-input behavior using fake boundaries
