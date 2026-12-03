# Generated storyboard images — corrected Task 2.1 flow

Entry: [generated-storyboard-images.html](generated-storyboard-images.html). Namespaced sources: generated-storyboard-images.js, generated-storyboard-images.css and generated-storyboard-images-intake.js. Accepted DESIGN.md and older artifacts remain unchanged; no app or React repository edits were made.

## Corrected happy paths

- Fresh Storyboard: import, select or skip candidates, then open the existing approval review. It shows selected count. **Approve storyboard and apply selected images** saves approval and explicit selection together and automatically applies eligible candidates when the prior visual ledger is current. No second confirmation, reconciliation or attachment action is required.
- Already-approved version: **Confirm selected images** explicitly saves the new selection and automatically applies eligible images when the ledger is current. It does not create another Storyboard approval.
- Stale prior ledger: approval and selection are saved and remain visible. Images wait for explicit visual reconciliation. Saving visual review automatically resumes application; no Attach confirmed images button follows.
- Partial failure: **Retry failed images** filters to failed, confirmed, included, nonstale candidates. The failed scene title and identity appear beside Retry, with storage recovery guidance. Successful and manual assignments/framing are retained.
- Zero selected: approval is still saved and no image is applied. Import and page load alone never apply images.

## Preserved design and behavior

The accepted warm editorial palette, serif headings, type stacks, seven-stage navigation, scene cards, labels, centered Fit/Fill preview and manual Attach/Replace controls remain. Primary emphasis follows the current decision; manual edits retain their own explicit save action. Editorial approval stays separate from pending, applied, failed and skipped image states.

Fixed current-project handoff import has no path or generated-output file entry. Pasted artifact JSON remains a secondary editorial alternative. Empty, invalid-reference, missing-output and stale-result recovery remain. Pending candidates are included by default with accessible opt-out; manual scene-02 is protected. Source-capture and exact approved-asset constraints remain unchanged.

One prototype-wide banner states the synthetic simulation boundary; card origin labels simply say AI-generated. Local PNG/WebP workstation fixtures are reused. No real model execution, application approval or backend mutation is claimed. Explicit saves use the prototype's separate browser-local simulation key. Production must retain authoritative route approval/selection persistence, canAttach, version matching and reconciliation guards.

The companion JavaScript remains compatible with the existing standalone no-build HTML entry. The browser runner is TypeScript.

## Evidence

Run `node generated-storyboard-images-checks.ts` with Node 24 and installed agent-browser. See [critique](generated-storyboard-images-review.md), [browser evidence](generated-storyboard-images-browser-evidence.md) and [machine-readable results](generated-storyboard-images-evidence/results.json).
