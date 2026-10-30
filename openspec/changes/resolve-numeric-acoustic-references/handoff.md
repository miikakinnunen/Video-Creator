<!-- PHASE-HANDOFF:2 -->
# Phase 2 Handoff — Sections 3–4 complete

**Change/schema/branch:** `resolve-numeric-acoustic-references` / `spec-driven` /
`resolve-numeric-acoustic-references`.
**Trigger:** Explicit user request for the normal fresh-session handoff to Phase 3,
Section 5. [Request and preservation](evidence/phase-2.md#requested-completed-phase-handoff).
**Progress:** **24/30 overall** · Phase 2 **13/13 complete** · Phase 3 **0/6**.
**Boundary:** Sections 3–4 complete. Task **3.3** was deliberately deferred until
Section 4 finished; it is now verified and checked. This is a completed-phase
handoff, superseding the old incomplete after-4.4 checkpoint.
**Last completed task:** **3.3 — Phase 2 focused/full regression, build and audits**.
**Next phase:** **Phase 3 — Real-runtime acceptance and closure**, **Section 5 —
End-to-end proof and closure**, six pending tasks.
**Next task:** **5.1 — exercise numeric fixtures through normal startup/commands/
HTTP/client, source refresh/export, pacing, restart, package preparation and render
preflight; prove unsupported/stale decisions block and preserved outputs are not
falsely current**.
**Build check:** `npm run build` — PASS (`tsc --noEmit`), unchanged effective
phase/final command.
**Test directory:** `tests/32_resolve-numeric-acoustic-references/`.
**Gate:** PASS — **405 files / 2937 tests passed**, six existing opt-in files /
eight tests skipped; build, strict OpenSpec, integration/dependency/configuration
and public-surface/link audits pass. [Exact gate](evidence/phase-2.md#phase-gate).
**Workspace:** Current 4.7/3.3 task/evidence/ledger/audit/result changes and two
existing frontend test-fixture corrections are uncommitted. Preserve them. No
pending RED or partial Phase 3 implementation exists. Check git status on resume;
this workspace description is the handoff-time snapshot.

## Resume procedure

1. Resume **completed Phase 2 → new Phase 3**, Section 5, task **5.1**. Do not
   rerun or resume implementation of 4.7/3.3 just because their old handoffs exist
   in historical evidence. Cross-check current task boxes, contracts and gate
   claims against Required context, specific Supporting evidence and code.
2. Load the complete specs and current audit below. Reuse the Phase 2 contracts;
   present the normal **Phase 3 interface/readiness checkpoint before starting**.
   This handoff identifies the next phase; it is not approval of a new phase's
   interface approach or of a multi-task batch. Classify each task normally;
   discovered behavior defects require meaningful public RED before code changes.
3. **Ask after each completed task whether to continue and wait.** One task at a
   time. Write/replace handoffs when the user explicitly asks to stop; this
   completed-phase handoff was explicitly requested. [Preference](evidence/phase-2.md#continuation-and-handoff-clarification).
4. Use disposable `/tmp` workspaces and existing overrides. Preserve original
   operator project/editorial/script/WAV/raw timing and approved package bytes;
   copy before probes. Do not infer acceptance from fixture success. Task 5.2's
   six-WAV copy-only probe, 5.3 real-worker/listening/cut proof, 5.5 real provider
   provenance and 5.6 legacy listening/browser/package proof remain unexecuted.
5. Existing sandbox constraints matter: local socket/subprocess/tsx/Chrome checks
   may need escalation. Empty child stdout or an EPERM invocation is not a pass.
   Runtime harness import of `src/backend/start.ts` requires **NODE_ENV=test** to
   avoid auto-starting the normal fixed-port listener; own and close all resources.

## Decisions and patterns carried forward

The complete unions, exact values and mandatory sweep are in the **Required**
[Phase 2 public-contract audit](phase-2-public-contract-audit.md). Preserve them
when adding independent acceptance paths:

- One English parser/reading authority, policy `english-numeric-speech-v1`;
  occurrence IDs `numeric-expression-v1:<64 lowercase SHA-256 hex>` over complete
  original source/ranges. Equal numeric values do not share occurrence identity.
  Browser consumes server-produced options/types rather than a second grammar.
- Choice document schema 1 at `artifacts/narration/numeric-speech.json`; audio-bound
  plan schema 1, narration schema 3, numeric reconciliation schema 3/algorithm 4,
  acoustic schema 2/algorithm 3, pacing schema/algorithm 3. Legacy history remains
  readable under its recorded policy; do not fabricate TTS provenance.
- Default `src/backend/start.ts` constructs `createNumericSpeechRuntime` and
  injects narration, production timing and timeline; package/render upstream
  readers consume that graph. Standalone `render-package-visual-command.ts` also
  injects the reader. Do not introduce a new readiness shortcut without authority.
- Source reader uses current approved display, committed narration, registered
  original audio and reusable raw support via `prepareTimelineAcousticReferenceInputs`.
  It must not recurse through choice-dependent caption/timeline readiness or
  include service-owned choices as original source data. Keep narration activation
  stamps/leases/journals, commit-time source checks and immutable audio history.
- Registered original audio ID `narration-audio-<segmentId>`, type `narration-audio`,
  stage `narration_subtitles`, exact registered path. Registration hashes decoded
  UTF-8 contents; raw WAV identity hashes bytes. Validate these distinct contracts.
- Preflight the entire requested synthesis set before provider execution; provider
  receives exact spokenText, while approved segment/script/caption display stays
  unchanged. Independently inspect/hash staged audio and bind request/plan/provider/
  approval identities. Changed synthesis intent requires explicit regeneration;
  retrospective choices preserve WAVs and permit current-cache caption refresh.
- Empty numeric snapshots do not force nonnumeric text into algorithm 4. Preserve
  ordinary algorithm-3 behavior and original IDs/timing/confidence/outer support,
  complete indivisible numeric/replacement groups and recognition removals.
- All four public operations `read | set | revoke | preview` reach the real
  service/commands/HTTP/client/Narration. GET/POST/JSON-body DELETE use
  `/api/projects/:projectId/narration/numeric-speech`; GET `/preview` accepts only
  expressionId/binding. Read `ready | blocked`; mutation `saved | revoked | blocked`;
  nextAction `regenerate-audio | refresh-cached-captions`. Complete status/reason/
  issue/command sets and HTTP mapping are in the required audit.
- Set uses exact expected revision/occurrence/mode-specific binding and eligible
  reading/custom/interpretation. Existing audio additionally requires current
  preview and listening confirmation. Revoke uses the decision's **fresh
  revokeBinding**, not its expression set/preview binding. Save/revoke calls no
  model, changes no source input and never grants cut authority.
- Preview is contained current PCM16 WAV, mono/stereo 8–96 kHz; complete group ≤30 s,
  response ≤4 MiB, source ≤256 MiB, ≤4096 RIFF chunks. Server derives original
  support/native frames, returns no-store audio/wav with `x-numeric-preview`
  metadata, rechecks sources and handles cancellation. UI owns object URLs.
- App mounts pronunciation in ready and blocked Narration, keyed by project.
  Derived displayText/interpretationOptions retain exact occurrence identity.
  Preserve newer drafts, discard old project/read/action/preview replies, dispose
  stale playback and require current playback/confirmation. A cancelled mutation
  may already have committed: reload before retry. Hold writes disabled through
  accepted save/revoke workflow refresh; do not reintroduce that race.
- **Automatic historical candidate eligibility remains empty for every family.**
  Defaults/highest scores/manual wording choices do not waive independent model,
  crop/confidence/PCM or sample-preservation checks. General contextual cut review
  and calibration remain sibling-owned. No new model/provider/credential/env flag,
  hidden locale switch, network fallback or implicit download.
- Vitest default remains **30 s** in root/Node/frontend; explicit budgets remain.
  Preserve the two gate fixture fixes: caption `settled()` also awaits numeric
  reads; artifact-review's injected nonnumeric client supplies typed empty numeric
  state. Original assertions/status lists/timeouts/skips are unchanged.

**Design divergence:** approved bounded IDs and additive derived display/options
projection refine the planned contract. No other Phase 2 divergence; exact review
and version/transport decisions are recorded in the audit and interface approval.

## Required context

- Complete [task plan](tasks.md), [proposal](proposal.md), [design](design.md), and
  complete capability specs: [numeric](specs/numeric-speech-normalization/spec.md),
  [narration](specs/narration-subtitle-pipeline/spec.md),
  [timeline](specs/production-timeline/spec.md),
  [shell](specs/local-frontend-backend-shell/spec.md).
- Complete [Phase 2 public-contract/dependency/completion audit](phase-2-public-contract-audit.md),
  including full discriminants, expanded issue-code unions, literal registrations/
  versions, non-self-enforcing continuation rules, configuration and owners.
- [Phase 2 interface approval](evidence/phase-2.md#resume-audit-and-proposed-interface),
  [transport contract](contract-inventory.md#phase-2-transport-and-side-effect-contract),
  [approved derived projection](evidence/phase-2.md#task-43), and
  [task/handoff preference](evidence/phase-2.md#continuation-and-handoff-clarification).
- [Local ledger](integration-ledger.md), [planning dependency audit](planning-audit.md),
  [project index](../../../planning/integration-ledger.md), relevant full active
  PIL-45/48/49/54/55 blocks. [Archive](../../../planning/integration-ledger-closed.md)
  only for specifically relied-on historical evidence. Shared schema source:
  `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
- Consumed public/service/current-source contracts: `src/narration/numeric-speech-service.ts`,
  `numeric-speech-runtime.ts`, `numeric-speech-current.ts`, `numeric-speech-plan.ts`,
  `numeric-pronunciation-preview.ts`, narration activation and normal producer/
  timing readers; `src/timeline/numeric-reference-authority.ts`, acoustic reference/
  context/evidence and current timeline readers; `src/backend/start.ts`, numeric
  routes/server registration, numeric/public and standalone package commands;
  shared numeric/shell contracts, `src/frontend/api-client.ts`, panel and App.
- Existing operation/persistence/preview/control/authority/readiness/publication
  tests in `tests/32_resolve-numeric-acoustic-references/`; reuse public fixture
  boundaries. [Numeric guide](../../../docs/numeric-speech.md) and
  [runtime setup/recovery](../../../docs/narration-runtime.md).

## Supporting evidence and proof limits

- [Phase gate](evidence/phase-2.md#phase-gate): exact clean full/build/strict/audit
  commands, scenario coverage, honest completion levels and remaining owners.
- [3.3 investigation](evidence/phase-2.md#task-33): initial focused/full failures,
  exact two fixture corrections and passing focused selection. No pending test
  failure remains. Earlier no-clean-full-run statements are historical and are
  superseded by the final 2937-test PASS; retain their history.
- [4.7 complete operation-loop map](evidence/phase-2.md#task-47) and
  [fresh browser result](evidence/task-47-browser-result.json): nine numeric HTTP
  200 responses, zero browser errors, desktop/narrow save/revoke/native playback
  and unchanged model counters. Synthetic PCM and injected external alignment/
  synthesis; **not independent human listening, real speech or provider proof**.
- [Fresh setup resweep](evidence/phase-2.md#fresh-dependency-configuration-resweep),
  [nine failure results](evidence/task-33-runtime-results.json),
  [usable offline baseline](evidence/task-33-installed-runtime.json), and
  [unchanged policy/config/worker](evidence/task-33-policy-audit.json). No download
  or package sync. Broad worker unavailable messages are not precise tool diagnoses.
- Claim-specific earlier [producer](evidence/phase-2.md#task-35),
  [caption correspondence](evidence/phase-2.md#task-36),
  [actual-source recovery](evidence/phase-2.md#task-41),
  [persistence](evidence/phase-2.md#task-45),
  [preview](evidence/phase-2.md#task-46), and
  [startup/transport](evidence/phase-2.md#task-42) proof as needed.
- [Previous handoff preserved](evidence/phase-2.md#superseded-handoff-after-44-before-completed-phase-2).

## Focused checks for Phase 3

Recommended affected selection (every file passed in the final full gate; this
combined selection was not separately rerun after the fixture corrections):

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx tests/13_production-narration-timeline/narration-operator-workflow.test.tsx tests/08_local-frontend-backend-shell tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/09_narration-subtitle-pipeline/narration-model-foundation.test.ts --maxWorkers=2`

Existing browser harness:
`env NODE_ENV=test ./node_modules/.bin/tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-43-browser-smoke.mts`.
It owns ephemeral servers and `/tmp` data, closes/removes them, and provides a
synthetic happy-path loop. It does not replace the Phase 3 acceptance tasks.

## Integration closure status

Project **2 Open / 5 In progress / 3 Deferred / 45 Closed**; local **six In progress**.
No Closed/Deferred transition, formal blocked-by change or new ownerless obligation.
Unrelated PIL-6/36/37 deferrals are not consumed. Gate proof and current summaries
agree; independent acceptance still required:

- ICL-1/PIL-45: reference/cache/runtime/cut proof **5.1–5.4**; sibling contextual
  calibration separately owned.
- ICL-2/PIL-49: complete legacy/current source→pacing→package proof **5.1–5.6**;
  future sibling cut-review consumers separately owned.
- ICL-3/PIL-48: actual-audio/browser/package recovery **5.1/5.4–5.6**; sibling
  general cut-review presentation separately owned.
- ICL-4: real-worker speech/cut **5.3**, final dependency/configuration/ownership/
  overlapping-delta audits **5.4**. Phase 2 clean suite/build/setup gate is complete.
- ICL-5/PIL-54: real-provider request/audio/provenance acceptance **5.5**.
- ICL-6/PIL-55: independent listening/legacy/browser/package acceptance **5.6**.

**Resume:** Clear context, then run:
`$openspec-apply-change resolve-numeric-acoustic-references`

The skill should detect this **completed Phase 2** handoff, cross-check it, and
prepare **Phase 3 / Section 5 / task 5.1** with its normal interface checkpoint.
<!-- END-PHASE-HANDOFF:2 -->
