<!-- MID-PHASE-HANDOFF:1 -->
# Phase 1 Section Handoff — INCOMPLETE

> User-selected section-boundary handoff. Resume Phase 1; this is not phase completion.

**Change/schema/branch:** `render-readiness-timeout` / `spec-driven` / `render-readiness-timeout`.
**Trigger:** Section 1 complete; user chose “ok, create the handoff notes”. Recommendation: fresh session for Section 2's six substantial tasks.
**Boundary assessment:** Extensive artifact, cross-module diagnostic and profiling context accumulated; next work spans authority, workers, subprocess cleanup and concurrency. Exact decisions/results are durable and recoverable; see [assessment](evidence/phase-1.md#section-1-continuation-assessment).
**Progress:** 4/23 overall; Phase 1: 4/14. Phase 1 covers Sections 1–3; Phase 2 covers Sections 4–5 (9 tasks). Phase plan and initial interfaces approved in this conversation (“i approve”).
**Completed section:** 1 — Establish the production bottleneck.
**Next section:** 2 — Implement consistent bounded inspection.
**Last completed task:** 1.4 — classify measured costs and select implementation strategy.
**Next task:** 2.1 — focused public renderer/package repeated-read and authority-race reproductions, retaining stale-member/approval and canonical-tail coverage. No Section 2 tests or code started.
**Test directory:** `tests/34_render-readiness-timeout/`.
**Build check:** `npm run build` — passed after diagnostic implementation; retained for the phase gate. [Decision/proof](evidence/phase-1.md#approved-scope-and-interfaces).

## Focused verification

- `npm test -- tests/34_render-readiness-timeout --maxWorkers=2` → fresh handoff check: 1 file / 4 tests passed.
- `openspec validate render-readiness-timeout --strict` → passed.
- `git diff --check` → passed.
- Relevant index/local status, reciprocal links and task count audit → 64 unique project records; three scoped reciprocal statuses match; 4 checked / 19 pending.
- Earlier affected run: `npm test -- tests/34_render-readiness-timeout tests/10_storyboard-renderer-output/renderer-preflight.test.ts tests/15_render-package-handoff-lifecycle tests/33_narration-timeline-fix-and-loading-performance --maxWorkers=2` → 31 files / 140 tests passed before adding the fourth diagnostics test. This is focused proof, not a phase/full-suite gate.

## RED/GREEN evidence and delivered surfaces

[Task 1.2](evidence/phase-1.md#task-12) records public RED (3 failed missing-diagnostic assertions), GREEN and final four scenarios. Only diagnostics are implemented; deadlines, cancellation, admission, reuse, workers, narrow endpoint and UI fixes remain unimplemented.

- `src/diagnostics/read-inspection.ts`: opt-in AsyncLocalStorage request scope; safe package identity, parent spans, elapsed times, invocation counts, outstanding work and observed cancellation. Late work remains tracked after aggregate rejection; failing sinks cannot change outcomes. No result cache or cancellation behavior.
- `StoryboardRendererServiceDependencies.inspectionDiagnostics` and `ProductionRenderRuntimeOverrides.inspectionDiagnostics`: optional injectable sink/clock/observed signal, forwarded through default runtime overrides. All nine package-preflight dependencies instrumented.
- Nested instrumentation in package service/input/upstream, approval workflow, timeline service/input, numeric service, production speech timing and narration activation. No source contents, raw errors or absolute paths copied into diagnostic events; no automatic HTTP telemetry publication.
- Worktree changes are uncommitted on the matching branch; preserve them. No commits were created. Source baseline HEAD: `01ba5399aee7c3cf8a4ec0cf86ed3ca6ab6fe1c9`.

## Measured findings and carried decisions

[Complete selected approach](design.md#measured-implementation-selection--task-14) is required context.

- One copied-workload graph settled in **184,970 ms**; caller aborted at **90,745 ms**, leaving ~94 seconds of server work. Two overlapping graphs settled in **365,414 / 365,340 ms**, after both callers aborted at ~90 seconds.
- Each preflight ran four package validations, five timeline validations and **30 compact numeric reads**. Tool checks settled within ~1.1 seconds. CPU samples show repeated numeric-binding hashing, serialization, GC and activation work; overlap health round-trip peaked at **56.6 seconds**. Inclusive spans overlap and must not be summed as wall time.
- Classification: upper package/readiness integration duplication plus acknowledged residual hashing/journal costs; no evidenced regression or hung tool in this sample. Existing shipped compact numeric implementation is reached and must be preserved.
- Consolidate equivalent work within one internally constructed inspection using real current evidence. Preserve full member bytes/containment, actual source/document equality/rereads, activation barriers, independent raw/envelope validation and exact approval identity. No completed cross-request cache; independent enqueue/pre-command validation cannot reuse preflight authority.
- Selected scheduling: terminable worker for expensive default domain inspection; parent owns 15-second deadline/admission/response and separate discovery children capped at five seconds/remaining budget. Keep admission until actual worker exit and child/uncancellable-work cleanup. A Promise.race alone is insufficient. Prove scheduling/cleanup through default runtime, not just injected mocks.
- Selected narrow read: additive `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`, with existing typed partial-resource semantics for handoff/preview/readiness/approval and render-stage evidence under one inspection. Excludes dashboard projection, request preparation and quality work. Exact DTO must be checked against shared types before implementation. Preserve existing endpoints and independently bound required full-workflow resources. Phase 2 reconciles the canonical dashboard independently with navigation/request ownership.
- Under-ten-second successful-ready target remains **unproven**. Abandoned responses/root fulfillment are not ready proof. Bounded failure never substitutes for that acceptance. Any materially different interface/approach requires the skill's checkpoint before implementation.

## Preserved workload and execution constraints

Project `5d7f64e1-bea1-4a01-8c25-4e99a5111e9a`, task `local-shell-70a778d9-0f35-4638-8185-f7ef36c70762` remains imported/valid. Package `story-of-jesus-devotional` v1, hash `sha256:2cd4ef8fe4c339645b5d1833d97cb2a999d2da615ea728c5991343b144229816`; exact approval `local-shell-f5bec915-addf-47b5-86a6-74f3e048fc4f` remains saved.

- Live root `/mnt/e/Video_Projects/story-of-jesus` (9p); baseline 404 files / 169,192,064 bytes; 119 members, 18 audio tracks, 12 activation journals, 11 numeric history events. **Do not regenerate, import, approve, change live project state or start a live render.** Retain canonical-tail rounding fix and regression coverage already committed.
- Preserved unchanged snapshot: `/tmp/render-readiness-captured/workspace/story-of-jesus`; measured runtime copy: `/tmp/readiness-baseline-2/workspace/story-of-jesus` (ext4). Keep for after comparisons. If absent, recapture only after verifying every [baseline hash](evidence/preservation-baseline.json); changed live data cannot silently become the same-workload baseline.
- All 404 hashes and absence of extra files verified in live/snapshot/measured copy after measurements. Actual backend refused health connections both inside/outside sandbox; actual running revision and actual-project HTTP performance remain unavailable.
- Profiler exited 0 and its disposable HTTP listener closed. No render launched; no repo smoke PID/log changes. Failed `/tmp/readiness-baseline-1` copy removed; retained `/tmp` snapshots/results are intentional comparison artifacts.
- Local HTTP profiling requires execution outside the network sandbox (initial bind returned EPERM). Node v22.19.0, existing npm dependencies, HyperFrames 0.7.26, FFmpeg/FFprobe/Chrome present. No new provider/model/key or env var. Ordinary tests should use fake clocks/deferred promises/work counts; real discovery cleanup uses controlled children. See task 1.3 for exact command and limits.

## Required context

- [Tasks](tasks.md) completely: approved phase plan, next task and remaining scope.
- [Proposal](proposal.md), [design](design.md) completely: goals, invariants and measured implementation selection.
- Complete change specs: [renderer](specs/storyboard-renderer-output/spec.md), [package lifecycle](specs/render-package-lifecycle/spec.md), [shell](specs/local-frontend-backend-shell/spec.md).
- Complete shipped [numeric speech](../../specs/numeric-speech-normalization/spec.md), [package lifecycle](../../specs/render-package-lifecycle/spec.md), [renderer](../../specs/storyboard-renderer-output/spec.md): preserve public validation and launch contracts; read complete shipped shell spec before using its full route/UI contracts.
- [Local ledger](integration-ledger.md); project [index](../../../planning/integration-ledger.md), scoped PIL-62–64. Resolve relevant archived numeric evidence through the skill's archive fallback rather than treating stale active paths as missing implementation.

## Supporting evidence

- [Approved scope/interfaces](evidence/phase-1.md#approved-scope-and-interfaces), [identity/preservation baseline](evidence/phase-1.md#task-11), [diagnostic contracts/tests](evidence/phase-1.md#task-12).
- [Measurement methodology, exact command and limitations](evidence/phase-1.md#task-13), [selection proof](evidence/phase-1.md#task-14), [handoff verification](evidence/phase-1.md#section-1-handoff-verification).
- [Baseline counts/spans](evidence/profiles/before-baseline.json), [CPU profile](evidence/profiles/before-baseline.cpuprofile), [CPU leaf summary](evidence/profiles/before-cpu-summary.json), [overlap](evidence/profiles/before-overlap.json), [post-measurement preservation](evidence/profiles/preservation-after-baseline.json).
- Archived performance [methodology/residual costs](../archive/2026-11-03-narration-timeline-fix-and-loading-performance/evidence/profiles/README.md), especially Representative application comparison; do not rerun the expensive baseline just to resume.

## Integration state and unfinished owners

Project index: **53 Closed / 3 Deferred / 4 In progress / 4 Open**. Local: **1 In progress / 2 Open**. All three scoped reciprocal links/statuses match.

- ICL-1 ↔ PIL-62 **In progress**: diagnostics/baseline verified; reuse, authority races, workers/deadlines/admission/default routes remain 2.1–3.4; final successful-ready/preservation acceptance 5.1/5.3/5.4.
- ICL-2 ↔ PIL-63 **Open**: identity-bound mutation acknowledgment, refresh/retry/navigation and UI/default workflow acceptance remain Phase 2 tasks 4.1–4.5/5.3/5.4.
- ICL-3 ↔ PIL-64 **Open**: discovery deadline/kill/reap and actionable setup remain 2.3–2.5/3.1 and 5.2–5.4. Current measurements are not cleanup-policy implementation proof.
- No declared blocking change. Acoustic PIL-45–49 remain independently owned by `improve-acoustic-boundary-recovery`; Deferred PIL-6/36/37 are unrelated and unchanged. No closure/deferral transition claimed.

**Resume:** Clear context → `/opsx:apply render-readiness-timeout` (or `$openspec-apply-change render-readiness-timeout`). Read/cross-check this handoff and linked proof; rerun focused checks, then resume the approved Phase 1 from task 2.1. Apply the next section checkpoint after Section 2.
<!-- END-MID-PHASE-HANDOFF:1 -->
