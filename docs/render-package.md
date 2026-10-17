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

## Production and import

The repo-versioned `video-render-package` skill authors the package from the
canonical project-local handoff request. The operator creates that request in
the Render tab, invokes the skill externally in Codex, refreshes the task,
imports the returned candidate, reviews its preview/warnings/attribution, and
approves the exact package version/hash. The application does not launch or
supervise Codex. For a scripted integration using the same boundaries:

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

The committed Path of Exile representative sample contains a sealed production
package and provides both deterministic contract coverage and an opt-in real
render/assessment gate. See
[Production Workflow and Quality Review](production-workflow-quality.md).

## Prepared graphics and local producer command

Workflow inspection reports eligible pending graphics without preparing files.
Explicit Render-tab request creation revalidates current approvals, timeline,
narration/captions/audio and submitted intent, ensures the registry and complete
unresolved visual coverage, then rereads registrations before allocating the
canonical task. Existing fulfillment, failed-entry diagnostics, task selection
and previous packages remain intact. Preparation does not imply render readiness.
Missing/unsupported media, failed/tampered evidence and stale approval remain blocked.

Use Node >=22 (`.nvmrc`) and run `npm ci` in the Video Creator repository. No
server, browser, provider credential or network service is required by this
command. Recording requires a writable project; inspection needs readable files.
Mounted roots and projects outside the repository are supported:

```bash
npm run render-package:visuals -- \
  --project /absolute/path/to/project \
  --request agent-handoff/tasks/TASK-ID/request.json \
  --operation inspect
```

Use the actual registered request path. From elsewhere, prefix with
`npm --prefix /absolute/path/to/video_creator run render-package:visuals -- ...`.
For JSON-only output invoke the repository's `scripts/render-package-visuals.mjs`
with `node` and the same flags. Missing launcher/tsx requires restoring the
repository and `npm ci`; old Node requires switching via `.nvmrc`; path/access
errors require restoring the exact existing root, contained files and permissions.

Only versioned request scope naming current `typography-only` or
`generated-graphic` scene/requirement IDs authorizes recording. Write a contained
producer-owned JSON declaration outside the package root:

```json
{
  "sceneId": "scene-1",
  "requirementId": "graphic-1",
  "declaration": {
    "declarationId": "graphic-1-diagram",
    "kind": "diagram",
    "sourceRefs": [],
    "dataIdentities": [],
    "parameters": { "labels": ["Input", "Process", "Result"] }
  }
}
```

Use approved labels/identities, then run:

```bash
npm run render-package:visuals -- \
  --project /absolute/path/to/project \
  --request agent-handoff/tasks/TASK-ID/request.json \
  --operation record-composition \
  --declaration producer-work/TASK-ID/scene-1.json
```

Supported declaration kinds are typography, layout, diagram, chart, timeline
and map. Identical recording is unchanged; replacements of fulfilled evidence
conflict. Success exits 0 with `{ok:true, code, data}`; failure exits 1 with
structured issues on stderr. Inspection exposes `data.identities`, current
registrations, pending graphics and visual readiness. Recording exposes updated
evidence under `data.current`. It delegates to root-public domain boundaries;
no persistence JSON editing is required.

Inspect after every recording and immediately before finalization. Seal all six
current identities, including the updated ledger registration. Original task
registrations remain historical authorization context; the request/status/result
files are unchanged. Other task-bound registrations stay pinned, including reused
registry evidence; changed upstream input requires a refreshed request. Workspace
hashes retain UTF-8 semantics while frozen-media hashes use raw bytes. A domain
ledger's semantic hash is not interchangeable with its registration hash.
All coverage must be fulfilled before sealing/import eligibility; qualityReview,
member closure and creative checks remain mandatory. No import/approval/render
action is performed by this command.

Paths must be normalized and contained; symlinked contents are rejected. Missing
media uses the existing application media workflow, then a refreshed request.
Legacy timeline-only tasks or absent bounded authorization require explicit
Render-tab preparation and a new request; keep their request/status/result
history and prior candidates unchanged. Missing preparation is never fabricated
by the producer. Valid partial preparation survives failed task allocation and
refreshed retry is idempotent.

`.render-package-visuals.lock` now coordinates producer, visual, registry and
workspace registration mutations. Wait, refresh and retry when busy. The lock's
`owner.json` identifies its process; legacy empty lock directories also block.
For an interrupted owner, first confirm its process stopped, then remove only
its `owner.json` and empty lock directory. A foreign lock is never stolen.
Preserve `artifacts/visual-materialization/intake-transactions/` journals: an
unfinished image activation must recover its recognized writes before further
mutations. Divergent newer documents require explicit recovery and are never
overwritten automatically. Arbitrary external writers remain outside cooperative
locking; authority and expected-identity checks reject detected changes.
Read the producer's
[exact command reference](../.codex/skills/video-render-package/references/producer-command.md).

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
technical render integrity. For the complete assessment, representative-frame,
human-review, and publish-candidate path, follow
[Production Workflow and Quality Review](production-workflow-quality.md).

For first-run prepared graphics and legacy-request recovery, run the optional
browser/package smoke from the repository:

```bash
VIDEO_CREATOR_PACKAGE_CREATIVE_SMOKE=1 npm test -- tests/23_repair-render-package-input-preparation/real-package-creative-smoke.test.ts
```

It uses the same tool capability checks, isolated approved six-scene projects,
the actual producer command, HyperFrames lint/validate/inspect/snapshots,
finalization and selected-task import. Sources and silent PCM speech are
synthetic; this is real browser proof of static graphic layouts and timed
captions, without a TTS or motion-quality claim. It preserves legacy history
and never approves or renders. Test-owned projects/servers are cleaned up;
command logs, tool results, nine PNGs and the manifest remain in the printed
`/tmp/video-creator-package-creative-*` evidence directory for visual review.
The ordinary integration test uses a labelled structural SVG and provides no
creative proof. Missing tools fail with the existing actionable setup
diagnostics; the smoke is skipped unless its test-only environment flag is `1`.
In restricted execution environments, captured Node output and local browser
binding may require approved execution outside the sandbox.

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

## Ownership

- `video-render-package` (Issue 8) owns package authoring and producer evals.
- `complete-local-render-runtime` (Issues 11–13) owns production service
  construction, local startup wiring, tool setup, durable attempts, and render
  execution reachability.
- `surface-production-workflow-and-quality` (Issue 14) owns the implemented
  operator request/import/rerun/preview/approval workflow and quality review.
