## Context

Issue 3 from `planning/issues/2026-07-04-frontend-headed-smoke-issues.md` shows that the local app can create and open a project, but the Sources tab calls `/api/projects/:projectId/sources/issues` and receives `501` because `startLocalShellServer` does not inject `sources` into `createLocalShellServer`. The source domain service already implements discovery, manual URL intake, capture, recovery actions, readiness reads, and readiness approval behind injected provider/fetch/extract/screenshot boundaries. The local shell currently exposes only the read/recovery subset of that workflow, and the frontend treats a failed read and an empty source issue list as the same visual state.

The existing specs already require source workflow behavior, provider validation, and route-backed shell actions. This change makes those behaviors actually reachable in the local runtime used by `start.sh`.

## Goals / Non-Goals

**Goals:**

- Construct and inject a real `SourceDiscoveryCaptureService` during local backend startup.
- Provide production-shaped local adapters for Brave Search discovery, HTTP page fetch, and readable text extraction.
- Add shell routes, shared request/response contracts, and API client methods for discover, manual URL intake, capture, and readiness approval.
- Update the Sources tab so operators can drive the whole source workflow and can distinguish provider/configuration failures from an empty source list.
- Verify the runtime path with backend route tests, adapter tests, frontend workflow tests, and a local smoke check.

**Non-Goals:**

- Do not implement OpenRouter Perplexity/Sonar discovery in this slice.
- Do not require Playwright/Chrome screenshot capture for the default local source workflow.
- Do not automatically discover or capture sources during project creation; the Sources tab remains operator-driven.
- Do not redesign downstream research/script/storyboard artifact generation.

## Decisions

1. Build adapters behind the existing source service interfaces.

   The source service already separates orchestration from network clients through `SourceDiscoveryProvider`, `SourceFetcher`, `SourceExtractor`, and optional `SourceScreenshotter`. Implementing local adapters for those interfaces keeps route handlers thin and preserves the domain service tests. The alternative was to add route-specific discovery/fetch logic in `server.ts`, but that would duplicate the source service boundary and make CLI/scriptable source operations diverge from browser behavior.

2. Make Brave Search the only automatic discovery adapter in this change.

   Provider defaults already select `brave-search`, and provider validation already knows about `BRAVE_SEARCH_API_KEY`. A Brave adapter is enough to make the default local runtime useful and to surface missing configuration as a structured workflow issue. OpenRouter/Sonar remains a later provider implementation because it has different request/response shape, model selection concerns, and cost behavior.

3. Use Node runtime `fetch` for page retrieval and a conservative local extractor.

   A fetch adapter can record final URL, fetched timestamp, status failures, content type, and body text without introducing a new runtime dependency. The extractor should strip scripts/styles, decode common entities, prefer title/meta fields when obvious, normalize whitespace, and enforce the existing low-quality path through the source service. The alternative was to add a readability dependency immediately; the first local slice can stay dependency-light as long as extraction is encapsulated and tested so a stronger extractor can replace it later.

4. Return a source workflow DTO from the read route instead of an issues-only shape.

   The frontend needs counts, approval state, source rows, origin metadata, statuses, and issues. The backend can derive this DTO from `readReadiness` plus the returned collection where available, while still preserving the existing recovery routes. The alternative was to add separate list/readiness endpoints, but one read model keeps the Sources tab refresh path simple.

5. Treat missing provider credentials as workflow state, not transport failure.

   If `BRAVE_SEARCH_API_KEY` is absent, discovery should return a structured provider-invalid result with actionable text. The route should not become a generic 500, and the frontend should display the issue near discovery controls. This matches the existing provider-configuration contract and avoids presenting "No source issues" after a failed load.

6. Keep screenshot capture optional in startup.

   Since headed browser setup was a separate smoke issue, local source capture should succeed without screenshots when readable extraction succeeds. The source service already supports this. Screenshot fallback upload remains available as an operator recovery action.

## Risks / Trade-offs

- Network pages vary widely → Keep fetch/extraction adapters small, tested, and replaceable; classify fetch/extract failures as source issues rather than route crashes.
- Brave API response changes → Isolate response parsing in an adapter test suite with representative success and malformed payload cases.
- Source read DTO drift from domain objects → Define shared shell contracts for the frontend DTO and map from domain results in one backend helper.
- Missing `BRAVE_SEARCH_API_KEY` could make the smoke test look failed → Smoke validation should assert the route is available and shows an actionable provider configuration issue when the key is absent.
- Conservative extraction may produce short text for JavaScript-heavy pages → Existing low-quality and fallback recovery flows remain visible, and stronger extraction can be added later behind the same interface.

## Migration Plan

1. Add adapter modules and tests without changing route behavior.
2. Add shared source workflow contracts and backend routes using injected test doubles.
3. Wire the source service and adapters into `startLocalShellServer`.
4. Extend the frontend API client and Sources tab, preserving existing recovery controls.
5. Run backend/frontend tests and a local runtime smoke check. Rollback is limited to removing the startup injection and new source routes if the adapters cause local startup regressions.
