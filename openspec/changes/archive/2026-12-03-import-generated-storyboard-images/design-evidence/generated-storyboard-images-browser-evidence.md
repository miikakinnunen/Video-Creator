# Generated storyboard images — corrected browser evidence

## Reproduce

Run `node generated-storyboard-images-checks.ts` with Node 24 from this project. The installed agent-browser CLI drives Chromium against the existing entry. All data is synthetic; no application repository is involved.

Exact timestamp and outcomes: [results.json](generated-storyboard-images-evidence/results.json). The corrected runner contains **65 checks** covering independent flows at **1440×900** and **390×844**, plus browser error inspection.

Final run: **65/65 passed**, with no browser runtime errors. Review/recovery screenshots were captured from this corrected version and visually inspected at both widths.

## Actual interactions and assertions

- Fixed-handoff import reveals pending candidates but applies none.
- Native checkbox clicks and keyboard Space support opt-out and reinclude.
- Already-approved version: one **Confirm selected images** action automatically applies eligible candidates without new approval or unnecessary reconciliation.
- Fresh version: approval review displays selected count; one **Approve storyboard and apply selected images** save records approval/selection and automatically applies without extra confirmation or attachment.
- Stale prior ledger: saved approval remains true while images stay unapplied; explicit visual-review save automatically resumes them.
- Zero selected: approval review displays zero; save stays enabled and records approval without applying images.
- Excluded scene remains unattached through the full flow.
- Partial failure names scene-05 and its title beside **Retry failed images**. Retry applies the failed remaining candidate only, preserving prior success and manual framing.
- Stale-result refresh does not apply or reuse authorization.
- Empty, invalid and missing outputs retain actionable guidance.
- Invalid pasted JSON can be corrected; secondary import stays editorial-only.
- Manual Fill is previewed and explicitly saved; ArrowLeft previews Fit; Cancel preserves saved Fill.
- Both viewports assert no horizontal overflow, one h1 with h2/h3 result structure, and a visible focus ring following actual Tab input.

State reads are assertions only. Decisions use real browser click/select/fill/press actions, not direct action-handler invocation.

## Review and recovery screenshots

| State | Desktop | Narrow |
|---|---|---|
| Combined approval review and selected count | [1440 review](generated-storyboard-images-evidence/1440-approval-review.png) | [390 review](generated-storyboard-images-evidence/390-approval-review.png) |
| Named failed scene beside retry | [1440 recovery](generated-storyboard-images-evidence/1440-partial.png) | [390 recovery](generated-storyboard-images-evidence/390-partial.png) |
| Automatically applied results | [1440 applied](generated-storyboard-images-evidence/1440-attached.png) | [390 applied](generated-storyboard-images-evidence/390-attached.png) |
| Editable manual framing | [1440 framing](generated-storyboard-images-evidence/1440-manual-fill.png) | [390 framing](generated-storyboard-images-evidence/390-manual-fill.png) |

These are real viewport captures intentionally scrolled to their review/recovery context. Review and recovery captures at both widths were visually inspected; they are not stitched images or substitutes for machine width assertions.

## Limitations

Evidence covers Chromium and synthetic responses, not authoritative production routes, real handoff validation, model generation or server persistence. The inherited manual upload pipeline was not exhaustively rerun; editable Fit/Fill and saved-manual preservation were. There is no missing browser capability for the requested correction scope.
