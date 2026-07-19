# Render Package Report

## Identity

- Task: `local-shell-2`
- Project: `6c366483-1251-446e-be40-80c7788c9978`
- Package: `path-of-exile-2-return-of-the-ancients-content` version sealed by the manifest finalizer
- Package hash: Sealed in manifest after this report is hashed

## Upstream snapshot

| Capability | Artifact | Version | Hash | Additional identity |
|---|---|---:|---|---|
| Storyboard approval | storyboard | 4 | `sha256:04e490abf59a0db3f44d6fbd6ccca0a2e368b4555399f749bf343fe27c9735c7` | `structured-visual-1`, approved 2026-07-15 |
| Production timeline | production-timeline | 2 | `sha256:a117e69da8b3241a44a68614994e36d66d7d31144e34d105b8960c977366cc9e` | 208.96 seconds, 12 contiguous spoken spans |
| Narration | narration-state | 15 | `sha256:792e5b09d3bd4f9c9145318fd8c8cd08b3b0cd50a746c19d3431b00184e42cf3` | Six verified PCM WAV segments |
| Captions | narration-subtitles-rich | 3 | `sha256:584334d589366302564b395d3cda49f66dc9505f0a296cb65f7c75216d2017e8` | 85 cues; package uses current VTT export |
| Visual materialization | visual-materialization | 12 | `sha256:858ca7ad1e9198eda09cbaadfd586980f07688d9a98f5c73b788872004f178c0` | 12 fulfilled composition-generated requirements |
| Asset registry | asset-registry | 11 | `sha256:31bec4783bc4ee3e1b006d28b784cb024393e0a4f44f3474ee44b2d5b31b482f` | Empty registry; no frozen external media |

## Creative direction

- Operator constraints: none beyond the request contract; use the production timeline as the sole clock and preserve supplied narration and captions.
- Design assumptions: evidence-led archival cartography; near-black stone canvas, parchment typography, ember route accents, and teal Runic Ward accents. No official artwork, logos, or UI imitation.
- Scene/beat coverage: 12 hard-cut scenes exactly match the 12 production-timeline spans. Every scene has one approved generated-graphic treatment, a source-grounding label, a foreground evidence panel, and caption-safe lower framing.
- Rhythm: question–context–scope, then five compact mechanic explanations, an extended source caveat, a supported conclusion, and a held review boundary.
- Captions: all 85 VTT intervals are loaded locally and receive deterministic enter, hold, exit, and hard-kill states inside the normalized lower safe region.

## Materialization coverage

| Scene | Requirement | Fulfillment | Package treatment | Asset/declaration identity |
|---|---|---|---|---|
| scene-1 | visual-scene-1 | composition-generated | kinetic title and Atlas route | composition-scene-1 / `sha256:a32033caadd6b2572c00c8377ec2d43ce525d94ea8dbe0aed1390b27cecf1d96` |
| scene-2 | visual-scene-2 | composition-generated | reveal-to-launch timeline | composition-scene-2 / `sha256:60163d480e04174249c7d2a75a3e982013c32fa1554bfff90b0f9f44609c88d8` |
| scene-3 | visual-scene-3 | composition-generated | content-scope inventory | composition-scene-3 / `sha256:911970169dfa6b132eaa49ac734d0ee4947d7f40a0dbb0c6d07b2c015e828c10` |
| scene-4 | visual-scene-4 | composition-generated | rune risk/reward diagram | composition-scene-4 / `sha256:9f2b9ddd0b94edde893a12c3f857d0cdf50eca9e281846db63dc03ba295290e5` |
| scene-5 | visual-scene-5 | composition-generated | layered Life/Runic Ward meter | composition-scene-5 / `sha256:3636e56035d47c8d34fd9409e3bf9a483c9459fd466bf156eb7a7dbe31158b2a` |
| scene-6 | visual-scene-6 | composition-generated | Atlas tower-to-fortress route | composition-scene-6 / `sha256:47bf089f4e7f904ff3ef562f40e97f6fb85e05f4f570f96fd670420b3cde61c5` |
| scene-7 | visual-scene-7 | composition-generated | mechanic quest matrix | composition-scene-7 / `sha256:b8b953c30a7df074b728bde22275e120a622dd07902beebf86727e8704549104` |
| scene-8 | visual-scene-8 | composition-generated | Atlas Masters selection abstraction | composition-scene-8 / `sha256:a3e2b03a28cae998d1f34bfe5fd336c4ed13929e3ac7b3172748f7edd0a6c65d` |
| scene-9 | visual-scene-9 | composition-generated | paired Ascendancy silhouettes | composition-scene-9 / `sha256:6cbddfb79d50744707f37e69b419405ad1f9ba86bf4f2e48d430cd0113e6ae30` |
| scene-10 | visual-scene-10 | composition-generated | editorial source-tier ladder | composition-scene-10 / `sha256:a956c71dae8dbe9146d1f096f7f52b864e0e7697ffaf0c319b3a3f0c559bbdb9` |
| scene-11 | visual-scene-11 | composition-generated | supported-conclusion matrix | composition-scene-11 / `sha256:8c1e2ef106f1439e96bb6e6de6bd68029109f73538e00082dd15f182aeae9179` |
| scene-12 | visual-scene-12 | composition-generated | official-source review boundary | composition-scene-12 / `sha256:d67b660612f380d6c78c76b6fed903649b9672db9066e9996f0d50df3c903b3e` |

## Validation evidence

| Gate | Command | Result | Evidence path |
|---|---|---|---|
| Lint | `npx hyperframes lint <candidate-root>` | Pass: 0 errors, 0 warnings | None |
| Runtime validation | `npx hyperframes validate <candidate-root>` | Pass: 0 errors, 0 runtime warnings; 35 inactive-element contrast notices retained as a warning | Representative snapshots |
| Layout inspection | `npx hyperframes inspect <candidate-root>` | Pass: 0 layout issues across 9 samples | None |
| Motion diagnostics | `npx hyperframes keyframes <candidate-root>` plus focused scene-6 shot | Pass: explicit three-pose route subject from 82.994s–91.854s | `render-package/previews/scene-6-motion.png` |
| Representative snapshots | `npx hyperframes snapshot <candidate-root> --at 0,12.906,34.425,52.878,67.882,77.469,87.056,97.085,110.135,127.319,154.251,184.118,202.507,208.8,208.96` | Pass: first, every scene midpoint, final-minus-hold, exact final visibly reviewed | `render-package/snapshots/` |

## Previews

- `scene-1-review`, snapshot, 12.906 seconds, `render-package/snapshots/frame-01-at-12.9s.png`
- `scene-2-review`, snapshot, 34.425 seconds, `render-package/snapshots/frame-02-at-34.4s.png`
- `scene-3-review`, snapshot, 52.878 seconds, `render-package/snapshots/frame-03-at-52.9s.png`
- `scene-4-review`, snapshot, 67.882 seconds, `render-package/snapshots/frame-04-at-67.9s.png`
- `scene-5-review`, snapshot, 77.469 seconds, `render-package/snapshots/frame-05-at-77.5s.png`
- `scene-6-review`, snapshot, 87.056 seconds, `render-package/snapshots/frame-06-at-87.1s.png`
- `scene-7-review`, snapshot, 97.085 seconds, `render-package/snapshots/frame-07-at-97.1s.png`
- `scene-8-review`, snapshot, 110.135 seconds, `render-package/snapshots/frame-08-at-110.1s.png`
- `scene-9-review`, snapshot, 127.319 seconds, `render-package/snapshots/frame-09-at-127.3s.png`
- `scene-10-review`, snapshot, 154.251 seconds, `render-package/snapshots/frame-10-at-154.3s.png`
- `scene-11-review`, snapshot, 184.118 seconds, `render-package/snapshots/frame-11-at-184.1s.png`
- `scene-12-review`, snapshot, 202.507 seconds, `render-package/snapshots/frame-12-at-202.5s.png`
- `final-minus-hold`, snapshot, 208.800 seconds, `render-package/snapshots/frame-13-at-208.8s.png`
- `exact-final`, snapshot, 208.960 seconds, `render-package/snapshots/frame-14-at-209.0s.png`

## Warnings and recovery

| Severity | Code | Subject | Message | Recovery |
|---|---|---|---|---|
| Warning | official-source-capture-recommended | editorial evidence | The approved storyboard and source review identify missing official page or patch-note capture for granular claims. | Human reviewer should capture and review official sources before final editorial lock. |
| Warning | contrast-sampler-inactive-elements | producer validation | Runtime validation reports 35 1:1 contrast notices on inactive future-scene headings; representative painted frames show the headings in high-contrast parchment on near-black. | Review the supplied contact sheets; regenerate only if a painted active frame fails readability review. |
| Warning | rights-review-recommended | source-derived composition | Attribution and materialization evidence do not imply legal clearance. | Human reviewer must disposition rights and attribution warnings. |
