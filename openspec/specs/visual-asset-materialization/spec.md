# visual-asset-materialization Specification

## Purpose
Define how structured storyboard visual requirements become verified, project-local render inputs and how their readiness remains current and inspectable.

## Requirements
### Requirement: Visual materialization binds every current storyboard scene
The system SHALL persist a versioned visual-materialization ledger bound to the exact current storyboard artifact version, hash, and approval identity, with one entry for every structured scene visual requirement.

#### Scenario: Create complete materialization ledger
- **WHEN** a current approved storyboard has validated structured visual requirements for every scene and a caller records fulfillment for each requirement
- **THEN** the system writes and registers a deterministic ledger containing every scene ID, requirement ID, fulfillment identity, input version/hash, and ledger version/hash

#### Scenario: Reject incomplete scene coverage
- **WHEN** a proposed ledger omits a current scene, duplicates a scene or requirement identity, or includes an unknown identity
- **THEN** the system rejects the proposed ledger with scene-specific issues and preserves the previous valid ledger

### Requirement: Visual requirements have explicit fulfillment forms
The system SHALL treat a visual requirement as fulfilled only by an exact frozen registered asset or a valid composition-generated declaration; unresolved and failed entries SHALL remain inspectable but not ready.

#### Scenario: Fulfill scene with frozen registered asset
- **WHEN** a scene requirement references a registered project-local asset whose current file hash matches the ledger and registry
- **THEN** the entry is fulfilled as `registered-asset` with its asset ID and exact content identity

#### Scenario: Fulfill scene with composition-generated visual
- **WHEN** a typography-only or supported generated-graphic requirement has a valid local composition declaration with its declaration hash and approved data/source identities
- **THEN** the entry is fulfilled as `composition-generated` without requiring an external media file

#### Scenario: Footage placeholder remains unresolved
- **WHEN** a scene contains a footage-placeholder requirement without a frozen registered replacement
- **THEN** the ledger preserves the placeholder and reports the scene unresolved rather than treating placeholder prose as media

### Requirement: Media candidates are frozen safely into the project
The system SHALL validate supplied media candidates, freeze accepted bytes under a project-owned media path, compute stable content identity, and register the result without using remote URLs or arbitrary machine paths as renderable references.

#### Scenario: Freeze accepted media candidate
- **WHEN** a caller supplies a readable supported media candidate for a known scene requirement with attribution and rights metadata when available
- **THEN** the system validates path safety, stores the bytes under the project, records hash and byte size, registers intended usage, and returns the resulting asset identity

#### Scenario: Reject unsafe or missing candidate
- **WHEN** a candidate is missing, escapes allowed intake/project roots, is unsupported, or cannot be inspected
- **THEN** the system returns an actionable materialization failure and does not replace the active ledger or registry

#### Scenario: Reuse identical frozen media
- **WHEN** the same candidate bytes and meaningful metadata are resolved again for the same requirement
- **THEN** the operation is idempotent or reuses the existing content identity without creating an ambiguous replacement

#### Scenario: Remote URL is metadata only
- **WHEN** a candidate supplies a remote URL without frozen project-local bytes
- **THEN** the URL may be retained for source or attribution context but cannot satisfy visual readiness

### Requirement: Materialization readiness detects unresolved and stale state
The system SHALL recompute visual readiness from current storyboard approval, ledger coverage, composition declarations, registry records, and frozen file hashes.

#### Scenario: Report render-ready visual materialization
- **WHEN** every current storyboard requirement has a current valid fulfillment and all referenced local files match their recorded identities
- **THEN** readiness is ready with per-scene fulfillment, asset IDs, composition declaration IDs, and visible non-blocking rights/attribution warnings

#### Scenario: Storyboard change stales materialization
- **WHEN** the storyboard version, hash, approval, scene identity, or visual requirement changes after materialization
- **THEN** readiness is stale and identifies the changed editorial input without mutating the previous ledger

#### Scenario: Frozen file tampering stales materialization
- **WHEN** a registered fulfilled file is missing or its current hash differs from the registry or ledger
- **THEN** readiness is blocked or stale with the exact asset and scene identities and does not accept the stored hash as proof

#### Scenario: Rights uncertainty remains visible
- **WHEN** all required media is present but one or more assets are unapproved, rights-unclear, or rights-sensitive
- **THEN** file readiness remains distinguishable from non-blocking rights warnings and the system makes no legal judgment

### Requirement: Visual materialization operations are scriptable
The system SHALL expose a minimal scriptable entrypoint for ledger creation/readiness, candidate freezing, composition declaration, unresolved/failure recording, validation, and current-state reads.

#### Scenario: Exercise materialization through entrypoint
- **WHEN** automated tests call the visual-materialization entrypoint with injected workspace, file, registry, storyboard, and approval boundaries
- **THEN** they can exercise success, staleness, tamper detection, warnings, failed-update preservation, and idempotent reruns without a browser UI, network service, or installed agent skill

#### Scenario: Entrypoint hides storage layout
- **WHEN** callers use the visual-materialization entrypoint
- **THEN** callers receive structured state and recovery results without needing to know internal ledger, version, or frozen-media filenames
