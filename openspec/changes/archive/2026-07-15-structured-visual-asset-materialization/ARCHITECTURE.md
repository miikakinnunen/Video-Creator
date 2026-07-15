# Architecture: Structured Visual Asset Materialization

## What This Slice Built

The pipeline now gives every storyboard scene a stable, typed visual requirement and tracks how that requirement is fulfilled. A project can satisfy a requirement with either verified, project-local media or a reproducible composition declaration, persist that decision in a versioned ledger, and prove that it still matches the approved storyboard and current files before rendering. Renderer preflight consumes this structured state instead of guessing from storyboard prose or source-reference prefixes.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/artifacts/index.ts` | Defines schema-3 storyboard visual requirements; it describes editorial intent, not fulfillment. |
| `src/artifacts/artifact-set.ts` | Validates, serializes, hashes, and proposes non-activating legacy visual-requirement migrations; it does not persist candidates. |
| `src/artifacts/research-script-storyboard-artifact-service.ts` | Applies structured visual edits through normal artifact versioning and makes prior storyboard approval stale when intent changes. |
| `src/assets/index.ts` | Defines schema-2 asset records with frozen byte identity and exact scene/requirement usages; rights metadata remains independent. |
| `src/assets/asset-registry.ts` | Validates and deterministically hashes current registries and classifies legacy registries for inspection. |
| `src/assets/asset-rights-registry-service.ts` | Persists registry mutations and safely upgrades inspected legacy records without inventing identity or rights decisions. |
| `src/entrypoint/asset-command.ts` | Adds the scriptable `upgrade-registry` operation for legacy registry migration. |
| `src/visual-materialization/index.ts` | Defines the versioned ledger, fulfillment, issue, recovery, and readiness contracts plus stable artifact paths. |
| `src/visual-materialization/visual-materialization.ts` | Validates and deterministically hashes ledgers and composition declarations; meaningful hashes ignore persistence-only metadata. |
| `src/visual-materialization/materialization-input-reader.ts` | Combines the current storyboard, approval, registry, and inspected-file inputs without depending on their storage layouts. |
| `src/visual-materialization/materialization-readiness.ts` | Purely derives ready, blocked, or stale state from exact upstream identities; it does not inspect files or mutate state. |
| `src/visual-materialization/materialization-persistence.ts` | Owns atomic active/version writes, workspace registration, idempotency, failed-attempt evidence, and previous-valid recovery. |
| `src/visual-materialization/visual-materialization-service.ts` | Orchestrates state reads, composition fulfillment, unresolved/failed entries, validation, and saves through injected boundaries. |
| `src/visual-materialization/media-candidate-store.ts` | Inspects contained local media bytes and stages content-addressed files under `assets/media/`; it does not update registry or ledger state. |
| `src/visual-materialization/visual-media-candidate-intake-service.ts` | Coordinates staged media, next registry state, intended usage, and next ledger state through one activation seam. |
| `src/entrypoint/visual-materialization-command.ts` | Exposes `resolve-candidate`, state, composition, unresolved, failure, and validation operations while hiding private storage paths. |
| `src/render/index.ts` | Publishes portable materialization identities and renderer diagnostics for asset or composition fulfillment. |
| `src/render/storyboard-renderer-service.ts` | Uses materialization readiness as the visual preflight authority and keeps production-timeline spans as the only clock. |
| `src/index.ts` | Re-exports the slice's public schemas, factories, services, commands, and renderer contracts. |
| `src/shared/shell-contracts.ts` | Requires frozen identity and intended usage when the shell registers render media. |
| `src/backend/server.ts` | Passes the shell's verified media identity and intended usages into asset registration. |
| `README.md` | Documents schema-3 authoring, materialization operations, recovery, warnings, and the future render-package boundary. |
| `Projects/path-of-exile-2-return-of-the-ancients-content/artifacts/visual-materialization/active.json` | Demonstrates a reloadable, ready ledger with all 12 sample requirements fulfilled by compositions. |
| `Projects/path-of-exile-2-return-of-the-ancients-content/assets/asset-registry.json` | Demonstrates the valid zero-asset registry used by the all-composition sample. |
| `Projects/path-of-exile-2-return-of-the-ancients-content/artifacts/research-script-storyboard/active.json` | Holds the sample's migrated schema-3 storyboard and structured visual requirements. |
| `Projects/path-of-exile-2-return-of-the-ancients-content/approvals/approval-workflow/state.json` | Binds the sample's current storyboard approval to the migrated storyboard identity. |
| `tests/14_structured-visual-asset-materialization/` | Covers schemas, migrations, persistence, readiness, candidate intake, commands, renderer integration, and disk-reloaded sample behavior. |

## How It Fits Together

    approved storyboard + approval + registry + inspected files
                               ↓
              createVisualMaterializationInputReader(deps)
                               ↓
              deriveVisualMaterializationReadiness(inputs)
                               ↓
    command/service → composition declaration or inspected media candidate
                               ↓
       atomic registry + ledger activation → renderer preflight/plan

A composition operation hashes and saves its declaration directly. Media intake instead verifies local bytes, stages a content-addressed file, validates complete next registry and ledger documents, and activates them together. Invalid or incomplete inputs return typed `blocked`, `stale`, `rejected`, `invalid`, or `failed` results with recovery details; persistence and activation failures preserve the previous valid state and roll back newly promoted media. Renderer preflight maps non-current materialization to blocking diagnostics, while rights uncertainty remains a visible, non-legal warning.

## Entry Points

- `src/entrypoint/visual-materialization-command.ts :: runVisualMaterializationCommand` — start here for the scriptable operations available to callers.
- `src/visual-materialization/visual-materialization-service.ts :: createVisualMaterializationService` — start here for ledger orchestration and state mutation.
- `src/visual-materialization/materialization-readiness.ts :: deriveVisualMaterializationReadiness` — start here for the exact rules that decide whether rendering may proceed.

## Key Decisions in Plain Language

- **What:** Editorial visual intent stays on the storyboard, while selected media and generated compositions live in a separate ledger. **Why:** Producers can change fulfillment without rewriting approved editorial content.
- **What:** Only a verified registered asset or a hashed composition declaration can be ready. **Why:** Placeholders, URLs, prose, and stored hashes alone do not provide reproducible render input.
- **What:** Media is identified from inspected bytes and frozen at a content-addressed project path. **Why:** Rendering must not depend on mutable remote URLs, arbitrary machine paths, or filename extensions.
- **What:** The ledger is current only when its storyboard approval, requirements, registry usage, file bytes, and declaration hashes all still match. **Why:** An old but well-formed ledger must never be reported as current.
- **What:** The production timeline remains the only source of render timing. **Why:** Visual selection changes independently of narration and caption timing; no design divergence was needed.

## What This Slice Does NOT Own

- Does not build or approve a render package, the `video-render-package` skill, or agent package handoff — those belong to `render-package-handoff-lifecycle`.
- Does not implement the final HyperFrames/FFmpeg production runtime or publish-quality gates.
- Does not change narration, captions, or production-timeline allocation, and does not make visuals part of the production clock.
- Does not search for or download remote media at application runtime; external tools may supply local candidates through the public boundary.
- Does not decide whether media use is legally permitted or silently approve rights-sensitive assets.
- Does not provide a complete asset browser or visual review UI.

## How to Verify

    npm test -- tests/14_structured-visual-asset-materialization/

