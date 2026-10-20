# Section 6 retained verification — 2026-10-19

Task 6.4 verified (2026-10-19): user-authorized immutable execution adapter fixes nested successor media without changing approved bytes. Public preparer RED seven missing-factory failures and worker RED four failures → 11 passing boundary cases; actual guided two-render acceptance passed (2.0m), including retained sibling image/audio plus new child image, old member/output bytes, review/reapproval/reconciliation, decoded pixels and narration marker/silence timing. Root mixed-image and CSS/module/sibling-media real-render selection two passed (72.07s). Relevant regression 99 files / 569 passed / five opt-in skips; build, strict validation and diff passed. Durable reviewed evidence: openspec/changes/add-scene-image-intake/design-evidence/section-6/. Section 6 complete, 25/28 overall, Phase 4 4/7; user-selected handoff before 7.1. No Closed/Deferred transition; whole-change gate and setup/cleanup docs remain 7.1–7.3.

## Reproduce

- `npm test -- tests/27_scene-image-intake tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/16_video-render-package-skill tests/17_complete-local-render-runtime tests/19_fix-render-package-handoff-selection tests/23_repair-render-package-input-preparation --maxWorkers=2` → 99 files passed / 4 skipped; 569 tests passed / 5 opt-in skipped (74.79s).
- `env VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF=1 npm run test:e2e -- tests/27_scene-image-intake/image-guided-lifecycle.playwright.ts` → 1 passed (2.0m), default production startup, two real renders; `/tmp/scene-image-guided-proof-JXZIas/`.
- `env VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF=1 npm test -- tests/27_scene-image-intake/image-real-render.test.ts tests/27_scene-image-intake/render-package-execution-browser.test.ts --maxWorkers=2` → 2 passed (72.07s); `/tmp/scene-image-render-proof-fAu6DQ/` and `/tmp/scene-image-execution-browser-evidence-XD01iP/`. The small CSS/module probe explicitly uses `--low-memory-mode` screenshot capture; the root mixed and guided two-render proofs use the unchanged application default profile.
- `npm run build` → passed (`tsc --noEmit`).
- `openspec validate add-scene-image-intake --strict` and `git diff --check` → passed.

## Reviewed evidence

- `mixed-images-reviewed.png`: six decoded final-video scenes; oriented contain portrait, shared-image cover crop, distinct amber checkerboard, remaining graphics and canonical captions.
- `guided-successor-reviewed.png`: final successor from `/tmp/scene-image-guided-proof-JXZIas/`; preserved portrait in scene 1, newly attached RGB image in scene 2 and unchanged graphics/captions in scenes 3–6. Both source package members and previous video bytes were independently compared by the driver.
- `reconciliation-review.png`, `image-saved.png`: actual UI review distinguishes unchanged verified scenes from changed scene 2 and reports successful attachment. These are scrolled UI evidence, not full-page design captures.
- `before-execution.json`, `after-execution.json`: source-bound identities and transformed execution document hashes for both normal production attempts. The driver verifies temporary mirror cleanup before retaining these diagnostics.
- `execution-paths-frame.png` and `execution-paths.json`: actual nested-only entrypoint, child stylesheet background, sibling JPEG/audio and file-relative module chain. Green background, red portrait and magenta module marker independently asserted; decoded audio RMS asserted. Screenshot capture is explicit for this small probe; its earlier default beginframe stall is not claimed fixed.
- `successor-timing.json`: canonical scene spans. Root/guided tests independently decode and verify every narration marker plus later silence in each spoken span; source/speech/alignment are deterministic fixtures, not model/TTS or creative-output proof.
- `regression.log`, `build.log`, `guided-proof.log`, `visible-proof.log`: passing final checks; all image/project data was disposable and operator projects were unchanged. Full videos remain under the recorded `/tmp` directories; these compact durable images and diagnostics permit review after temporary files expire.

No Section 7 task is started or claimed complete. Hard process termination can retain attempt-local execution storage; documentation/recovery guidance is an explicit 7.1 owner. Formal full-suite and ledger closure remain 7.2–7.3.
