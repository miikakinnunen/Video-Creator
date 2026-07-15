## Context

The pipeline already has exact, versioned identities for approved editorial artifacts, the canonical production timeline, narration/audio, captions, visual materialization, registered assets, and composition declarations. The renderer currently consumes those inputs to create a composition workspace after Start render, while agent handoff imports only independent JSON and Markdown files. There is no durable boundary representing the complete creative composition that a human reviewed.

Issues 9 and 10 are one lifecycle: the manifest contract must exist before handoff can validate package members, and a valid handoff import must activate the same package version that approval and rendering consume. The future `video-render-package` skill is one producer of this contract, not its owner.

Constraints:

- The production timeline remains the only clock.
- All renderable files must be project-local, path-contained, and content-verified; remote URLs are metadata only.
- Approval freezes creative intent, while final rendering remains a deterministic backend operation.
- Failed imports and external file changes must preserve the previous valid, inspectable package.
- Package files may be large, so activation must not copy bytes that already occupy a safe package version path.

## Goals / Non-Goals

**Goals:**

- Define and validate `video-render-package.v1` and its deterministic package hash.
- Import manifest-owned multi-file output atomically through agent handoff.
- Persist version history, current package state, failed-attempt evidence, approval freshness, and precise staleness causes.
- Make renderer preflight require a current approved package and make Start render execute its frozen entrypoint.
- Expose scriptable package operations and member-specific recovery diagnostics.

**Non-Goals:**

- Build the `video-render-package` Codex skill or invoke any AI agent.
- Add the frontend package-review workflow or wire the renderer into local startup.
- Change canonical timeline allocation, narration generation, caption formatting, visual materialization, rights decisions, or asset acquisition.
- Define publish/distribution approval or replace render-output integrity checks.

## Decisions

### 1. The manifest is the package root of trust

`video-render-package.v1` is one structured document containing:

- project ID, package ID/version, timestamps, generator/skill identity and version;
- exact storyboard approval, production timeline, narration, caption, visual-materialization, and asset-registry version/hash identities;
- package root, HyperFrames entrypoint, width, height, FPS, duration, background, and audio-mix policy;
- ordered audio tracks and caption artifact references;
- composition-generated declarations and frozen media identities;
- an exhaustive member list with normalized project-relative path, role, media/type classification, byte size, and SHA-256 hash;
- preview/snapshot references, attribution/rights references, validation results, and warnings.

The package hash is computed from a canonical semantic projection of the manifest, excluding the declared package hash and persistence-only timestamps/locations. Every render-relevant member is included exactly once in the member list, including the manifest's referenced entrypoint, audio, captions, previews, composition files, and frozen media. Member order is canonicalized for hashing while semantically ordered collections such as audio tracks retain their order.

Alternative considered: declare a directory output. Rejected because a directory has no portable, stable content identity and would let missing, added, or mutated members bypass handoff validation.

### 2. Validation separates schema, containment, member identity, and upstream currency

Pure schema validation checks supported schema/version, required fields, unique identities, dimensions/timing, member roles, references, and cross-field invariants. An injected file inspector then normalizes paths, rejects absolute/traversing/symlink-escaped paths, proves every member remains within the declared project package root, and checks byte sizes and hashes. Reference closure rejects missing manifest-owned members and renderable external paths; extra files beneath the package root are reported so undeclared render inputs cannot silently affect execution.

Freshness is derived separately by comparing every bound upstream identity against current service read models and comparing current member bytes against the manifest. Results distinguish `ready`, `blocked`, and `stale`, identify the exact changed input/member, and preserve non-blocking rights and authoring warnings.

Alternative considered: trust stored hashes after import. Rejected because external edits after approval would otherwise remain falsely current.

### 3. Package versions are immutable; activation is a transaction boundary

Candidate work is produced in a task-owned staging/package-candidate location. Import validates the request, manifest, complete member closure, current upstream identities, and package hash before activation. Persistence writes an immutable version record and active pointer, registers the manifest artifact in the workspace, and publishes the handoff result as one coordinated activation. Existing bytes already inside the validated candidate root may be promoted/renamed rather than copied; paths outside allowed project intake roots are never adopted.

If any validation, persistence, registration, or result-publication step fails, the previous active package and approval remain readable, the candidate is not active, and a failed import attempt records member-specific recovery evidence. Retrying unchanged valid content is idempotent; meaningfully changed content creates a successor version.

Because filesystem and manifest writes cannot provide a database transaction, the implementation uses staged writes plus an explicit activation seam with rollback/compensation for newly promoted paths. Readers trust only the active pointer plus registered identity, never an uncommitted candidate directory.

Alternative considered: let generic handoff copy each declared file independently. Rejected because partial copies could expose a mixed package and duplicate large media unnecessarily.

### 4. Agent handoff gets a specialized package validator behind its generic schema boundary

The handoff contract adds task kind `render-package`. Its required primary structured output has schema ID `video-render-package.v1` and path `render-package/manifest.json`; an optional Markdown design/render report remains a normal companion. The schema-validator registry delegates this schema to the package validator/import coordinator, which returns the activated package identity to the handoff result.

Generic structured JSON behavior remains unchanged for editorial task kinds. Package errors extend structured validation diagnostics with stable codes and affected manifest/member paths. Rerun instructions include stale upstream identities and the exact missing, changed, unsafe, or undeclared members.

Alternative considered: add a generic `directory` output type. Rejected because only render packages currently have a defined member schema and transaction contract; generalizing would create an unsafe abstraction without common semantics.

### 5. Package approval reuses the approval workflow and binds to the package hash

`render_package` becomes a supported approval stage. The package lifecycle exposes current artifact metadata only when the active package is valid and current. Approval creation therefore uses the existing version/hash checks and stores the package artifact ID/version/hash. Package replacement, member mutation, or relevant upstream identity change makes the approval stale; explicit regeneration/invalidation moves the record to history.

Render preparation requires current research, script, storyboard, and render-package approvals. Upstream approval invalidation also makes the bound package stale through identity comparison, without rewriting its immutable manifest.

Alternative considered: store approval inside the package manifest. Rejected because approving would change the package hash being approved and would mix human workflow state into immutable producer output.

### 6. Rendering executes the package; it does not author one

Renderer preflight reads package readiness and approval, validates the bound canonical timeline and current package members, checks rights warnings, tools, browser, and disk, then returns the exact package identity and entrypoint. Start render creates an isolated attempt output directory but invokes HyperFrames against the approved package entrypoint in read-only fashion. It does not generate or modify composition source.

Attempt records capture package ID/version/hash and member-validation result so retries remain traceable. Existing temporary-output, integrity-check, promotion, log, and previous-success behavior remains intact.

The old just-in-time composition-plan/workspace-generation requirement is removed. A compatibility diagnostic guides projects without a package to create/import and approve one; no synthetic legacy package is inferred.

### 7. Public boundaries mirror established deep modules

A new `src/render-package/` module owns public contracts, pure validation/hash logic, input/readiness derivation, persistence, and orchestration. The public command supports `validate-candidate`, `import-candidate`, `read-state`, `check-readiness`, and package metadata reads for approval/renderer adapters. File layout stays private behind injected workspace, file-inspection, upstream-reader, approval, and registration boundaries.

## Risks / Trade-offs

- **[Risk] Manifest closure misses a file loaded dynamically by the composition** → Require all renderable local references to resolve through declared members and add fixtures for CSS/JS/media reference closure; undeclared package-root files are validation errors.
- **[Risk] Files change between validation and activation** → Reinspect identity at the activation seam and activate only the inspected candidate root; readiness rechecks bytes before approval and rendering.
- **[Risk] Coordinated filesystem/workspace/handoff writes partially fail** → Use staging, active-pointer-last publication, compensation of newly promoted paths, and fault-injection tests proving previous-valid preservation.
- **[Risk] Large packages make repeated hashing expensive** → Store inspected size/hash metadata for diagnostics but revalidate at security-sensitive boundaries; stream hashes and avoid duplicate copies.
- **[Risk] Adding an approval stage affects existing exhaustive switches and state files** → Treat missing `render_package` records as valid legacy state with `missing` approval, update exhaustive consumers, and require no destructive state migration.
- **[Trade-off] Strict undeclared-file rejection may reject harmless development files** → Keep the package root purpose-built and allow explicitly classified non-render members rather than weakening closure.

## Migration Plan

1. Add package contracts, validators, fixtures, persistence, and scriptable reads without changing renderer execution.
2. Add `render-package` handoff request/import coordination and verify failed import preserves previous valid state.
3. Add package approval support and freshness propagation; existing projects read as package-missing and remain recoverable.
4. Switch renderer preflight/start to the approved-package boundary and remove just-in-time composition generation from the active path.
5. Exercise a hand-authored representative package through request, import, approval, stale-input/member mutation, preflight, and render-attempt fixtures.

Rollback can restore the prior renderer path while leaving package artifacts inert and inspectable; no existing upstream artifact format is rewritten. Package schema compatibility is explicit, and unsupported future versions fail with guided recovery rather than being coerced.

## Open Questions

None required for implementation. The future producer skill may add optional authoring metadata, but it must remain compatible with the required `video-render-package.v1` contract defined here.
