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
| PIL-24 | Closed | Canonical workflow projection must drive every project dashboard and resume route | `repair-workflow-progression-and-source-curation` | archive |
| PIL-25 | Closed | Pending-source curation must be reachable through the default Sources workflow | `repair-workflow-progression-and-source-curation` | archive |
| PIL-26 | Closed | Review-flag resolution must be reachable through artifact routes and editorial tabs | `repair-workflow-progression-and-source-curation` | archive |
| PIL-27 | In progress | Explicit package creation must prepare complete current authoring inputs | `repair-render-package-input-preparation` | active |
| PIL-28 | Open | External producer needs a runnable authorized composition-recording boundary | `repair-render-package-input-preparation` | active |
| PIL-29 | Open | Producer guidance and local setup must match prepared graphics authoring | `repair-render-package-input-preparation` | active |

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

## PIL-27: Explicit package creation must prepare complete current authoring inputs

Status: In progress
Introduced by: repair-render-package-input-preparation proposal
Needed by: `repair-render-package-input-preparation`
Required closure:
- Connect nonmutating inspection and explicit preparation to current editorial/approval/timeline reads, registry initialization, materialization initialization, fresh complete declarations, and facade creation-time revalidation.
- Wire default startup, route/client/UI resources and preserve exact task selection, valid visual entries, prior packages, and recovery on failure.
Verification:
- Planned proof: tasks 1.1–2.4 and 4.1–4.2; focused request-preparation/default-startup/API/client/UI tests and persisted first-run/import regression. Not executed during proposal.
- Tasks 1.1–1.2 verified domain/command boundary: `npm test -- tests/23_repair-render-package-input-preparation/materialization-preparation.test.ts tests/14_structured-visual-asset-materialization/visual-materialization-command.test.ts tests/14_structured-visual-asset-materialization/visual-materialization-service.test.ts` passed 3 files / 22 tests and `npm run build` passed. Explicit preparation initializes complete unresolved coverage and preserves current decisions/versions; stale/corrupt evidence blocks. Tasks 2.2–2.3 own application wiring and tasks 4.1–4.2 own persisted final closure; PIL-27 remains In progress.
- Task 1.3 verified read-only inspection and registry boundary: `npm test -- tests/23_repair-render-package-input-preparation tests/04_asset-rights-registry tests/14_structured-visual-asset-materialization` passed 29 files / 139 tests; `npm run build` passed. Missing first-run records are explicit preparation opportunities, pending graphics remain visually blocked, and stale/failed/unsupported/tampered/registration-loss evidence requires recovery. Task 2.3 owns default construction and application reachability.
- Task 1.4 verified failure/retry/conflict boundary: `npm test -- tests/23_repair-render-package-input-preparation tests/04_asset-rights-registry tests/13_production-narration-timeline tests/14_structured-visual-asset-materialization` passed 57 files / 230 tests; `npm run build` passed; final isolated inspection fixture passed 1 file / 19 tests. Registry/ledger registration failures preserve valid state, retry is idempotent, mid-operation changes/intervening fulfillment and overlapping preparation block with refresh guidance, and wrong-project/frozen-byte-size evidence is rejected. No new external/configuration dependency. This is verified boundary staging: tasks 2.2–2.3 still own facade/runtime reachability; task 3.2 owns cross-process producer serialization; tasks 4.1–4.2 still own persisted final package closure.
- User-selected Section 1 mid-phase handoff: `npm test -- tests/23_repair-render-package-input-preparation tests/14_structured-visual-asset-materialization/visual-materialization-command.test.ts` passed 4 files / 49 tests; `npm run build` and `git diff --check` passed. Current public symbols and active/index/change links reconcile. `tasks.md` records `MID-PHASE-HANDOFF:1`, 4/16 overall and 4/8 in Phase 1, with task 2.1 next; runtime ownership above remains incomplete and PIL-27 stays In progress.

## PIL-28: External producer needs a runnable authorized composition-recording boundary

Status: Open
Introduced by: repair-render-package-input-preparation proposal
Needed by: `repair-render-package-input-preparation`
Required closure:
- Construct narrow real production materialization/asset dependencies with an explicit project root and expose a repository CLI through public commands/exports.
- Validate request/project/approval/requirement authorization and path safety; return refreshed identities and prove idempotency/conflict handling without editing task status, importing, approving, or rendering.
Verification:
- Planned proof: tasks 3.1–3.3 and 4.2; subprocess CLI tests and restart integration through real persistence/finalizer/import. Not executed during proposal.

## PIL-29: Producer guidance and local setup must match prepared graphics authoring

Status: Open
Introduced by: repair-render-package-input-preparation proposal
Needed by: `repair-render-package-input-preparation`
Required closure:
- Update producer skill/references/evaluation fixtures and request/rerun guidance with actual command and post-resolution identity refresh, preserving six-field/finalizer/import validation.
- Document Node/tsx invocation, writable project root, scope, missing-runtime/path diagnostics, and legacy timeline-only request recovery in README and render-package docs.
- Run universal producer cases and realistic creative smoke with existing HyperFrames tool checks; preserve missing-media blocking rather than implying new automatic media intake.
Verification:
- Planned proof: tasks 3.4 and 4.3–4.4; producer four-case evaluation, local command setup/error tests, optional creative proof, strict spec validation/build/regression gates. Not executed during proposal.
