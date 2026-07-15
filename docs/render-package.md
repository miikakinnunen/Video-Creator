# Render-Package Contract and Recovery

Video Creator accepts one immutable `video-render-package.v1` package as the
creative boundary between agent-assisted composition authoring and
deterministic local rendering. The application validates, versions, imports,
approves, and executes this contract; it does not invoke an AI producer.

## Package shape

The handoff primary output is always `render-package/manifest.json`. The
manifest binds one project and package version/hash to the exact current
storyboard approval, production timeline, narration, captions, visual
materialization, and asset-registry identities. It declares:

- the project-local HyperFrames entrypoint and deterministic width, height,
  FPS, duration, background, and audio-mix policy;
- ordered audio and caption tracks;
- composition sources, generated declarations, frozen media, previews,
  attribution references, warnings, and generator identity; and
- every render-relevant member's normalized path, role, media type, byte size,
  and SHA-256 identity.

`manifest.json` is the root-of-trust document and is not a self-hashed member.
Every composition-loaded local reference must still resolve to a declared
member. Absolute paths, traversal, symlink escapes, undeclared files, remote
render inputs, and changed member bytes are rejected.

## Manual and fixture production

The repo-versioned `video-render-package` producer skill from Issue 8 does not
exist yet. Until it is delivered, product code must not imply that package
authoring or agent invocation is available. A developer can pressure-test the
contract with the deterministic hand-authored fixture in
`tests/15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.ts`
and its end-to-end lifecycle test. For a manual package:

1. Create a canonical `render-package` handoff request that declares
   `render-package/manifest.json` with schema ID `video-render-package.v1`.
2. Author all files under the project-local package root without modifying
   approved upstream artifacts.
3. Compute member identities and the canonical semantic package hash.
4. Call the root-exported `runRenderPackageCommand` with
   `validate-candidate`, then import through the handoff service or use
   `import-candidate` for a direct scripted fixture.
5. Review preview/warning evidence and explicitly approve the exact active
   package version/hash before resolving execution input.

The Path of Exile sample is intentionally unchanged: adding a package would
claim reviewed creative composition bytes that the future producer and
operator workflow have not created. The deterministic test fixture is the
reviewable repository-safe representative package for this change.

## Scriptable lifecycle

`runRenderPackageCommand` supports `validate-candidate`, `import-candidate`,
`read-state`, `read-version`, `check-readiness`,
`read-approval-metadata`, and `resolve-execution-input`. Callers inject
`RenderPackageServiceDependencies`; results expose stable identities and
structured issues, never active-pointer or version-file layout.

## Recovery

- Missing package: legacy projects read `{ status: "missing", recovery:
  "import-render-package" }`; renderer preflight returns actionable
  `missing-render-package`. Create/import and approve a v1 package. No
  synthetic package or just-in-time composition fallback is inferred.
- Unsupported schema: `video-render-package.v2` or another unknown schema
  returns `unsupported-schema` with `regenerate-render-package`. Regenerate
  with a producer compatible with v1; do not coerce future fields.
- Changed member: restore the exact bytes or create, import, review, and
  approve a meaningful successor.
- Stale upstream input: regenerate the package against the reported current
  identity. The previous immutable package remains inspectable.
- Failed import/publication: inspect failed-attempt and handoff rerun evidence;
  the prior active package and result remain authoritative.
- Missing approval: approve the current ready package version/hash. Approval
  cannot repair blocked or stale package content.

## Ownership after this change

- `video-render-package` (Issue 8) owns package authoring and producer evals.
- `complete-local-render-runtime` (Issues 11–13) owns production service
  construction, local startup wiring, tool setup, durable attempts, and render
  execution reachability.
- `surface-production-workflow-and-quality` (Issue 14) owns operator request,
  import/rerun recovery, preview, package approval UI, and publish-candidate
  quality surfaces.

Until those owners land, injected command/service boundaries are usable and
missing production wiring remains an explicit actionable unavailable state.
