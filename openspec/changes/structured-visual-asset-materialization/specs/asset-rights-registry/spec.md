## ADDED Requirements

### Requirement: Frozen render assets carry verifiable content identity
The system SHALL store verifiable project-local file identity for assets used to fulfill visual requirements, including content hash, byte size, supported media type when known, and intended scene/requirement usage.

#### Scenario: Register frozen render asset identity
- **WHEN** a validated project-local media file is registered for a scene visual requirement
- **THEN** the registry stores its stable asset ID, contained project-relative path, content hash, byte size, media type when known, and scene/requirement usage alongside existing rights and attribution fields

#### Scenario: Preserve multiple intended usages
- **WHEN** one frozen asset fulfills visual requirements in multiple scenes
- **THEN** the registry preserves each distinct scene and requirement usage without duplicating or losing its content identity

#### Scenario: Reject unverified render identity
- **WHEN** a caller attempts to mark an asset as fulfilling a visual requirement without valid local file identity and intended usage
- **THEN** registration or materialization validation rejects the fulfillment and preserves the previous registry state

### Requirement: Legacy asset records require verification before fulfillment
The system SHALL keep legacy asset registry records inspectable while preventing records without verified frozen-file identity from satisfying visual-materialization readiness.

#### Scenario: Read legacy registry for guided migration
- **WHEN** a project contains a supported legacy registry without content hashes or intended usage
- **THEN** the system preserves its rights and attribution metadata and reports the verification needed before those records can fulfill visual requirements

#### Scenario: Upgrade legacy asset after inspection
- **WHEN** a legacy project-local asset file passes current containment, media, and hashing checks and a caller supplies intended usage
- **THEN** the registry records the verified identity without inventing or changing its rights and approval decisions

#### Scenario: Missing legacy file remains warning or blocker
- **WHEN** a legacy record points to a missing or unsafe file
- **THEN** the registry remains inspectable but the asset cannot satisfy usage and the exact missing reference is reported

