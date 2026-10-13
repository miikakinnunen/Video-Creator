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
| PIL-22 | In progress | Decision-specific quality review and authoritative assessment refresh must align across service and shell | `repair-quality-assessment-tracking` | active |
| PIL-23 | Closed | Open Design must produce and retain the frontend visual source of truth | `redesign-guided-frontend-workflow` | archive |
| PIL-24 | Closed | Canonical workflow projection must drive every project dashboard and resume route | `repair-workflow-progression-and-source-curation` | archive |
| PIL-25 | Closed | Pending-source curation must be reachable through the default Sources workflow | `repair-workflow-progression-and-source-curation` | archive |
| PIL-26 | Closed | Review-flag resolution must be reachable through artifact routes and editorial tabs | `repair-workflow-progression-and-source-curation` | archive |
| PIL-27 | Closed | Explicit package creation must prepare complete current authoring inputs | `repair-render-package-input-preparation` | archive |
| PIL-28 | Closed | External producer needs a runnable authorized composition-recording boundary | `repair-render-package-input-preparation` | archive |
| PIL-29 | Closed | Producer guidance and local setup must match prepared graphics authoring | `repair-render-package-input-preparation` | archive |
| PIL-30 | Open | Quality findings must reach scoped recovery and quality-aware operator guidance | `surface-actionable-quality-review` | active |
| PIL-31 | Open | Production captions must share publication readability and one global quality clock | `align-caption-quality-contracts` | active |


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

## PIL-22: Decision-specific quality review and authoritative assessment refresh must align across service and shell

Status: In progress
Introduced by: `improve-render-outputs-workflow` proposal integration audit
Needed by: `repair-quality-assessment-tracking`
Required closure:
- Keep accepted, rejected, and request-changes prerequisite contracts aligned across the quality service, production facade, routes, DTO/client validation, and Render controls while preserving exact-identity concurrency checks.
- Make assessment completion await authoritative exact-assessment/report reconciliation through immediate and delayed publication without hiding prior readable evidence or leaving stale evidence marked current.
- Preserve startup reachability, partial availability, immutable decision history, and honest candidate classification through focused and browser-level workflows.
Verification:
- Quality decision matrix tests, production workflow route/client tests, immediate/delayed assessment frontend tests, Playwright review-outcome smoke, build/typecheck, and final integration audit.
- Phase 1 passed the 5-file / 26-test decision/service/contract/route gate and the 232-file / 777-test full gate with build/diff clean.
- Tasks 3.3–3.4 passed 8 files / 54 tests with build/diff clean, proving exact-assessment bounded reconciliation, prior-evidence preservation, and typed delayed-publication recovery.
- Task 4.4 passed the 10-file / 63-test service/contract/route/package/quality/identity frontend gate with build/diff clean, proving decision-specific prerequisites and typed submissions.
- Phase 3 passed 237 files / 833 tests with 2 opt-in real-environment smokes skipped, `npm run build`, and `git diff --check`.
- Closure evidence: `npm run test:e2e` passed 2 Google Chrome scenarios. The mounted browser switched exact handoffs, applied a delayed authoritative report before pending cleared without manual refresh, preserved terminal render presentation, and submitted rejected, request-changes, and accepted outcomes through the typed client. Combined with the service/route/startup and partial-availability evidence, every required runtime path is implemented, reachable, verified, configuration-safe, and dependency-complete.

Reopened at proposal time: 2026-10-13. Issues 1–3 in `planning/issues/2026-10-13-quality-assessment-issues.md` reproduce false success during running execution, stuck parent loading and blocked negative review on current failed reports. Prior verification above is preserved as historical evidence, not proof of current closure.
Additional required closure:
- Separate real execution tracking from terminal-success publication, balance token-owned global busy state on every exit, provide exact-assessment resume, and align failed-report negative decisions with the quality service.
Additional verification:
- Phase 1 boundary implementation: `npm test -- tests/24_repair-quality-assessment-tracking tests/18_surface-production-workflow-and-quality/production-workflow-quality.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts` passed 5 files / 37 tests, including 30-second mounted fake-time execution, separate publication budgets, abort/late-response protection, token-owned completion and read-only recovery; `npm run build` passed.
- Phase 1 full gate: `npm test -- --maxWorkers=2` passed 271 files / 1,068 tests with 3 opt-in files / 4 tests skipped; `npm run build` and `git diff --check` passed. Runtime closure remains unclaimed.
- Remaining exact owners: `repair-quality-assessment-tracking` tasks 2.1–2.2 for failed-current-report decision parity, task 3.2 for real browser report replacement/recovery/loading/negative-decision proof, and task 3.3 for whole-path integration closure. This boundary evidence does not replace historical browser proof or claim runtime closure.

## PIL-30: Quality findings must reach scoped recovery and quality-aware operator guidance

Status: Open
Introduced by: `surface-actionable-quality-review` proposal audits against the 2026-10-13 quality issue handoff
Needed by: `surface-actionable-quality-review`
Required closure:
- Wire exact-evidence correction-guidance reads through production facade, backend route, DTO/client validation and Render controls with stale and mismatched-task guards.
- Use current quality/report/review evidence in canonical projection, next action and project health; retain Review & Publish navigation to Render and exact-output frame seeking.
- Preserve individual grouped finding evidence, frame context/baseline comparisons and actionable partial/unavailable recovery.
Verification:
- Planned proof, not yet run: production workflow route/client/frontend fixtures for repeated failures, stale guidance and decision/navigation state; projection/presentation tests and desktop/narrow browser smoke.

## PIL-31: Production captions must share publication readability and one global quality clock

Status: Open
Introduced by: `align-caption-quality-contracts` proposal audits against the 2026-10-13 quality issue handoff
Needed by: `align-caption-quality-contracts`
Required closure:
- Inject one explicit production readability contract into narration defaults and quality policy without relaxing 20 cps; validate final serialized cue intervals or return actionable unsatisfied timing.
- Wire registered rich cues and canonical timeline into the real quality runtime without scene offsets or invented scene fallbacks; validate current clock/link evidence.
- Use normal upstream caption regeneration, export registration, timeline invalidation/regeneration and refreshed package-request inputs while preserving prior history and WAV identities.
Verification:
- Planned proof, not yet run: formatter/service-to-quality threshold-edge tests, production runtime multi-scene/later-segment mapping tests, and current-project export/timeline/request identity evidence.
