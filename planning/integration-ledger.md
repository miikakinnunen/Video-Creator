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
| PIL-11 | In progress | Render-package lifecycle must consume canonical timeline and visual-materialization identities | `render-package-handoff-lifecycle` | active |
| PIL-12 | Closed | Structured visual state must remain coherent across editorial, asset, workspace, and renderer boundaries | Issue 6 completion and later render-package inputs | archive |
| PIL-13 | Closed | Canonical video-script output must emit structured scene visual requirements | Newly authored editorial bundles after the storyboard schema advances | archive |
| PIL-14 | Open | Repo-versioned producer skill must author the canonical render-package contract | `video-render-package` skill from Issue 8 in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | active |
| PIL-15 | Open | Production render-package and renderer adapters must be wired into local startup | `complete-local-render-runtime` from Issue 11 in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | active |
| PIL-16 | Open | Operator render-package request, import, preview, and approval reachability needs a confirmed owner | Ownership decision among Issue 8, `complete-local-render-runtime`, and `surface-production-workflow-and-quality` | active |

## PIL-6: Agent handoff local-shell workflow remains intentionally unwired

Status: Deferred
Introduced by: surface-artifact-review-shell apply clarification
Needed by: Future `wire-agent-handoff-local-shell` change described in `planning/issues/2026-07-08-handoff-workflow-issues.md`
Required closure:
- Construct and inject `AgentSkillHandoffService`, expose task creation/discovery/status/result-import operations, and connect them to the canonical research/script/storyboard artifact-set request.
- Preserve manual JSON import and a readable empty handoff collection until that future change owns the end-to-end workflow.
Verification:
- `npm test -- tests/12_surface-artifact-review-shell/active-artifact-route.test.ts` verifies the current manual workflow returns `handoffs: []` without a transport failure or false pending state.

## PIL-11: Render-package lifecycle must consume canonical timeline and visual-materialization identities

Status: In progress
Introduced by: production-narration-timeline
Needed by: `render-package-handoff-lifecycle`
Required closure:
- Bind the render-package manifest and freshness checks to exact canonical timeline, narration/caption, visual-materialization, asset-registry, and storyboard-approval identities.
- Verify handoff import, approval, and renderer preflight all consume the same active package identity and preserve previous-valid state on stale or invalid successors.
Verification:
- End-to-end render-package lifecycle tests plus focused timeline, visual-materialization, handoff, approval, and renderer suites.
- Section 4 handoff evidence: `npm test -- tests/05_agent-skill-handoff tests/15_render-package-handoff-lifecycle` passed 28 files / 82 tests; package activation precedes handoff result publication, the result carries the exact activated identity, rejected successors preserve prior state, and injected publication failure restores the prior package/result while removing the uncommitted successor. Approval and renderer agreement remain pending.
- Section 4 recovery evidence: the same focused suite proves package identity, member failures, and bound/current upstream identities remain scriptable through validated status/result artifacts, deterministic serialization, the root-exported handoff command, and rerun guidance. This is boundary-only evidence; PIL-6/PIL-15 retain production construction/startup ownership.
- Phase 3 approval/renderer evidence: `npm test` passed 172 files / 557 tests and `npm run build` passed after focused approval and renderer lifecycle coverage proved approval, freshness, preflight, command-invocation revalidation, immutable package execution, isolated retry, and previous-success preservation agree on one package version/hash. PIL-11 remains In progress until Phase 4's representative handoff-to-retry lifecycle supplies the required end-to-end proof.

## PIL-14: Repo-versioned producer skill must author the canonical render-package contract

Status: Open
Introduced by: render-package-handoff-lifecycle dependency-surface audit
Needed by: `video-render-package` skill from Issue 8 in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Implement the repo-versioned skill against the stable `video-render-package.v1` request/manifest/member contract without editing approved upstream artifacts or promoting final render output.
- Until the skill exists, keep manual/fixture package production explicit, document that product code does not invoke AI, and return actionable missing-producer guidance rather than implying package authoring is available.
- During the owning apply run, verify the graceful absence behavior and convert this planned deferral to `Deferred` if production skill delivery remains intentionally separate.
Verification:
- Skill eval fixture produces a package that imports through the canonical handoff and package lifecycle; current change verifies explicit producer-unavailable/manual-boundary documentation.

## PIL-15: Production render-package and renderer adapters must be wired into local startup

Status: Open
Introduced by: render-package-handoff-lifecycle dependency-surface audit
Needed by: `complete-local-render-runtime` from Issue 11 in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Construct production package readers, approval adapters, file/member inspectors, renderer tool checks, attempt storage, execution, inspection, promotion, and registration dependencies under local startup.
- Keep typed renderer/package-unavailable behavior with actionable setup diagnostics until the named runtime change is implemented.
- During this change's apply run, verify graceful unavailability and convert this planned deferral to `Deferred` if production startup wiring remains outside scope.
Verification:
- Local backend integration proves the Render tab receives real package preflight/start state; current change retains typed unavailable-path tests.
- Phase 3 graceful-unavailability evidence: `renderer-package-start.test.ts` and the full 557-test gate prove missing package runtime boundaries return actionable `missing-render-package` diagnostics and cannot fall back to composition authoring; `renderer-package-preflight.test.ts` retains actionable HyperFrames/browser/FFmpeg/FFprobe/disk diagnostics. Production adapter construction and setup documentation remain owned by `complete-local-render-runtime` and Phase 4 closure work.

## PIL-16: Operator render-package request, import, preview, and approval reachability needs a confirmed owner

Status: Open
Introduced by: render-package-handoff-lifecycle dependency-surface audit
Needed by: Ownership decision among Issue 8, `complete-local-render-runtime`, and `surface-production-workflow-and-quality`
Required closure:
- Decide which named future change owns creating a render-package handoff request, surfacing rerun/import recovery, previewing the exact package, and recording package approval from the operator workflow.
- Cite the ownership decision in the issue/roadmap and split producer-skill, local-runtime, and UI responsibilities rather than assuming one candidate owns all three.
- Until ownership is decided, keep the scriptable package and handoff entrypoints documented and avoid UI states that imply the workflow is reachable.
Verification:
- Updated planning ownership plus backend/frontend workflow coverage from request creation through current package approval.
