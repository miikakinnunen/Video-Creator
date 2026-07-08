<!-- PHASE-PLAN sections=4 tasks=19 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Runtime And Backend Reachability (Sections 1–2 · heavy · 9 tasks)
  · Section 1: Runtime Source Adapters (4 tasks, medium)
  · Section 2: Backend Wiring And Routes (5 tasks, medium)

Phase 2 — Frontend Workflow And Smoke (Sections 3–4 · heavy · 10 tasks)
  · Section 3: Frontend Source Workflow (5 tasks, medium)
  · Section 4: Validation And Runtime Smoke (5 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion; frontend work depends on the route contracts and DTOs from Phase 1, and the handoff point is clean once the backend source workflow can be exercised through tests.

Why not an even split:
- Splitting inside backend route wiring would leave the browser contract unstable; keeping adapters/routes together gives Phase 2 a real API to build against.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Track this change's runtime wiring, external dependencies, configuration
> obligations, and links to project-level PIL records.

#### ICL-1: Implement and wire real local source discovery/fetch/extraction adapters

Status: Closed
Project row: PIL-1
Source: proposal.md, design.md, source-discovery-capture spec
Needed by: —
Required closure:
- Adapter modules are constructed by `startLocalShellServer` and source capture can run without test doubles.
Verification:
- `npm test -- tests/11_fix-source-workflow-local-runtime/source-runtime-adapters.test.ts tests/11_fix-source-workflow-local-runtime/local-startup-source-service.test.ts`
- `npm test`

#### ICL-2: Expose complete source workflow through backend routes and frontend controls instead of `501`

Status: Closed
Project row: PIL-2
Source: issue 3, local-frontend-backend-shell spec
Needed by: —
Required closure:
- Source read, discover, manual URL, capture, approve, and recovery controls are route-backed and refresh workflow state.
Verification:
- `npm test` (280 tests)
- `npm run build`
- Runtime smoke via equivalent package scripts: `GET /sources/issues` returned 200, browser network showed source read/discover 200 and Sources tab controls rendered.

#### ICL-3: Handle and document the `BRAVE_SEARCH_API_KEY` dependency for local automatic discovery

Status: Closed
Project row: PIL-3
Source: provider-configuration spec, external dependency audit
Needed by: —
Required closure:
- Missing key produces actionable provider-invalid UI guidance and setup docs explain how to configure it.
Verification:
- `npm test` (280 tests)
- `npm run build`
- `.env.example`/`REAMDE.md` document `BRAVE_SEARCH_API_KEY`; browser smoke showed inline missing-key issue with blank `.env`.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Runtime Source Adapters

- [x] 1.1 Add a Brave Search source discovery adapter that validates request construction, parses web result URLs/titles, handles malformed Brave responses, and returns safe discovery failure messages without leaking `BRAVE_SEARCH_API_KEY`.
- [x] 1.2 Add a runtime fetch adapter that uses `globalThis.fetch`, records final URL and fetched timestamp, rejects unsupported or failed responses with recoverable source messages, and has tests for HTTP errors and network failures.
- [x] 1.3 Add a conservative readable extraction adapter that strips non-content HTML, extracts title/publisher when available, normalizes text, and reports extraction failure for empty or too-short content.
- [x] 1.4 Export the adapters through an appropriate source/backend module boundary so startup code can construct them without importing test fixtures.

## 2. Backend Wiring And Routes

- [x] 2.1 Wire `createSourceDiscoveryCaptureService` into `src/backend/start.ts` with the existing `createId`, `now`, `workspace`, `providerConfiguration`, discovery, fetcher, extractor, and no default screenshotter.
- [x] 2.2 Add shared shell request/response contracts for source discover, manual URL intake, capture, approval, and the source workflow read model.
- [x] 2.3 Update `src/backend/server.ts` so the source read route returns the source workflow read model when the source service is injected and keeps a typed unavailable response only when the dependency is genuinely absent.
- [x] 2.4 Add `POST /api/projects/:projectId/sources/discover`, `/manual-url`, `/capture`, and `/approve-readiness` routes that delegate to the source service and preserve structured provider, validation, not-found, and dependency failure results.
- [x] 2.5 Add backend route tests covering local source read availability, discovery provider-invalid results, manual URL add/duplicate/invalid results, capture delegation, approval delegation, and unavailable dependency fallbacks.
<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 275 tests passing · build clean · branch: Issue-3-with-propose
**Build check:** npm run build
**Test directory:** tests/11_fix-source-workflow-local-runtime/

**Decisions carried forward:**
- src/sources/runtime-adapters.ts: production runtime adapter factories are `createBraveSearchDiscoveryProvider`, `createRuntimeSourceFetcher`, and `createReadableSourceExtractor`; Brave Search uses `https://api.search.brave.com/res/v1/web/search` with `q` and `X-Subscription-Token`.
- src/backend/start.ts: `createLocalShellServerDependencies` constructs the source service with workspace, provider configuration, Brave discovery, runtime fetch, readable extractor, and no default screenshotter.
- src/backend/server.ts: source read state is exposed through `ShellSourceWorkflowReadModelDto`; missing source dependencies return HTTP 501 with `{ status: "unavailable", code: "source-workflow-unavailable" }`.
- src/backend/server.ts: source operation routes are `/api/projects/:projectId/sources/discover`, `/manual-url`, `/capture`, and `/approve-readiness`; each returns `{ result, workflow }`.
- src/shared/shell-contracts.ts: Phase 2 should consume `ShellSourceWorkflowReadModelDto`, `ShellSourceWorkflowRowDto`, and the source request body types rather than parsing raw source collections.

**Patterns established:**
- Source route handlers delegate to `SourceDiscoveryCaptureService` and then refresh the workflow read model; they do not inspect project files directly beyond the source service collection result.
- Provider/configuration failures remain structured source operation results, not generic route errors; the frontend should render `result.status === "provider-invalid"` near discovery controls.
- Optional/missing source workflow dependencies use the typed unavailable DTO instead of the old `{ kind: "not-found" }` route fallback.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 3–4 — Frontend Source Workflow; Validation And Runtime Smoke
**Integration closure status:** Project ledger and change ledger: 1 Closed (`PIL-1`/`ICL-1`), 0 Open, 0 Deferred, 2 In progress (`PIL-2`/`ICL-2`, `PIL-3`/`ICL-3`). Phase 2 must close frontend controls, actionable missing-`BRAVE_SEARCH_API_KEY` UI/docs, and headed/equivalent Sources tab smoke.
**Resume:** Clear context → `/opsx:apply fix-source-workflow-local-runtime`
<!-- END-PHASE-HANDOFF:1 -->

## 3. Frontend Source Workflow

- [x] 3.1 Extend `src/frontend/api-client.ts` with typed methods for discover, manual URL intake, capture, and readiness approval.
- [x] 3.2 Replace `SourcesTab` issue-only parsing with source workflow state parsing for readiness counts, approval status, provider/manual origins, source statuses, artifacts, and issue actions.
- [x] 3.3 Add Sources tab controls for query override, Discover sources, manual URL input, Add source URL, Capture pending sources, and Approve sources with disabled/loading state that matches existing stage action patterns.
- [x] 3.4 Render provider/configuration issues and source operation validation issues inline, and ensure "No source issues" is not rendered when loading source state failed.
- [x] 3.5 Preserve existing retry, remove, paste-text, upload-screenshot, and continue-with-warning controls against the new source row model.

## 4. Validation And Runtime Smoke

- [x] 4.1 Add adapter-level tests for Brave response parsing, missing provider configuration propagation, fetch failure, extraction failure, and successful extraction.
- [x] 4.2 Add frontend workflow tests for empty source state, provider-invalid discovery, manual URL add, capture, approval, and source load failure display.
- [x] 4.3 Add or update developer setup documentation or env example coverage for `BRAVE_SEARCH_API_KEY` and the expected missing-key behavior in local source discovery.
- [x] 4.4 Run focused backend/source/frontend tests and fix any contract drift.
- [x] 4.5 Run the local app through `start.sh` or the equivalent package script and verify the Sources tab no longer returns `501`; when `BRAVE_SEARCH_API_KEY` is absent, verify the UI shows an actionable provider configuration issue.
