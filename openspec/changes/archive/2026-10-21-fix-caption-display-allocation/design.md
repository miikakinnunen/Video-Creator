## Context

See [investigation](investigation.md) and [issue handoff](../../../planning/issues/2026-10-20-caption-allocation-failure.md). The formatter caps starts at aligned first-word starts, requires complete last-word coverage, and combines backward latest-start feasibility with forward preferred allocation without retaining a constructive continuation. Touching phrases fail even when their display intervals can accommodate the required gap. Existing service code already shortens display intervals at segment boundaries, consistent with the archived caption design clarification.

The formatter owns allocation, the narration service owns persistence and global cue composition, the export bundle owns common serialized intervals, and the canonical timeline owns scene association. The quality reader preserves those global intervals. Keep these module boundaries.

## Goals / Non-Goals

**Goals:** Deterministic feasible caption allocation within a documented synchronization policy; unchanged publication limits and source evidence; truthful persisted failure and operator recovery; integration proof through timeline readiness.

**Non-Goals:** Editing the original double-slit project, rewriting narration, regenerating WAVs, changing transcription to match approved text, relaxing quality thresholds, new alignment providers, package generation or rendering. Saved alignment text equality with the approved script remains a separate validation question.

## Decisions

### 1. Define bounded synchronization windows independently of word evidence

Use integer millisecond display intervals. Default tolerance is 300 ms for display edge displacement into neighboring speech: a cue may start up to 300 ms after its first word starts, end up to 300 ms before its last word ends, or overlap neighboring speech by at most 300 ms at either edge. It must positively intersect its own aligned speech span. It cannot leave its own measured segment or change source text, phrase membership, words, timing, or audio.

Retain existing borrowing of actual surrounding silence: the start window extends to the previous word end (or segment start) when preceding silence is longer than 300 ms; the end window extends to the next word start (or segment end) when trailing silence is longer. This preserves the existing preceding-silence regression without permitting arbitrary shifts across speech. All display durations still lie in 0.4–7 seconds. A configurable tolerance, if exposed to injected callers, is optional, finite and nonnegative with the production default; no UI setting or new machine configuration is needed. Validate on the final rounded clock.

The read-only feasibility experiment succeeds for all six saved segments even with the stricter symmetric 300 ms window. This supports the default, but does not substitute for regression, cross-segment or synchronization review. Changing the default to accommodate an unexplained failure requires a design/spec revision, not an automatic fallback.

Alternatives: requiring full aligned coverage causes the demonstrated false rejection; removing timing anchors entirely permits visibly unrelated captions; relaxing reading speed or gaps violates publication behavior.

### 2. Retain constructive allocation witnesses

Enumerate contiguous candidate groups within each phrase, respecting line layout, Unicode/JS text count, minimum reading time and maximum duration. Each candidate has a start window, end window and minimum/maximum display duration. Solve ordered candidates using dynamic programming over word boundaries, retaining the earliest reachable completion and predecessor allocation at each boundary. Earlier completion dominates later completion for future feasibility because a subsequent cue can wait; retain additional states only if added optimization constraints invalidate that dominance. Recover an actual complete path before committing any cues.

For a candidate with previous completion P, start window [L,U], end window [A,B], required duration R and maximum duration M, compute earliest start S=max(P+gap,L,A-M) and end E=max(A,S+R). Accept only S<=U, E<=B and E-S<=M. Include positive intersection in the windows. Store S/E plus the predecessor. This avoids scalar feasibility values disconnected from the chosen forward schedule. Round required durations conservatively and test the actual analyzer division at exact floating thresholds.

Use stable word/candidate ordering and stable tie breaks. Prefer low synchronization deviation and punctuation only among proven complete feasible paths; never let a local preference discard the only continuation. Prune by line capacity instead of arbitrary word-count/search-budget cutoffs. Document complexity and test a long dense segment; do not mislabel resource exhaustion as infeasible speech. An exhaustive tiny-input oracle should compare public formatter outcomes against the same declared constraints, independently of production internals.

### 3. Allocate segment joins with the same policy

Account for the global 40 ms gap across adjacent segment boundaries during feasibility, not solely after committing segment-local choices. The preferred implementation solves all ordered segment candidates on a common integer global clock while constraining each cue to its own segment and phrase; return local times through the current formatter contract. Service globalization then adds offsets once and validates rather than inventing a second timing policy. If the service retains a separate boundary adjustment, it must enforce the identical synchronization windows and retain a feasible continuation; tests must demonstrate shared slack and suffix recovery across the join.

Rich JSON, SRT and VTT derive from the same final rounded intervals. Preserve quality's unchanged global clock and timeline cue association, including scene-crossing cues. Canonical audio duration never increases to fit captions.

### 4. Keep blocked evidence accurate and durable

Retain `caption-timing-unsatisfied` and optional persisted `captionFormattingIssues`; use existing segment/cue/remediation fields. Report the actual constrained group/window, its available seconds and minimum readable seconds when those values explain failure. A remaining-segment reading-time lower bound is not proof of a particular cue's infeasibility. Synchronization, layout and missing-word-timing blockers should explain their own constraint rather than inventing a numeric deficit or claiming re-alignment must help.

Keep current failure/history behavior: snapshot successful exports before replacement, withdraw invalid current cues/exports/registrations, block export/timeline/render readiness after restart, preserve historical bytes and audio, and clear failures only on successful successor generation. Verify current startup and route wiring; no new service registry is needed.

### 5. Distinguish formatting recovery in the stage contract and UI

Add a typed recommended action such as `review-caption-failure` for verified audio plus a durable formatting blocker. It takes precedence over generic missing-cue timing guidance. Retain explicit timing retry as an enabled secondary action, with neutral wording that unchanged evidence may repeat the failure. Missing or hash-stale alignment continues to recommend timing generation. Update every exhaustive action mapping, backend projection, guided primary-action target and button gate together.

Render segment/cue identities, meaningful measured/required seconds and remediation. Show current blocked subtitle status prominently and label prior `lastSuccess` as the earlier named operation; never call a blocked outcome successful. Preserve issue display without optional numeric fields and after browser reload. Use mounted UI tests through typed client/route boundaries as well as pure stage tests.

### 6. Verify saved media on a disposable copy

Provide an explicit opt-in local check that copies the project to a writable temporary workspace and invokes normal timing → subtitle export → timeline services/routes. Preflight the source directory and existing local alignment runtime with actionable setup references from `docs/narration-runtime.md`; absent source media must be an explicit skip/unavailable result, never a passing real-media check. Reuse existing offline runtime verification; do not download models implicitly.

Hash source documents and all WAVs before/after; verify copied WAVs and preserved history. Use normal freshness checks instead of accepting alignment by age or hash alone. If the normal timing operation re-aligns unchanged audio, retain the saved-alignment reproduction separately and report whether approved-text linkage changes. Confirm exact rich/SRT/VTT intervals, analyzer compatibility and current timeline coverage. Never hand-edit approvals, narration state or manifest registrations to force success. An unrelated editorial/linkage blocker must be reported and resolved through its normal operation on the copy; do not claim pipeline closure while it remains blocked.

## Risks / Trade-offs

- Synchronization can look poor despite numeric validity → enforce the bounded windows and inspect representative tight boundaries on the copy; document any unavailable playback proof.
- Rounding or global offsets can reintroduce over-limit cues → final exported-clock/analyzer assertions at local and global thresholds.
- Feasibility optimization can become expensive → bounded line-capacity enumeration, predecessor DP, long-input regression and independent tiny oracle.
- UI action changes can disable retry or mislabel old success → exhaustive typed mappings and mounted failure/reload/recovery coverage.
- PIL-31 has unfinished prior closure → preserve its evidence and original ownership, add this correction's explicit required closure, and do not close its wider obligation on formatter tests alone.
- Restricted environments have previously lost subprocess output → report environment failures separately and run required full checks in a working execution environment.

## Migration Plan

No persisted schema migration or automatic project rewrite. Older optional issue/option fields remain accepted. Deploy code, then regenerate timing/exports/timeline through normal operations when requested. Preserve previous artifact versions and invalidate downstream package readiness for changed caption identities. Rollback restores code; retained history stays inspectable without promoting incompatible exports as current.

## Audit Conclusions

There are no declared `blocked-by` changes. Shipped narration, shell, timeline and quality specs are the dependencies; their affected public interfaces are mapped in [integration-ledger.md](integration-ledger.md#dependency-surface-audit). This correction consumes their existing timing/export/readiness and scene/quality boundaries, adding no unowned dependency capability. Unrelated source generation, render execution and quality review operations retain their existing owners.

No new package, binary, credential, port or environment variable. Real-media verification uses the existing optional local runtime and an explicitly supplied source directory, with preflight/setup requirements owned by task 4.2 and ICL-3. Project ledger PIL-31 is reused; no archived closure is reopened or treated as current passing proof.

## Open Questions

No user decision blocks proposal readiness. Implementation must derive a durable compact forward-choice counterexample and confirm the normal disposable-copy path; these are explicit tasks, not facts established by the feasibility probe.
