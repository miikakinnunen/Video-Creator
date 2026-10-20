## MODIFIED Requirements

### Requirement: Media candidates are frozen safely into the project
The system SHALL validate supplied media candidates, freeze accepted bytes under a project-owned media path, compute stable content identity, and register the result through coordinated file, registry, ledger and workspace activation without using remote URLs or arbitrary machine paths as renderable references.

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

#### Scenario: Activate image upload against current authority
- **WHEN** a supported decoded image is attached to a current approved image-compatible requirement with matching expected storyboard, registry, ledger and prior-fulfillment identities
- **THEN** production intake freezes original bytes, records exact asset identity and intended usage, activates a complete versioned ledger and corresponding workspace registrations, and returns stable public identities

#### Scenario: Detect authority change during intake
- **WHEN** storyboard approval, registry, ledger or prior assignment changes while file inspection is in progress
- **THEN** activation rejects the obsolete operation with refresh guidance and preserves the newer state

#### Scenario: Preserve state across activation failure
- **WHEN** promotion, persistence, workspace registration or a process interruption prevents coordinated activation
- **THEN** rollback or startup recovery restores the last consistent registry, ledger and workspace state without deleting pre-existing or shared media

## ADDED Requirements

### Requirement: Production scene image intake accepts bounded decoded static images
The system SHALL expose production image intake accepting actual static PNG, JPEG and WebP bytes with validated metadata and bounded streaming and decoded-image limits. It SHALL verify signatures and complete decoding, preserve accepted original bytes, reject animated content and unsupported formats, enforce source and destination containment, and clean temporary data on abort, rejection or recovery.

#### Scenario: Inspect real image bytes
- **WHEN** a valid supported image is submitted with a misleading filename or browser MIME type
- **THEN** acceptance and stored media type follow inspected bytes and successful decoding rather than those untrusted labels

#### Scenario: Reject corrupt unsupported or excessive input
- **WHEN** input is truncated, animated, video, SVG, another unsupported format, exceeds encoded/pixel/dimension limits, or has malformed metadata
- **THEN** intake returns specific image-format or limit recovery, cleans temporary bytes, and leaves current assignment and registered state unchanged

#### Scenario: Reject unsafe destination
- **WHEN** an intake or media destination resolves outside the project through traversal or a symlink
- **THEN** no write or promotion escapes the contained project and intake reports actionable containment failure

#### Scenario: Missing decoder or unwritable storage
- **WHEN** production decoding capability is unavailable or intake storage is not writable
- **THEN** the operation reports typed installation or storage recovery without claiming media readiness or falling back to signature-only acceptance

### Requirement: Image assignments preserve per-scene presentation and replacement history
The system SHALL store contain/cover framing per image fulfillment, include it in meaningful ledger identity, default legacy absent presentation to contain without rewriting old hashes on reads, and preserve historical asset/package bytes when replacing or reusing images.

#### Scenario: Reuse image with distinct framing
- **WHEN** two scene requirements use the same bytes and asset metadata with different fit choices
- **THEN** the system can reuse the asset while preserving each scene's distinct presentation

#### Scenario: Repeat identical attachment
- **WHEN** bytes, metadata, scene use and fit match the current assignment
- **THEN** the operation returns unchanged without redundant asset, registry or ledger semantic versions

#### Scenario: Replace image within approved intent
- **WHEN** an operator explicitly replaces the image for a current supplied-image requirement using current expected assignment identity
- **THEN** the system assigns a new identity for changed bytes, preserves unrelated assignments and prior referenced bytes, and does not change storyboard approval solely for fulfillment replacement

#### Scenario: Change framing only
- **WHEN** an operator changes contain to cover on a current image assignment
- **THEN** the ledger identity changes and dependent packages become stale while image bytes and storyboard approval remain unchanged

#### Scenario: Preserve approved requirement constraints
- **WHEN** a scene image is submitted against generated-graphic, typography-only or footage-placeholder intent, a mismatched approved-asset ID, or source-capture without required source linkage
- **THEN** the operator image flow rejects it with intent-change or identity/source recovery rather than silently changing approved visual intent

### Requirement: Storyboard reapproval requires reviewed visual reconciliation
The system SHALL retain stale ledger evidence and expose an explicit guarded reconciliation operation that binds complete coverage to the current approved storyboard only after operator review. Carry-forward SHALL require exact semantic requirement equivalence against historical storyboard evidence and fresh fulfillment verification; changed or new requirements SHALL be unresolved.

#### Scenario: Review unchanged and changed assignments
- **WHEN** an operator confirms reconciliation after one scene's visual intent changes and the storyboard is reapproved
- **THEN** only reviewed semantically unchanged and verified fulfillments carry forward, changed/new requirements become unresolved, removed requirements leave current coverage, and a new ledger preserves prior history

#### Scenario: Missing history prevents inferred carry-forward
- **WHEN** prior storyboard evidence cannot establish semantic equivalence
- **THEN** carry-forward is blocked with recovery and the operator can explicitly initialize current unresolved coverage without deleting historical evidence

#### Scenario: Read does not reconcile
- **WHEN** a caller reads a stale ledger or invokes ordinary preparation
- **THEN** the system reports required review without silently rebinding historical fulfillment

#### Scenario: Reconciliation authority changed
- **WHEN** current storyboard approval or ledger identity differs from the reviewed expected identities at commit
- **THEN** reconciliation rejects with refresh guidance and preserves current state
