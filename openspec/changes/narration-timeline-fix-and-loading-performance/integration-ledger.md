# Integration Closure Ledger
> Maintained by apply runs. Project ledger: [active index](../../../planning/integration-ledger.md).
> All three change-local obligations are verified Closed through application/measurement/regression and task 5.4 closure audit. [Whole-change final gate](evidence/phase-2.md#whole-change-final-gate) passed.

<a id="icl-1"></a>

#### ICL-1: Original evidence compatibility across pronunciation and production

Status: Closed
Project row: PIL-57
Source: Issue 1; production-timeline delta; design Decision 1; reopened archived PIL-57.
Needed by: `narration-timeline-fix-and-loading-performance`
Required closure:
- Preserve exact saved pronunciation bindings while retaining conservative full-input pacing/acoustic hashing. Test intentional downstream invalidation, actionable explicit regeneration and compatible reuse without rewriting frozen history. Share pure evidence helpers without calling production readiness from the numeric source reader; keep binding/playback duration separation and current scene tolerance.
- Independently reproduce saved original-evidence bindings through real runtime adapters, validating current raw/audio/script/effective ownership while keeping corrected captions and sample-exact durations. Preserve saved bytes, stale/listening/acoustic checks; publish a valid coordinated fixture successor and clear obsolete blockers normally. Tasks 1.1/2.1–2.4; final 5.1/5.3/5.4.
Verification:
- Current default HTTP/client/Chrome acceptance publishes a valid controlled successor and preserves source/history/live bytes. Real copy retains independent scene-5 acoustic blocking without numeric-choice-stale. [Application proof](evidence/phase-2.md#task-51).
- Independently validated original support/binding/playback contract, stale/listening/source negatives and coordinated corrected/sample-exact publication remain proven. [Boundary/cache proof](evidence/phase-1.md#task-23), [publication/safety](evidence/phase-1.md#task-24). Current cache smoke and 3,014 regression tests/build pass; all six closure checks pass. [Current regressions](evidence/phase-2.md#task-53), [closure checklist](evidence/phase-2.md#task-54).

<a id="icl-2"></a>

#### ICL-2: Numeric read reuse must preserve exact historical and current authority

Status: Closed
Project row: PIL-60
Source: Issues 2–3; corresponding delta requirements and design Decisions 2–3.
Needed by: `narration-timeline-fix-and-loading-performance`
Required closure:
- Include reusable word/phrase indexes and invariant duplicate/support checks with unchanged diagnostics. Preserve distinct raw timing reconciliation and persisted-envelope validation plus transaction detection across accumulated journals; profile repeated traversal/reconciliation and journal barrier cost. Performance-only identity comparisons use identical validated inputs and are separate from intended evidence-adapter invalidation.
- Wire operation-scoped compatible binding/history reuse and compact current snapshots through real numeric runtime and downstream readiness consumers; preserve rereads, actual-content equality, mutation rechecks, source/activation barriers and both media identity contracts. Tasks 1.2/3.1–3.6 own implementation and measurement.
Verification:
- Same-input exact identity/work-count oracle verifies compatible preparation, per-expression history/index reuse and compact reads; current tamper/race/activation/media/reconciliation regressions pass. [Deterministic oracle](evidence/phase-1.md#task-35), [races](evidence/phase-1.md#task-34), [current regressions](evidence/phase-2.md#task-53).
- Representative same-snapshot default HTTP/browser/startup/health and 11→111 journal comparison passes, saved document preserved: numeric 14.817→2.477 s; explicit open 131.869→23.649 s. Residual hashing/recovery/I/O and timing limits retained. [Measurement proof](evidence/phase-2.md#task-52), [all-six closure audit](evidence/phase-2.md#task-54).

<a id="icl-3"></a>

#### ICL-3: Initial project discovery must reach browser without workflow projection

Status: Closed
Project row: PIL-61
Source: Issues 2–3; corresponding delta requirements and design Decisions 2–3.
Needed by: `narration-timeline-fix-and-loading-performance`
Required closure:
- Guard open/create successes and failures with navigation request ownership, including return-to-browser, newer pending/error slots and late creation card reconciliation without navigation takeover. Measure cold startup/image recovery separately from ready-server discovery/card/open latency; retain current recovery ordering.
- Wire a distinct typed manifest-discovery route through default backend, API client, initial frontend state and pending/error cards. Retain authoritative list/open/select/resume, projection sequencing and newer dashboard/mutation state; avoid automatic readiness fan-out. Tasks 4.1–4.5/5.1–5.4 own delivery and application proof.
Verification:
- Typed manifest-only route/client/default App reach real browser pending cards with zero initial workflow reads, authoritative real/sibling open and local recovery; mounted request ownership covers all late open/create success/failure cases. [Route/client](evidence/phase-2.md#task-42), [ownership scenarios](evidence/phase-2.md#task-45), [actual browser](evidence/phase-2.md#task-51).
- Initial cards 132.521→0.966 s, discovery 1.285 ms, startup/image recovery measured separately; full regressions/build and loaded desktop/narrow keyboard smoke pass. [Measurements](evidence/phase-2.md#task-52), [browser/regressions](evidence/phase-2.md#task-53), [all-six closure audit](evidence/phase-2.md#task-54). No fan-out/cache/startup/config change or latency SLA.

Investigation context: [follow-up findings and read-only probes](investigation.md). Those observations do not close any implementation obligation.

## Audit summary

Dependency surface: no formal blocked-by changes. Existing shipped numeric read/set/revoke/preview/plans/current-authority, acoustic/caption/pacing, timeline generate/read/validate/readiness, workspace discovery/load and shell list/open/select/resume/readiness remain exposed or consumed; existing-operation compatibility belongs to tasks 2–5. No capability needs a planned deferral or unresolved owner. Sibling contextual cut review remains PIL-45–49 / improve-acoustic-boundary-recovery and is not a prerequisite.

External configuration: no new environment, credential, model/provider, binary, port, flag or storage dependency. Preserve current actionable acoustic setup failures; no new setup gap identified. Current historical index/records were consulted without claiming their old checks verify this repair. Repaired PIL-57 retains predecessor proof in the archive; PIL-24/55/58/59 remain historical closures under regression coverage.
