## Why

An imported and explicitly approved render package can leave Start render disabled while preflight returns no response within a five-minute diagnostic deadline. Successful import and approval are also obscured by slow refreshes and obsolete authoring-recovery guidance, encouraging repeated mutations without explaining which readiness check needs attention.

Source: [render readiness issue](../../../planning/issues/2026-11-03-render-readiness-timeout.md). The timeout's root cause remains unmeasured. The archived `narration-timeline-fix-and-loading-performance` change improved numeric reads and discovery but explicitly retained expensive authoritative reads; this change builds on those optimizations.

## What Changes

- Measure the default preflight dependency graph, nested validation, overlapping reads and abandoned-request work before selecting the performance fix.
- Eliminate measured duplicate work within a bounded, consistent readiness operation, retaining current-byte, upstream, activation and approval checks plus independent render-launch revalidation.
- Give readiness an explicit deadline and typed check-specific failure/retry behavior; bound and clean up tool discovery processes rather than leaving unresolved checks behind an aggregate wait.
- Acknowledge successful import and approval immediately for the exact project/task/package, distinguish readiness checking from authoring failure, preserve readable evidence, and provide read-only retry after refresh failure.
- Verify default route/client/UI wiring, concurrency and stale-response protection, and record real-project before/after timings. Target successful local preflight under ten seconds on the investigated workload, with a bounded actionable failure when checks cannot finish.

## Capabilities

Implementation status (2026-11-06): the bounded inspection, duplicate-work
reduction and saved-action/retry UI are implemented, but the investigated
workload still times out and successful-ready performance remains unresolved.
The user authorized Section 6 of this same change for worker profiling,
measured optimization and representative ready verification. See
[follow-up tasks](tasks.md#6-resolve-representative-readiness-performance) and
[design](design.md#representative-performance-follow-up--section-6). This
continues the original requirement; no new capability or separate proposal.

### New Capabilities

None.

### Modified Capabilities

- `storyboard-renderer-output`: Bounded, observable preflight with check-specific failures and fresh render-launch validation.
- `render-package-lifecycle`: Consistent operation-scoped readiness reuse without weakening package/member/approval authority.
- `local-frontend-backend-shell`: Bounded partial render resources, immediate mutation acknowledgment, explicit readiness refresh outcomes and read-only retry protected against obsolete responses.

## Impact

Affected areas: renderer service/runtime/tool adapters, package lifecycle and approval adapter integration, timeline/narration readers only where profiling establishes redundant work, backend render/workflow routes and projection, shared DTOs, typed client, React state and package presentation, existing preflight/start/tool/frontend suites, and render setup documentation. No new provider, credential, package schema, persisted approval format, or mandatory runtime dependency is planned.

No formal blocked-by change: required public contracts are already shipped. The unfinished `improve-acoustic-boundary-recovery` change remains independently owned. This proposal does not authorize package regeneration, repeated import/approval, source/media changes, or a live final render. Preserve the canonical-tail placement fix and existing approved content.
