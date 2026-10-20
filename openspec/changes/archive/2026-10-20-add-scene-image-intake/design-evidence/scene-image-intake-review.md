# Scene image intake — design critique

## Result

**PASS for the standalone interaction design prototype**, with the production-validation boundaries below. The accepted source files are unchanged. Scene-bound intent, approval dependencies, assignment evidence, reconciliation and package consequences are explicit rather than combined into a single “upload” action.

## Method

The frontend-design skill was read and applied. The installed Open Design design-review SKILL.md is a catalogue summary pointing to the upstream gstack bundle, not the full executable upstream workflow. This review therefore applies its local visual-audit → correction → before/after evidence pattern; it does not claim the full upstream tool ran. No Git commits or external installation were made.

The authored interface was inspected in the browser at desktop and narrow widths. Initial and final screenshots are retained. The critique focused on the approved state/authority contract, hierarchy, keyboard operation, preserved evidence and containment rather than expanding the product brief.

## Material findings corrected

| Finding during authoring | Correction | Actual validation |
|---|---|---|
| Current approved supplied-image state initially lacked a prominent continuation. | Added one route-gated Choose replacement image continuation. Draft/review tasks take over prominence rather than competing with it. | Browser asserts one enabled primary control in the current state; blocked and denied states cannot pick. |
| Inherited bright accent fill did not provide the strongest text contrast, and inherited primary styling included a shadow. | Use existing darker accent-hover token for primary fill; explicitly remove shadow. No palette change. | Final screenshots show the darker, restrained CTA against the warm canvas. |
| Repeated per-render event binding risked multiple state transitions on one click. | Replaced with one delegated action listener; input listeners belong only to freshly rendered controls. | Save increments the shared bundle once; explicit approval chain and repeated fixture transitions pass. |
| A review could become stale after an assignment refresh. | Capture an exact review guard and reject a save after its version/revision changes. | Refresh during review produces “no longer current” and no assignment mutation. |
| Inherited smooth scrolling made rapid real pointer actions land on partially visible old positions. | Disable smooth scrolling only for this new entry; retain original artifact behavior untouched. | Browser runner uses real click/fill/select/upload/press actions and completes the transition suite. |
| The completion condition needed an explicit independent statement. | Added complete Storyboard approval + required verified images + current ledger review; keep rights warnings separate. | Current UI and package guidance retain independent state labels. |
| Oversized PNG metadata should be rejected before browser decode where possible. | Inspect PNG dimensions before decoding, retain post-decode limits and precise recovery guidance. | 16,385px, 48MP and >20MiB encoded fixtures rejected without replacing saved evidence. |

## Final hierarchy/state/accessibility assessment

- Header → selected scene → brief → saved visual → independent states → local draft/action → downstream guidance. Health and diagnostics remain subordinate.
- Original graphic, saved image and unsaved file/framing draft have visibly distinct labels and surfaces. The image requirement brief remains available across failures.
- Save intent names all shared-bundle approval effects. Attachment never autoapproves; opening editorial review does not record approval.
- Stale-ledger review uses explicit unchecked eligible pairs; missing history blocks carry-forward; reset requires confirmation and retains historical bytes.
- Conflicts keep the previous saved image and any local retry draft. Refresh does not overwrite or auto-retry.
- Native disclosure, select, buttons, textarea, file input and framing radio group have visible labels/focus styling. Live status announces outcomes; technical guards remain secondary. Controls and radio/checkbox label rows provide at least 44px hit areas.
- The 16:9 preview stays centered and contained in both Fit and Fill, including a rotated EXIF JPEG. No audio or video controls are added.
- No shadows, gradients, novel palette, remote assets, legal-clearance inference or external authoring launch is introduced.

## Before and after

- [Desktop before critique](scene-image-intake-evidence/desktop-before-review.png) → [desktop after corrections](scene-image-intake-evidence/desktop-current.png)
- [Narrow before critique](scene-image-intake-evidence/narrow-before-review.png) → [narrow after corrections](scene-image-intake-evidence/narrow-current.png)
- [Reviewed image intent](scene-image-intake-evidence/narrow-intent-review.png)
- [Assignment reconciliation](scene-image-intake-evidence/narrow-assignment-review.png)

## Remaining boundaries — not hidden implementation claims

1. This is not the application backend: approvals, conflicts, storage outcomes, verified identity and canAttach are explicit fixtures. Production must use existing authoritative route responses and fresh server guards.
2. Browser-only persistence is deliberately labeled. LocalStorage quota, eviction and file-origin behavior do not establish production durability or the product’s upload capacity.
3. Animation-marker and browser decode checks are UX checks. The server must perform definitive single-frame validation, safe decoding, storage verification and tamper detection.
4. Browser validation uses Chromium through agent-browser. It is not a complete screen-reader, cross-browser or real-device certification. The system font fallback behavior is intentional.

No material authoring issue remains within this prototype scope. Production integration and authoritative backend validation are outside this task.
