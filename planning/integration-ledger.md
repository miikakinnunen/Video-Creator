# Integration Ledger

Tracks cross-change runtime wiring, external dependencies, configuration,
adapters, and reachability obligations. OpenSpec changes should link their
local integration closure ledgers to relevant rows here.

| ID | Obligation | Introduced by | Needed by | Required closure | Verification | Status |
|---|---|---|---|---|---|---|
| PIL-1 | Local source workflow must use real discovery, fetch, and extraction adapters instead of test-only boundaries | fix-source-workflow-local-runtime | Local Sources tab runtime workflow | Implement Brave Search discovery, runtime fetch, and extraction adapters wired into `startLocalShellServer` | Adapter tests plus local startup smoke showing source capture path is reachable | Open |
| PIL-2 | Local shell source routes and frontend controls must expose the complete source workflow without `501` under `start.sh` | fix-source-workflow-local-runtime | Operator source discovery, manual intake, capture, readiness approval, and recovery | Add backend routes, shared contracts, frontend API methods, Sources tab controls, and refresh behavior | Backend route tests, frontend workflow tests, and headed/equivalent smoke against `/sources` tab | Open |
| PIL-3 | Brave Search credential dependency must have actionable failure behavior and setup documentation | fix-source-workflow-local-runtime | Fresh local environments using automatic source discovery | Return structured missing `BRAVE_SEARCH_API_KEY` guidance and document setup in repo developer docs or env example | Provider-invalid route/frontend test plus documentation review | Open |
