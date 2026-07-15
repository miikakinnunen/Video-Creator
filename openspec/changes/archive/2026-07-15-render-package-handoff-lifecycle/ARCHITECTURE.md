# Architecture: Render Package Handoff Lifecycle

## What This Slice Built

The system now has a durable boundary for the exact creative package that a person reviews and the renderer executes. A `video-render-package.v1` manifest binds local composition files, render settings, member hashes, and upstream artifact identities into one immutable package identity. The package can be validated, imported through agent handoff, activated without losing the previous good version, explicitly approved, checked for later changes, and passed to the renderer as frozen execution input.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/render-package/index.ts` | Defines the public manifest, identity, readiness, persistence, approval, and execution contracts; it does not expose storage paths. |
| `src/render-package/render-package-manifest.ts` | Validates the v1 manifest structure and cross-field rules; it does not inspect file bytes or current upstream state. |
| `src/render-package/render-package-hashing.ts` | Builds the canonical semantic projection and package hash while excluding versioning and persistence-only fields. |
| `src/render-package/node-file-inspector.ts` | Streams local files for size and SHA-256 checks and enforces lexical and real-path containment. |
| `src/render-package/render-package-members.ts` | Verifies declared members, rejects undeclared files, and closes local render references; the root `manifest.json` is intentionally not a self-hashed member. |
| `src/render-package/render-package-input-reader.ts` | Collects current upstream identities and member inspection results through injected readers. |
| `src/render-package/render-package-readiness.ts` | Purely compares bound and current evidence to return `ready`, `stale`, or `blocked` with precise issues and warnings. |
| `src/render-package/render-package-persistence.ts` | Stores immutable versions, publishes the active pointer last, registers the active manifest, records failed attempts, and compensates failed activation. |
| `src/render-package/render-package-service.ts` | Coordinates validation, import, rollback, state/history reads, freshness, approval metadata, and approved execution-input resolution. |
| `src/entrypoint/render-package-command.ts` | Provides the injected scriptable commands for validate, import, state, version, readiness, approval metadata, and execution input. |
| `src/agent-handoff/index.ts` | Adds the specialized `render-package` request/result contracts and structured recovery evidence. |
| `src/agent-handoff/agent-handoff-artifact.ts` | Validates the canonical manifest output declaration and preserves delegated package diagnostics. |
| `src/agent-handoff/agent-skill-handoff-service.ts` | Activates a package before publishing the handoff result and rolls activation back if publication fails. |
| `src/approvals/index.ts` | Adds `render_package` approval state and `render_package_preparation` workflow contracts. |
| `src/approvals/approval-workflow-service.ts` | Allows approval only for the current ready package identity and makes changed packages or inputs stale. |
| `src/render/index.ts` | Exposes package-aware preflight issues, frozen execution summaries, and package evidence recorded on render attempts. |
| `src/render/storyboard-renderer-service.ts` | Requires a current approved package, revalidates it immediately before execution, and renders its frozen HyperFrames entrypoint read-only. |
| `src/index.ts` | Root-exports the lifecycle factories, contracts, validators, and scriptable command. |
| `docs/render-package.md` | Documents the v1 contract, scripted/manual use, recovery paths, and ownership left to future changes. |
| `README.md` | Makes the render-package command and deferred runtime setup ownership discoverable. |
| `tests/15_render-package-handoff-lifecycle/render-package-representative-lifecycle.test.ts` | Demonstrates the complete public lifecycle, including staleness, retries, rejected successors, and recovery of the previous valid package. |

## How It Fits Together

    producer or fixture → canonical render-package handoff request
        → validate manifest, semantic hash, member closure, and upstream identities
        → activate immutable version and publish handoff result
        → approve the exact active package version/hash
        → renderer preflight resolves frozen execution input
        → Start render revalidates, runs the package entrypoint, and records evidence

Validation, readiness, and command failures return structured results containing stable issue codes and exact member or upstream identities. A failed activation or handoff publication records recovery evidence, removes the uncommitted successor, and leaves the previous active package readable. Missing, stale, or unapproved packages block preflight and Start render with actionable issues; no legacy composition is inferred and no package source is rewritten.

## Entry Points

- `src/render-package/render-package-service.ts :: createRenderPackageService` — start here for the complete package lifecycle and its consumer-facing boundary.
- `src/entrypoint/render-package-command.ts :: runRenderPackageCommand` — start here for scripted validation, import, inspection, and execution-input reads.
- `src/render/storyboard-renderer-service.ts :: createStoryboardRendererService` — start here to see how approval and freshness gate deterministic rendering.

## Key Decisions in Plain Language

- **What:** `video-render-package.v1` is the sole supported package schema and its manifest is the root of trust. **Why:** One exhaustive contract gives handoff, approval, and rendering the same creative identity.
- **What:** Package hashes ignore version, declared hash, and persistence timestamps, while preserving meaningful collection order. **Why:** Operational metadata does not create false successors, but creative changes do.
- **What:** Package files must be project-local, declared, path-contained, and verified from current bytes. **Why:** Stored hashes alone cannot detect later edits, escapes, or undeclared render inputs.
- **What:** Activation publishes the active pointer last and supports explicit compensation. **Why:** Filesystem and registry writes are not one database transaction, so failed successors must not replace the last good package.
- **What:** Rendering re-resolves the approved execution input at command invocation and never authors composition source. **Why:** The renderer must execute the reviewed package and block changes that occur after preflight.

## What This Slice Does NOT Own

- Does not build or invoke the `video-render-package` producer skill — Issue 8 owns package authoring and producer evaluation.
- Does not construct or wire the production renderer runtime, local tools, or durable startup adapters — `complete-local-render-runtime` owns Issues 11–13.
- Does not provide request, recovery, preview, package-approval, or quality-review UI — `surface-production-workflow-and-quality` owns Issue 14.
- Does not change timeline allocation, narration, captions, visual materialization, asset acquisition, rights decisions, or upstream approval formats.
- Does not define publishing/distribution approval or replace the renderer's output integrity, promotion, logging, and previous-success behavior.

## How to Verify

    npm test -- tests/15_render-package-handoff-lifecycle/render-package-representative-lifecycle.test.ts
