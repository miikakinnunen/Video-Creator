# Integration Ledger

Tracks cross-change runtime wiring, external dependencies, configuration,
adapters, and reachability obligations. OpenSpec changes should link their
local integration closure ledgers to relevant records here.

## PIL-1: Local source workflow must use real discovery, fetch, and extraction adapters instead of test-only boundaries

Status: Closed
Introduced by: fix-source-workflow-local-runtime
Needed by: Local Sources tab runtime workflow
Required closure:
- Implement Brave Search discovery, runtime fetch, and extraction adapters wired into `startLocalShellServer`.
Verification:
- `npm test -- tests/11_fix-source-workflow-local-runtime/source-runtime-adapters.test.ts tests/11_fix-source-workflow-local-runtime/local-startup-source-service.test.ts`
- `npm test`

## PIL-2: Local shell source routes and frontend controls must expose the complete source workflow without `501` under `start.sh`

Status: Closed
Introduced by: fix-source-workflow-local-runtime
Needed by: Operator source discovery, manual intake, capture, readiness approval, and recovery
Required closure:
- Add backend routes, shared contracts, frontend API methods, Sources tab controls, and refresh behavior.
Verification:
- `npm test` (280 tests)
- `npm run build`
- Runtime smoke via equivalent package scripts: `GET /sources/issues` returned 200, browser network showed source read/discover 200 and Sources tab controls rendered.

## PIL-3: Brave Search credential dependency must have actionable failure behavior and setup documentation

Status: Closed
Introduced by: fix-source-workflow-local-runtime
Needed by: Fresh local environments using automatic source discovery
Required closure:
- Return structured missing `BRAVE_SEARCH_API_KEY` guidance and document setup in repo developer docs or env example.
Verification:
- `npm test` (280 tests)
- `npm run build`
- `.env.example`/`REAMDE.md` document `BRAVE_SEARCH_API_KEY`; browser smoke showed inline missing-key issue with blank `.env`.
