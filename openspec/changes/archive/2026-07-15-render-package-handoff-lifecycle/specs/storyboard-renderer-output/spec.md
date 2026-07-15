## MODIFIED Requirements

### Requirement: Render preflight reports blocking issues and warnings
The system SHALL compute render preflight from current render-package validity and approval, the package-bound production timeline and visual-materialization identities, current manifest-owned member bytes, rights warnings, disk space, FFmpeg/FFprobe availability, HyperFrames CLI availability, and HyperFrames browser/Chrome availability.

#### Scenario: Ready preflight includes approved package inputs
- **WHEN** the active render package is valid, current, and approved for its exact version and hash, every manifest-owned member matches current local bytes, all bound upstream identities remain current, disk space is sufficient, FFmpeg/FFprobe are available, the HyperFrames CLI is available, and browser/Chrome requirements are satisfied
- **THEN** the system reports ready with the render-package ID/version/hash, approval identity, composition entrypoint, render settings, production-timeline identity, member identity summary, preview references, warnings, and detected tool metadata

#### Scenario: Missing or changed package member blocks render
- **WHEN** a required package member is absent, outside the project/package root, undeclared, or different from its recorded byte size or content hash
- **THEN** the system reports a blocking package-member issue identifying the path, role, expected identity, and failed check

#### Scenario: Missing or stale package blocks render
- **WHEN** the active render package is missing, malformed, incomplete, or stale against its storyboard approval, production timeline, narration/audio, captions, visual materialization, asset registry, or other bound input
- **THEN** the system reports blocking render-package issues with the affected package and bound/current input identities and does not allow render start

#### Scenario: Missing or stale package approval blocks render
- **WHEN** render-package approval is missing, stale, invalidated, superseded, or bound to a different package version or hash
- **THEN** the system reports a blocking package-approval issue and does not allow render start

#### Scenario: Rights-unclear media produces warning
- **WHEN** the current approved package references media whose rights status is unclear, rights-sensitive, unapproved, or otherwise warning-worthy
- **THEN** the system reports a non-blocking rights warning with the package member, asset identity, usage, rights status, and rights notes without representing the warning as a legal judgment

#### Scenario: Tool or disk preflight failure blocks render
- **WHEN** FFmpeg, FFprobe, the HyperFrames CLI, HyperFrames browser/Chrome support, or required local disk space is unavailable
- **THEN** the system reports blocking environment issues with remediation text and does not start rendering

### Requirement: Renderer operations are scriptable
The system SHALL expose a minimal scriptable entrypoint for package-bound timeline validation, render preflight, render start, render status reads, log reads, and output discovery.

#### Scenario: Use renderer entrypoint in automated tests
- **WHEN** automated tests call the renderer entrypoint
- **THEN** they can exercise package and approval gating, bound-timeline validation, package-member issue classification, rights warning propagation, frozen-entrypoint execution, temporary output handling, log preservation, previous-success preservation, and output registration without a browser UI

#### Scenario: Entrypoint hides render file layout
- **WHEN** callers use the renderer entrypoint
- **THEN** callers receive structured package validation, preflight, status, log, and output discovery results without needing to know project-local render or package persistence filenames

## ADDED Requirements

### Requirement: Render attempts execute the frozen approved package
The system SHALL start local rendering from the current approved render package's exact project-local HyperFrames entrypoint and settings, record the package identity on the attempt, and leave all package members unchanged.

#### Scenario: Start render from approved package
- **WHEN** preflight succeeds for a current approved render package
- **THEN** the renderer creates an isolated attempt output workspace, invokes HyperFrames against the package's exact entrypoint and settings, and records package ID, version, hash, approval, and member-validation metadata on the attempt

#### Scenario: Retry without creative regeneration
- **WHEN** a caller retries a render while the same package remains current and approved
- **THEN** the renderer creates a separate attempt bound to the same package version and hash without generating or rewriting composition files

#### Scenario: Package mutation during start aborts execution
- **WHEN** package identity or member validation changes between preflight and command invocation
- **THEN** the renderer aborts before executing the composition, records a blocking stale-package issue, and preserves prior attempts and successful outputs

## REMOVED Requirements

### Requirement: HyperFrames composition workspace generation is deterministic
**Reason**: Composition authoring now occurs before approval and is frozen in the versioned render package; generating creative composition source after Start render would violate the reviewed-package guarantee.

**Migration**: Create or import a valid `video-render-package.v1`, review its preview evidence, approve its exact version/hash, and execute the manifest-declared HyperFrames entrypoint through renderer preflight/start. Existing projects without a package receive a missing-package recovery diagnostic and are not converted implicitly.
