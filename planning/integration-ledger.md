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
| PIL-14 | Closed | Repo-versioned producer skill must author the canonical render-package contract | `video-render-package` skill from Issue 8 in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | archive |
| PIL-15 | Open | Production render-package and renderer adapters must be wired into local startup | `complete-local-render-runtime` | active |
| PIL-16 | Closed | Operator render-package request, import, preview, and approval reachability needs a confirmed owner | Ownership split recorded in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | archive |
| PIL-17 | Open | Operator render-package lifecycle remains intentionally outside the local runtime change | `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | active |
| PIL-18 | Open | Technical render output must not be represented as a publish candidate before quality gates exist | `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | active |

## PIL-6: Agent handoff local-shell workflow remains intentionally unwired

Status: Deferred
Introduced by: surface-artifact-review-shell apply clarification
Needed by: Future `wire-agent-handoff-local-shell` change described in `planning/issues/2026-07-08-handoff-workflow-issues.md`
Required closure:
- Construct and inject `AgentSkillHandoffService`, expose task creation/discovery/status/result-import operations, and connect them to the canonical research/script/storyboard artifact-set request.
- Preserve manual JSON import and a readable empty handoff collection until that future change owns the end-to-end workflow.
Verification:
- `npm test -- tests/12_surface-artifact-review-shell/active-artifact-route.test.ts` verifies the current manual workflow returns `handoffs: []` without a transport failure or false pending state.

## PIL-15: Production render-package and renderer adapters must be wired into local startup

Status: Open
Introduced by: render-package-handoff-lifecycle dependency-surface audit
Needed by: `complete-local-render-runtime`
Required closure:
- Construct production package readers, approval adapters, file/member inspectors, renderer tool checks, attempt storage, execution, inspection, promotion, and registration dependencies under local startup.
- Persist asynchronous attempt state and logs across backend restarts, reconcile interrupted work safely, and preserve previous successful output.
- Resolve the repository-pinned HyperFrames runtime and check Chrome/browser, FFmpeg, FFprobe, and disk prerequisites with actionable path/version/setup diagnostics.
- Prove the default local shell exposes real preflight and Start-render reachability and that temporary output contains video and audio streams with expected duration before promotion.
Verification:
- Tasks 5.3, 5.4, and 7.2 of `complete-local-render-runtime`: default-startup backend integration, opt-in real local smoke, restart-recovery flow, focused/full tests, build, and strict OpenSpec validation.
- Phase 2 boundary evidence: `npm test -- tests/17_complete-local-render-runtime/production-render-tool-adapters.test.ts tests/17_complete-local-render-runtime/node-render-execution-adapters.test.ts tests/17_complete-local-render-runtime/ffprobe-render-output-inspector.test.ts tests/17_complete-local-render-runtime/production-render-output-promoter.test.ts` passed 4 files / 19 tests; the complete `npm test` gate passed 187 files / 602 tests and `npm run build` passed. Repository-pinned tool diagnostics, isolated process/workspace ownership, stream/duration integrity, and failure-safe promotion are verified boundaries; default startup consumption remains Tasks 5.1–5.3.
- Phase 3 graceful-unavailability evidence: `renderer-package-start.test.ts` and the full 557-test gate prove missing package runtime boundaries return actionable `missing-render-package` diagnostics and cannot fall back to composition authoring; `renderer-package-preflight.test.ts` retains actionable HyperFrames/browser/FFmpeg/FFprobe/disk diagnostics. Production adapter construction and setup documentation remain owned by `complete-local-render-runtime` and Phase 4 closure work.
- Task 7.3 deferral evidence: `npm test -- tests/08_local-frontend-backend-shell/server.test.ts tests/15_render-package-handoff-lifecycle/render-package-command.test.ts tests/15_render-package-handoff-lifecycle/renderer-package-start.test.ts` passed 3 files / 15 tests, proving the root injected command works while absent production renderer/package construction remains typed and actionable through local-shell `renderer-unavailable` and service-level `missing-render-package`. README and `docs/render-package.md` name `complete-local-render-runtime` and document tool/setup ownership.
- Task 8.2 final audit: the 7-file / 41-test command/export/preflight/start/shell audit passed; HyperFrames, browser/Chrome, FFmpeg, FFprobe, and disk diagnostics remain actionable, README setup is discoverable, and `complete-local-render-runtime` remains the named production construction owner.
- `complete-local-render-runtime` Task 5.1 boundary evidence: the public `createProductionRenderRuntime` factory composes package, durable attempt, repository-local tool, process, FFprobe inspection, promotion, discovery, and renderer boundaries. Its focused 4-file / 23-test gate and TypeScript build passed, including exact launch through the repository-resolved HyperFrames executable. Default local-shell consumption remains owned by Tasks 5.2–5.3, so PIL-15 remains Open.
- `complete-local-render-runtime` Task 5.2 startup evidence: default `createLocalShellServerDependencies` now constructs the production renderer plus its asset/materialization inputs, while explicit `renderer: null` preserves unavailable behavior. The 5-file / 10-test shared-startup gate, TypeScript build, and diff hygiene passed; Task 5.3 still owns HTTP preflight/Start/status/log reachability, so PIL-15 remains Open.
- `complete-local-render-runtime` Task 5.3 runtime evidence: Fastify injection over default startup proved ready package preflight, prompt queued Start, durable succeeded status/log reads, and HTTP 200 actionable missing-HyperFrames state. The 9-file / 38-test backend/runtime/startup gate, TypeScript build, and diff hygiene passed. Change-local ICL-1 is Closed; PIL-15 remains Open for the opt-in real-tool smoke and Task 7.2 restart/full-gate evidence.
- `complete-local-render-runtime` Task 5.4 real-tool evidence: `npm run test:render-smoke` passed 1 file / 1 test in 5.68s using the repository-pinned HyperFrames v0.7.26 CLI, its managed Chrome, FFmpeg, and FFprobe. A disposable one-second technical render passed video/audio/duration inspection and cleaned up under `/tmp`. Task 7.2 restart/full-suite evidence remains before PIL-15 closure.

## PIL-17: Operator render-package lifecycle remains intentionally outside the local runtime change

Status: Open
Introduced by: complete-local-render-runtime dependency-surface audit
Needed by: `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Keep package request creation, result discovery/import and rerun recovery, package preview, and explicit package approval absent or explicitly unavailable in the operator shell during `complete-local-render-runtime`.
- Preserve and document the existing scriptable handoff/package operations as the supported interim surface.
- During apply, verify the graceful operator boundary and convert this planned deferral to `Deferred` if Issue 14 remains separately owned.
Verification:
- Task 6.4 and the apply integration audit must prove the Render tab does not imply these operator actions are available while command-level request/import/readiness/approval operations remain reachable.

## PIL-18: Technical render output must not be represented as a publish candidate before quality gates exist

Status: Open
Introduced by: complete-local-render-runtime dependency-surface and scope audit
Needed by: `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Label outputs from this change as technical or successful renders without claiming publish-candidate quality.
- Keep representative-frame review, black/frozen-frame checks, caption safe-area/reading-speed checks, loudness/peak policy, attribution report, and publish-candidate thresholds outside this runtime change.
- During apply, verify honest labeling and convert this planned deferral to `Deferred` while Issue 14 remains the named quality owner.
Verification:
- Task 5.4 optional smoke, Task 6.4 UI boundary tests, and Task 7.1 documentation must distinguish minimum audio/video/duration integrity from future publish-candidate quality gates.
