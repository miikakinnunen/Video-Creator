## Why

Book of Enoch's Timeline section has verified audio and raw word timing, but caption matching rejects it because the comparison grid would contain 8,407,070 entries against a 2,000,000-entry limit. Operators need to work through long recordings in the existing Narration workflow with their approved script, verified audio and saved reviews intact.

## What Changes

- Match sections above the current limit in bounded windows when the approved text and original measurements provide safe, uniquely placed anchors. Keep the existing matching path for sections within the limit.
- Apply the same correspondence and review rules in each window and preserve original word identities and timing through caption publication and production timeline consumption.
- Surface a localized caption blocker when a safe boundary or correspondence cannot be established. Use the existing listening review and cached caption refresh actions where the evidence qualifies.
- Verify the behavior with a long fixture that can publish captions and an isolated Book of Enoch replay that gets past the length guard and reports any independent caption issue at its actual location.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `narration-subtitle-pipeline` adds bounded matching for long narration sections and preserves source evidence through publication and replay.
- `local-frontend-backend-shell` exposes long-section recovery through the existing Narration actions and blocker panel.

## Impact

Affects anchored caption correspondence, proof validation, the source caption pipeline and Narration diagnostics. Production timeline and subtitle exports consume the verified caption result through their existing contracts. The change works with the existing script sections, providers, approval flow, routes and cached alignment.
