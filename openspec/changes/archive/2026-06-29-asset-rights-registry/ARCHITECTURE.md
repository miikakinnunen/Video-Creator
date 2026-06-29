# Architecture: Asset Rights Registry

## What This Slice Built

This slice adds a project-local asset rights registry for media that may be captured, uploaded, generated, licensed, user-provided, or clipped from official sources. Other parts of the system can now register asset metadata, update rights and review state, read attribution, and check whether required assets are missing or carry non-blocking render-readiness warnings without treating the registry as a legal decision maker.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/assets/index.ts` | Owns the public asset data contract: asset types, rights statuses, approval statuses, warning codes, registry shape, asset records, attribution, and usage-check result types. It does not validate, persist, inspect files, or decide rights. |
| `src/assets/asset-registry.ts` | Owns runtime validation, deterministic JSON serialization, and hashing for `assets/asset-registry.json`. It does not read or write files or mutate workspace manifests. |
| `src/assets/asset-rights-registry-service.ts` | Owns the service boundary for ensuring the registry exists, registering assets, updating metadata and rights, reading attribution, reading warnings, and checking usage. It does not create workspace services, inspect media directly, fetch external assets, or make legal judgments. |
| `src/entrypoint/asset-command.ts` | Owns the minimal scriptable command wrapper for asset operations. It does not parse CLI arguments or construct dependencies; callers inject the service dependencies. |
| `src/index.ts` | Re-exports the asset command, service factory, serialization helpers, constants, and public asset types from the package entry point. |
| `tests/04_asset-rights-registry/` | Contains deterministic Vitest coverage, fixtures, and temp project helpers for the registry contract, persistence, registration, updates, warnings, usage checks, attribution reads, command entrypoint, and exports. |

## How It Fits Together

    caller -> createAssetRightsRegistryService(deps)
              -> ensureAssetRegistry({ projectId })
              -> assets/asset-registry.json loaded or created
              -> workspace manifest registers asset-registry artifact
              -> register/update/read/check operation returns a typed result

Registration and update calls first ensure the registry, then validate input, then write a new deterministic registry file only after validation succeeds. Read calls ensure the registry and return attribution, warnings, or usage-check results without mutating stored asset records.

Expected failures return structured result objects, not thrown errors: missing workspace methods return `dependency-missing`, workspace failures return `dependency-failed`, missing projects return `not-found`, invalid registry files return `invalid`, and bad asset inputs return `invalid` with `AssetValidationIssue[]`. Missing required assets in `checkUsage` are blocking issues; rights, approval, official-source, and missing-reference problems are warnings.

## Entry Points

- `src/assets/asset-rights-registry-service.ts :: createAssetRightsRegistryService` - start here for the main service contract and operation behavior.
- `src/entrypoint/asset-command.ts :: runAssetCommand` - start here for the scriptable command surface used by integration-style callers.
- `src/assets/asset-registry.ts :: validateAssetRegistry` - start here for registry file validation and deterministic serialization rules.

## Key Decisions in Plain Language

- **What:** Asset and rights state lives in a dedicated `src/assets` module. **Why:** It has a separate lifecycle from sources and workspaces, and it must cover uploaded, generated, stock, user-provided, and official-source media.
- **What:** Registry state is stored in one project-local `assets/asset-registry.json` artifact and registered in the workspace manifest. **Why:** The file stays inspectable, hashable, recoverable, and separate from core manifest schema churn.
- **What:** Asset types, rights statuses, approval statuses, warning codes, and blocking issue codes are explicit unions. **Why:** Later UI and renderer callers need stable machine-readable states instead of typo-prone free-form strings.
- **What:** Official-source clips are rights-sensitive by default unless they are licensed, user-provided, manually marked as fair-use candidates, or have clear license metadata. **Why:** The registry should surface sensitive media conservatively while recording review state rather than making legal conclusions.
- **What:** Usage checks split missing assets from rights/readiness concerns. **Why:** Missing required assets block resolution, while rights warnings remain visible for later approval and render-policy slices to interpret.

## What This Slice Does NOT Own

- Does not build upload UI, frontend warning cards, or renderer integration.
- Does not download, generate, probe, or validate external media beyond checking injected project-local references.
- Does not implement FFmpeg rendering or final render blocking policy.
- Does not make copyright, fair-use, licensing, or legal fitness judgments automatically.
- Does not require live network, browser automation, or external media APIs in automated tests.

## How to Verify

    npm test -- tests/04_asset-rights-registry/
    npm run build
