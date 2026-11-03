# Follow-up code investigation

Date: 2026-11-02. Scope: read-only source review and isolated in-memory probes for this proposal. No application implementation or production project mutation was performed. These observations refine planning; implementation regression checks remain unexecuted and all integration obligations remain Open.

## 1. Broader hashes include the complete timing representation

Sources: [production authority](../../../src/timeline/numeric-reference-authority.ts), [acoustic binding](../../../src/timeline/scene-acoustic-boundaries.ts), [pacing validation](../../../src/timeline/pacing-validation.ts).

`hashNumericProductionAuthority` and `sceneSpeechEdgeBindingHash` serialize all of `speechTiming`. Adding even an otherwise unused evidence field changes both identities. Saved group binding compatibility does not imply compatibility for every downstream identity.

Executed probe: using `node --import tsx --input-type=module -e`, construct `spanTimelineFixture()`, match scene boundaries, clone its inputs and assign `changed.speechTiming.originalEvidence = structuredClone(inputs.speechTiming.segments)`. Compare original/changed reference results, production hashes and acoustic bindings. Observed: resolved reference unchanged = true; production hash changed = true; acoustic cache binding changed = true. The additional field is a probe, not a chosen production field name or implementation.

Decision: preserve saved pronunciation hashes; keep conservative downstream full-input hashing and allow explicit regeneration where representations change. Test old-history preservation, stale readiness, compatible reuse and regeneration/package prerequisites. Pure optimization must still preserve hashes for identical validated inputs.

## 2. Sharing the readiness reader would create a cycle

Sources: [numeric source runtime](../../../src/narration/numeric-speech-runtime.ts), [production timing service](../../../src/narration/production-speech-timing-service.ts), [numeric correction replay](../../../src/narration/script-word-reconciliation-v4.ts).

Production timing readiness calls `readNumericContext` → numeric `readCurrent`. The numeric source runtime reconstructs support through raw validation and V3 reconciliation, independently of production readiness. Production readiness already returns raw `timing` alongside effective representations; the production timeline adapter drops that distinction.

Decision: share pure evidence preparation/validation helpers, retaining independent I/O and freshness boundaries. Never route numeric source reconstruction back through production readiness.

## 3. Raw duration cannot replace playback timing globally

Sources: [timeline adapter](../../../src/timeline/production-timeline-runtime.ts), [scene matcher](../../../src/timeline/scene-speech-boundaries.ts).

The scene matcher rejects timing/narration duration differences exceeding `1e-7` seconds. Executed arithmetic probe: `Math.abs(23.722667 - 23.722666666666665)` returns `3.3333333604446125e-7`, greater than that tolerance. Substituting raw duration into the playback-facing timing structure would introduce another blocker.

Decision: carry original binding duration separately while retaining normalized playback duration and existing tolerance. Validate both paths in one runtime fixture.

## 4. Repeated traversal and two different reconciliation checks remain

Sources: [group resolver](../../../src/timeline/numeric-acoustic-references.ts), [production timing readiness](../../../src/narration/production-speech-timing-service.ts).

The resolver uses repeated `rawIds.indexOf`, full word-ID set construction inside the group loop and phrase membership scans. Readiness separately reconciles current raw timing and replays the persisted correction envelope. The latter checks have different purposes and cannot simply replace each other.

Decision: profile scans/index construction and both reconciliation passes; reuse operation-local indexes/invariants and pure preparation only where semantics and validated inputs/policies are identical. Keep negative support and persisted-envelope tests. No measured latency reduction is claimed by this inspection.

## 5. Existing project-open results have no request ownership

Sources: [App open handling](../../../src/frontend/App.tsx), [state reducer](../../../src/frontend/app-state.ts).

Executed reducer probe with `initialShellAppState`: dispatch open-start twice, success for B, then success for A. Observed selected project after late A = A. The current actions do not identify the owning open request. `route-error` can also clear unrelated pending slots. Existing creation completion selects its dashboard unconditionally.

Decision: guard open/create successes and failures, not only discovery refreshes. Newer navigation and return-to-browser invalidate older ownership. Late creation may reconcile browser data but cannot reclaim navigation. Add mounted tests for success/failure ordering and owned pending slots.

## 6. Startup and accumulated journals impose separate costs

Sources: [server startup hook](../../../src/backend/server.ts), [image recovery](../../../src/visual-materialization/production-scene-images.ts), [activation stamp](../../../src/narration/narration-activation.ts).

`onReady` discovers all projects and awaits sequential image recovery before serving routes. Recovery includes cleanup and a synced storage probe. Activation stamps scan/hash journals and call recovery scans before/after; projects with transaction history have more barrier I/O. The actual contribution of these paths has not been measured.

Decision: separate cold startup/server-ready latency from ready-server discovery/card/open latency, and include accumulated journals in profiling. Preserve startup recovery and transaction detection. Startup recovery relocation, journal compaction or a persistent epoch/index are outside this fix; report residual costs rather than implying the new discovery endpoint bypasses them.
