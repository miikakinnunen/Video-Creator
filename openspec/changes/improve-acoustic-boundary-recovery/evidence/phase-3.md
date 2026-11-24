# Phase 3 implementation evidence

## Approved scope and interfaces

2026-11-23. Resumed the completed Phase 2 handoff on previously approved
`improve-acoustic-boundary-recovery-2` at `67a20db`. OpenSpec schema
`spec-driven`, 17/25 overall, Phase 3 Sections 5–6 with eight tasks. The user
approved the Phase 3 interface checkpoint with “sure”. Retain the user's
checkpoint after every completed task and the approved `npm run build` gate.
The user offered to run extensive gates manually when appropriate.

- Narration mounts optional listening review from source-bound transition
  references in its existing stage read model. The existing client and
  review/audio routes provide current server-selected candidates, exact
  original/proposed clips, and confirm/revoke with binding and revision guards.
  The operator supplies the missing speech-edge judgment. Closing or continuing
  without the pause submits no approval. Keep preview resources local to the
  mounted review and release them on close or replacement.
- Typed pacing outcomes will supply requested versus verified silence, exact
  hard blockers, omission reasons and diagnostic identities. Acknowledge saved
  actions independently of authoritative refresh. Explicit generation and
  current successor checks continue to own package eligibility. Preserve the
  existing timing, numeric pronunciation and combined inspection paths.
- Use disposable inputs for Section 6 setup, actual audio, restart, rendering
  and canonical closure. ICL-3/PIL-47 retains setup, ICL-4/PIL-48 retains
  mounted workflow, and ICL-1/2/5/PIL-45/46/49 and ICL-6 retain assigned
  production acceptance and canonical audit. No declared blocking change or
  new configuration dependency. Project counts 56 Closed, 3 Deferred,
  5 In progress. Local counts 5 In progress, 1 Open.

The handoff check passed 106 tests across three files using
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/reviewed-readiness.test.ts tests/35_improve-acoustic-boundary-recovery/recovery-v2-contract.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=2`.

## Task 5.1

**Behavior, runtime capability for this task.** Given a current automatic
attempt with an eligible unresolved transition, the mounted Narration tab
offers optional review with outgoing/incoming observed and approved words,
a native source ruler, marked point, and both bounded clips. Explicitly
confirming after starting both clips and entering a note submits only the
pair, candidate, expected binding/revision, and operator acknowledgment.
Saved, revoked, and stale decisions are distinct from a draft. Skipping
closes the panel without fetching a successor or mutating review authority.

- Public RED: `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-review-operator.test.tsx --maxWorkers=2`
  failed both mounted scenarios at the missing Review transition control.
- GREEN: `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-review-operator.test.tsx tests/35_improve-acoustic-boundary-recovery/boundary-review-runtime.test.ts tests/13_production-narration-timeline/narration-operator-workflow.test.tsx --maxWorkers=2`
  passed 11 tests across 3 files. The mounted tests observe both client WAV
  requests and audio controls, source ruler and words, explicit save payload,
  reload and revoke payload, object URL cleanup, and skip without writes or
  generation. The route suite exercises actual native WAV bytes and saved
  history through registered HTTP/client operations. The existing mounted
  suite verifies the existing narration actions and stale-script recovery.
- Runtime: `NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-45-omitted-runtime-smoke.mts --narration-review`
  exited 0. Default startup and the real Narration preview route/client returned
  one exact optional transition and `prepare-package` after restart, with zero
  acoustic calls during the read. Running without `--narration-review` first
  passed that projection but the sandboxed package subprocess returned empty
  stdout. The same full command with subprocess/socket access exited 0, with
  one omitted and ten automatic boundaries, exact retained samples, and 16
  frozen members in a package whose worker readiness was `ready`.
- `npm run build`, `openspec validate improve-acoustic-boundary-recovery --strict`
  and `git diff --check` passed. The mounted tests simulate playback events
  and operator judgment. The smoke uses controlled acoustic observations.
  Actual human listening, browser accessibility coverage and rendering remain
  with tasks 5.3 and 6.2–6.3.

The public shell DTO adds optional `pacing.reviewTransitions` with boundary ID,
source binding hash, and both word owners. The stage projects it from schema-5
reviewed outcomes and `review-unconfirmed` omissions. Existing explicit review
revalidates the identity before exposing a current pair. The mounted panel
injects the existing API client, owns cancellation and object URL cleanup, and
leaves source/preview validation, authority and persistence to the existing
service. No new route, dependency or configuration is introduced. ICL-4/PIL-48
remain In progress for 5.2–5.4 and 6.2–6.4.

## Task 5.1 handoff verification

The user chose “write handoff” at the per-task checkpoint. OpenSpec reports
18/25 complete, Phase 3 1/8, with 5.2 first pending. Section 5 is 1/4 complete.
The user’s choice ends this run before task 5.2. Task 5.1 changes are in the
working tree on the approved branch at base `67a20db`.

The session established the review, readiness and omission contracts and
finished their mounted 5.1 entry point. Task 5.2 spans the timeline diagnostic
producer, Narration projection and mounted presentation. Its starting points,
carried acceptance rules and test entry points are in the current handoff. A
fresh session can recover them from the scoped spec and proof links. Section 6
still requires setup failures, human listening, actual render and final audit.

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-review-operator.test.tsx tests/35_improve-acoustic-boundary-recovery/boundary-review-runtime.test.ts tests/13_production-narration-timeline/narration-operator-workflow.test.tsx --maxWorkers=2`
exited 0 with 11 tests across 3 files. The [task proof](#task-51) retains the
build, strict validation and disposable integration checks. The task handoff
reconciles the five reciprocal project links and leaves existing ownership in
place. The build command remains `npm run build`. The full Phase 3 gate remains
pending. The [historical Phase 2 handoff](phase-2.md#superseded-handoff-after-phase-2-task-45)
retains the previous resume boundary.

## Task 5.2

**Behavior, runtime capability.** Given a source-valid mixed pacing plan or a
blocked Narration stage, the mounted tab shows hard blockers, optional listening,
omissions and nonblocking caption warnings in separate regions. Repeated copies
of one diagnostic render once, while different sides, words and source ranges
remain visible. The one-second target, native verified silence and sample-derived
inserted silence are distinct measurements. Omitted rows have a bound reason and
zero added silence with original playback. The 489 ms observation remains a
diagnostic. Earlier export success remains separate from current pacing state.

- Public RED: `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-review-operator.test.tsx --maxWorkers=2`
  failed the two new mounted scenarios at the missing omission and blocker
  regions. The same command passed all four mounted cases after implementation.
  These cases cover two omission reasons, optional review only for the supplied
  eligible transition, 1 second requested versus verified 0.3 seconds natural
  and 0.7 seconds added, exact side/frame diagnostics and distinct caption
  source ranges under identical wording, and retained export history.
- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/{boundary-review-operator.test.tsx,boundary-review-runtime.test.ts} tests/13_production-narration-timeline/narration-operator-workflow.test.tsx tests/26_align-caption-quality-contracts/caption-failure-operator.test.tsx tests/30_improve-caption-boundary-reconciliation/refresh-history.test.tsx tests/31_reconcile-anchored-caption-spans/span-operator.test.tsx tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts --maxWorkers=2`
  passed 50 tests in seven files. `./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/{pacing-shell.test.tsx,pacing-silence.test.ts} --maxWorkers=1`
  passed 18 tests in two files, including real setup failure after restart and
  retry from corrected alignment. A preceding run exposed two invalid-format
  diagnostics missing their existing scene label. The planner now finds the
  affected segment's linked scene, with the precise transition when already
  known. The preceding run also timed out at the pacing-shell retry; it passed
  in isolation without changing the test's timeout.
- `NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-45-omitted-runtime-smoke.mts --narration-review`
  exited 0 using the default backend and typed Narration route after restart.
  One review opportunity and eleven outcomes were returned (one omission and
  ten automatic). The smoke compares each DTO to its persisted binding and
  target, verifies native-frame accounting, verifies that omission has no
  natural-silence field, and checks the recorded export and exact editorial
  failure scene pair. The stage recommended `prepare-package`; the read made
  zero acoustic calls. Acoustic observations were controlled in this smoke.
- `npm run build`, `openspec validate improve-acoustic-boundary-recovery --strict`,
  and `git diff --check` passed. The Phase 3 suite and human listening/render
  acceptance remain pending.

The additive public surfaces are `ProductionTimelineIssue` boundary identity,
`ShellNarrationIssueDto` diagnostic identity and native ownership,
`ShellNarrationStageDto.pacing.boundaryOutcomes`, and `lastExportedAt`. The
existing timeline and Narration adapters project them through existing routes.
No new external dependency or configuration was introduced. ICL-4/PIL-48
remain In progress for 5.3–5.4 and 6.2–6.4. There is no record closure.

## Task 5.3

**Behavior, runtime capability.** Given a current boundary review that saves
or revokes, Narration acknowledges the exact persisted decision and project
revision before checking readiness. A pending, failed, obsolete or unchanged
read cannot treat the save as a newly generated successor. Retry reads once
and does not resubmit. An acceptable saved decision reopened for a current
omission offers explicit timeline generation. Current source binding, preview
pair, project revision and explicit generation remain independently checked.

- Public RED: `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-review-operator.test.tsx --maxWorkers=2`
  failed at the package action remaining visible during a pending refresh and
  at accepting a lower revision after a competing write. The targeted
  `-t 'reloaded saved decision'` RED failed because Generate remained disabled
  after reading a current saved decision for an omitted pause. All twelve
  mounted cases passed after implementation. They cover exact acknowledgment
  after closing the panel, a delayed failed read and one read-only retry,
  explicit generation gating, out-of-order acknowledgments, late responses
  after project/source changes, the revision floor, stale candidate playback,
  candidate switches, both playback controls, decline without a write,
  confirm/reload/revoke and actionable setup failure.
- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/13_production-narration-timeline/narration-operator-workflow.test.tsx tests/26_align-caption-quality-contracts/caption-failure-operator.test.tsx tests/31_reconcile-anchored-caption-spans/span-operator.test.tsx --maxWorkers=2`
  passed 328 tests in 20 files. The prior run surfaced two exact diagnostic
  fixture comparisons that predated the new boundary ID and scene pair. The
  assertions now check those fields alongside the earlier ownership checks.
- `./node_modules/.bin/playwright test tests/35_improve-acoustic-boundary-recovery/boundary-review.playwright.ts`
  passed one real Chrome test at 390 × 844 with loopback access. The test uses
  the disposable default shell, real registered routes, native WAV previews
  and controlled acoustic measurements. Keyboard skip and close restored
  focus, both audio elements advanced playback, both audio reads and the
  single confirmation returned HTTP 200, the save caused one Narration read
  and no timeline POST, and a full page reload showed the saved revision.
  A separate keyboard-triggered timeline POST returned HTTP 200 and changed
  the omitted pause to operator-reviewed before package guidance appeared.
  The viewport showed no horizontal overflow, including the expanded
  acknowledgment identity. Sandbox loopback access was initially denied.
  The first browser execution with access exposed an obsolete project-button
  locator. The passing run uses the current `Open project` control.
- `NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-45-omitted-runtime-smoke.mts --narration-review`
  exited 0 after extracting the shared controlled runtime fixture. It reported
  eleven outcomes and one review opportunity after restart, with zero acoustic
  calls during the read. `npm run build`, strict OpenSpec validation and
  `git diff --check` also passed. Humans did not provide listening labels in
  this automated check. Actual-audio and end-to-end render acceptance remain
  Section 6 work.

The existing Narration preview API client accepts an optional abort signal.
The mounted review owns action/preview identity and the project revision
floor. The Narration tab owns the acknowledged result and one narrow current
stage read with optional retry. Package guidance depends on verified current
stage data and explicit generation when applying a saved change. There is no
new route or external configuration. ICL-4/PIL-48 remain In progress for 5.4
and 6.2–6.4. The Phase 3 gate remains pending.

## Task 5.4

**Behavior, runtime capability.** Given retained exports whose script, media,
timing or pacing prerequisites are no longer current, Narration sends the
operator to the existing repair action. Optional review and package
suggestions are withheld while their prerequisites are blocked. Given a
verified successor with a valid omitted scene pause, Narration displays the
omission and lets the operator advance to package preparation. Each Render or
Outputs load uses its existing combined inspection.

- Public RED: `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/narration-progression.test.tsx --maxWorkers=2`
  exposed timing guidance treating old cues as current in the presence of
  `missing-timing` and `stale-speech-timing`, a downstream pronunciation blocker
  masking stale-script audio regeneration, and incorrect primary pronunciation
  and Storyboard recovery actions. The final six mounted cases pass. They also
  verify omission-to-package progression and one combined read each for Render
  and Review & Publish, without an independent renderer call or mandatory
  listening read.
- Cache-specific RED through the public Narration action and default preview
  route showed that a valid cache was neither identified nor requested. The
  production timing reader now emits `alignmentRecovery: "reuse-current"`
  only for an old numeric binding with exact current source and valid raw
  alignment. The mounted Generate action then invokes the existing cached
  mode. In `boundary-review-runtime.test.ts`, a real legacy timing document
  was installed in a disposable project, the default backend restarted, and
  Narration reported stale timing and historical exports. A cache with a
  mismatched audio hash removed the recovery hint and the explicit cached
  request returned HTTP 409, preserving the prior timing. Restoring the bound
  cache produced schema-3 timing with no TTS or recognition calls and unchanged
  raw alignment bytes.
- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/13_production-narration-timeline/{narration-stage-composition.test.ts,narration-operator-workflow.test.tsx} tests/32_resolve-numeric-acoustic-references/{narration-authority-readiness.test.ts,numeric-controls.test.tsx} tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx tests/34_render-readiness-timeout/{workflow-readiness.test.ts,frontend-package-refresh-characterization.test.tsx} --maxWorkers=2`
  passed 529 tests in 25 files. This includes optional versus occurrence-specific
  required pronunciation, hard source/setup/storage rejection, no-candidate
  and all-omitted generation, recommendation adoption without a second
  inspection, and narrow package refresh with independently owned dashboard
  reconciliation.
- `./node_modules/.bin/playwright test tests/35_improve-acoustic-boundary-recovery/boundary-review.playwright.ts`
  passed at 390 px with local loopback access. An omitted pause remained
  directly reviewable and explicit successor generation led to verified
  package guidance. The browser used controlled acoustic evidence.
- `NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-45-omitted-runtime-smoke.mts`
  passed with local subprocess access. The default runtime preserved every
  native sample in a mixed plan with one omitted and ten automatic pauses,
  preserved the active successor after rejected explicit placement, and
  imported, approved and reached independent worker `ready` on a 16-member
  frozen package after restart. The sandboxed producer initially returned
  empty stdout. No actual video render or human listening was performed in
  this check. `npm run build`, strict OpenSpec validation and `git diff --check`
  passed.

The Narration stage now projects effective timing and timeline currency from
the existing typed readiness issues. The additive timing recovery hint reuses
the existing route and alignment mode, which revalidates its own prerequisite.
There is no new route, external configuration or duplicate inspection path.
ICL-4/PIL-48 remain In progress for Section 6 production acceptance. Other
ledger statuses are unchanged.

## Task 6.1

Verification, runtime capability scoped to setup and first-use diagnostics.
Resumed Section 6 at `5d43859` on `improve-acoustic-boundary-recovery-2`.
The recorded resumption command passed 16 tests in three files. The setup task
documents and verifies shipped behavior. A new RED would not exercise any new
runtime behavior. The existing startup and permission scenarios and the real
provider probe would fail if setup problems became successful omissions or
damaged existing review authority. No new dependency or public interface.

- **Operator setup and recovery.** The README links directly to pinned model
  setup and optional listening. The narration guide documents the one-second
  total target, automatic-first resolution, explicit listening judgment,
  skip/revoke and explicit generation, zero-added-silence omissions, setup
  failures, and permissions. The numeric and render guides describe the
  current worker/cut/pacing versions and package inputs. Verified the
  instructions against the default adapter, setup helper, UI, typed review
  route and shared project transaction storage.
- **Clean acoustic cache and offline runtime.** In `unshare -Urn`,
  `/proc/net/dev` reported only loopback. Set `XDG_CACHE_HOME` to a new
  disposable directory and ran the `cold` mode of the [existing real provider
  probe](task-34-runtime-probe.mts). It stopped at the expected
  `Pinned acoustic model is unavailable` diagnostic with zero worker calls and
  created no cache. Ran `runtime/narration/.venv/bin/python -B
  scripts/setup_acoustic_alignment.py --source-directory <local-model-files>`
  first with a corrupt ONNX file, then twice with the pinned files. The corrupt
  install exited 1 with `Pinned acoustic model hash mismatch` and left no model
  or partial directory. The good install verified all four files and installed
  them. The repeat reported the model already verified. This proves offline
  installation from existing model bytes and the installed locked environment.
- **Pinned execution, cold and across processes.** In that same network-isolated
  namespace and cache, ran `node --import tsx
  openspec/changes/improve-acoustic-boundary-recovery/evidence/task-34-runtime-probe.mts
  <mode> <disposable-root> <report.json>` for `cold`, `restart` and `failures`.
  All exited 0. Cold ran the real pinned worker once over hash-bound source
  WAV and validated its evidence. Restart reused current evidence with zero
  worker calls and rejected changed source/reference/runtime/model/crop identity.
  Failure mode rejected absent and corrupt model identities before launch and
  reported `pacing-tool-unavailable` for runtime-manifest drift and missing
  FFmpeg after launch. The mode recorded two worker calls. Each mode left the
  source WAV unchanged and emptied its invocation directory. The initial
  sandboxed cold invocation completed worker verification but `spawnSync which`
  returned `EPERM`; the successful rerun used normal process permissions and
  retained network isolation. Direct offline invocation of
  `runtime/narration/.venv/bin/python -B scripts/verify_narration_runtime.py --json`
  reported `usable`, with no issues. Local versions were Python 3.12.13, NumPy
  2.2.6, ONNX Runtime 1.27.0 and FFmpeg/FFprobe 4.4.2-0ubuntu0.22.04.1.
- **Process and media permissions.** An inline `node --import tsx
  --input-type=module` probe used the real `createSceneSpeechEdgeProvider`
  with the cold probe's `request.json` and isolated cache. With
  `NARRATION_PYTHON` pointing to a nonexistent executable it returned
  `pacing-tool-unavailable` with the worker failure and setup command, with an
  empty invocation root. A `0500` temporary root returned `pacing-storage-failed`
  and a `0000` source WAV returned `pacing-media-invalid`, with remediation
  for each. The unprivileged probe restored permissions before cleanup.
- **Preview and review history permissions.** An inline `NODE_ENV=test node
  --import tsx --input-type=module` probe assembled `pacingShellFixture({
  reviewableBoundary: true })`, `createReviewablePacingRuntime` and
  `createLocalShellServer`. Real registered Fastify routes using `inject`
  and native WAV had audio status 200 → 503 → 200 when source mode changed
  `0600` → `0000` → `0600`. The blocked response carried `invalid-measurements`,
  `EACCES` and guidance to restore the registered WAV and current exports.
  Simulated confirmation wrote revision 1. Making the history directory
  `0500` produced 503 `storage-failed` with restore-and-preserve guidance and
  byte-identical revision 1 history. Restoring `0700` allowed the same request
  to save revision 2. This permission probe used controlled measurements and
  simulated confirmation.
- **Existing public checks.** `./node_modules/.bin/vitest run
  tests/35_improve-acoustic-boundary-recovery/{boundary-review-runtime,boundary-review,boundary-preview,boundary-review-source,reviewed-readiness}.test.ts
  tests/29_add-natural-scene-pauses/{acoustic-provider,acoustic-process,acoustic-startup}.test.ts
  --maxWorkers=2` passed 119 tests in eight files with normal child-process
  permissions. The sandboxed overflow subprocess initially timed out.
  The passing run covers strict generation without a model, default startup
  setup blockers across restart, invalid source and review authority, and
  preservation of the prior successor on failure.
  `./node_modules/.bin/vitest run
  tests/29_add-natural-scene-pauses/pacing-media.test.ts
  -t 'returns tool-specific recovery when FFprobe is missing' --maxWorkers=2`
  passed its single selected case. `openspec validate
  improve-acoustic-boundary-recovery --strict` and `git diff --check` passed.

Closure checklist for ICL-3/PIL-47: setup and recovery are discoverable from
the README and actionable at the default timeline and review runtime entry
points. The real offline, restart, dependency failure and permission results
above satisfy setup closure. The 60-second read and five-second discovery
budgets remain separate from explicit generation and preview. Registration,
cancellation and cleanup were previously observed in the [default runtime
proof](phase-2.md#task-43-completion). No declared blocking change, introduced
configuration or intentionally unexposed setup capability. ICL-3 and PIL-47
close with this evidence. Actual listening, rendering and the final integration
audit remain with tasks 6.2–6.4.

## Task 6.2

Verification at the runtime-capability level. The shipped caption, review,
package and renderer entry points supply the proof. A new RED would add no
new behavior cycle. The disposable runtime probe and existing regressions
fail on broken publication, currentness, source retention or render launch.
The fixture can mark two supplied source segments as reviewable. No production
code or configuration changed.

- `NODE_ENV=test HYPERFRAMES_SKIP_SKILLS=1 node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-62-mixed-render.mts` exited 0 with normal renderer, browser and subprocess access. The [probe](task-62-mixed-render.mts) replayed a valid historical algorithm-3 reconciliation with spelled-out wording and regenerated current schema 3/algorithm 4 via cached alignment after restart. It preserved raw recognition bytes and TTS/alignment call counts. The raw recognition retained “a” and the approved `the` reached source and production captions. JSON, SRT and WebVTT agreed for all 12 cues on each clock. Frozen WebVTT matched the mapped export byte for byte.
- Both current native review WAVs were read from their bound identities. The simulated confirmation at revision 1 activated no timeline. Explicit generation produced a 35.36 s timeline with nine automatic boundaries, one operator-reviewed and one omitted. The materialized ranges reproduced every native sample for all six source WAVs. The default producer, finalizer, import and package approval reached direct `ready`, combined `available` and narrow `available` worker-backed preflight after restart. The probe retries only the documented `inspection-busy` result while a prior inspection settles. A separate immediate-back-to-back probe reproduced that admission result. Changed source PCM and changed actual review-document bytes independently blocked preflight with domain errors and preserved the active timeline and altered inputs until explicitly restored.
- The normal render start and status routes ran HyperFrames 0.7.26 and promoted a **460,066-byte MP4** (attempt `source-10`, `sha256:a255951ae4e7fd3461d45617f2f34008e81cd3b72752652e46c7aa2407f42fb4`). Actual `ffprobe -v error -show_format -show_streams -of json <output>` confirmed H.264 video and AAC audio, 35.392 s against 35.36 s planned. Revocation appended revision 2, preserved revision 1 and left the active timeline bytes intact while readiness became stale. Explicit regeneration produced two omissions and nine automatic outcomes. It preserved all 16 frozen members, raw alignment and synthesis/alignment counters. The disposable project was cleaned. The source PCM and model observations were controlled and the listening event was simulated. Actual speech and human listening acceptance remain in 6.3.
- `NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-44-reviewed-runtime-smoke.mts` exited 0 with normal subprocess access. Independently changed review bytes blocked enqueue after a ready read, and mutation during command build failed pre-command with zero executor calls. Source and review mutation after timeline registration each rolled back publication, preserving the prior successor and the externally changed bytes. Worker domain readiness, stale combined/narrow responses, no acoustic inference on reads and 17 unchanged frozen members passed. The sandboxed producer invocation returned empty stdout. Both successful producer runs used normal child-process permissions.
- `./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/{reconciliation-runtime,pacing-service-runtime}.test.ts tests/35_improve-acoustic-boundary-recovery/{boundary-review-runtime,reviewed-readiness}.test.ts --maxWorkers=2` passed **35 tests in four files**. `npm run build`, strict OpenSpec validation and `git diff --check` passed. The full change gate remains pending.

ICL-5/PIL-49 closes on corrected and numeric original-support authority through
legacy replay/current refresh, all three pacing outcomes, coordinated exports,
actual package and render entry points, freshness and immutability checks. Earlier
[encoder proof](phase-2.md#task-31-completion) and [runtime proof](phase-2.md#task-44-completion)
map the source-bound acoustic identities and independent worker checks. Pinned
runtime prerequisites are covered by [Task 6.1](#task-61). There is no new
configuration, unexposed dependency or declared blocking change. ICL-1/2/4 and
PIL-45/46/48 retain actual-audio and final acceptance in 6.3–6.4. ICL-6 retains
canonical closure in 6.4.

## Task 6.3

Verification at the runtime-capability level. The existing candidate, PCM,
publication and browser assertions would expose changed behavior at their
public boundaries. No new production code or configuration is needed for
this verification. ICL-1/PIL-45, ICL-2/PIL-46 and ICL-4/PIL-48 retain their
acceptance obligations.

- Resumption command in the current handoff passed **16 tests / 3 files**.
  `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/{pacing-service-runtime,scene-silence-planner}.test.ts --maxWorkers=2` passed **343 tests / 19 files** with normal local subprocess and loopback access. These cover no-candidate and unconfirmed omission, explicit confirmation/revocation, crop disagreement, bound speech-interior and ownership checks, source/setup hard failures, and exact native preservation on controlled PCM. Simulated confirmation is workflow coverage.
- `runtime/narration/.venv/bin/python -B openspec/changes/improve-acoustic-boundary-recovery/evidence/task-35-control-probe.py --output /tmp/acoustic-63-controls.json` passed **2 labeled audio controls / 4 crops**. The safe label comes from two complete real speech payloads with constructed silence between them. The unsafe label comes from attenuating an interior portion of SWITCHES in the archived actual waveform. Captured source hash was unchanged, and no automatic contextual family qualified.
- `NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-63-original-audio.mts` matched all **75** captured input hashes on a disposable copy. The initial harness run correctly blocked on a nonexistent temporary directory. The corrected run creates it before starting the real provider. The default review runtime returned one eligible candidate with lexical uncertainty and absent qualified model endpoints and anchors. It rejected the other quiet run at native frames 406293–407879 for conflict with outgoing speech. The eligible range was 412120–423863, with insertion at 417991 (17.416292 s on the source clock). Native previews covered frames 379680–460800. The proposed clip retained all original samples and added exactly **12,257** zero frames at the marked point, topping up the candidate's 11,743 quiet frames to 24,000. Original SHA-256 `e07ab715a2487c978d578aa2267d866891f19621ad12289b87d0c2173917fee8`. Proposed SHA-256 `3940cd369408d0e2ac6328464c89e88d356a64bb3d62e5626a40e5bcbabfe614`. Candidate eligibility and PCM arithmetic leave the listening judgment open.
- The corrected original-audio probe exited **0**. Real generation and readiness recorded **13 automatic and 2 omitted** boundaries. The primary outcome was `review-unconfirmed`, target 1.0 s, 0 inserted frames, original speech endpoints **17.24/17.82 s** and visual-only midpoint **17.53 s**. The other omission was `detected-speech` for scene 8 → scene 9. In plan order the derived media reconstructed all **7,742,976 native PCM frames across six WAVs** byte for byte. No review document was created and all 75 live source-file hashes still matched. The produced omission excerpt (15.82–19.44 s) matched the preserved original excerpt's full WAV hash `464a9c34246b90c029f7032786f4bccf4b47d4b467dd36f343ceb679f161ffa9`. The listening pair ID is `sha256:65a36932fde737e521b1621ca2fdedb1e7c516ad6c0438cd29de02f548ca9dc2`. Preview WAVs, omission excerpt and the complete temporary report are under `/tmp/acoustic-task63-Sx7IK2` for the operator's listening check.
- `NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-63-original-negatives.mts /tmp/acoustic-task63-Sx7IK2` exited **0**. Default review for scene 8 → scene 9 reported `weak-endpoint-support` and `detected-speech`, with zero candidates and zero preview pairs. A one-bit change to the copied hook WAV blocked explicit generation with `numeric-choice-stale`; the active timeline bytes stayed identical. Exact source restoration returned readiness to `ready` on the restarted runtime. The produced omission excerpt lay inside one continuous derived source range with no insertion overlapping it. The full ready timeline covered **331.000417 s**.
- **Human listening, 2026-11-24.** After being directed to the exact original and proposed WAVs above, the operator reported that the pause falls between “looks.” and “Schrödinger” and both words remain intact. This records human listening for that candidate and preview pair. The operator then explicitly authorized saving on the disposable copy and regenerating its timeline. The default review runtime saved revision 1 under decision `local-shell-354f3422-4a7e-4702-aab8-30a9aa3716eb`, recorded lexical/endpoints/anchors uncertainty, and left the active omission timeline byte-identical at save time. The authorized confirmation and explicit regeneration passed through the [default runtime probe](task-63-confirm-reviewed.mts).
- `NODE_ENV=test node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-63-confirm-reviewed.mts /tmp/acoustic-task63-Sx7IK2 'The pause falls between “looks.” and “Schrödinger”, and both words remain intact.'` exited **0**. The restarted runtime applied the same decision and pair with two real crops, absent qualified endpoint fields and empty flanking-anchor observations. It independently verified the consumed review document's byte hash. The successor was **ready**, with **13 automatic, 1 operator-reviewed and 1 pause-omitted** boundaries, and **331.511125 s** of coverage. The marked gap used 11,743 native quiet frames plus 12,257 inserted zero frames, exactly 1.0 s at 24 kHz. All six original PCM payloads reconstructed byte for byte in published source-range order.
- `python3 openspec/changes/improve-acoustic-boundary-recovery/evidence/task-63-extract-reviewed.py /tmp/acoustic-task63-Sx7IK2` exited **0**. The reviewed excerpt reconstructed from the actual published media ranges and canonical silence has the exact WAV bytes and hash of the proposed preview the operator heard. The output is `/tmp/acoustic-task63-Sx7IK2/produced-reviewed.wav`. Rehashing all 75 live files again confirmed they still matched the historical input manifest.
- `./node_modules/.bin/playwright test tests/35_improve-acoustic-boundary-recovery/boundary-review.playwright.ts` passed **1 Chromium workflow** at 390 px with normal loopback permissions after synchronizing the assertion with the reopened review GET. The prior two runs reached a visible, still-loading review panel and timed out at the Save button lookup. After the GET, the test still checks that Save is disabled until confirmation, exercises both audio players, and verifies exactly one save and one explicit regeneration. The build and `git diff --check` passed after this test-only edit.
- `NODE_ENV=test HYPERFRAMES_SKIP_SKILLS=1 node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-62-mixed-render.mts` exited **0** again with normal local subprocess and browser access. The default producer, worker readiness and render path reached direct/combined/narrow ready states and produced an H.264/AAC MP4, **460,066 bytes**, **35.392 s**, matching the Task 6.2 SHA-256. The fixture published all three outcome kinds, independently blocked changed source and review bytes, and retained 16 frozen members across revocation and explicit regeneration. This render used controlled PCM/measurements and simulated listening.
- `npm run build` and `openspec validate improve-acoustic-boundary-recovery --strict` passed on resumption. The sandboxed `npm test -- --maxWorkers=4` was interrupted after producer subprocesses returned empty stdout and a package-image lifecycle test returned loopback `EPERM`. This supplies no full-suite pass. Requested the same suite in the operator's normal terminal, with output at `/tmp/video-creator-acoustic-full.log`. That run finished with **447 files passed, 2 failed, 6 skipped** and **3,726 tests passed, 2 failed, 8 skipped** in 523.79 s. Both failures exhausted their explicit 40 s test limit: `tests/27_scene-image-intake/package-image-authoring.test.ts` and `tests/27_scene-image-intake/package-image-inputs.test.ts`. The exact files passed with the same limits in `./node_modules/.bin/vitest run tests/27_scene-image-intake/{package-image-authoring,package-image-inputs}.test.ts --maxWorkers=1`, taking 29.367 s and 31.047 s respectively. Neither test nor its runtime or fixtures changed in the current working tree. The two-worker full rerun passed image authoring in 37.367 s and reproduced the image-inputs timeout at 40.004 s. That failing run was stopped, exit 130. The two tests run the real producer repeatedly in separate subprocesses, and the serial pass preserved all exact-byte, restart, stale-request and invalid-input assertions. Set the two tests’ overall limits to 90 s to give these aggregate checks headroom under concurrent suite load. Production limits, assertions and suite-wide timeout settings were unchanged. With the 90 s limits, the four-worker rerun passed image authoring in 45.908 s and image inputs in 51.829 s. The same rerun timed out on three earlier-passing tests in `image-lifecycle-recovery.test.ts` (40 s), `project-workflow-routes.test.ts` (30 s), and `default-request-runtime.test.ts` (20 s). The operator’s original four-worker run passed those exact cases in 37.139 s, 22.613 s, and 12.958 s, respectively. The rerun was stopped after these failures, exit 130. Request a clean four-worker run in the operator’s normal terminal with the scoped image-test limits now in place. No full-suite pass or Task 6.3 closure is claimed.
- The operator’s follow-up four-worker run passed **448 files / 3,727 tests**, with 6 skipped files / 8 skipped tests, and one failure in 530.03 s. Both previously adjusted cases passed. The only failure was the tampered/missing frozen-image recovery case at its explicit 40 s limit. `./node_modules/.bin/vitest run tests/27_scene-image-intake/image-lifecycle-recovery.test.ts -t 'blocks a tampered or missing frozen image' --maxWorkers=1` passed all assertions in 27.600 s under the original limit. Together with its 37.139 s pass in the first manual suite, this supports sensitivity to aggregate test time. Increase only this case’s overall limit to 90 s, retaining the other case’s 30 s limit, all assertions and production deadlines. The three image-package files together passed **4 tests / 3 files** with `./node_modules/.bin/vitest run tests/27_scene-image-intake/{image-lifecycle-recovery,package-image-authoring,package-image-inputs}.test.ts --maxWorkers=3`. Build, strict OpenSpec validation and diff check passed.
- The operator’s next four-worker full run passed all three adjusted image files and finished with **448 files / 3,727 tests passed**, 6 files / 8 tests skipped and one failure in 585.12 s. The mounted retry in `tests/29_add-natural-scene-pauses/pacing-shell.test.tsx` hit its five-second UI wait while the rendered summary still showed the pre-generation “Generate production timeline” action and “Production timeline has not been generated” blocker. The unchanged case passed alone in 15.202 s using `./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/pacing-shell.test.tsx -t 'retains scene-specific failure' --maxWorkers=1`. The test now observes and asserts the exact third timeline response (HTTP 200, succeeded, current pacing and prepare-package), then checks the same mounted UI output. Each final step has the sibling workflow’s 30 s wait, with a 90 s overall test limit. Production behavior and deadlines are unchanged. The corrected workflow and its neighbors passed **9 tests / 3 files** with `./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/pacing-shell.test.tsx tests/35_improve-acoustic-boundary-recovery/narration-progression.test.tsx tests/30_improve-caption-boundary-reconciliation/refresh-history.test.tsx --maxWorkers=3`. Build and strict OpenSpec validation passed.

- **Full suite passed, 2026-11-24.** The operator confirmed success. The log verifies `npm test -- --maxWorkers=4`, **449 files and 3,728 tests passed**, 6 files / 8 tests skipped, 591.96 s. The mounted retry passed in 17.346 s, and all three image-package files passed. Log SHA-256 `8c472c37d359659902256d78bb47dcb29c599162cf2f8017e9edf02e956badc9`. A post-suite `npm run build`, `openspec validate improve-acoustic-boundary-recovery --strict` and `git diff --check` passed. Task 6.3 is complete at the runtime-capability level. Task 6.4 owns the canonical delta, final integration audit and applicable closure transitions.

## Task 6.4

Verification at the runtime-capability level, scoped to the final integration
and canonical merge audit. The handoff resume check passed **16 tests / 3 files**.
The canonical delta merge in a disposable copy passed strict validation for all
15 merged specs. Nine requirements across three specs changed, retaining all
36 existing scenario titles in those blocks and adding 38. Unaffected canonical
requirement text and historical policy/evidence were preserved. The active delta
now reconciles the existing shell generation action and the package lifecycle
with the already approved omission and current pacing behavior.

The [whole-change audit](final-audit.md) traces default startup and public
commands/routes, native authority, Narration, package preparation/import,
worker-backed readiness, approval and launch. It records code/documentation,
executed scenario proof, dependency/configuration and closure for each record.
The tests and real-runtime proof would expose unsupported outcomes, fake cut
authority, missing setup recovery or stale launch. No behavior implementation
or new runtime dependency was introduced in this task. ICL-1/2/4/6 and
PIL-45/46/48 close against the executed proof. ICL-3/5 and PIL-47/49 retain
their verified closure. The three unrelated project deferrals retain named
owners or triggers and graceful proof. The separate whole-change final gate
is recorded below when complete.

## Final gate

2026-11-24, `improve-acoustic-boundary-recovery-2`, schema `spec-driven`.

- `npm test -- --maxWorkers=2` exited 0 with local tool and loopback access.
  **449 files / 3,728 tests passed**, 6 files / 8 existing opt-in tests skipped,
  990.26 seconds. The suite began during the audit, ended after the final
  task was checked and tested the final unchanged runtime and test tree.
  No retries or test-limit changes were needed for this gate.
  Log SHA-256 `afc56ab11cb498c09e116863a1446a090c48560e7a4c5e2703e46ee4526bead7`.
- Post-suite `npm run build`, `openspec validate improve-acoustic-boundary-recovery --strict`
  and `git diff --check` exited 0. The final disposable merge at 25/25
  passed strict validation for all 15 merged canonical specs.
- [The final integration audit](final-audit.md) records the whole-change
  public surface, three outcomes, retained prerequisites and runtime proof.
  Current project records, index status, titles, locations, five reciprocal
  links and archive aliases agree. Project counts are 61 Closed and 3
  unrelated Deferred with verified graceful behavior and concrete triggers.
  All six local records are Closed. There is no open runtime obligation
  for this change. The archived policy and original listening/feasibility
  evidence remain byte-identical to their recorded sources.
- OpenSpec reports `all_done`, **25/25** and Phase 3 **8/8**. The active change
  is ready for verification and archive. The real archive and canonical spec
  update were exercised in disposable copies.

## Section 5 completion boundary

Section 5 is complete at 21/25 overall and 4/8 in Phase 3. The current
session contains the mounted review contracts, diagnostics, timing recovery,
request races and combined inspection evidence across Sections 4 and 5. The
next section has four tasks across setup/configuration diagnostics, real
restart and rendering, hash-bound audio and human listening, and canonical
specification and integration closure. Some checks depend on configured
local tools and on the availability of the original bound inputs and listening
evidence. The working tree, current task order, focused commands, durable
evidence and exact obligation owners make a fresh-session resume practical.
A fresh session is recommended for this verification scope. The final Phase 3
gate remains pending. Project ledger counts are 56 Closed, 3 Deferred and 5 In
progress. The change ledger contains 5 In progress and 1 Open, with the same
five reciprocal links.

## Superseded handoff after Phase 3 task 5.1

Historical checkpoint after task 5.1, superseded by the verified task 5.2 checkpoint.

<!-- HISTORICAL-MID-PHASE-HANDOFF:3 -->
### Phase 3 handoff after task 5.1

**Change / schema / branch** `improve-acoustic-boundary-recovery` / `spec-driven` / `improve-acoustic-boundary-recovery-2`

**Trigger** The user requested a handoff at the task-by-task checkpoint after task 5.1. Phase 3 remains incomplete. The task 5.1 changes are in the working tree based on `67a20db`.

**Progress** 18/25 overall, Phase 3 at 1/8. Section 5, Narration review and diagnostic presentation, is at 1/4. Section 6 is pending.

**Last completed task** 5.1, mounted optional transition review. [Task proof](phase-3.md#task-51)

**Next task** 5.2, diagnostic presentation. Distinguish hard blockers, optional review, pause omission and caption listening warnings. Use complete diagnostic identity and exact boundary/side, show requested total versus verified natural and added silence, and retain earlier export success separately. The observed 489 ms quiet run remains inconclusive. See the [task checklist](../tasks.md), [shell spec](../specs/local-frontend-backend-shell/spec.md) and [timeline spec](../specs/production-timeline/spec.md).

**Scope and approvals** Continue Phase 3, Sections 5–6, under the [approved Phase 3 scope and interfaces](phase-3.md#approved-scope-and-interfaces). Keep the user’s checkpoint after each completed task. Start a new interface checkpoint only if the approach materially changes. The user offered to run extensive gates manually if appropriate.

**Test directory** `tests/35_improve-acoustic-boundary-recovery/`

**Build check** `npm run build`. [Approved selection](phase-1.md#approved-scope-and-interfaces)

#### Focused check for resumption

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-review-operator.test.tsx tests/35_improve-acoustic-boundary-recovery/boundary-review-runtime.test.ts tests/13_production-narration-timeline/narration-operator-workflow.test.tsx --maxWorkers=2`

The exact commands, public RED, passing task checks and local subprocess-access result are in the [task proof](phase-3.md#task-51) and [handoff verification](phase-3.md#task-51-handoff-verification). No Phase 3 gate has run.

#### Public surfaces and carried decisions

- `ShellNarrationStageDto.pacing.reviewTransitions` projects boundary ID, source binding hash and both word owners from schema-5 reviewed outcomes and `review-unconfirmed` omissions. `readStage` uses existing timeline readiness. The mounted Narration panel fetches candidates and playback only when the operator opens review. It uses the existing `BoundaryReviewClient`, verifies returned identities, and owns cancellation and object URL cleanup. [Stage contract](../../../../src/shared/shell-contracts.ts) · [Projection](../../../../src/narration/narration-subtitle-service.ts) · [Mounted panel](../../../../src/frontend/boundary-review-panel.tsx)
- Use `pacing.boundaries[].recovery` for exact outcome, target and binding. Runtime pacing is 5/5, evidence 4/5, worker measurements 2/3, review history 2, and current reconciliation 3/4 under `boundary-recovery-v2`. Keep legacy readers and current-timing recovery. For verified/reviewed top-up, account separately for preserved editorial duration, verified natural silence and added frames. Omission inserts zero frames and keeps original audio and visual-only midpoint switching. Explicit editorial placement without safe authority still returns `invalid-span-order` with the span and scene IDs. [V2 outcomes](recovery-contracts-v2.md#omission-and-pacing-discriminants) · [Timing decision](task-44-strict-compatibility-plan.md#approved-decision--2026-11-10) · [Accounting decision](task-44-editorial-accounting-plan.md) · [Placement proof](phase-2.md#task-45-runtime-verification)
- Automatic verification has priority. Listening supplies missing model speech-edge evidence for an eligible candidate. Keep native, source, crop, order and coverage guards. `previewId` selects one WAV and `previewPairId` binds confirmation to both. Save/revoke returns exact identity and activates no successor. The original “looks.” → “Schrödinger” transition and its 489 ms quiet observation remain inconclusive. [Preview contract](boundary-preview-contract.md) · [Persistence contract](boundary-review-persistence-plan.md) · [Feasibility evidence](feasibility-report.md)
- Readiness stays read-only with 60-second inspection and five-second discovery budgets. Fresh passes, final barriers and independent launch checks cover actual source bytes and consumed review authority. Keep mapped caption and visual clocks independent of source audio ranges. Preserve immutable frozen packages. [Phase 2 public surface and integration audit](phase-2.md#phase-2-public-surface-and-integration-audit)

#### Required context

- Read the [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), [recovery policy revision](../recovery-policy-revision.md), and both complete change specs for [Narration and shell](../specs/local-frontend-backend-shell/spec.md) and [production timeline](../specs/production-timeline/spec.md), plus their [canonical shell](../../../specs/local-frontend-backend-shell/spec.md) and [canonical timeline](../../../specs/production-timeline/spec.md) counterparts.
- For 5.2, read the [approved Phase 3 interface checkpoint](phase-3.md#approved-scope-and-interfaces), [task 5.1 proof](phase-3.md#task-51), [V2 contracts](recovery-contracts-v2.md) and the [Phase 2 surface audit](phase-2.md#phase-2-public-surface-and-integration-audit). Check the mounted Narration read/action branches in [App.tsx](../../../../src/frontend/App.tsx) and compare the existing shell DTOs against `pacing.boundaries[].recovery` and the timeline issue's `boundaryDiagnostic` before changing presentation.
- Before dependent work in 5.3–6.4, read the referenced preview/persistence contracts and [historical contracts](recovery-contracts.md) sections History and storage authority and Portable validation boundary under the revised policy. For currentness and runtime use the [4.4 proof](phase-2.md#task-44-completion) and [4.3 proof](phase-2.md#task-43-completion). For actual audio use the [feasibility report](feasibility-report.md), [measurements](task-35-primary-measurements.json), and [evaluated policy](contextual-policy.md) with [policy data](contextual-policy.json).

#### Integration state

The [project index](../../../../planning/integration-ledger.md) and [archive](../../../../planning/integration-ledger-closed.md) resolve 64 IDs, 56 Closed, 3 Deferred and 5 In progress. The [change ledger](../integration-ledger.md) has 5 In progress and 1 Open. The five reciprocal links agree. ICL-4/PIL-48 retains 5.2–5.4 mounted presentation, refresh/ownership races and browser accessibility. ICL-3/PIL-47 owns 6.1 setup. ICL-1/2/5 and PIL-45/46/49 retain 6.2–6.4 production acceptance. ICL-6 owns 6.4 canonical closure. Project deferrals concern unrelated handoff, screenshot and video scope. No declared blocking change or new configuration.

The mounted tests simulate listening events, and the successful restart/package smoke uses controlled acoustic measurements. Actual human listening and rendering remain in Section 6. The prior completed-phase handoff is preserved under [Phase 2 evidence](phase-2.md#superseded-handoff-after-phase-2-task-45).

**Resume** In a fresh session on the existing branch and working tree, run `$openspec-apply-change improve-acoustic-boundary-recovery`.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:3 -->

## Superseded handoff after Phase 3 task 5.2

Historical checkpoint after task 5.2, superseded by the verified task 5.3 checkpoint.

<!-- HISTORICAL-MID-PHASE-HANDOFF:3 -->
### Phase 3 handoff after task 5.2

**Change / schema / branch** `improve-acoustic-boundary-recovery` / `spec-driven` / `improve-acoustic-boundary-recovery-2`

**Trigger** Task-by-task checkpoint after verified task 5.2. Phase 3 remains incomplete. Tasks 5.1 and 5.2 are in the working tree based on `67a20db`.

**Progress** 19/25 overall, Phase 3 at 2/8. Section 5, Narration review and diagnostic presentation, is at 2/4. Section 6 is pending.

**Last completed task** 5.2, mounted diagnostic presentation. [Task proof](phase-3.md#task-52)

**Next task** 5.3, review-save acknowledgment and currentness. Verify exact boundary/source/revision acknowledgment independently of readiness refresh, obsolete project/action/source/preview responses, failed refresh, revision races, keyboard/narrow layout, and the full optional review interaction. Retain explicit regeneration and keep refresh requests bounded. [Task checklist](../tasks.md) · [shell spec](../specs/local-frontend-backend-shell/spec.md).

**Scope and approvals** Continue Phase 3, Sections 5–6, under the [approved Phase 3 scope and interfaces](phase-3.md#approved-scope-and-interfaces). Keep the user’s checkpoint after each completed task. Start a new interface checkpoint only if the approach materially changes. The user offered to run extensive gates manually if appropriate.

**Test directory** `tests/35_improve-acoustic-boundary-recovery/`

**Build check** `npm run build`. [Approved selection](phase-1.md#approved-scope-and-interfaces)

#### Focused check for resumption

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-review-operator.test.tsx tests/35_improve-acoustic-boundary-recovery/boundary-review-runtime.test.ts tests/13_production-narration-timeline/narration-operator-workflow.test.tsx --maxWorkers=2`

The exact commands, public RED, 68 focused regression passes, default runtime smoke and build are in the [task proof](phase-3.md#task-52). The Phase 3 gate is pending.

#### Public surfaces and carried decisions

- `ShellNarrationStageDto.pacing.boundaryOutcomes` projects source-bound schema-5 measurements from current ready timelines. Omitted outcomes expose the exact reason and zero added silence. Automatic/reviewed outcomes expose native verified natural silence and actual inserted duration. `lastExportedAt` reports recorded source export history separately. `ProductionTimelineIssue` and `ShellNarrationIssueDto` carry precise boundary and diagnostic metadata through existing routes. The Narration tab deduplicates by diagnostic identity across action, stage and preview data. The 489 ms observation remains diagnostic. [Task 5.2 proof](phase-3.md#task-52).

- `ShellNarrationStageDto.pacing.reviewTransitions` projects boundary ID, source binding hash and both word owners from schema-5 reviewed outcomes and `review-unconfirmed` omissions. `readStage` uses existing timeline readiness. The mounted Narration panel fetches candidates and playback only when the operator opens review. It uses the existing `BoundaryReviewClient`, verifies returned identities, and owns cancellation and object URL cleanup. [Stage contract](../../../../src/shared/shell-contracts.ts) · [Projection](../../../../src/narration/narration-subtitle-service.ts) · [Mounted panel](../../../../src/frontend/boundary-review-panel.tsx)
- Use `pacing.boundaries[].recovery` for exact outcome, target and binding. Runtime pacing is 5/5, evidence 4/5, worker measurements 2/3, review history 2, and current reconciliation 3/4 under `boundary-recovery-v2`. Keep legacy readers and current-timing recovery. For verified/reviewed top-up, account separately for preserved editorial duration, verified natural silence and added frames. Omission inserts zero frames and keeps original audio and visual-only midpoint switching. Explicit editorial placement without safe authority still returns `invalid-span-order` with the span and scene IDs. [V2 outcomes](recovery-contracts-v2.md#omission-and-pacing-discriminants) · [Timing decision](task-44-strict-compatibility-plan.md#approved-decision--2026-11-10) · [Accounting decision](task-44-editorial-accounting-plan.md) · [Placement proof](phase-2.md#task-45-runtime-verification)
- Automatic verification has priority. Listening supplies missing model speech-edge evidence for an eligible candidate. Keep native, source, crop, order and coverage guards. `previewId` selects one WAV and `previewPairId` binds confirmation to both. Save/revoke returns exact identity and activates no successor. The original “looks.” → “Schrödinger” transition and its 489 ms quiet observation remain inconclusive. [Preview contract](boundary-preview-contract.md) · [Persistence contract](boundary-review-persistence-plan.md) · [Feasibility evidence](feasibility-report.md)
- Readiness stays read-only with 60-second inspection and five-second discovery budgets. Fresh passes, final barriers and independent launch checks cover actual source bytes and consumed review authority. Keep mapped caption and visual clocks independent of source audio ranges. Preserve immutable frozen packages. [Phase 2 public surface and integration audit](phase-2.md#phase-2-public-surface-and-integration-audit)

#### Required context

- Read the [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), [recovery policy revision](../recovery-policy-revision.md), and both complete change specs for [Narration and shell](../specs/local-frontend-backend-shell/spec.md) and [production timeline](../specs/production-timeline/spec.md), plus their [canonical shell](../../../specs/local-frontend-backend-shell/spec.md) and [canonical timeline](../../../specs/production-timeline/spec.md) counterparts.
- For 5.3, cross-check the [approved Phase 3 interface checkpoint](phase-3.md#approved-scope-and-interfaces), [mounted review proof](phase-3.md#task-51), [presentation proof](phase-3.md#task-52), [V2 contracts](recovery-contracts-v2.md), and [Phase 2 surface audit](phase-2.md#phase-2-public-surface-and-integration-audit). Read [App.tsx](../../../../src/frontend/App.tsx) and [boundary-review-panel.tsx](../../../../src/frontend/boundary-review-panel.tsx) for current save, refresh and preview ownership.
- Before dependent work in 5.3–6.4, read the referenced preview/persistence contracts and [historical contracts](recovery-contracts.md) sections History and storage authority and Portable validation boundary under the revised policy. For currentness and runtime use the [4.4 proof](phase-2.md#task-44-completion) and [4.3 proof](phase-2.md#task-43-completion). For actual audio use the [feasibility report](feasibility-report.md), [measurements](task-35-primary-measurements.json), and [evaluated policy](contextual-policy.md) with [policy data](contextual-policy.json).

#### Integration state

The [project index](../../../../planning/integration-ledger.md) and [archive](../../../../planning/integration-ledger-closed.md) resolve 64 IDs, 56 Closed, 3 Deferred and 5 In progress. The [change ledger](../integration-ledger.md) has 5 In progress and 1 Open. The five reciprocal links agree. ICL-4/PIL-48 retains 5.3–5.4 refresh/ownership races, browser accessibility and next-action recovery. ICL-3/PIL-47 owns 6.1 setup. ICL-1/2/5 and PIL-45/46/49 retain 6.2–6.4 production acceptance. ICL-6 owns 6.4 canonical closure. Project deferrals concern unrelated handoff, screenshot and video scope. No declared blocking change or new configuration.

The mounted tests simulate listening events, and the successful restart/package smoke uses controlled acoustic measurements. Actual human listening and rendering remain in Section 6. The previous task checkpoint is preserved under [Phase 3 evidence](phase-3.md#superseded-handoff-after-phase-3-task-51). The prior completed-phase handoff is preserved under [Phase 2 evidence](phase-2.md#superseded-handoff-after-phase-2-task-45).

**Resume** In a fresh session on the existing branch and working tree, run `$openspec-apply-change improve-acoustic-boundary-recovery`.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:3 -->

## Superseded handoff after Phase 3 task 5.3

Historical checkpoint after task 5.3, superseded by the verified Section 5 boundary.

<!-- HISTORICAL-MID-PHASE-HANDOFF:3 -->
### Phase 3 handoff after task 5.3

**Change / schema / branch** `improve-acoustic-boundary-recovery` / `spec-driven` / `improve-acoustic-boundary-recovery-2`

**Trigger** Task-by-task checkpoint after verified task 5.3. Phase 3 remains incomplete. Tasks 5.1–5.3 are in the working tree based on `67a20db`.

**Progress** 20/25 overall, Phase 3 at 3/8. Section 5, Narration review and diagnostic presentation, is at 3/4. Section 6 is pending.

**Last completed task** 5.3, acknowledged review saves and currentness. [Task proof](phase-3.md#task-53)

**Next task** 5.4, upstream prerequisite recovery and package progression. Preserve stale-script audio generation, timing migration, optional and required pronunciation, and combined Render/Outputs single-inspection loading. Hard prerequisite recovery, optional listening and verified successor package guidance stay distinct. [Task checklist](../tasks.md) · [shell spec](../specs/local-frontend-backend-shell/spec.md).

**Scope and approvals** Continue Phase 3, Sections 5–6, under the [approved Phase 3 scope and interfaces](phase-3.md#approved-scope-and-interfaces). Keep the user’s checkpoint after each completed task. Start a new interface checkpoint only if the approach materially changes. The user offered to run extensive gates manually if appropriate.

**Test directory** `tests/35_improve-acoustic-boundary-recovery/`

**Build check** `npm run build`. [Approved selection](phase-1.md#approved-scope-and-interfaces)

#### Focused check for resumption

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-review-operator.test.tsx tests/35_improve-acoustic-boundary-recovery/boundary-review-runtime.test.ts tests/13_production-narration-timeline/narration-operator-workflow.test.tsx --maxWorkers=2`

The exact commands, public RED, 328 focused regression passes, 390 px Chrome check, default runtime smoke and build are in the [task proof](phase-3.md#task-53). The Phase 3 gate is pending.

#### Public surfaces and carried decisions

- A review save or revoke acknowledges its exact project, boundary, binding, decision and revision independently of one abortable Narration preview read. The saved action acquires no timeline or package authority. Older GET or mutation revisions and obsolete project/source/preview responses cannot replace current state. A reread of a saved current decision can offer explicit generation for its omitted pause. Package guidance stays gated until the applicable successor is verified. [Task 5.3 proof](phase-3.md#task-53).

- `ShellNarrationStageDto.pacing.boundaryOutcomes` projects source-bound schema-5 measurements from current ready timelines. Omitted outcomes expose the exact reason and zero added silence. Automatic/reviewed outcomes expose native verified natural silence and actual inserted duration. `lastExportedAt` reports recorded source export history separately. `ProductionTimelineIssue` and `ShellNarrationIssueDto` carry precise boundary and diagnostic metadata through existing routes. The Narration tab deduplicates by diagnostic identity across action, stage and preview data. The 489 ms observation remains diagnostic. [Task 5.2 proof](phase-3.md#task-52).

- `ShellNarrationStageDto.pacing.reviewTransitions` projects boundary ID, source binding hash and both word owners from schema-5 reviewed outcomes and `review-unconfirmed` omissions. `readStage` uses existing timeline readiness. The mounted Narration panel fetches candidates and playback only when the operator opens review. It uses the existing `BoundaryReviewClient`, verifies returned identities, and owns cancellation and object URL cleanup. [Stage contract](../../../../src/shared/shell-contracts.ts) · [Projection](../../../../src/narration/narration-subtitle-service.ts) · [Mounted panel](../../../../src/frontend/boundary-review-panel.tsx)
- Use `pacing.boundaries[].recovery` for exact outcome, target and binding. Runtime pacing is 5/5, evidence 4/5, worker measurements 2/3, review history 2, and current reconciliation 3/4 under `boundary-recovery-v2`. Keep legacy readers and current-timing recovery. For verified/reviewed top-up, account separately for preserved editorial duration, verified natural silence and added frames. Omission inserts zero frames and keeps original audio and visual-only midpoint switching. Explicit editorial placement without safe authority still returns `invalid-span-order` with the span and scene IDs. [V2 outcomes](recovery-contracts-v2.md#omission-and-pacing-discriminants) · [Timing decision](task-44-strict-compatibility-plan.md#approved-decision--2026-11-10) · [Accounting decision](task-44-editorial-accounting-plan.md) · [Placement proof](phase-2.md#task-45-runtime-verification)
- Automatic verification has priority. Listening supplies missing model speech-edge evidence for an eligible candidate. Keep native, source, crop, order and coverage guards. `previewId` selects one WAV and `previewPairId` binds confirmation to both. Save/revoke returns exact identity and activates no successor. The original “looks.” → “Schrödinger” transition and its 489 ms quiet observation remain inconclusive. [Preview contract](boundary-preview-contract.md) · [Persistence contract](boundary-review-persistence-plan.md) · [Feasibility evidence](feasibility-report.md)
- Readiness stays read-only with 60-second inspection and five-second discovery budgets. Fresh passes, final barriers and independent launch checks cover actual source bytes and consumed review authority. Keep mapped caption and visual clocks independent of source audio ranges. Preserve immutable frozen packages. [Phase 2 public surface and integration audit](phase-2.md#phase-2-public-surface-and-integration-audit)

#### Required context

- Read the [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), [recovery policy revision](../recovery-policy-revision.md), and both complete change specs for [Narration and shell](../specs/local-frontend-backend-shell/spec.md) and [production timeline](../specs/production-timeline/spec.md), plus their [canonical shell](../../../specs/local-frontend-backend-shell/spec.md) and [canonical timeline](../../../specs/production-timeline/spec.md) counterparts.
- For 5.4, cross-check the [approved Phase 3 interface checkpoint](phase-3.md#approved-scope-and-interfaces), [presentation proof](phase-3.md#task-52), [save/currentness proof](phase-3.md#task-53), [V2 contracts](recovery-contracts-v2.md), and [Phase 2 surface audit](phase-2.md#phase-2-public-surface-and-integration-audit). Read the Narration/Render action and stage loading paths in [App.tsx](../../../../src/frontend/App.tsx) and the authoritative [Narration stage projection](../../../../src/narration/narration-stage.ts).
- Before dependent work in 5.4–6.4, read the referenced preview/persistence contracts and [historical contracts](recovery-contracts.md) sections History and storage authority and Portable validation boundary under the revised policy. For currentness and runtime use the [4.4 proof](phase-2.md#task-44-completion) and [4.3 proof](phase-2.md#task-43-completion). For actual audio use the [feasibility report](feasibility-report.md), [measurements](task-35-primary-measurements.json), and [evaluated policy](contextual-policy.md) with [policy data](contextual-policy.json).

#### Integration state

The [project index](../../../../planning/integration-ledger.md) and [archive](../../../../planning/integration-ledger-closed.md) resolve 64 IDs, 56 Closed, 3 Deferred and 5 In progress. The [change ledger](../integration-ledger.md) has 5 In progress and 1 Open. The five reciprocal links agree. ICL-4/PIL-48 retains 5.4 next-action recovery and single-inspection package progression. ICL-3/PIL-47 owns 6.1 setup. ICL-1/2/5 and PIL-45/46/49 retain 6.2–6.4 production acceptance. ICL-6 owns 6.4 canonical closure. Project deferrals concern unrelated handoff, screenshot and video scope. No declared blocking change or new configuration.

The mounted tests simulate listening events, and the successful restart/package smoke uses controlled acoustic measurements. Actual human listening and rendering remain in Section 6. Earlier checkpoints after [task 5.1](phase-3.md#superseded-handoff-after-phase-3-task-51) and [task 5.2](phase-3.md#superseded-handoff-after-phase-3-task-52) are preserved in Phase 3 evidence. The prior completed-phase handoff is preserved under [Phase 2 evidence](phase-2.md#superseded-handoff-after-phase-2-task-45).

**Resume** In a fresh session on the existing branch and working tree, run `$openspec-apply-change improve-acoustic-boundary-recovery`.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:3 -->

## Superseded handoff after Phase 3 Section 5

Historical Section 5 completion and Section 6 resume state. Replaced after Task 6.1.

<!-- HISTORICAL-MID-PHASE-HANDOFF:3 -->
### Phase 3 handoff after Section 5

**Change / schema / branch** `improve-acoustic-boundary-recovery` / `spec-driven` / `improve-acoustic-boundary-recovery-2`

**Trigger** Section 5 completed. The recommended next session is a fresh resume for the remaining setup, actual audio, rendering and audit work. The Section 6 continuation decision is pending. [Boundary assessment](phase-3.md#section-5-completion-boundary).

**Progress** 21/25 overall, Phase 3 at 4/8. Tasks 5.1–5.4 are in the working tree based on `67a20db`.

**Completed section** 5. Narration review and diagnostic presentation.

**Next section** 6. End-to-end verification and integration closure.

**Last completed task** 5.4, prerequisite recovery and package progression. [Task proof](phase-3.md#task-54)

**Next task** 6.1, automatic-first recovery documentation and pinned acoustic runtime setup, including actionable dependency, cache and storage failures. [Task checklist](../tasks.md) · [approved recovery policy](../recovery-policy-revision.md).

**Scope and approvals** Continue Phase 3, Sections 5–6, under the [approved Phase 3 scope and interfaces](phase-3.md#approved-scope-and-interfaces). Keep the user’s checkpoint after each completed task. Start a new interface checkpoint only if the approach materially changes. The user offered to run extensive gates manually if appropriate.

**Test directory** `tests/35_improve-acoustic-boundary-recovery/`

**Build check** `npm run build`. [Approved selection](phase-1.md#approved-scope-and-interfaces)

#### Focused check for resumption

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/{narration-progression.test.tsx,boundary-review-runtime.test.ts} tests/13_production-narration-timeline/narration-operator-workflow.test.tsx --maxWorkers=2`

The [task proof](phase-3.md#task-54) records 529 focused passes, the 390 px Chrome check, worker package readiness after restart and the build. The Phase 3 gate is pending.

#### Public surfaces and carried decisions

- Narration uses typed current timing and pacing issues to select approval, audio, timing, pronunciation, and timeline recovery. The `alignmentRecovery` hint selects the existing cache-only timing action for a validated old numeric-bound alignment. Stale exports and saved listening history remain separate from a verified successor. A coherent omitted-pause successor can advance to the existing single combined Render/Outputs inspection. [Task 5.4 proof](phase-3.md#task-54).

- A review save or revoke acknowledges its exact project, boundary, binding, decision and revision independently of one abortable Narration preview read. The saved action acquires no timeline or package authority. Older GET or mutation revisions and obsolete project/source/preview responses cannot replace current state. A reread of a saved current decision can offer explicit generation for its omitted pause. Package guidance stays gated until the applicable successor is verified. [Task 5.3 proof](phase-3.md#task-53).

- `ShellNarrationStageDto.pacing.boundaryOutcomes` projects source-bound schema-5 measurements from current ready timelines. Omitted outcomes expose the exact reason and zero added silence. Automatic/reviewed outcomes expose native verified natural silence and actual inserted duration. `lastExportedAt` reports recorded source export history separately. `ProductionTimelineIssue` and `ShellNarrationIssueDto` carry precise boundary and diagnostic metadata through existing routes. The Narration tab deduplicates by diagnostic identity across action, stage and preview data. The 489 ms observation remains diagnostic. [Task 5.2 proof](phase-3.md#task-52).

- `ShellNarrationStageDto.pacing.reviewTransitions` projects boundary ID, source binding hash and both word owners from schema-5 reviewed outcomes and `review-unconfirmed` omissions. `readStage` uses existing timeline readiness. The mounted Narration panel fetches candidates and playback only when the operator opens review. It uses the existing `BoundaryReviewClient`, verifies returned identities, and owns cancellation and object URL cleanup. [Stage contract](../../../../src/shared/shell-contracts.ts) · [Projection](../../../../src/narration/narration-subtitle-service.ts) · [Mounted panel](../../../../src/frontend/boundary-review-panel.tsx)
- Use `pacing.boundaries[].recovery` for exact outcome, target and binding. Runtime pacing is 5/5, evidence 4/5, worker measurements 2/3, review history 2, and current reconciliation 3/4 under `boundary-recovery-v2`. Keep legacy readers and current-timing recovery. For verified/reviewed top-up, account separately for preserved editorial duration, verified natural silence and added frames. Omission inserts zero frames and keeps original audio and visual-only midpoint switching. Explicit editorial placement without safe authority still returns `invalid-span-order` with the span and scene IDs. [V2 outcomes](recovery-contracts-v2.md#omission-and-pacing-discriminants) · [Timing decision](task-44-strict-compatibility-plan.md#approved-decision--2026-11-10) · [Accounting decision](task-44-editorial-accounting-plan.md) · [Placement proof](phase-2.md#task-45-runtime-verification)
- Automatic verification has priority. Listening supplies missing model speech-edge evidence for an eligible candidate. Keep native, source, crop, order and coverage guards. `previewId` selects one WAV and `previewPairId` binds confirmation to both. Save/revoke returns exact identity and activates no successor. The original “looks.” → “Schrödinger” transition and its 489 ms quiet observation remain inconclusive. [Preview contract](boundary-preview-contract.md) · [Persistence contract](boundary-review-persistence-plan.md) · [Feasibility evidence](feasibility-report.md)
- Readiness stays read-only with 60-second inspection and five-second discovery budgets. Fresh passes, final barriers and independent launch checks cover actual source bytes and consumed review authority. Keep mapped caption and visual clocks independent of source audio ranges. Preserve immutable frozen packages. [Phase 2 public surface and integration audit](phase-2.md#phase-2-public-surface-and-integration-audit)

#### Required context

- Read the [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), [recovery policy revision](../recovery-policy-revision.md), and both complete change specs for [Narration and shell](../specs/local-frontend-backend-shell/spec.md) and [production timeline](../specs/production-timeline/spec.md), plus their [canonical shell](../../../specs/local-frontend-backend-shell/spec.md) and [canonical timeline](../../../specs/production-timeline/spec.md) counterparts.
- For 6.1, read the [approved Phase 3 interface checkpoint](phase-3.md#approved-scope-and-interfaces), [Phase 2 surface and dependency audit](phase-2.md#phase-2-public-surface-and-integration-audit), [setup obligation](../integration-ledger.md#icl-3), and Section 5 proofs for [save/currentness](phase-3.md#task-53) and [prerequisite recovery](phase-3.md#task-54). The exercised setup and restart checks are in the linked Phase 2 and Phase 3 proof sections.
- Before dependent work in 6.2–6.4, read the referenced preview/persistence contracts and [historical contracts](recovery-contracts.md) sections History and storage authority and Portable validation boundary under the revised policy. For currentness and runtime use the [4.4 proof](phase-2.md#task-44-completion) and [4.3 proof](phase-2.md#task-43-completion). For actual audio use the [feasibility report](feasibility-report.md), [measurements](task-35-primary-measurements.json), and [evaluated policy](contextual-policy.md) with [policy data](contextual-policy.json).

#### Integration state

The [project index](../../../../planning/integration-ledger.md) and [archive](../../../../planning/integration-ledger-closed.md) resolve 64 IDs, 56 Closed, 3 Deferred and 5 In progress. The [change ledger](../integration-ledger.md) has 5 In progress and 1 Open. The five reciprocal links agree. ICL-4/PIL-48 retains production acceptance in 6.2–6.4. ICL-3/PIL-47 owns 6.1 setup. ICL-1/2/5 and PIL-45/46/49 retain 6.2–6.4 production acceptance. ICL-6 owns 6.4 canonical closure. Project deferrals concern unrelated handoff, screenshot and video scope. No declared blocking change or new configuration.

The mounted tests simulate listening events, and the successful restart/package smoke uses controlled acoustic measurements. Actual human listening and rendering remain in Section 6. Earlier checkpoints after [task 5.1](phase-3.md#superseded-handoff-after-phase-3-task-51), [task 5.2](phase-3.md#superseded-handoff-after-phase-3-task-52), and [task 5.3](phase-3.md#superseded-handoff-after-phase-3-task-53) are preserved in Phase 3 evidence. The prior completed-phase handoff is preserved under [Phase 2 evidence](phase-2.md#superseded-handoff-after-phase-2-task-45).

**Resume** In a fresh session on the existing branch and working tree, run `$openspec-apply-change improve-acoustic-boundary-recovery`.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:3 -->

## Superseded handoff before Phase 3 task 6.3 completion

Historical Phase 3 handoff recording the checkpoint through the last pending suite rerun.

<!-- HISTORICAL-MID-PHASE-HANDOFF:3 -->
# Phase 3 handoff

**Change / schema / branch** `improve-acoustic-boundary-recovery` / `spec-driven` / `improve-acoustic-boundary-recovery-2`

**Current checkpoint** Task 6.2 is complete. Task 6.3 is in progress with verified original-audio omission, eligible listening previews, the focused suite, browser workflow and repeated mixed render. The operator heard both words intact in the exact preview pair. The authorized review was saved on the disposable copy. Explicit regeneration applied that exact decision, and the produced excerpt matched the listened preview byte for byte. The full suite reached two image-package timeouts under four workers and reproduced one at two workers. Both tests passed serially. Both image-package cases passed with 90-second aggregate test limits during the latest full rerun. Three other cases that passed in the operator’s terminal timed out in that rerun. The operator’s next full run passed both adjusted cases and left only the frozen-image recovery test’s 40-second timeout. That case passed serially at 27.6 seconds and now has the same 90-second test budget. The next full run passed all three image-package files and exposed a five-second mounted Narration wait. The isolated case passed, and the updated test checks the completed retry response before the same UI assertion. A clean full suite remains pending. [Mixed render proof](../evidence/phase-3.md#task-62) · [Actual-audio evidence and pending steps](../evidence/phase-3.md#task-63).

**Progress** 23/25 overall, Phase 3 at 6/8. Section 5 is committed at `5d43859`. Section 6 proof and documentation are in the working tree.

**Completed section** 5. Narration review and diagnostic presentation.

**Current section** 6. End-to-end verification and integration closure.

**Last completed task** 6.2, corrected captions through mixed-outcome package readiness, actual render and input invalidation. [Task proof](../evidence/phase-3.md#task-62)

**Next task** 6.3, labeled actual-audio acceptance, difficult transition and controls, human listening provenance and required verification. [Task checklist](../tasks.md).

**Scope and approvals** Continue Phase 3, Sections 5–6, under the [approved Phase 3 scope and interfaces](../evidence/phase-3.md#approved-scope-and-interfaces). Keep the user’s checkpoint after each completed task. Start a new interface checkpoint only if the approach materially changes. The user offered to run extensive gates manually if appropriate.

**Test directory** `tests/35_improve-acoustic-boundary-recovery/`

**Build check** `npm run build`. [Approved selection](../evidence/phase-1.md#approved-scope-and-interfaces)

## Focused check for resumption

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/{narration-progression.test.tsx,boundary-review-runtime.test.ts} tests/13_production-narration-timeline/narration-operator-workflow.test.tsx --maxWorkers=2`

This check passed 16 tests on the Section 6 resume. Task 6.1 also passed 119 tests in eight files with normal child-process permissions, one targeted FFprobe test, and real offline startup/permissions probes. [Executed verification](../evidence/phase-3.md#task-61). The Phase 3 gate is pending.

## Public surfaces and carried decisions

- Narration uses typed current timing and pacing issues to select approval, audio, timing, pronunciation, and timeline recovery. The `alignmentRecovery` hint selects the existing cache-only timing action for a validated old numeric-bound alignment. Stale exports and saved listening history remain separate from a verified successor. A coherent omitted-pause successor can advance to the existing single combined Render/Outputs inspection. [Task 5.4 proof](../evidence/phase-3.md#task-54).

- A review save or revoke acknowledges its exact project, boundary, binding, decision and revision independently of one abortable Narration preview read. The saved action acquires no timeline or package authority. Older GET or mutation revisions and obsolete project/source/preview responses cannot replace current state. A reread of a saved current decision can offer explicit generation for its omitted pause. Package guidance stays gated until the applicable successor is verified. [Task 5.3 proof](../evidence/phase-3.md#task-53).

- `ShellNarrationStageDto.pacing.boundaryOutcomes` projects source-bound schema-5 measurements from current ready timelines. Omitted outcomes expose the exact reason and zero added silence. Automatic/reviewed outcomes expose native verified natural silence and actual inserted duration. `lastExportedAt` reports recorded source export history separately. `ProductionTimelineIssue` and `ShellNarrationIssueDto` carry precise boundary and diagnostic metadata through existing routes. The Narration tab deduplicates by diagnostic identity across action, stage and preview data. The 489 ms observation remains diagnostic. [Task 5.2 proof](../evidence/phase-3.md#task-52).

- `ShellNarrationStageDto.pacing.reviewTransitions` projects boundary ID, source binding hash and both word owners from schema-5 reviewed outcomes and `review-unconfirmed` omissions. `readStage` uses existing timeline readiness. The mounted Narration panel fetches candidates and playback only when the operator opens review. It uses the existing `BoundaryReviewClient`, verifies returned identities, and owns cancellation and object URL cleanup. [Stage contract](../../../../src/shared/shell-contracts.ts) · [Projection](../../../../src/narration/narration-subtitle-service.ts) · [Mounted panel](../../../../src/frontend/boundary-review-panel.tsx)
- Use `pacing.boundaries[].recovery` for exact outcome, target and binding. Runtime pacing is 5/5, evidence 4/5, worker measurements 2/3, review history 2, and current reconciliation 3/4 under `boundary-recovery-v2`. Keep legacy readers and current-timing recovery. For verified/reviewed top-up, account separately for preserved editorial duration, verified natural silence and added frames. Omission inserts zero frames and keeps original audio and visual-only midpoint switching. Explicit editorial placement without safe authority still returns `invalid-span-order` with the span and scene IDs. [V2 outcomes](../evidence/recovery-contracts-v2.md#omission-and-pacing-discriminants) · [Timing decision](../evidence/task-44-strict-compatibility-plan.md#approved-decision--2026-11-10) · [Accounting decision](../evidence/task-44-editorial-accounting-plan.md) · [Placement proof](../evidence/phase-2.md#task-45-runtime-verification)
- Automatic verification has priority. Listening supplies missing model speech-edge evidence for an eligible candidate. Keep native, source, crop, order and coverage guards. `previewId` selects one WAV and `previewPairId` binds confirmation to both. Save/revoke returns exact identity and activates no successor. The original “looks.” → “Schrödinger” transition and its 489 ms quiet observation remain inconclusive. [Preview contract](../evidence/boundary-preview-contract.md) · [Persistence contract](../evidence/boundary-review-persistence-plan.md) · [Feasibility evidence](../evidence/feasibility-report.md)
- Readiness stays read-only with 60-second inspection and five-second discovery budgets. Fresh passes, final barriers and independent launch checks cover actual source bytes and consumed review authority. Keep mapped caption and visual clocks independent of source audio ranges. Preserve immutable frozen packages. [Phase 2 public surface and integration audit](../evidence/phase-2.md#phase-2-public-surface-and-integration-audit)

## Required context

- Read the [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), [recovery policy revision](../recovery-policy-revision.md), and both complete change specs for [Narration and shell](../specs/local-frontend-backend-shell/spec.md) and [production timeline](../specs/production-timeline/spec.md), plus their [canonical shell](../../../specs/local-frontend-backend-shell/spec.md) and [canonical timeline](../../../specs/production-timeline/spec.md) counterparts.
- Read the [approved Phase 3 interface checkpoint](../evidence/phase-3.md#approved-scope-and-interfaces), [Phase 2 surface and dependency audit](../evidence/phase-2.md#phase-2-public-surface-and-integration-audit), [Task 6.1 setup proof](../evidence/phase-3.md#task-61), and Section 5 proofs for [save/currentness](../evidence/phase-3.md#task-53) and [prerequisite recovery](../evidence/phase-3.md#task-54).
- Before dependent work in 6.2–6.4, read the referenced preview/persistence contracts and [historical contracts](../evidence/recovery-contracts.md) sections History and storage authority and Portable validation boundary under the revised policy. For currentness and runtime use the [4.4 proof](../evidence/phase-2.md#task-44-completion) and [4.3 proof](../evidence/phase-2.md#task-43-completion). For actual audio use the [feasibility report](../evidence/feasibility-report.md), [measurements](../evidence/task-35-primary-measurements.json), and [evaluated policy](../evidence/contextual-policy.md) with [policy data](../evidence/contextual-policy.json).

## Integration state

The [project index](../../../../planning/integration-ledger.md) and [archive](../../../../planning/integration-ledger-closed.md) resolve 64 IDs, 58 Closed, 3 Deferred and 3 In progress. The [change ledger](../integration-ledger.md) has 2 Closed, 3 In progress and 1 Open. The five reciprocal links agree. ICL-4/PIL-48 retains production acceptance in 6.3–6.4. ICL-3/PIL-47 is Closed on the [executed setup proof](../evidence/phase-3.md#task-61). ICL-5/PIL-49 is Closed on the [executed corrected-caption render proof](../evidence/phase-3.md#task-62). ICL-1/2 and PIL-45/46 retain 6.3–6.4 production acceptance. ICL-6 owns 6.4 canonical closure. Project deferrals concern unrelated handoff, screenshot and video scope. No declared blocking change or new configuration.

The mounted tests and the successful mixed-outcome render use controlled measurements and simulated listening events. Task 6.3 owns actual-audio acceptance and human listening provenance. Earlier checkpoints after [task 5.1](../evidence/phase-3.md#superseded-handoff-after-phase-3-task-51), [task 5.2](../evidence/phase-3.md#superseded-handoff-after-phase-3-task-52), and [task 5.3](../evidence/phase-3.md#superseded-handoff-after-phase-3-task-53) are preserved in Phase 3 evidence. The [Section 5 handoff](../evidence/phase-3.md#superseded-handoff-after-phase-3-section-5) and the prior completed-phase handoff are preserved. The latter is under [Phase 2 evidence](../evidence/phase-2.md#superseded-handoff-after-phase-2-task-45).

**Resume** In a fresh session on the existing branch and working tree, run `$openspec-apply-change improve-acoustic-boundary-recovery`.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:3 -->

## Superseded handoff after Phase 3 task 6.3

Historical Phase 3 handoff. The whole-change final gate above supersedes its resume instructions.

<!-- HISTORICAL-MID-PHASE-HANDOFF:3 -->
# Phase 3 handoff

**Change / schema / branch** `improve-acoustic-boundary-recovery` / `spec-driven` / `improve-acoustic-boundary-recovery-2`

**Current checkpoint** Task 6.3 is complete. The actual reviewed insertion and unchanged-audio fallback passed with exact sample retention. The operator’s full suite passed 3,728 tests with 8 skipped, and the post-suite build passed. [Task proof](../evidence/phase-3.md#task-63).

**Progress** 24/25 overall, Phase 3 at 7/8. Section 5 is committed at `5d43859`. Section 6 proof and documentation are in the working tree.

**Completed section** 5. Narration review and diagnostic presentation.

**Current section** 6. End-to-end verification and integration closure.

**Last completed task** 6.3, actual audio, human listening, sample retention, mixed render and regression gate. [Task proof](../evidence/phase-3.md#task-63).

**Next task** 6.4, final dependency, configuration, reachability, freshness and canonical delta audits. [Task checklist](../tasks.md).

**Scope and approvals** Continue Phase 3, Sections 5–6, under the [approved Phase 3 scope and interfaces](../evidence/phase-3.md#approved-scope-and-interfaces). Keep the user’s checkpoint after each completed task. Start a new interface checkpoint only if the approach materially changes. The user offered to run extensive gates manually if appropriate.

**Test directory** `tests/35_improve-acoustic-boundary-recovery/`

**Build check** `npm run build`. [Approved selection](../evidence/phase-1.md#approved-scope-and-interfaces)

## Focused check for resumption

`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/{narration-progression.test.tsx,boundary-review-runtime.test.ts} tests/13_production-narration-timeline/narration-operator-workflow.test.tsx --maxWorkers=2`

This check passed 16 tests on the Section 6 resume. Task 6.1 also passed 119 tests in eight files with normal child-process permissions, one targeted FFprobe test, and real offline startup/permissions probes. [Executed verification](../evidence/phase-3.md#task-61). The Phase 3 gate is pending.

## Public surfaces and carried decisions

- Narration uses typed current timing and pacing issues to select approval, audio, timing, pronunciation, and timeline recovery. The `alignmentRecovery` hint selects the existing cache-only timing action for a validated old numeric-bound alignment. Stale exports and saved listening history remain separate from a verified successor. A coherent omitted-pause successor can advance to the existing single combined Render/Outputs inspection. [Task 5.4 proof](../evidence/phase-3.md#task-54).

- A review save or revoke acknowledges its exact project, boundary, binding, decision and revision independently of one abortable Narration preview read. The saved action acquires no timeline or package authority. Older GET or mutation revisions and obsolete project/source/preview responses cannot replace current state. A reread of a saved current decision can offer explicit generation for its omitted pause. Package guidance stays gated until the applicable successor is verified. [Task 5.3 proof](../evidence/phase-3.md#task-53).

- `ShellNarrationStageDto.pacing.boundaryOutcomes` projects source-bound schema-5 measurements from current ready timelines. Omitted outcomes expose the exact reason and zero added silence. Automatic/reviewed outcomes expose native verified natural silence and actual inserted duration. `lastExportedAt` reports recorded source export history separately. `ProductionTimelineIssue` and `ShellNarrationIssueDto` carry precise boundary and diagnostic metadata through existing routes. The Narration tab deduplicates by diagnostic identity across action, stage and preview data. The 489 ms observation remains diagnostic. [Task 5.2 proof](../evidence/phase-3.md#task-52).

- `ShellNarrationStageDto.pacing.reviewTransitions` projects boundary ID, source binding hash and both word owners from schema-5 reviewed outcomes and `review-unconfirmed` omissions. `readStage` uses existing timeline readiness. The mounted Narration panel fetches candidates and playback only when the operator opens review. It uses the existing `BoundaryReviewClient`, verifies returned identities, and owns cancellation and object URL cleanup. [Stage contract](../../../../src/shared/shell-contracts.ts) · [Projection](../../../../src/narration/narration-subtitle-service.ts) · [Mounted panel](../../../../src/frontend/boundary-review-panel.tsx)
- Use `pacing.boundaries[].recovery` for exact outcome, target and binding. Runtime pacing is 5/5, evidence 4/5, worker measurements 2/3, review history 2, and current reconciliation 3/4 under `boundary-recovery-v2`. Keep legacy readers and current-timing recovery. For verified/reviewed top-up, account separately for preserved editorial duration, verified natural silence and added frames. Omission inserts zero frames and keeps original audio and visual-only midpoint switching. Explicit editorial placement without safe authority still returns `invalid-span-order` with the span and scene IDs. [V2 outcomes](../evidence/recovery-contracts-v2.md#omission-and-pacing-discriminants) · [Timing decision](../evidence/task-44-strict-compatibility-plan.md#approved-decision--2026-11-10) · [Accounting decision](../evidence/task-44-editorial-accounting-plan.md) · [Placement proof](../evidence/phase-2.md#task-45-runtime-verification)
- Automatic verification has priority. Listening supplies missing model speech-edge evidence for an eligible candidate. Keep native, source, crop, order and coverage guards. `previewId` selects one WAV and `previewPairId` binds confirmation to both. Save/revoke returns exact identity and activates no successor. The 489 ms observation established no automatic cut. The operator heard the exact original and proposed pair, authorized the review on the disposable copy, and the produced excerpt matched that preview. [Task 6.3 proof](../evidence/phase-3.md#task-63). [Preview contract](../evidence/boundary-preview-contract.md) · [Persistence contract](../evidence/boundary-review-persistence-plan.md) · [Feasibility evidence](../evidence/feasibility-report.md)
- Readiness stays read-only with 60-second inspection and five-second discovery budgets. Fresh passes, final barriers and independent launch checks cover actual source bytes and consumed review authority. Keep mapped caption and visual clocks independent of source audio ranges. Preserve immutable frozen packages. [Phase 2 public surface and integration audit](../evidence/phase-2.md#phase-2-public-surface-and-integration-audit)

## Required context

- Read the [tasks](../tasks.md), [proposal](../proposal.md), [design](../design.md), [recovery policy revision](../recovery-policy-revision.md), and both complete change specs for [Narration and shell](../specs/local-frontend-backend-shell/spec.md) and [production timeline](../specs/production-timeline/spec.md), plus their [canonical shell](../../../specs/local-frontend-backend-shell/spec.md) and [canonical timeline](../../../specs/production-timeline/spec.md) counterparts.
- Read the [approved Phase 3 interface checkpoint](../evidence/phase-3.md#approved-scope-and-interfaces), [Phase 2 surface and dependency audit](../evidence/phase-2.md#phase-2-public-surface-and-integration-audit), [Task 6.1 setup proof](../evidence/phase-3.md#task-61), and Section 5 proofs for [save/currentness](../evidence/phase-3.md#task-53) and [prerequisite recovery](../evidence/phase-3.md#task-54).
- Before dependent work in 6.2–6.4, read the referenced preview/persistence contracts and [historical contracts](../evidence/recovery-contracts.md) sections History and storage authority and Portable validation boundary under the revised policy. For currentness and runtime use the [4.4 proof](../evidence/phase-2.md#task-44-completion) and [4.3 proof](../evidence/phase-2.md#task-43-completion). For actual audio use the [feasibility report](../evidence/feasibility-report.md), [measurements](../evidence/task-35-primary-measurements.json), and [evaluated policy](../evidence/contextual-policy.md) with [policy data](../evidence/contextual-policy.json).

## Integration state

The [project index](../../../../planning/integration-ledger.md) and [archive](../../../../planning/integration-ledger-closed.md) resolve 64 IDs, 58 Closed, 3 Deferred and 3 In progress. The [change ledger](../integration-ledger.md) has 2 Closed, 3 In progress and 1 Open. The five reciprocal links agree. ICL-4/PIL-48 retains final closure in 6.4. ICL-3/PIL-47 is Closed on the [executed setup proof](../evidence/phase-3.md#task-61). ICL-5/PIL-49 is Closed on the [executed corrected-caption render proof](../evidence/phase-3.md#task-62). ICL-1/2 and PIL-45/46 retain final closure in 6.4. ICL-6 owns 6.4 canonical closure. Project deferrals concern unrelated handoff, screenshot and video scope. No declared blocking change or new configuration.

The mounted tests and the successful mixed-outcome render use controlled measurements and simulated listening events. The actual-audio acceptance and human listening provenance are verified in [Task 6.3](../evidence/phase-3.md#task-63). The [prior Task 6.3 checkpoint](../evidence/phase-3.md#superseded-handoff-before-phase-3-task-63-completion) is preserved. Earlier checkpoints after [task 5.1](../evidence/phase-3.md#superseded-handoff-after-phase-3-task-51), [task 5.2](../evidence/phase-3.md#superseded-handoff-after-phase-3-task-52), and [task 5.3](../evidence/phase-3.md#superseded-handoff-after-phase-3-task-53) are preserved in Phase 3 evidence. The [Section 5 handoff](../evidence/phase-3.md#superseded-handoff-after-phase-3-section-5) and the prior completed-phase handoff are preserved. The latter is under [Phase 2 evidence](../evidence/phase-2.md#superseded-handoff-after-phase-2-task-45).

**Resume** In a fresh session on the existing branch and working tree, run `$openspec-apply-change improve-acoustic-boundary-recovery`.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:3 -->
