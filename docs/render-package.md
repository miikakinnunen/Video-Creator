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
- `sceneImageUses` for every current image assignment: scene/requirement/asset,
  exact content hash, frozen member path, and `contain` or `cover` fit;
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

## Paced narration packages

Generate the paced production timeline before preparing the authoring request.
The producer receives current pacing outcomes, explicit native source ranges with
derived WAV chunks, mapped captions and independent scene visibility. A current
timeline can contain an omitted scene pause with zero added silence. Freeze and schedule
each canonical chunk at its `productionStartSeconds` for its complete duration;
retain gaps for inserted silence. Use `sceneVisibility` for visual boundaries and
`captionMappings`/mapped exports for captions. Original section WAVs remain
provenance and cannot substitute for several paced chunks. Do not reconstruct
the production clock by summing original section durations.

Finalization and independent application import check actual reachable HTML
audio, scene and caption placements as well as copied member hashes. A matching
overall duration alone is insufficient. Missing/shifted chunks, original-WAV
substitution, incorrect visual ownership or unmapped captions require scoped
package regeneration. The manifest remains `video-render-package.v1`; acoustic
evidence and raw/derived caption provenance belong to the bound timeline.

Changing the shared pause policy or acoustic algorithm makes old inputs stale.
Follow **Generate timeline → prepare/author/import successor package → inspect
and approve → render**. Reuse the existing package identity so normal versioning
creates a successor; immutable package versions cannot be replaced. Historical
approved members and successful renders remain byte-identical. A permitted
exact-package retry uses frozen media and timing, never a mutable policy value
to retime the old attempt. For configuration, restart, source prerequisites,
missing tools/storage and rollback, see
[natural scene pauses](narration-runtime.md#natural-scene-pauses-and-pause-only-tuning).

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

## Scene image intake and package consumption

### Setup and limits

Use Node >=22 and `npm ci` from the repository, including optional native
dependencies. Direct runtime dependencies are pinned in package.json/lockfile:
`sharp@0.34.5` (full raster decoding), `@fastify/multipart@10.1.4` (bounded
streaming), and `parse5@8.0.1`, `postcss-value-parser@4.2.0`,
`es-module-lexer@1.7.0` (renderer execution references). Keep these installed
with the application; install/rebuild on the target platform rather than copying
another platform's node_modules. If image inspection reports decoder unavailable,
run `npm ci` with optional dependencies enabled, then `npm rebuild sharp` and
restart. Missing parser/module imports require restoring dependencies with
`npm ci` before restarting. There is no signature-only decoder fallback.

Image intake accepts fully decoded static PNG/JPEG/WebP, preserves encoded
originals including EXIF orientation, and rejects GIF, APNG/animated WebP, SVG,
video and corrupt/truncated images. Browser filenames and MIME claims are not
format authority. Limits default to:

| Option | Default |
|---|---|
| `maxEncodedBytes` | 20 × 1024 × 1024 (20 MiB) |
| `maxPixels` | 40,000,000 decoded pixels |
| `maxDimension` | 16384 pixels per dimension |
| `maxFrames` | 1 (only supported value) |

Embedded startup can pass `sceneImageOptions: { limits: { ... } }` to
`createLocalShellServerDependencies`, or to `createProductionVisualRuntime`.
Omitted keys retain defaults; all values must be positive safe integers and
maxFrames must remain 1. Invalid configuration returns typed unavailable state
with correction/restart guidance while sibling project reads remain available.
Normal local startup uses defaults; there is no image-limit environment variable
or settings-file switch. Scene visual-state reads report the configured limits.
The HTTP adapter bounds streaming and accepts one file plus one JSON metadata
field of at most 16 KiB. Decoding also checks encoded, pixel and dimension bounds.

Default startup constructs the candidate store, decoder, authority repository,
coordinated activation, registered-image reader and reconciliation service.
No provider credential, model, remote bucket, extra port or daemon is required
for image attachment. Use the existing `VIDEO_CREATOR_WORKSPACE_ROOT` to select
the workspace; it must identify the intended readable/writable project root.
Image previews use the existing backend origin.

### Operator and HTTP workflow

Use Storyboard → Scene images. For a graphic, review/save **Change visual to
image**, complete current editorial approvals, then choose an image. A save
advances the shared bundle version, so unchanged Research/Script content may
also require reapproval. Cancel before save does not mutate; cancel after save
leaves the edited, unapproved storyboard. Attachment failure does not undo a
successful save. After reapproval, **Review visual assignments** carries only
explicitly reviewed semantically unchanged requirements with freshly verified
fulfillment. Changed/new requirements remain unresolved; missing historical
evidence permits explicit reset to unresolved, preserving all prior versions.

Preview the chosen file, enter rights/attribution and explicitly attach or
replace. **Fit** maps to centered `contain`; **Fill** maps to centered `cover`.
Preview and composition honor image orientation. Saved assignment framing is
distinct from an unsaved framing preview. The server's refreshed state is the
saved authority; local selection alone is not attachment. A stale request must
refresh/review/retry, preserving newer assignments. Rights warnings remain
non-blocking review evidence and upload never grants a license.

The operator picker serves supplied-image intent. The lower-level image flow
also preserves source-capture's source linkage and approved-asset's exact ID
constraint. It cannot silently fulfill generated-graphic, typography-only or
footage-placeholder intent. Change intent explicitly first.

All paths below are under `/api/projects/:projectId`:

| Method/path | Boundary |
|---|---|
| GET `visuals` | Current scene state, warnings, limits and expected identities |
| POST `visuals/images` | Multipart `image` bytes plus `metadata` JSON |
| GET `visuals/images/:assetId` | Verified project-registered image preview |
| POST `visuals/presentation` | Guarded per-scene framing change |
| GET/POST `visuals/reconciliation` | Review, then explicit carry-forward/reset |

Clients echo server-issued expected storyboard artifact/approval, registry,
ledger and previous-fulfillment identities, including explicit absent sentinels.
Replacement also names the current asset. No caller path/hash is accepted as
file evidence. Preview resolves registered project/asset IDs, verifies current
bytes and containment, and returns inspected MIME, `nosniff` and private no-store
headers. Arbitrary-path queries and foreign assets are rejected. Missing or
tampered bytes require restore or explicit replacement, not editing stored hashes.

### Storage, recovery and retention

The backend stages opaque files under `tmp/image-intake/`; accepted original
bytes are content-addressed under `assets/media/` and recorded in
`assets/asset-registry.json`. Activation coordinates the registry, versioned
materialization ledger and workspace registrations. First attachment can
initialize missing registry/coverage without a package request; it never resets
existing valid state. Identical attachment is unchanged; different-fit scene
uses can share the same bytes. Replacement retains prior assets and versions.

For permission/storage errors, restore writable contained project, intake,
media, transaction and render-attempt directories for the backend user; restore
space and remove symlinked path components by restoring the intended real
directories. Refresh and retry after recovery. Never point these directories
outside the project or change byte hashes to conceal missing data.

For a busy shared `.render-package-visuals.lock`, wait and refresh. For a stopped
owner, inspect owner.json, confirm that backend/producer process and its child
writers have stopped, then remove only that owner file and empty lock directory.
Legacy empty locks also require confirming there is no writer. Do not steal a
live lock. Restarting the backend runs image recovery for discovered projects;
image mutations also run recovery. Preserve transaction journals/backups under
`artifacts/visual-materialization/intake-transactions/`: recognized interrupted
writes recover the last consistent state. Malformed journals or divergent newer
documents block mutation; stop writers, preserve a backup and reconcile/restore
the consistent project from backup before retrying. Do not delete journals to
force activation or overwrite newer documents manually.

Abort/rejection cleans owned upload partials. Recovery removes only recognized
private partials older than 24 hours under the shared lease, preserving recent,
unknown and promoted files. There is no asset garbage collector or delete-media
UI. Retain original assets, ledger/registry history, old package members and
outputs while any history references them; back up the project as a unit.

### Package freshness, execution and compatibility

Image replacement or framing changes stale existing requests/packages through
current registry/ledger identities, without changing storyboard approval solely
for fulfillment. Whole-registry freshness remains coarse: another registry
mutation can stale a package too. Use a fresh Render request → external
`video-render-package` authoring → selected import → review/explicit approval →
render. No image action launches authoring or rewrites an immutable package.
The producer copies exact original image bytes and consumes per-scene framing;
its recording authority remains limited to scoped pending original graphics.
Canonical timeline, narration and captions remain authoritative.

The v1 manifest's sceneImageUses must cover exact current assignments and
declared frozen members; omitted, divergent or forged uses are rejected.
Legacy non-image packages may omit the field. Legacy image packages requiring
it must be regenerated; coverage is never invented. Existing schema-3
storyboards remain readable unchanged. Older binaries may reject supplied-image,
presentation or sceneImageUses: roll back only with a compatible application or
consistent project backup, and never let an old binary rewrite unfamiliar data.
Do not delete frozen assets as a rollback step.

Production rendering verifies declared member hashes/sizes and uses an isolated
attempt-local execution view for root/nested HTML and contained child/sibling
image/audio paths. Approved package bytes remain unchanged. Static HTML/inline
CSS/module references are lowered against original document paths; external
CSS/modules keep their layout. Unsafe/unsupported references receive
restore/regenerate guidance. Diagnostics at
`artifacts/render/attempts/<attemptId>/workspace/package-execution.json` bind
source package/version/hash/approval and members to transformed HTML hashes.
The owned `workspace/package-execution/` copy is removed after launch success,
failure or authority rejection, before output inspection/promotion.

A hard process termination can retain that copy; startup marks the orphaned
attempt failed and a retry uses a fresh isolated attempt. After confirming the
attempt's backend and all encoder/browser children are stopped, preserve logs,
package-execution.json and desired failed-output evidence, then remove only the
stopped attempt's `workspace/package-execution/` directory to reclaim its copy.
Check the exact attempt path and absence of symlink components first. Do not
remove the source package, frozen media, active attempt or prior output. This is
manual stopped-owner cleanup; automatic cleanup after a hard kill is not claimed.

### Verification and design provenance

After the render-tool setup below, run these opt-in proofs separately:

```bash
VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF=1 npm test -- tests/27_scene-image-intake/image-real-render.test.ts tests/27_scene-image-intake/render-package-execution-browser.test.ts --maxWorkers=2
VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF=1 npm run test:e2e -- tests/27_scene-image-intake/image-guided-lifecycle.playwright.ts
```

These use disposable projects, real upload/producer/finalizer/import/approval
and rendered pixels/audio, preserving historical members/outputs. They retain
printed `/tmp/scene-image-*` review artifacts and clean owned projects/servers.
Source/speech/alignment are deterministic fixtures, not a TTS or publish-quality
claim. The small CSS/module probe explicitly uses screenshot capture
(`--low-memory-mode`); the root and guided lifecycle use the application's
default profile. Ordinary `npm test` skips these opt-in cases. Localhost/browser
restrictions may require approved execution outside a sandbox.

Open Design is a development prerequisite for UI changes, not image runtime
setup. Retrieve project `video-creator-guided-frontend`, original entry
`video-creator-prototype.html` or image extension `scene-image-intake.html`,
with `get_artifact` and `include: all`. See the retained
[daemon/access setup and retrieval procedure](../openspec/changes/archive/2026-07-24-redesign-guided-frontend-workflow/open-design-handoff.md)
and [image extension provenance/recovery](../openspec/changes/archive/2026-10-20-add-scene-image-intake/scene-image-design-provenance.md).
If unavailable, restore the recorded local Open Design daemon/access. For a
model-not-supported error, verify the configured Codex executable/version and
model discovery; the recorded repair used supported `agentCliEnv.codex.CODEX_BIN`
configuration rather than changing the account or bypassing design review.

### Future media boundaries

Sources → **Record screenshot metadata** saves metadata only, with no selected
screenshot bytes or final-video assignment. Actual source-evidence screenshot
upload is owned by the concrete trigger **implement real source-evidence
screenshot byte upload**. Use Storyboard for final-video image attachment.

Video upload/playback and audio controls await **operator video intake after the
image-first delivery**. That delivery must offer mute: muted footage can run
under narration; audible footage owns a separate canonical interval and narration
resumes afterward. It must extend timeline/caption offsets, audio sequencing,
probing and package/renderer contracts together. Codec/transcoding, segment
boundaries and short-clip behavior remain decisions for that delivery. Current
image intake rejects video and animation and exposes no clip-audio controls.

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

1. Install the repository dependencies with `npm ci`. HyperFrames is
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

### First-use checks

From the repository root, check Node >=22 and the installed toolchain before
opening a project:

```bash
node --version
npm ls hyperframes --depth=0
node node_modules/hyperframes/dist/cli.js --version
node node_modules/hyperframes/dist/cli.js browser path
ffmpeg -version
ffprobe -version
```

`npm ci` restores the lockfile-pinned HyperFrames installation (currently
0.7.26). A missing CLI/module or failed version check requires restoring that
installation. If the managed browser is unavailable, install Chrome/Chromium
and set the existing `CHROME_PATH` or `CHROME_BIN` to its executable in the
backend environment, then restart the backend. Run that executable with
`--version` to confirm it works. A managed-browser discovery timeout is a
failed check: repair the CLI/browser installation before retrying. FFmpeg and
FFprobe must both resolve on the backend user's PATH; install the missing
binary and restart if PATH changed.

Check the actual project mount, not just the repository disk. On Linux:

```bash
df -h /absolute/path/to/project
test -r /absolute/path/to/project/project.json
test -w /absolute/path/to/project
```

Use the existing project root containing `project.json`; do not create a new
project to bypass missing storage. A failed access check requires restoring
the mount and backend-user permissions. Package members and upstream evidence
must be readable, and project/attempt directories writable for explicit
mutations and rendering. An `insufficient-disk-space` issue can also mean the
mount or free-space inspection is inaccessible; inspect its message and
measured byte counts before freeing space. Readiness inspection does not
download tools, add credentials or configure a provider/model. No new
environment setting is needed for its budgets.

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

## Readiness checks and read-only retry

Successful import or approval acknowledges the saved action immediately for
the selected task/package. **Checking render readiness** describes a separate
read. Prior package, approval and preview evidence remains readable with
freshness labels; saved approval alone cannot enable **Start render**.
The latest complete ready preflight must match the current package and
approval, with no active attempt or other recovery blocker.

Render and Outputs load package, quality and render resources through one
`GET /api/projects/:projectId/production-workflow?includeRender=true` request.
Package readiness and render preflight come from the same inspection. Adopting
the task recommended by that response updates the selection and URL without
another inspection; explicit task changes and refreshes still read current
evidence. Post-import/approval refresh and read-only retry keep using the narrow
package-readiness endpoint. Approval and render-launch validation are unchanged.

| Check | Effective default |
|---|---|
| Renderer, render inspection worker and aggregate production workflow | 30 minutes (1,800,000 ms). Unfinished resources fail independently. |
| Each discovery subprocess | At most 5,000 ms, capped by remaining inspection time |
| Render and Review & Publish evidence, package-action readiness and terminal evidence observations | 30 minutes 15 seconds (1,815,000 ms) in the browser |
| Full dashboard observation and each retry | 32 minutes (1,920,000 ms) in the browser |
| Lightweight project and stage reads, ordinary Narration and terminal output-only discovery | 30 seconds, 315 seconds and 5 seconds in the browser, respectively |
| Another preflight for the same project | Retryable busy while inspection or cleanup is active |

The application sets these budgets internally. Acoustic generation, preview,
HyperFrames execution and output inspection have their own limits. Worker
startup and domain validation count toward the backend deadline, and HTTP
overhead can extend the observed round trip. A deadline or disconnect cancels
inspection and terminates owned workers and discovery children. The project
keeps its inspection slot until actual cleanup and uncancellable reads settle.
Other projects can inspect independently. A retry validates current evidence
again.

| Outcome | Operator action |
|---|---|
| `inspection-busy` | Let the earlier check/cleanup finish, then select **Retry readiness check**. Avoid concurrent refreshes. |
| `inspection-timeout` | Inspect the named unfinished `check`, elapsed/budget metadata and setup checks above; retry after cleanup. Repeated timeouts need diagnosis. |
| `inspection-check-failed` | Follow the named check's message. Restore its dependency or storage access, then retry. |
| `inspection-cancelled` | The caller disconnected, navigated away or the runtime shut down. Reopen the intended context and retry when available. |
| The browser stopped waiting | Retry the affected read when available. A browser deadline ends that observation, and server cleanup may still be active. |
| Member/upstream/approval domain issue | Follow the specific restore, successor-package or approval guidance in [Recovery](#recovery). A read-only retry cannot repair stale content. |

**Retry readiness check** performs a read only: it does not repeat import,
approval, request creation, authoring or render start. It is also available for
an initial/reopened unavailable check without a saved action. Import can return
HTTP 200 with a structured invalid/recovery-required result; that is a domain
failure, not a successful save. Check status and issues rather than HTTP status
alone. Genuine task/package conflicts retain their recovery guidance.

Attempts, logs and prior outputs remain independently inspectable when
preflight fails. Do not regenerate an approved package solely because a check
is pending, busy or timed out. A full dashboard may reconcile separately;
its completion is not required to display the saved-action acknowledgment.

The following measurements are historical and used the earlier **30-second**
policy. The operator accepted the measured ~15-second readiness time. On the byte-verified **404-file,
119-member, 18-track** workload, three sequential default-runtime HTTP reads
returned **ready** in **15.090 / 15.258 / 15.293 seconds** (min/median/max) with
span diagnostics. Three reads without the optional observer returned ready in
**14.693 / 14.820 / 14.859 seconds**. Every observed read completed both full
validation passes and final authority barriers; project/package/approval bytes
remained unchanged. Overlap returned busy without a second graph, and
abandoned-request cleanup settled before fresh retry.

These measurements use a newly copied **warm ext4** workspace on WSL2 with real
pinned tools and no CPU sampling. The ~0.438-second median difference between
modes also includes ordering/cache variation; it is not an isolated measurement
of telemetry cost. The existing actual backend was unavailable, so live mounted
storage latency and cold-cache performance remain unmeasured. The previous
under-ten-second target and 15-second cutoff are superseded by the operator's
accepted timing policy. See [historical measurement and limitations](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/phase-2.md#task-64-current-policy-runtime-acceptance).

## Readiness diagnostics

1. Record the backend revision, project ID, selected task, package version/hash,
   approval identity, storage/mount and visible check/code/elapsed/budget fields.
   Distinguish the running backend's revision from a later source checkout.
2. Confirm the first-use tool/storage checks above. Use the existing backend;
   do not start a second backend on preserved live storage for profiling, since
   ordinary application startup/reads can recover interrupted transactions.
3. Capture one preflight response without page reload fan-out. For an already
   running local backend and the actual project ID:

   ```bash
   curl --max-time 1935 --get \
     'http://127.0.0.1:5174/api/projects/PROJECT-ID/render/preflight'
   ```

   This GET cannot start rendering. Inspect `status`, `blockingIssues` (including
   `check`, `elapsedMs`, `budgetMs`, `recovery`) and `tools`. The client timeout
   gives the backend its full 30-minute deadline plus time for the response.
   A shorter caller timeout or disconnect can leave server cleanup active.
   Wait for settlement before a controlled retry. The shell's narrow package
   refresh is
   `GET /api/projects/:projectId/production-workflow/package-readiness?packageTaskId=...`.
   Measure one inspection at a time to distinguish readiness latency from busy
   admission.
4. For deeper diagnosis, instrument a disposable workspace copy using the
   existing startup injection, rather than editing project evidence:

   ```ts
   createLocalShellServerDependencies({
     workspaceRoot: "/absolute/path/to/disposable/workspace",
     renderRuntimeOverrides: {
       inspectionDiagnostics: { onEvent: event => diagnosticSink(event) }
     }
   });
   ```

   The opt-in sink receives request/project IDs, independently validated package
   identity when available, operation/parent spans, elapsed outcome, invocation
   counts, cancellation and outstanding operations. It adds no public logging
   endpoint or env switch. Keep the sink fast; telemetry overhead affects the
   sample. Do not log source contents or add absolute source paths to public
   diagnostics. Wait for fulfilled `inspection-cleanup` and empty outstanding
   work, then close the disposable server and verify preserved bytes. Inclusive
   concurrent spans cannot be summed as wall time; process CPU includes worker
   threads, and unfinished counts describe only work reached before cancellation.

The retained [measurement harness](../openspec/changes/archive/2026-11-07-render-readiness-timeout/evidence/measure-task64-approved-policy.mts)
demonstrates these default runtime/HTTP checks on the captured workload with
`NODE_ENV=test` set before startup imports. It requires an explicit fresh
output directory and verified snapshot path; it is not a live-project repair
command. Keep successful-ready latency, bounded failure, overlap and actual
cleanup as separate conclusions. Render enqueue and immediate command launch
always perform fresh authority validation, regardless of an earlier ready read.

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
