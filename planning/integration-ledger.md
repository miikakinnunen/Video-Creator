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
| PIL-22 | Closed | Decision-specific quality review and authoritative assessment refresh must align across service and shell | `repair-quality-assessment-tracking` | archive |
| PIL-23 | Closed | Open Design must produce and retain the frontend visual source of truth | `redesign-guided-frontend-workflow` | archive |
| PIL-24 | Closed | Canonical workflow projection must drive every project dashboard and resume route | `repair-workflow-progression-and-source-curation` | archive |
| PIL-25 | Closed | Pending-source curation must be reachable through the default Sources workflow | `repair-workflow-progression-and-source-curation` | archive |
| PIL-26 | Closed | Review-flag resolution must be reachable through artifact routes and editorial tabs | `repair-workflow-progression-and-source-curation` | archive |
| PIL-27 | Closed | Explicit package creation must prepare complete current authoring inputs | `repair-render-package-input-preparation` | archive |
| PIL-28 | Closed | External producer needs a runnable authorized composition-recording boundary | `repair-render-package-input-preparation` | archive |
| PIL-29 | Closed | Producer guidance and local setup must match prepared graphics authoring | `repair-render-package-input-preparation` | archive |
| PIL-30 | Closed | Quality findings must reach scoped recovery and quality-aware operator guidance | `surface-actionable-quality-review` | archive |
| PIL-31 | In progress | Production captions must share publication readability and one global quality clock | `align-caption-quality-contracts` | active |
| PIL-32 | In progress | Production scene image intake must activate durable verified state | `add-scene-image-intake` | active |
| PIL-33 | In progress | Storyboard image controls must preserve reviewed editorial authority | `add-scene-image-intake` | active |
| PIL-34 | Open | Uploaded scene images must reach frozen package composition and final render | `add-scene-image-intake` | active |
| PIL-35 | Open | Image runtime dependencies and limits need actionable setup and failure handling | `add-scene-image-intake` | active |
| PIL-36 | Open | Video intake and narration-exclusive clip audio remain future scope | `When implementing operator video intake after the image-first delivery` | active |
| PIL-37 | Open | Actual source screenshot byte upload remains separate from scene images | `When implementing real source-evidence screenshot byte upload` | active |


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

## PIL-31: Production captions must share publication readability and one global quality clock

Status: In progress
Introduced by: `align-caption-quality-contracts` proposal audits against the 2026-10-13 quality issue handoff
Needed by: `align-caption-quality-contracts`
Required closure:
- Inject one explicit production readability contract into narration defaults and quality policy without relaxing 20 cps; validate final serialized cue intervals or return actionable unsatisfied timing.
- Wire registered rich cues and canonical timeline into the real quality runtime without scene offsets or invented scene fallbacks; validate current clock/link evidence.
- Preserve application-level export history, source WAV identities, truthful readiness and downstream input invalidation through normal registered operations; live test-project recovery is not required.
Verification:
- Task 1.1: `npm test -- tests/26_align-caption-quality-contracts/caption-runtime-fixture.test.ts` → 1 passing; `npm run build` → pass. Fixture verifies production assessment registration from registered input boundaries; clock/formatter/runtime-regeneration proof remains open.
- Task 1.2 boundary proof: `npm test -- tests/26_align-caption-quality-contracts` → 14 passing; `npm run build` → pass. Production reader registration now preserves global cues and rejects invalid current clock/link evidence; canonical allocator scene-crossing and tolerance tests pass. Runtime regeneration remains task 3.
- Task 1.3: `npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline tests/18_surface-production-workflow-and-quality tests/24_repair-quality-assessment-tracking tests/25_surface-actionable-quality-review` → 336 passed, 1 opt-in real-local gate skipped. Existing process-output test passed isolated and on selection rerun after one empty-output flake. Clock/link boundary proof is complete; shared formatting and task 3 regeneration remain open.
- Task 2.1: public narration-service RED measured 24.0096 cps; shared dependency-neutral production contract now supplies both normal narration defaults and unchanged publication policy. `npm test -- tests/26_align-caption-quality-contracts/production-readability-defaults.test.ts` → 1 passed; `npm run build` → pass. Boundary implementation; Phase 2 owns live regeneration.
- Task 2.2 (boundary implementation; live owner Phase 2): public RED reproduced clipped over-limit cues, unused preceding silence, rich/SRT/VTT precision mismatch and custom-option bypass. Added RED for invalid options and a final globally shifted threshold (20.000000000000004 cps). GREEN: `npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline/caption-formatter.test.ts tests/13_production-narration-timeline/subtitle-export-bundle.test.ts` → 26 passed; `npm test -- tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/26_align-caption-quality-contracts` → 118 passed; `npm run build` and `git diff --check` → pass. Backward feasibility plus deterministic word/punctuation allocation uses real silence and integer milliseconds; rounded export validation also protects final global intervals. Normal service clamps faster custom speed to publication policy. The old overlapping-timing fixture now uses a word within its configured line length so it actually exercises timing rather than word-too-long rejection.
- Task 2.3 (boundary implementation; Phase 2 owns live recovery): public RED for missing cue timing evidence, transient failure state and malformed persisted evidence; additional service RED proved an old current timeline could still make stage readiness ready. GREEN: `npm test -- tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/26_align-caption-quality-contracts` → 123 passed; `npm run build` and `git diff --check` → pass. Five failure/recovery tests cover dense cue-linked available/required seconds, restart/readiness/export/preflight, stage guidance, unchanged source WAV bytes/segment metadata, successful recovery, immutable prior export snapshots, final export rejection and actionable history-storage failure before replacement. New optional state field `captionFormattingIssues` (existing schema version), issue code `caption-timing-unsatisfied`; failure clears current cues/exports/registrations and successful regeneration clears issues. User approved the persistence contract before implementation.
- Task 2.4 (boundary implementation; Phase 2 owns live regeneration): public service RED rejected otherwise feasible globally shifted threshold cues; second RED found a 2 ms cross-segment gap against the configured 40 ms. GREEN adds bounded spare-millisecond correction and first-cue lead-in allocation within real segment/speech bounds; impossible segment gaps return durable linked failures. `npm test -- tests/26_align-caption-quality-contracts tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/18_surface-production-workflow-and-quality/structured-caption-quality-analyzer.test.ts tests/18_surface-production-workflow-and-quality/quality-policy.test.ts` → 145 passed (43 files); `npm run build` and `git diff --check` → pass. Cross-format/analyzer integration covers default options, punctuation/two-line/Unicode text counts, three global segments, exact rich/SRT/VTT intervals and real structured quality analysis; prior task tests cover clipping/rounding, dense speech and custom options. Broader 90-file selection: 369 passed, 1 opt-in skipped, 1 existing process-output assertion failed (empty stdout/stderr); isolated process test also failed, while direct executor probe captured out/err. No process code changed. Full-suite phase gate subsequently failed; task 2.4 reopened.
- Phase gate `npm test` → 1156 passed, 39 failed, 4 skipped: 36 production-workflow failures from task 2.4 cross-segment safe-gap allocation and 3 child-process output/finalizer checks with empty stdout/stderr. Task 2.4 reopened; Phase 1 remains incomplete and no phase handoff was written. Exact pause and recommended correction are in change tasks.md.
- Task 2.4 corrective run (user authorized fixing the failed gate): public RED reproduced next-cue, preceding-cue and shared display slack across full-span contiguous segments. GREEN reserves the global 40 ms gap from available display slack, then measured in-segment tail slack when needed, preserving readability, cue duration limits, source timing evidence, text and canonical/audio bounds. The genuine no-slack blocker still passes. `npm test -- tests/16_video-render-package-skill/finalize-manifest.test.ts tests/18_surface-production-workflow-and-quality/production-media-quality-analyzer.test.ts tests/23_repair-render-package-input-preparation tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts tests/26_align-caption-quality-contracts` outside sandbox → 149 passed, 2 opt-in skipped (20 files passed, 1 skipped). Same selection inside sandbox had 20 subprocess-output failures; original media and finalizer tests plus real producer subprocess tests all pass outside. Traced original media test outside sandbox confirmed child write(1,"out") and write(2,"err") were captured. Forty concurrent direct executor calls also captured both streams. No process/finalizer code changed; sandbox execution was the cause of the remaining empty-output gate failures. Temporary diagnostic test removed. Full suite/build phase gate follows.
- Verified Phase 1 gate after user-authorized corrections: `npm test` outside sandbox → 1198 passed, 4 opt-in skipped (290 files passed, 3 skipped); `npm run build` and `git diff --check` → pass. The previous outside-sandbox run passed all caption/output assertions but three real-producer parameter cases exceeded the default 5-second test deadline; their family now uses 20 seconds, matching other persisted integration tests, with all assertions and retry policy unchanged. Final run completed those cases in 6.7–9.4 seconds. Project index/archive/local links and startup/public/config/dependency surfaces audited; no declared blockers or new runtime dependencies; PIL-31/ICL-1 remain In progress solely for exact Phase 2 live-regeneration/request proof.
- Scope revision 2026-10-16: user cancelled World of Warcraft test-project recovery (former Phase 2). All 7 application tasks remain complete and Phase 1 verification above is retained. PIL-31 remains In progress pending final application-only whole-change verification and closure audit; live project recovery is no longer required or claimed. Archived on 2026-10-16 with specs synced; see `openspec/changes/archive/2026-10-16-align-caption-quality-contracts/tasks.md` for the authoritative revised scope. Archiving does not close the pending final verification/audit obligation.

## PIL-32: Production scene image intake must activate durable verified state

Status: In progress
Introduced by: `add-scene-image-intake` proposal and dependency/configuration audits
Needed by: `add-scene-image-intake`
Required closure:
- Construct production candidate store, bounded decoder, current-authority repository and shared lock; coordinate media, registry, ledger and workspace registrations.
- Verify source/destination containment, activation-time guards, rollback, shared-byte preservation, interrupted-transaction restart recovery and default-startup actual byte uploads.
Verification:
- User-selected Section 1 mid-phase handoff: `MID-PHASE-HANDOFF:1` inline after task 1.4 in `openspec/changes/add-scene-image-intake/tasks.md`; 4/28 tasks, Phase 1 incomplete (4/8), next task 2.1. Handoff rerun `npm test -- tests/27_scene-image-intake` → 57 passed; strict validation/diff passed. No Section 2 work or runtime closure claimed.
- Task 1.3 image contract/policy boundary: presentation suite 13 passed; relevant image/materialization/registry selection 143 passed before the final legacy-default case; build/diff passed. Generic intake stays compatible. Full decoding, persisted optimistic guards/transactions and runtime startup remain tasks 2.1–3.4; no production image capability claimed.
- Planned, not executed: Tasks 2.1–3.4 and 6.1/6.3; planned tests/27_scene-image-intake production intake, transaction fault-injection, HTTP and restart cases.

## PIL-33: Storyboard image controls must preserve reviewed editorial authority

Status: In progress
Introduced by: `add-scene-image-intake` proposal and dependency/configuration audits
Needed by: `add-scene-image-intake`
Required closure:
- Expose supplied-image intent, guarded guided edit/reapproval, explicit reviewed ledger reconciliation, fit/preview/Attach/Replace and current per-scene state through default API/client/UI.
- Retain accepted Open Design provenance and reviewed new interactions before React translation; refresh dashboard/request recovery without bypassing approval or timeline gates.
Verification:
- User-selected Section 1 mid-phase handoff: `MID-PHASE-HANDOFF:1` inline after task 1.4 in `openspec/changes/add-scene-image-intake/tasks.md`; 4/28 tasks, Phase 1 incomplete (4/8), next task 2.1. Handoff rerun `npm test -- tests/27_scene-image-intake` → 57 passed; strict validation/diff passed. No Section 2 work or runtime closure claimed.
- Task 1.4 boundary proof: `npm test -- tests/27_scene-image-intake` → 4 files / 57 passed (24 reconciliation, 15 presentation, 10 intent, 8 baseline). Broader artifact/approval/registry/materialization/package-preparation selection outside sandbox → 62 files / 340 passed, 2 opt-in skipped (before the last positive graphic carry-forward case); final focused rerun covers that addition. Build, strict OpenSpec validation and diff check passed. Review/reconcile uses full historical semantics, explicit selected assignments, fresh file/declaration checks, storyboard/registry/ledger guards and real versioned filesystem persistence; stale attachment/mutation/preparation preserves old coverage. Tasks 2.2–2.4 own real history/current-authority reads, shared locking, transactional registrations and restart proof; tasks 3/4 own HTTP/UI reachability. No runtime closure claimed.
- Task 1.2 boundary proof (user chose existing shared-version approval rules): `npm test -- tests/27_scene-image-intake tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/14_structured-visual-asset-materialization/artifact-visual-requirement-schema.test.ts tests/14_structured-visual-asset-materialization/artifact-visual-requirement-service.test.ts` → 24 files / 95 tests passed; `npm run build`, strict OpenSpec validation and diff check passed. Schema-3 image intent roundtrip, blank/obsolete/missing-guard/changed-ID rejection, coherent brief/description, shared-version stale approvals, no-op and intervening-edit preservation are verified. Tasks 3/4 own runtime/API/UI wiring.
- Task 1.2 partial public proof: `npm test -- tests/27_scene-image-intake/supplied-image-intent.test.ts` → 8 passed / 1 failed. Historical RED: shared bundle-version approval semantics stale Script after a Storyboard-only edit; user subsequently chose to preserve these rules (see executed GREEN evidence above). No closure claimed.
- Planned, not executed: Tasks 1.1–1.4, 3.3–4.5 and 6.4; planned tests/27_scene-image-intake artifact/approval/reconciliation/frontend/browser workflow cases and retained Open Design review evidence.

## PIL-34: Uploaded scene images must reach frozen package composition and final render

Status: Open
Introduced by: `add-scene-image-intake` proposal and dependency/configuration audits
Needed by: `add-scene-image-intake`
Required closure:
- Carry exact scene image identities and per-use framing through preparation, request, producer/finalizer and package validation; retain external authoring and immutable lifecycle gates.
- Prove byte-identical frozen members and recognizable assigned images in canonical-time browser snapshots and final rendered-video frames, including fit/orientation and mixed graphics.
Verification:
- Planned, not executed: Tasks 5.1–6.4; planned tests/27_scene-image-intake package lifecycle and real-image render smoke plus existing selected-handoff/producer/renderer regressions.

## PIL-35: Image runtime dependencies and limits need actionable setup and failure handling

Status: Open
Introduced by: `add-scene-image-intake` proposal and dependency/configuration audits
Needed by: `add-scene-image-intake`
Required closure:
- Declare pinned direct parser/decoder dependencies where used; validate configured byte/pixel/dimension/frame limits and inspect local decoding/storage capability without provider credentials.
- Document install/rebuild, root permissions, lock/transaction recovery, preview serving, existing render tools and design-handoff access; verify missing/invalid prerequisites produce typed recovery.
Verification:
- Planned, not executed: Tasks 2.1, 3.1–3.4, 4.2 and 7.1–7.2; planned tests/27_scene-image-intake missing-decoder/config/storage cases, README/setup review and existing tool capability regressions.

## PIL-36: Video intake and narration-exclusive clip audio remain future scope

Status: Open
Introduced by: `add-scene-image-intake` proposal and dependency/configuration audits
Needed by: `When implementing operator video intake after the image-first delivery`
Required closure:
- In this change verify image-only selection, explicit video rejection and documentation; do not advertise working clip playback or audio controls.
- Retain the user decision for the future owner: mute permits footage under narration; unmuted footage occupies a separate canonical interval with narration resuming afterward. Future implementation must own timeline/caption offsets, audio sequencing, probing, segment and renderer contracts.
- Convert to Deferred only after the image-only graceful behavior is verified and this concrete future trigger remains named.
Verification:
- Planned, not executed: Tasks 4.5, 6.3 and 7.1; planned image-route video rejection/UI scope tests and future-behavior documentation review. No video runtime proof claimed.

## PIL-37: Actual source screenshot byte upload remains separate from scene images

Status: Open
Introduced by: `add-scene-image-intake` proposal and dependency/configuration audits
Needed by: `When implementing real source-evidence screenshot byte upload`
Required closure:
- Label the current source screenshot action as metadata-only and explicitly distinguish it from scene image attachment; do not claim selected screenshot bytes are saved.
- Leave real source-evidence file intake to its named trigger, preserve existing source recovery behavior, and convert to Deferred only after truthful interim labeling is verified.
Verification:
- Planned, not executed: Tasks 4.5 and 7.1; planned source-control labeling/frontend regression and unchanged source recovery route tests. No actual source byte upload proof claimed.
