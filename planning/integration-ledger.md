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
| PIL-31 | Closed | Production captions must share publication readability and one global quality clock | `fix-caption-display-allocation` | archive |
| PIL-32 | Closed | Production scene image intake must activate durable verified state | `add-scene-image-intake` | archive |
| PIL-33 | Closed | Storyboard image controls must preserve reviewed editorial authority | `add-scene-image-intake` | archive |
| PIL-34 | Closed | Uploaded scene images must reach frozen package composition and final render | `add-scene-image-intake` | archive |
| PIL-35 | Closed | Image runtime dependencies and limits need actionable setup and failure handling | `add-scene-image-intake` | archive |
| PIL-36 | Deferred | Video intake and narration-exclusive clip audio remain future scope | `When implementing operator video intake after the image-first delivery` | active |
| PIL-37 | Deferred | Actual source screenshot byte upload remains separate from scene images | `When implementing real source-evidence screenshot byte upload` | active |
| PIL-38 | Closed | Preferred caption grouping must reach production exports and timeline | `improve-caption-phrase-grouping` | archive |
| PIL-39 | In progress | Policy and safe audio pacing must reach canonical production timing | `add-natural-scene-pauses` | active |
| PIL-40 | In progress | Paced audio captions and timeline must activate as one successor | `add-natural-scene-pauses` | active |
| PIL-41 | In progress | Default shell and commands must expose pacing and recovery | `add-natural-scene-pauses` | active |
| PIL-42 | In progress | Frozen packages must execute paced audio captions and visual boundaries | `add-natural-scene-pauses` | active |


<a id="pil-38-preferred-caption-grouping-must-reach-production-exports-and-timeline"></a>
PIL-38 is Closed; its full record and current proof are in the [project archive](integration-ledger-closed.md#pil-38-preferred-caption-grouping-must-reach-production-exports-and-timeline).

<a id="pil-31-production-captions-must-share-publication-readability-and-one-global-quality-clock"></a>
PIL-31 is Closed; its full record and retained evidence are in the [project archive](integration-ledger-closed.md#pil-31-production-captions-must-share-publication-readability-and-one-global-quality-clock).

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

## PIL-36: Video intake and narration-exclusive clip audio remain future scope

Status: Deferred
Introduced by: `add-scene-image-intake` proposal and dependency/configuration audits
Needed by: `When implementing operator video intake after the image-first delivery`
Required closure:
- In this change verify image-only selection, explicit video rejection and documentation; do not advertise working clip playback or audio controls.
- Retain the user decision for the future owner: mute permits footage under narration; unmuted footage occupies a separate canonical interval with narration resuming afterward. Future implementation must own timeline/caption offsets, audio sequencing, probing, segment and renderer contracts.
- Convert to Deferred only after the image-only graceful behavior is verified and this concrete future trigger remains named.
Verification:
- Final closure audit (2026-10-20): Deferred to operator video intake after the image-first delivery. Current image-scope UI and normal HTTP reject video with static-image guidance and expose no clip-audio controls; current full suite and six-case browser selection pass. README/render-package docs preserve mute versus narration-exclusive audible intervals and future timeline/caption/audio/package/renderer ownership. Current evidence: full suite 320 files / 1,452 passed / six opt-in skipped; post-suite build passed; separately enabled real-render selection two passed and desktop/narrow/guided Playwright selection six passed. All closure checklist items and whole-change dependency/configuration/public-surface sweep pass. See openspec/changes/add-scene-image-intake/final-verification-notes.md and design-evidence/section-7/. Earlier pending/planned entries below are historical, superseded by this verified final disposition.
- Task 7.2 verified (2026-10-20): focused resume 99 files / 569 passed / five opt-in skipped; full npm test -- --maxWorkers=2 outside sandbox 320 files / 1,452 passed / six opt-in skipped (100.13s); post-suite npm run build passed. Separate VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF=1 Vitest root-image/execution-browser selection two passed (63.83s), and Playwright intent/attachment/reconciliation/guided-lifecycle selection six passed at desktop/narrow widths (2.1m). Current root frames and nested execution probe inspected; guided successor inspection follows in final audit. Strict OpenSpec validation and diff passed. Logs and compact current evidence retained in design-evidence/section-7; raw videos remain in printed /tmp evidence directories. No runtime change; formal image closure/future-scope deferral audit remains 7.3.
- Task 7.1 verified (2026-10-20): README Attach scene images and docs/render-package.md Scene image intake and package consumption document exact production defaults/options, pinned native/multipart/execution parser setup, typed missing/invalid recovery, safe permissions/lock/journal and stopped-owner execution-copy cleanup, explicit workflow/reapproval/reconciliation, per-scene framing/previews, retention/legacy regeneration/rollback and named video/source boundaries. Reviewed against startup/routes/decoder/recovery/execution code and package.json; local link targets, strict OpenSpec validation and git diff --check passed. No runtime code or dependency changed; formal Closed/Deferred transitions remain task 7.3.
- Task 6.3 verified (2026-10-19): public production recovery selection four existing files / 43 passed plus corrected image-lifecycle-recovery.test.ts / two passed = 45 scenarios. Normal HTTP rejects truncated PNG/JPEG/WebP, animated PNG/WebP, video, SVG and invalid framing without changing accepted registry/ledger/workspace/assignment bytes; no partial files remain. Missing/tampered package image produces missing-member/changed-member-hash, exact memberPath and restore-package-member; active package/original upload preserved, restoring bytes restores readiness. Existing tests cover encoded/pixel/configuration limits, missing decoder/storage/lock, concurrent and streamed stale guards, real process interruption/restart at promotion/document/registration boundaries, source/destination containment and shared replacement retention. Initial new harness attempted a duplicate listener; reused existing listener, no assertion weakened. npm run build passed. Logs /tmp/scene-image-task63.log and /tmp/scene-image-task63-corrected.log. No new dependency, schema or runtime change; no Closed/Deferred transition. Completion: runtime capability for failure/recovery acceptance. 6.4 and final docs/audit remain exact owners.
- Phase 2 gate verified (2026-10-18): all 9 Section 3–4 tasks complete, 17/28 overall. Final `npm test -- --maxWorkers=2` outside sandbox → 312 files / 1415 passed / 4 opt-in skipped (128.06s), /tmp/scene-image-phase2-full-tests.log; post-suite `npm run build` passed, /tmp/scene-image-phase2-build.log. Final real production Playwright suite → 5 passed (22.8s), /tmp/scene-image-phase2-browser.log. Public/startup/config/dependency and completion-level audits: phase-2-integration-audit.md; original-byte upload, saved/draft framing distinction, reviewed history/reapproval, scene recovery and ownership verified. All 37 index records and six local links agree. No new dependency or Closed/Deferred transition; package Section 5, lifecycle/render Section 6 and setup/deferral/final closure Section 7 remain exact owners.
- Task 4.5 runtime UI proof: Sources metadata-only public RED 1 failure → passed, existing source recovery expectation updated to Record screenshot metadata; request remains metadata-only. Production browser RED measured rights selector at 23px; existing 44px touch token applied. Full Phase 2 Playwright selection (intent, attachment, reconciliation) → 5 passed at 1440px and 390px, with keyboard ArrowRight framing, supported-file labels, video rejection, no audio/video controls, cancellation, original oriented preview, restart and owned scene recovery. Retained production draft/saved/review screenshots inspected. Strengthened independent old/new upload responses and previous-project completion cases pass; late responses preserve the current draft/busy state. Global capability-blocker public RED 1 failed / 8 passed → final UI scope selection 3 files / 17 passed; global typed recovery now displayed without hiding editorial inspection. `npm run build` passed. Complete phase suite/build/audits follow; no whole-image or render closure. Video/source metadata deferral documentation and final transition remain tasks 7.1/7.3; video lifecycle rejection also 6.3.
- Planned, not executed: Tasks 4.5, 6.3 and 7.1; planned image-route video rejection/UI scope tests and future-behavior documentation review. No video runtime proof claimed.

## PIL-37: Actual source screenshot byte upload remains separate from scene images

Status: Deferred
Introduced by: `add-scene-image-intake` proposal and dependency/configuration audits
Needed by: `When implementing real source-evidence screenshot byte upload`
Required closure:
- Label the current source screenshot action as metadata-only and explicitly distinguish it from scene image attachment; do not claim selected screenshot bytes are saved.
- Leave real source-evidence file intake to its named trigger, preserve existing source recovery behavior, and convert to Deferred only after truthful interim labeling is verified.
Verification:
- Final closure audit (2026-10-20): Deferred to implementing real source-evidence screenshot byte upload. Current source-scope UI/route regressions and full suite pass: Record screenshot metadata explicitly saves metadata only, without image bytes or final-video assignment. README/render-package docs name the concrete trigger and separate Storyboard attachment. Current evidence: full suite 320 files / 1,452 passed / six opt-in skipped; post-suite build passed; separately enabled real-render selection two passed and desktop/narrow/guided Playwright selection six passed. All closure checklist items and whole-change dependency/configuration/public-surface sweep pass. See openspec/changes/add-scene-image-intake/final-verification-notes.md and design-evidence/section-7/. Earlier pending/planned entries below are historical, superseded by this verified final disposition.
- Task 7.2 verified (2026-10-20): focused resume 99 files / 569 passed / five opt-in skipped; full npm test -- --maxWorkers=2 outside sandbox 320 files / 1,452 passed / six opt-in skipped (100.13s); post-suite npm run build passed. Separate VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF=1 Vitest root-image/execution-browser selection two passed (63.83s), and Playwright intent/attachment/reconciliation/guided-lifecycle selection six passed at desktop/narrow widths (2.1m). Current root frames and nested execution probe inspected; guided successor inspection follows in final audit. Strict OpenSpec validation and diff passed. Logs and compact current evidence retained in design-evidence/section-7; raw videos remain in printed /tmp evidence directories. No runtime change; formal image closure/future-scope deferral audit remains 7.3.
- Task 7.1 verified (2026-10-20): README Attach scene images and docs/render-package.md Scene image intake and package consumption document exact production defaults/options, pinned native/multipart/execution parser setup, typed missing/invalid recovery, safe permissions/lock/journal and stopped-owner execution-copy cleanup, explicit workflow/reapproval/reconciliation, per-scene framing/previews, retention/legacy regeneration/rollback and named video/source boundaries. Reviewed against startup/routes/decoder/recovery/execution code and package.json; local link targets, strict OpenSpec validation and git diff --check passed. No runtime code or dependency changed; formal Closed/Deferred transitions remain task 7.3.
- Phase 2 gate verified (2026-10-18): all 9 Section 3–4 tasks complete, 17/28 overall. Final `npm test -- --maxWorkers=2` outside sandbox → 312 files / 1415 passed / 4 opt-in skipped (128.06s), /tmp/scene-image-phase2-full-tests.log; post-suite `npm run build` passed, /tmp/scene-image-phase2-build.log. Final real production Playwright suite → 5 passed (22.8s), /tmp/scene-image-phase2-browser.log. Public/startup/config/dependency and completion-level audits: phase-2-integration-audit.md; original-byte upload, saved/draft framing distinction, reviewed history/reapproval, scene recovery and ownership verified. All 37 index records and six local links agree. No new dependency or Closed/Deferred transition; package Section 5, lifecycle/render Section 6 and setup/deferral/final closure Section 7 remain exact owners.
- Task 4.5 runtime UI proof: Sources metadata-only public RED 1 failure → passed, existing source recovery expectation updated to Record screenshot metadata; request remains metadata-only. Production browser RED measured rights selector at 23px; existing 44px touch token applied. Full Phase 2 Playwright selection (intent, attachment, reconciliation) → 5 passed at 1440px and 390px, with keyboard ArrowRight framing, supported-file labels, video rejection, no audio/video controls, cancellation, original oriented preview, restart and owned scene recovery. Retained production draft/saved/review screenshots inspected. Strengthened independent old/new upload responses and previous-project completion cases pass; late responses preserve the current draft/busy state. Global capability-blocker public RED 1 failed / 8 passed → final UI scope selection 3 files / 17 passed; global typed recovery now displayed without hiding editorial inspection. `npm run build` passed. Complete phase suite/build/audits follow; no whole-image or render closure. Video/source metadata deferral documentation and final transition remain tasks 7.1/7.3; video lifecycle rejection also 6.3.
- Planned, not executed: Tasks 4.5 and 7.1; planned source-control labeling/frontend regression and unchanged source recovery route tests. No actual source byte upload proof claimed.

## PIL-39: Policy and safe audio pacing must reach canonical production timing

Status: In progress
Introduced by: `add-natural-scene-pauses` proposal and planning audits
Needed by: `add-natural-scene-pauses`
Change record: [ICL-1](../openspec/changes/add-natural-scene-pauses/integration-ledger.md#icl-1-policy-and-safe-audio-pacing-must-reach-canonical-production-timing)
Required closure:
- Wire one validated production policy to speech-safe scene boundaries, verified quiet intervals and inspected immutable chunks; preserve source samples and establish versioned time/visibility maps with actionable local-tool setup.
- Owner: Tasks 1.1–2.3, 3.1, 5.3 and 6.1–6.3.
Verification:
- Task 6.1: approved script-word reconciliation and provider-free source-caption refresh are implemented and runtime-verified; raw timing/audio are preserved. Actual double-slit generation now blocks on acoustic conflict at scene 1 → 2; three other boundaries have touching measured ranges. Acoustic refinement/caption timing needs a separate decision; previews remain unproven. 6.1 owns correction/acceptance, 6.2 setup, 6.3 final closure. [Current blocker and exact proof](../openspec/changes/add-natural-scene-pauses/evidence/phase-3.md#task-6-1-current-real-project-acoustic-blocker). No status transition.
- Task 6.1: approved word-container and bounded lexical compatibility corrections pass public RED/GREEN and build. Full correction regression: 349 files / 1713 tests passed, six opt-in skipped, post-suite build clean. Actual default-runtime copy now passes all six number/compound variants and blocks precisely on scene-13 what/with transcription at 47.3s. All 663 original files unchanged; copy cleaned. Default source regeneration also reproduces identical audio and the same rejection; another identical retry is not recovery. [Source recovery and remaining decision](../openspec/changes/add-natural-scene-pauses/evidence/phase-3.md#task-6-1-default-source-regeneration-recovery). Project-specific transcription recovery/previews remain; no closure claimed. [Current correction and acceptance limits](../openspec/changes/add-natural-scene-pauses/evidence/phase-3.md#task-6-1-approved-lexical-compatibility-correction). Status remains In progress.
- Real rendered fixture preserves native samples, measured silence, visual lead-in, mapped captions and decoded speech. [Task 5.3 proof](../openspec/changes/add-natural-scene-pauses/evidence/phase-3.md#task-5-3). Reported double-slit comparisons 6.1, setup 6.2 and final closure 6.3 remain.
- Policy, semantic/PCM planning, inspected immutable chunks and default runtime reachability verified. Source samples/hashes, total silence and independent visibility remain preserved; setup docs 6.2, reported-project acceptance 6.1 and final closure 6.3 remain. [Runtime/source/history proof](../openspec/changes/add-natural-scene-pauses/evidence/phase-2.md#task-4-3).
- Current Phase 2 gate: 344 files / 1656 passed, six existing opt-in tests skipped; post-suite build, strict OpenSpec validation and diff check passed. [Subject-mapped proofs and full audit](../openspec/changes/add-natural-scene-pauses/evidence/phase-2.md#phase-gate).

## PIL-40: Paced audio captions and timeline must activate as one successor

Status: In progress
Introduced by: `add-natural-scene-pauses` proposal and planning audits
Needed by: `add-natural-scene-pauses`
Change record: [ICL-2](../openspec/changes/add-natural-scene-pauses/integration-ledger.md#icl-2-paced-audio-captions-and-timeline-must-activate-as-one-successor)
Required closure:
- Publish mapped global exports and source-bound timeline/media together; preserve readability, idempotency and source history and recover honestly from concurrency, source races, registration failure and restart.
- Owner: Tasks 3.2–3.4, 4.3 and 6.3.
Verification:
- Task 6.1: approved script-word reconciliation and provider-free source-caption refresh are implemented and runtime-verified; raw timing/audio are preserved. Actual double-slit generation now blocks on acoustic conflict at scene 1 → 2; three other boundaries have touching measured ranges. Acoustic refinement/caption timing needs a separate decision; previews remain unproven. 6.1 owns correction/acceptance, 6.2 setup, 6.3 final closure. [Current blocker and exact proof](../openspec/changes/add-natural-scene-pauses/evidence/phase-3.md#task-6-1-current-real-project-acoustic-blocker). No status transition.
- Mapped global captions, coordinated publication, actual default/runtime/command paths, source export/audio staleness, restart, registration rollback/retry and immutable approval/package history verified. Final whole-change closure remains 6.3; storage/setup remains separately tracked in ICL-1/3 task 6.2. [Runtime/source/history proof](../openspec/changes/add-natural-scene-pauses/evidence/phase-2.md#task-4-3).
- Current Phase 2 gate: 344 files / 1656 passed, six existing opt-in tests skipped; post-suite build, strict OpenSpec validation and diff check passed. [Subject-mapped proofs and full audit](../openspec/changes/add-natural-scene-pauses/evidence/phase-2.md#phase-gate).

## PIL-41: Default shell and commands must expose pacing and recovery

Status: In progress
Introduced by: `add-natural-scene-pauses` proposal and planning audits
Needed by: `add-natural-scene-pauses`
Change record: [ICL-3](../openspec/changes/add-natural-scene-pauses/integration-ledger.md#icl-3-default-shell-and-commands-must-expose-pacing-and-recovery)
Required closure:
- Preserve verified explicit nonSpeech placement, full editorial duration and remaining-silence top-up during subsequent integration. [Verified contract](../openspec/changes/add-natural-scene-pauses/evidence/phase-2.md#task-4-1-runtime-factory-correction).
- Inject pacing into normal backend startup, timeline route/command and narration-stage/workflow models; surface effective policy, persistent blockers and successor package guidance after tuning without another TTS/alignment run.
- Owner: Tasks 4.1–4.3, 6.2 and 6.3.
Verification:
- Task 6.1: approved script-word reconciliation and provider-free source-caption refresh are implemented and runtime-verified; raw timing/audio are preserved. Actual double-slit generation now blocks on acoustic conflict at scene 1 → 2; three other boundaries have touching measured ranges. Acoustic refinement/caption timing needs a separate decision; previews remain unproven. 6.1 owns correction/acceptance, 6.2 setup, 6.3 final closure. [Current blocker and exact proof](../openspec/changes/add-natural-scene-pauses/evidence/phase-3.md#task-6-1-current-real-project-acoustic-blocker). No status transition.
- Default startup/factory, existing HTTP route, typed command tuning, effective stage policy, mapped exports, scene recovery across reload/retry, package-preparation guidance and actual approved-project restart/source/history paths verified. Pacing setup/recovery docs 6.2 and final audit/closure 6.3 remain. [Runtime/source/history proof](../openspec/changes/add-natural-scene-pauses/evidence/phase-2.md#task-4-3).
- Current Phase 2 gate: 344 files / 1656 passed, six existing opt-in tests skipped; post-suite build, strict OpenSpec validation and diff check passed. [Subject-mapped proofs and full audit](../openspec/changes/add-natural-scene-pauses/evidence/phase-2.md#phase-gate).

## PIL-42: Frozen packages must execute paced audio captions and visual boundaries

Status: In progress
Introduced by: `add-natural-scene-pauses` proposal and planning audits
Needed by: `add-natural-scene-pauses`
Change record: [ICL-4](../openspec/changes/add-natural-scene-pauses/integration-ledger.md#icl-4-frozen-packages-must-execute-paced-audio-captions-and-visual-boundaries)
Required closure:
- Carry canonical paced media and visibility through authoring requests, producer tools/guidance, actual composition validation, successor approval and immutable rendering; demonstrate actual silence and scene lead-in on disposable media.
- Owner: Tasks 5.1–5.3 and 6.1–6.3.
Verification:
- Task 6.1: approved script-word reconciliation and provider-free source-caption refresh are implemented and runtime-verified; raw timing/audio are preserved. Actual double-slit generation now blocks on acoustic conflict at scene 1 → 2; three other boundaries have touching measured ranges. Acoustic refinement/caption timing needs a separate decision; previews remain unproven. 6.1 owns correction/acceptance, 6.2 setup, 6.3 final closure. [Current blocker and exact proof](../openspec/changes/add-natural-scene-pauses/evidence/phase-3.md#task-6-1-current-real-project-acoustic-blocker). No status transition.
- Task 6.1: approved word-container and bounded lexical compatibility corrections pass public RED/GREEN and build. Full correction regression: 349 files / 1713 tests passed, six opt-in skipped, post-suite build clean. Actual default-runtime copy now passes all six number/compound variants and blocks precisely on scene-13 what/with transcription at 47.3s. All 663 original files unchanged; copy cleaned. Default source regeneration also reproduces identical audio and the same rejection; another identical retry is not recovery. [Source recovery and remaining decision](../openspec/changes/add-natural-scene-pauses/evidence/phase-3.md#task-6-1-default-source-regeneration-recovery). Project-specific transcription recovery/previews remain; no closure claimed. [Current correction and acceptance limits](../openspec/changes/add-natural-scene-pauses/evidence/phase-3.md#task-6-1-approved-lexical-compatibility-correction). Status remains In progress.
- Authoring inputs, real producer inspection, journaled chunk registrations/upgrade, mapped media finalization and canonical quality/image timing verified. Focused integration selection: 85 files / 595 tests passed, four existing opt-in tests skipped. [Task 5.1 proof](../openspec/changes/add-natural-scene-pauses/evidence/phase-3.md#task-5-1). Actual placement/import/readiness and producer preflight now verified, including same-WAV source rejection, nested clocks, scoped recovery, immutable history and gated retry. [Task 5.2 proof](../openspec/changes/add-natural-scene-pauses/evidence/phase-3.md#task-5-2). Real production fixture render, six quiet boundaries, eight visual frames, eight mapped caption intervals and intact decoded speech now verified. [Task 5.3 proof](../openspec/changes/add-natural-scene-pauses/evidence/phase-3.md#task-5-3). Reported double-slit listening acceptance remains 6.1; setup 6.2 and final closure 6.3.
