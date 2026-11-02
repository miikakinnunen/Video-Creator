<!-- MID-PHASE-HANDOFF:2 -->
# Phase 2 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume Phase 2; this is not phase completion.

**Change/schema/branch:** `narration-timeline-fix-and-loading-performance` / `spec-driven` / `narration-timeline-fix-and-loading-performance`.
**Trigger:** Section 4 completed; recommendation was continue with stable contracts; user chose: write handoff and stop for a fresh session.
**Boundary assessment:** Session loaded startup artifacts, Phase 1 evidence and discovery/App/reducer contracts; no context meter was supplied. Section 5 has four broad application/measurement/regression/closure tasks, with no unresolved contract decision. Recovery is explicit from code, exact proof commands and ownership below. [Assessment and user choice](evidence/phase-2.md#section-4-continuation-assessment).
**Progress:** 17/21 overall · Phase 2: 5/9 complete. Phase 1 complete; Phase 2 incomplete.
**Completed section:** 4 — Expose lightweight manifest discovery (4.1–4.5).
**Next section:** 5 — Verify application behavior and close integration obligations.
**Last completed task:** 4.5 — mounted frontend scenarios and affected regression sweep.
**Next task:** 5.1 — isolated default backend/client/browser acceptance: initial cards without full readiness work; another project accessible; authoritative open; confirmed choices reach timeline generation without source/history rewrites. Report independent blockers separately.
**Test directory:** `tests/33_narration-timeline-fix-and-loading-performance/`.
**Build check:** `npm run build` (retained exactly; [approval and proof](evidence/phase-2.md#approved-interfaces-and-session-scope), [latest build](evidence/phase-2.md#task-45)).
**Interface approval:** User approved Phase 2 with "i do"; unchanged. Reuse this approval on verified incomplete-phase resume; no new phase approval is needed.

**Focused verification:**
- `npm test -- tests/33_narration-timeline-fix-and-loading-performance/discovery-browser.frontend.test.tsx tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx --maxWorkers=2` — passed 4 files / 63 tests ([task 4.4](evidence/phase-2.md#task-44)), retained in the subsequent broader sweep; rerun this focused command on resume.
- The exact broader executed commands passed 26 files / 155 tests and 7 files / 41 quality/assessment tests; [commands/results/scenario map](evidence/phase-2.md#task-45). `npm run build` and `git diff --check` passed. These are focused Section 4 checks, not the final gate.
- Prior socket/producer smokes can require execution outside the restricted sandbox; preserve assertions and use current escalation policy for infrastructure denials.

**RED/GREEN evidence since previous handoff:**
- 4.1 route RED 404 → typed manifest-only discovery, valid/invalid recovery and zero workflow reads; [proof](evidence/phase-2.md#task-41).
- 4.2 client RED missing method → default typed route/client; deferred/failing workflow bypass and unchanged canonical projections; [proof](evidence/phase-2.md#task-42).
- 4.3 initial App still invoked expensive list → discovery/pending cards, local retry and authoritative stage; [proof](evidence/phase-2.md#task-43).
- 4.4 seven failing mounted ownership cases → guarded navigation, metadata/authority merge and creation reconciliation; all 14 mounted scenarios plus inspection/package regressions pass; [proof](evidence/phase-2.md#task-44).
- 4.5 verification reuses these behavior-cycle tests; affected UI fixtures now return real discovery metadata and obsolete initial Resume selectors are updated; [scenario map/sweep](evidence/phase-2.md#task-45).

**Changed public surfaces and carried decisions:**
- [Shell contracts](../../../src/shared/shell-contracts.ts): additive `ShellDiscoveredProjectDto` (`projectId`, `folderName`, `title`, `source`, `updatedAt`, `workflowStatus: "pending"`) and `ShellProjectDiscoveryDto` (`projects`, existing `invalidProjects`). No stage/progress or host paths in discovery. `ShellProjectSummaryDto` remains authoritative.
- [Backend server](../../../src/backend/server.ts): static `GET /api/projects/discovery` calls only injected workspace discovery. Existing list/open/select/resume/readiness still use canonical projection. Preserve sources-before-consumers, sequential first-use approval reads, post-domain manifest reload, and onReady sequential image recovery. Discovery does not bypass cold startup.
- [API client](../../../src/frontend/api-client.ts): required `discoverProjects()` calls the additive route; `listProjects()` retains its authoritative contract.
- [App](../../../src/frontend/App.tsx), [state](../../../src/frontend/app-state.ts): initial discovery and explicit Refresh projects only; no automatic workspace readiness fan-out. `ShellBrowserProjects` unions pending metadata and authoritative summaries. App supplies monotonic request IDs; reducer guards discovery/navigation/creation/workflow ownership and project revision. Optional action `requestId` retains older synchronous reducer callers. Metadata refresh preserves newer progress; stale opens cannot restore dashboard/task selection or release newer pending/error slots. Return to browser cancels navigation; creation summary survives failed open, and late creation reconciles cards without navigation takeover. Keep explicit stage inspection and package-task state guards.
- [Cards](../../../src/frontend/presentation-components.tsx): `DiscoveryProjectCard` shows pending/title/update/Open with local error/retry, no stage/count; authoritative `ProjectCard` retains progress and now supports owned pending/error UI.
- Phase 1 remains binding: exact saved original-evidence bindings/documents; original binding duration separate from corrected captions/native playback and `1e-7` scene tolerance; independent numeric source reconstruction (never production readiness recursion); operation-local pure preparation only; per-selected-expression history checks; actual-content equality before validation reuse; both source/document rereads, activation/absence barriers, mutation rechecks; distinct PCM/registration identities. Full-input metadata can intentionally stale downstream plans/caches and requires explicit regeneration, never source/history rewrites. Complete result alternatives/routes/conventions: [Phase 1 public-surface audit](evidence/phase-1.md#phase-1-public-surface-and-integration-audit).
- No cross-request cache/coalescing, journal compaction, startup relocation, new configuration or live-project mutation. Both raw reconciliation and persisted-envelope replay remain independent. Numeric resolution is not acoustic/native safety or full render readiness.

**Required context:**
- Complete [tasks/phase plan](tasks.md), [proposal](proposal.md), [design](design.md); complete [shell delta](specs/local-frontend-backend-shell/spec.md) and [shipped shell](../../specs/local-frontend-backend-shell/spec.md). Section 5 must verify the real path and preserve the stated startup/navigation boundaries.
- Complete [numeric delta](specs/numeric-speech-normalization/spec.md), [timeline delta](specs/production-timeline/spec.md), [shipped numeric](../../specs/numeric-speech-normalization/spec.md) and [shipped timeline](../../specs/production-timeline/spec.md) before their acceptance/final audits. Read [Phase 1 public-surface audit](evidence/phase-1.md#phase-1-public-surface-and-integration-audit) and linked source contracts before consuming them.
- [Backend startup](../../../src/backend/start.ts), server/client/state/card surfaces above; [route tests](../../../tests/33_narration-timeline-fix-and-loading-performance/project-discovery.test.ts), [mounted tests](../../../tests/33_narration-timeline-fix-and-loading-performance/discovery-browser.frontend.test.tsx), [shared UI fixture converter](../../../tests/33_narration-timeline-fix-and-loading-performance/discovery-fixture.ts).
- [Profiling methodology/results](evidence/profiles/README.md), [after summary](evidence/profiles/after-summary.json), baseline/CPU profiles, and `tests/33_narration-timeline-fix-and-loading-performance/{run-profile.mjs,profile-numeric-reads.ts,large-history-fixture.ts}`. Use comparable workloads; separately measure cold process/image recovery, ready-server discovery/cards/open, journal-heavy reads and health responsiveness. Current profiles are diagnostic and instrumented, not an SLA or production-scale acceptance.
- [Local ledger](integration-ledger.md), [project index](../../../planning/integration-ledger.md), [project archive](../../../planning/integration-ledger-closed.md) (relevant blocks only); shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

**Supporting evidence:**
- [Phase 2 approval/resume audit](evidence/phase-2.md#approved-interfaces-and-session-scope), [tasks 4.1–4.5](evidence/phase-2.md#task-41), [scenario map/current regressions](evidence/phase-2.md#task-45), [handoff verification](evidence/phase-2.md#section-4-handoff-verification).
- Phase 1 [binding](evidence/phase-1.md#task-31), [history/index](evidence/phase-1.md#task-32), [compact](evidence/phase-1.md#task-33), [race](evidence/phase-1.md#task-34), [profiles/identity](evidence/phase-1.md#task-35), [runtime successor/cache/safety](evidence/phase-1.md#task-36), [full Phase 1 gate](evidence/phase-1.md#phase-gate). Historical completed-phase handoff retained [here](evidence/phase-1.md#superseded-handoff--completed-phase-1-historical).

**Integration ledger state:** Project: 50 Closed / 3 Deferred / 6 In progress / 2 Open. Local: 3 In progress. ICL-1 ↔ PIL-57 repair, ICL-2 ↔ PIL-60 optimization and ICL-3 ↔ PIL-61 discovery all remain In progress; reciprocal links/statuses verified. No closure transition. Sibling PIL-45–49 unchanged; Deferred PIL-6/36/37 remain unrelated named future owners.
**Unresolved obligations:**
- 5.1: representative isolated default backend/client/browser/timeline acceptance, source/decision byte preservation and independent blocker reporting.
- 5.2: comparable startup/discovery/list/open/health/journal-heavy measurements. Existing micro reduction (~6.7s → ~250ms) and small app samples do not prove these results.
- 5.3: affected and full suite, exact build, keyboard/narrow layout, no new configuration/TTS/recognition/live-data mutation audit.
- 5.4: current runtime/config/dependency and reciprocal ledger closure audit; close PIL-57/60/61 only with concrete final proof. No Phase 2/full-change gate or render-readiness claim yet.

**Working tree:** Uncommitted Section 4 implementation/tests/artifacts/ledgers; preserve all edits. No repository-local smoke server/PID/browser artifacts were created. Temporary test workspaces were cleaned by fixtures.
**Resume:** Clear context → `$openspec-apply-change narration-timeline-fix-and-loading-performance` (or `/opsx:apply narration-timeline-fix-and-loading-performance`). Cross-check this incomplete-phase handoff and rerun its focused checks; continue at 5.1 using the unchanged Phase 2 interface approval.
<!-- END-MID-PHASE-HANDOFF:2 -->
