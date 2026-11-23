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
