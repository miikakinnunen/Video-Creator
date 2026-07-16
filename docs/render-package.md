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

## Local render runtime setup

The default local backend constructs the production render-package and renderer
services. A clean machine needs the following before **Start render** can pass
preflight:

1. Install the repository dependencies with `npm install`. HyperFrames is
   resolved only from this repository's `node_modules/hyperframes` package and
   bin metadata; the runtime never silently substitutes a global
   `hyperframes` executable.
2. Install FFmpeg and FFprobe and ensure both `ffmpeg` and `ffprobe` are on
   `PATH`. Preflight reports the detected version or an actionable
   `ffmpeg-unavailable` / `ffprobe-unavailable` issue.
3. Make Chrome or Chromium available. The runtime first asks the pinned
   HyperFrames CLI for its managed browser path, then checks `CHROME_PATH`,
   `CHROME_BIN`, and supported platform locations. An unresolved or unusable
   browser returns `browser-unavailable` with setup guidance.
4. Keep at least 1 GiB (1,073,741,824 bytes) free on the project filesystem.
   Preflight reports the measured and required byte counts. Embedded or test
   startup may deliberately override this threshold through
   `minimumRenderDiskBytes`; normal local startup uses the documented default.

The Render tab shows these checks as blocked workflow state rather than a
missing-renderer HTTP failure. Resolve the reported tool/path/storage issue and
refresh preflight before starting another attempt.

Run the optional real-tool smoke after setup:

```bash
npm run test:render-smoke
```

The smoke uses a disposable directory under the operating-system temporary
root, invokes the repository-pinned HyperFrames runtime and its managed browser,
and verifies FFprobe-reported video, audio, and duration. Passing it proves only
technical render integrity. It is not a publish-candidate quality gate; Issue
14 / `surface-production-workflow-and-quality` owns representative review,
caption readability and safe-area policy, loudness limits, attribution reports,
perceptual checks, and publish-candidate thresholds.

### Interrupted attempts

Attempt state and chronological logs are durable under the project. On startup
or the first renderer read, a queued or executing attempt without a live local
runtime owner is marked `failed` at its last durable stage. Existing logs and
temporary-output evidence remain available, but uncertain output is never
promoted and the runtime does not attach to or resume an orphaned encoder.

Inspect the Render tab's expandable diagnostics. Use the displayed
`retry-exact-package` guidance only while the same package version/hash remains
current and approved; retry creates a new isolated attempt and preserves any
previous successful technical render. If the package or approval changed,
resolve that typed preflight issue before retrying.

## Ownership after this change

- `video-render-package` (Issue 8) owns package authoring and producer evals.
- `complete-local-render-runtime` (Issues 11–13) owns production service
  construction, local startup wiring, tool setup, durable attempts, and render
  execution reachability.
- `surface-production-workflow-and-quality` (Issue 14) owns operator request,
  import/rerun recovery, preview, package approval UI, and publish-candidate
  quality surfaces.

The production local runtime and injected command/service boundaries are
usable. Operator package workflow and publish-candidate quality surfaces remain
explicitly future-owned as described above.
