## ADDED Requirements

### Requirement: Artifact metadata supports approval freshness checks
The system SHALL expose current artifact version and hash metadata for approval-stage artifacts in a stable form that approval workflow callers can use to verify freshness.

#### Scenario: Read research approval metadata
- **WHEN** an approval workflow caller requests current metadata for the research brief/source summary stage
- **THEN** the system returns the current research artifact version and hash needed for approval validation

#### Scenario: Read script approval metadata
- **WHEN** an approval workflow caller requests current metadata for the script stage
- **THEN** the system returns the current script artifact version and hash needed for approval validation

#### Scenario: Read storyboard approval metadata
- **WHEN** an approval workflow caller requests current metadata for the storyboard/video plan stage
- **THEN** the system returns the current storyboard artifact version and hash needed for approval validation

#### Scenario: Report missing approval metadata
- **WHEN** no active valid artifact exists for a requested approval stage
- **THEN** the system reports that approval metadata is unavailable without inventing a version or hash

### Requirement: Artifact changes are observable by approval workflow callers
The system SHALL expose accepted artifact version/hash changes in a form the approval workflow can use to mark related approvals stale or superseded.

#### Scenario: Report accepted artifact change
- **WHEN** an artifact import or edit is accepted and changes the active artifact version or hash
- **THEN** the system exposes the changed approval stage, previous metadata when known, and current metadata to approval workflow callers

#### Scenario: Ignore rejected artifact change for approvals
- **WHEN** an artifact import or edit is rejected and leaves the active artifact version and hash unchanged
- **THEN** the system does not report an approval-affecting artifact change
