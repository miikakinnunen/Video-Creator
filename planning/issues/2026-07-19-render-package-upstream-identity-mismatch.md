# Render-Package Upstream Identity Mismatch Issues

This handoff records the upstream-identity mismatch discovered while importing the render package authored for `Projects/path-of-exile-2-return-of-the-ancients-content/agent-handoff/tasks/local-shell-2/request.json`. It is intentionally separate from `fix-render-package-handoff-selection`, which addresses task discovery, durable selection, collision safety, and frontend mutation feedback.

The issue capture itself did not mutate project state. After explicit operator approval later on 2026-07-19, the `local-shell-2` candidate alone was repaired to the current approval/timeline identities and resealed as package version 2 with hash `sha256:7c6e77822cd94c54abfb2d34047576f086fd44d98ce90f17eeff9b5f3e650f9c`. A second finalizer run was idempotent. Current approval/timeline state and handoff status/result files were not edited, and application import remains pending. The systemic producer/importer ambiguity remains unsolved.

## Issue 1: Render-Package Producer and Importer Can Resolve Different Upstream Identities

Status: Unsolved

Description:
The `video-render-package` run for `local-shell-2` produced a structurally valid `video-render-package.v1` manifest, but application import rejected it with two `stale-upstream-input` issues. The package bound the storyboard approval timestamp and production-timeline hash found in `project.json`, while the production importer treated the approval and version identities embedded in the active production timeline/current approval state as canonical.

The project therefore exposes multiple plausible records for the same semantic upstream identity without giving the producer one public canonical six-part snapshot. The producer skill requires reading `project.json`, every declared input, and workspace metadata; it also requires blocking on stale or contradictory inputs. In this run it selected one side of the contradiction, marked producer validation valid, and the manifest finalizer accepted the candidate because current-upstream comparison is deliberately deferred to application import.

The dedicated representative-sample project imported successfully because its package used the active timeline's embedded version hash and its storyboard approval timestamp agreed across sources. Its `project.json` timeline registration hash also differs from the timeline's embedded version hash, suggesting these fields may have distinct hash semantics and should not be selected by filename or apparent similarity alone.

Impact:
An externally authored package can consume substantial authoring and validation time, pass HyperFrames and manifest-finalization gates, and still be rejected only at application import. Operators cannot safely determine which duplicated metadata should be copied into the manifest, and a future project may reproduce the failure even after the current candidate is manually repaired. Rewriting current upstream state to match a rejected package could also incorrectly downgrade canonical project evidence.

Evidence:
- Handoff request: `Projects/path-of-exile-2-return-of-the-ancients-content/agent-handoff/tasks/local-shell-2/request.json` declares `artifacts/production-timeline/active.json` as the expected input.
- Package manifest: `Projects/path-of-exile-2-return-of-the-ancients-content/render-package/manifest.json` binds storyboard approval time `2026-07-15T07:43:06.970Z` and production-timeline hash `sha256:ede07d0648a0f79216a841e7569c86c7e0b89f865988c3804d767882f8ed4ed0`.
- Project manifest: `Projects/path-of-exile-2-return-of-the-ancients-content/project.json` contains those same approval/timeline values.
- Current approval state: `Projects/path-of-exile-2-return-of-the-ancients-content/approvals/approval-workflow/state.json` identifies storyboard approval `structured-visual-1` at `2026-07-15T10:10:00.000Z`.
- Active timeline: `Projects/path-of-exile-2-return-of-the-ancients-content/artifacts/production-timeline/active.json` embeds storyboard approval time `2026-07-15T10:10:00.000Z` and timeline version hash `sha256:a117e69da8b3241a44a68614994e36d66d7d31144e34d105b8960c977366cc9e`.
- Failed import evidence: `Projects/path-of-exile-2-return-of-the-ancients-content/agent-handoff/tasks/local-shell-2/attempts/1/result.json` records both expected package identities and actual current identities as `stale-upstream-input` issues.
- Handoff status: `Projects/path-of-exile-2-return-of-the-ancients-content/agent-handoff/tasks/local-shell-2/status.json` is `recovery-required`; the import path correctly preserved the missing/prior result instead of activating the stale package.
- Import canonicalization: `src/render-package/production-upstream-reader.ts` takes storyboard approval fields and timeline version/hash from the active timeline read model while using workspace registration for referenced artifact lookup.
- Producer contract: `.codex/skills/video-render-package/SKILL.md` requires all six identities to be exact/current and requires contradictory input to block rather than produce `validation.status: valid`.
- Finalizer boundary: `.codex/skills/video-render-package/references/contract-map.md` states that finalization proves structure and semantic hashing, while later handoff import owns upstream-currency validation.
- Git history places the differing approval/timeline records in the project before the July 19 `local-shell-2` request. Creating `local-shell-3` repeated the failed import but did not cause the identity mismatch.
- The successful comparison project is `Projects/path-of-exile-2-representative-sample/`: its package binds the active timeline's embedded hash `sha256:9ef24b8b398591617215f298141fcda8c38af20a28b84464a5c99fcc4ddb4140`, not its `project.json` registration hash `sha256:4d4fdca1b04eb12fdb4b33eb419841df24daa90c29310ed9718ba93f5c78d2c3`.

Solution proposal:
1. Reproduce or falsify the systemic problem on a newly created normal project by completing approval, narration/timeline generation, render-package request, external authoring, and import through public boundaries. Record the six identities returned at request time and import time.
2. Define one public canonical render-package upstream-snapshot operation that returns the exact six identities already used by `createProductionRenderPackageUpstreamReader`. Do not require the producer to reconstruct identity precedence from `project.json` and nested active artifacts.
3. Extend the backend-prepared render-package handoff contract to include the immutable canonical snapshot directly or a project-local snapshot artifact/reference with deterministic identity. The importer must compare against the same representation.
4. Update `video-render-package` producer guidance to consume the supplied snapshot, cross-check readable project artifacts against it, and stop with `refresh-upstream-inputs` when any source contradicts the snapshot. The producer must not choose one conflicting source and mark validation valid.
5. Add a producer preflight or optional finalizer currentness check that calls the public snapshot boundary before expensive creative authoring and again immediately before sealing. Keep application import as the final authority.
6. Add tests covering conflicting `project.json` versus active-timeline identity values, approval timestamp drift, timeline registration-versus-embedded hash semantics, a clean newly created project, the existing long-form project, and the representative sample.
7. For one-off candidate recovery, update only the candidate manifest/report to the application's current canonical identities and rerun the repository finalizer so member hashes and `packageHash` are recomputed. Do not rewrite current approval or timeline state backward to match stale candidate metadata. This repair has now been performed with explicit operator authorization for `local-shell-2`; application import remains the final pending verification.
