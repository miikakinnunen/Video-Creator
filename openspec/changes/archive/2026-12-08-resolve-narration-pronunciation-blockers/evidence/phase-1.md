# Phase 1 evidence

## Approved scope and interfaces

The operator approved the recorded two-phase plan and Phase 1 interface sketch. Phase 1 covers sections 1–2 (six tasks), with tests in `tests/37_resolve-narration-pronunciation-blockers/`. The build check will be resolved at the phase gate.

- The existing set request adds `reviewedWording` with `kind: "as-written"` or `kind: "spoken"` (required `text` for `spoken`). The choices use the existing server-owned expression/source binding and document revision. Typed stale and domain failures use the existing results. Reviewed records and speech plans use new persisted versions, and unchanged legacy records retain their original semantics and identities.
- One source-bound wording validator serves save, replay, and preflight. The source map retains the approved range, exact provider wording, and decision identity. Full and segment generation reuse the injected source reader, synthesis provider, and atomic activation transaction.
- Existing commands, typed HTTP/client methods, and the mounted Narration panel expose the new choices. Readiness follows generation preflight. The operator starts generation explicitly.
- The project index is `planning/integration-ledger.md`, with 65 Closed, 3 Deferred and 3 Open at startup. ICL-1/PIL-69 owns Narration reachability, ICL-2/PIL-70 owns synthesis and measured publication, and ICL-3/PIL-71 owns production freshness and evidence. The three reciprocal links resolve. No unshipped blocking changes are declared. Task 4.1 owns configured runtime acceptance.

## Task 1.1

Fixture preparation and verification. This task adds no runtime behavior, so RED applies to the consuming behavior in task 1.2. An inaccurate characterization would fail the public `composeNumericSpeechPlan` assertions for exact blocked spans, missing partial plan, and distinct occurrence IDs.

`npm test -- tests/37_resolve-narration-pronunciation-blockers/preflight-fixtures.test.ts` exited 0 (1 file, 4 tests). The fixtures cover the verb, rejected date, bundled mission numbers and repeated verb. The shared input data also specifies value, order, qualifier, sign, unit, month/day, digit sequence and negation changes for task 1.2 and spoken, digit and wrong-value recognition for task 3.1. These input data do not establish validation or reconciliation behavior until those tasks exercise it.

Public surfaces changed: none. Ledger delta: none. Task 1.2 owns the first decision-service behavior for ICL-1/PIL-69 and task 1.3 owns plan composition for ICL-2/PIL-70.

## Task 1.2

Behavior, with boundary implementation at `createNumericSpeechService`. Given a current rejected occurrence, an eligible reviewed choice persists with exact spoken text and source identity. Given a changed meaning, ineligible range, obsolete revision or changed approval, the mutation returns typed recovery and keeps history intact. Revocation and restart retain the recorded events. Existing decisions retain v1 semantics when a reviewed v2 decision is added.

- RED: `npm test -- tests/37_resolve-narration-pronunciation-blockers/reviewed-decisions.test.ts` exited 1 (19 failures). The public setter rejected the new request shape instead of saving eligible choices or issuing expression-specific guidance; it also accepted a mixed legacy/new request into the legacy branch.
- GREEN: `npm test -- tests/37_resolve-narration-pronunciation-blockers tests/32_resolve-numeric-acoustic-references/numeric-choice-persistence.test.ts` exited 0 (3 files, 64 tests). The reviewed-decision suite covers verified eligibility and exact saved text for the verb, two numbers, and date; nine changes to protected meaning; unresolved or inapplicable ranges; shape/bounds and existing-audio restrictions; occurrence/revision/approval/revocation/restart checks; and mixed-version history. The legacy persistence suite covers original choices and retrospective evidence.
- `npm run build` exited 0.

Public surfaces: `ReviewedWording`, `validateReviewedWording`, `NumericPronunciationSetInput`, `NumericPronunciationDecision`, `NumericSpeechReadState`, and `NumericSpeechPlanChoice`. ICL-1/PIL-69 moved to In progress. Task 1.3 consumes the new intent in synthesis plans, task 2.1 wires normal startup and transport, tasks 2.2–2.3 cover Narration, and task 4.1 owns live acceptance.

## Task 1.3

Behavior, with boundary implementation at `createNarrationSubtitleService`. A current reviewed choice supplies the exact provider request and mapped display/spoken range. An unresolved requested segment blocks the entire batch before provider construction. A changed choice stales its segment, and failed publication preserves prior current metadata, registrations and audio.

- RED: `npm test -- tests/37_resolve-narration-pronunciation-blockers/reviewed-synthesis.test.ts` exited 1 (3 failures). Generation treated reviewed choices as invalid legacy choices, blocking reviewed segments even when all other prerequisites passed.
- GREEN: `npm test -- tests/37_resolve-narration-pronunciation-blockers tests/32_resolve-numeric-acoustic-references/{numeric-plan,numeric-choice-persistence,narration-preflight,narration-activation,narration-authority-readiness}.test.ts` exited 0 (8 files, 188 tests). The reviewed-synthesis tests use the real revisioned service, workspace registration, and narrator with controlled provider and probe boundaries. They prove blocked full preflight with independent reviewed segment progress, exact full requests with surrounding normal numeric speech, v2 displayed/spoken ranges and decision identity, independently hashed stored audio with validated playback metadata, no provider work on save, scoped staleness, rejected publication with active metadata and manifest byte restoration, and explicit successor activation with historical audio preserved. The existing suites cover unchanged plan semantics, source/choice changes during publication, malformed provider outputs, and historical compatibility.
- `npm run build` exited 0. `git diff --check` exited 0.

Public surfaces: `NumericSpeechSourceMap` adds a `selectionReason: "reviewed"` variant with `reviewedWording` and required decision identity. `NumericSpeechPlan` and `NumericAudioSpeechPlan` use v2 for reviewed ranges and v1 otherwise. Currentness replay reconstructs exact choices and validates the audio/provenance relationship. No new external dependency was introduced. Existing provider selection and independent media validation reuse the FFprobe diagnostics and setup guidance in `docs/narration-runtime.md`. Actual model/tool acceptance remains task 4.1. ICL-2/PIL-70 moved to In progress. Tasks 3.1 and 3.3 own measured publication and cached/restart consumption.

## Task 2.1

The operator chose to continue Section 2 in the same session at the verified Section 1 boundary. Behavior, with runtime capability at default shell startup, its registered HTTP routes/typed client, and the scriptable command. Before narration exists, unresolved requested ranges surface in stage guidance. Saving only one of two leaves review active. Saving the final choice enables explicit generation, revoking restores the blocker, and restart restores the same decision state. Reads and mutations make zero provider factory, synthesis or alignment calls.

- RED: `npm test -- tests/37_resolve-narration-pronunciation-blockers/reviewed-runtime.test.ts` exited 1 after the fixture's approved storyboard narration was made consistent with its test script. The default stage returned `generate-audio` while both unresolved phrases should direct `review-numeric-speech`.
- GREEN: `npm test -- tests/37_resolve-narration-pronunciation-blockers/reviewed-runtime.test.ts tests/32_resolve-numeric-acoustic-references/{numeric-operations,narration-preflight,narration-authority-readiness}.test.ts` passed 30 checks including the new runtime test, with one environment failure (`listen EPERM` on `127.0.0.1`). The new test exercises real runtime construction and storage in a disposable workspace, typed client over registered Fastify HTTP injection, before-audio stage/readiness, both saves, stale HTTP 409, revoke, command save, and restart. The exact local-socket correction, `npm test -- tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts -t 'serves typed operations over a real loopback socket'` with loopback permission, exited 0 (1 passed). `npm run build` exited 0.

Public surfaces: the package exports `ReviewedWording`. The existing numeric speech POST accepts `reviewedWording`. Preview and readiness expose the same preflight issues as generation. ICL-1/PIL-69 remains In progress for tasks 2.2–2.3 and 4.1. Default startup already injects the shared service, and the change adds no configuration dependency.

## Task 2.2

Behavior, with runtime capability at the mounted Narration pronunciation panel. An eligible rejected range with zero interpretation options offers both wording actions, highlights the exact occurrence in context, previews the submitted wording, saves and revokes, and recovers from stale responses. Existing numeric interpretation, recording-confirmation and editorial recovery controls remain reachable.

- RED: `npm test -- tests/37_resolve-narration-pronunciation-blockers/reviewed-controls.test.tsx` exited 1 (2 failures). The mounted panel had no reviewed wording options and disabled save for the eligible range.
- GREEN: `npm test -- tests/37_resolve-narration-pronunciation-blockers/reviewed-controls.test.tsx tests/32_resolve-numeric-acoustic-references/numeric-controls.test.tsx` exited 0 (2 files, 23 tests). New cases check exact source/preview, bound save/revoke, obsolete source cancellation, stale revision, and reload. The legacy suite checks the previous controls and play/listen confirmation.
- Browser: `npm run test:e2e -- tests/37_resolve-narration-pronunciation-blockers/reviewed-narration.playwright.ts` exited 0 (1 Chrome test) with loopback permission. The initial browser run timed out before project navigation. The panel loaded a runtime value through the Node-backed numeric parser. A type-only import and browser-local input limit restored startup. At 390 px the Chrome test uses arrow/Enter keys for the radios and actions, verifies no document overflow, exact preview and save/revoke, and records zero model calls. `npm run build` exited 0 following a correction to the test result type.

Public surfaces: the mounted panel uses the read response's `reviewedWording.asWritten` and existing action/reload workflow. ICL-1/PIL-69 remains In progress for mounted generation progression (2.3) and integrated acceptance (4.1).

## Task 2.3

Behavior, with runtime capability at the mounted Narration tab and default preview, timing, and caption diagnostic audio routes. A reviewed segment can be generated explicitly while another pronunciation blocks the full batch. After reload and the final review the full action is enabled. Changing a recorded choice guides the operator to segment regeneration. A measured mismatch shows approved, submitted and observed wording, provides the bounded original WAV when supported, and keeps exports blocked.

- RED: `npm run test:e2e -- tests/37_resolve-narration-pronunciation-blockers/reviewed-narration.playwright.ts -g 'generates a reviewed segment'` exited 1. Before audio, the tab lacked both scoped segment actions. `npm test -- tests/37_resolve-narration-pronunciation-blockers/reviewed-runtime.test.ts -t 'reports the recorded plan'` exited 1 because the numeric diagnostic omitted expected wording, measured conflict text and a bounded preview.
- GREEN: `npm run test:e2e -- tests/37_resolve-narration-pronunciation-blockers/reviewed-narration.playwright.ts` exited 0 (2 Chrome tests) with loopback permission. Proof includes initial blocked full and unresolved segment actions, explicit generation of the independently reviewed segment, browser and service reload, both saved variants, explicit full generation, exact single-segment successor after a changed choice, and measured conflict details with bounded playback and exports disabled. The fixture drains pending requests before workspace cleanup. Chrome also exposed a save racing the stage refresh after synthesis. The Narration panel now disables mutations until the current stage reread settles.
- `npm test -- tests/37_resolve-narration-pronunciation-blockers tests/32_resolve-numeric-acoustic-references/{numeric-controls,numeric-issue-recovery,narration-authority-readiness,candidate-policy}.test.* tests/31_reconcile-anchored-caption-spans/span-operator.test.tsx tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx` exited 0 (11 files, 109 tests). The default HTTP mismatch checks `point` approved, `Point` expected and `bright` observed, reads a bounded RIFF clip, and receives 409 from the existing wording-acceptance endpoint. After the stage refresh guard, `npm test -- tests/37_resolve-narration-pronunciation-blockers/reviewed-controls.test.tsx tests/32_resolve-numeric-acoustic-references/numeric-controls.test.tsx tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx` exited 0 (3 files, 48 tests).
- `npm run build`, `git diff --check`, and `openspec validate resolve-narration-pronunciation-blockers --strict` exited 0.

Public surfaces: stage DTOs expose unrecorded approved segments as pending. `NumericSpeechIssueDetails.expectedSpokenText` is diagnostic text from current recorded intent, and `synthesisRecovery: "regenerate-segment"` routes the operator to the affected segment when a current successor can be synthesized. The original conflict preview path retains its evidence checks. ICL-1/PIL-69 remains In progress for configured provider and alignment acceptance (4.1). ICL-2/PIL-70 remains In progress for shared measured reconciliation/export (3.1, 3.3, 4.1). ICL-3/PIL-71 remains Open for production freshness and acoustic evidence (3.2–3.3).

## Pending Phase 1 gate

- Status: superseded by the passing [Phase 1 gate](#phase-gate). The earlier full-suite failures and their focused investigations are retained below.
- Change and branch: `resolve-narration-pronunciation-blockers`. Workspace: `/home/miika/GitHub/video_creator`. HEAD: `9f80751a0a8a1cd66d7a79efce3c7d7ad61715e1`.
- Worktree SHA-256: `0e42a219a056a76e43244d404760d793cc3d63f184cc12cf636373353abc5584`. Hash sorted, unique paths from NUL-delimited `git diff HEAD --name-only -z` and `git ls-files --others --exclude-standard -z`, excluding this evidence file. The outer hash receives each raw path, one NUL byte, and the binary SHA-256 of content prefixed with `F` for files, `L` plus link target for symlinks, or just `D` for deleted paths.
- Run `npm test`. If that succeeds, run `npm run build`. No feature flags are required. Use the normal local environment with loopback access and the repository's existing dependencies. Report both outcomes and counts if available.
- Resume at the Phase 1 gate. Confirm workspace identity and results, then audit dependencies, integration records and public surfaces before writing the completed-phase handoff. Phase 2 starts after that verified boundary.

## Full-suite failure diagnosis

The operator reported that `npm test` failed across 8 files and 10 tests. Vitest's cache marked 8 existing files failed, plus 2 stale entries for removed files. An agent-run focused reproduction on `resolve-narration-pronunciation-blockers` used one worker and reproduced exactly 8 failing files and 10 failing tests, with 29 passing tests. Workspace HEAD remains `9f80751a0a8a1cd66d7a79efce3c7d7ad61715e1`.

Focused command: `npm test -- --maxWorkers=1 tests/13_production-narration-timeline/{sample-project-migration,sample-narration-runtime,sample-production-timeline}.test.ts tests/14_structured-visual-asset-materialization/sample-project-materialization.test.ts tests/18_surface-production-workflow-and-quality/{representative-sample-profile,representative-sample-contract}.test.ts tests/22_repair-workflow-progression-and-source-curation/{review-flag,workflow-reconciliation}.frontend.test.tsx`. Exit 1. The raw output is in `/tmp/video-creator-phase-1-failures.log`.

- Seven tests across six files depend on the absent `Projects/path-of-exile-2-return-of-the-ancients-content` and `Projects/path-of-exile-2-representative-sample` fixtures. The operator confirmed manually deleting the earlier sample projects. The tests fail on missing project/asset files or registry reload. Files: `sample-project-migration.test.ts`, `sample-narration-runtime.test.ts`, `sample-production-timeline.test.ts`, `sample-project-materialization.test.ts`, `representative-sample-profile.test.ts`, and `representative-sample-contract.test.ts`.
- Three tests across `review-flag.frontend.test.tsx` and `workflow-reconciliation.frontend.test.tsx` expect flag-specific Script field labels (`Resolution notes for retry`, `Resolution notes for flag-1`, and `Resolution notes for concern`). The Script review form renders `Resolution notes` in the pre-existing working-tree changes to `src/frontend/App.tsx`. Those changes were present before Phase 1 and are outside the narration change.

The focused failures had missing-files and missing-label diagnostics. None reproduced as timeouts. The gate remains pending a passing full suite and build on the intended workspace.

## Targeted rerun after test maintenance

At the operator's request, seven checks requiring deleted sample projects moved into `tests/local-project-samples/` for the opt-in `npm run test:project-samples` command. Discovery confirms seven project-dependent cases in the opt-in configuration and seven portable sample-profile cases in the default configuration, with the local sample folder excluded by default.

`npm test -- --maxWorkers=1 tests/22_repair-workflow-progression-and-source-curation/{review-flag,workflow-reconciliation}.frontend.test.tsx -t 'failed resolution keeps|resolving one flag on script|refreshes flag readiness'` exited 0 (3 passed in 2 files, 22 unselected). The tests now locate the notes field inside the relevant review flag. The operator requested only the three targeted cases, so the full-suite and gate-build results are pending.

## Second full-suite failure diagnosis

The operator reported four tests failing on a fresh full run. Before any focused rerun, Vitest's file cache listed four failures with existing paths. It retained file duration and status but no individual test names, assertion details or stack traces. The worktree fingerprint still matched the post-maintenance gate candidate above.

- `tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx`
- `tests/29_add-natural-scene-pauses/reconciliation-runtime.test.ts`
- `tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx`
- `tests/31_reconcile-anchored-caption-spans/span-operator.test.tsx`

`npm test -- --maxWorkers=1 tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx tests/29_add-natural-scene-pauses/reconciliation-runtime.test.ts tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx tests/31_reconcile-anchored-caption-spans/span-operator.test.tsx` exited 0 (4 files, 9 tests). The same command with `--maxWorkers=2` also exited 0 (4 files, 9 tests). Logs are `/tmp/video-creator-phase-1-four-failures.log` and `/tmp/video-creator-phase-1-four-failures-two-workers.log`. The earlier errors did not reproduce. The cause remains unconfirmed without original assertions or trace output. Focused success does not satisfy the full-suite gate.

## Phase gate

- The operator reported `npm test -- --maxWorkers=4` passed. The pre-correction worktree fingerprint matched the gate candidate above. The Vitest cache contained zero failed entries for current files. The operator did not provide suite counts.
- The operator's `npm run build` reported four TS2769 errors from passing an unsupported `exact` option to role queries in two Script test files. Removed only that flag. The installed query implementation ignores it and already compares a string name by equality, so the change has no effect on application code or test matching. Re-ran the two affected files using `npm test -- --maxWorkers=1 tests/22_repair-workflow-progression-and-source-curation/{review-flag,workflow-reconciliation}.frontend.test.tsx` (2 files, 25 tests passed). The corrected input fingerprint before writing the handoff is `f23465b2becb0699c2f936a7c61f727d3be3364e69e34203d36e170caa7c93c0`.
- Agent-run `npm run build`, `git diff --check`, and `openspec validate resolve-narration-pronunciation-blockers --strict` exited 0. Branch `resolve-narration-pronunciation-blockers`, HEAD `9f80751a0a8a1cd66d7a79efce3c7d7ad61715e1`, Phase 1 tasks 1.1–2.3 checked (6/11 overall).
- [Tasks 1.1–1.3](#task-11) verify occurrence fixtures, saved choices, exact requests and atomic activation. [Tasks 2.1–2.3](#task-21) verify default startup, typed command/HTTP, Chrome controls, gated explicit generation and actionable playback on supported mismatches. Task 4.1 retains live model acceptance.

### Phase 1 public contracts

- [`ReviewedWording`](../../../../src/shared/numeric-speech.ts#L58) is `{ kind: "as-written" }` or `{ kind: "spoken", text: string }`. It is exclusive with legacy reading, interpretation and listening-confirmation fields and applies only to `mode: "new-synthesis"`. Eligible occurrences expose `reviewedWording.asWritten`. The validator's eligible profiles are a lone lexical decimal marker, a valid month/day without a year, or unambiguous ordered numeric constituents joined by `and`. Saved custom text is bounded to 512 UTF-16 code units and checked using the supported English surface grammar. Keep the original display range and text immutable.
- [`NumericSpeechService`](../../../../src/narration/numeric-speech-service.ts#L20) persists to `artifacts/narration/numeric-speech.json`. Document/event versions are `1` and `2`. Legacy writes retain v1 event semantics, reviewed sets and their revocations use v2, and a document containing v2 events stays v2. Actions are `set` and `revoke`, and modes are `new-synthesis` and `existing-audio`. Project, script approval/hash, segment, expression/range and expected revision are rechecked before commit. Reads report `ready` or `blocked`. Decision states are `saved`, `stale` or `revoked`. Mutations report `saved`, `revoked` or `blocked`. `nextAction` remains `regenerate-audio` or `refresh-cached-captions`. Blocked reasons are `invalid-request`, `not-found`, `conflict`, `unavailable` and `domain`.
- [`NumericSpeechSourceMap`](../../../../src/narration/numeric-speech-plan.ts#L69) retains `selectionReason` values `default`, `selected`, `custom`, and `reviewed`. A reviewed entry has `reviewedWording`, required `choice` with `choiceId` and `revision`, `expressionId`, exact `displayRange` and `spokenRange`, and `spokenText`. Its numeric `meaning`, `readingId` and `interpretation` are absent. `NumericSpeechPlan` and [`NumericAudioSpeechPlan`](../../../../src/narration/numeric-speech-current.ts#L10) use v2 for reviewed ranges and v1 otherwise, with policy `english-numeric-speech-v1`. Plan result is `resolved` or `blocked`. Validate the exact provider request, current source, verified audio hash and provider metadata through the common replay before consuming the mapping. Retain v1 plans without reinterpretation.
- [`registerNumericSpeechRoutes`](../../../../src/backend/numeric-speech-routes.ts#L10) exposes GET, POST and DELETE `/api/projects/:projectId/narration/numeric-speech` and GET on its `/preview` child. The scriptable operations are `read`, `set`, `revoke` and `preview`. Default startup injects one `createNumericSpeechRuntime` into both narration and the numeric routes. GET `/api/projects/:projectId/narration/preview` and existing readiness use the same preflight as generation for unrecorded segments. Narration uses `generate-audio`, `review-numeric-speech` and `review-caption-failure` as applicable and can generate a reviewed segment while a different one blocks the full batch.
- [`NumericSpeechIssueDetails`](../../../../src/shared/numeric-speech-issues.ts#L4) adds optional `expectedSpokenText` and `synthesisRecovery`, currently only `regenerate-segment`. Existing issue codes are `numeric-pronunciation-required`, `numeric-expression-unsupported`, `numeric-semantic-conflict`, `numeric-choice-stale`, `numeric-preview-unavailable`, `numeric-runtime-unavailable` and `numeric-storage-failed`. Expected speech is a diagnostic property of the verified plan, while observed wording, times and audio preview must derive from original measured words. The bounded playback path addresses current conflict evidence by server-generated preview ID and continues to block wording acceptance over a reviewed mismatch. Acquisition of a saved synthesis choice alone grants no caption, cut, or package authority.

### Phase 1 integration audit

- The project index contains 65 Closed, 3 Deferred, 2 In progress and 1 Open. All three change-local records resolve to their active project peers and reciprocal anchors. ICL-1/PIL-69 remains In progress for configured model acceptance (4.1). ICL-2/PIL-70 remains In progress for positive measured correspondence, cached refresh, export and live provider acceptance (3.1, 3.3, 4.1). ICL-3/PIL-71 remains Open for the shared production reference and independent acoustic/package freshness (3.2–3.3). The unrelated project deferrals do not gate this change.
- No unshipped blocking change is declared. Current numeric pronunciation, existing-audio confirmation, narration preflight and provider binding, original recognition, and timeline/package contracts remain reachable or have the exact owners above. Shipped records PIL-54, PIL-55, PIL-57, PIL-58 and PIL-59 remain indexed in the archive and supply the existing baseline.
- No product configuration surface was added. Default startup uses the existing Kokoro, faster-whisper, FFprobe, acoustic worker and workspace storage. The production media validation returns typed recovery for invalid provider output or unavailable verification. Existing setup and recovery are documented under [runtime setup and numeric first-use checks](../../../../docs/narration-runtime.md#numeric-speech-first-use-checks). FFprobe 4.4.2 is present. Task 4.1 verifies installed models on the intended operator workflow. The separate opt-in sample test command documents its project paths and FFprobe requirement in [its test directory](../../../../tests/local-project-samples/README.md).
- Phase 1 follows the approved design for occurrence scope, currentness, explicit generation and verified activation. The stage additionally exposes pending approved sections before the first recording to enable scoped generation, and disables review mutations until post-action projection refresh settles. Positive reviewed-range recognition, digit counterparts and timeline evidence remain Phase 2 work. Existing manual preview and review paths retain prior semantics.

## Superseded Phase 1 handoff after final verification

Historical Phase 1 section-boundary handoff.

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
### Phase 1 handoff — Sections 1–2 complete

**Change, schema, branch** `resolve-narration-pronunciation-blockers` · `spec-driven` · `resolve-narration-pronunciation-blockers`

**Progress** 6/11 tasks overall · 6/6 in Phase 1

**Gate** Operator full-suite pass with four workers, 25 affected tests passed after a test-only type correction, and agent build and strict OpenSpec validation passed. [Commands and results](phase-1.md#phase-gate)

**Build check** `npm run build`

**Test directory** `tests/37_resolve-narration-pronunciation-blockers/`

**Decisions carried forward**

- `ReviewedWording` is `as-written` or `spoken` with exact submitted text. Decisions bind a single current approved occurrence, use fresh revision and binding checks, and keep historical v1 decisions readable.
- A v2 audio-bound plan retains exact provider text, the approved and spoken ranges, and the decision identity. Replay validates the plan, source, provider and audio identity. `selectionReason: "reviewed"` identifies reviewed entries and has no legacy `NumericMeaning` field.
- Stage diagnostics can report expected spoken text, and a verified current conflict can expose bounded original WAV playback. The existing diagnostic review route rejects caption acceptance for a reviewed mismatch. The pending/stale state for one segment remains separate from the generation readiness of other segments.

**Patterns established**

- A saved decision supplies expected synthesis wording. The measured source supplies observed wording and timing. Phase 2 must preserve complete, unique measured support, and acoustic cuts still require independent evidence.
- Keep approved display, raw recognition and historical artifacts immutable. Currentness changes on explicit choice/source/audio changes and flows through the existing pipeline. Changes to trusted evidence require the ordinary regeneration or refresh action.

**Approved contracts** Read the complete discriminants, exact fields and source paths in [Phase 1 public contracts](phase-1.md#phase-1-public-contracts).

**Design divergence** The phase matches the approved pronunciation contract. Pending approved segment rows and a post-action refresh guard implement its scoped generation and concurrency requirements. The separately requested test maintenance moved only project-dependent checks to the opt-in sample suite.

**Next phase** Sections 3–4 cover timing, captions, production reference validation, end-to-end verification and instructions. Next is task 3.1, which binds current reviewed plans to original measured correspondence, persisted replay and cached refresh, then publishes approved wording in rich JSON, SRT and VTT.

**Focused regression checks for Phase 2**

- `npm test -- tests/37_resolve-narration-pronunciation-blockers` covers captured phrases, protected meaning, exact occurrence, v2 decision/plan and controlled runtime behavior.
- `npm test -- tests/32_resolve-numeric-acoustic-references/{numeric-caption-publication,numeric-correspondence,reference-groups,numeric-cache}.test.ts` covers shared caption/reference handling and reusable measured evidence.

**Required context**

- [Phase plan and Phase 2 tasks](../tasks.md) define exact scope and next task.
- [Design](../design.md) defines one generation-to-publication plan, immutable raw recognition, version compatibility and independent acoustic evidence.
- [Numeric normalization](../specs/numeric-speech-normalization/spec.md), [narration and subtitle pipeline](../specs/narration-subtitle-pipeline/spec.md), [production timeline](../specs/production-timeline/spec.md) and [local shell](../specs/local-frontend-backend-shell/spec.md) specify independent measurement, publication, freshness and operator diagnostics.
- [Phase 1 public contracts](phase-1.md#phase-1-public-contracts) give exact persisted and wire contracts consumed by Phase 2.

**Supporting evidence**

- [Reviewed decision proof](phase-1.md#task-12) covers validation, source/range and revision binding, restart, revocation and legacy compatibility.
- [Audio activation proof](phase-1.md#task-13) covers exact submitted text, full and scoped preflight, verified audio and rollback.
- [Default runtime and stage proof](phase-1.md#task-23) covers mounted generation after reload, stale segment recovery and measured mismatch playback with controlled external boundaries.
- [Passing gate and integration audit](phase-1.md#phase-gate) establish the tested branch, build, and current obligation ownership.

**Integration closure** Project counts are 65 Closed, 3 Deferred, 2 In progress and 1 Open. ICL-1/PIL-69 remains In progress for configured model acceptance (4.1). ICL-2/PIL-70 remains In progress for measured captions, cached refresh, export and live provider acceptance (3.1, 3.3, 4.1). ICL-3/PIL-71 remains Open for production freshness and acoustic evidence (3.2–3.3). The three project deferrals do not gate Phase 2. [Change ledger](../integration-ledger.md) · [Gate audit](phase-1.md#phase-1-integration-audit)

**Original resume instruction** Start a fresh session with `$openspec-apply-change resolve-narration-pronunciation-blockers`.
<!-- END-HISTORICAL-PHASE-HANDOFF:1 -->
