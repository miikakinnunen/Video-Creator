# User-provided visual media intake — 2026-10-12

This issue records the gap confirmed while tracing how an operator could add
their own screenshot or MP4 and have it appear in a selected scene of the final
video. Existing asset/materialization types and lower-level intake code provide
useful foundations, but there is no complete, usable path from a chosen file to
a scene-bound render-package visual.

## Issue 1: Operators cannot add and assign their own image or video assets

Status: Unsolved

Description:
An operator needs to select a screenshot/image or self-recorded MP4, choose the
storyboard scene where it should appear, and have the application persist and
use it in the final video. The current app does not expose that workflow.

The repository has a public `createVisualMaterializationCandidateIntakeService`
and `createLocalVisualMediaCandidateStore`. A caller can provide a contained
project file or a supplied local file plus `projectId`, `sceneId`,
`requirementId`, asset type, rights/attribution metadata and optional clip
length. The store inspects PNG/JPEG/GIF/WebP/MP4/WebM signatures, hashes the
bytes and stages them under `assets/media/<sha256>.<extension>`. The intake
service coordinates promotion with asset-registry and visual-materialization
activation. However, production startup does not construct/wire this candidate
intake dependency; the exported `runVisualMaterializationCommand` requires a
caller to inject it and does not parse command-line arguments or construct
production adapters. There is no media-import CLI.

Existing nearby flows do not fill the gap. Source capture stores research
evidence and does not assign captured screenshots as storyboard visuals. The
frontend “Upload screenshot” control calls `/api/projects/:projectId/sources/:sourceId/upload-screenshot`,
whose handler constructs a zero-filled byte array from the requested size and
passes it to source fallback; it does not receive the selected image bytes or
create a scene asset. The `/api/projects/:projectId/assets` route registers
metadata for a project-relative path that already exists; it does not upload or
copy a user's local file. Manually placing a file in a folder alone does not
register it or fulfill a scene requirement.

The registry recognizes video MIME types, `user-provided-clip` assets and
`clipLengthSeconds`; the candidate store recognizes the MP4 container marker.
That alone does not verify MP4 codecs, define a scene's clip playback/trim/audio
behavior, or prove the production render-package composition renders the
operator's clip correctly. These runtime contracts need explicit verification
as part of delivering MP4 support.

Impact:
Operators cannot use their own visual files through the normal application
workflow. They need a developer-authored integration to copy/register a file,
bind it to a scene requirement, validate readiness, and make the render package
include it. This makes the current media model look more user-ready than it is,
and source screenshots can be confused with final-video assets despite being
separate kinds of evidence.

Evidence:
- `src/visual-materialization/media-candidate-store.ts` exports
  `createLocalVisualMediaCandidateStore`; it allows contained project files or
  caller-approved temporary roots, detects image/MP4/WebM signatures, hashes
  raw bytes and stages content-addressed project media.
- `src/visual-materialization/visual-media-candidate-intake-service.ts`
  exports `createVisualMaterializationCandidateIntakeService`; it requires a
  current scene/requirement and an injected repository `read`/`activate`
  adapter to atomically coordinate registry and ledger state.
- `src/entrypoint/visual-materialization-command.ts` exposes
  `resolve-candidate` only as an injected command boundary. Repository search
  found the intake/store constructors used by tests, without a production
  runtime constructor or executable media command.
- `src/backend/server.ts` handles the source screenshot endpoint by passing
  `new Uint8Array(request.body.sizeBytes)` to source fallback; it does not
  receive file content. The corresponding form is in `src/frontend/App.tsx`.
- `src/backend/server.ts` also exposes `POST /api/projects/:projectId/assets`,
  which calls `registerAsset` with a project-relative reference, hash and size;
  the file must already exist.
- `README.md`, “Visual Materialization Workflow,” describes the intended
  `resolve-candidate` copy/hash/registry/ledger behavior, but does not provide
  a runnable user workflow for this repository's production app.
- `planning/integration-ledger-closed.md` PIL-12 records the lower-level
  visual-materialization/intake service and command as implemented, while
  assigning later production wiring/sample proof elsewhere. The gap in this
  issue is specifically the operator-facing local-file workflow and verified
  final composition path.

Solution proposal:
- Add an operator flow on the storyboard/visual-materialization surface to
  choose an existing scene requirement, select a local image or MP4, preview
  it, enter required source/attribution/rights details, and explicitly attach
  or replace the visual. Keep the distinction between source-evidence
  screenshots and final-video scene assets clear.
- Provide a safe upload route that accepts actual file bytes (streamed or
  multipart), enforces configurable size limits, checks content signatures,
  rejects traversal/symlink escapes, and writes only to a contained temporary
  intake area before promotion. Do not trust filename or browser MIME type as
  evidence of file content.
- Construct the real candidate store/intake service at production startup and
  connect the route/command to a repository adapter that reads the current
  approved storyboard, registry and visual ledger. Use the existing staged
  activation/rollback boundary so file promotion, asset registration and
  scene-requirement fulfillment succeed or fail together. Return stable asset
  identity and actionable stale-approval, unsupported-file, missing-scene,
  size and rights-review errors.
- On successful intake, freeze bytes under the content-addressed
  `assets/media/` reference, register hash/size/media type and exact intended
  scene use, record asset type (including user-provided clip where applicable),
  attribution/rights/warnings, and update the visual-materialization ledger.
  Replacing an asset must preserve history and avoid orphaning or deleting bytes
  still referenced by another scene/package.
- Verify image support through the normal package lifecycle. For MP4, probe the
  actual container/streams/codecs and duration, define whether each scene can
  trim/select a segment and include or mute clip audio, confirm supported
  playback in the pinned HyperFrames/browser renderer, and carry these choices
  into the package manifest/render composition. Reject unsupported files with
  a specific recovery message rather than marking them render-ready.
- Add an end-to-end temporary-project test: upload a real fixture image and
  MP4, assign each to distinct scene requirements, restart/reload persisted
  services, verify registry/ledger hashes and readiness, build/finalize the
  package, inspect the package's media references, and render browser snapshots
  proving each supplied asset appears in its assigned scene. Include invalid,
  oversized, stale-authority, rollback and replacement/preservation cases.
- Replace the misleading source screenshot form with a real byte upload if it
  remains useful for source evidence, or label and route it as metadata-only
  until real image upload is implemented. Do not silently treat source evidence
  as a scene asset.

Completion evidence:
- An operator can select a local image or supported MP4, assign it to a current
  scene, and see the stored/fulfilled status in the application.
- Restarted production services report the exact current file hash and usage;
  missing or changed bytes invalidate readiness with recovery guidance.
- The finalized package contains byte-identical frozen assets and fresh
  storyboard/approval/materialization/registry identities.
- Browser render proof shows the selected screenshot and MP4 footage in the
  intended scene/time range; unsupported codec/container cases fail visibly.
- Existing source capture, asset rights, generated-graphic, renderer and
  render-package workflows continue to pass their focused regression suites.
