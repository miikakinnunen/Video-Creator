## ADDED Requirements

### Requirement: Render packages declare structured quality-review evidence
The system SHALL support a deterministic quality-review declaration bound to the package timeline and composition that identifies caption placement regions, representative review timestamps, scene and visual-requirement roles, expected evidence members, and attribution references required for publish-candidate assessment.

#### Scenario: Accept complete quality-review declaration
- **WHEN** a package declares timeline-contained review timestamps for required scene roles, links each declaration to known scene and visual-requirement identities, declares caption placement regions in normalized frame coordinates, and references only manifest-owned evidence and known attribution identities
- **THEN** package validation returns canonical structured quality-review evidence that downstream assessment can consume without parsing arbitrary composition source

#### Scenario: Reject inconsistent quality-review declaration
- **WHEN** a review timestamp is outside the canonical duration, a scene or requirement identity is unknown, a caption region is outside normalized bounds, an evidence member is undeclared, or an attribution identity is unresolved
- **THEN** package validation returns field-specific quality-review issues and does not activate the candidate

#### Scenario: Legacy package remains technically renderable
- **WHEN** an otherwise valid current `video-render-package.v1` package lacks the structured quality-review declaration
- **THEN** package readiness preserves technical-render eligibility, reports publish-quality evidence as unavailable, and provides regeneration guidance identifying the current producer skill and required declaration

#### Scenario: Quality assessment reads declaration through public boundary
- **WHEN** a current package contains a valid quality-review declaration
- **THEN** package callers can read its caption regions, review timestamps, roles, expected evidence, and attribution identities without inspecting manifest or composition persistence paths

