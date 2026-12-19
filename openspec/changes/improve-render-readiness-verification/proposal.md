## Why

Book of Enoch's isolated Render request returned usable blockers after 9m 56s on Linux storage and 12m 32s on a disposable copy on the project drive while the operator played a game. The existing five-minute runtime budget prevented those results from reaching the shell, and the mounted replay measured 138 project-wide pronunciation reference resolutions in each of two concurrent workers. [Issue and original observations](../../../planning/issues/2026-12-19-book-of-enoch-render-readiness-timeout.md)

## What Changes

- Give default Render inspection and production-workflow reads a shared 30-minute backend ceiling. Align the inspection worker and the browser observations that wait for these reads, including background dashboard and retry paths.
- Preserve typed blockers, readable sibling evidence, read-only retry, cancellation, and admission until cleanup. Keep the existing five-second tool-discovery cap and separate execution limits.
- Prepare the complete pronunciation reference once per validated input snapshot within a pacing verification pass. Reuse it for boundary binding, recorded-evidence reconstruction, and validation while keeping per-boundary acoustic and native audio checks, final source and review rereads, and independent render launch checks.
- Verify and time blocked reads and fully ready preflight separately. Treat 30 minutes as a finite backstop. The two measured runs used different storage, workload and instrumentation conditions and returned blockers.

## Capabilities

### New Capabilities

### Modified Capabilities

- `storyboard-renderer-output` updates the bounded preflight and ready-outcome contract.
- `local-frontend-backend-shell` aligns read and retry budgets across startup, the inspection worker and browser while retaining current observation ownership.
- `production-timeline` requires pass-scoped pronunciation reference preparation with currentness and per-boundary acceptance preserved.

## Impact

The default renderer, render inspection worker, package-request worker, aggregate production workflow, timeline verifier, and inspection-bearing shell reads are affected. Shared readiness constants, focused regressions, and the existing runtime documentation carry the updated policy. The change uses the installed tools and the saved evidence formats. Journal scan changes, cross-worker sharing, and the separate selected-handoff issue are outside this scope.
