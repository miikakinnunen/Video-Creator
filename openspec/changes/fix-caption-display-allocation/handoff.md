<!-- MID-PHASE-HANDOFF:1 -->
# Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume Phase 1; this is not phase completion.

**Change/schema/branch:** `fix-caption-display-allocation` / `spec-driven` / `fix-caption-display-allocation`
**Trigger:** Section 1 completed; user reported 185k context usage and chose a fresh-session handoff.
**Boundary assessment:** Common-clock service integration needs careful reasoning; durable approvals, code, oracle fixtures and evidence make a fresh session recoverable. [Assessment and user choice](evidence/phase-1.md#section-1-handoff).
**Progress:** 4/13 overall · Phase 1: 4/7
**Completed section:** 1. Bounded deterministic caption allocation (tasks 1.1–1.4)
**Next section:** 2. Production timing, exports and readiness
**Last completed task:** 1.4 focused formatter/export verification and integration notes
**Next task:** 2.1 apply the same allocation policy across segment joins through normal `generateSubtitleTiming` and global cue composition; prove previous/next/shared slack, suffix-sensitive joins, exact global thresholds, no-slack failure, source bounds and offsets once.
**Test directory:** `tests/26_align-caption-quality-contracts/` (reuse existing directory as tasks require)
**Build check:** `npm run build` — approved initially; last passed in [task 1.4](evidence/phase-1.md#task-1-4).

**User workflow requirement:** Ask whether to continue **after every completed task**, then wait. The user is managing a limited five-hour quota; the agent cannot see its balance. A resume authorizes task 2.1 only, not unattended completion of Section 2.

**Focused verification:**
- `npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline/caption-formatter.test.ts tests/13_production-narration-timeline/subtitle-export-bundle.test.ts` → 10 files / 52 passed, no skips.
- `npm run build` → passed.
- `git diff --check` → passed.
- Rerun the focused test selection before implementation on incomplete-phase resume.

**RED/GREEN evidence:**
- [Task 1.1](evidence/phase-1.md#task-1-1): four public regressions failed before correction; independent feasible witnesses passed. Test-authoring task only.
- [Task 1.2](evidence/phase-1.md#task-1-2): bounded windows/optional validation RED → GREEN; preserves word evidence, text, phrase membership and audio.
- [Task 1.3](evidence/phase-1.md#task-1-3): independent 256-input oracle and compact suffix/window RED → GREEN; 5000-word deterministic regression; broader narration/timeline selection 43 files / 144 passed.
- [Task 1.4](evidence/phase-1.md#task-1-4): current focused/build proof and remaining global assumptions. Whole-phase and whole-change gates remain unexecuted.

**Changed public surfaces and carried decisions:**
- [caption-formatter.ts](../../../src/narration/caption-formatter.ts): `formatCaptionCues(segments, options)` still returns segment-relative cues or existing structured issues. `CaptionFormatterOptions.synchronizationToleranceSeconds?: number` defaults to 0.3 and must be finite/nonnegative; undefined equals omission.
- Start/end windows permit bounded displacement across neighboring speech, borrow actual adjacent silence, positively intersect own speech, and remain within measured segment audio. Production limits stay 42 characters × two lines, 20 cps, 0.4–7 seconds, 40 ms gaps. Source words/text/audio remain unchanged.
- Current DP enumerates contiguous groups within a phrase, retains earliest completion with an actual predecessor schedule, and reconstructs a complete witness. Equal completions favor punctuation then fewer cues. Display preferences preserve the next witness's start.
- Window arithmetic is in milliseconds before rounding; reading speed uses actual floating-point division on serialized seconds without an epsilon. Exact maximum-duration rounding may search the whole actual start window; no heuristic feasibility cutoff.
- [Public exports](../../../src/index.ts) retain existing formatter exports; no new route, dependency, schema version or machine configuration.
- Existing service/persistence/startup surfaces were not changed. No Section 2 tests or implementation have begun.
- Preserve unrelated existing deletions `.dev-server/backend.pid` and `.dev-server/frontend.pid`. All implementation/evidence changes are uncommitted.

**Required context:**
- [tasks.md](tasks.md): complete plan and checkboxes; resume incomplete Phase 1, Sections 1–2, with 2.1 next.
- [proposal.md](proposal.md), [design.md](design.md): complete scope/design; especially bounded windows, constructive allocation, common global clock and persistence ownership.
- Complete [narration capability delta](specs/narration-subtitle-pipeline/spec.md) and [shell capability delta](specs/local-frontend-backend-shell/spec.md): acceptance contracts and later UI ownership.
- [Approved interfaces](evidence/phase-1.md#approved-scope-and-interfaces): initial user approval, stable build/test decisions and task checkpoints. Reuse on resume unless materially changed.
- [Task 1.3 invariant/complexity](evidence/phase-1.md#task-1-3) and [task 1.4 integration assumptions](evidence/phase-1.md#task-1-4): complete allocation contract and precise remaining service gaps.
- [Local integration ledger](integration-ledger.md): all three current obligations and dependency/configuration audits.
- [Project ledger PIL-31](../../../planning/integration-ledger.md#pil-31-production-captions-must-share-publication-readability-and-one-global-quality-clock): original unfinished clock/publication/history obligations plus this correction. Preserve unique prior evidence.
- [Formatter](../../../src/narration/caption-formatter.ts), [service](../../../src/narration/narration-subtitle-service.ts): cross-check DP and `generateSubtitleTiming`/`globalizeFormattedCues` before editing.
- [Display regressions](../../../tests/26_align-caption-quality-contracts/caption-display-allocation.test.ts), [oracle](../../../tests/26_align-caption-quality-contracts/caption-allocation-oracle.test.ts), [service fixture](../../../tests/26_align-caption-quality-contracts/fixtures/narration-caption-fixture.ts): durable cases and public-boundary integration setup.

**Supporting evidence:** The task-specific links above substantiate all implementation and passing-check claims. [Handoff decision](evidence/phase-1.md#section-1-handoff) supersedes the earlier continue recommendation after the user's 185k context report.

**Integration ledger state:** [Project active/index](../../../planning/integration-ledger.md): 33 Closed / 3 Deferred / 1 In progress; [archive](../../../planning/integration-ledger-closed.md) exists, read relevant blocks only. [Change-local](integration-ledger.md): ICL-1 In progress, ICL-2/3 Open. All three link to active PIL-31, whose reciprocal link targets ICL-1. Unrelated Deferred PIL-6/36/37 retain existing owners.

**Unresolved obligations:**
- ICL-1/PIL-31, tasks 2.1–2.3: formatter still solves segments separately. Existing service join/rounding adjustment lacks synchronization windows and constructive global continuation. Allocate on one common final millisecond clock, preserve segment bounds and local return contract, add offsets once, validate final analyzer speed. No global closure is claimed from local formatter tests.
- Task 2.2: exact rich/SRT/VTT equality, actual analyzer/current cue-scene/timeline readiness and registration/staleness proof, history/WAV preservation, restart blocking and successful recovery.
- Task 2.3: replace aggregate remaining-text measurements with accurate constrained-content diagnostics; distinguish missing alignment; audit startup/routes and PIL-31 at the Phase 1 gate.
- ICL-2, Phase 2 tasks 3.1–3.3: typed failure-review action, UI recovery, explicit retry, reload and named prior audio success.
- ICL-3, Phase 2 tasks 4.1–4.3: existing-runtime/source preflight, explicit disposable-copy media acceptance and final whole-application audits. Do not modify original double-slit media or force approval/current state. Unavailable media/runtime leaves acceptance open.

**Resume:** Clear context/start a fresh session, then run `$openspec-apply-change fix-caption-display-allocation` (or `/opsx:apply fix-caption-display-allocation`). Cross-check required context, ledgers and focused checks, retain the approved interface, and resume task 2.1.
<!-- END-MID-PHASE-HANDOFF:1 -->
