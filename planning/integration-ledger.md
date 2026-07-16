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
| PIL-15 | Closed | Production render-package and renderer adapters must be wired into local startup | `complete-local-render-runtime` | archive |
| PIL-16 | Closed | Operator render-package request, import, preview, and approval reachability needs a confirmed owner | Ownership split recorded in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | archive |
| PIL-17 | Deferred | Operator render-package lifecycle remains intentionally outside the local runtime change | `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | active |
| PIL-18 | Deferred | Technical render output must not be represented as a publish candidate before quality gates exist | `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | active |

## PIL-6: Agent handoff local-shell workflow remains intentionally unwired

Status: Deferred
Introduced by: surface-artifact-review-shell apply clarification
Needed by: Future `wire-agent-handoff-local-shell` change described in `planning/issues/2026-07-08-handoff-workflow-issues.md`
Required closure:
- Construct and inject `AgentSkillHandoffService`, expose task creation/discovery/status/result-import operations, and connect them to the canonical research/script/storyboard artifact-set request.
- Preserve manual JSON import and a readable empty handoff collection until that future change owns the end-to-end workflow.
Verification:
- `npm test -- tests/12_surface-artifact-review-shell/active-artifact-route.test.ts` verifies the current manual workflow returns `handoffs: []` without a transport failure or false pending state.

## PIL-17: Operator render-package lifecycle remains intentionally outside the local runtime change

Status: Deferred
Introduced by: complete-local-render-runtime dependency-surface audit
Needed by: `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Keep package request creation, result discovery/import and rerun recovery, package preview, and explicit package approval absent or explicitly unavailable in the operator shell during `complete-local-render-runtime`.
- Preserve and document the existing scriptable handoff/package operations as the supported interim surface.
- During apply, verify the graceful operator boundary and convert this planned deferral to `Deferred` if Issue 14 remains separately owned.
Verification:
- Task 6.4 and the apply integration audit must prove the Render tab does not imply these operator actions are available while command-level request/import/readiness/approval operations remain reachable.
- `complete-local-render-runtime` Task 6.4 evidence: the Section 6 gate passed 5 files / 43 tests with a clean TypeScript build and diff check. Render/Outputs contain no request, import/rerun, preview, or explicit package-approval controls, while scriptable package and exact-package start commands remain reachable. Task 7.3 retains the final dependency/public-surface audit before this record can become `Deferred` to the named Issue 14 owner.
- `complete-local-render-runtime` Task 7.3 deferral evidence: the 10-file / 42-test public-entrypoint/startup/route/UI audit passed. README and `docs/render-package.md` document the interim scriptable package boundary and assign operator request/import/rerun, preview, and explicit package approval to Issue 14 / `surface-production-workflow-and-quality`. Graceful absence and named ownership are verified; PIL-17 is Deferred.

## PIL-18: Technical render output must not be represented as a publish candidate before quality gates exist

Status: Deferred
Introduced by: complete-local-render-runtime dependency-surface and scope audit
Needed by: `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Label outputs from this change as technical or successful renders without claiming publish-candidate quality.
- Keep representative-frame review, black/frozen-frame checks, caption safe-area/reading-speed checks, loudness/peak policy, attribution report, and publish-candidate thresholds outside this runtime change.
- During apply, verify honest labeling and convert this planned deferral to `Deferred` while Issue 14 remains the named quality owner.
Verification:
- Task 5.4 optional smoke, Task 6.4 UI boundary tests, and Task 7.1 documentation must distinguish minimum audio/video/duration integrity from future publish-candidate quality gates.
- `complete-local-render-runtime` Task 6.4 UI evidence: the Section 6 gate passed 5 files / 43 tests with a clean TypeScript build and diff check. Successful media is labeled `Successful technical renders`; failed retry history preserves the previous success; no publish-candidate wording or quality controls are exposed. Task 7.1 documentation and Task 7.3's final audit remain before deferral.
- `complete-local-render-runtime` Task 7.1 documentation evidence: the README-linked local runtime guide calls the video/audio/duration smoke technical integrity only and explicitly leaves representative review, caption safe-area/readability, loudness, attribution, perceptual checks, and publish-candidate thresholds to Issue 14 / `surface-production-workflow-and-quality`. Task 7.3 retains the final audit before deferral.
- `complete-local-render-runtime` Task 7.3 deferral evidence: the 10-file / 42-test public/startup/route/UI audit passed after the full 612-test gate. UI and docs consistently label outputs and smoke evidence as technical renders, expose no publish-candidate quality controls, and name Issue 14 / `surface-production-workflow-and-quality` as owner. PIL-18 is Deferred.
