## Context

`server.ts` currently calls timeline generation with `nonSpeech: []`. `timeline-allocation.ts` partitions each measured script-section WAV using storyboard duration weights, without consulting speech boundaries. The timing runtime deliberately reduces alignment to segment durations; captions are converted from global timestamps back to segment-local timestamps by cumulative raw audio duration. All of these assumptions must change together for pacing.

The reported double-slit package has 15 visual scenes, six section WAVs and zero explicit non-speech duration. Scenes 2–5 share `script-context.wav`. Scene 3 ends at 70.827 seconds inside a sentence; simply delaying the next audio element cannot fix this. Existing caption formatting allows cross-phrase grouping, bounded 300 ms display displacement, silence borrowing and 20 cps, all of which must remain valid.

Existing specs require proportional allocation, one global subtitle clock, measured media coverage, current approvals and immutable package execution. This change intentionally replaces proportional-only allocation; it does not weaken the other contracts. The already implemented `improve-caption-phrase-grouping` proposal is related work, not an unfinished blocking dependency. Do not alter its tasks or ledgers.

## Goals / Non-Goals

**Goals:** finish a thought before each scene change; ensure at least 1.0 seconds of silence including existing silence; reveal the incoming scene 0.4 seconds before its narration; make later duration changes a configuration edit plus deterministic regeneration; preserve source audio and current caption quality.

**Non-Goals:** change delivery within scenes, synthesize speech per scene, rewrite approved script/storyboard automatically, build a pause settings UI, alter animations within scenes, or repair a live project during implementation.

## Decisions

### 1. One typed policy and explicit regeneration

Add one exported production default `scenePauseSeconds: 1.0`, alongside `sceneVisualLeadInSeconds: 0.4` and a policy/algorithm version. Inject the same resolved policy through the normal runtime factory and timeline command. Default callers need no new arguments. An explicit typed command/service override is supported for tests and scripted tuning; record the effective policy in each successor, while normal readiness compares to the runtime-selected policy. No new environment variable or frontend settings screen is necessary. Reject nonfinite or nonpositive pause lengths and a negative/nonfinite visual lead-in with actionable configuration issues. Cap effective lead-in at half the actual boundary silence so short configured pauses still put the switch within silence.

Changing the default and restarting the backend must expose pacing staleness immediately, before generating a new timeline. The existing Generate timeline operation rebuilds the paced successor set, then current package preparation uses it. Existing TTS and source alignment remain reusable. Policy changes cannot silently alter an approved package or an existing render retry.

Alternative: a fixed extra second at every cut. Rejected because it doubles existing pauses and gives no guarantee of sentence-safe cuts.

### 2. Match scene narration to aligned speech, with weights as secondary targets

Extend the input reader to supply source phrase/word timings and approved per-scene narration with structural section links. Normalize and monotonically match scene narration against the approved section and current aligned text, retaining word/phrase IDs and tolerating only explicitly documented transcription normalization. Choose the completed sentence/thought associated with the scene boundary. Editorial weights are tie-breaking/proximity targets, not permission to jump to an unrelated sentence. Boundaries spanning two section audio files must be handled using the same policy. A multi-section scene has no pause at its internal section join unless the scene changes there.

Plan all boundaries together with strict order, nonempty narration coverage and exactly one incoming/outgoing scene assignment. Use measured phrase endpoints when word timing is absent only if they establish an unambiguous safe complete-thought boundary. If approved scene narration splits a sentence, the boundary may move to the nearest compatible complete-thought boundary while preserving scene order and semantic narration assignment; if that cannot be established, return scene/section IDs and guidance to review the storyboard narration or regenerate alignment. Never fall back to a mid-word cut or invent confidence. No arbitrary fixed search window is an acceptance criterion; document deterministic ranking and ambiguity checks in the implementation.

Alternative: nearest sentence to every independent proportional timestamp. Rejected because two scenes can choose the same sentence or the visual can stop matching its narration.

Alignment matching accepts bounded digit/English-number equivalence and explicit
reviewed compound spellings through an approved-token-to-measured-unit
correspondence, while script/storyboard agreement remains strict. Preserve all
original endpoints/IDs; an equivalent span cannot cross an approved scene or
sentence boundary or split a measured unit. Substitutions outside the approved bounded reconciliation contract still block
with observed/approved words, affected scene/section and measured identity/time.
The complete grammar, limits and ownership are in
[the approved lexical contract](lexical-matching-proposal.md). No general
similarity threshold, invented word timing or automatic source correction.

Word timestamps and phrase-container timestamps are independent measurements.
When measured words are available, use their endpoints for semantic boundaries
and validate their nonnegative, positive-duration, media-bounded order across the
entire segment, including phrase joins. Do not require words to fit within their
phrase container. Retain phrase validity/order, lexical coverage and provenance
checks; phrase-only timing still supplies endpoints when words are absent.
Do not shift, clamp or rewrite source timestamps. The acoustic planner must still
verify the full candidate gap against PCM. This clarification was approved during
task 6.1 after fresh alignment reproduced 0.06s/0.14s container drift.

### 3. Measure a usable silent interval, then top it up

Alignment proposes where a sentence ends; it is not proof of acoustic silence. For each candidate, inspect bounded PCM audio around the aligned boundary using a documented deterministic quiet threshold and minimum quiet run, protecting neighboring word ranges. Persist detector parameters and the selected sample indices. If alignment and quiet evidence conflict, block with an actionable pacing issue rather than cut a phoneme. Do not trim or compress existing source audio or background noise. Added samples are exact zero PCM in the source channel/sample-rate format.

Let existing usable silence between outgoing and incoming speech be G and configured target be P. Insert `max(0, P - G)` seconds, rounded up to sample frames. Preserve longer existing pauses. With P=1.0 and G=0.62, add approximately 0.38, not 1.0. For boundary silence [E, B], switch at `B - min(0.4, (B-E)/2)`. The default one-second gap gives 0.6 seconds on the outgoing visual and 0.4 on the incoming visual. No pause is introduced before the first or after the last scene. The behavior applies to scene changes only, including those across narration sections.

Explicit editorial non-speech intervals retain their full requested durations,
IDs, kinds and ordering. At an internal scene boundary, count those durations
alongside verified natural silence before adding any policy top-up. For example,
0.62 seconds of natural silence plus an explicit 0.5-second interval yields
1.12 seconds total, with no further automatic pause. Place them at the same
verified speech-safe source split; retain trailing editorial intervals exactly
without introducing an automatic trailing scene pause. Scene visibility keeps
the capped lead-in formula over the complete resulting inter-speech gap.
This clarification was approved during apply (Phase 2 evidence, Task 4.1).

### 4. Keep source and production clocks explicit

Introduce a versioned pacing plan owned by timeline generation. Bind it to source audio hashes, full speech-timing identity, storyboard/script approval, policy and algorithm versions. It contains ordered source ranges, inserted-silence intervals, source-to-production offsets, derived audio member identities, transition decisions and explicit scene visibility intervals. Source ranges preserve every original audio sample exactly once and in order. Existing natural silence stays inside source ranges; only inserted silence is new non-speech time. Thus total production duration equals sum of original measured durations plus explicit editorial intervals plus newly inserted policy top-ups, with no double counting. Do not label an entire natural gap as additional non-speech duration on top of a WAV that already contains it.

Materialize immutable PCM WAV chunks from those ranges and schedule them around inserted silence. Each chunk carries original segment ID/hash and source start/end sample frames, plus its own measured media identity. This avoids stitching or resynthesizing source speech and avoids renderer support for arbitrary source seek offsets. Chunk boundaries may split source silence, never speech. Production spoken/source spans and explicit inserted pause spans partition the clock. Scene visibility is a separate contiguous set: the outgoing scene owns the first part of the gap and the incoming scene owns its lead-in. Do not reuse a spoken span's end as the visual boundary.

Extend timeline schema, persistence, validation and package input DTOs deliberately; retain read compatibility for legacy timelines. Validate sample-level source coverage, derived byte identity, scene visibility coverage, monotonic time maps, exact once cue linkage, pause placement, final frame/sample/millisecond tolerances and no missing/doubled source audio. Consumers must not reconstruct offsets from sums of raw segment durations.

Alternative: mutate raw WAVs in place or merely extend HTML scene durations. Rejected because each corrupts source provenance or leaves speech/captions out of sync.

### 5. Rebuild captions from source timing through the common map

Keep source alignment and source-clock cue provenance immutable. Timeline generation prepares paced successor captions from current source timing, not from already shifted exports. Split candidate grouping at selected scene speech boundaries so a display cue cannot bridge an inserted pause. Reuse the existing formatter/readability policy on mapped speech with correct production media bounds and per-cue source provenance. Retiming must not stretch a cue across artificial silence, lose words or raise the 20 cps limit. Preserve permitted display slack at scene edges, but clear outgoing captions by the visual switch and do not display incoming captions before the incoming scene. If those constraints make the caption allocation infeasible, return the existing structured formatting recovery with scene context; preserve history and do not publish a ready pacing set.

Rich JSON, SRT, VTT, stage previews, package captions and the quality reader consume this same final global clock. Source caption generation/export remains a prerequisite and remains available for inspection; after successful pacing the active production exports are the mapped successors. Distinguish source formatting readiness from paced production readiness explicitly to avoid a cyclic timeline → captions → timeline dependency. Timeline input freshness binds source inputs, while timeline output binds the coordinated production caption identities. Any explicit source timing/export regeneration stales paced outputs; source export cannot overwrite production exports and leave an old timeline ready.

### 6. Publish one coordinated successor, then use normal package approval

Make the existing timeline generation boundary orchestrate source-input read, boundary plan, media staging/probing, mapped caption formatting/export, coverage validation and coordinated successor activation. It must work without a TTS provider/model invocation when source WAVs and alignment are current. Reuse cached current alignment instead of calling alignment again merely for pause changes.

Persist versioned staged files and a recoverable activation record so exceptions, registration failures, concurrent generation, changed source inputs and process restarts cannot expose a mixture of old timeline/new captions or the reverse. Recheck upstream identities before publication; history stays readable and stale inputs stay honestly stale. Idempotent identical requests reuse the successor or produce byte-equivalent mapped output without accumulating silence. Validate media before registration and clean only owned temporary artifacts.

Wire through `production-timeline-runtime`, backend startup, existing generate-timeline route, command, narration stage and workflow projection. Expose effective pause and stale/blocked recovery in the existing stage model, with normal UI outcome/reload coverage; no new screen. The next action after pacing is preparing a successor package, not rerunning TTS or exporting raw captions over the paced set.

Package preparation supplies explicit visual intervals, all paced audio chunks, silence/scheduling metadata and mapped captions. Update producer contract/guidance, inspect/finalize helpers and validation so authoring cannot collapse chunks back into continuous section WAVs or use old proportional visual timings. Import must verify composition placements against the pacing plan using the existing structured parsing/inspection boundary, not a producer self-declaration alone. Frozen packages retain copied bytes, approved timing and ordinary immutable approval/execution. Missing chunks, changed policy or mismatched audio/visual/caption clocks produce normal scoped recovery.

## Risks / Trade-offs

- Alignment punctuation or transcription differs from script → normalize conservatively, retain confidence/provenance, and block ambiguous boundaries with specific storyboard/alignment recovery.
- Quiet detection clips low-volume phonemes → guard aligned words, inspect real transition crops and block conflicting evidence; document/test threshold choices.
- Captions borrow silence that is now a scene transition → regenerate boundary-aware groups and validate final serialized readability and visibility rather than blindly shifting endpoints.
- More immutable media files → content-address/reuse chunks and validate byte/hash inventory; avoid one full-video PCM allocation in memory.
- Partial multi-file activation → staged successor plus recoverable commit/rollback, concurrency/failure/restart regressions.
- Existing callers assume one segment/one file or raw cumulative offsets → audit timeline, narration stage, quality, producer and render adapters explicitly.

## Migration Plan

Existing source WAVs, alignment, source captions, legacy timeline/package history and successful renders remain readable without automatic rewrites. Mark legacy timelines as requiring explicit pacing regeneration for current default-policy production; keep historical approved render artifacts inspectable, and make retry semantics explicit through existing current-package gating. Generate paced timeline/captions/audio → prepare/author/import a successor render package → inspect/approve → render. Pause tuning repeats that sequence from timeline generation, reusing the same TTS and alignment. Rollback selects retained compatible historical artifacts explicitly; it never rewrites approved package bytes. Document the single policy edit, restart and regeneration sequence in narration/render-package docs.

## Open Questions

The 1.0-second target, 0.4-second incoming visual lead-in and global configuration
are agreed. Task 6.1 exposed a material acoustic/caption decision:
partially noisy nominal gaps and touching measured word ranges block the current
planner. The [acoustic amendment review](acoustic-amendment-review.md) records the
native-window evidence, proposed interface/task amendment and evidence-provider
decision. The subsequent [implementation contract](acoustic-implementation-contract.md)
is approved; current runtime rejection remains until the independently verified
mechanism and compatible caption allocation are implemented and integrated.
Detector thresholds and transcription matching cannot weaken sentence safety,
unchanged source speech or total-silence semantics. Listening acceptance uses a
disposable copy and compares 0.9, 1.0 and 1.2 seconds, retaining 1.0 as default
unless the user requests a different value.

### 7. Approved script-word reconciliation

The [approved reconciliation contract](script-word-reconciliation-proposal.md)
owns the narrow isolated one-to-one substitution rule, immutable raw timing,
validated versioned correction envelope, shared effective caption/pacing view,
explicit provider-free cached refresh and warning/freshness/history obligations.
It supersedes Decision 2 and the lexical proposal only within that family.
No numeric expansion, invented timing or audio repair is implied.

### 8. Independent acoustic boundary evidence — approved implementation contract

The user approved evaluating independent speech-edge verification with “sure go
with that” on 2026-10-24. Tasks 6.0a–d make that extension explicit within Phase 3,
Section 6; completed task IDs and original 6.1–6.3 acceptance remain intact.

The [concrete implementation contract](acoustic-implementation-contract.md)
records the evaluated model, native guarded selection rules, separate derived
caption endpoints, schema-2/algorithm-2 compatibility, subprocess and cache
ownership, dependency setup/failures and public proof required by 6.0b–d.
The native evaluation finds one proposed candidate at all 14 boundaries and
rejects 42 model controls. It does not establish production caption/listening/
render acceptance. The user approved the material provider/protocol/persistence
checkpoint with “Proceed with the implementation contract (Recommended)” on
2026-10-24. Current strict rejection remains until the new behavior is proven
and integrated.

Keep Decision 3's strict measured-gap path when its full PCM/word guards pass.
Only the independently corroborated refinement path may derive different edge
endpoints. It never rewrites raw recognition/audio or uses a longest-quiet-run
fallback. Keep existing source clocks and publication limits; apply display slack
to separately validated derived timing rather than hiding source displacement.
