# Architecture: Improved Caption Phrase Grouping

## What This Slice Built

Caption generation now chooses readable groups across a complete narration segment instead of favoring whichever captions finish earliest. It prefers five or more words and at least one second on screen, while keeping natural short utterances valid and preserving existing timing, layout and reading-speed limits. The change runs through the existing subtitle workflow. On the disposable double-slit acceptance project, it reduced 200 cues to 115 and eliminated all 73 sub-one-second cues without changing source files or audio.

## Module Map

Paths below are relative to the repository root. Existing export, timeline, quality and package services remain consumers; this slice did not replace them.

| File | Responsibility |
|------|----------------|
| `src/narration/caption-formatter.ts` | Chooses complete cue groups, line breaks and display intervals; returns cues or structured issues without aligning audio or writing files. |
| `src/narration/narration-subtitle-service.ts` | Supplies explicit production grouping defaults through the existing timing operation; retains ownership of persistence, global timestamps and artifact registration. |
| `tests/28_improve-caption-phrase-grouping/caption-grouping.test.ts` | Checks grouping, comfortable display time, phrase IDs, natural and forced short cues, option validation and preservation of later words. |
| `tests/28_improve-caption-phrase-grouping/caption-quality-oracle.test.ts` | Independently enumerates small schedules to check feasibility and preferred choices; also checks dense-input performance. |
| `tests/28_improve-caption-phrase-grouping/production-grouping.test.ts` | Checks normal service defaults and older injected options against unchanged alignment, source text and WAV bytes. |
| `tests/28_improve-caption-phrase-grouping/assert-caption-successor.ts` | Checks that regenerated captions stale an earlier package while preserving its approval, exports and synthetic output history. |
| `tests/26_align-caption-quality-contracts/caption-display-allocation.test.ts` | Keeps existing synchronization and impossible-allocation regressions meaningful when adjacent phrases can share a cue. |
| `tests/26_align-caption-quality-contracts/fixtures/caption-shell-fixture.ts` | Supplies a genuinely impossible layout/timing case for the existing operator recovery tests. |
| `tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts` | Adds a grouping profile to the registered route/client smoke, covering exports, timeline, analyzer, recovery and package history with synthetic media. |
| `tests/26_align-caption-quality-contracts/verify-caption-media-copy.ts` | Compares saved captions with improved grouping and runs normal services on a disposable real-media copy; checks source/audio hashes and cleans up the copy. |
| `docs/narration-runtime.md` | Explains preferences, exceptions, local runtime setup and explicit regeneration of captions through a new rendered output. |

## How It Fits Together

The existing **Generate subtitle timing** control calls the narration service through the backend route. Production timing aligns verified audio; `formatCaptionCues` then chooses groups and display intervals using production preferences. It can combine adjacent transcription phrases within one segment and records all contributing `phraseIds`. The service adds each segment's original offset once. **Export subtitles** writes matching global timestamps to rich JSON, SRT and VTT; **Generate production timeline** binds those cues to scenes. Quality analysis reads the same clock. Changed caption/timeline identities make older packages stale.

Missing word timing or impossible layout/timing returns `failed` with formatter issues. Invalid preferences also return `failed`; missing audio or approval is blocked by existing services. Production formatting failures persist actionable blockers and preserve successful history and WAVs; missing a soft target alone never blocks readiness.

## Entry Points

- `src/narration/caption-formatter.ts :: formatCaptionCues` — start here for the public options, returned results and grouping policy; it is also exported from `src/index.ts`.
- `src/narration/narration-subtitle-service.ts :: createNarrationSubtitleService` — follow `generateSubtitleTiming` for production defaults, persistence and conversion to global timestamps.
- `tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts` — run with `--grouping` to see the existing startup, routes and downstream services exercised together.

## Key Decisions in Plain Language

- **What:** Five words and one second are preferences, with optional formatter inputs `preferredMinimumWords` and `preferredMinimumCueDurationSeconds`. **Why:** Short sentences and constrained segment tails must remain usable, including the existing 0.4-second minimum.
- **What:** Rank complete schedules by natural sentence/pause crossings, missing preferred words, missing preferred display time, cue count, clause breaks and distance from speech timing, in that order. **Why:** Readable grouping should win over an unnecessarily early finish without joining unrelated speech just to meet a word target.
- **What:** Keep every timing alternative that could improve the complete result and emit its scored intervals directly. **Why:** A good-looking early caption must not prevent later words from fitting; the documented implementation refinement discards a later prefix only when an earlier one has an equal or better ordered score and can support every continuation.
- **What:** Cross artificial phrase boundaries within a segment, retain ordered distinct phrase IDs and preserve all existing hard limits. **Why:** Transcription boundaries should not force flashes, while provenance, synchronization and audio boundaries remain trustworthy: 42 characters per line, two lines, 20 cps, 0.4–7 seconds, 40 ms gaps and the existing 300 ms/actual-silence policy.
- **What:** Apply changes only through explicit timing → export → timeline → successor package → render/reassess operations. **Why:** Existing approved history and videos must remain intact until an operator creates their replacements; no new route, UI setting, schema or quality threshold is needed.

## What This Slice Does NOT Own

- Speech generation, speaking speed, model selection or alignment algorithms — those remain in the existing narration runtime; normal timing generation can re-align unchanged WAVs.
- Semantic rewriting or combining narration segments — the formatter preserves aligned text, word order, timestamps and audio.
- Subtitle file serialization, scene allocation or publication policy — existing export, timeline and quality modules retain those responsibilities.
- Package authoring, approval or video rendering — those remain in the render-package and render workflows.
- Automatic repair of live projects or updates to already rendered videos — regeneration is an explicit operator action.
- Human playback review — real-media acceptance proves numeric constraints and service compatibility; its analyzer uses synthetic diagnostic assessment/layout context.

## How to Verify

From the repository root, the smallest service-chain check exercises registered timing/export/timeline routes, the caption analyzer, recovery and successor history using synthetic media:

```bash
node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts --grouping
```

For grouping, independent exhaustive checks and production defaults:

```bash
npm test -- tests/28_improve-caption-phrase-grouping
npm run build
```

For opt-in real-media acceptance, first complete the existing [runtime setup](../../../docs/narration-runtime.md), then supply a project with verified WAVs, current saved timing and matching baseline rich captions:

```bash
npm run verify:narration-runtime
node --import tsx tests/26_align-caption-quality-contracts/verify-caption-media-copy.ts --run --source-directory "/path/to/project"
```

The verifier writes only to a temporary copy. Missing prerequisites return an unexecuted unavailable result, not a pass. Saved-alignment comparison and normal re-alignment are reported separately.

The completed implementation's [final gate](evidence/phase-2.md#final-gate) records 1,527 passing tests, six existing opt-in skips, a passing build and strict OpenSpec validation. The separate [real-media report](evidence/caption-media-copy-report.json) records unchanged original files/audio, matching exports, a current timeline and zero diagnostic analyzer findings; it does not claim a rendered-video review.
