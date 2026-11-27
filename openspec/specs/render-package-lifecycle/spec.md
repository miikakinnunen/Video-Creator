# render-package-lifecycle Specification

## Purpose
Defines the versioned, manifest-owned render package that freezes approved composition inputs, validates package membership and freshness, preserves package history, and gates deterministic read-only render execution.

## Requirements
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

### Requirement: Package validation proves contained and complete member identity
The system SHALL inspect every manifest-owned member from current local bytes, reject paths that escape the project or declared package root, require referenced render inputs to be declared members, and reject missing, changed, duplicate, or undeclared package content that could affect rendering.

#### Scenario: Validate complete project-local package
- **WHEN** every manifest member resolves within the declared project-local package root, current byte sizes and hashes match, the entrypoint and all referenced audio, caption, composition, preview, generated, and frozen-media files are declared, and no external renderable reference remains
- **THEN** the system reports member validation valid with the inspected member identities

#### Scenario: Reject unsafe member path
- **WHEN** a manifest member or composition reference is absolute, traverses outside the package root, escapes through a symlink, or resolves outside the project
- **THEN** the system returns a path-containment issue naming the affected member and does not activate the candidate

#### Scenario: Reject missing or changed member
- **WHEN** a declared member is missing or its current byte size or content hash differs from the manifest
- **THEN** the system returns a member-specific identity issue and preserves the previous valid package

#### Scenario: Reject undeclared render input
- **WHEN** the composition loads a local render input or package-root file that is not classified in the manifest member inventory
- **THEN** the system reports the undeclared path and does not treat the package as complete

### Requirement: Package activation is atomic and version-preserving
The system SHALL activate a validated candidate as one immutable package version, register its manifest artifact and active identity, avoid unnecessary copying of already-safe member bytes, and preserve the previous active package if any activation step fails.

#### Scenario: Activate valid candidate
- **WHEN** a candidate passes manifest, member, and current-upstream validation and persistence and workspace registration succeed
- **THEN** the system stores an immutable package version, publishes it as active, registers its manifest artifact version/hash, and returns the active package identity

#### Scenario: Preserve previous package after failed activation
- **WHEN** a project has an active package and a successor fails validation, persistence, workspace registration, or coordinated publication
- **THEN** the system keeps the previous package active and readable, records failed-attempt evidence, and removes or leaves inactive any newly staged paths

#### Scenario: Reimport unchanged package idempotently
- **WHEN** the same valid package content and upstream identities are imported again
- **THEN** the system reuses the active identity or returns an idempotent result without creating an ambiguous successor

#### Scenario: Activate changed successor
- **WHEN** a valid candidate differs meaningfully from the active package
- **THEN** the system creates a new active version while retaining prior version metadata for inspection and recovery

### Requirement: Package readiness follows upstream and member freshness
The system SHALL derive package readiness from the exact bound storyboard approval, production timeline, narration/audio, caption, visual-materialization, asset-registry, and package-member identities and SHALL distinguish ready, stale, and blocked states without mutating immutable package versions.

#### Scenario: Report current render package
- **WHEN** the active package manifest is valid, all bound upstream identities remain current, and every current member matches its declared identity
- **THEN** the system reports ready with package ID, version, hash, entrypoint, render settings, preview references, and non-blocking warnings

#### Scenario: Upstream change stales package
- **WHEN** any bound storyboard approval, timeline, narration/audio, caption, visual-materialization, or asset-registry version or hash changes
- **THEN** readiness is stale and identifies the approved/bound and current identity without rewriting the prior package

#### Scenario: External member change blocks package
- **WHEN** a package member is missing, modified, unsafe, or no longer matches its manifest identity
- **THEN** readiness is blocked or stale with the exact member and failed check and the package cannot unlock rendering

#### Scenario: Rights uncertainty remains visible
- **WHEN** file and upstream readiness pass but the package carries unresolved rights or attribution warnings
- **THEN** readiness remains distinguishable from those non-blocking warnings and the system makes no legal judgment

Equivalent work SHALL be reused only inside one explicit bounded inspection operation from independently validated current evidence. Reuse SHALL preserve actual member-byte verification, current upstream identities, approval version/hash binding, source/document rereads, activation barriers and independent raw/persisted timing checks. An operation context SHALL NOT be accepted from claimed revision/hash alone, retained as a completed cross-request cache, or reused to bypass mutation or launch revalidation.

#### Scenario: Readiness consumers share one validated inspection
- **WHEN** readiness, approval metadata and approved execution-input consumers in one preflight require equivalent package/upstream/member evidence
- **THEN** measured redundant work is reused within that operation, all results bind the same validated package identity, and independent public calls still perform current validation

#### Scenario: Package or approval changes during inspection
- **WHEN** active package, upstream source, approval or activation identity changes between inspection barriers
- **THEN** the operation rejects mixed or obsolete authority with typed recovery instead of combining a ready package from one version with execution authority from another

#### Scenario: Claimed identity cannot conceal changed bytes
- **WHEN** actual package-member or source/document bytes change while claimed hash/revision remains unchanged
- **THEN** current-byte and barrier checks reject the tampered evidence and operation-scoped reuse cannot authorize it

#### Scenario: Existing numeric and timing protections remain enforced
- **WHEN** preflight reaches numeric authority and timing consumers through production adapters
- **THEN** it uses the shipped compact validated authority path and preserves independent raw/envelope checks, exact history semantics and completed-transaction detection without introducing a longer-lived numeric cache

### Requirement: Render-package approval is separate from immutable package content
The system SHALL expose current package artifact metadata to the approval workflow and SHALL treat approval as current only when it remains bound to the active ready package version and deterministic package hash.

#### Scenario: Expose approvable package metadata
- **WHEN** the active package is valid and current
- **THEN** approval callers can read its stable artifact ID, version, package hash, preview references, and warnings without parsing private package paths

#### Scenario: Reject approval of non-current package
- **WHEN** package readiness is missing, blocked, or stale
- **THEN** the package cannot be approved and the caller receives the readiness issues that require recovery

#### Scenario: Package replacement stales prior approval
- **WHEN** a successor package becomes active after an earlier package was approved
- **THEN** the earlier approval no longer unlocks rendering until the successor version and hash are explicitly approved

### Requirement: Approved package execution is deterministic and read-only
The system SHALL provide the renderer with the exact current approved package identity and project-local composition entrypoint and SHALL not modify package members or perform AI-driven creative planning during render execution.

#### Scenario: Resolve approved execution input
- **WHEN** package readiness is ready and approval is current for the same version and hash
- **THEN** the system returns the exact package root, entrypoint, render settings, member identities, timeline identity, and approval identity required for a render attempt

#### Scenario: Refuse unapproved package execution
- **WHEN** package approval is missing, stale, invalidated, superseded, or bound to a different package identity
- **THEN** the system returns a blocking approval issue and does not expose an executable render input

#### Scenario: Render retry uses frozen package
- **WHEN** a caller retries rendering without activating a new package
- **THEN** the retry remains bound to the same package version and hash and does not regenerate composition source

### Requirement: Render-package operations are scriptable
The system SHALL expose a minimal scriptable entrypoint for candidate validation and import, active and historical state reads, readiness checks, approval metadata reads, and approved execution-input reads without exposing private persistence layout.

#### Scenario: Exercise package lifecycle through entrypoint
- **WHEN** automated tests call the render-package entrypoint with injected workspace, file-inspection, upstream-reader, approval, and persistence boundaries
- **THEN** they can exercise validation, atomic activation, idempotency, failed-update preservation, staleness, approval metadata, and execution gating without a browser, network, external AI service, or production package-authoring skill

#### Scenario: Entrypoint hides package storage layout
- **WHEN** callers use the render-package entrypoint
- **THEN** callers receive structured manifest, member, state, readiness, recovery, and execution results using stable project and package identities rather than private active/version filenames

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
