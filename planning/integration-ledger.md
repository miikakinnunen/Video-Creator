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
| PIL-23 | Closed | Open Design must produce and retain the frontend visual source of truth | `redesign-guided-frontend-workflow` | archive |
| PIL-24 | In progress | Canonical workflow projection must drive every project dashboard and resume route | `repair-workflow-progression-and-source-curation` | active |
| PIL-25 | In progress | Pending-source curation must be reachable through the default Sources workflow | `repair-workflow-progression-and-source-curation` | active |
| PIL-26 | In progress | Review-flag resolution must be reachable through artifact routes and editorial tabs | `repair-workflow-progression-and-source-curation` | active |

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

## PIL-24: Canonical workflow projection must drive every project dashboard and resume route

Status: In progress
Introduced by: `repair-workflow-progression-and-source-curation` proposal integration audit
Needed by: `repair-workflow-progression-and-source-curation`
Required closure:
- Compose canonical shell stage badges, readiness, and resume selection from source, artifact, approval, narration, render/output, and relevant manifest evidence.
- Wire the same projection through default startup and project list/open/select/resume/readiness routes without raw manifest-key coincidence or empty dashboard readiness.
- Reconcile frontend dashboard state after progression-changing mutations while preserving explicit inspection navigation.
Verification:
- Projection unit tests, default-service route/restart integration test, frontend reconciliation tests, TypeScript build, and full test suite.
- Section 1 boundary evidence (2026-10-10): `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 7 files / 81 tests, including 31 projection scenarios; `npm run build` and `git diff --check` passed. Tasks 2.2–2.4 own route/default-startup wiring; tasks 5.1–5.3 own frontend reconciliation and persisted workflow proof. Runtime closure remains In progress.
- Section 2 route/default-startup evidence (2026-10-10): the same focused command passed 8 files / 90 tests, including 9 persisted default-service route scenarios. Project list/open/select/resume/readiness agree after source approval/import/ordered approvals and dependency-graph restart. Partial failures preserve earlier stages and direct renderer status retains failed/active attempts. `npm run build` and `git diff --check` passed. Tasks 2.2–2.4 are runtime-capability complete; tasks 5.1–5.3 remain the exact frontend reconciliation and combined-regression owner, so this record stays In progress.
- Phase 1 gate (2026-10-10): the focused command passed 8 files / 92 tests after preserving stale package/review values inside blocked resources. `npm test` passed 249 files / 906 tests with 2 opt-in smokes skipped; `npm run build` and `git diff --check` passed. Public/startup, declared-blocker, dependency/configuration, and project/local/archive-link audits passed. No new configuration or dependency obligation. PIL-24 remains In progress for the exact Phase 3 owner above; PIL-25/26 remain Open for Phase 2 recovery surfaces.
- Phase 2 gate (2026-10-11): `npm test -- --maxWorkers=2` outside sandbox passed 255 files / 919 tests, 2 opt-in tests skipped; `npm run build` and `git diff --check` passed. Phase-owned recovery routes/client/UI and persistence checks are verified. Public/startup, declared-blocker, external configuration, and relevant index/local/archive-link audits passed. Phase 3 tasks 5.1–5.3 remain the exact full-dashboard reconciliation and combined-regression owner; this record remains In progress.


## PIL-25: Pending-source curation must be reachable through the default Sources workflow

Status: In progress
Introduced by: `repair-workflow-progression-and-source-curation` proposal integration audit
Needed by: `repair-workflow-progression-and-source-curation`
Required closure:
- Preserve the source service's non-destructive removal semantics for pending and captured records and ensure removed candidates are excluded from capture/readiness.
- Expose removal for every active source row through the existing default-startup route/client/React path, not only issue cards.
- Refresh source approval currency and projected workflow state after removal.
Verification:
- Source-service pending-removal tests, backend route/client tests, Sources-tab tests, persisted reload/capture integration test, and full test suite.

- Section 3 evidence (2026-10-11): `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/03_source-discovery-capture tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 28 files / 123 tests; `npm run build` and `git diff --check` passed. Source removal is idempotent, audit/captured evidence and siblings are retained, UI exposes every active row with pending-state protection, and real API client/default-service routes preserve removal across restart and exclude it from capture. No new configuration requirements. In progress remains solely for Phase 3 tasks 5.1–5.3: full dashboard reconciliation and combined persisted recovery proof.
- Phase 2 gate (2026-10-11): `npm test -- --maxWorkers=2` outside sandbox passed 255 files / 919 tests, 2 opt-in tests skipped; `npm run build` and `git diff --check` passed. Phase-owned recovery routes/client/UI and persistence checks are verified. Public/startup, declared-blocker, external configuration, and relevant index/local/archive-link audits passed. Phase 3 tasks 5.1–5.3 remain the exact full-dashboard reconciliation and combined-regression owner; this record remains In progress.


## PIL-26: Review-flag resolution must be reachable through artifact routes and editorial tabs

Status: In progress
Introduced by: `repair-workflow-progression-and-source-curation` proposal integration audit
Needed by: `repair-workflow-progression-and-source-curation`
Required closure:
- Adapt stage-relevant review flags into the typed artifact shell read model.
- Register a typed route/client operation that delegates note-bearing resolution to the versioned artifact service edit path.
- Surface resolution controls and resulting readiness/approval/progression changes in the editorial tabs under default startup.
Verification:
- Artifact-summary tests, route/client tests, editorial-tab tests, real-service resolution/reload integration test, TypeScript build, and full test suite.

- Section 4 evidence (2026-10-11): `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/03_source-discovery-capture tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 51 files / 194 tests; `npm run build` and `git diff --check` passed. Flag DTO/route/client/UI is reachable under existing startup injection. Default-service resolution/restart tests verify bundle version/hash and notes/timestamp persistence, refreshed approval metadata, other-blocker preservation, and final-blocker eligibility. UI covers all review tabs, pending state, failed-operation note preservation, and source-grounding guidance. Missing service returns actionable 501; no new configuration dependency. In progress remains solely for Phase 3 tasks 5.1–5.3: full dashboard reconciliation and the combined persisted recovery proof.
- Phase 2 gate (2026-10-11): `npm test -- --maxWorkers=2` outside sandbox passed 255 files / 919 tests, 2 opt-in tests skipped; `npm run build` and `git diff --check` passed. Phase-owned recovery routes/client/UI and persistence checks are verified. Public/startup, declared-blocker, external configuration, and relevant index/local/archive-link audits passed. Phase 3 tasks 5.1–5.3 remain the exact full-dashboard reconciliation and combined-regression owner; this record remains In progress.
