# Integration Ledger

Tracks cross-change runtime wiring, external dependencies, configuration,
adapters, and reachability obligations. OpenSpec changes should link their
local integration closure ledgers to relevant records here.

## Record Index

| ID | Status | Title | Needed by | Location |
|---|---|---|---|---|
| PIL-1 | Closed | Local source workflow must use real discovery, fetch, and extraction adapters instead of test-only boundaries | Local Sources tab runtime workflow | archive |
| PIL-2 | Closed | Local shell source routes and frontend controls must expose the complete source workflow without `501` under `start.sh` | Operator source discovery, manual intake, capture, readiness approval, and recovery | archive |
| PIL-3 | Closed | Brave Search credential dependency must have actionable failure behavior and setup documentation | Fresh local environments using automatic source discovery | archive |
| PIL-4 | Closed | Artifact review route must adapt active artifact sets into shell-visible review state | Browser review and approval of imported Research Brief, Script, and Storyboard artifacts | archive |
| PIL-5 | Closed | Narration preview reads must surface blocked workflow state without transport failure | Operator progression from approved Script to narration generation | archive |
| PIL-6 | Deferred | Agent handoff local-shell workflow remains intentionally unwired | Future `wire-agent-handoff-local-shell` change described in `planning/issues/2026-07-08-handoff-workflow-issues.md` | active |
| PIL-7 | Closed | Local Kokoro and alignment prerequisites must be reproducible and fail actionably | Production narration audio and speech timing on fresh local environments | archive |
| PIL-8 | Closed | Production narration and timeline services must be reachable from local startup and operator surfaces | Normal backend routes, scriptable commands, renderer preflight, and Narration/Subtitles tab workflow | archive |
| PIL-9 | Closed | Active media registrations and stale state must remain coherent across pipeline capabilities | Narration readiness, production timeline readiness, renderer preflight, and operator next-action state | archive |
| PIL-10 | Closed | Video-script output must provide structured storyboard-to-script linkage | Canonical production timeline generation from newly authored and migrated editorial bundles | archive |
| PIL-11 | Closed | Render-package lifecycle must consume canonical timeline and visual-materialization identities | `render-package-handoff-lifecycle` | archive |
| PIL-12 | Closed | Structured visual state must remain coherent across editorial, asset, workspace, and renderer boundaries | Issue 6 completion and later render-package inputs | archive |
| PIL-13 | Closed | Canonical video-script output must emit structured scene visual requirements | Newly authored editorial bundles after the storyboard schema advances | archive |
| PIL-14 | Closed | Repo-versioned producer skill must author the canonical render-package contract | `surface-production-workflow-and-quality` quality-review package extension | archive |
| PIL-15 | Closed | Production render-package and renderer adapters must be wired into local startup | `complete-local-render-runtime` | archive |
| PIL-16 | Closed | Operator render-package request, import, preview, and approval reachability needs a confirmed owner | Ownership split recorded in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | archive |
| PIL-17 | Closed | Operator render-package lifecycle must be reachable through the local shell | `fix-render-package-handoff-selection` | archive |
| PIL-18 | Closed | Technical renders need explicit review-candidate and publish-candidate quality gates | `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | archive |
| PIL-19 | Closed | Quality analyzers must have actionable local-tool capability checks and setup documentation | Fresh local environments assessing technical renders | archive |
| PIL-20 | Closed | Representative sample must exercise the public production workflow reproducibly | Issue 14 acceptance through `surface-production-workflow-and-quality` | archive |
| PIL-21 | Open | Discovered render outputs must be safely reachable through the local backend and Outputs UI | `improve-render-outputs-workflow` | active |
| PIL-22 | In progress | Decision-specific quality review and authoritative assessment refresh must align across service and shell | `improve-render-outputs-workflow` | active |

## PIL-6: Agent handoff local-shell workflow remains intentionally unwired

Status: Deferred
Introduced by: surface-artifact-review-shell apply clarification
Needed by: Future `wire-agent-handoff-local-shell` change described in `planning/issues/2026-07-08-handoff-workflow-issues.md`
Required closure:
- Construct and inject `AgentSkillHandoffService`, expose task creation/discovery/status/result-import operations, and connect them to the canonical research/script/storyboard artifact-set request.
- Preserve manual JSON import and a readable empty handoff collection until that future change owns the end-to-end workflow.
Verification:
- `npm test -- tests/12_surface-artifact-review-shell/active-artifact-route.test.ts` verifies the current manual workflow returns `handoffs: []` without a transport failure or false pending state.
- `surface-production-workflow-and-quality` Task 6.5 smoke evidence: the package-specific UI says authoring is external, explicitly states the application does not run or supervise Codex, and asserts no in-app running claim. Production render delegation does not add research/script/storyboard handoff behavior, so PIL-6 remains Deferred to its named owner.

## PIL-21: Discovered render outputs must be safely reachable through the local backend and Outputs UI

Status: Open
Introduced by: `improve-render-outputs-workflow` proposal integration audit
Needed by: `improve-render-outputs-workflow`
Required closure:
- Construct and inject an output-delivery adapter that resolves server-discovered output/caption identities, canonicalizes them beneath the selected project, and rejects unknown, stale, unsupported, traversal, symlink-escape, and cross-project access.
- Register typed `GET`/`HEAD` media and download routes with MP4 range handling, safe MIME/disposition metadata, and no absolute-path disclosure.
- Wire identity URLs through the frontend client into the Outputs player, caption tracks, download control, and copy-project-relative-path feedback.
Verification:
- Focused containment/range route tests, frontend Outputs tests, browser MP4 metadata/caption/download smoke, build/typecheck, and final integration audit.

## PIL-22: Decision-specific quality review and authoritative assessment refresh must align across service and shell

Status: In progress
Introduced by: `improve-render-outputs-workflow` proposal integration audit
Needed by: `improve-render-outputs-workflow`
Required closure:
- Keep accepted, rejected, and request-changes prerequisite contracts aligned across the quality service, production facade, routes, DTO/client validation, and Render controls while preserving exact-identity concurrency checks.
- Make assessment completion await authoritative exact-assessment/report reconciliation through immediate and delayed publication without hiding prior readable evidence or leaving stale evidence marked current.
- Preserve startup reachability, partial availability, immutable decision history, and honest candidate classification through focused and browser-level workflows.
Verification:
- Quality decision matrix tests, production workflow route/client tests, immediate/delayed assessment frontend tests, Playwright review-outcome smoke, build/typecheck, and final integration audit.
- Phase 1 boundary evidence: `npm test -- tests/20_improve-render-outputs-workflow tests/18_surface-production-workflow-and-quality/quality-review-candidacy.test.ts tests/18_surface-production-workflow-and-quality/quality-review-concurrency-restart.test.ts tests/18_surface-production-workflow-and-quality/quality-contracts.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts` passed 5 files / 26 tests; `npm test` passed 232 files / 777 tests with 2 opt-in environment smokes skipped; `npm run build` and `git diff --check` passed. The decision-discriminated service, DTO, client, and route boundary is verified; Render prerequisite controls, assessment reconciliation, and browser proof remain owned by Phases 3–4.
