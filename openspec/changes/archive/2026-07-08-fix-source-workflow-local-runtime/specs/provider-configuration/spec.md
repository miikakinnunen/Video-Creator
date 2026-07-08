## ADDED Requirements

### Requirement: Local source startup uses provider configuration for actionable discovery failures
The system SHALL use provider configuration validation during local source discovery so missing or invalid discovery provider settings produce actionable workflow responses instead of unavailable routes or generic server errors.

#### Scenario: Missing discovery credential is returned without secret leakage
- **WHEN** local source discovery runs with a selected discovery provider whose required credential is missing
- **THEN** the discovery result identifies the provider ID, missing setting name, issue code, and remediation hint without returning any secret values

#### Scenario: Configured discovery provider permits adapter execution
- **WHEN** local source discovery runs with the selected discovery provider fully configured
- **THEN** provider validation allows the selected discovery adapter to execute for the project query

#### Scenario: Provider issue is visible from source workflow route
- **WHEN** the frontend calls the source discover route and provider validation fails
- **THEN** the backend returns a typed source workflow response that the frontend can render as operator guidance without using a route-level `501` or generic `500`
