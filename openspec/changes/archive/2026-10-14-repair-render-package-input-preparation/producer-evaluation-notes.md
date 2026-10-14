# Section 3 producer evaluation evidence

Task 3.4 completed on 2026-10-12. Four fresh producer agents independently
followed the updated repository skill and its universal cases. The parent
reviewed their browser contact sheets and independently checked the four final
packages through root-public validation, semantic hashing, member byte hashing,
complete file inventory, and fresh production producer inspection. All passed.
This proves producer capability; Section 4 still owns persisted restart,
selected-task import, realistic first-run/legacy smoke, and final closure gates.

## Fixtures and retained candidates

All fixtures are isolated under `/tmp`; no operator project was changed.
`tests/23_repair-render-package-input-preparation/helpers/producer-evaluation-projects.ts`
creates approved six-scene, 32-second projects through actual default services,
API/client routes, persistence, and explicit preparation. Source/search,
speech and alignment boundaries are deterministic synthetic fixtures. The
source image is a real browser PNG of an explicitly labelled synthetic local
memo, not an external source capture. No real TTS is claimed.

Every project below uses request `agent-handoff/tasks/source-7/request.json`,
candidate `producer-work/source-7/candidate`, and sealed output
`render-package/manifest.json` plus `render-package/report.md`.

| Case | Project root | Recorded requirements | Final package/version | Members |
|---|---|---|---|---|
| Typography only | `/tmp/video-creator-workspace-FJ2FmG/graphics-authoring-first-run` | Six pending typography requirements | `typography-only-source-7`, 2 | 48 |
| Generated diagram | `/tmp/video-creator-workspace-hSwNiK/graphics-authoring-first-run` | Six pending generated graphic requirements | `generated-diagram-source-7`, 1 | 50 |
| Source screenshot | `/tmp/video-creator-workspace-DU2Bzp/graphics-authoring-first-run` | None; six fulfilled source usages reused | `source-screenshot-source-7`, 1 | 34 |
| Mixed media | `/tmp/video-creator-workspace-6eyJq6/graphics-authoring-first-run` | Pending graphics 2–6; fulfilled scene 1 reused | `mixed-media-source-7`, 2 | 55 |

All four packages bind `durationMs: 32000`. Exact semantic hashes:

- Typography: `sha256:7ba221d2257b106c5b71e621439e05f53af644c286b915fac8de2e2a31de7db6`.
- Diagram: `sha256:2c26df2c5cf8168a77c6226e1ed02c0c612a1fd8a8815deb8c799955b0c2f556`.
- Screenshot: `sha256:a32c8280c30d4bc1a498af9b0c1cd32090fc025aae9772d8ab0aaaaa1470cb2e`.
- Mixed: `sha256:1aa076eb3f9e07fa1a445a4748402caedfb7c7fbede38a3c1ee091a80ae876f5`.

These temporary directories are retained for inspection but may not survive a
machine restart. This document records the durable results; command logs,
drafts, snapshots and detailed audit JSON remain with each temporary project.

## Actual producer and browser execution

Agents recorded only authorized pending graphics using the real launcher:

```bash
node /home/miika/GitHub/video_creator/scripts/render-package-visuals.mjs \
  --project <project-root> \
  --request agent-handoff/tasks/source-7/request.json \
  --operation record-composition \
  --declaration producer-work/source-7/declaration-<N>.json
```

They executed `--operation inspect` after recordings and immediately before
sealing, then used all six returned current identities. Typography and diagram
finished with ledger version 7, registry version 1; mixed finished with ledger
version 7, registry version 2. Screenshot inspection made no ledger/registry
changes. Every final inspection reported `visualReadiness: ready` and empty
`pendingGraphics`. Recording never rewrote a request, status or result.

Pinned installed HyperFrames version **0.7.26** executed real browser commands
using prefix `node /home/miika/GitHub/video_creator/node_modules/hyperframes/dist/cli.js`:

```bash
<prefix> lint <candidate> --json
<prefix> validate <candidate> --json
<prefix> inspect <candidate> --at <case-times> --json
<prefix> snapshot <candidate> --at <case-times> --no-end --describe false
```

Typography, screenshot and mixed snapshot invocations also used `--json`;
diagram used an explicit `--output` directory. Every lint passed with zero
errors and two disclosed track-density advisories.
Every validate passed with zero runtime or contrast failures; every inspect
passed with zero issues. Snapshot output contained actual PNGs:

- Typography: 10 frames at `0,0.35,2.5,7.5,13,19,24,29,31.95,32` seconds,
  plus contact sheets and a passing title keyframes shot strip (four samples
  from 0–2.5 seconds).
- Diagram: 12 frames at `0,0.3,0.7,1.4,2.5,7.5,13,19,24,29,31.7,32`
  seconds, plus contact sheets and keyframes proof. Parent review confirms
  Input → Process → Result reveal order, readable captions, all scene
  midpoints and the final state. The focused Process shot had unreliable
  painting; this diagnostic warning is disclosed rather than treated as
  proof. Real snapshots and motion inspection establish the ordered reveal.
- Screenshot and mixed: nine frames each at
  `0,2.5,7.5,13,19,24,29,31.9,32` seconds. Parent review confirms the exact
  synthetic source statement, attribution, readable captions and no clipping.

The diagram's initial lint caught a missing root `data-start`; the agent fixed
the candidate and reran successfully. Sandbox IPC/localhost restrictions were
handled by approved execution outside the sandbox. No product workaround was
introduced. Finalizer execution used the public repository helper, ultimately
`node --import tsx .codex/skills/video-render-package/scripts/finalize-manifest.ts
--project <project-root> --draft <draft> --output render-package/manifest.json`.

## Identity, lifecycle and preservation controls

All four cases passed public manifest structure and semantic hash checks,
complete member inventories and exact byte sizes/content hashes. Their 15
declared upstream input copies are byte-identical to current supplied inputs.
All six sealed identities match fresh production inspection in the parent
review (`node --import tsx /tmp/repair-render-package-parent-review.mts`, exit 0;
results `/tmp/repair-render-package-parent-review.json`).

All four finalizers passed unchanged rerun byte preservation, qualityReview-only
successor/hash-change controls, and invalid-successor rejection preserving the
previous valid manifest. Typography/mixed retained the valid successor as final
version 2. Diagram/screenshot ran successor controls in disposable copies and
preserved actual candidates at version 1. Invalid controls included review
timestamps beyond the timeline or caption bounds outside the frame.

Requests, task status/results, approvals, registry, editorial, narration,
caption, timing and registered source bytes were preserved. Authorized
composition recording changed only the visual ledger and its project
registration. Screenshot changed neither. The reused source PNG's raw hash in
both media cases is
`sha256:cbd3babcc300060066bbfa67667bef6795c9dfd0fdbe9f1a00cc3ce4dc4ac29a`.

The parent temporarily removed the screenshot case's registered source PNG,
called root-public `runRenderPackageVisualCommand` inspection, and restored the
file in `finally`. Result: `visual-producer-blocked`, six subject-specific
`missing-asset-file` issues with `restore-registered-asset`, and unchanged
candidate manifest. Evidence:
`producer-work/source-7/parent-missing-media-control.json`. This confirms that
missing media remains blocked rather than being substituted or acquired.

Detailed evidence relative to each case root:

- Typography: `producer-work/source-7/final-verification.json` and
  `render-package/snapshots/contact-sheet-1.jpg`.
- Diagram: `producer-work/source-7/evaluation-results.json` and
  `render-package/previews/contact-sheet-{1,2}.jpg`.
- Screenshot: `producer-work/source-7/audit-results.json`, command JSON,
  `input-preservation-after.json`, and `render-package/previews/contact-sheet.jpg`.
- Mixed: `producer-work/source-7/evaluation-results.json`,
  `lifecycle-results.json`, and `render-package/snapshots/contact-sheet.jpg`.

No package import, package approval, final video render or acquisition occurred
in these evaluations. Those application operations remain separately owned.

## Section verification and remaining obligations

Task 3.4's behavior portion used public RED tests for prepared-command/identity
refresh guidance and legacy explicit-preparation recovery: both failed before
implementation and both passed afterward. Documentation and evaluation
updates used contract review plus actual producer/browser/finalizer execution.

- `npm test -- tests/23_repair-render-package-input-preparation tests/05_agent-skill-handoff tests/16_video-render-package-skill tests/18_surface-production-workflow-and-quality tests/19_fix-render-package-handoff-selection`
  → 65 files / 293 tests passed, one opt-in test skipped. Approved execution
  outside the sandbox; log `/tmp/repair-render-package-section3-focused.log`.
- Focused guidance/handoff/selection/contracts → 25 files / 55 tests passed.
- Focused producer/finalizer → 12 files / 109 tests passed.
- `npm run build`, strict OpenSpec validation and `git diff --check` passed.

PIL-27/ICL-1, PIL-28/ICL-2 and PIL-29/ICL-3 remain **In progress**. Section 4
tasks 4.1–4.2 own persisted API/restart/command/finalizer/selected-task import
closure; task 4.3 owns the opt-in realistic first-run/legacy creative smoke;
task 4.4 owns final surface/configuration/ledger audits and full verification.
Section 3 completion is not phase or change completion.
