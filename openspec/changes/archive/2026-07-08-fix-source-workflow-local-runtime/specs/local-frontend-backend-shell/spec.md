## ADDED Requirements

### Requirement: Local shell exposes complete source workflow routes
The local backend SHALL expose typed source workflow routes for discovery, manual URL intake, capture, readiness reads, readiness approval, and existing per-source recovery actions.

#### Scenario: Source read route is available in local startup
- **WHEN** the local backend is started through the default local startup path
- **THEN** `GET /api/projects/:projectId/sources/issues` returns source workflow state from the injected source service instead of `501`

#### Scenario: Discover route delegates to source service
- **WHEN** the frontend posts to `/api/projects/:projectId/sources/discover` with an optional query override
- **THEN** the backend delegates to source discovery and returns discovered records or structured provider/configuration issues

#### Scenario: Manual URL route delegates to source service
- **WHEN** the frontend posts a manual URL to `/api/projects/:projectId/sources/manual-url`
- **THEN** the backend delegates to manual URL intake and returns added, duplicate, invalid-url, or project failure state without mutating unrelated sources

#### Scenario: Capture route delegates to source service
- **WHEN** the frontend posts to `/api/projects/:projectId/sources/capture` with no source IDs or a selected source ID list
- **THEN** the backend delegates to source capture and returns captured source states and recoverable issues

#### Scenario: Approve readiness route delegates to source service
- **WHEN** the frontend posts to `/api/projects/:projectId/sources/approve-readiness`
- **THEN** the backend delegates to source readiness approval and returns the persisted approval tied to the current source collection

### Requirement: Sources tab drives the source workflow
The frontend Sources tab SHALL let an operator discover sources, add manual URLs, capture pending sources, approve the current source set, and recover source issues using route-backed controls.

#### Scenario: Render empty but available source workflow
- **WHEN** source workflow state loads successfully with zero source records
- **THEN** the Sources tab shows the workflow controls and an empty-source state without showing a route failure or claiming source issues are present

#### Scenario: Render provider configuration issue
- **WHEN** discovery returns a provider-invalid result such as missing `BRAVE_SEARCH_API_KEY`
- **THEN** the Sources tab displays the provider/configuration issue near discovery controls and preserves any existing source rows

#### Scenario: Discover using project query by default
- **WHEN** an operator clicks Discover sources without entering a query override
- **THEN** the frontend calls the discover route and the backend uses the project manifest source value as the query

#### Scenario: Add manual source URL
- **WHEN** an operator enters a manual URL and clicks Add source URL
- **THEN** the frontend calls the manual URL route and refreshes source workflow state after the operation completes

#### Scenario: Capture pending sources
- **WHEN** an operator clicks Capture pending sources
- **THEN** the frontend calls the capture route, shows pending/action-disabled state while it runs, and refreshes source workflow state after completion

#### Scenario: Approve current source set
- **WHEN** source readiness has active source records ready for downstream work and the operator clicks Approve sources
- **THEN** the frontend calls the approve-readiness route and displays the returned approval state after refresh

#### Scenario: Do not show empty issues after load failure
- **WHEN** loading source workflow state fails with a transport or backend error
- **THEN** the Sources tab displays the error state and does not also render "No source issues"
