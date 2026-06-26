## 1. Source Data Contract

- [x] 1.1 Add source record, source collection, source issue, source artifact reference, source status, and readiness result types under a new `src/sources` module
- [x] 1.2 Add runtime validation and serialization helpers for the project-local source collection artifact
- [x] 1.3 Add test fixtures and temp workspace helpers for source collection files and captured source artifacts

## 2. Source Service Foundation

- [x] 2.1 Create `SourceDiscoveryCaptureService` factory with injectable ID, clock, workspace, provider configuration, discovery, fetch, extraction, and screenshot dependencies
- [x] 2.2 Persist and load a project-local `sources/source-list.json` collection and register it through the workspace manifest as a source-stage artifact
- [x] 2.3 Preserve existing source collection state when an operation fails validation or dependency execution

## 3. Discovery and Manual Intake

- [x] 3.1 Write failing tests for selected-provider discovery, provider validation failure, and discovery failure preserving existing sources
- [x] 3.2 Implement topic/query discovery using the selected discovery provider and store pending candidate source records with provider attribution
- [x] 3.3 Write failing tests for manual URL intake, invalid URL rejection, and duplicate normalized URL handling
- [x] 3.4 Implement manual URL intake with stable IDs, manual origin metadata, pending capture status, and duplicate issue behavior

## 4. Capture Pipeline

- [x] 4.1 Write failing tests for successful fetch, readable text extraction, metadata storage, attribution fields, and screenshot references
- [x] 4.2 Implement capture of pending sources into project-local content, metadata, and optional screenshot files
- [x] 4.3 Write failing tests for fetch failure, extraction failure, screenshot failure, blocked source, paywalled source, and low-quality source states
- [x] 4.4 Implement failed and partial capture issue states with actionable recovery options and preserved partial metadata

## 5. Recovery Actions

- [x] 5.1 Write failing tests for retrying a single failed source without changing unrelated ready sources
- [x] 5.2 Implement source retry with attempt timestamps and per-source state replacement
- [x] 5.3 Write failing tests for remove, pasted text fallback, screenshot fallback, and continue-without-source actions
- [x] 5.4 Implement remove, pasted text fallback, screenshot fallback, explicit issue marking, and continue-without-source state transitions

## 6. Readiness and Approval

- [x] 6.1 Write failing tests for readiness counts across ready, partial, failed, skipped, removed, duplicate, low-quality, paywalled, and blocked sources
- [x] 6.2 Implement source readiness reads with active source IDs and issue buckets for later AI handoff
- [x] 6.3 Write failing tests for source set approval tied to source collection hash and stale approval after source changes
- [x] 6.4 Implement source readiness approval and stale approval detection after source collection or content reference updates

## 7. Entrypoint and Exports

- [x] 7.1 Add a minimal source command entrypoint covering discovery, add-url, capture, retry, remove, issue update, fallback attachment, continue-without-source, readiness, and approval operations
- [x] 7.2 Export source service, source command, and public source types from `src/index.ts`
- [x] 7.3 Add integration-style entrypoint tests proving source operations work without browser UI or live network dependencies

## 8. Verification

- [x] 8.1 Run the source discovery and capture test suite
- [x] 8.2 Run the full project test suite
- [x] 8.3 Run TypeScript build checks
