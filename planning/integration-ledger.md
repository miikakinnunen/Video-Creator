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
| PIL-39 | Closed | Policy and safe audio pacing must reach canonical production timing | `add-natural-scene-pauses` | archive |
| PIL-40 | Closed | Paced audio captions and timeline must activate as one successor | `add-natural-scene-pauses` | archive |
| PIL-41 | Closed | Default shell and commands must expose pacing and recovery | `add-natural-scene-pauses` | archive |
| PIL-42 | Closed | Frozen packages must execute paced audio captions and visual boundaries | `add-natural-scene-pauses` | archive |
| PIL-43 | Closed | Corrected script words must remain consistent across caption and pacing consumers | `improve-caption-boundary-reconciliation; improve-acoustic-boundary-recovery` | archive |
| PIL-44 | Closed | Versioned caption refresh must be reachable through default runtime and operator actions | `improve-caption-boundary-reconciliation` | archive |
| PIL-45 | In progress | Acoustic references and contextual cut evidence must share versioned authority | `improve-acoustic-boundary-recovery` | active |
| PIL-46 | In progress | Boundary review must be reachable and source-bound across service storage and consumers | `improve-acoustic-boundary-recovery` | active |
| PIL-47 | Open | Acoustic runtime and preview dependencies need reproducible setup and actionable failures | `improve-acoustic-boundary-recovery` | active |
| PIL-48 | In progress | Narration UI must expose actionable boundary review without duplicate warning noise | `improve-acoustic-boundary-recovery` | active |
| PIL-49 | In progress | New acoustic review and package paths must consume current caption correction authority | `improve-acoustic-boundary-recovery` | active |
| PIL-50 | Closed | Versioned replacement spans must reach source caption publication | `reconcile-anchored-caption-spans` | archive |
| PIL-51 | Closed | Replacement spans must survive pacing and frozen output | `reconcile-anchored-caption-spans` | archive |
| PIL-52 | Closed | Automatic caption correction and precise recovery must reach operators | `reconcile-anchored-caption-spans` | archive |
| PIL-53 | Closed | Replacement successors must preserve source bindings and legacy history | `reconcile-anchored-caption-spans` | archive |
| PIL-54 | Closed | Numeric speech plans must bind synthesis and shared caption correspondence | `resolve-numeric-acoustic-references` | archive |
| PIL-55 | Closed | Pronunciation choices and bounded previews must reach normal operator workflows | `resolve-numeric-acoustic-references` | archive |
| PIL-56 | Closed | Repeated numeric authority exceeds the bounded acoustic worker request | `resolve-numeric-acoustic-references` task 5.7 verified; final resweep 5.4 | archive |
| PIL-57 | Closed | Shared numeric reference authority reaches current production consumers | `narration-timeline-fix-and-loading-performance` | archive |
| PIL-58 | Closed | Numeric effective support reaches legacy captions pacing and packages | `resolve-numeric-acoustic-references` | archive |
| PIL-59 | Closed | Numeric source recovery is reachable in Narration | `resolve-numeric-acoustic-references` | archive |
| PIL-60 | Closed | Numeric read reuse must preserve exact historical and current authority | `narration-timeline-fix-and-loading-performance` | archive |
| PIL-61 | Closed | Initial project discovery must reach browser without workflow projection | `narration-timeline-fix-and-loading-performance` | archive |
| PIL-62 | Closed | Bounded render readiness must preserve current package authority | `render-readiness-timeout` | archive |
| PIL-63 | Closed | Saved package actions must reach explicit readiness outcomes in the shell | `render-readiness-timeout` | archive |
| PIL-64 | Closed | Render inspection deadlines and local tools need actionable setup and cleanup | `render-readiness-timeout` | archive |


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

<a id="pil-42-frozen-packages-must-execute-paced-audio-captions-and-visual-boundaries"></a>
PIL-42 is Closed; its full record and current evidence are in the [project archive](integration-ledger-closed.md#pil-42-frozen-packages-must-execute-paced-audio-captions-and-visual-boundaries).

<a id="pil-43-corrected-script-words-must-remain-consistent-across-caption-and-pacing-consumers"></a>
PIL-43 is Closed; its full record and current proof are in the [project archive](integration-ledger-closed.md#pil-43-corrected-script-words-must-remain-consistent-across-caption-and-pacing-consumers).

<a id="pil-44-versioned-caption-refresh-must-be-reachable-through-default-runtime-and-operator-actions"></a>
PIL-44 is Closed; its full record and current proof are in the [project archive](integration-ledger-closed.md#pil-44-versioned-caption-refresh-must-be-reachable-through-default-runtime-and-operator-actions).

## PIL-45: Acoustic references and contextual cut evidence must share versioned authority

Status: In progress
Introduced by: `improve-acoustic-boundary-recovery` proposal
Needed by: `improve-acoustic-boundary-recovery`
Change record: [ICL-1](../openspec/changes/improve-acoustic-boundary-recovery/integration-ledger.md#icl-1)
Required closure:
- User disposition after task 3.5 is **revise**, approved 2026-11-08. Original automatic recovery remains unproven; retain its conservative proof. Tasks **4.0–4.5/6.3** must deliver automatic-first verification, distinct eligible human speech-edge judgment for missing model proof, and unchanged-audio omitted-pause completion with hard guards and actual-audio negatives. No automatic family is enabled. [Current recovery policy](../openspec/changes/improve-acoustic-boundary-recovery/recovery-policy-revision.md).
- Delivered numeric scope is separately tracked by PIL-57; this shared record remains open only for the named sibling portion below. No numeric closure claims sibling implementation.
- Numeric speech normalization, audio-bound plans/choices, evaluated reading selection and current-path reference/cache/timeline freshness are owned by `resolve-numeric-acoustic-references` tasks 1.1–3.6/5.1–5.6. `improve-acoustic-boundary-recovery` consumes that authority and retains contextual cut-confidence acceptance. Both portions need separate proof. [Numeric change record](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/integration-ledger.md#icl-1).
- Use one model-compatible reference policy for construction/validation/cache identity, preserve caption spelling/native source support, and enable contextual cut acceptance only with evaluated endpoint/PCM/crop/ambiguity safeguards.
- 2026-11-07 planning refresh: consume delivered numeric/caption/reference formats and the current 500 ms outgoing-tail baseline; contextual acceptance remains unexecuted. Earlier verification bullets below retain their historical sequence, not current numeric resume instructions.
Verification:
- Task 3.5: Original scene-1 → scene-2 inputs/current ownership recovered; one real worker/two crops and actual native-run public replay reproduce incoming lexical/missing-endpoint rejection. Numeric quiet guards alone do not establish recovery; outcome **inconclusive**, labels/qualified endpoint-anchor proof missing. [Feasibility report](../openspec/changes/improve-acoustic-boundary-recovery/evidence/feasibility-report.md); [executed task proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-2.md#task-35-completion).
- Task 3.4 verifies the real pinned TS provider/Python/ONNX/FFmpeg path, audited supports, independently restarted current cache reuse/drift rejection and unchanged readable legacy history. Zero new contextual families qualify; reviewed runtime and actual cuts/listening remain 4.1–4.4/6.3. [Task 3.4 proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-2.md#task-34-completion).
- Task 3.3 consumes the fail-closed contextual policy, mandatory staged observations and current strict/native guards with exact side/cause diagnostics; 1,348 focused tests and build pass. No new automatic family or review eligibility is granted. Current source/PCM candidate adapters and reviewed publication remain 4.1–4.4; actual pinned-worker/listening proof remains 3.4/6.3. [Task 3.3 proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-2.md#task-33-completion).
- Acoustic task 3.2 worker original/intersected source support and audit validation pass public RED→GREEN, 148 focused TypeScript tests, 10 Python tests and build. Historical unaudited evidence is not upgraded; new acceptance consumers and real-model/cut proof remain 3.3/3.4/6.3. [Scoped native support proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-2.md#task-32-completion).
- Acoustic task 3.1 shared complete-unit encoding and current marked-word producer/scene/cache consumers pass public RED→GREEN, focused/full regressions and TypeScript build. Historical output bytes remain unchanged; real model/native-support/cut proof remains 3.2–3.4/6.3. [Scoped proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-2.md#task-31-completion).
- Portable current evidence/history compatibility and stale/unsupported/revoked rejection pass public RED→GREEN; source/PCM eligibility and real storage/readiness remain tasks 3–4/6. [Task 2.3 proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-1.md#task-23).
- Staged evidence/pacing/source/diagnostic declarations type-check; runtime acceptance and wiring remain later owners. [Task 2.1 contract proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-1.md#task-21).
- Numeric task 5.5 approved source phrase/piece mapping now preserves complete split numeric IDs/symbols/outer support in caption and acoustic references. Public RED→GREEN, current real cached refresh, 2,959-test full suite/build and unchanged policy audit pass. Shared sibling contextual calibration/final closure remain separately owned. [Current proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-3.md#task-55-full-regression-and-scoped-closure).
- Numeric task 5.5 actual provider/recognition probe exposes split numeric measured-piece mapping: original phrase 12.5% is represented by 12 / .5 / %. Shared reference source projection needs the proposed source-bound mapping before current caption/acoustic acceptance can close. Public positive RED retained; exact mapping decision is pending approval in task 5.5. [Current proof/pause](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-3.md#task-55).
- Numeric task 5.4 current reference/authority/cache and installed-asset transport regressions, full suite/build, source/contract/ownership audit pass. Numeric real-family/cut/listening proof remains verified in 5.3. Shared sibling contextual calibration and final integration closure remain separately owned; no cut threshold changed. [Current proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-3.md#task-54).
- Numeric task 5.3 verified: real pinned-worker checks cover all numeric families; seven controlled CTC-refined cuts reconstruct original PCM exactly and pass user listening review, while weak/silent/no-quiet cases stay blocked. Historical review clipping is an excerpt-edge artifact. Final numeric audit remains pending; historical automation and sibling calibration are unchanged. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-3.md#task-53).
- Numeric task 5.2: real six-WAV copy resolves measured 12 → TWELVE with original support and cached captions/exports without TTS/recognition. Repeated full authority exceeds the worker's 4 MiB guard before inference; new PIL-56 owns that numeric transport regression, independent of sibling cut calibration. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-3.md#task-52).
- Numeric task 5.1: live default-startup/command/HTTP/client fixture and numeric regression verify restart/currentness and changed-authority package/render blocking with zero extra models during cached recovery. Real-source/worker/cut proof remains 5.2–5.4; sibling calibration remains separate. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-3.md#task-51).
- Numeric Phase 2 gate: current reference/evidence/cache/readiness wiring and unchanged cut policy pass the full regression/build and public-surface audit. Independent 5.1–5.4 and sibling contextual-cut acceptance remain. [Gate proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#phase-gate).
- Numeric task 4.2 runtime operation proof: Default numeric authority now reaches narration/timing/timeline and standalone package-command consumers; independent numeric real-audio acceptance remains Phase 3 and sibling cut calibration remains separate. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#task-42). Broader checks remain recorded in that evidence; no whole-change closure.
- Post-handoff counterpart gap resolved: shared current lexical/anchored/reference authority now accepts established spoken years without saved choices while protecting quantity/value/sign/unit/context and conflicting plans. All 1477 affected tests passed within the wider run; wider suite timing failures remain 3.3/5.4. [Finding](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#task-36-counterpart-follow-up).
- Numeric Task 3.6: complete-expression current caption correspondence and audio-plan authorities now use actual immutable raw groups; numeric source/paced publication and cache refresh verified. Default choice storage/wiring and independent real-audio acceptance remain 4.5/4.2 and Phase 3. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#task-36).
- Numeric tasks 3.1–3.2: complete authority/context/evidence validation and current narration/timing/pacing/package freshness boundaries verified, including saved-cache restart/pause reuse. Real numeric producer/storage/startup and sibling contextual cut acceptance remain owned by later tasks. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#task-31), [freshness](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#task-32).
- Numeric Phase 1: Complete shared numeric reference/reading/group boundaries and candidate review policy verified; real worker evidence qualifies no automatic family. Production versions/readiness/manual recovery and sibling contextual cut calibration remain incomplete. [Phase 1 contracts/owners](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/phase-1-public-contract-audit.md), [candidate proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-1.md#task-27).
- Numeric task 1.1: Numeric reference/version contracts inventoried; numeric implementation/freshness and sibling cut acceptance remain unverified under their existing owners. Boundary inventory only; [evidence](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-1.md#task-11).
- Current six-WAV source recovery reaches an existing acoustic reference rejection of recognized “12” in scene-1/script-timeline. Reference encoding compatibility remains Open here and PIL-49, with the new numeric change owning that portion; [actual blocker evidence](../openspec/changes/archive/2026-10-27-reconcile-anchored-caption-spans/evidence/phase-2.md#task-43-article-repair-and-acceptance).
- Planned: encoded-reference/evidence/cache tests, native-frame overlap tests and labeled actual-audio safe/unsafe boundary evaluation with durable acceptance table.
- Acoustic Phase 1 tasks 1.1–1.3: portable baseline characterization and eight actual-audio cases / sixteen pinned-worker crop measurements preserve source bytes and produce a review-only contextual policy; no new automatic family qualifies. Runtime contracts/implementation and final listening/source acceptance remain tasks 2–4/6. [Scoped evaluation proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-1.md#task-13).

## PIL-46: Boundary review must be reachable and source-bound across service storage and consumers

Status: In progress
Introduced by: `improve-acoustic-boundary-recovery` proposal
Needed by: `improve-acoustic-boundary-recovery`
Change record: [ICL-2](../openspec/changes/improve-acoustic-boundary-recovery/integration-ledger.md#icl-2)
Required closure:
- The report-based user disposition gate is satisfied by the approved recovery revision; runtime capability remains incomplete. Tasks **4.0–4.5/6.2–6.4** own revised version-aware contracts, original/proposed previews, explicit listening/revocation/CAS authority, default public wiring, reviewed generation and typed no-pause fallback through worker-safe readiness/package/render validation. Hard prerequisite failures cannot become omissions. [Current recovery policy](../openspec/changes/improve-acoustic-boundary-recovery/recovery-policy-revision.md).
- Wire read/confirm/revoke and contained bounded preview through public service/command/default startup/HTTP/client; validate eligible candidates, binding/revision races, history/restart and reviewed-decision freshness before coordinated timeline/media/caption publication.
- Integrate current reviewed-document authority with worker-safe read-only readiness, both fresh passes/final barriers and independent enqueue/launch checks. Preserve 60-second renderer/worker/workflow inspection, five-second discovery and cleanup/admission; no inference or review mutation during readiness. Acoustic Tasks 4.3/4.4/6.2/6.4 own proof.
Verification:
- Historical task 3.5 checkpoint: investigation completed with an **inconclusive** report and a pending disposition at that time; the approved recovery revision above now owns that decision. Preview/persistence/UI alone did not supply missing model proof. [Feasibility report](../openspec/changes/improve-acoustic-boundary-recovery/evidence/feasibility-report.md); [executed task proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-2.md#task-35-completion).
- Portable current evidence/history compatibility and stale/unsupported/revoked rejection pass public RED→GREEN; source/PCM eligibility and real storage/readiness remain tasks 3–4/6. [Task 2.3 proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-1.md#task-23).
- Shared review/preview service, command, HTTP/client declarations type-check; runtime registration/storage/currentness remain tasks 4.1–4.4/6. [Contract proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-1.md#task-22).
- Planned: real-route review/preview tests, containment/stale/revision/fault/restart tests, current/revoked decision timeline and immutable-package integration tests.

## PIL-47: Acoustic runtime and preview dependencies need reproducible setup and actionable failures

Status: Open
Introduced by: `improve-acoustic-boundary-recovery` proposal
Needed by: `improve-acoustic-boundary-recovery`
Change record: [ICL-3](../openspec/changes/improve-acoustic-boundary-recovery/integration-ledger.md#icl-3)
Required closure:
- Document and verify pinned Python/ONNX/model/runtime/FFmpeg prerequisites, model cache selection, NARRATION_PYTHON override, native preview and writable review storage; first-use checks distinguish missing/invalid assets and never download implicitly.
Verification:
- Task 3.4 records all four model hashes, actual pinned Python/NumPy/ONNX and detected FFmpeg/FFprobe identities; controlled absent/corrupt model, runtime-manifest drift and missing FFmpeg block with cleanup. Installed-environment proof only; fresh/offline/permission/preview setup and documentation remain 4.1/6.1. [Task 3.4 proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-2.md#task-34-completion).
- Planned: fresh-cache/missing/invalid/runtime/tool/permission cases plus README and narration-runtime setup verification on a disposable environment.

## PIL-48: Narration UI must expose actionable boundary review without duplicate warning noise

Status: In progress
Introduced by: `improve-acoustic-boundary-recovery` proposal
Needed by: `improve-acoustic-boundary-recovery`
Change record: [ICL-4](../openspec/changes/improve-acoustic-boundary-recovery/integration-ledger.md#icl-4)
Required closure:
- Tasks **5.1–5.4/6.2–6.4** must present automatic success, optional eligible original/proposed listening confirmation, continue-without-added-pause and truthful omission notices independently of hard blockers; exact saved identity, navigation/accessibility and current successor/package guidance remain required. [Current recovery policy](../openspec/changes/improve-acoustic-boundary-recovery/recovery-policy-revision.md).
- Delivered numeric scope is separately tracked by PIL-59; this shared record remains open only for the named sibling portion below. No numeric closure claims sibling implementation.
- Actual-source numeric diagnostics and mounted pronunciation/next-action presentation are owned by `resolve-numeric-acoustic-references` tasks 4.1–4.7/5.1/5.4–5.6, with decision/preview operations tracked in PIL-55. `improve-acoustic-boundary-recovery` retains general cut-candidate review and broader warning presentation. [Numeric change record](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/integration-ledger.md#icl-3).
- Show exact boundary-side diagnostics, contained audio preview and explicit candidate confirmation/revocation in mounted Narration; separate deduplicated caption warnings and guard stale responses, keyboard/narrow presentation and current next-action state.
- Preserve branch stale-script/timing recovery, optional pronunciation labels and combined single-inspection Render/Outputs loading. Exact saved boundary/revision acknowledgment must survive readiness failure, and late responses must not restore obsolete eligibility. Acoustic Tasks 5.3/5.4/6.2 own proof. Earlier numeric verification bullets remain historical prerequisite evidence.
Verification:
- Task 3.3 supplies distinct source-bound lexical/endpoint/crop/native-cut diagnostics with exact affected owners and bounded noise handling. Mounted presentation, deduplication and review controls remain 5.1–5.4; this is diagnostic producer proof only. [Task 3.3 proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-2.md#task-33-completion).
- Numeric task 5.4 fresh default-startup HTTP/client/mounted desktop/narrow browser save/revoke/PCM playback and actual next-action checks pass. Actual legacy audio/listening/package acceptance remains 5.6; sibling general cut review remains separate. [Current proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-3.md#task-54).
- Numeric task 5.1: typed live workflow/package preparation and narration/renderer preflight block changed/unsupported/tampered pronunciation authority across restart; fixture cached-refresh recovery preserves source/history and counters. Independent actual-audio/browser/listening proof remains 5.4–5.6; sibling cut presentation remains separate. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-3.md#task-51).
- Numeric Phase 2 gate: actual-source recovery, mounted operation loop and prerequisite/unsafe-cut separation pass. Independent actual-audio/browser/package recovery remains 5.1/5.4–5.6; sibling general cut review remains separate. [Gate proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#phase-gate).
- Numeric task 4.7: complete actual-source pronunciation operation loop and mounted next-action/recovery verified, including browser save/revoke/playback and stale-response/cut guards. Independent actual-audio/browser/package acceptance remains 5.1/5.4–5.6; sibling general cut review is separately owned. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#task-47).
- Numeric task 4.3: mounted Narration exposes source/spoken previews, validated choices/custom entry, listening/save/revoke and real next steps with stale-response guards; desktop/narrow browser smoke passes. Full-loop coverage remains 4.7 and independent acceptance Phase 3. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#task-43).
- Numeric task 4.2 runtime operation proof: Real default command/HTTP/client numeric recovery now reaches revisioned service state and actual readiness. Mounted pronunciation controls remain 4.3/4.7 and independent browser acceptance Phase 3. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#task-42). Broader checks remain recorded in that evidence; no whole-change closure.
- Numeric task 4.1: actual-expression diagnostics, persisted cached-refresh recovery and typed stage/workflow/default-startup timing HTTP/client/restart/render-preflight are verified; pronunciation operations/mounted controls remain 4.2–4.7 and independent browser/package acceptance Phase 3. Saved wording does not establish safe cuts. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#task-41).
- Planned: typed stage/route/client/mounted frontend and browser cases for review/save/reload/revoke, setup and weak-evidence recovery, distinct word warnings and obsolete action responses.

## PIL-49: New acoustic review and package paths must consume current caption correction authority

Status: In progress
Introduced by: `improve-acoustic-boundary-recovery` proposal; separated from PIL-43 during caption final audit
Needed by: `improve-acoustic-boundary-recovery`
Change record: [ICL-5](../openspec/changes/improve-acoustic-boundary-recovery/integration-ledger.md#icl-5)
Required closure:
- Tasks **4.0/4.4/4.5/6.2** must carry unchanged original/corrected/numeric identities into automatic, human-reviewed and omitted-pause media/caption/timeline/package successors. Review is distinct human authority; omitted outcomes invent neither speech endpoints nor safe silence. Actual source/review-document currentness and exact sample preservation remain mandatory. [Current recovery policy](../openspec/changes/improve-acoustic-boundary-recovery/recovery-policy-revision.md).
- Delivered numeric scope is separately tracked by PIL-58; this shared record remains open only for the named sibling portion below. No numeric closure claims sibling implementation.
- Shared numeric semantics, speech mappings and pronunciation authority across current/legacy effective units into exports/pacing/package readiness are owned by `resolve-numeric-acoustic-references` tasks 1.2–3.6/5.1–5.6. Future contextual/operator-reviewed cut consumers remain owned by `improve-acoustic-boundary-recovery`; previous caption history remains unchanged. [Numeric change record](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/integration-ledger.md#icl-2).
- Consume the existing versioned effective-word result, including algorithm-3 replacement spans introduced by `reconcile-anchored-caption-spans`, in new acoustic encoding/review/decision/package paths; prove legacy/current refresh compatibility and corrected-word source export → acoustic review → paced exports/package readiness across restart, without script edits or invented acoustic authority. Owner: sibling Tasks 2.1, 3.1, 4.4 and 6.2.
- Consume current reconciliation schema 3/algorithm 4 and numeric original measured support in new review/package consumers, including current inspection-worker adapters and actual review-document changes across passes and launch. Acoustic Tasks 2.1/4.4/6.2 own new proof; earlier numeric verification remains historical.
Verification:
- Task 3.3 public original-evidence/reconciliation/resolver proof preserves original observed spelling separately from corrected effective boundary wording and retains original group IDs. Reviewed/paced/package consumers and end-to-end proof remain 4.4/6.2. [Task 3.3 proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-2.md#task-33-completion).
- Acoustic task 3.1 resolves the approved current marked-word producer/index failure and encoder split, preserving raw support, caption spelling and historical output bytes. Current request/expected/cache and stale-authority rejection pass; new review/paced/package consumers remain 4.4/6.2. [Scoped executed proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-2.md#task-31-completion).
- Portable current evidence/history compatibility and stale/unsupported/revoked rejection pass public RED→GREEN; source/PCM eligibility and real storage/readiness remain tasks 3–4/6. [Task 2.3 proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-1.md#task-23).
- Staged evidence/pacing/source/diagnostic declarations type-check; runtime acceptance and wiring remain later owners. [Task 2.1 contract proof](../openspec/changes/improve-acoustic-boundary-recovery/evidence/phase-1.md#task-21).
- Numeric task 5.5 fixes the real 12 / .5 / % representation using validated original phrase proof, with all IDs and 2.10–3.58 s support retained. Real six-WAV cache refresh/exports preserve raw/audio and numeric display; current/legacy full regression passes. Remaining independent legacy application/listening/package acceptance belongs to 5.6; sibling cut consumers remain separate. [Current proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-3.md#task-55-full-regression-and-scoped-closure).
- Numeric task 5.5 blocked on real original 12 / .5 / % pieces despite intact phrase text and audio-bound plan. Current public positive RED preserves all three IDs and full outer support; two semantic negatives pass. No raw/audio edit or caption success claimed. Task 5.5 owns proposed current source-mapping correction, then remaining 5.6/sibling acceptance stays separate. [Current proof/pause](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-3.md#task-55).
- Numeric task 5.4 current/legacy semantic/support, caption/pacing/publication and frozen-package regression pass with the fresh full suite/build. Original six WAV hashes match capture. Independent application producer/legacy acceptance remains 5.5/5.6; sibling cut-review consumers remain separate. [Current proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-3.md#task-54).
- Numeric task 5.3 verified: current complete-group reconciliation/reference → real worker → planner/materializer verifies seven sample-preserving cuts with user listening acceptance. Public percentage sentence-completion RED–GREEN passes without changing raw support or cut policy. Remaining final/application/provider/legacy/package acceptance belongs to 5.4–5.6; sibling consumers remain separately owned. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-3.md#task-53).
- Numeric task 5.2: six real source WAVs/captures preserved; copied cached timing/exports produce 99 cues. Bounded request-size rejection correctly blocks pacing/package/preflight after restart; PIL-56 owns the numeric transport correction before further real-worker acceptance. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-3.md#task-52).
- Numeric task 5.1: real numeric fixture source/cache refresh→exports→pacing→frozen package/restart→successor preparation preserves six WAVs/raw/editorial/frozen members and blocks obsolete package execution. Actual-source/provider/legacy proof remains 5.2–5.6; sibling contextual consumers stay separately owned. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-3.md#task-51).
- Numeric Phase 2 gate: complete semantic/original-support/current-legacy caption and paced-publication compatibility pass; source display/raw/WAV/history protections retained. Independent source→package acceptance remains 5.1–5.6. [Gate proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#phase-gate).
- Numeric task 4.2 runtime operation proof: Default persisted-choice consumers and real legacy cache-refresh/revoke preserve raw/WAV support; independent numeric package/browser acceptance remains Phase 3 and sibling cut review remains separate. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#task-42). Broader checks remain recorded in that evidence; no whole-change closure.
- Post-handoff counterpart gap resolved: shared current lexical/anchored/reference authority now accepts established spoken years without saved choices while protecting quantity/value/sign/unit/context and conflicting plans. All 1477 affected tests passed within the wider run; wider suite timing failures remain 3.3/5.4. [Finding](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#task-36-counterpart-follow-up).
- Numeric Task 3.6: both-direction numeric matrix, indivisible original support, display/Unicode preservation and semantic negatives verified; normal JSON/SRT/VTT and paced captions survive restart/cache refresh. Operator decision wiring and real package/browser acceptance remain Section 4 and Phase 3. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#task-36).
- Numeric tasks 3.1–3.2: source-bound correction replay and downstream freshness reject stale numeric revisions, including package upstream readiness. Complete normal numeric caption correspondence remains 3.6 and Phase 3; sibling cut review remains separately owned. [Proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-2.md#task-32).
- Numeric Phase 1: Both-direction complete family references, current/legacy group support, removals, bundles and partial/stale/semantic rejection verified at the injected-input boundary. Current caption successor/package and sibling review wiring remain incomplete. [Consumer proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-1.md#task-23), [compatibility proof](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-1.md#task-24).
- Numeric tasks 1.2–1.3: algorithm-3 numeric gap characterized with preserved source identities; executable acceptance inventory validated. No runtime resolution or package closure claimed. [Characterization](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-1.md#task-12), [matrix](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-1.md#task-13).
- Numeric task 1.1: Current/legacy source-support and consumer contracts inventoried; numeric correspondence/package and sibling cut-review integration remain unverified. Boundary inventory only; [evidence](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/phase-1.md#task-11).
- Existing caption producer/consumer compatibility is verified in [caption task 3.4](../openspec/changes/archive/2026-10-26-improve-caption-boundary-reconciliation/evidence/phase-1.md#task-34). New review/package end-to-end acceptance remains unexecuted and Open under the named sibling tasks; no deferral or implementation claim is made.

<a id="pil-50"></a>
PIL-50 is Closed; its full record and current source proof are in the [project archive](integration-ledger-closed.md#pil-50).

<a id="pil-51"></a>
PIL-51 is Closed; full closure and proof are in the [project archive](integration-ledger-closed.md#pil-51).

<a id="pil-52"></a>
PIL-52 is Closed; full closure and proof are in the [project archive](integration-ledger-closed.md#pil-52).

<a id="pil-53"></a>
PIL-53 is Closed; full closure and proof are in the [project archive](integration-ledger-closed.md#pil-53).

<a id="pil-54"></a>
<a id="pil-54-numeric-speech-plans-must-bind-synthesis-and-shared-caption-correspondence"></a>
PIL-54 is Closed; its producer/caption/request/provenance closure is in the
[project archive](integration-ledger-closed.md#pil-54). Independent legacy
listening acceptance remains task 5.6 / PIL-55.


<a id="pil-55"></a>
PIL-55 is Closed; [lifecycle acceptance and closure](integration-ledger-closed.md#pil-55).

<a id="pil-56"></a>
PIL-56 is Closed; transport correction, real six-WAV worker reachability and closure proof are in the [project archive](integration-ledger-closed.md#pil-56). Independent scene-5 cut safety remains with PIL-45/49 and numeric task 5.3.


<a id="pil-57"></a>
PIL-57 is Closed; [current closure and proof](integration-ledger-closed.md#pil-57).


<a id="pil-58"></a>
PIL-58 is Closed; [scoped numeric closure](integration-ledger-closed.md#pil-58).

<a id="pil-59"></a>
PIL-59 is Closed; [scoped numeric closure](integration-ledger-closed.md#pil-59).

<a id="pil-60"></a>
PIL-60 is Closed; [current closure and proof](integration-ledger-closed.md#pil-60).


<a id="pil-61"></a>
PIL-61 is Closed; [current closure and proof](integration-ledger-closed.md#pil-61).

<a id="pil-62"></a>

PIL-62 is Closed; its full current record and proof are in the [project archive](integration-ledger-closed.md#pil-62).
