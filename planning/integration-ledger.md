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

- Task 2.1 boundary proof: canonical read-only builder now derives editorial, timeline, narration, speech timing, rich captions/SRT/VTT, audio, ledger and registry declarations; verifies canonical registrations and current registered bytes; emits deterministic `render-package-visual-authorization.v1` scope and preserves compatible constraints while rejecting explicit conflicting directives. First-run inspection reports missing preparation without writes. Public RED: 16 previously timeline-only scenarios failed; GREEN plus restrictive-constraint/noncanonical-type coverage passed. `npm test -- tests/23_repair-render-package-input-preparation tests/18_surface-production-workflow-and-quality/production-package-request-builder.test.ts` passed 5 files / 61 tests; `npm run build` passed. Tasks 2.2–2.3 own facade/default-runtime reachability and Phase 2 owns producer parsing/command and persisted final closure. No new configuration dependency; PIL-27 remains In progress.

- Task 2.2 boundary proof: facade creation revalidates submitted canonical declarations and versioned scope before writes, ensures registry then prepares ledger, rereads current identities twice, and allocates only the complete canonical handoff. Stale registrations/approval/constraints, missing preparation dependencies, registration/allocation failure, overlap and post-save change block without rewriting legacy history; valid partial preparation survives and refreshed retry is idempotent. Public RED: 9 missing-behavior scenarios failed (2 preservation/invalid-output scenarios already passed). `npm test -- tests/23_repair-render-package-input-preparation tests/18_surface-production-workflow-and-quality/production-package-request-builder.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-facade.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-backend-lifecycle.test.ts` passed 8 files / 80 tests; `npm run build` passed. Task 2.3 owns default runtime and route/client/UI reachability; Phase 2 owns cross-process producer and persisted package closure. No new external/configuration dependency; PIL-27 remains In progress.

- Task 2.3 runtime proof: default startup reuses current public editorial/approval storyboard evidence, real timeline readiness, read-only registry/ledger persistence, and contained file verification; facade receives real registry/materialization preparation. Typed route/client result and aggregate preparation summary reach the App, which distinguishes pending original graphics, preserves subject-specific recovery, and retains HTTP-success creation failures. `npm test -- tests/23_repair-render-package-input-preparation tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-startup.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/19_fix-render-package-handoff-selection` passed 18 files / 113 tests; final focused runtime/UI recheck passed 2 files / 3 tests; `npm run build` passed. Runtime smoke: default-service API client/Fastify routes return project POST 201 and subsequent 200, read-only first-run available/preparation-required, explicit created request with six unresolved graphics and registered empty registry, then preparation-not-required with package readiness blocked and approval/output empty. All smoke data is cleaned under /tmp; external speech/search/alignment alone are deterministic boundaries. Workspace registration hashing intentionally retains existing UTF-8 semantics, separate from raw frozen-media byte hashes. Phase 2 owns runnable producer/persisted final closure; PIL-27 remains In progress.

- Task 2.4 regression proof: default-service API/client coverage verifies first creation, stale browser submission after independent registry preparation, refreshed retry, exact selected legacy-task/history preservation, independent current-export blockers, restoration/retry, and actionable missing preparation dependencies without task allocation. Focused UI retains exact visual subjects and prior package preview/warnings. Domain failure/retry and existing package/selection regression suites remain included. Classification: mechanical regression-artifact extension; no intentional runtime behavior change or artificial RED. One fixture expected the wrong existing recovery literal and was corrected to `refresh-package-request`; partial startup dependency signatures required explicit non-null assertions in the default-graph fixture. `npm test -- tests/23_repair-render-package-input-preparation tests/18_surface-production-workflow-and-quality tests/19_fix-render-package-handoff-selection` passed 47 files / 240 tests, with one opt-in production smoke skipped; `npm run build` and `git diff --check` passed. This proves Phase 1 public preparation/request reachability, not producer/finalizer/import or creative closure. Tasks 4.1–4.2 retain persisted final-package closure; PIL-27 remains In progress.

- Phase 1 gate BLOCKED: `npm test` failed 3 tests in 2 files (262 files / 1013 tests passed; 2 opt-in tests skipped). Both finalizer cases in `tests/16_video-render-package-skill/finalize-manifest.test.ts` received empty subprocess output, and the real Node process case in `tests/18_surface-production-workflow-and-quality/production-media-quality-analyzer.test.ts` received empty stdout/stderr despite exit code 0. The isolated diagnostic `npm test -- tests/16_video-render-package-skill/finalize-manifest.test.ts tests/18_surface-production-workflow-and-quality/production-media-quality-analyzer.test.ts --maxWorkers=2` passed 2 files / 8 tests. A complete rerun `npm test -- --maxWorkers=2` repeated the identical 3 failures (262 files / 1013 tests passed; 2 skipped). Cause remains unverified; do not relabel as infrastructure or claim a successful phase gate. Logs: `/tmp/repair-render-package-phase1-tests.log` and `/tmp/repair-render-package-phase1-tests-limited.log`. No product code was changed for these failures. Original disposition: pause before task 3.1; no completed-phase handoff was written. Superseded on 2026-10-11 by the user-authorized temporary exception in `openspec/changes/repair-render-package-input-preparation/verification-notes.md`; task 4.4 owns revisiting/reporting the failures. Task-specific focused suite/build/diff evidence above remains valid; strict OpenSpec validation passed. Public/dependency/configuration audit found no new external prerequisite or ownerless application path: producer CLI/setup/guidance remain PIL-28/29 with tasks 3.1–3.4, persisted import/finalizer closure remains tasks 4.1–4.2, and creative/final audit remains tasks 4.3–4.4. PIL-27 remains In progress.

- User decision, 2026-10-11: ignore the three existing-test failures for now and record them in OpenSpec. `openspec/changes/repair-render-package-input-preparation/verification-notes.md` records the evidence and task 4.4 revisit/report ownership. These known failures alone no longer block continuation; no passing full-suite or integration-closure claim is made.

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
