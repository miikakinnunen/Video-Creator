## MODIFIED Requirements

### Requirement: Refined packages freeze the corroborated derived production clock
The system SHALL carry current validated pacing authority, mapped caption provenance
and canonical native audio/visual placements through authoring and independent
import validation while retaining the `video-render-package.v1` manifest contract.
Packages SHALL use the same validated clock for automatic, operator-reviewed and
source-bound omitted-pause outcomes. The package SHALL treat omissions as continuous
source coverage and use the exact mapped scene and caption times from the timeline.
Package readiness and rendering SHALL require current validated upstream authority
and preserve historical approved bytes.

#### Scenario: Author a package from refined boundary timing
- **WHEN** a current timeline contains independently corroborated refined boundaries
- **THEN** prepared inputs and frozen composition use its canonical chunks, derived captions and scene visibility rather than reconstructing original measured-word or cumulative-section offsets

#### Scenario: Refinement supersedes an approved historical package
- **WHEN** a new algorithm/evidence-bound successor is generated
- **THEN** current production requires a newly inspected/approved package while historical approved media, captions, composition and render bytes remain unchanged

#### Scenario: Freeze a mixed recovery successor
- **WHEN** a current validated timeline contains automatic, operator-reviewed or omitted-pause outcomes
- **THEN** package preparation and import use the exact canonical audio placements, mapped captions and scene visibility, an omission adds zero frames at that boundary, and current approved execution uses the same frozen clock
