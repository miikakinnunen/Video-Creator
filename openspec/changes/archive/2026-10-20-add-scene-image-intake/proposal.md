## Why

Operators cannot attach their own screenshots or images to storyboard scenes through the application, despite existing candidate-store and materialization foundations. Complete the image path from selected bytes to a verified scene in the frozen render package, addressing the image portion of `planning/issues/2026-10-12-user-media-intake.md`.

## What Changes

- Add scene-bound upload of actual static PNG, JPEG, and WebP bytes, preview, fit/fill framing, rights/attribution entry, attachment, and replacement on the Storyboard surface.
- Add an explicit `supplied-image` storyboard requirement that can be approved before an asset exists. Provide a guided **Change visual to image** action that saves revised visual intent through normal artifact mutation, requires current storyboard reapproval, then enables attachment. Preserve shared bundle-version approval rules and disclose Research/Script reapproval and downstream effects when their existing approvals become stale. Do not silently replace an approved graphic with an image.
- Wire the real candidate store/intake and coordinated registry, ledger, file, and workspace activation into production startup. Enforce size/decoded-image limits, containment, current approval and optimistic concurrency checks, and typed recovery.
- Expose persisted per-scene visual state and safe image previews. Preserve replacement history, shared bytes, unrelated scenes, and previous packages.
- Carry per-scene framing and exact image identities into package authoring, manifest validation, preview evidence, and rendering. Keep external authoring, import, approval, and deterministic rendering as separate existing steps.
- Make recovery after storyboard reapproval explicit; stale fulfillment must be reviewed before rebinding to the new authority.
- Keep source-evidence screenshots distinct; label the existing metadata-only source control truthfully without implementing source byte upload here.
- Exclude video, animation, SVG, automatic transcoding, a media library, freeform image editing, and automatic garbage collection. Future video support must offer mute: muted footage accompanies narration; audible footage occupies a separate interval with narration resuming afterward. This future timeline work is not implemented by this change.

## Capabilities

### New Capabilities

None; this completes and extends existing capabilities.

### Modified Capabilities

- `research-script-storyboard-artifacts`: accept supplied-image intent without a pre-existing asset and support guided versioned visual-intent edits.
- `visual-asset-materialization`: production static-image intake, per-scene presentation, atomic activation, guarded replacement, and explicit reviewed reconciliation after reapproval.
- `local-frontend-backend-shell`: real byte upload, safe previews, scene controls, typed visual state, and accurate workflow/recovery guidance.
- `render-package-lifecycle`: explicit scene image-use declarations bound to ledger identity, frozen members, presentation, and render proof.

## Impact

Touches artifact contracts/validation and editing, visual runtime/intake/persistence, asset/workspace coordination, backend routes/startup, frontend client/read models/Storyboard controls, package contracts and preparation, producer instructions/finalizer, and focused integration/browser tests. Existing image tooling and renderer prerequisites are reused where possible; any decoder dependency used in production must be directly declared and checked. No new provider credentials, service, port, or database is required. Whole-registry freshness remains unchanged, so registry mutations can stale existing package requests/packages. Implementation must preserve existing approval and timeline rules rather than bypassing them.
