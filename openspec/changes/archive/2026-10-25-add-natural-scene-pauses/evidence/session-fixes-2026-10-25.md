# Post-completion session fixes — 2026-10-25

## Status and scope

These changes were prompted by the Schrödinger explainer project after the original `add-natural-scene-pauses` final gate. They modify shared application code and tests. The two explicit name equivalences are targeted workarounds; spelling application, acoustic reference encoding and native-frame intersection are general pipeline fixes.

This is a post-completion supplement, not a new implementation phase or a claim that either follow-up proposal has been applied. The earlier [final gate](phase-3.md#final-gate) remains historical evidence for its earlier source snapshot. Session patches and tests are uncommitted. The current working tree has not passed a new full-suite/browser final gate; see [verification](#verification-and-limits). Completed tasks and previous closure records were not silently reopened or presented as proof of the new work.

## Why the changes were implemented

The operator generated narration, then requested subtitle timing. All six audio sections were generated and independently verified, but no subtitle timing was persisted. Reproducing the timing request exposed script/recognition mismatches: approved “Schrödinger” versus Whisper’s “Schrodinger”, then approved “Geiger counter” versus “jiger counter”.

The original generic correction rule needs two exact original words before and after an isolated substitution, in the same sentence. A name at sentence start cannot satisfy that preceding context. “Geiger” has only “counter” after it before the sentence ends. Consequently, the application rejected these corrections despite having the intended words in the approved script.

After subtitle export, timeline generation reached a different subsystem: independent acoustic verification of scene cuts. That subsystem rejected the corrected accented name, then revealed a missing model and a source-join model-frame overrun. After those issues were addressed, the real project still failed the unchanged acoustic confidence checks around the name. Caption correction does not establish a safe audio cut.

## Caption matching and approved wording

### Reviewed name equivalents

**Code:** [speech-lexical-equivalence.ts](../../../../src/shared/speech-lexical-equivalence.ts).

Added bidirectional reviewed equivalences for `schrödinger`/`schrodinger` and the complete two-word expression `geiger counter`/`jiger counter`. Instrument matching requires the full name, retains sentence/scene grouping constraints and does not permit an arbitrary isolated `jiger` substitution. Other unknown substitutions still use the existing strict contextual correction rule. No general accent-insensitive lexical comparison was introduced.

**Purpose:** unblock these observed recognition variants without removing ambiguity, numeric, negation or timing safeguards. These aliases affect every project using these expressions, but they are name-specific workarounds rather than the proposed general sentence-edge policy.

### Accepted equivalents must still select script spelling

**Code:** [script-word-reconciliation.ts](../../../../src/narration/script-word-reconciliation.ts).

The first workaround made the matcher accept those forms as equivalent. That exposed a second issue: the resolver immediately exited on “matched”, leaving Whisper’s spelling in the displayed caption. The resolver now examines accepted correspondence groups and applies the approved token spelling to compatible one-to-one nonnumeric words, including accepted equivalents. The common correction helper records original and approved text, phrase/word IDs, measured endpoints and context identities, preserving original punctuation.

Raw `SpeechTimingFile.segments`, source WAVs, measured confidence and timestamps remain unchanged. Corrected effective phrases are rebuilt from effective words. Numeric and compound equivalences with different token counts retain their existing measured representation and indivisible timing. Correction provenance still uses the existing algorithm version 1; version-2 semantics and migration are future proposal work. Existing mismatching envelopes can require explicit refresh; no automatic legacy migration was added.

**Observed project result:** subtitle generation saved 105 cues for six sections. After the spelling fix, captions contained three instances of “Schrödinger” and one “Geiger”, with no “Schrodinger” or “jiger”. Listening warnings remain because corrected caption text does not prove what was actually spoken.

**Tests:** [script-word-reconciliation.test.ts](../../../../tests/29_add-natural-scene-pauses/script-word-reconciliation.test.ts) covers corrected spelling, immutable recognition, measured times, reload/provenance, rejection of an unrelated name, and rejection of instrument matching without the complete expression.

## Acoustic reference compatibility

**Code:** [acoustic-reference.ts](../../../../src/timeline/acoustic-reference.ts), [speech-edge-contexts.ts](../../../../src/timeline/speech-edge-contexts.ts), [scene-acoustic-boundaries.ts](../../../../src/timeline/scene-acoustic-boundaries.ts).

The configured English acoustic model accepts uppercase English letters, spaces and supported apostrophes. Passing approved “Schrödinger” directly produced “SCHRÖDINGER”, which its validation rejected. The shared encoder now performs `NFKD` decomposition, removes combining marks and uppercases the model reference. Thus both composed and decomposed forms of the name produce `SCHRODINGER` for acoustic processing.

The same encoder is used when constructing contexts and validating expected evidence references. Approved script and caption spelling remain intact. Remaining unsupported reference units are rejected with their reference text and source segment, instead of the previous generic unsupported-English message. This is model-input normalization, not a new pronunciation model, supported-language expansion or global caption replacement rule. Confidence, candidate uniqueness and PCM speech guards are unchanged.

**Tests:** [acoustic-reference.test.ts](../../../../tests/29_add-natural-scene-pauses/acoustic-reference.test.ts) covers composed/decomposed accents, shared context/expected references, immutable input identities and explicit rejection of literal digit and unsupported-script references.

## Acoustic model frames at native source joins

**Code:** [acoustic_boundary_worker.py](../../../../scripts/acoustic_boundary_worker.py), `bound_source_interval` and its use when emitting edge-word support.

The independent model processes concatenated context crops. Its 25 ms analysis window can straddle two source sections. In the reported attempt, the incoming word “THERE” received a section-relative start near minus 0.013333 seconds. Evidence validation correctly rejected that negative local range, even though the discrepancy arose at a model frame spanning the section join.

The worker now intersects inferred acoustic support with its owning section’s native duration when the overrun is within one 25 ms analysis window, allowing a 0.0000001-second floating-point tolerance. It rejects nonfinite input, nonpositive source duration, larger overruns and empty/reversed support. Interior intervals remain unchanged. This changes independently inferred acoustic support only; it does not clamp raw Whisper measurements, stretch audio, alter source sample ownership or lower confidence thresholds.

The current output records the intersected support. Retaining both original inferred support and the adjustment as separately versioned evidence is planned in the acoustic follow-up proposal, not implemented by this patch.

**Tests:** [test_acoustic_source_bounds.py](../../../../tests/29_add-natural-scene-pauses/test_acoustic_source_bounds.py) covers unchanged interior intervals, the observed start overrun, a small end overrun, and rejection of excessive/nonfinite/empty/reversed intervals.

## Local setup change and its effect on tests

The pinned optional acoustic model was missing from the workstation cache. The existing `scripts/setup_acoustic_alignment.py` installed it with all four hashes verified against `runtime/narration/runtime-manifest.json`. Installation is a local environment change, not a new repository dependency or project asset. The existing setup instructions remain in [narration-runtime.md](../../../../docs/narration-runtime.md#independent-acoustic-scene-edges); ordinary generation still performs no download.

The installed model changed a test fixture’s execution path. An unsafe-gap request previously failed quickly when the model was absent; with the cache present, it performed real inference on synthetic fixture audio before returning the expected blocked stage. A disposable comparison measured 3,121 ms with the installed model and 70 ms with an explicitly missing model directory. The mounted UI assertion’s default one-second wait expired before the actual response. Test isolation from host model caches remains follow-up work.

## Test timeout adjustments

The operator explicitly requested increasing the affected test limits and rerunning only the three files. Assertions and expected product outcomes were retained.

| File | Change | Reason |
|---|---|---|
| [caption-failure-shell-integration.test.tsx](../../../../tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx) | Final timeline-to-package UI wait: 1 to 10 seconds; enclosing test: 20 to 30 seconds | Allow asynchronous timeline/media work before observing final guidance. |
| [pacing-shell.test.tsx](../../../../tests/29_add-natural-scene-pauses/pacing-shell.test.tsx) | Blocked-state and retry-response waits: 1 to 10 seconds; affected recovery test: 20 to 30 seconds | Permit configured acoustic inference before observing the blocked stage and retry completion. |
| [pacing-media.test.ts](../../../../tests/29_add-natural-scene-pauses/pacing-media.test.ts) | Parameterized real-probing/materialization cases: default 5 to 15 seconds | Allow real FFprobe/media work for mono/stereo sample-rate variants. |

These are test execution budgets, not application latency requirements or changes to runtime worker timeouts. The earlier media timeout and another UI failure passed on an unchanged isolated rerun; their original full-suite failures remain part of the record.

## Verification and limits

The exact recorded checks and outcomes are:

| Check | Outcome and scope |
|---|---|
| `npx vitest run tests/29_add-natural-scene-pauses/script-word-reconciliation.test.ts tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts tests/29_add-natural-scene-pauses/reconciliation-runtime.test.ts` | 51 passed across three files after the caption replacement fix. |
| `npx vitest run tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts` | 46 passed across three files after acoustic reference encoding. |
| `runtime/narration/.venv/bin/python -m unittest discover -s tests/29_add-natural-scene-pauses -p test_acoustic_source_bounds.py` | Four passed, including during the later verification run. These tests are separate from Vitest. |
| `npm test -- --maxWorkers=2` | Failed before timeout adjustments: 354 files passed, three failed, five skipped; 1,797 tests passed, three failed, six skipped; 273.68 seconds. |
| `npx vitest run --maxWorkers=1 tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx tests/29_add-natural-scene-pauses/pacing-media.test.ts tests/29_add-natural-scene-pauses/pacing-shell.test.tsx` before adjustment | 13 passed, one failed. The media and caption-recovery files passed unchanged; pacing-shell’s one-second blocked-state wait failed again. |
| Same three-file command after explicit timeout adjustments | All 14 tests passed in 28.77 seconds. No full-suite rerun followed: the operator explicitly excluded it. |
| `npm run build` | Passed after the failed full suite, before the later timeout-only test edits. |
| `npm run test:e2e` | Seven passed, two failed, one opt-in skipped. Both failures were image-intent reapproval/picker availability at desktop and narrow widths. They occurred before file upload; upload itself was not established broken. Cause and baseline attribution remain unresolved. No browser rerun followed the timeout edits. |
| `runtime/narration/.venv/bin/python scripts/verify_narration_runtime.py --json` | Offline source narration runtime usable, no issues. Optional acoustic model separately verified against all four pinned hashes. |
| Strict validation of `add-natural-scene-pauses` and the two follow-up changes; `git diff --check` | Passed in the verification run. Documentation edits have their own later checks. |

The default full suite’s six opt-in render/sample/creative skips and the browser suite’s opt-in real-render lifecycle skip were not run or claimed passed. Image-intent failures have not been shown to originate in the caption/acoustic patches. Passing the 14 adjusted tests does not supersede the earlier failed whole-suite/browser result.

Supplementary raw logs were captured under `/tmp/video-creator-session-final-gate-20261025/` and `/tmp/video-creator-affected-timeout-tests.log`. This note retains the meaningful commands, outcomes, diagnosis and limits independently of those temporary files. Browser screenshots generated in the repository were moved to the temporary verification directory; preexisting development-server files were preserved.

## Remaining work and ownership

- [improve-caption-boundary-reconciliation](../../improve-caption-boundary-reconciliation/proposal.md) owns general one-sided sentence-edge context, reduced reliance on explicit names, version-aware reconciliation and explicit cached-refresh reachability. Its tasks remain unchecked. The existing generic two-before/two-after requirement is still in effect outside reviewed equivalences.
- [improve-acoustic-boundary-recovery](../../2026-11-27-improve-acoustic-boundary-recovery/proposal.md) owns model-reference/evidence versioning, calibrated boundary support, explicit operator review and actionable deduplicated recovery. Its tasks remain unchecked. In particular, the actual project’s low-confidence “Schrödinger” boundary still blocks timeline generation.
- The two image-intent browser failures remain an unresolved verification finding. They are not proof that uploading an already-approved scene image is broken, and no new fix or owner was fabricated as part of documenting this session.

Neither the session patches nor the timeout edits implement the proposed general sentence-edge rule, lower acoustic confidence thresholds, add a manual cut-review workflow or establish a new fully passing OpenSpec final gate.
