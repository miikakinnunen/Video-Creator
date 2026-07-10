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

## PIL-4: Artifact review route must adapt active artifact sets into shell-visible review state

Status: In progress
Introduced by: surface-artifact-review-shell
Needed by: Browser review and approval of imported Research Brief, Script, and Storyboard artifacts
Required closure:
- Convert `GET /api/projects/:projectId/artifacts/active` from raw artifact-service output into the shell read model containing artifact summaries, approval summaries, and handoff summaries.
Verification:
- Backend route tests and frontend workflow tests show imported artifact content visible and approvable from Research Brief, Script, and Storyboard tabs.
- Phase 1 backend evidence: `npm test -- tests/12_surface-artifact-review-shell/active-artifact-route.test.ts` (7 tests passed), `npm test` (289 tests passed), and `npm run build` passed.

## PIL-5: Narration preview reads must surface blocked workflow state without transport failure

Status: Open
Introduced by: surface-artifact-review-shell
Needed by: Operator progression from approved Script to narration generation
Required closure:
- Return missing-audio or unavailable-script preview state as a readable narration preview payload while keeping mutating blocked narration operations guarded.
Verification:
- Backend route tests and frontend workflow tests show missing narration audio rendered inside the Narration/Subtitles tab without a Shell API failure.

## PIL-6: Agent handoff local-shell workflow remains intentionally unwired

Status: Deferred
Introduced by: surface-artifact-review-shell apply clarification
Needed by: Future `wire-agent-handoff-local-shell` change described in `planning/issues/2026-07-08-handoff-workflow-issues.md`
Required closure:
- Construct and inject `AgentSkillHandoffService`, expose task creation/discovery/status/result-import operations, and connect them to the canonical research/script/storyboard artifact-set request.
- Preserve manual JSON import and a readable empty handoff collection until that future change owns the end-to-end workflow.
Verification:
- `npm test -- tests/12_surface-artifact-review-shell/active-artifact-route.test.ts` verifies the current manual workflow returns `handoffs: []` without a transport failure or false pending state.
