## Why

The news-to-video workflow needs a dependable way to turn a project topic or curated URL list into preserved, inspectable source records. This change establishes the source discovery and capture contract so later research, script, storyboard, attribution, and recovery stages can rely on stable local inputs instead of ad hoc scraping state.

## What Changes

- Add source discovery for project topics or search queries through the selected discovery provider.
- Add manual URL intake for sources the operator already trusts or finds outside automated discovery.
- Add source capture that stores readable text, metadata, attribution references, and screenshot references where available.
- Represent failed and partial captures as recoverable issue states without discarding successful sources.
- Add source lifecycle actions for retrying, removing, pasting fallback text, attaching screenshot fallbacks, marking quality or access issues, and continuing without a source.
- Expose source readiness and approval state for later AI handoff and artifact slices.

## Capabilities

### New Capabilities

- `source-discovery-capture`: Project-linked source discovery, manual source intake, source capture, issue recovery, and readiness state.

### Modified Capabilities

- None.

## Impact

- Adds a new source discovery and capture module with public APIs for searching, adding, capturing, retrying, removing, updating issues, and reading source readiness.
- Uses the existing project workspace manifest capability to store project-linked source records and artifact references.
- Uses the existing provider configuration capability for discovery provider selection and validation.
- Introduces tests around provider selection, manual URL intake, capture success and failure states, fallback actions, and source preservation.
