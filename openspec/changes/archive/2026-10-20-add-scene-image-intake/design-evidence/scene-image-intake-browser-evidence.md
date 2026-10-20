# Scene image intake — browser evidence

## Execution

Actual browser interaction was performed with the installed **agent-browser CLI and Chromium**, against the local `scene-image-intake.html` file. No React repository, real project mutation or paid/external asset was involved.

The retained runner [scene-image-intake-checks.cjs](scene-image-intake-checks.cjs) uses agent-browser open, viewport, click, fill, select, upload, focus, press, wait, eval, screenshot and error inspection. Reproduce from this directory with:

```bash
node scene-image-intake-checks.cjs
```

Final run: **71/71 checks passed**, with no browser runtime errors. Exact run timestamp, individual outcomes and measured widths are retained in [scene-image-intake-evidence/checks.json](scene-image-intake-evidence/checks.json). Initial authoring runs exposed scroll-position/action-targeting and event-binding issues; the final run follows the corrections described in the design review.

## Checks performed

| Area | Actual result |
|---|---|
| 1440×900 desktop | Persistent seven-stage rail; one enabled prominent current continuation; correct scene-specific prerequisite gating. |
| 390×844 narrow | Collapsed native stage disclosure; Enter opens/closes it; stage/action before health; no horizontal overflow in current, draft, intent-review and reconciliation states. |
| Other required widths | `scrollWidth === clientWidth` at 360, 430, 600, 768, 820, 1024, 1366 and 1920px as well. |
| Graphic → image intent | Empty brief rejected; pre-save Cancel leaves graphic unchanged; reviewed Save preserves scene/requirement/script/timing and changes bundle version once. |
| Shared-bundle approvals | Research Brief and Script marked stale; full Storyboard reapproval required; picker blocked until each explicit review/approval and canAttach. Saved intent survives page refresh. |
| Draft cancellation | Actual local file upload creates only an unsaved draft; Cancel retains saved intent and prior assignment. |
| Static file types | PNG, JPEG and WebP accepted. GIF, SVG and video fixture rejected with static supported-image guidance. |
| Orientation | JPEG carrying EXIF orientation 6 displays as 800×640 from original 640×800 bytes; CSS orientation is from-image. |
| Fit / Fill | Native radio controls produce centered contain/cover in an unchanged 16:9 frame. ArrowRight changes the selected framing mode from the keyboard. |
| Original bytes | Saved replacement data URL exactly equals the uploaded synthetic PNG data URL; 32,788 original encoded bytes retained. No crop/re-encode used to commit the file. |
| Animation and limits | APNG acTL and animated WebP VP8X markers rejected before decode. 16,385px, 48MP and >20MiB encoded fixtures rejected before replacing saved evidence. |
| Stale ledger | Picker disabled; all carry-forward checkboxes initially unchecked; changed/new pairs disabled. Explicit unchanged+verified selection carries only the selected assignment forward. |
| Missing history | Carry-forward disabled for every pair. Confirmed reset makes current assignments unresolved and retains their history/bytes. |
| Conflict | Attachment disabled until refresh → review; existing retry draft retained; no automatic save. A refresh after review invalidates its guard and rejects commit. |
| Decoder/storage/partial read | Failure retains readable saved image. Storage failure also retains retry draft. Partial refresh failure does not discard assignment evidence. |
| Missing/tampered image | Picker blocked and render-readiness blocker returns to exact scene-02. No automatic replacement. |
| Late responses | A pending scene response after scene selection change is ignored. A pending old-project response after project switch is ignored; new selection and state remain intact. |
| Source/asset constraints | Source capture shows required source-03 and has no arbitrary file picker. Approved asset shows exact identity/revision and has no substitute upload. |
| Accessibility primitives | Visible button/select/summary/non-radio inputs measured ≥44px; radio/checkbox labels are 44px rows; polite live region present; no audio/video elements. |
| Runtime | No browser runtime errors in the final run. |

## Screenshot evidence

| View | Screenshot |
|---|---|
| Desktop current scene | [1440×900](scene-image-intake-evidence/desktop-current.png) |
| Narrow current scene | [390×844](scene-image-intake-evidence/narrow-current.png) |
| Explicitly saved image intent / stale approvals | [Desktop](scene-image-intake-evidence/desktop-intent-saved.png) |
| Fit, tall synthetic workstation | [Desktop Fit](scene-image-intake-evidence/desktop-fit.png) · [Narrow Fit](scene-image-intake-evidence/narrow-fit.png) |
| Fill, same original file | [Desktop Fill](scene-image-intake-evidence/desktop-fill.png) · [Narrow Fill](scene-image-intake-evidence/narrow-fill.png) |
| Nonempty intent reviewed before Save | [Narrow intent review](scene-image-intake-evidence/narrow-intent-review.png) |
| Fresh checked/verified reconciliation | [Narrow assignment review](scene-image-intake-evidence/narrow-assignment-review.png) |

Screenshots are viewport captures, not full-page stitched images. Fit/Fill captures intentionally scroll to the evidence frame. Pre-critique screenshots are retained separately in the same directory.

## Fixture provenance and limitations

The recognizable portrait workstation PNG is drawn by this prototype using its accepted palette, then uploaded from a real local file. JPEG and WebP are validation-only encodings of that synthetic fixture; an EXIF orientation segment is added for the orientation check. Animation/limit fixtures contain targeted headers and are deliberately not real user assets. The >20MiB fixture is generated for its test and removed afterward; it can be regenerated by the runner.

This proves the designed local interactions in Chromium, not real backend persistence, authoritative security validation or native operating-system picker chrome. File uploads use the browser’s real file-input mechanism through agent-browser. True server storage, permissions, package creation and rendering remain outside this static simulation.
