# Render Package Report

## Identity

- Task: representative sample package candidate
- Project: `8e3a31e8-3a7d-4ffc-b736-84b1e51b2957`
- Package: `path-of-exile-representative-sample` version sealed by the manifest finalizer
- Package hash: Sealed in manifest after this report is hashed

## Upstream snapshot

| Capability | Artifact | Version | Hash | Additional identity |
|---|---|---:|---|---|
| Storyboard approval | storyboard | 1 | sealed in profile and manifest | `representative-sample-storyboard-approval` |
| Production timeline | production-timeline | 1 | sealed in profile and manifest | 24.8 seconds |
| Narration | narration-state | 1 | sealed in profile and manifest | Kokoro local, measured PCM WAV |
| Captions | captions-en | 1 | sealed in profile and manifest | Three VTT cues |
| Visual materialization | visual-materialization | 1 | sealed in profile and manifest | Three fulfilled requirements |
| Asset registry | asset-registry | 1 | sealed in profile and manifest | One approved frozen asset |

## Creative direction

- Operator constraints: one 1920×1080, 30 fps, 24.8-second proof; no BGM or SFX.
- Design assumptions: synthetic archival cartography, stone-dark canvas, parchment type, brass routes, no official artwork or UI imitation.
- Scene coverage: kinetic title from 0–8 seconds; generated reveal/launch timeline from 8–16 seconds; approved frozen map evidence from 16–24.8 seconds.
- Narration intelligibility — human review required: available in the Outputs checklist and represented by the exact local WAV.
- Caption readability — human review required: available in the Outputs checklist and represented by the declared safe-area region and three review frames.

## Materialization coverage

| Scene | Requirement | Fulfillment | Package treatment | Asset/declaration identity |
|---|---|---|---|---|
| sample-title | sample-title-visual | composition-generated | kinetic typography and route drawing | sample-title-declaration |
| sample-timeline | sample-timeline-visual | composition-generated | May 7 → May 29 generated timeline | sample-timeline-declaration |
| sample-map | sample-map-visual | registered-asset | frozen project-authored SVG evidence plate | asset-sample-map |

## Validation evidence

| Gate | Command | Result | Evidence path |
|---|---|---|---|
| Lint | `npx hyperframes lint render-package` | Pass: 0 errors, 0 warnings | None |
| Runtime validation | `npx hyperframes validate render-package` | Pass: 0 errors, 0 warnings | None |
| Layout inspection | `npx hyperframes inspect render-package` | Pass: 0 layout issues across 9 samples | None |
| Representative snapshots | `npx hyperframes snapshot render-package --at 4,12,20` | Pass; all three representative frames visually reviewed | `render-package/previews/` |
| Audio integrity | `ffprobe render-package/audio/narration.wav` | PCM mono, 24 kHz, 24.8 seconds | package member |

## Previews

- sample-title-review, snapshot, 4.000 seconds, `render-package/previews/sample-title.png`
- sample-timeline-review, snapshot, 12.000 seconds, `render-package/previews/sample-timeline.png`
- sample-map-review, snapshot, 20.000 seconds, `render-package/previews/sample-map.png`

## Warnings and recovery

| Severity | Code | Subject | Message | Recovery |
|---|---|---|---|---|
| Warning | rights-review-recommended | asset-sample-map | Registry metadata is review evidence and does not imply legal clearance. | Human reviewer must disposition the warning. |
