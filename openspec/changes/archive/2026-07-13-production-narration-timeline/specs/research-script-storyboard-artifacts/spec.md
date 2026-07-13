## ADDED Requirements

### Requirement: Storyboard scenes link structurally to approved script sections
The system SHALL require every storyboard scene to declare one or more stable script section IDs and SHALL validate scene narration against the linked approved script text using deterministic normalization.

#### Scenario: Accept structured script linkage
- **WHEN** ordered storyboard scenes cover every spoken approved script section and their normalized narration agrees with the linked section text
- **THEN** the artifact set is valid for storyboard approval and later production timeline generation

#### Scenario: Reject prose-only linkage
- **WHEN** a scene refers to script content only through narration, visual description, or notes without structured section IDs
- **THEN** artifact validation reports the missing structured linkage and does not treat text similarity as approval-safe identity

#### Scenario: Reject divergent storyboard narration
- **WHEN** concatenated normalized scene narration for a linked section materially differs from the approved script section text
- **THEN** artifact validation reports the divergent scene and section IDs and blocks production timeline readiness

#### Scenario: Guide legacy storyboard migration
- **WHEN** an existing storyboard lacks structured script links
- **THEN** the system preserves it for review, reports required linkage edits, and requires current storyboard approval after migration

