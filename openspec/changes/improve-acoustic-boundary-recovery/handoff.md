<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 issue/task handoff — INCOMPLETE

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery
**User choice:** On 2026-11-09, after reporting 11% remaining usage, the user explicitly requested **“write the handoff”**. Stop without investigating the two full-suite failures or continuing 4.3 wiring in this session.
**Progress:** **14/25 overall · Phase 2 8/11**; phase allocation 6/11/8.
**Scope:** Phase 2 Sections 3–4. Section 3 is complete. Section 4: 4.0–4.2 complete; **4.3 partially implemented and unchecked**, 4.4–4.5 unstarted. Phase 3 Sections 5–6 remains later work. This is an incomplete-task/issue handoff, not a completed-section/phase handoff or a clean regression gate.
**Last completed task:** 4.2 — direct-import listening confirmation/revocation, source/actual-byte CAS, atomic immutable history and explicit recovery.
**Next task:** Resume **4.3**: investigate recorded full-suite failures, finish real default service/provider and worker-safe review-reader wiring, then complete runtime/transport proof. Do not restart already passing transport/source work or mark 4.3 complete from those tests alone.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`, carried unchanged from [approved selection](evidence/phase-1.md#approved-scope-and-interfaces).
**Boundary assessment:** This session accumulated approved persistence, shared source-read safety, transport and unresolved full-suite evidence. Remaining default/worker seams and regression diagnosis are substantial. Exact contracts, partial code, commands, failures and owners are durable; a fresh session can resume without reconstructing tacit decisions. The 11% figure is the user's reported usage allowance, not a context-meter estimate.

## Authorization and pause rules

Reuse the [Phase 2 interface approval](evidence/phase-2.md#approved-scope-and-interfaces),
[approved recovery policy](recovery-policy-revision.md) and the **approved**
[persistence transaction plan](evidence/boundary-review-persistence-plan.md).
The user explicitly approved the project-scoped `withMutation` callback and exact
review-path addition to narration's existing journal allowlist after the recovery
cycle was explained. This decision is settled; do not reopen it unnecessarily.
The user also approved fixing the uncovered bounded/registered source-reader issue.

The user requires a **continue-or-mid-phase-handoff checkpoint after each completed
task**, and for current 4.3 asked to pause again at convenient subsections. On any
**new unexpected issue**, ask whether to continue tackling it or write a handoff;
the user controls usage. No batching/delegation was approved. This request chooses
a handoff instead of further investigation now; it does not cancel the change.
A future apply invocation resumes the unfinished 4.3 under these carried approvals.
Stop at the Phase 2 gate after 4.5; do not start Phase 3 in the same run.

## Current verification and unresolved failures

Handoff-focused verification (2026-11-09):

- `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-runtime-inputs.test.ts --maxWorkers=2`
  → **13 files / 279 tests passed**. Rerun before editing on resume.
- `npm run build` → passed, TypeScript noEmit.
- `openspec validate improve-acoustic-boundary-recovery --strict` and `git diff --check`
  → passed; task/ledger/link reconciliation also checked.

**Full regression is NOT clean.** `npm test -- --maxWorkers=2` settled nonzero:
**441 files passed / 2 failed / 6 skipped; 3,678 tests passed / 2 failed / 8 skipped**,
747.95 seconds. Both failures remain uninvestigated:

1. `tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts:49`:
   “curates discovered sources and progresses persisted editorial and narration
   state across dependency-graph restarts” → **Test timed out in 20000ms**.
2. `tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx:26`:
   “offers explicit refresh with cache recovery and succeeds without invoking
   speech models” → **Unable to find text `Next action: Export subtitles`**.

Do not describe either as an unrelated failure/known flake or raise a timeout to
make the suite pass. No individual rerun, product correction or root-cause finding
has been performed. First isolate these with the smallest relevant commands and
current unchanged source; check actual action/readiness state for the UI failure.
The full run used the recorded unrestricted process/socket fixture requirement.
Task 4.2's earlier 60-file / 1,503-test affected regression passed before 4.3's
source extraction; that result does not supersede this later failing full run.

Exact evidence: [4.2](evidence/phase-2.md#task-42-completion),
[partial transport](evidence/phase-2.md#task-43-source-adapter-checkpoint),
[source subsection](evidence/phase-2.md#task-43-bounded-source-adapter-subsection),
[full result](evidence/phase-2.md#full-suite-final-result-at-usage-checkpoint), and
[handoff audit](evidence/phase-2.md#handoff-during-task-43).
Supplemental full output: `/tmp/acoustic-43-source-full-suite.log`; durable failure
messages/counts above remain usable without that log. The full process has settled;
no full-suite process is intentionally left running.

## Implemented boundaries and partial 4.3 surfaces

- `src/timeline/boundary-review-service.ts`: `createBoundaryReviewService` provides
  read/confirm/revoke/audio over injected native preview, storage, clock and ID
  dependencies. Confirm revalidates exact full current binding/candidate/judgment/
  crops/original-proposed pair at publication/final commit. Revoke targets the
  latest unretracted confirmation and permits withdrawing a stale decision against
  the new current source binding. Save acknowledges exact identity and requests
  explicit timeline generation; it activates no successor/readiness.
- `src/timeline/boundary-review-storage.ts` and service contract: actual-byte read/CAS,
  `withMutation(projectId, operation)` and one reserved append per scope use existing
  `activateNarration` lease/recovery/journal. Read-only reads never initialize/recover.
  Existing V1 history is readable but read-only; current appends require V2.
  Malformed/unsupported authority is not overwritten. History bound is 4 MiB.
  Narration's exact allowlist now includes only the new review document
  `artifacts/production-timeline/boundary-reviews.json`; no journal-schema change.
- `src/backend/boundary-review-routes.ts` / `server.ts`: exact GET/POST/DELETE review
  and GET audio routes, field filtering, typed statuses and request cancellation.
  Server has optional **`boundaryReviews`** dependency. WAV metadata uses
  **`x-boundary-preview`**, exposed by CORS; bytes use no-store/nosniff.
- `src/entrypoint/boundary-review-command.ts`: exported `runBoundaryReviewCommand`
  dispatches the shared service contract; it still requires injected `service`.
  `src/frontend/api-client.ts` implements all four operations through
  `ShellApiClient extends BoundaryReviewClient`, with encoded IDs and audio
  project/boundary/preview/binding metadata checks. Root/shared exports are added.
  The three public transport tests use actual service/native PCM/storage behind
  controlled source/model boundaries, **not real default startup**.
- `src/timeline/boundary-review-source-reader.ts`: direct-import
  `createBoundaryReviewSourceReader({workspace, inputReader})`. It checks actual
  audio registration type/stage/path/hash before upstream preparation, then current
  input identity, independently reread WAV hashes, manifest/narration bytes and
  activation barriers. Runs under read-only narration and a scoped read policy.
  It is **not yet constructed by default startup** or exported from root index.
- `src/filesystem/source-audio-read.ts`: scoped bounded, cancellable streaming native
  and historical UTF-8 registration identity reads; no full-WAV allocation/cache.
  Source changes/unsafe paths reject; nested policies cannot relax outer limits.
  Existing source-hash call sites in timeline inputs/original proof, default timing,
  numeric runtime and inspection timing now use it. PCM helpers inherit scoped
  cancellation/ceilings; input composition settles sibling reads before failure.
  Ordinary source size policy and exact hash identities are retained. These shared
  changes are the reason the full regression was run; its failures remain open.

The source tests use actual production input composition with controlled persisted
upstream-domain fixtures and real disposable WAV/filesystem reads. They do not
prove default service construction or a model-backed operator acceptance case.
All prior worktree changes from 4.0 onward are intentionally uncommitted, including
new/untracked source, tests and evidence. Preserve them. No operator project,
original source recording/raw timing, frozen package or v1 policy was edited.

## Remaining 4.3 work and next seams

1. Investigate the two full-suite failures before claiming compatibility.
2. Construct the actual current source adapter plus **existing pinned per-project
   acoustic provider**, preview, storage and review service through the timeline
   runtime/default startup. **`createLocalShellServerDependencies` currently does
   not provide `boundaryReviews`; `createProductionTimelineRuntime` still returns
   only the old timeline service.** A default HTTP review request currently gets
   typed unavailable. Do not mistake test injection for completed wiring.
3. Add independently worker-safe **saved review-document/authority readers** and
   required per-boundary reader plumbing. `createProductionInspectionReaders` has
   only the shared hash-helper change so far. Do not inject `readBoundaryReview`
   into readiness: that explicit-operation service prepares acoustic candidates.
   The storage module currently combines read and mutation construction; keep real
   inspection reads free of inference, recovery/write leases and initialization.
4. Finish public exports and service/command/default HTTP/client/runtime cases:
   unavailable/setup, bad JSON/unknown fields, 400/404/409/503/domain distinctions,
   source/revision races, preview response identity, cancellation/cleanup, restart
   and real loopback/native controlled-media evidence. Existing 4.3 runtime test
   file has only three tests; do not infer complete negative coverage from it.
5. Only after full 4.3 proof/ledger updates, check 4.3 and ask its task checkpoint.
   **4.4** owns actual reviewed generation/readiness consumption, fresh two-pass/
   final barriers and independent launch validation. **4.5** owns omission/mixed
   outcomes. Do not enable those prematurely or invent a decline approval endpoint.

## Still-binding evidence, native and production contracts

Staged decision evidence **4/5**, pacing **5/5**, review **2**, policy
`boundary-recovery-v2`; active worker measurements remain **2/3**, reconciliation
**3/4**, active pacing writers **3/3**. Literal legacy types/readers remain intact.
**Confirm uses `previewPairId`; audio uses `previewId`.** V2 decisions bind explicit
human judgment, exact original/proposed pair and retained model uncertainty; no
fabricated scores/endpoints/anchors. New automatic contextual qualification remains
empty. Existing strict automatic verification remains first. Human listening may
replace only declared missing model judgment while retained native guards pass.
Otherwise the separately source-valid omission policy still needs 4.5 implementation.

Retain strict full-gap PCM, automatic .5/.85 scores, 100/180 ms crops, .001 all-channel
amplitude, 40 ms quiet/crop limits, 750 ms movement, 500 ms outgoing tail, 100 ms
incoming distance, 25 ms model/source/ownership guards and 1e-7 tolerance. Native
quiet wholly in one source retains the other original endpoint; rejected speech
interiors retain exact owner/range diagnostics. Original recognition/audio is immutable.
Preview limits: 12 s original / 30 s proposed / 4 MiB response / 256 MiB source /
4,096 RIFF chunks / 128 quiet runs, PCM16 mono/stereo 8–96 kHz, equal native format
across joins. No resampling/downmix/truncation. Provider process deadline remains
180,000 ms by default, with cancellation and cleanup; no implicit download/TTS/Whisper.

Inspection remains **60,000 ms**, discovery at most **5,000 ms/remaining budget**,
no inference/repair/writes, admission through actual cleanup, two fresh passes/final
barriers and independent enqueue/launch checks. No completed cross-request authority
cache. Retain combined one-inspection Render/Outputs, narrow package refresh, exact
saved-action ownership, stale-script → narration and old numeric timing → timing
recovery, optional pronunciation labels and immutable frozen packages.

Portable V5 outcome/pacing inspection remains an **extension** check, not proof of
full native/media/caption/visual coverage. Omission carries zero inserted frames,
original source-bound endpoints/reason and no cut/quiet/review authority. Actual
production consumption is still 4.4–4.5. Original looks. → Schrödinger acceptance
remains **inconclusive**; the 489 ms run is diagnostic, no actual human listening
or difficult-case safe insertion was proved here. Actual listening/render proof is 6.3.

## Required context

- Complete [tasks](tasks.md), [proposal](proposal.md), [design](design.md),
  [approved recovery revision](recovery-policy-revision.md), both complete deltas
  [timeline](specs/production-timeline/spec.md) / [shell](specs/local-frontend-backend-shell/spec.md),
  and complete canonical [timeline](../../specs/production-timeline/spec.md) /
  [shell](../../specs/local-frontend-backend-shell/spec.md) capabilities.
- Complete [Recovery-V2 contracts](evidence/recovery-contracts-v2.md),
  [native preview contract](evidence/boundary-preview-contract.md), and
  [approved persistence contract](evidence/boundary-review-persistence-plan.md).
  Historical [recovery contracts](evidence/recovery-contracts.md), especially
  History/storage authority and Portable validation, plus
  [Phase 1 public audit](evidence/phase-1-public-contract-audit.md), interpreted
  through the approved supersessions; never restore the old human-listening ban.
- All source surfaces named above; existing `production-timeline-runtime.ts`,
  `scene-speech-edge-provider.ts`, `production-inspection-readers.ts`,
  `boundary-contract-validation.ts`, `boundary-acoustic-policy.ts`,
  `scene-acoustic-boundaries.ts`, semantic/native planners and `pacing-validation.ts`.
  Existing activation/contained-document conventions remain required.
- Task 4.2 completion, 4.3 transport/source subsection and failure proof linked above.
  Tests: all `tests/35_improve-acoustic-boundary-recovery/` TypeScript files;
  the two failing test files and their actual default/frontend fixtures.
- Original [v1 policy](evidence/contextual-policy.md), [policy data](evidence/contextual-policy.json),
  [feasibility report](evidence/feasibility-report.md),
  [primary measurements](evidence/task-35-primary-measurements.json); preserve provenance/limits.
- [Change ledger](integration-ledger.md), [project active index](../../../planning/integration-ledger.md),
  relevant PIL-45–49, and archive via index at `planning/integration-ledger-closed.md`.
  Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

## Integration state and remaining owners

Project active/archive `planning/integration-ledger.md` /
`planning/integration-ledger-closed.md`: **64 IDs / 56 Closed / 3 Deferred /
5 In progress / 0 Open**. Local: **5 In progress / 1 Open**. Five reciprocal links/
statuses match; no status transition or new formal blocking change/external setup.

- ICL-1/PIL-45 In progress: versioned/native review boundary proof; default/current
  consumers 4.3–4.5 and original/listening acceptance 6.3.
- ICL-2/PIL-46 In progress: atomic history and partial transport/source proof;
  full regression failures and real default/worker reachability 4.3, current
  successors/readiness 4.4–4.5 and final 6.2–6.4.
- ICL-3/PIL-47 In progress: bounded native/storage/source resource proof; real
  default provider integration 4.3 and fresh/offline/permissions/setup documentation 6.1.
- ICL-4/PIL-48 In progress: optional review/omission UI, saved ownership and
  preserved recovery 5.1–5.4/6.2–6.4.
- ICL-5/PIL-49 In progress: original/corrected/numeric source boundary identity;
  actual reviewed/omitted successor/package consumers 4.4–4.5/6.2.
- ICL-6 Open: actual canonical merge, target exception and visual/sample coverage 6.4.
- Unrelated Deferred PIL-6/36/37 keep their named handoff/video/screenshot triggers;
  not consumed or changed. No runtime path is falsely closed.

**Resume:** Clear context, then `$openspec-apply-change improve-acoustic-boundary-recovery`.
Cross-check this incomplete-task handoff/code/evidence/ledgers, rerun focused checks,
and resume **4.3**, starting with the recorded regression failures. A fully verified
implementation, phase gate or clean full regression has not been achieved.
<!-- END-MID-PHASE-HANDOFF:2 -->
