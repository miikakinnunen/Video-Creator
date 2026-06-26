# Architecture: Source Discovery Capture

## What This Slice Built

This slice adds a local source intake and capture layer for video projects. A caller can discover source candidates, add trusted URLs, capture readable content and screenshots into project files, recover from failed sources, and read or approve source readiness before later AI stages use the material.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/sources/index.ts` | Owns the public source data contract: records, collections, issues, artifacts, statuses, attempts, attribution, and readiness results. |
| `src/sources/source-collection.ts` | Validates, serializes, and hashes `sources/source-list.json` source collection files. |
| `src/sources/source-discovery-capture-service.ts` | Owns source operations: ensure collection, discover, add URL, capture, retry, recover, read readiness, and approve readiness. |
| `src/entrypoint/source-command.ts` | Provides the scriptable command wrapper around the source service. |
| `src/index.ts` | Re-exports source service, command, constants, and public source types from the package entry point. |
| `tests/03_source-discovery-capture/fixtures/source-fixtures.ts` | Provides reusable source record and source collection fixtures for tests. |
| `tests/03_source-discovery-capture/helpers/temp-source-project.ts` | Creates isolated temporary source project folders with source-list and artifact files for tests. |
| `tests/03_source-discovery-capture/*.test.ts` | Covers the source contract, collection validation, service operations, command entrypoint, exports, and integration-style flows. |
| `openspec/changes/source-discovery-capture/tasks.md` | Tracks the completed implementation and verification tasks for this slice. |

## How It Fits Together

```
caller / command
  -> runSourceCommand(...)
  -> SourceDiscoveryCaptureService
  -> workspace.loadProject(...)
  -> sources/source-list.json
  -> injected provider / fetcher / extractor / screenshotter
  -> local source artifacts + updated source collection
  -> workspace.registerArtifact(...)
```

On the happy path, the service loads the project, ensures `sources/source-list.json` exists, performs the requested source operation, writes any local source artifacts, saves the source collection, and registers that collection in the workspace manifest. Provider validation failures return typed results such as `provider-invalid`; bad URLs return `invalid-url`; missing projects or sources return `not-found` / `source-not-found`. Capture dependency failures are recorded on the affected source as `failed`, `partial`, `blocked`, `paywalled`, or `low-quality` instead of discarding unrelated sources.

## Entry Points

- `src/sources/source-discovery-capture-service.ts :: createSourceDiscoveryCaptureService` — start here to understand the source service API and injected dependencies.
- `src/entrypoint/source-command.ts :: runSourceCommand` — start here to see how scriptable callers invoke source operations.
- `src/sources/source-collection.ts :: validateSourceCollection` — start here for the persisted source-list JSON contract.

## Key Decisions in Plain Language

- **What:** Source state lives in `sources/source-list.json`, not directly in the project manifest. **Why:** The manifest stays small while the source list can hold rich per-source state.
- **What:** The workspace manifest registers the source list as a `source-collection` artifact. **Why:** Later stages can rely on the same artifact tracking and hashing used elsewhere.
- **What:** Provider, fetch, extraction, screenshot, clock, ID, and workspace behavior are injected. **Why:** Tests stay deterministic and production adapters can change without changing the service contract.
- **What:** Failed captures become recoverable source states. **Why:** Callers can retry, remove, paste text, attach screenshots, or continue without losing successful sources.
- **What:** Readiness approval is tied to the source collection hash without the approval field. **Why:** Adding approval does not make itself stale, but later source changes do.

## What This Slice Does NOT Own

- Does not implement a browser UI or issue-card interface — this slice only exposes service and command APIs.
- Does not implement real network search, production page fetching, extraction, or screenshot adapters — those are injected boundaries.
- Does not generate research briefs, scripts, storyboards, or AI handoff documents — it only reports source readiness for later stages.
- Does not make editorial, legal, or copyright judgments about source quality beyond explicit recoverable states.

## How to Verify

```bash
npm test -- tests/03_source-discovery-capture
npm test
npm run build
```
