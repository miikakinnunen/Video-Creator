# Phase 4 render-path decision — 2026-10-19

Status: user-authorized execution adapter implemented and verified; Section 6 complete, handoff written before Section 7.
Progress: 25/28 overall, Phase 4 4/7. Section 7 has not started.

## Verified problem

The guided lifecycle driver starts with a real materialized/imported/approved/rendered project, changes scene 2 from graphic to image through the actual UI, explicitly reapproves Research/Script/Storyboard, reconciles unchanged assignments, attaches the image, then creates/imports/approves/renders a successor. Its state and historical byte-preservation checks pass. Inspecting the decoded successor video exposed a missing image despite a valid manifest and successful technical render.

The successor entrypoint is `render-package/<task-id>/index.html`. Its image is under the same task directory and uses an entrypoint-relative `media/<asset>.png` reference. Production launches HyperFrames 0.7.26 with the package root as cwd and `--composition <task-id>/index.html`. The new image fails to load; a retained older image can accidentally load from the old root media directory. Narration with unchanged fixture bytes can mask the same path problem. Declarations and exit status alone cannot prove visible use.

Changing cwd to the entrypoint directory makes the guided image appear. However, a separate browser check of a valid package-contained `../shared/panels.png` reference fails under that narrowed server root. The provisional cwd change and its command-shape test were removed rather than treating a partial fix as closure. Existing renderer command behavior is restored. The independently verified production upstream-reader fix (nonmutating registry inspection for concurrent preflight reads) is retained.

## Evidence

- Base full render: `env VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF=1 npm test -- tests/27_scene-image-intake/image-real-render.test.ts --maxWorkers=2` → one passed, 73.82s; `/tmp/scene-image-task62-render-reviewed.log`; `/tmp/scene-image-render-proof-exCAu0/`. Six decoded frames and independent orientation/contain/cover/checkerboard pixels plus canonical synthetic PCM marker/silence intervals passed and were inspected.
- Original guided run: `/tmp/scene-image-task64-browser-complete.log` → one passed, 2.1m, but its decoded scene 2 was blank/alt text. `/tmp/scene-image-guided-proof-b7cgyI/decoded-contact-sheet.png` was inspected. A visible-pixel assertion was subsequently added to the driver; the earlier passing result is explicitly insufficient.
- Provisional cwd-change run: `env VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF=1 ./node_modules/.bin/playwright test tests/27_scene-image-intake/image-guided-lifecycle.playwright.ts` → one passed, 2.2m including decoded scene-2 pixel assertion; `/tmp/scene-image-task64-browser-verified.log`, `/tmp/scene-image-guided-proof-BQIvyf/`. Scene 2 was inspected and shows the correct RGB image and caption. This run does not validate the removed provisional implementation.
- Parent-reference check: `node node_modules/hyperframes/dist/cli.js validate /tmp/scene-image-nested-path-check-e4Okny/nested --json` → nonzero, 404 loading `shared/panels.png`; `/tmp/scene-image-nested-parent-reference-final.json`. Correcting the initial diagnostic's missing root `data-start` left only the parent-path guard and the same independent 404 failure. Fixture retained under `/tmp/scene-image-nested-path-check-e4Okny/`.
- Provisional-code regression: 493 passed / one failed / four opt-in skipped, 105.36s; `/tmp/scene-image-section6-regression.log`. Failure was the existing production-runtime assertion requiring package-root cwd and nested composition argument. It was not weakened. The provisional change was removed pending the decision.
- Earlier regression with only the retained upstream-reader fix: 491 passed / four opt-in skipped; `/tmp/scene-image-task62-regression.log`. Task 6.3 added two passing recovery tests afterward, plus 43 existing interruption/limits/stale/containment scenarios. See task notes for exact commands.

## Historical proposal — subsequently authorized and implemented

Recommend extending design decision 6 and task 6.4 with an explicit renderer-owned execution adapter:

`prepareApprovedPackageExecution({ approvedPackage, attemptWorkspace }) -> { executionRoot, entrypoint, sourceIdentity, diagnostics }`

- Consume only the already validated approved package and its exhaustive member inventory.
- Preserve the approved manifest and every package member byte. Keep package/current-input checks authoritative before launch.
- Own an attempt-local execution view that preserves entrypoint-relative local references, including child media and package-contained parent/sibling references, under one contained serving root. Decide and test the exact HyperFrames-compatible lowering before committing its interface; do not merely change cwd or rewrite the approved HTML in place.
- Record source package identity and any execution transformation in attempt diagnostics. Attempt workspace ownership includes cleanup/recovery; no producer or registry mutation authority is added.
- Require public RED/GREEN for root and nested entrypoints, child and sibling image/audio references, containment and prior-output preservation, then rerun the actual guided browser/final-video proof. Keep decoded pixel assertions.

Alternative: explicitly constrain new producer output to task-specific HTML filenames at the package root and add typed readiness recovery for unsupported nested layouts. This narrows the currently accepted package contract and needs an explicit compatibility/migration decision; silently changing the fixture layout is insufficient.

This was the decision point before the user authorized implementation. The execution-adapter approach was selected and the design/spec amendment is now implemented; the alternative was not selected. ICL-3/PIL-34 owns this blocking render obligation in task 6.4. ICL-2/PIL-33 retains the whole guided acceptance owner. Final documentation, full-suite/build and closure remain tasks 7.1–7.3.

## Historical pre-implementation pause verification

After removing the provisional cwd implementation and its speculative command-shape test, the existing runtime/command tests plus retained image lifecycle/recovery/upstream tests pass: five files / 10 tests, 7.93s, `/tmp/scene-image-decision-pause-tests.log`. Exact command: `npm test -- tests/27_scene-image-intake/image-full-lifecycle.test.ts tests/27_scene-image-intake/image-lifecycle-recovery.test.ts tests/17_complete-local-render-runtime/production-render-runtime.test.ts tests/17_complete-local-render-runtime/production-render-tool-adapters.test.ts tests/17_complete-local-render-runtime/production-render-package-upstream-reader.test.ts --maxWorkers=2` outside sandbox. `npm run build` passed (`/tmp/scene-image-decision-pause-build.log`); strict OpenSpec validation and diff checks passed. The opt-in guided pixel assertion remains an intentionally unclosed acceptance case under the restored renderer. No full Phase 4 or final gate is claimed.

## Authorized implementation scope

The user authorized choosing and implementing the best solution, completing Section 6, then writing a mid-phase handoff without starting Section 7. The selected seam is an injected renderer-owned package execution preparer, constructed at production startup. It consumes the revalidated approved execution input/member inventory and attempt workspace, returns cwd/entrypoint plus cleanup, and records source identity and execution transformations in an attempt-local diagnostic sidecar. Source package and metadata remain immutable. Static HTML/sub-composition, inline CSS and module references are lowered against their original member paths into the copied package serving root; external CSS/module files retain their file-relative semantics. File containment, exact source hashes/sizes and exclusive workspace ownership are verified. Failure uses the existing hyperframes-render-failed issue with precise restore/review/retry guidance; no package, approval, registry or timing schema changes. Pinned parser dependencies and their install guidance are owned by 7.1/PIL-35. Browser evidence must include child and sibling image/audio paths, plus the full guided successor render.

## Final verified resolution and handoff

Task 6.4 verified (2026-10-19): user-authorized immutable execution adapter fixes nested successor media without changing approved bytes. Public preparer RED seven missing-factory failures and worker RED four failures → 11 passing boundary cases; actual guided two-render acceptance passed (2.0m), including retained sibling image/audio plus new child image, old member/output bytes, review/reapproval/reconciliation, decoded pixels and narration marker/silence timing. Root mixed-image and CSS/module/sibling-media real-render selection two passed (72.07s). Relevant regression 99 files / 569 passed / five opt-in skips; build, strict validation and diff passed. Durable reviewed evidence: openspec/changes/add-scene-image-intake/design-evidence/section-6/. Section 6 complete, 25/28 overall, Phase 4 4/7; user-selected handoff before 7.1. No Closed/Deferred transition; whole-change gate and setup/cleanup docs remain 7.1–7.3.

- `npm test -- tests/27_scene-image-intake tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/16_video-render-package-skill tests/17_complete-local-render-runtime tests/19_fix-render-package-handoff-selection tests/23_repair-render-package-input-preparation --maxWorkers=2` → 99 files passed / 4 skipped; 569 tests passed / 5 opt-in skipped (74.79s).
- `env VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF=1 npm run test:e2e -- tests/27_scene-image-intake/image-guided-lifecycle.playwright.ts` → 1 passed (2.0m), default production startup, two real renders; `/tmp/scene-image-guided-proof-JXZIas/`.
- `env VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF=1 npm test -- tests/27_scene-image-intake/image-real-render.test.ts tests/27_scene-image-intake/render-package-execution-browser.test.ts --maxWorkers=2` → 2 passed (72.07s); `/tmp/scene-image-render-proof-fAu6DQ/` and `/tmp/scene-image-execution-browser-evidence-XD01iP/`. The small CSS/module probe explicitly uses `--low-memory-mode` screenshot capture; the root mixed and guided two-render proofs use the unchanged application default profile.
- `npm run build` → passed (`tsc --noEmit`).
- `openspec validate add-scene-image-intake --strict` and `git diff --check` → passed.

The approved source package remains immutable. Default production startup constructs the preparer, performs post-preparation authority checks and cleans only its owned execution view; source-bound diagnostic evidence remains. The standalone CSS/module probe uses screenshot capture after a default beginframe readiness stall. The normal guided and root-image renders use the application default profile and pass. Setup and hard-termination retained-attempt cleanup documentation remains Section 7.1; full-suite and formal closure remain 7.2–7.3. Resume from MID-PHASE-HANDOFF:4 in tasks.md.
