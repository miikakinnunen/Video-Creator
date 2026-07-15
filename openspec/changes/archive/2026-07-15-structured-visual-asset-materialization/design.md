## Context

The active editorial bundle uses schema 2. A storyboard scene has `visualDescription` prose and source references, but no typed declaration of what must be rendered. The renderer currently treats selected words in that prose and `asset-` or `generated:` source-reference prefixes as readiness signals. The Path of Exile sample therefore has a current approved storyboard and canonical production timeline but no `assets/asset-registry.json`, frozen visual files, or reliable per-scene fulfillment state.

The existing asset-rights registry already owns project-local asset records, attribution, rights status, approval status, warnings, and manifest registration. The canonical production timeline already owns exact scene timing and links each span to approved editorial/audio/caption identities. This change must deepen those interfaces rather than inventing competing registry or timing systems. It must also leave a stable input boundary for the later render-package handoff and `video-render-package` skill.

## Goals / Non-Goals

**Goals:**

- Represent each storyboard scene's visual need as a validated, stable structured requirement while retaining prose as the creative brief.
- Resolve every requirement to either exact frozen registered media or an explicit composition-generated declaration.
- Persist a versioned, hash-bound materialization ledger with readiness, warning, failure, and stale diagnostics.
- Verify project containment, file identity, and registry linkage before media can satisfy readiness.
- Preserve attribution and rights uncertainty without making legal judgments or silently approving an asset.
- Replace renderer keyword inference with the structured readiness boundary and materialize the sample project through public operations.

**Non-Goals:**

- Build the `video-render-package` skill, agent package handoff, render-package schema, package approval, or final render runtime.
- Change narration, captions, production-timeline allocation, or make visual assets part of the production clock.
- Add a general network media search/downloader to the application or require an installed agent skill at application runtime.
- Generate arbitrary AI video, decide that copyrighted use is lawful, or promote footage placeholders as render-ready media.
- Build a complete asset browser or visual review UI; this slice exposes scriptable contracts and preserves later shell seams.

## Decisions

### 1. Separate approved editorial intent from mutable fulfillment state

Each storyboard scene gains one `visualRequirement` with a stable `requirementId`, a discriminated `kind`, and a non-empty creative brief. Supported initial kinds are `generated-graphic`, `source-capture`, `approved-asset`, `footage-placeholder`, and `typography-only`. Kind-specific fields identify required source or existing asset identities when applicable. `visualDescription` remains readable creative direction but is never parsed to decide readiness.

Resolved assets and generation decisions do not get written back into the approved storyboard. A separate materialization ledger maps `sceneId` and `requirementId` to fulfillment state. This prevents media experimentation from rewriting approved editorial content or repeatedly invalidating storyboard approval.

Alternative considered: store selected `assetId` directly on every storyboard scene. Rejected because selecting or replacing media would mutate the approved artifact and conflate editorial intent with downstream production state.

### 2. Model exactly two ready fulfillment forms

A scene is fulfilled by either:

- `registered-asset`: an asset ID plus the exact registry/file content hash expected by the ledger; or
- `composition-generated`: a structured declaration describing a local HyperFrames-owned visual such as typography, layout, diagram, chart, timeline, or map, including the approved data/source identities it may depict.

Unresolved and failed entries remain inspectable but cannot satisfy readiness. A `footage-placeholder` requirement is intentionally unresolved until replaced by a frozen asset; merely naming a placeholder does not make it renderable. Typography-only work and suitable generated graphics can use `composition-generated` without inventing an empty external asset.

Alternative considered: create synthetic registry assets for all typography and diagrams. Rejected because composition code is the actual visual in those cases and an empty or duplicated raster file would misrepresent ownership.

### 3. Persist a versioned ledger bound to current inputs

`src/visual-materialization/` owns schema, validation, deterministic serialization/hashing, persistence, readiness, and service orchestration. The active artifact lives at `artifacts/visual-materialization/active.json`, with previous valid versions under `artifacts/visual-materialization/versions/`. It records:

- project ID, ledger version/hash, timestamps, and generator/service version;
- exact storyboard artifact-set version/hash and storyboard approval identity;
- every scene/requirement identity and its fulfillment state;
- registered asset ID and content hash, or composition declaration and declaration hash;
- attribution/rights warning references, assumptions, failures, and recovery actions.

Readiness recomputes currency against the current storyboard, approval, registry, and local files. A changed requirement, stale storyboard approval, changed/missing asset, mismatched hash, missing scene, or malformed declaration makes the ledger stale or blocked and identifies the exact input. Failed updates preserve the previous valid ledger, but a previous ledger bound to old inputs is never reported as current.

Alternative considered: derive fulfillment on every renderer call from the registry. Rejected because the registry cannot represent unresolved requirements, composition-generated declarations, or which exact set a producer reviewed together.

### 4. Freeze media through a safe candidate-intake boundary

The application service accepts a candidate that is already a readable project file or a supplied temporary/local file through an injected file boundary. It validates containment and supported file metadata, computes SHA-256 and byte size, copies or atomically promotes it into a deterministic project-owned `assets/media/` path, then registers/updates the asset and ledger. Repeated intake of identical bytes and metadata is idempotent; conflicting bytes under an existing identity create a new version/identity rather than silently changing the ledger's meaning.

Source capture adapters, operator uploads, deterministic generators, or the external `media-use` skill may produce candidates. The application does not invoke or depend on that skill. Remote URLs are attribution/source metadata only and can never be the renderable asset reference.

Alternative considered: allow registry records to point at remote URLs or arbitrary machine paths. Rejected because rendering would depend on mutable/unavailable external state and bypass project portability and path containment.

### 5. Evolve the asset registry around verifiable render identity

Render-used asset records gain required frozen-file metadata: content hash, byte size, media type when known, and intended usages keyed by scene and visual requirement. Registry validation checks the shape; the materialization service additionally checks file existence, containment, and current bytes. Rights status, attribution, approval state, and warnings remain independent dimensions: a rights-sensitive but present asset may satisfy file resolution while returning visible warnings.

Existing schema-1 registries remain readable for guided migration. Records without verifiable identity cannot fulfill a materialization entry until inspected and upgraded. No migration fabricates a hash, rights decision, or approval.

Alternative considered: place all file metadata only in the materialization ledger. Rejected because every downstream consumer of a registered asset needs one stable way to verify what local file the asset ID denotes.

### 6. Migrate storyboards explicitly and require review of inferred requirements

The editorial artifact schema advances with structured visual requirements. Legacy schema-2 storyboards remain inspectable and receive per-scene `legacy-visual-requirement-required` diagnostics. A deterministic migration helper may propose requirements from existing prose and source references, but proposed values are saved only through normal artifact editing/import, advance the artifact hash/version, and require current storyboard approval afterward.

The canonical `video-script` skill/output guidance and application fixtures will be updated in this change to emit the new field in future bundles, but installing or invoking that skill through an application handoff remains Issue 7.

Alternative considered: automatically accept keyword-derived requirements during load. Rejected because it would preserve the heuristic under a typed facade and could keep approval current for content the reviewer never saw.

### 7. Renderer consumes readiness but remains timing-independent

Renderer timeline validation continues to consume the canonical production timeline as its only clock. A new injected materialization reader supplies current readiness and per-scene fulfillment. Preflight blocks missing, failed, or stale entries and maps rights/attribution warnings to existing non-legal warning surfaces. Plan creation uses registered asset IDs or composition declaration IDs and no longer examines `visualDescription` text or `generated:` evidence prefixes.

The later render-package change will consume the same ledger and exact hashes. This slice does not approve or execute a creative package.

Alternative considered: add asset fulfillment fields to production-timeline spans. Rejected because asset selection changes independently of narration timing and would cause unnecessary timeline regeneration.

## Risks / Trade-offs

- [The initial visual requirement kinds are too coarse for the future skill] → Keep a stable discriminated union with versioned kind-specific details and test it against a hand-authored representative package fixture before the next proposal.
- [Migration suggestions accidentally look approved] → Label them proposed, persist only through normal artifact mutation, change the storyboard hash, and require re-approval.
- [Registry and ledger writes partially succeed] → Stage/validate frozen media and both next-state documents before atomic promotion; preserve the previous active ledger/registry on failure and add failure-injection tests.
- [A local file changes outside the service] → Recompute file identity during readiness/preflight and report the exact stale asset instead of trusting stored hashes.
- [Rights warnings are mistaken for legal clearance or hard blockers] → Preserve the existing warning vocabulary and operator approval state, state explicitly that no legal judgment is made, and separate file readiness from warning visibility.
- [The sample is made green through one-off files] → Materialize it through public entrypoints and validate that every ledger/registry/file reference reloads from disk and passes the same tests as fixtures.
- [Schema changes disrupt existing projects] → Keep legacy bundles readable, provide guided migration diagnostics, retain previous versions, and never overwrite unsupported or malformed state.

## Migration Plan

1. Add visual requirement types, validation, serialization/hash coverage, edit/import support, and schema-2 guided migration fixtures.
2. Add frozen-file identity and intended usage to the asset registry with schema-1 migration/readiness behavior.
3. Implement the materialization ledger, persistence, current-input readers, safe candidate intake, composition declarations, and scriptable entrypoint.
4. Wire workspace artifact registration and staleness without changing the canonical production timeline.
5. Replace renderer heuristics with the materialization reader and structured render-plan items.
6. Update producer documentation/fixtures and materialize the Path of Exile sample through public operations, including explicit storyboard review and re-approval.
7. Run focused suites, full build/tests, sample reload/readiness, path-containment, tamper, and failure-preservation checks.

Rollback preserves frozen files and version histories, restores the previous active editorial/registry references where compatible, and disables materialization readiness. It must not reinterpret legacy prose or unverified files as ready.

## Open Questions

- Confirm during implementation whether media-type validation should initially be an allowlist of image/video MIME families or derive from an injected inspector with format-specific metadata. The contract requires a structured supported/unsupported result either way.
