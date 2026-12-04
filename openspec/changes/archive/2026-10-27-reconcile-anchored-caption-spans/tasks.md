<!-- PHASE-PLAN sections=4 tasks=17 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Versioned correspondence and source captions (Sections 1–2 · heavy · 8 tasks)
  · Section 1: Contract and real-case regression (3 tasks, medium)
  · Section 2: Reconciliation and source captions (5 tasks, heavy)

Phase 2 — Production consumers and operator completion (Sections 3–4 · heavy · 9 tasks)
  · Section 3: Pacing, acoustic consumers and frozen output (4 tasks, heavy)
  · Section 4: Operator workflow and end-to-end acceptance (5 tasks, heavy)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion; a tested, versioned effective-unit contract is a concrete handoff before adapting all production consumers. Phase 1 does not establish end-to-end usability or close downstream obligations.

Why not an even split:
- Keep the resolver and its source formatter/cache together; splitting those across phases would leave the central representation unverified.
<!-- END-PHASE-PLAN -->

Current apply state: **Implementation verified — 17/17 tasks**, both phases complete. [Final gate and closure proof](evidence/phase-2.md#final-gate). [Completion notice](handoff.md).

Integration obligations and planning audits: [integration ledger](integration-ledger.md) · [planning audit](planning-audit.md).

## 1. Contract and real-case regression

- [x] 1.1 Inventory all word-based formatter, semantic/acoustic, pacing/export, stage and package consumers; compare the delta against canonical specs and archived v1/v2 proof, preserving unaffected behavior and sibling ownership.
- [x] 1.2 Capture a portable regression for the Story of Jesus original “but a”/“to” mismatch and later false “cannot”/“who” diagnostic; include one-to-many, many-to-one, adjacent errors, punctuation, repeated anchors, sentence edges, insertion/removal and explicit token/time-bound cases.
- [x] 1.3 Define algorithm-3 effective-unit/span proof and serialization contracts; freeze algorithm-2 validation alongside existing v1 semantics and add version dispatch/tamper/hash/order/coverage regression cases before producing new envelopes.

## 2. Reconciliation and source captions

- [x] 2.1 Implement bounded complete monotonic correspondence and unique original-context anchors without provisional correction drift or corrected-anchor chaining; reject ambiguity, protected differences and unsupported passage sizes at the original region.
- [x] 2.2 Resolve approved character/token ranges and punctuation into measured-word or indivisible replacement units, including positive-support omissions and auditable extra-recognition removals, preserving raw text/IDs/timing/confidence/audio.
- [x] 2.3 Generalize source caption allocation and JSON/SRT/VTT publication to effective units with existing hard/soft rules, final millisecond checks and precise indivisible-span formatting failures; test unchanged numeric/compound and normal-word cases.
- [x] 2.4 Retain valid source-bound raw alignment separately from failed correspondence/caption readiness and wire generate/reuse-current through one resolver; audit coarse adapter lexical gating, preserve model/confidence/runtime failure categories, and prove cached retry invokes no inference.
- [x] 2.5 Persist original-location unresolved diagnostics and correction history with source-binding rechecks, stale invalidation and race/write-failure recovery; run source/legacy gates and capture the effective-unit contract for the next phase without claiming downstream completion.

## 3. Pacing, acoustic consumers and frozen output

- [x] 3.1 Update timeline input readers, semantic scene correspondence and source coverage to consume replacement spans; prove an interior token-count mismatch does not obstruct a later valid scene boundary.
- [x] 3.2 Adapt existing acoustic context/reference/cache validation to span-to-original support; prevent synthetic measured-word evidence and internal span cuts, preserve strict independent acoustic/PCM checks, and test exact scene/span recovery where no compatible boundary exists.
- [x] 3.3 Map whole effective units through source-to-production timing and shared paced caption allocation; verify scene clearing, no pause-bridging cues, unchanged source samples and consistent JSON/SRT/VTT/provenance after restart.
- [x] 3.4 Verify current request preparation, frozen package member identities and actual rendered captions consume the corrected paced successor; preserve prior approved bytes and stale old requests/packages through existing lifecycle rules.

## 4. Operator workflow and end-to-end acceptance

- [x] 4.1 Wire typed service/entrypoint/default startup/HTTP/client/stage results for automatic correction success and durable unresolved recovery; retain existing route/mode compatibility, missing/stale-cache behavior and ordinary next-action semantics.
- [x] 4.2 Update both Narration render paths to show non-blocking inspectable replacement details/listening guidance on success and exact original-conflict recovery on failure; verify reload, prior-success labeling, deduplication and obsolete asynchronous responses in mounted frontend tests.
- [x] 4.3 Implement the approved narrow missing-article following-word support policy with public RED and frozen historical reads; exercise a disposable copy of all six existing Story of Jesus WAVs through source captions, pacing and package/render preparation without script edits or TTS; retain a blocker inventory and portable evidence, prove the original mismatch is automatically repaired and distinguish any unrelated acoustic/runtime blocker explicitly.
- [x] 4.4 Add a reproducible deterministic full source → paced captions → frozen package → rendered output regression that passes independently of workstation project availability, plus real-project instructions and any real-model opt-in evidence needed to substantiate spoken synchronization.
- [x] 4.5 Document versioned bounds, span timing, automatic behavior, explicit cached refresh, relevant existing runtime setup and failure recovery; run focused/full tests, TypeScript build and strict OpenSpec validation, then audit public surfaces/dependencies/configuration/ledgers and retain exact proof before closure.

[Follow-up on listening review for blocking caption mismatches](listening-review-follow-up.md)
