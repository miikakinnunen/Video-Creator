## Why

An imported and explicitly approved render package can leave Start render disabled while preflight returns no response within a five-minute diagnostic deadline. Successful import and approval are also obscured by slow refreshes and obsolete authoring-recovery guidance, encouraging repeated mutations without explaining which readiness check needs attention.

Source: [render readiness issue](../../../planning/issues/2026-11-03-render-readiness-timeout.md). The timeout's root cause remains unmeasured. The archived `narration-timeline-fix-and-loading-performance` change improved numeric reads and discovery but explicitly retained expensive authoritative reads; this change builds on those optimizations.

## What Changes

- Measure the default preflight dependency graph, nested validation, overlapping reads and abandoned-request work before selecting the performance fix.
- Eliminate measured duplicate work within a bounded, consistent readiness operation, retaining current-byte, upstream, activation and approval checks plus independent render-launch revalidation.
- Give readiness an explicit deadline and typed check-specific failure/retry behavior; bound and clean up tool discovery processes rather than leaving unresolved checks behind an aggregate wait.
- Acknowledge successful import and approval immediately for the exact project/task/package, distinguish readiness checking from authoring failure, preserve readable evidence, and provide read-only retry after refresh failure.
- Verify default route/client/UI wiring, concurrency and stale-response protection, and record real-project before/after timings. Use the user-approved 30-second inspection deadline; the user accepted the measured 15.315-second successful readiness time. Report representative timings and bounded actionable failures separately.

## Capabilities

Implementation status (2026-11-07): bounded inspection, preparation reuse and
saved-action/retry UI are implemented. The user accepted ~15-second successful
readiness and approved a 30-second inspection deadline, retaining five-second
discovery and both full validation passes. Task 6.4's representative default
HTTP/real-tool measurements pass; task 6.5 completed the final whole-change gate.
See [current policy](design.md#current-timing-policy--approved-2026-11-07).

### New Capabilities

None.

### Modified Capabilities

- `storyboard-renderer-output`: Bounded, observable preflight with check-specific failures and fresh render-launch validation.
- `render-package-lifecycle`: Consistent operation-scoped readiness reuse without weakening package/member/approval authority.
- `local-frontend-backend-shell`: Bounded partial render resources, immediate mutation acknowledgment, explicit readiness refresh outcomes and read-only retry protected against obsolete responses.

## Impact

Affected areas: renderer service/runtime/tool adapters, package lifecycle and approval adapter integration, timeline/narration readers only where profiling establishes redundant work, backend render/workflow routes and projection, shared DTOs, typed client, React state and package presentation, existing preflight/start/tool/frontend suites, and render setup documentation. No new provider, credential, package schema, persisted approval format, or mandatory runtime dependency is planned.

No formal blocked-by change: required public contracts are already shipped. The unfinished `improve-acoustic-boundary-recovery` change remains independently owned. This proposal does not authorize package regeneration, repeated import/approval, source/media changes, or a live final render. Preserve the canonical-tail placement fix and existing approved content.
