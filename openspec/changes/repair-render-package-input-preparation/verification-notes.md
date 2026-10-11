# Known full-suite test failures

Recorded: 2026-10-11.

The user explicitly instructed: "ignore the failures for now, but create a note about them within the openspec files". These three failures are an accepted temporary exception to the Phase 1 full-suite gate. Do not block further work solely on these known failures, disable the tests, or report the full suite as passing. Revisit this evidence during task 4.4's final verification and report whether the failures still occur.

All three failures are in existing tests that were neither created nor modified by this change. Their cause remains unknown; no clean-baseline comparison established whether the change triggered them.

| Existing test | Failure observed in the full suite |
| --- | --- |
| `tests/16_video-render-package-skill/finalize-manifest.test.ts` — `creates, reuses, versions, and preserves a structurally valid package` | Finalizer stdout was empty; parsing it failed with `Unexpected end of JSON input`. |
| Same file — `requires new producer drafts to declare structured quality-review evidence` | Expected stderr containing `Producer draft must include qualityReview`, but stderr was empty. |
| `tests/18_surface-production-workflow-and-quality/production-media-quality-analyzer.test.ts` — `captures ordered logs without a shell and enforces timeout and cancellation` | Child process reported exit code 0, but stdout/stderr were empty instead of `out`/`err`. |

Both complete runs reproduced the same failures:

- `npm test`: 1,013 passed, 3 failed, 2 skipped; 262 files passed, 2 failed, 2 skipped.
- `npm test -- --maxWorkers=2`: the same result.

The isolated diagnostic passed all 8 tests in the affected files:

```bash
npm test -- tests/16_video-render-package-skill/finalize-manifest.test.ts tests/18_surface-production-workflow-and-quality/production-media-quality-analyzer.test.ts --maxWorkers=2
```

The focused preparation/workflow/selection suite passed 240 tests, with one opt-in production smoke skipped. Every test added for this change passed. `npm run build`, strict OpenSpec validation, and `git diff --check` passed. No product-code change was made to accommodate the three failures.

Original full-suite logs were saved at `/tmp/repair-render-package-phase1-tests.log` and `/tmp/repair-render-package-phase1-tests-limited.log`. Those temporary files may not survive a later session; the observations above are the durable record.
