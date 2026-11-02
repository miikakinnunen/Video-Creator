# Integration Closure Ledger
> Maintained by apply runs. Project ledger: [active index](../../../planning/integration-ledger.md).
> Phase 1 Sections 1–3 have full-gate evidence; Phase 2 Section 4 has focused implementation/regression evidence. Section 5 application/measurement/final closure remains. No whole-change closure is claimed.

<a id="icl-1"></a>

#### ICL-1: Original evidence compatibility across pronunciation and production

Status: In progress
Project row: PIL-57
Source: Issue 1; production-timeline delta; design Decision 1; reopened archived PIL-57.
Needed by: `narration-timeline-fix-and-loading-performance`
Required closure:
- Preserve exact saved pronunciation bindings while retaining conservative full-input pacing/acoustic hashing. Test intentional downstream invalidation, actionable explicit regeneration and compatible reuse without rewriting frozen history. Share pure evidence helpers without calling production readiness from the numeric source reader; keep binding/playback duration separation and current scene tolerance.
- Independently reproduce saved original-evidence bindings through real runtime adapters, validating current raw/audio/script/effective ownership while keeping corrected captions and sample-exact durations. Preserve saved bytes, stale/listening/acoustic checks; publish a valid coordinated fixture successor and clear obsolete blockers normally. Tasks 1.1/2.1–2.4; final 5.1/5.3/5.4.
Verification:
- Phase 1 full gate passes 414 files / 2,997 tests plus post-suite build; current runtime/cache/publication smokes preserve this obligation. [Gate](evidence/phase-1.md#phase-gate), [surface/ownership audit](evidence/phase-1.md#phase-1-public-surface-and-integration-audit). Representative application/measurements and final closure remain Phase 2 tasks 5.1–5.4.
- Original-evidence contract, default numeric/timing/timeline/acoustic wiring, real source/listening/tamper negatives and intentional cache invalidation/compatible reuse are verified. [Contract RED/GREEN](evidence/phase-1.md#task-21), [runtime RED/GREEN](evidence/phase-1.md#task-22), [negative/cache evidence](evidence/phase-1.md#task-23).
- Default action publishes a coordinated six-source/twelve-scene successor with exact sample coverage and corrected captions; obsolete blockers clear normally and independent acoustic/unsafe-link failures preserve prior state across restart. [Publication and regression evidence](evidence/phase-1.md#task-24).
- Remaining owner: tasks 5.1/5.3/5.4 for representative application acceptance and whole-change closure; preserve these guarantees through Section 3 optimization. [Current handoff](handoff.md).

<a id="icl-2"></a>

#### ICL-2: Numeric read reuse must preserve exact historical and current authority

Status: In progress
Project row: PIL-60
Source: Issues 2–3; corresponding delta requirements and design Decisions 2–3.
Needed by: `narration-timeline-fix-and-loading-performance`
Required closure:
- Include reusable word/phrase indexes and invariant duplicate/support checks with unchanged diagnostics. Preserve distinct raw timing reconciliation and persisted-envelope validation plus transaction detection across accumulated journals; profile repeated traversal/reconciliation and journal barrier cost. Performance-only identity comparisons use identical validated inputs and are separate from intended evidence-adapter invalidation.
- Wire operation-scoped compatible binding/history reuse and compact current snapshots through real numeric runtime and downstream readiness consumers; preserve rereads, actual-content equality, mutation rechecks, source/activation barriers and both media identity contracts. Tasks 1.2/3.1–3.6 own implementation and measurement.
Verification:
- Phase 1 full gate passes 414 files / 2,997 tests plus post-suite build; current runtime/cache/publication smokes preserve this obligation. [Gate](evidence/phase-1.md#phase-gate), [surface/ownership audit](evidence/phase-1.md#phase-1-public-surface-and-integration-audit). Representative application/measurements and final closure remain Phase 2 tasks 5.1–5.4.
- Tasks 3.1–3.5 verify exact original binding/UI/compact identities, operation-local canonical/history/index reuse, per-expression replay, rehashed tamper rejection and 16 UI/compact source/document/activation/absence race cases. [Compatibility](evidence/phase-1.md#task-31), [history/index](evidence/phase-1.md#task-32), [compact](evidence/phase-1.md#task-33), [races](evidence/phase-1.md#task-34).
- Same-document pinned-original comparison passes; canonical visits fall from 33,481,549 to 225,412 for compact reads; duplicate-word sets 3,318 to 1. Full binding hashing, source I/O/journals and independent raw/envelope reconciliation remain. [Profiles and limitations](evidence/phase-1.md#task-35).
- Remaining owner: Phase 2 tasks 5.2–5.4 for representative browser/cold-start/health/journal-heavy application acceptance and final closure. No whole-change closure claimed.

<a id="icl-3"></a>

#### ICL-3: Initial project discovery must reach browser without workflow projection

Status: In progress
Project row: PIL-61
Source: Issues 2–3; corresponding delta requirements and design Decisions 2–3.
Needed by: `narration-timeline-fix-and-loading-performance`
Required closure:
- Guard open/create successes and failures with navigation request ownership, including return-to-browser, newer pending/error slots and late creation card reconciliation without navigation takeover. Measure cold startup/image recovery separately from ready-server discovery/card/open latency; retain current recovery ordering.
- Wire a distinct typed manifest-discovery route through default backend, API client, initial frontend state and pending/error cards. Retain authoritative list/open/select/resume, projection sequencing and newer dashboard/mutation state; avoid automatic readiness fan-out. Tasks 4.1–4.5/5.1–5.4 own delivery and application proof.
Verification:
- Typed manifest-only discovery is registered through the default server and client. Real workspace route tests retain invalid recovery and bypass deferred/failing workflow readers while canonical list/open/select/resume/readiness remain authoritative. [Backend proof](evidence/phase-2.md#task-41), [client/projection proof](evidence/phase-2.md#task-42).
- Initial pending cards, local retry, owned navigation/errors, return cancellation, late creation and metadata/authority reconciliation pass mounted tests and affected UI/quality sweeps (196 tests across 33 files). [Ownership proof](evidence/phase-2.md#task-44), [scenario map/sweep](evidence/phase-2.md#task-45).
- Remaining owner: tasks 5.1–5.4 for representative default backend/client/browser acceptance, cold-start versus ready-server discovery/card/open/health and journal-heavy measurements, whole-change regressions and final closure. Startup recovery is preserved; no latency SLA or whole-change closure claimed.

Investigation context: [follow-up findings and read-only probes](investigation.md). Those observations do not close any implementation obligation.

## Audit summary

Dependency surface: no formal blocked-by changes. Existing shipped numeric read/set/revoke/preview/plans/current-authority, acoustic/caption/pacing, timeline generate/read/validate/readiness, workspace discovery/load and shell list/open/select/resume/readiness remain exposed or consumed; existing-operation compatibility belongs to tasks 2–5. No capability needs a planned deferral or unresolved owner. Sibling contextual cut review remains PIL-45–49 / improve-acoustic-boundary-recovery and is not a prerequisite.

External configuration: no new environment, credential, model/provider, binary, port, flag or storage dependency. Preserve current actionable acoustic setup failures; no new setup gap identified. Current historical index/records were consulted without claiming their old checks verify this repair. Reopened PIL-57 retains prior proof in the active record; PIL-24/55/58/59 remain historical closures under regression coverage.
