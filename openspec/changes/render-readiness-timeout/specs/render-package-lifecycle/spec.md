## MODIFIED Requirements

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
