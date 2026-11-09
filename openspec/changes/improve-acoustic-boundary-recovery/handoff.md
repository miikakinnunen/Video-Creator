<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 task handoff — INCOMPLETE
> User-selected handoff after completed task 4.3. Resume Phase 2 at 4.4; this is not phase or whole-change completion.

**Change/schema/branch:** improve-acoustic-boundary-recovery / spec-driven / improve-acoustic-boundary-recovery
**User choice:** On 2026-11-09, after discussing the size of 4.4, the user requested **“create the handoff notes in that case”**. Write this handoff and stop. Do not start 4.4 in this session.
**Progress:** **15/25 overall · Phase 2 9/11**; phase allocation 6/11/8.
**Scope:** Phase 2 Sections 3–4. Section 3 and tasks 4.0–4.3 are complete. Section 4 remains incomplete: **4.4–4.5 unstarted**. Phase 3 Sections 5–6 remains later work.
**Last completed task:** 4.3 — default review service/command/HTTP/client lifecycle, current-source and worker saved-document readers, cancellation/cleanup and full compatibility.
**Next task:** **4.4** — consume saved reviews in explicit generation/read-only readiness, actual-document freshness, fresh two-pass/final barriers and independent enqueue/launch validation. Prepare the source-bound outcome seam for 4.5.
**Test directory:** `tests/35_improve-acoustic-boundary-recovery/`.
**Build check:** `npm run build`, retained from [approved build selection](evidence/phase-1.md#approved-scope-and-interfaces); current passing result is in [4.3 completion](evidence/phase-2.md#task-43-completion).
**Boundary assessment:** The session completed substantial source/storage/default runtime wiring and regression diagnosis. 4.4 adds safety-critical generation/readiness consumers across multiple seams, with 4.5 omission and later mounted UI still separate. A fresh session can recover the settled contracts, source changes, commands and owners from the links below. No platform context-percentage claim is made.
**Worktree:** Base commit `702d637`. Current 4.3 source/test/evidence changes, new reader and manual probes are **uncommitted**, including untracked files. Preserve them. No operator project, source recording/raw timing, frozen package or original v1 policy was edited.

## Authorization and continuation rules

- Reuse [Phase 2 interface approval](evidence/phase-2.md#approved-scope-and-interfaces), the [approved recovery revision](recovery-policy-revision.md) and [approved persistence plan](evidence/boundary-review-persistence-plan.md). The project-scoped `withMutation` callback and exact review-document journal allowlist addition are settled approvals.
- The user requires a **continue-or-mid-phase-handoff checkpoint after every completed task**. For 4.3 they also requested convenient-subsection checkpoints. On any **new unexpected issue**, ask whether to continue tackling it or write a handoff; the user controls usage. No batching or delegation was approved.
- The user explicitly approved a several-minute aggregate test allowance, prioritizing whether the workflow passes before performance optimization. The persisted-workflow test now has **180,000 ms**, with every sequential assertion retained. Do not reopen the earlier 20 → 30 second permission question. This test allowance does not change production deadlines. [Approval and measurements](evidence/phase-2.md#task-43-approved-aggregate-test-budget--2026-11-09).
- A future apply invocation resumes 4.4 under these carried approvals after cross-checking and focused verification. Do not reimplement 4.3. Pause for a materially changed/uncovered contract; routine implementation follows the approved interfaces.
- Stop at the Phase 2 gate after 4.5; do not start Phase 3 in that run.

## Verified current state

Detailed commands, public RED and scenario mapping live once in [4.3 completion](evidence/phase-2.md#task-43-completion) and its linked subsection/probes.

- `npm test -- --maxWorkers=2` → exit 0, **444 files passed / 6 skipped; 3,685 tests passed / 8 skipped**, 780.90 seconds. Existing opt-in skips were unchanged. Full-suite process/socket fixtures require unrestricted execution under the current sandbox; request normal escalation rather than weakening tests.
- `npm run build` → exit 0, TypeScript noEmit.
- Handoff-focused command, rerun before editing on resume:
  `./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-runtime-inputs.test.ts tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx --maxWorkers=2`
  → exit 0, **15 files / 285 tests**, 18.98 seconds.
- `openspec validate improve-acoustic-boundary-recovery --strict` and `git diff --check` pass; task/ledger/link reconciliation is recorded in [this handoff audit](evidence/phase-2.md#handoff-after-task-43).

The original two full-suite failures are resolved, not current blockers. The persisted workflow completes in **29.94 s alone / 32.36 s in the full suite** under its approved three-minute allowance. The caption test now awaits/asserts the actual timing response before checking its unchanged next-action text, within the original test limit. All temporary profiling and the failed concurrent-read experiment were removed; serial inspection admission remains intact. Historical sandbox JSON/stdout/socket failures cleared under the required process/socket access. Do not restart those investigations without new failing evidence.

## Public surfaces ready for 4.4

- `src/timeline/production-timeline-runtime.ts`: `createProductionTimelineRuntime` returns `ReviewAwareProductionTimelineService`, exposing `readBoundaryReview`, `confirmBoundaryReview`, `revokeBoundaryReview` and `readBoundaryAudio` alongside existing timeline operations. Explicit operations compose current registered/bounded source reads, native preview, existing pinned per-project provider/options/cache, atomic storage and clock/ID injection. Generation/readiness **do not yet consume saved reviews**.
- `src/backend/start.ts`: default dependency graph supplies **`boundaryReviews: timeline`**. `src/backend/server.ts` / `boundary-review-routes.ts` register GET/POST/DELETE review and GET audio. Typed client and exported `runBoundaryReviewCommand` use this service; the command accepts the configured default timeline as its injected service.
- `src/timeline/boundary-review-source-reader.ts`: `createBoundaryReviewSourceReader({workspace, inputReader})` is now constructed by the runtime and root-exported. It independently checks actual registration type/stage/path/hash, native source hashes, current inputs, manifest/narration bytes and final activation barriers under the existing read-only scoped streaming policy. No request-selected file/range is source authority.
- `src/timeline/boundary-review-reader.ts`: independent root-exported **`createBoundaryReviewReader({resolveProject}).read(projectId, signal?)`**. It returns a typed blocker or `{status: "read", document, documentBytesHash}`; missing document has both values undefined. Bounded contained reads validate literal V1/V2 authority and hash actual bytes. It owns no candidate preparation, inference, recovery, initialization, write lease or append. Storage shares its raw snapshot helper only inside its already-owned transaction; the raw helper is not a root export.
- `src/render/production-inspection-readers.ts`: `createProductionInspectionReaders` exposes **`boundaryReviewDocuments`**, with only `read`. **Use this saved-authority seam in inspection, not `readBoundaryReview`**, which explicitly prepares candidates and can run the model. The new reader is constructed but not yet consumed by reviewed-plan/currentness/launch validation.
- `src/timeline/boundary-review-service.ts` / `boundary-review-storage.ts`: confirmation/revocation retain actual-byte CAS, current full binding/candidate/judgment/crops/preview-pair checks at publication and final commit, project-scoped `withMutation` and exactly one append under the existing narration transaction. Review path is `artifacts/production-timeline/boundary-reviews.json`; history limit **4 MiB**. V1 is readable/read-only; new appends require V2. Saving acknowledges exact event/revision and requests explicit generation, activating no successor.
- `src/filesystem/source-audio-read.ts`: streaming native and historical UTF-8 registration hashes, scoped size/cancellation, final file identity barriers and no completed cache. Existing timing/numeric/original-source call sites and native PCM helpers share it. Ordinary read-size policy and exact old hash identities are preserved.
- Root/shared exports, typed DTOs and pure `boundary-contract-validation.ts` / `inspectRecoveryPacingExtension` exist. Portable V5 extension compatibility is **not** native/media/caption/visual currentness or cut authority.

## What 4.4 must finish

1. Consume current saved reviewed decisions during **explicit generation**, preserving automatic-first verification, native/source/ownership/order guards, pause-only reuse and coordinated audio/JSON/SRT/VTT/timeline activation. Saving alone grants no readiness. No implicit TTS, Whisper or model download.
2. Wire actual saved review-document bytes and independently current source bindings into **read-only readiness** through the new worker seam. Preserve operation-local preparation reuse, two fresh validation passes/final barriers, direct/combined/narrow consumers and independent enqueue/pre-command launch revalidation. No inference, repair, writes or completed cross-request authority cache during inspection.
3. Reject existing reviewed plans whose consumed review/source authority changes or is revoked; require explicit regeneration and preserve frozen package bytes. Prepare the bound outcome contract for 4.5 without implementing omitted-pause planning/materialization early.

Likely existing seams to inspect: `paced-timeline-generation.ts`, `production-timeline-service.ts`, `scene-pacing-planner.ts`, `scene-pacing-plan.ts`, `pacing-validation.ts`, `pacing-successor-publication.ts`, `production-inspection-readers.ts`, `production-inspection-worker.ts`, `render-inspection.ts`, `read-inspection-operation.ts`, renderer enqueue/execution guards and the contracts below. These are navigation guidance, not a newly approved implementation design or batch.

The scope comparison discussed with the user was **comparable to, potentially somewhat larger than 4.3**. Suggested checkpoints were generation consumption, readiness/freshness, then enqueue/launch proof. This is an estimate, not an implementation or time commitment.

## Still-binding evidence and production contracts

- Staged decision evidence **4/5**, pacing **5/5**, review history **2**, policy **`boundary-recovery-v2`**. Active worker measurements remain **2/3**, reconciliation **3/4**, active pacing writers **3/3**. Literal historical types/readers retain their meaning; readers precede new writers and regenerate explicitly. No new automatic contextual family qualifies.
- **Confirm uses `previewPairId`; audio uses `previewId`.** V2 listening authority binds exact original/proposed pair, source/candidate, actor/note/revision and retained model uncertainty. No fabricated scores/endpoints/anchors. Human judgment may replace only declared missing model proof while native/source guards pass; positive speech/crop/ambiguity/source failures cannot be confirmed.
- Retain strict full-gap PCM, automatic .5/.85 confidence, 100/180 ms crops, .001 all-channel amplitude, 40 ms quiet/crop limits, 750 ms movement, 500 ms outgoing tail, 100 ms incoming distance, 25 ms model/source/ownership guards and 1e-7 tolerance. Single-source quiet at a join retains the other source's original endpoint. Original recognition/audio remains immutable.
- Preview limits: 12 s original / 30 s proposed / 4 MiB response / 256 MiB source / 4,096 RIFF chunks / 128 quiet runs. Native PCM16 mono/stereo at 8–96 kHz, equal format across a join; no resampling/downmix/truncation. Existing explicit provider deadline is 180,000 ms with cancellation/cleanup.
- Production inspection stays **60,000 ms**, discovery at most **5,000 ms / remaining budget**, admission held through actual cleanup. Preserve combined one-inspection Render/Outputs, narrow package refresh, exact saved-action ownership, stale-script → audio and old numeric timing → timing recovery, optional pronunciation labels and frozen package immutability.
- **4.5** owns automatic → current reviewed → unchanged-audio omitted-pause resolution. Omission adds zero frames, preserves original samples/gaps, binds original endpoints/reason and grants no quiet/cut/review authority. It cannot swallow hard source/reference/runtime/semantic/order/coverage/storage failures. Ordered visual-only switches use the original mapped clock, without a fictitious silence lead-in.
- Original looks. → Schrödinger safe insertion/listening acceptance remains **inconclusive**. The 489 ms run is diagnostic. The real default-model smoke returned ready with **zero candidates** on synthetic PCM; the separate successful lifecycle uses controlled external model output and explicitly simulated confirmation. Neither proves human listening, difficult-case safety, a reviewed successor or actual render; those remain 6.3.

## Required context

- Complete [tasks](tasks.md), [proposal](proposal.md), [design](design.md), [approved recovery revision](recovery-policy-revision.md), both complete change specs [timeline](specs/production-timeline/spec.md) / [shell](specs/local-frontend-backend-shell/spec.md), and complete canonical [timeline](../../specs/production-timeline/spec.md) / [shell](../../specs/local-frontend-backend-shell/spec.md). These define 4.4 scope and the deliberate review/omission exceptions.
- Complete [Recovery-V2 contracts](evidence/recovery-contracts-v2.md), [native preview contract](evidence/boundary-preview-contract.md), [approved persistence plan](evidence/boundary-review-persistence-plan.md), plus historical [recovery contracts](evidence/recovery-contracts.md) sections **History and storage authority** / **Portable validation boundary** and [Phase 1 public audit](evidence/phase-1-public-contract-audit.md), interpreted through approved V2 supersessions. Do not restore the old human-listening ban.
- Public source/readiness/generation surfaces named above and all current `tests/35_improve-acoustic-boundary-recovery/` TypeScript files, especially `boundary-review-reader.test.ts`, `boundary-review-runtime.test.ts`, `boundary-review-source.test.ts`, `boundary-review.test.ts` and `recovery-v2-contract.test.ts`.
- [Change ledger](integration-ledger.md), [project index](../../../planning/integration-ledger.md), relevant PIL-45–49; archive only as the index requires at [project archive](../../../planning/integration-ledger-closed.md). Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
- For any actual-audio claim, read original [v1 policy](evidence/contextual-policy.md), [policy data](evidence/contextual-policy.json), [feasibility report](evidence/feasibility-report.md) and [primary measurements](evidence/task-35-primary-measurements.json); preserve their provenance and limits.

## Supporting evidence

- [4.3 completion and scenario map](evidence/phase-2.md#task-43-completion): runtime boundaries, full regression/build, remaining owners and task/ledger reconciliation.
- [4.3 approved test budget and default probes](evidence/phase-2.md#task-43-approved-aggregate-test-budget--2026-11-09): explicit allowance approval, elapsed measurements, real pinned-model versus controlled lifecycle distinction and cleanup.
- [4.3 source/service/reader implementation and regression diagnosis](evidence/phase-2.md#task-43-default-service-and-saved-reader-subsection--2026-11-09), [bounded source subsection](evidence/phase-2.md#task-43-bounded-source-adapter-subsection): public RED, exact source and transport contracts, resolved failure history.
- [4.2 completion](evidence/phase-2.md#task-42-completion): atomic history/CAS/recovery semantics relied on by 4.4.
- Durable runnable probes: [real pinned-model/default read](evidence/task-43-default-review-smoke.mts), [default lifecycle and socket cancellation](evidence/task-43-default-review-lifecycle.mts). They require existing pinned assets; use `NODE_ENV=test` to suppress the startup module's import-time default server. Full exact commands/results are in the proof sections, not dependent on `/tmp` logs.
- [Handoff audit and user choice](evidence/phase-2.md#handoff-after-task-43); the predecessor is preserved as [historical handoff](evidence/phase-2.md#superseded-handoff-before-task-44--2026-11-09). Do not load the predecessor as resume authority.

## Integration state and remaining owners

Project active/archive: `planning/integration-ledger.md` / `planning/integration-ledger-closed.md`: **64 IDs / 56 Closed / 3 Deferred / 5 In progress / 0 Open**. Change-local: **5 In progress / 1 Open**. Five reciprocal links/statuses match; no new status transition, formal blocking change or external setup dependency.

- **ICL-1 / PIL-45 In progress:** versioned/native boundary authority is implemented; current reviewed/omitted consumers remain 4.4–4.5, original/listening acceptance 6.3.
- **ICL-2 / PIL-46 In progress:** default review runtime and independent saved-reader construction are verified. Actual reviewed generation/readiness/launch consumers remain 4.4, omission/mixed native consumers 4.5, final acceptance 6.2–6.4.
- **ICL-3 / PIL-47 In progress:** installed default provider/setup failure and native/storage/source/cancellation proof verified; fresh/offline/permissions/setup documentation and acceptance remain 6.1.
- **ICL-4 / PIL-48 In progress:** optional review/omission UI, exact saved-action ownership and recovery remain 5.1–5.4 / 6.2–6.4.
- **ICL-5 / PIL-49 In progress:** current original/corrected/numeric identities are bound by preview/source readers; actual reviewed/omitted successor/package consumers remain 4.4–4.5 / 6.2.
- **ICL-6 Open:** actual canonical merge, target exception and full visual/sample coverage audit remain 6.4.
- Unrelated Deferred PIL-6/36/37 retain their named handoff/video/screenshot triggers; not consumed or changed. No whole runtime path is falsely closed.

**Resume:** Clear context, then `$openspec-apply-change improve-acoustic-boundary-recovery`. Cross-check this incomplete-phase handoff, its required context and supporting claims against code/ledgers; rerun the focused command, reuse unchanged approvals, then start **4.4**. A phase gate and whole-change completion remain pending.
<!-- END-MID-PHASE-HANDOFF:2 -->
