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
| PIL-21 | In progress | Discovered render outputs must be safely reachable through the local backend and Outputs UI | `improve-render-outputs-workflow` | active |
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

Status: In progress
Introduced by: `improve-render-outputs-workflow` proposal integration audit
Needed by: `improve-render-outputs-workflow`
Required closure:
- Construct and inject an output-delivery adapter that resolves server-discovered output/caption identities, canonicalizes them beneath the selected project, and rejects unknown, stale, unsupported, traversal, symlink-escape, and cross-project access.
- Register typed `GET`/`HEAD` media and download routes with MP4 range handling, safe MIME/disposition metadata, and no absolute-path disclosure.
- Wire identity URLs through the frontend client into the Outputs player, caption tracks, download control, and copy-project-relative-path feedback.
Verification:
- Focused containment/range route tests, frontend Outputs tests, browser MP4 metadata/caption/download smoke, build/typecheck, and final integration audit.
- `improve-render-outputs-workflow` Tasks 2.1–2.2 boundary evidence: public RED failed 1 file / 9 tests because the root-public delivery factory was absent; GREEN and the focused renderer-discovery gate passed 4 files / 25 tests with `npm run build` and `git diff --check` clean. The exported service now resolves exact discovered attempt/output identities, validates MP4/VTT/SRT as contained canonical regular files, hides absolute paths behind a stream closure, and rejects missing, unsupported, traversal, symlink-escape, stale, and cross-project access. Fastify registration/ranges remain Task 2.3, client URL construction remains Task 2.4, and Outputs reachability remains Task 5.3.
- `improve-render-outputs-workflow` Task 2.3 runtime evidence: public RED failed 1 file / 14 tests with absent routes/startup delivery; GREEN passed the 7-file / 44-test output, renderer, route, and startup gate with `npm run build` and `git diff --check`. Default local startup constructs the delivery adapter, Fastify registers typed `GET`/`HEAD` media/download routes, full and single-range MP4 responses return correct length/range/disposition metadata, VTT uses text MIME without range advertisement, malformed/unsatisfiable ranges return typed `400`/`416`, and safe delivery failures return `404`/`409`. Client URL construction remains Task 2.4 and Outputs/browser reachability remains Tasks 5.3 and 6.2.
- `improve-render-outputs-workflow` Task 2.4 boundary evidence: the typed client/Fastify contract smoke passed 1 file / 3 tests, and the Phase 2 focused gate passed 8 files / 47 tests with `npm run build` and `git diff --check`. Video media, VTT/SRT caption, and generic download builders encode only project/attempt/output identities and artifact selectors; generated URLs reach the registered route with exact decoded identities. Outputs UI/browser consumption remains Tasks 5.3 and 6.2, so PIL-21 remains In progress.
- `improve-render-outputs-workflow` Phase 2 gate: `npm test` passed 235 files / 805 tests with 2 opt-in real-environment smokes skipped; `npm run build` and `git diff --check` passed. The public/startup/route/client sweep found no design divergence, declared blocker, or newly introduced env var, credential, binary, port, provider, feature flag, or hosted service. Backend delivery is runtime-reachable and client URL construction is verified; PIL-21 remains In progress solely for Tasks 5.3 and 6.2 Outputs UI/browser consumption.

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
- `improve-render-outputs-workflow` Tasks 3.3–3.4 runtime evidence: public RED showed missing exact-assessment reads, premature pending completion, and absent delayed-publication recovery. GREEN passed 8 files / 54 tests with `npm run build` and `git diff --check`. The local shell now awaits authoritative stage application, polls the exact assessment with injected bounds, applies immediate/delayed report publication before pending clears, and surfaces typed recovery on exhaustion without hiding prior evidence. Render decision controls and browser review/no-refresh proof remain Tasks 4.4 and 6.2, so PIL-22 remains In progress.
- `improve-render-outputs-workflow` Task 4.4 runtime evidence: public RED showed all review outcomes shared acceptance-only gating and exposed no decision-specific reason/prerequisite controls. GREEN passed the 10-file / 63-test service/contract/route/package/quality/identity frontend gate with `npm run build` and `git diff --check`. The mounted Render workflow now gates every decision on current exact report/output evidence, keeps baseline/checklist/warning prerequisites acceptance-only, requires a non-blank structured reason for rejection and request-changes, and submits the existing discriminated client contract. Task 6.2 still owns browser proof for review outcomes and no-manual-refresh reconciliation, so PIL-22 remains In progress.
- `improve-render-outputs-workflow` Phase 3 gate: `npm test` passed 237 files / 833 tests with 2 opt-in real-environment smokes skipped; `npm run build` and `git diff --check` passed. The React identity, authoritative assessment refresh, lifecycle presentation, append-ordered diagnostics, and decision-control public surfaces are covered without a startup, route, configuration, dependency, or design-contract change. PIL-22 remains In progress only for Task 6.2 browser proof.
