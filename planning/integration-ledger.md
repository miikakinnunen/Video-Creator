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
| PIL-17 | In progress | Operator render-package lifecycle must be reachable through the local shell | `fix-render-package-handoff-selection` | active |
| PIL-18 | Closed | Technical renders need explicit review-candidate and publish-candidate quality gates | `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | archive |
| PIL-19 | Closed | Quality analyzers must have actionable local-tool capability checks and setup documentation | Fresh local environments assessing technical renders | archive |
| PIL-20 | Closed | Representative sample must exercise the public production workflow reproducibly | Issue 14 acceptance through `surface-production-workflow-and-quality` | archive |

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

## PIL-17: Operator render-package lifecycle must be reachable through the local shell

Status: In progress
Introduced by: complete-local-render-runtime dependency-surface audit; reopened by `fix-render-package-handoff-selection` proposal audit
Needed by: `fix-render-package-handoff-selection`
Required closure:
- Preserve the previously verified request/import/rerun/preview/approval path while adding collision-safe task creation and validated project-scoped render-package handoff discovery.
- Wire the collection and exact selected task through default startup, production aggregate, typed route/client contracts, URL-backed frontend navigation, and every status/import/rerun refresh.
- Display structured domain-invalid import outcomes and exact-task recovery without losing selection, creating an implicit replacement request, or discarding prior package/render/quality evidence.
Verification:
- Prior `surface-production-workflow-and-quality` Tasks 5.1–5.6, 6.1–6.5, and 7.5 evidence established startup/facade/route integration, frontend workflow reachability, command reachability, partial-state preservation, and final public-surface gates.
- Task 5.1 passed `npm test -- tests/18_surface-production-workflow-and-quality` twice at 22 files / 94 tests plus build/diff gates, proving independent aggregate siblings and sanitized subread failures.
- Task 5.2 passed the 22-file / 96-test focused gate and build, proving exact package request/status/import/rerun, approval, render, assessment, baseline, and review delegation with typed optional-dependency absence.
- Task 5.3 passed 24 files / 99 tests plus build/diff gates, proving default startup constructs the package handoff/package/renderer/quality/facade graph and exact-task status round trips.
- Tasks 5.4–5.6 passed route/client and lifecycle gates through 27 files / 114 tests, covering exact identities, failed-import prior-state preservation, partial readable siblings, safe diagnostics, optional dependencies, and durable review history.
- The corrective request-builder gate passed 3 files / 10 tests plus build after the backend began deriving the canonical current-project request instead of React reconstructing paths or schemas.
- Task 6.5 passed 32 files / 150 tests plus build/diff gates, proving production render delegation, typed quality failure with prior-output preservation, safe diagnostics, and terminal polling cleanup.
- The original final closure passed the 211-test focused gate and 742-test full gate for default startup, typed routes/client, and Render-tab request/import/rerun/preview/exact-approval controls; this record is reopened because those gates did not cover durable task discovery, restart collision safety, or selection restoration.
- New closure requires the focused agent-handoff, production-workflow, route/client, frontend restart/reload/recovery suites, full tests, TypeScript build, and `git diff --check` defined by `fix-render-package-handoff-selection`.
- `fix-render-package-handoff-selection` Phase 3 passed 4 focused facade/route/client/startup files / 19 tests, then 227 files / 755 tests with 2 opt-in real-environment smokes skipped, plus `npm run build` and `git diff --check`. This proves default-startup and HTTP reachability for partial handoff discovery, explicit/recommended selection, typed missing selection, and independently readable aggregate siblings; Phases 4–5 still own URL-backed operator selection and persistent mutation recovery feedback.
- `fix-render-package-handoff-selection` Phase 1 task 1.3 passed `npm test -- tests/05_agent-skill-handoff tests/19_fix-render-package-handoff-selection` at 16 files / 25 tests plus `npm run build`, proving restart-local retry, concurrent exclusive reservation, bounded exhaustion, and existing task byte preservation through the public service/startup boundaries.
- Phase 1 gate passed `npm test` at 225 files / 746 tests with 2 opt-in real-environment smokes skipped, `npm run build`, and `git diff --check`.
- Phase 2 focused gate passed `npm test -- tests/05_agent-skill-handoff tests/19_fix-render-package-handoff-selection` at 17 files / 28 tests plus `npm run build` and `git diff --check`, proving restart discovery, render-package filtering, deterministic ordering, non-creating missing-project reads, safe partial diagnostics, and command reachability through the public handoff boundary.
- Phase 2 gate passed `npm test` at 226 files / 749 tests with 2 opt-in real-environment smokes skipped, `npm run build`, and `git diff --check`; `PIL-17` remains In progress because Phase 3 owns production aggregate, route, client, and default-startup consumption and Phases 4–5 own URL/UI selection and mutation recovery.
- `fix-render-package-handoff-selection` Phase 4 passed 4 focused app-state/navigation/package-workflow/shell files / 37 tests, then 229 files / 763 tests with 2 opt-in real-environment smokes skipped, plus `npm run build` and `git diff --check`. This proves project-scoped URL restoration, explicit and recommended selection, accessible partial handoff discovery, project-switch clearing, and exact Render/Outputs aggregate reads without implicit request creation; Phase 5 still owns persistent structured mutation feedback and final closure.
