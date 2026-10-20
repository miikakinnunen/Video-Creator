<!-- PHASE-PLAN sections=4 tasks=13 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Allocation and production integration (Sections 1–2 · heavy · 7 tasks)
  · Section 1: Bounded deterministic caption allocation (4 tasks, heavy)
  · Section 2: Production timing, exports and readiness (3 tasks, heavy)

Phase 2 — Operator recovery and acceptance (Sections 3–4 · heavy · 6 tasks)
  · Section 3: Operator failure and recovery presentation (3 tasks, medium)
  · Section 4: Disposable media verification and completion (3 tasks, heavy)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion: UI recovery consumes the tested service diagnostics and current readiness semantics; the handoff captures synchronization windows, global allocation decisions and durable failure behavior before mounted/UI and media acceptance work.

Why not an even split:
- Keep the strongly cohesive allocator and global/export integration together; the second phase adds a distinct presentation surface and environment-dependent media acceptance rather than splitting a service invariant across runs.
<!-- END-PHASE-PLAN -->

## 1. Bounded deterministic caption allocation

- [x] 1.1 Add public `formatCaptionCues` regressions under `tests/26_align-caption-quality-contracts/` for the durable touching-phrase example, delayed display starts, early display ends, and a compact synthetic forward-choice/suffix failure derived without requiring mounted media; prove these fail before the correction.
- [x] 1.2 Implement documented default 300 ms synchronization windows with adjacent-silence borrowing, positive speech intersection, optional source-compatible settings and validation; preserve aligned text/timing, phrase identity, audio bounds and unchanged production limits. Cover both window edges, genuine silence, missing timing, long words and impossible inputs.
- [x] 1.3 Replace disconnected feasibility/preferred-forward selection with constructive deterministic allocation over candidate word groups, retaining a complete feasible continuation; add independent tiny-input exhaustive comparison, punctuation/split alternatives, rounding thresholds and a long-input regression without arbitrary feasibility cutoffs.
- [x] 1.4 Run focused formatter/export tests plus the TypeScript build; record the actual synchronization policy, allocation invariant, complexity and any remaining global-boundary assumptions for service integration.

## 2. Production timing, exports and readiness

- [x] 2.1 Apply the same allocation policy across segment joins through normal `generateSubtitleTiming` and global cue composition; cover previous/next/shared slack, suffix-sensitive joins, exact global millisecond thresholds, genuine no-slack failures, source bounds and offsets applied once.
- [x] 2.2 Verify rich JSON/SRT/VTT equality and actual production caption-analyzer acceptance, current cue-to-scene linkage, timeline generation/readiness and downstream staleness through real service boundaries. Preserve prior export snapshots and WAV identities, durable blocked state after restart, current manifest registrations, and successful recovery that clears failure.
- [x] 2.3 Correct constrained-group diagnostics and recovery wording without inventing local duration deficits; exercise missing alignment versus allocation failure. Run focused narration/timeline/export/quality suites and build, auditing current startup/routes and PIL-31 obligations before the phase gate.

## 3. Operator failure and recovery presentation

- [ ] 3.1 Extend the typed narration stage action with distinct caption-failure review guidance and update backend projection, guided primary action, all exhaustive label maps and button gates; retain explicit secondary timing retry with valid audio prerequisites and normal missing/stale-alignment guidance.
- [ ] 3.2 Render segment/cue IDs, meaningful available/required seconds and remediation; distinguish current subtitle failure from earlier named audio success, handle absent optional fields, and explain unchanged retries without promising success.
- [ ] 3.3 Add stage, typed route/client and mounted UI regression coverage for failure after audio success, reload, explicit retry, missing alignment and successful recovery through export/timeline guidance. Confirm neither stale completion nor a blocked operation is labeled successful.

## 4. Disposable media verification and completion

- [ ] 4.1 Document bounded synchronization and recovery in existing narration documentation, including explicit opt-in disposable-copy invocation, source-directory argument, existing offline runtime preflight/setup and actionable unavailable/skip results; introduce no implicit model downloads or new runtime configuration.
- [ ] 4.2 Implement and run the opt-in double-slit disposable-copy check through normal timing → export → timeline boundaries. Check original document/WAV and copied WAV hashes, preserved history, exact exported timestamps, analyzer limits, current coverage/registrations and tight-boundary synchronization. Report saved versus regenerated alignment and any approved-text/linkage blocker separately; do not force approvals or active state. Unavailable media/runtime is an explicit unexecuted check and leaves this obligation open.
- [ ] 4.3 Run relevant focused checks, mounted UI coverage, `npm run build`, the full suite in an environment that captures subprocess output, `openspec validate fix-caption-display-allocation --strict`, and final dependency/configuration/ledger audits. Report opt-in checks separately, preserve unrelated working changes, and close only obligations with exact current evidence.

Integration obligations: [integration-ledger.md](integration-ledger.md).
