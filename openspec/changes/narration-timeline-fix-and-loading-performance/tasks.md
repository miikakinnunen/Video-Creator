<!-- PHASE-PLAN sections=5 tasks=21 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Evidence compatibility and numeric read cost (Sections 1–3 · heavy · 12 tasks)
  · Section 1: Reproduce adapter identity and establish baseline (2 tasks, medium)
  · Section 2: Restore original evidence across production consumers (4 tasks, heavy)
  · Section 3: Reduce repeated numeric validation without changing authority (6 tasks, heavy)

Phase 2 — Discovery and browser integration (Sections 4–5 · heavy · 9 tasks)
  · Section 4: Expose lightweight manifest discovery (5 tasks, heavy)
  · Section 5: Verify application behavior and close integration obligations (4 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Weak cohesion between numeric evidence/validation internals and the additive discovery UI contract; hand off proven compatibility, measured residual cost and freshness decisions before browser integration.

Why not an even split:
- Original evidence and validation optimization share the same compatibility/race fixtures and stay together; route/client/state/UI wiring stays together with application acceptance.
<!-- END-PHASE-PLAN -->

Integration obligations: [standalone ledger](integration-ledger.md).
Current resume point: [Phase 2 Section 4 handoff — incomplete](handoff.md).

## 1. Reproduce adapter identity and establish baseline

- [x] 1.1 Add an isolated runtime integration fixture using real pronunciation source and timeline adapters, with a listening-confirmed existing-audio choice, unrelated corrected caption wording and raw versus sample-exact duration; reproduce rejection without changing source or decisions.
- [x] 1.2 Add a representative large history/553-group fixture and repeatable profiling harness; capture baseline preparation/resolver/canonicalization counts, CPU profile and numeric/current/timeline/list request latency, distinguishing microbenchmark from app measurements; count word/phrase scans, duplicate-set construction and both readiness reconciliation passes, and include accumulated narration transaction journals.

## 2. Restore original evidence across production consumers

- [x] 2.1 Define explicit original measured evidence and binding duration in internal timing/input contracts, trace readiness/raw-to-effective provenance and validate current audio/raw/script/group ownership; retain corrected/effective support and sample-clock media timing separately, including the 3.33e-7 raw/native difference that exceeds the scene matcher tolerance.
- [x] 2.2 Wire numeric runtime, production timing adapter, timeline input reader and acoustic reference preparation to the common validated evidence contract; fail closed on missing/inconsistent proof and preserve legacy/injected adapter behavior without arbitrary raw-file fallback. Share pure helpers only; prove numeric source reconstruction does not call production readiness recursively.
- [x] 2.3 Exercise real runtime paths for corrected captions and duration representation compatibility, unchanged persisted decision hashes/bytes and changed audio/raw measurements/group support/script ownership, missing listening confirmation and stale authority/cache negatives. Characterize full-input production/acoustic hash changes from original-evidence metadata; preserve saved pronunciation hashes while testing intentional downstream stale recovery and compatible-cache reuse.
- [x] 2.4 Generate a coherent production timeline/media/caption successor on a controlled isolated fixture; assert corrected captions, sample boundaries, coverage/downstream identities and normal obsolete pacing-blocker clearing, while independent unsafe-cut failures preserve prior state.

## 3. Reduce repeated numeric validation without changing authority

- [x] 3.1 Introduce operation-scoped invariant canonical binding preparation with exact old-algorithm compatibility across every group; cover optional measured phrases, omitted undefined fields, property insertion order, escaping/Unicode, changed group IDs and large suffix hashing cost.
- [x] 3.2 Reuse invariant recorded-evidence checks across history events while preserving every event/chain/revision/semantic/listening check and per-selected-expression issue tolerance; cover replaced/revoked decisions, different historical evidence and tampered histories. Reuse word/phrase indexes and invariant duplicate/support checks with equivalent issue attribution. Preserve distinct raw reconciliation and persisted-envelope validation; reuse pure work only when validated inputs/policies match.
- [x] 3.3 Factor the validated source/document read from UI projection and build compact readCurrent authority directly; preserve both source/document reads, actual-content comparison before reuse, activation/absence barriers, current-set/revocation rules and fresh mutation rechecks.
- [x] 3.4 Prove race/tamper behavior across UI and compact reads, including changed bytes with unchanged claimed hash/revision, script/media/timing/activation changes and no-document races; retain distinct PCM and registration identities and mutation concurrency behavior.
- [x] 3.5 Reprofile the representative fixture, assert deterministic shared-work reductions and unchanged binding/authority/evidence identities for identical validated inputs, separately accounting for intended identity changes from the evidence-adapter correction, and report remaining hashing/indexing/I/O/journal/overlapping-caller cost without introducing a longer-lived cache.
- [x] 3.6 Run focused numeric, caption/reconciliation and production timeline regression suites plus TypeScript build; review PIL-57/60 closure requirements and record Phase 1 decisions, measurements and unresolved limitations for the browser phase.

## 4. Expose lightweight manifest discovery

- [x] 4.1 Add a distinct typed discovery DTO and GET /api/projects/discovery backed only by workspace discovery, preserving invalid-manifest recovery and the existing canonical list/open/select/resume/readiness contracts and projection sequencing.
- [x] 4.2 Wire the default route and typed API client; add real-service route tests showing deferred or failing workflow readers are not called by discovery and canonical list/dashboard routes retain authoritative progression.
- [x] 4.3 Switch initial frontend loading to discovery and render explicit pending cards with title/update metadata and Open project, omitting fabricated stage labels/counts; retain authoritative open/resume navigation and keep card failures local and retryable.
- [x] 4.4 Reconcile discovery metadata and authoritative dashboard/mutation summaries with project/request-generation guards, including open/create successes and failures, return-to-browser cancellation, owned pending/error slots and creation completion that updates cards without reclaiming navigation; avoid automatic full-workspace status fan-out and preserve explicit inspection/project switching behavior.
- [x] 4.5 Add mounted frontend tests for delayed workflow alongside another project, pending/error/retry cards, correct authoritative resume, refresh/create/reopen interactions and late responses after newer dashboard/mutation results or project switches. Cover A-open/B-open/B-success/A-success, stale open failures during newer work, return-to-browser before completion and create completion after newer navigation.

## 5. Verify application behavior and close integration obligations

- [ ] 5.1 Run default backend/client/browser acceptance on an isolated representative project or copy: initial cards appear without full readiness work, another project remains accessible, project open uses authoritative state and confirmed choices reach timeline generation without source/history rewrites. Report any additional independent blockers separately.
- [ ] 5.2 Compare before/after numeric and initial discovery/list/open latency and backend health responsiveness under the same representative workload; separately measure cold startup/image recovery, ready-server discovery/cards, and journal-heavy reads while preserving startup/recovery barriers; retain CPU/work-count evidence and scope limitations, without inventing an SLA or relying on scratch probe files.
- [ ] 5.3 Run affected shell/workflow/numeric/timeline/caption/package regressions, npm run build, the full test suite and git diff --check; verify keyboard/narrow browser layout and that no TTS/recognition, new configuration or live-project mutation was introduced by read/discovery changes.
- [ ] 5.4 Audit runtime reachability, dependency/configuration ownership and reciprocal local/project ledger links; close PIL-57/60/61 only with concrete current evidence, preserve sibling PIL-45–49 scope and record final limitations.
