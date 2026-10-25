## ADDED Requirements

### Requirement: Paced packages freeze one canonical production clock
The system SHALL prepare, validate and freeze paced audio chunks and their placements, mapped subtitle exports, explicit pauses and scene visibility from the same current pacing timeline. Package authoring SHALL consume the canonical source ranges and visual intervals without rebuilding raw cumulative segment offsets. Import SHALL verify actual composition media and scene placement against the pacing plan as well as declared evidence and member identities. Rendering SHALL execute these frozen placements without modifying media or timing.

#### Scenario: Scene changes inside a section WAV
- **WHEN** a paced plan adds silence between two scenes that originally shared one narration file
- **THEN** package composition uses the derived chunks at their canonical times and the scene switch occurs inside the actual silent interval with the configured incoming lead-in

#### Scenario: Reject unpaced or mistimed composition
- **WHEN** a candidate uses continuous original section WAVs, old proportional scene timings, missing derived chunks or unmapped captions against a paced timeline
- **THEN** package validation rejects the affected placements or identities with scoped recovery even if total duration happens to match

#### Scenario: Pause tuning requires a successor package
- **WHEN** the effective pacing policy changes and a new timed successor is generated
- **THEN** the old package is stale for new production, its bytes and historical render remain intact, and rendering requires a current inspected and approved successor

#### Scenario: Retry frozen approved content
- **WHEN** a render retry passes current package and approval gating
- **THEN** execution uses the exact frozen media and timing of that approved package without consulting a mutable pause value to retime the attempt

### Requirement: Refined packages freeze the corroborated derived production clock
The system SHALL carry schema-2 pacing evidence, derived caption provenance and
canonical native audio/visual placements through authoring and independent import
validation while retaining the `video-render-package.v1` manifest contract.

#### Scenario: Author a package from refined boundary timing
- **WHEN** a current timeline contains independently corroborated refined boundaries
- **THEN** prepared inputs and frozen composition use its canonical chunks, derived captions and scene visibility rather than reconstructing original measured-word or cumulative-section offsets

#### Scenario: Refinement supersedes an approved historical package
- **WHEN** a new algorithm/evidence-bound successor is generated
- **THEN** current production requires a newly inspected/approved package while historical approved media, captions, composition and render bytes remain unchanged
