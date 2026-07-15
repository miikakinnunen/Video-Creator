# asset-rights-registry Specification

## Purpose
TBD - created by archiving change asset-rights-registry. Update Purpose after archive.

## Requirements

### Requirement: Asset registration stores supported asset records
The system SHALL allow callers to register screenshots, uploaded assets, source-page captures, generated simple visuals, stock/open-license media, user-provided clips, and official-source clips in a project-local asset registry.

#### Scenario: Register supported media asset
- **WHEN** a caller registers an asset with a supported asset type, project-local reference, and required metadata
- **THEN** the system stores an asset record with a stable asset ID, asset type, reference, created timestamp, updated timestamp, rights status, approval status, and attribution fields when supplied

#### Scenario: Reject unsupported asset type
- **WHEN** a caller registers an asset with an unsupported asset type
- **THEN** the system rejects the asset with a structured validation issue and preserves the previous registry state

#### Scenario: Register source-page capture with source reference
- **WHEN** a caller registers a source-page capture linked to an existing source record
- **THEN** the system stores the source reference and preserves source attribution fields needed by later review and rendering stages

### Requirement: Asset metadata updates preserve rights and attribution context
The system SHALL support updating asset metadata, attribution references, rights notes, rights status, clip length, and approval status without losing unrelated asset fields.

#### Scenario: Update rights metadata
- **WHEN** a caller updates an asset's rights status, rights notes, or attribution reference
- **THEN** the system persists the changed fields, updates the asset timestamp, and leaves unrelated metadata unchanged

#### Scenario: Store clip length for video assets
- **WHEN** a caller registers or updates a clip asset with a clip length
- **THEN** the system stores the clip length in a stable numeric field available to later renderer and frontend callers

#### Scenario: Reject invalid metadata update
- **WHEN** a caller updates an asset with invalid rights status, invalid approval status, or invalid clip length
- **THEN** the system returns a structured validation issue and preserves the existing asset record

### Requirement: Official-source clips remain rights-sensitive by default
The system SHALL treat official-source clips as rights-sensitive unless they are clearly licensed, user-provided, or manually approved as fair-use candidates.

#### Scenario: Register unlicensed official-source clip
- **WHEN** a caller registers an official-source clip without a clear license, user-provided origin, or manual fair-use candidate approval
- **THEN** the system stores the asset with rights-sensitive status and includes it in rights-warning results

#### Scenario: Register clearly licensed official-source clip
- **WHEN** a caller registers an official-source clip with clear license metadata
- **THEN** the system stores the license metadata and does not mark the asset rights-sensitive solely because it came from an official source

#### Scenario: Manually approve fair-use candidate
- **WHEN** a caller marks an official-source clip as manually approved as a fair-use candidate
- **THEN** the system records the approval state and keeps the rights note visible for later review without representing the approval as a legal judgment

### Requirement: Usage checks distinguish blocking missing assets from rights warnings
The system SHALL expose usage checks that report missing required asset references as blocking issues and rights-unclear or rights-sensitive assets as non-blocking warnings.

#### Scenario: Missing required asset blocks usage
- **WHEN** a caller checks usage for required asset IDs and one required asset is absent from the registry
- **THEN** the system returns a blocking missing-asset issue for that asset ID

#### Scenario: Rights-unclear asset produces warning
- **WHEN** a caller checks usage for a registered asset whose rights status is unclear or sensitive
- **THEN** the system returns a non-blocking rights warning with the asset ID, rights status, and relevant rights notes

#### Scenario: Approved and licensed assets pass without rights warning
- **WHEN** a caller checks usage for registered assets that are licensed, user-provided, or manually approved as fair-use candidates
- **THEN** the system returns no rights warning for those assets while still returning any unrelated blocking missing-asset issues

### Requirement: Render-readiness warnings are available to downstream callers
The system SHALL expose render-readiness warnings and attribution data through a stable public interface for later renderer and frontend stages.

#### Scenario: Read attribution for registered asset
- **WHEN** a caller reads attribution for a registered asset
- **THEN** the system returns the asset ID, asset type, source references, attribution text or URL fields, license fields when present, and rights notes when present

#### Scenario: Read render-readiness warnings
- **WHEN** a caller requests render-readiness warnings for a project registry
- **THEN** the system returns warnings for rights-unclear, rights-sensitive, unapproved, and missing-reference conditions without blocking the registry read

#### Scenario: Public entrypoint exposes registry operations
- **WHEN** automated tests call the asset registry entrypoint
- **THEN** they can register assets, update metadata, update rights state, read attribution, check usage, and read render-readiness warnings without a browser UI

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
