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
| PIL-11 | Deferred | Agent-authored render packages must consume the canonical production timeline | Future `render-package-handoff-lifecycle` change and repo-versioned `video-render-package` skill in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | active |
| PIL-12 | In progress | Structured visual state must remain coherent across editorial, asset, workspace, and renderer boundaries | Issue 6 completion and later render-package inputs | active |
| PIL-13 | Open | Canonical video-script output must emit structured scene visual requirements | Newly authored editorial bundles after the storyboard schema advances | active |

## PIL-6: Agent handoff local-shell workflow remains intentionally unwired

Status: Deferred
Introduced by: surface-artifact-review-shell apply clarification
Needed by: Future `wire-agent-handoff-local-shell` change described in `planning/issues/2026-07-08-handoff-workflow-issues.md`
Required closure:
- Construct and inject `AgentSkillHandoffService`, expose task creation/discovery/status/result-import operations, and connect them to the canonical research/script/storyboard artifact-set request.
- Preserve manual JSON import and a readable empty handoff collection until that future change owns the end-to-end workflow.
Verification:
- `npm test -- tests/12_surface-artifact-review-shell/active-artifact-route.test.ts` verifies the current manual workflow returns `handoffs: []` without a transport failure or false pending state.

## PIL-11: Agent-authored render packages must consume the canonical production timeline

Status: Deferred
Introduced by: production-narration-timeline
Needed by: Future `render-package-handoff-lifecycle` change and repo-versioned `video-render-package` skill in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Consume the canonical timeline, current narration/caption artifacts, and the current visual-materialization ledger in a frozen versioned HyperFrames render package.
- Keep typed renderer/package-unavailable behavior and the documented manual boundary until the named change and skill are implemented.
Verification:
- `tests/08_local-frontend-backend-shell/server.test.ts` verifies HTTP 503 with typed `renderer-unavailable` payload when renderer/package dependencies are absent; the future change owns render-package import/preflight integration coverage.

## PIL-12: Structured visual state must remain coherent across editorial, asset, workspace, and renderer boundaries

Status: In progress
Introduced by: structured-visual-asset-materialization
Needed by: Issue 6 completion and later render-package inputs
Required closure:
- Bind the active materialization ledger to current storyboard approval and exact registry/file identities.
- Register active/versioned state through the workspace, preserve previous valid state on failure, and make renderer readiness consume the same authority through public exports and a scriptable command.
- Verify the Path of Exile sample reloads with complete fulfillment and zero missing-media blockers.
Verification:
- Focused cross-capability and sample-project tests plus `npm run build` and `npm test`
- Phase 1 boundary evidence: schema-3 structured visual requirements, guided schema-2 diagnostics/proposals, atomic edit/import, and storyboard approval staleness passed `npm test -- tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/10_storyboard-renderer-output tests/12_surface-artifact-review-shell tests/13_production-narration-timeline tests/14_structured-visual-asset-materialization` (64 files, 209 tests), `npm test` (142 files, 397 tests), and `npm run build`; Phases 2–6 still own registry, materialization, renderer, producer, and sample closure.
- Phase 2 registry-boundary evidence: schema-2 frozen identity, intended usage, deterministic serialization/hash, registration/update commands, exports, and prior registry behavior passed `npm test -- tests/04_asset-rights-registry tests/14_structured-visual-asset-materialization` (18 files, 47 tests) and `npm run build`; Phase 4 owns concrete inspection/intake wiring and later phases still own readiness, renderer, producer, and sample closure.
- Phase 2 migration evidence: public schema-1 inspection and injected upgrade preserve rights/approval metadata, report missing/unsafe files, reject invalid usages, and restore the prior registry/manifest on activation failure; the expanded focused suite passed 19 files/53 tests and `npm run build`.
- Phase 2 gate evidence: `npm test` passed 144 files/410 tests and `npm run build` passed; public-surface, dependency, configuration, and completion-level audits found no unrecorded obligation. The optional file-identity inspector remains a verified boundary with concrete inspection/intake owned by Phase 4.
- Phase 3 schema-boundary evidence: schema-1 visual-materialization contracts, exact storyboard/approval and scene/requirement identities, registered-asset and composition-generated fulfillment, unresolved/failed states, deterministic serialization/meaningful hashing, public paths, issue/recovery vocabulary, and root exports passed `npm test -- tests/14_structured-visual-asset-materialization/visual-materialization-schema.test.ts` (1 file, 9 tests) and `npm run build`; tasks 3.3–3.6 own readiness and persistence, with later phases retaining intake, renderer, and sample closure.
- Phase 3 readiness-boundary evidence: injected layout-free readers compose current storyboard/approval, registry, and file identities without consuming the production timeline; pure readiness detects exact binding/hash/coverage failures and keeps rights warnings non-blocking. The schema/readiness subset passed 2 files/21 tests and `npm run build`; tasks 3.5–3.6 still own persistence/service operations and later phases own concrete inspection, renderer, and sample reachability.
- Phase 3 persistence/service evidence: atomic active/version persistence, monotonic and idempotent saves, workspace registration rollback, failed-attempt preservation, external tamper detection/history recovery, state reads, composition declarations, unresolved/failure recording, and current-coverage validation passed the Phase 3 subset (4 files, 29 tests) and `npm run build`. Phase 4 is the exact owner for concrete file inspection/intake and cross-document activation; Phases 5–6 retain renderer and sample closure.
- Phase 3 gate evidence: after the public-surface sweep added mandated generator/service identity plus attribution, rights-warning, and assumption references, the focused materialization suite passed 4 files/30 tests, `npm test` passed 148 files/440 tests, `npm run build` passed, and `git diff --check` passed. Dependency/configuration audits found no external requirement or unrecorded blocker; Phase 4 remains the exact concrete intake/activation owner.
- Phase 4 media-store boundary evidence: canonical project/temporary-root containment, byte-signature image/video inspection, SHA-256 and byte-size identity, deterministic content-addressed project references, staged atomic promotion, existing-content reuse, and partial cleanup passed the focused store subset (1 file, 4 tests). Task 4.3 remains the exact coordinated registry/materialization activation owner.
- Phase 4 intake-coordination evidence: the public service validates complete next registry/materialization documents before activation, preserves exact intended usage and warning context, reuses identical meaningful state, assigns new identities to replacement bytes, rejects remote-only input, and rolls back newly promoted media on injected activation failure. The candidate suite passed 1 file/14 tests and `npm run build`; task 4.4 owns command exposure and Phase 6 owns real sample repository activation/reload.
- Phase 4 command-boundary evidence: the root-exported scriptable command dispatches candidate intake, state reads, composition declarations, unresolved/failure recording, and validation; it returns structured recovery results and strips private ledger/version/media storage references. The Phase 4 command/intake subset passed 2 files/22 tests and `npm run build`; Phase 6 owns real sample execution through the boundary.
- Phase 4 gate evidence: `npm test` passed 150 files/462 tests, `npm run build` passed, and `git diff --check` passed. Public-surface, dependency, configuration, and completion-level audits found no unrecorded obligation or design divergence; the injected activation repository remains boundary-only with Phase 6 as the exact real sample execution owner.
- Phase 5 renderer-readiness evidence: the injected public materialization reader replaces prose/evidence-prefix readiness, maps exact scene/requirement/asset/declaration and hash diagnostics plus non-legal rights warnings, derives required assets from current fulfillment, and keeps timeline validation clock-only. `npm test -- tests/10_storyboard-renderer-output` passed 11 files/47 tests and `npm run build` passed; task 5.3 owns exact plan identities and Phase 6 owns real sample reload closure.
- Phase 5 render-plan evidence: preflight exposes current ledger version/hash plus portable registered-asset and composition identities, while deterministic plan layers carry exact requirement, content/declaration hash, source-label, and attribution references on production-timeline-derived spans. The renderer suite passed 11 files/47 tests and `npm run build` passed; Phase 6 remains the real sample owner and the future render-package change consumes this boundary.
- Phase 5 integration evidence: real readiness derivation composed with public renderer preflight blocks missing legacy-ledger state, remote-only unresolved candidates, and footage placeholders; complete current asset/composition fulfillment has zero missing-media blockers. The integration file passed 4 tests and `npm run build` passed; Phase 6 still owns disk-backed sample activation/reload.
- Phase 5 gate evidence: `npm test` passed 151 files/473 tests, `npm run build` passed, and `git diff --check` passed. Public-surface, dependency-surface, external dependency/configuration, and completion-level audits found no unrecorded obligation or design divergence; Phase 6 owns real sample and producer closure while the named future render-package owner remains explicit.

## PIL-13: Canonical video-script output must emit structured scene visual requirements

Status: Open
Introduced by: structured-visual-asset-materialization
Needed by: Newly authored editorial bundles after the storyboard schema advances
Required closure:
- Update the canonical `video-script` skill/output guidance and application-owned examples/fixtures to emit stable kind-specific visual requirements.
- Keep skill invocation and local-shell handoff explicitly owned by Issue 7 rather than silently implying they are wired here.
Verification:
- Canonical skill contract audit and a documented bundle passing the public artifact validator
