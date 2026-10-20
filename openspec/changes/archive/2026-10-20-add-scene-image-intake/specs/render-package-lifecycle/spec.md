## MODIFIED Requirements

### Requirement: Render packages have a versioned manifest-owned contract
The system SHALL represent a render package with a `video-render-package.v1` manifest that binds the package to one project and exact upstream artifact identities, declares deterministic render settings and a project-local composition entrypoint, declares exact scene image uses and framing whenever current image fulfillments exist, and exhaustively enumerates every package member with its role, normalized path, byte size, and content hash.

#### Scenario: Accept complete versioned manifest
- **WHEN** a candidate manifest contains valid project/package metadata, current upstream version and hash identities, timeline-derived duration, render settings, composition entrypoint, ordered audio and caption references, visual and media identities, preview evidence, generator metadata, and a complete member inventory
- **THEN** the system returns a valid canonical manifest and deterministic package hash

#### Scenario: Reject unsupported manifest version
- **WHEN** a caller supplies a render-package manifest with an unsupported schema ID or version
- **THEN** the system returns an unsupported-schema issue with migration or regeneration guidance and does not activate the candidate

#### Scenario: Reject inconsistent render contract
- **WHEN** dimensions, FPS, duration, ordered tracks, caption references, composition declarations, or member references violate the manifest invariants or disagree with the bound canonical timeline
- **THEN** the system returns field-specific validation issues and does not activate the candidate

#### Scenario: Bind every supplied scene image
- **WHEN** current materialization fulfills image requirements with registered assets
- **THEN** the manifest's sceneImageUses exhaustively identifies each scene, requirement, asset, content hash, frozen member path and contain/cover presentation matching current ledger and registry evidence

#### Scenario: Reject missing or divergent scene image use
- **WHEN** an image use is missing, duplicated, stale, points to different bytes, or disagrees with scene assignment or framing
- **THEN** package validation rejects activation with exact scene/requirement recovery and preserves the previous package

#### Scenario: Legacy package compatibility
- **WHEN** an existing otherwise valid package omits sceneImageUses
- **THEN** it remains valid if no current image fulfillment requires that declaration, otherwise it receives regeneration guidance without synthesized image-use evidence

## ADDED Requirements

### Requirement: Scene image composition uses frozen bytes at canonical scene times
The package-authoring contract SHALL require supplied scene images to appear using their exact frozen bytes, orientation-aware contain/cover framing and canonical production scene timing, while preserving narration, captions, rights context, existing graphics authorization and separate package approval.

#### Scenario: Mixed images and generated graphics
- **WHEN** a package is authored from current supplied images and approved generated-graphic requirements
- **THEN** authoring consumes the supplied image identities/presentation, records only authorized original graphics through the producer boundary, and includes all required image members without mutating registry or approved media

#### Scenario: Verify actual image appearance
- **WHEN** lifecycle verification uploads recognizable real fixture images, restarts services, authors/finalizes/imports/approves the package and renders through the production browser pipeline
- **THEN** scene-time snapshots and frames from the resulting video show the intended image in its assigned scene with correct contain/cover behavior and byte-identical frozen package members

#### Scenario: Image replacement does not retime narration
- **WHEN** an image or fit changes within current approved image intent
- **THEN** the successor composition follows the existing canonical timeline and narration/caption identities rather than inserting new time or clip audio

#### Scenario: Render nested successor media without changing approved bytes
- **WHEN** an approved successor entrypoint lives in a nested package directory and references declared child or sibling image/audio members
- **THEN** production rendering resolves those references against the original source document, preserves approved package and previous output bytes, records source-bound attempt execution evidence, and cleans its temporary execution view on success or failure
