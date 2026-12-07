# generated-editorial-media-import Specification

## Purpose

Import project-local editorial results with AI-generated and archival scene images, preview the exact image bytes, and attach reviewed candidates through the existing scene-image workflow.

## Requirements

### Requirement: Generated editorial results declare exact scene image candidates

The system SHALL accept a supported versioned project-local image manifest bound to exact schema-3 artifact-set bytes and project identity. Every declared image SHALL match a unique current `supplied-image` scene/requirement pair, with a contained local file, byte identity, framing and provenance. The v1 manifest SHALL support both AI-generated provenance and archival provenance. Archival provenance SHALL include an HTTP or HTTPS source URL, a credit and a rights status.

#### Scenario: Accept mixed visual intent
- **WHEN** a result has two valid generated images for distinct supplied-image scenes along with scenes that use other visual kinds
- **THEN** the system imports the editorial set and presents the two matching candidates for review with their declared framing and provenance

#### Scenario: Accept mixed image provenance
- **WHEN** a v1 manifest declares an AI-generated image and an archival image for distinct supplied-image scenes
- **THEN** the system stages both local files and preserves each candidate's declared provenance for review
- **AND** the archival candidate retains its source URL, credit, rights status and any supplied rights notes

#### Scenario: Accept a result with no selected images
- **WHEN** a manifest binds a valid editorial result and declares an empty image list
- **THEN** the app imports the editorial result through the same action and continues normal review

#### Scenario: Reject invalid or incomplete generated output
- **WHEN** the manifest is missing or malformed, an entry has invalid provenance, a project, artifact hash or mapping mismatches, entries duplicate a target, or a file is missing, unsafe, altered, oversized or fails static-image validation
- **THEN** the import returns actionable validation identifying the affected result or scene and preserves the previous active editorial and visual state

### Requirement: Pending previews are bound to an imported editorial version

The system SHALL stage inspected candidate bytes durably and retain their binding to the exact editorial version and hash returned by import. Pending preview SHALL serve verified inspected bytes for opaque identities in the active result and preserve existing image preview presentation semantics. A later editorial version MAY review the same candidates only when the staged receipt's original snapshot can be verified and the active bundle matches it apart from version metadata, Research Brief and Script text, linked scene narration and review-flag resolutions.

#### Scenario: Recover a repeated or interrupted import
- **WHEN** the same result is imported twice or persistence is interrupted before publication completes
- **THEN** retry preserves or recovers consistent state without redundant versions, duplicate candidates or previews of unbound data

#### Scenario: Generator rewrites its output
- **WHEN** the skill changes its output files after the app successfully stages a result
- **THEN** candidate preview and subsequent attachment continue to use the exact staged bytes until a different result is explicitly imported

#### Scenario: Carry candidates forward after editorial review or text edits
- **WHEN** an operator resolves an advisory or blocker, or edits the Research Brief or Script, including linked scene narration, and the remaining bundle content matches the verified import snapshot
- **THEN** the same candidates and previews remain available for review against the current editorial version
- **AND** the operator can exclude individual candidates during review and must confirm any selection against current storyboard approval before attachment

#### Scenario: Require recovery when the visual review context changes
- **WHEN** a scene image brief, visual requirement or other compared bundle content changes, or the original imported snapshot cannot be verified
- **THEN** the earlier result cannot carry forward and the system offers current-result import or manual scene image attachment

#### Scenario: Reject stale or foreign preview
- **WHEN** a preview request refers to a different project, a stale result, an arbitrary file path, or missing or altered staged bytes
- **THEN** it returns an actionable unavailable or conflict outcome without serving those bytes

### Requirement: Reviewed generated images attach to current approved scenes

The system SHALL activate only explicitly included candidate images bound to the reviewed result and current storyboard approval, using the existing production scene-image intake and its exact authority guards. The system SHALL fill unresolved image requirements and preserve existing assignments and presentation.

#### Scenario: Approve with imported images
- **WHEN** the operator confirms the current storyboard and its included image candidates through storyboard approval
- **THEN** each eligible candidate is automatically registered and assigned with its inspected byte identity and per-scene framing
- **AND** an AI-generated image is registered as a generated visual, while an archival image is registered as an uploaded asset with its source URL, credit and supplied rights metadata pending asset rights review

#### Scenario: Already approved storyboard receives different images
- **WHEN** a new generated result reuses an already-approved editorial version
- **THEN** attaching its candidates requires explicit confirmation of the new result through storyboard review

#### Scenario: Skip a proposal
- **WHEN** the operator excludes a candidate during review, or only imports or reads the result
- **THEN** no attachment is authorized for an excluded or unconfirmed candidate and the operator can use the manual image workflow

#### Scenario: Reconcile prior assignments before applying candidates
- **WHEN** storyboard approval makes a prior ledger subject to reviewed reconciliation
- **THEN** automatic attachment waits for explicit reconciliation and resumes only for eligible unresolved requirements, preserving carried-forward and manual assignments

#### Scenario: Retry partial attachment
- **WHEN** some confirmed images attach and another fails or is interrupted
- **THEN** a retry against fresh authority attempts only remaining eligible candidates and preserves prior successes, editorial approval and newer manual assignments

#### Scenario: Reject stale approval or review evidence
- **WHEN** the active editorial version, pending result or relevant storyboard approval changes during review or application
- **THEN** obsolete confirmation cannot authorize attachments and the operator receives refresh or current-input recovery
