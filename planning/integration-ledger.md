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
| PIL-45 | Closed | Acoustic references and contextual cut evidence must share versioned authority | `improve-acoustic-boundary-recovery` | archive |
| PIL-46 | Closed | Boundary review must be reachable and source-bound across service storage and consumers | `improve-acoustic-boundary-recovery` | archive |
| PIL-47 | Closed | Acoustic runtime and preview dependencies need reproducible setup and actionable failures | `improve-acoustic-boundary-recovery` | archive |
| PIL-48 | Closed | Narration UI must expose actionable boundary review without duplicate warning noise | `improve-acoustic-boundary-recovery` | archive |
| PIL-49 | Closed | New acoustic review and package paths must consume current caption correction authority | `improve-acoustic-boundary-recovery` | archive |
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
| PIL-62 | Open | Bounded render readiness must preserve current package authority | `improve-render-readiness-verification` | active |
| PIL-63 | Closed | Saved package actions must reach explicit readiness outcomes in the shell | `render-readiness-timeout` | archive |
| PIL-64 | Open | Render inspection deadlines and local tools need actionable setup and cleanup | `improve-render-readiness-verification` | active |
| PIL-65 | Closed | Generated results reach production import and guarded previews | `import-generated-storyboard-images` | archive |
| PIL-66 | Closed | Confirmed generated images use current approval and scene-image intake | `import-generated-storyboard-images` | archive |
| PIL-67 | Closed | The external video-script-with-images skill produces the documented generated-result contract | `import-generated-storyboard-images` | archive |
| PIL-68 | Closed | Imported images reach the existing package and rendered video | `import-generated-storyboard-images` | archive |
| PIL-69 | Closed | Reviewed phrases must reach the default Narration workflow | `resolve-narration-pronunciation-blockers` | archive |
| PIL-70 | Closed | Reviewed speech must survive timing and subtitle export | `resolve-narration-pronunciation-blockers` | archive |
| PIL-71 | Closed | Reviewed pronunciation must preserve production evidence and freshness | `resolve-narration-pronunciation-blockers` | archive |
| PIL-72 | Closed | Sentence-break inference reaches current caption generation and refresh | `recover-caption-sentence-boundaries` | archive |
| PIL-73 | Closed | Sentence-break review reaches source-bound confirmation and refresh | `recover-caption-sentence-boundaries` | archive |
| PIL-74 | Closed | Caption sentence-break decisions participate in downstream freshness | `recover-caption-sentence-boundaries` | archive |
| PIL-75 | Closed | Current-attempt observation reaches the default shell | `recover-render-tracking-across-tabs` | archive |
| PIL-76 | Closed | Terminal attempts reach the dashboard and visible output evidence | `recover-render-tracking-across-tabs` | archive |
| PIL-77 | Closed | Structured blocker destinations reach the canonical workflow reads | `show-workflow-blocker-owners` | archive |
| PIL-78 | Closed | Workflow blocker owners and recovery sections are reachable in the default shell | `show-workflow-blocker-owners` | archive |
| PIL-79 | Closed | Pending source capture returns the persisted batch independently of follow-up reads | `acknowledge-editorial-and-source-saves` | archive |
| PIL-80 | Closed | Covered mutation outcomes reach shell feedback and read-only recovery | `acknowledge-editorial-and-source-saves` | archive |
| PIL-81 | Closed | Ordinary workflow reads reach the shell with bounded observation and read-only recovery | `bound-workflow-reads-and-preserve-timeout-context` | archive |
| PIL-82 | Closed | HTTP and backend inspection outcomes retain their meaning in ordinary workflow feedback | `bound-workflow-reads-and-preserve-timeout-context` | archive |
| PIL-83 | Closed | Narration phrase reviews must survive compatible editorial approvals | `review-narration-phrase-grouping` | archive |
| PIL-84 | Closed | Batch phrase review must reach the default Narration workflow without interleaved approvals | `review-narration-phrase-grouping` | archive |
| PIL-85 | Closed | Confirmed groupings must reach approved synthesis, captions and timeline verification | `review-narration-phrase-grouping` | archive |
| PIL-86 | Closed | Long-section matching reaches caption publication and Narration recovery | `match-long-narration-sections` | archive |
| PIL-87 | Closed | Long-section caption proof reaches exports and timeline verification | `match-long-narration-sections` | archive |
| PIL-88 | Closed | Verified sentence-edge removal reaches caption publication and replay | `reconcile-extra-words-at-caption-sentence-boundaries` | archive |
| PIL-89 | Closed | Lightweight entry reaches the default project workspace | `open-project-before-readiness-checks` | archive |
| PIL-90 | Open | Background readiness preserves action authority and navigation | `improve-render-readiness-verification` | active |
| PIL-91 | Open | Pass-local pronunciation preparation must reach both readiness workers | `improve-render-readiness-verification` | active |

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

<a id="pil-45"></a>
<a id="pil-45-acoustic-references-and-contextual-cut-evidence-must-share-versioned-authority"></a>
PIL-45 is Closed. See its [full record and evidence](integration-ledger-closed.md#pil-45).

<a id="pil-46"></a>
<a id="pil-46-boundary-review-must-be-reachable-and-source-bound-across-service-storage-and-consumers"></a>
PIL-46 is Closed. See its [full record and evidence](integration-ledger-closed.md#pil-46).

<a id="pil-48"></a>
<a id="pil-48-narration-ui-must-expose-actionable-boundary-review-without-duplicate-warning-noise"></a>
PIL-48 is Closed. See its [full record and evidence](integration-ledger-closed.md#pil-48).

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


<a id="pil-69"></a>

PIL-69 is Closed; [current closure and proof](integration-ledger-closed.md#pil-69).

<a id="pil-70"></a>

PIL-70 is Closed; [current closure and proof](integration-ledger-closed.md#pil-70).

<a id="pil-71"></a>

PIL-71 is Closed; [current closure and proof](integration-ledger-closed.md#pil-71).

<a id="pil-72"></a>
PIL-72 is Closed. [Current closure and proof](integration-ledger-closed.md#pil-72).

<a id="pil-73"></a>
PIL-73 is Closed. [Current closure and proof](integration-ledger-closed.md#pil-73).

<a id="pil-74"></a>
PIL-74 is Closed. [Current closure and proof](integration-ledger-closed.md#pil-74).

<a id="pil-77"></a>
PIL-77 is Closed. [Current closure and proof](integration-ledger-closed.md#pil-77).

<a id="pil-78"></a>
PIL-78 is Closed. [Current closure and proof](integration-ledger-closed.md#pil-78).

<a id="pil-79"></a>
PIL-79 is Closed. [Current closure and proof](integration-ledger-closed.md#pil-79).

<a id="pil-80"></a>
PIL-80 is Closed. [Current closure and proof](integration-ledger-closed.md#pil-80).

<a id="pil-88"></a>
PIL-88 is Closed. [Current closure and proof](integration-ledger-closed.md#pil-88).

<a id="pil-62"></a>
## PIL-62: Bounded render readiness must preserve current package authority

Status: Open
Introduced by: `render-readiness-timeout` proposal integration audit
Needed by: `improve-render-readiness-verification`
Change record: [ICL-1](../openspec/changes/improve-render-readiness-verification/integration-ledger.md#icl-1)
Required closure:
- Align direct preflight, its nested worker, and aggregate workflow at the default 30-minute readiness budget. Preserve partial resources, all current member/upstream/review/approval checks, and independent enqueue/pre-command authority.
Verification:
- Planned tasks 1.1, 2.3 and 3.1–3.2 exercise real HTTP blocked and approved-ready inspections, former-cutoff behavior, current authority and workload timings.
- Historical owner and prior obligation for this record: `render-readiness-timeout`. [ICL-1](../openspec/changes/archive/2026-11-07-render-readiness-timeout/integration-ledger.md#icl-1)
- Wire default bounded package/approval/renderer inspections and partial render/workflow routes while retaining actual current bytes, upstream/document/activation/approval barriers and independent launch validation.
- Prove named failures, per-project admission through actual cleanup and no completed-result cache; verify representative successful readiness under the current user-approved 60-second inspection/five-second discovery policy; original representative measurements remain under their historical 30-second policy, separately from UI and setup behavior.
- Current policy is 60-second renderer/worker/workflow readiness with five-second discovery; original task/measurement history below retains its execution policy.
- Historical verification under prior policy:
- 2026-11-07 policy follow-up: all 362 readiness regressions and build pass, including pending at 30 seconds, ready at 45, timeout at 60, default worker/HTTP/resource budgets, cleanup/admission and independent launch checks. No fresh representative performance or full-repository gate is claimed. [Executed current policy](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/policy-60s.md).
- Six fresh representative default HTTP/real-tool reads are ready with both passes/final barriers; medians 15.258 s with observer and 14.820 s without. Exact package/approval, overlap exclusion, disconnect/fresh retry/actual cleanup and full preservation pass. The user accepted ~15 s and explicitly approved 30 s inspections. [Current subject-specific runtime proof](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/phase-2.md#task-64-current-policy-runtime-acceptance).
- Final gate: 431 files / 3,392 tests pass, eight opt-in skipped; `npm run build` passes. All 30 launch-freshness/32 canonical-placement cases, current byte/timing/numeric races, default startup/route/client/UI/configuration and cleanup checks pass. All 404 live/snapshot/copy files and 224 production sources match runtime proof. Whole-change surface/dependency/configuration audit and six-item checklist pass. [Executed final closure](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/phase-2.md#task-65-verification-and-subject-specific-closure).
- Original baseline, failed 15-second measurements and preparation optimization retain historical evidence in the linked [local record](../openspec/changes/archive/2026-11-07-render-readiness-timeout/integration-ledger.md#icl-1); no earlier timeout is represented as ready performance. Actual live-backend latency remains unavailable as permitted by task acceptance.

<a id="pil-64"></a>
## PIL-64: Render inspection deadlines and local tools need actionable setup and cleanup

Status: Open
Introduced by: `render-readiness-timeout` proposal integration audit
Needed by: `improve-render-readiness-verification`
Change record: [ICL-2](../openspec/changes/improve-render-readiness-verification/integration-ledger.md#icl-2)
Required closure:
- Carry the effective finite budget through parent/worker startup. Preserve five-second tool discovery, terminate/reap on cancellation or expiry and retain admission through actual cleanup. Document the effective limits and existing tools/setup recovery.
Verification:
- Planned tasks 1.1 and 1.3 exercise default worker startup, short-budget timeout, tool process/disconnect cleanup, read-only retry and setup documentation.
- Historical owner and prior obligation for this record: `render-readiness-timeout`. [ICL-3](../openspec/changes/archive/2026-11-07-render-readiness-timeout/integration-ledger.md#icl-3)
- Bound tool-discovery processes without shortening render/output execution, terminate/reap on timeout/disconnect and surface named tool/disk/inspection recovery.
- Document effective inspection budgets and existing pinned HyperFrames, managed/configured Chrome, FFmpeg/FFprobe and project-storage prerequisites in findable setup docs. No new credentials/provider/model/port are introduced. Tasks 2.3–2.5, 3.1 and 5.2–5.4 own closure.
- Current policy is 60-second renderer/worker/workflow readiness with five-second discovery; original task/measurement history below retains its execution policy.
- Historical verification under prior policy:
- 2026-11-07 policy follow-up: all 362 readiness regressions and build pass, including pending at 30 seconds, ready at 45, timeout at 60, default worker/HTTP/resource budgets, cleanup/admission and independent launch checks. No fresh representative performance or full-repository gate is claimed. [Executed current policy](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/policy-60s.md).
- Default discovery/worker/workflow cancellation and Linux process cleanup are verified, including actual HTTP abort, application SIGTERM/SIGINT, admission through parent settlement and unconfirmed-exit handling. Full Phase 1 gate passes 3,215 tests (eight opt-in skipped) and build. [Cleanup scenario map](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/phase-1.md#phase-gate), [discovery](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/phase-1.md#task-24), [default lifecycle](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/phase-1.md#task-31), [workflow cleanup](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/phase-1.md#task-32).
- Task 5.2 documents effective 15-second inspection/five-second discovery limits, cleanup/busy/check-specific recovery, read-only retry, safe diagnostics and first-use pinned HyperFrames/Chrome/FFmpeg/FFprobe/storage setup in README and docs/render-package.md. Existing public tool/deadline/discovery/admission/diagnostic checks pass: 5 files / 53 tests (outside sandbox for child-output capture). [Documentation and subject-specific verification](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/phase-2.md#task-52).
- Task 5.3 verifies current real-child discovery cleanup, default worker/startup/deadline/admission and graceful tool/disk failures in the clean repository suite plus build, retaining eight opt-in render/creative skips. [Current regression and limitations](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/phase-2.md#task-53).
- Task 5.4 closes the checklist with current default worker/parent-discovery kill/reap/settlement, actionable tool/disk failures, documented first-use/budget/retry/diagnostics and copied-workload actual cleanup. Linux proof retained; no new credential/provider/model/port/env setting or download. [Closure checklist](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/phase-2.md#subject-specific-closure-checklist). Historical configuration proof: [Configuration/public-surface resweep](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/phase-1.md#phase-1-public-surface-sweep).

- Task 6.5 reconfirms this subject-specific closure with the final 3,392-test/build gate, current default lifecycle/UI/configuration proof and preservation. [Current checklist](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/phase-2.md#task-65-verification-and-subject-specific-closure).

<a id="pil-90"></a>
## PIL-90: Background readiness preserves action authority and navigation

Status: Open
Introduced by: `open-project-before-readiness-checks` proposal
Needed by: `improve-render-readiness-verification`
Change record: [ICL-3](../openspec/changes/improve-render-readiness-verification/integration-ledger.md#icl-3)
Required closure:
- Give full dashboard observation and retry 32 minutes, and inspection-bearing shell evidence observations 30m 15s. Preserve independent stage inspection, current navigation and action authority, and scoped retry.
Verification:
- Planned tasks 1.2–1.3 demonstrate default routes and mounted current readiness, typed timeout recovery, navigation and scope cleanup.
- Historical owner and prior obligation for this record: `open-project-before-readiness-checks`. [ICL-2](../openspec/changes/archive/2026-12-19-open-project-before-readiness-checks/integration-ledger.md#icl-2)
- Publish canonical readiness after entry with current project ownership, preserve independent stage inspection and prerequisite gates, and give the background observation and its workspace-local read-only retry a dedicated 20-minute browser deadline.
- Historical verification under prior policy:
- [Mounted deadline and read-only recovery](../openspec/changes/archive/2026-12-19-open-project-before-readiness-checks/evidence/phase-1.md#task-22) and [request ownership](../openspec/changes/archive/2026-12-19-open-project-before-readiness-checks/evidence/phase-1.md#task-23) verified. [Chrome](../openspec/changes/archive/2026-12-19-open-project-before-readiness-checks/evidence/phase-1.md#task-31) verifies canonical-only retry and sibling navigation. [Focused regressions and closure](../openspec/changes/archive/2026-12-19-open-project-before-readiness-checks/evidence/phase-1.md#task-32) passed.

<a id="pil-91"></a>
## PIL-91: Pass-local pronunciation preparation must reach both readiness workers

Status: Open
Introduced by: `improve-render-readiness-verification` proposal audit and Book of Enoch mounted diagnostic
Needed by: `improve-render-readiness-verification`
Change record: [ICL-4](../openspec/changes/improve-render-readiness-verification/integration-ledger.md#icl-4)
Required closure:
- Connect one complete pronunciation reference preparation per validated pacing pass to both renderer and authoring-request worker paths. Preserve identities, native checks, fresh authority barriers and independent launch verification.
Verification:
- Planned tasks 2.1–2.3 and 3.1–3.2. Verify per-pass counts and evidence parity, changed inputs and ready/blocked runtime measurements.
