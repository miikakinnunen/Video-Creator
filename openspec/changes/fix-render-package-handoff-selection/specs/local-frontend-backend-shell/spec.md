## MODIFIED Requirements

### Requirement: Operator can complete render-package handoff and approval workflow
The system SHALL guide the operator through discovery and durable selection of existing handoffs, request creation, external skill invocation, selected-task status/import, rerun recovery, manifest-owned preview, and explicit approval of the exact current ready package without launching an AI agent or reading project files in the browser.

#### Scenario: Backend prepares the exact package request
- **WHEN** the current project manifest contains the canonical registered production timeline
- **THEN** the aggregate workflow returns an exact backend-prepared `render-package` request containing that timeline declaration and the canonical `video-render-package.v1` manifest/report outputs for the frontend to submit unchanged

#### Scenario: Package request preparation is independently blocked
- **WHEN** the current production timeline is missing or its active registration is noncanonical
- **THEN** the aggregate workflow returns typed blocked request-preparation guidance while preserving other readable package, render, and quality resources

#### Scenario: Discover and select existing render-package handoff
- **WHEN** a project contains one or more existing render-package tasks
- **THEN** the aggregate and UI expose their validated summaries, allow explicit selection, and bind status, import, and rerun actions to the selected task

#### Scenario: Restore selected handoff after refresh
- **WHEN** the operator refreshes stage data or reloads the browser with a project-valid selected task ID in the URL
- **THEN** every production-workflow read includes that task ID and the UI restores the same selected handoff without creating a new request

#### Scenario: Recommend a handoff without replacing explicit selection
- **WHEN** the Render tab loads without an explicit selected task
- **THEN** the aggregate recommends the newest valid non-imported render-package task, falling back to the newest valid task, while any later explicit operator selection remains authoritative

#### Scenario: Create request and show external invocation
- **WHEN** current upstream inputs unlock render-package preparation and the operator explicitly creates a request
- **THEN** the UI displays stable task status, declared inputs and manifest output, target `video-render-package` skill, and copyable external invocation guidance without claiming the agent is running

#### Scenario: Import valid selected package and preview evidence
- **WHEN** the operator imports completed output for the selected render-package handoff successfully
- **THEN** the UI retains that task selection, refreshes to the active package identity, and displays manifest-owned preview members, render settings, input identities, warnings, and attribution summary

#### Scenario: Resolved failed import shows exact selected-task recovery
- **WHEN** selected-task import returns a structured invalid or recovery-required result for stale upstream input or a missing, changed, unsafe, external, or undeclared package member, including through an HTTP-success response
- **THEN** the UI preserves the selected task and prior active package state, displays every exact affected input or member, and exposes rerun instructions for that same task

#### Scenario: Approve exact displayed package
- **WHEN** the previewed package is current and ready and the operator submits approval
- **THEN** the UI sends its exact package version and hash, displays the refreshed current approval, and unlocks rendering only for that identity

#### Scenario: Replacement package prevents stale approval
- **WHEN** package identity changes between preview and approval submission
- **THEN** the UI displays a typed conflict and requires refreshed preview rather than approving the replacement implicitly

## ADDED Requirements

### Requirement: Render-package handoff collection remains partially available

The local shell SHALL expose render-package handoff discovery and selected-task state as independently readable production-workflow resources so damaged task metadata cannot hide valid tasks or prior package evidence.

#### Scenario: Invalid task does not hide valid task choices

- **WHEN** one discovered render-package handoff is invalid while another is valid
- **THEN** the aggregate returns the valid task choice and typed diagnostics for the invalid entry without discarding current package preview, approval, render, or quality resources

#### Scenario: Explicit selection is not found

- **WHEN** the URL names a task that does not belong to the selected project or no longer exists
- **THEN** the aggregate returns typed selected-task not-found state, preserves the discoverable task collection and other production resources, and the UI requires a valid selection instead of silently creating a replacement
