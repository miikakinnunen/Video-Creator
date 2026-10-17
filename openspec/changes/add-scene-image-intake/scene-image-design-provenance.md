# Scene image design provenance

Retrieved the accepted Open Design artifact via get_artifact on 2026-10-17.
Project: video-creator-guided-frontend
Entry: video-creator-prototype.html
Tool reported truncated: false.
Accepted source: openspec/changes/archive/2026-07-24-redesign-guided-frontend-workflow/open-design-handoff.md.

Task 4.2 design authoring/review run: 6ca3a778-c34b-4618-8c28-b42eec3c3a5a.
Status: failed before artifact generation (model_unavailable / model_not_supported). Error: configured gpt-6.1-sol is unsupported with the local ChatGPT account. A working Open Design agent/model must be selected or configured before retrying. No image design review/browser evidence exists yet; original artifacts remain unchanged. React translation must wait for retained critique/browser evidence.
Expected new entry: scene-image-intake.html (original prototype retained).

Retrieved files:
- implementation-review-final.md (5478 bytes)
- implementation-review.md (8882 bytes)
- video-creator.css (29162 bytes)
- video-creator-prototype.html (15259 bytes)
- video-creator.js (30891 bytes)
- DESIGN.md (24590 bytes)
- brief-preview.html (10076 bytes)

Daemon was unavailable; started through the recorded pnpm tools-dev lifecycle on port 7456. No runtime application dependency added.

## Model prerequisite diagnosed and repaired — 2026-10-17

Controlled read-only ephemeral requests used the same stored ChatGPT login, ignored user config, explicitly selected gpt-6.1-sol, and asked for exactly OK without tools/files. Node24's Codex CLI 0.145.0 failed with HTTP400/model_not_supported and could not parse the newer model cache (missing base_instructions). Node22's installed Codex CLI 0.163.0 succeeded and returned OK. This isolates the immediate failure to the older CLI path; it is not an account-wide rejection of the model.

Set Open Design's existing application setting agentCliEnv.codex.CODEX_BIN to /home/miika/.nvm/versions/node/v22.19.0/bin/codex through GET/PUT /api/app-config, preserving other settings. Previous CODEX_BIN was absent; rollback is removal of that one override. No model/login/global npm installation or Open Design source-code changes. Open Design list_agents now reports codex-cli 0.163.0 and includes gpt-6.1-sol in its discovered catalog.

Retried original image-design authoring/review with default configured model, frontend-design, existing project. Run: a976bfe3-9e64-4db6-a19e-2e626b7382ee. Status: started; real generation/critique/browser acceptance still pending. Do not treat executable detection or the minimal OK request as completed image-design evidence.

## Final accepted extension evidence

Retry a976bfe3-9e64-4db6-a19e-2e626b7382ee succeeded. Explicit get_artifact for scene-image-intake.html returned the complete bundle with truncated:false. Local copy under design-evidence/ retains original accepted design files, new entry/CSS/JS, design notes, documented local critique, reproducible browser runner, checks.json71/71, screenshots and synthetic fixtures. The installed design-review skill was a catalogue summary, so the review documents its local audit/correction method instead of claiming a full upstream review execution.

Production translation verified separately: tests/27_scene-image-intake/image-intent.playwright.ts forwards actual React API calls to disposable default production services;2 passed at1440×900 and390×844. Guarded save, all-three-stage stale approvals, explicit approval sequence and enabled native picker are verified. No image assignment fabricated. Production screenshots under design-evidence/production-*.png; desktop reviewed intent and narrow layout visually inspected. Prototype/browser validation does not close later actual upload/rights/preview/reconciliation/render proof.
