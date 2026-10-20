# Scene-bound image intake — design notes

## Entry and provenance

Open [scene-image-intake.html](scene-image-intake.html). It loads the accepted, unmodified [video-creator.css](video-creator.css), then [scene-image-intake.css](scene-image-intake.css) and [scene-image-intake.js](scene-image-intake.js).

This is an extension of the accepted warm editorial production ledger, not a replacement. The original prototype, stylesheet, JavaScript, DESIGN.md and normal review routes are preserved. Projects and Review & Publish link back to the original artifact. No file in the separate video_creator React repository was read or edited for this authoring task.

The synthetic workstation illustration is drawn locally in a canvas using the existing palette. Its deliberately tall format and top/bottom markers make Fit/Fill behavior recognizable. No paid, remote, stock or AI-generated asset is required.

## Visual binding

- Background, surface, foreground, muted text, borders and accent all inherit the existing tokens. No new palette is introduced.
- Playfair Display/Georgia editorial headings, Inter/system body and JetBrains Mono utility stacks stay intact. No font dependency is added.
- The seven internal stage ids remain `sources`, `research_brief`, `script`, `storyboard`, `narration_subtitles`, `render`, `outputs` in the accepted order.
- Desktop uses the deep workflow rail, dominant selected-stage work surface and subordinate project health. Below 1024px the workflow is a native keyboard-operable disclosure; the stage/action stays ahead of secondary context.
- One enabled, prominent continuation is shown for the current task. Opening a draft or approval review hands prominence to its explicit save/approval control. Optional editing, cancellation, refresh and reset entry controls remain restrained.
- Primary fills use the existing `--accent-hover` token to improve text contrast; the focus ring retains the existing accent. No shadows, gradients or novel colors are added.

## Representative scenes

| Scene / requirement | Visual contract | What the operator can do |
|---|---|---|
| scene-01 / visual-01 | Generated graphic | Inspect the existing graphic intent; use secondary Change visual to image. |
| scene-02 / visual-02 | Current supplied image | Inspect the saved synthetic image; choose a replacement or explicitly edit framing. |
| scene-03 / visual-03 | Source capture | Inspect the required `source-03` linkage. An arbitrary file cannot substitute for this capture. |
| scene-04 / visual-04 | Approved asset | Inspect exact identity `asset-local-topology · revision 2`; no look-alike replacement is offered. |

Every scene retains its requirement id, script beat linkage and timing. The image requirement brief stays visible above its evidence.

## Intent and approval sequence

1. Change visual to image opens an in-memory brief editor, not a durable draft.
2. A nonempty brief must be reviewed before Save image intent is enabled. Cancel before saving leaves the graphic, identifiers, timing and approvals unchanged.
3. Explicit Save changes only the intent and shared simulated bundle version. It does not open a picker, attach an image, approve editorial content or launch authoring.
4. Research Brief and Script approvals become stale because they refer to the previous shared bundle, even though their text did not change. The full Storyboard also requires reapproval.
5. Separate review entry points guide Research Brief → Script → complete Storyboard. Merely opening a review does not approve it; recording a reviewed approval requires its own explicit action.
6. The picker becomes available only when Storyboard approval is current, the authoritative `canAttach` fixture is true, and the visual ledger is current. Approval never substitutes for route permission.

Saved intent survives reload, picker/draft cancellation and attachment failure in the browser simulation. There is no hidden durable preapproval image draft.

## File intake and framing

Actual file input reads original bytes into a data URL for local preview. Accepted types are static PNG, JPEG and WebP, with signature/MIME consistency checks. GIF, SVG, video and animated PNG/WebP are rejected with supported-image guidance. Browser decoding provides EXIF-consistent orientation; the original bytes are not transformed.

Default local preview limits are 20 MiB encoded, 40 megapixels decoded, 16,384 pixels per dimension and one frame. PNG dimensions and animation markers are checked before decoding; the decoded image is checked again. The real server must authoritatively verify format, dimensions, animation/frame count, safety and stored-byte identity. Browser checks are not a security boundary.

The preview remains 16:9. Fit uses centered `object-fit: contain`; Fill uses centered `object-fit: cover`. Only framing metadata changes, never the original file. The saved assignment is always a separate figure above the dashed local draft. Rights and attribution are operator inputs, not a license determination. Missing rights declarations are warnings independent of editorial approval and assignment readiness.

Attach image, Replace image and Save framing are explicit commits. Canceling a local draft leaves saved evidence unchanged. Storage/decode/refresh failure also retains prior evidence and explains what remains unsaved.

## Reconciliation and conflicts

Review visual assignments begins with no checkboxes selected. Only an unchanged, verified scene/requirement pair is eligible to carry forward. Changed, new, unverified and unselected pairs remain unresolved. Exact-history absence disables all carry-forward options.

Reset is a separate, confirmed action. It removes assignments from current use while retaining their historical records and original bytes. It does not fabricate missing history.

Each review captures the loaded project, scene, bundle version and assignment-review revision. A stale guard rejects saving without changing assignments. Conflict recovery is refresh → fresh review → explicit retry, never automatic overwrite. Technical guard details are collapsed; operators see plain-language freshness/recovery guidance.

Pending decode/upload/save work is owned by the exact project, scene and operation epoch. Switching scene or project invalidates that ownership. A late response is ignored without changing the current selection, evidence or newer busy state. The upload-pending scenario provides an explicit response-delivery control to demonstrate both matching and obsolete responses.

## Render and Sources boundaries

Saving image intent, image bytes or framing makes previous package requests/packages stale. Prior outputs remain readable through the original Review & Publish route. The next handoff is explicitly described as fresh request → external authoring → import → review/approval → render. No external authoring is launched by this prototype.

Render media-readiness inspection identifies exact scene blockers and returns to that Storyboard scene. Sources screenshot input is labeled metadata-only and cannot be mistaken for a final-video image attachment.

## Persistence and simulation boundary

The banner and diagnostics explicitly identify this as a simulation with no backend writes. Only explicit saves use localStorage under `vc-scene-image-intake-simulation-v1`; editor, file and framing drafts remain in memory. History is part of the simulated saved record. Browser quota can be lower than the product’s 20 MiB upload limit; a save failure preserves the prior model and reports the limitation.

Scenario controls reset the in-memory fixture; they are test controls, not production authorization. They do not silently persist a draft or change a real project. Supported scenarios include all approved current, intent, stale/missing-history, pending, conflict, decoder/storage, partial-read and missing/tampered states, plus explicit blocked-approval and denied-canAttach cases.

## Validation and delivery

See [scene-image-intake-review.md](scene-image-intake-review.md) for the critique and corrections, and [scene-image-intake-browser-evidence.md](scene-image-intake-browser-evidence.md) for actual checks and screenshots. The reproducible local runner is [scene-image-intake-checks.cjs](scene-image-intake-checks.cjs); it drives the installed agent-browser CLI, not the React repository.
