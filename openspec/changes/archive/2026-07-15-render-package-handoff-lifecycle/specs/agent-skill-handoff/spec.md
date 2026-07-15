## ADDED Requirements

### Requirement: Handoff supports manifest-owned render-package work
The system SHALL support `render-package` task requests whose primary structured output declares schema ID `video-render-package.v1` and whose manifest owns the complete multi-file package membership.

#### Scenario: Create render-package task request
- **WHEN** a caller creates a `render-package` task with current project artifact inputs, a target skill, `render-package/manifest.json` as the primary structured output, and an optional Markdown report
- **THEN** the system stores the request and expected package contract without requiring callers to declare an opaque directory output

#### Scenario: Reject render-package request without manifest contract
- **WHEN** a `render-package` request omits the primary manifest, declares a different schema ID, or attempts to use an opaque directory as the package output
- **THEN** the system rejects the request with structured contract issues and preserves existing handoff task files

### Requirement: Render-package import validates and activates one complete package
The system SHALL delegate a render-package structured output to package manifest, member, containment, hash, and upstream-currency validation and SHALL publish the handoff result only when the complete package activates transactionally.

#### Scenario: Import valid multi-file package atomically
- **WHEN** a render-package task supplies a valid manifest whose current project-local members and upstream identities pass package validation
- **THEN** the system activates one package version, stores the imported manifest reference and active package identity in the handoff result, and marks the task imported

#### Scenario: Reject invalid member without partial import
- **WHEN** any manifest member is missing, changed, unsafe, undeclared, external, or otherwise invalid
- **THEN** the system records member-specific validation issues, does not publish a partial handoff result, and preserves the previous valid handoff result and active package

#### Scenario: Preserve safe in-project binary members
- **WHEN** valid large binary members already reside inside the validated project package candidate root
- **THEN** import validates and activates their manifest-owned identities without requiring redundant copies through generic handoff storage

### Requirement: Render-package rerun guidance identifies exact recovery inputs
The system SHALL include the package request, expected manifest, current upstream identity failures, and exact affected manifest members in rerun instructions after a render-package import failure.

#### Scenario: Generate member-specific rerun instructions
- **WHEN** a render-package import fails because members or references are missing, changed, unsafe, external, or undeclared
- **THEN** rerun instructions identify each affected member or reference, its validation issue, the target skill, request file, and expected manifest output

#### Scenario: Generate stale-input rerun instructions
- **WHEN** a candidate package is stale against one or more current upstream artifacts
- **THEN** rerun instructions identify the bound and current upstream identities that require the package to be regenerated
