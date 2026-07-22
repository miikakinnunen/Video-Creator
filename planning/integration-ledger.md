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
| PIL-21 | Closed | Discovered render outputs must be safely reachable through the local backend and Outputs UI | `improve-render-outputs-workflow` | archive |
| PIL-22 | Closed | Decision-specific quality review and authoritative assessment refresh must align across service and shell | `improve-render-outputs-workflow` | archive |
| PIL-23 | Open | Open Design must produce and retain the frontend visual source of truth | `redesign-guided-frontend-workflow` | active |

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

## PIL-23: Open Design must produce and retain the frontend visual source of truth

Status: Open
Introduced by: redesign-guided-frontend-workflow
Needed by: `redesign-guided-frontend-workflow`
Required closure:
- Verify the Open Design MCP daemon exposes an available generation agent plus the required design and browser-validation capabilities, and fail with an actionable connect/install instruction if the development dependency is unavailable.
- Create and review the representative design artifacts before production frontend translation, resolving material hierarchy, responsive, accessibility, and overflow findings in Open Design.
- Record the Open Design project ID, artifact entry path, retrieval instructions, and development-time setup prerequisite in `openspec/changes/redesign-guided-frontend-workflow/open-design-handoff.md` while keeping Open Design out of runtime dependencies.
Verification:
- Open Design project/run evidence, retrievable artifact bundle, critique result, browser-preview validation, and repository dependency inspection during apply
