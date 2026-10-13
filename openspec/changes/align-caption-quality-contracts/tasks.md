<!-- PHASE-PLAN sections=3 tasks=10 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Canonical caption contracts (Sections 1–2 · heavy · 7 tasks)
  · Section 1: Global caption quality clock (3 tasks, heavy)
  · Section 2: Publication-compatible caption formatting (4 tasks, heavy)

Phase 2 — Current-project regeneration and proof (Sections 3–3 · medium · 3 tasks)
  · Section 3: Current production caption recovery (3 tasks, medium)

Boundary reasoning:
- Weak: production-project regeneration consumes the completed clock and formatter contracts and exercises invalidation rather than implementing the algorithms.

Why not an even split:
- Splitting the two caption behavior families further would add handoff cost; keep real adapter and formatter integration in one focused contract phase.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> All records below are Open proposal obligations; listed proof has not yet run.

#### ICL-1: Production captions must share publication readability and one global quality clock

Status: Open
Project row: PIL-31
Source: Issue handoff plus proposal/design/specs dependency-surface and external-configuration audits
Needed by: `align-caption-quality-contracts`
Required closure:
- Inject one explicit production readability contract into narration defaults and quality policy without relaxing 20 cps; validate final serialized cue intervals or return actionable unsatisfied timing.
- Wire registered rich cues and canonical timeline into the real quality runtime without scene offsets or invented scene fallbacks; validate current clock/link evidence.
- Use normal upstream caption regeneration, export registration, timeline invalidation/regeneration and refreshed package-request inputs while preserving prior history and WAV identities.
Verification:
- Planned proof, not yet run: formatter/service-to-quality threshold-edge tests, production runtime multi-scene/later-segment mapping tests, and current-project export/timeline/request identity evidence.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Global caption quality clock

- [ ] 1.1 Build a production-runtime integration fixture with multiple scenes per narration segment and later segments, exact scene 3/15 cue examples and invalid/ambiguous/out-of-range linkage.
- [ ] 1.2 Remove double-offset transformation; preserve global rich cue intervals, use canonical timeline membership only for scene association, and return typed current-input issues for invalid clock/link evidence.
- [ ] 1.3 Verify real adapter-to-analyzer input and canonical coverage under the existing timeline boundary tolerance rather than testing only a copied transform.

## 2. Publication-compatible caption formatting

- [ ] 2.1 Create a dependency-neutral shared readability contract and inject it into normal narration formatter/service defaults and quality policy without changing the existing 20 cps ceiling.
- [ ] 2.2 Implement deterministic splitting/allocation and final millisecond-export validation under the analyzer's text-count convention, including clipping, safe gaps and custom-option compatibility.
- [ ] 2.3 Return cue/segment-linked unsatisfied-timing evidence when real available timing cannot fit; preserve text, narration/audio bounds, prior valid exports and truthful readiness.
- [ ] 2.4 Add formatter/service-to-quality tests for production defaults, threshold-edge rounding, dense speech, punctuation/two-line constraints and multiple segment global SRT/VTT/rich export consistency.

## 3. Current production caption recovery

- [ ] 3.1 Use the current project's normal Narration & Subtitles operations to regenerate and register caption exports with original source WAV identities; capture any impossible timing as explicit actionable unresolved evidence.
- [ ] 3.2 Generate the current canonical timeline and a fresh package request; prove old package/approval staleness, preserved historical exports and new input identities for successor authoring.
- [ ] 3.3 Run focused narration/timeline/quality integration suites and npm run build; update the caption runtime guide and record PIL-31 closure proof or exact remaining caption blocker without requiring unrelated audio or visual repairs.

