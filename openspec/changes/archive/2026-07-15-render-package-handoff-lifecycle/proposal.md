## Why

The product has no durable, versioned artifact for the exact creative package an operator reviews and renders, and the generic agent handoff cannot validate or atomically import a multi-file render package. Without one lifecycle, package generation is an undeclared side effect, upstream changes cannot reliably stale it, and Start render cannot guarantee it executes the approved composition.

## What Changes

- Introduce `video-render-package.v1` as the manifest-owned contract for a project-local render package, including canonical upstream identities, composition settings and entrypoint, ordered audio/caption references, frozen media and generated-visual members, preview evidence, rights/attribution references, generator metadata, and validation results.
- Add package validation, versioned persistence, current-state reads, and freshness checks that preserve the previous valid package when a candidate is malformed, incomplete, out of bounds, hash-mismatched, or stale.
- Extend agent handoff with a `render-package` task kind whose primary structured output is the package manifest; import validates every manifest-owned member and activates the package transactionally without treating a directory as an opaque output.
- Extend approval workflow with explicit package-hash approval and invalidation when any bound upstream identity or package member changes.
- Change render preflight and Start render to require the current approved render package and execute its frozen composition entrypoint without AI involvement or just-in-time creative planning.
- Keep the repo-versioned `video-render-package` producer skill, frontend workflow, and local renderer startup wiring outside this change; fixtures will exercise the product contract without depending on that future skill.

## Capabilities

### New Capabilities

- `render-package-lifecycle`: Defines the versioned render-package manifest, member validation, persistence, current/stale state, preview evidence, package approval binding, and deterministic execution boundary.

### Modified Capabilities

- `agent-skill-handoff`: Adds render-package requests, manifest-owned multi-file output validation, transactional package import, and member-specific rerun diagnostics.
- `approval-workflow`: Adds render-package approval bound to the current package version and hash, plus stale and invalidated package-approval behavior.
- `storyboard-renderer-output`: Replaces just-in-time composition planning at render start with preflight and execution of the current approved render package.

## Impact

- Affects agent-handoff contracts and persistence, approval stages, renderer preflight/start behavior, workspace artifact registration, and public scriptable entrypoints.
- Introduces a render-package domain/schema module and project-local package version storage under the existing workspace boundary.
- Consumes current storyboard approval, production timeline, narration/audio, captions, visual-materialization, asset-registry, and rights identities; it does not change those upstream capabilities.
- No external service, credential, network provider, or production agent skill is required for this change; tests use hand-authored package fixtures and injected local boundaries.
