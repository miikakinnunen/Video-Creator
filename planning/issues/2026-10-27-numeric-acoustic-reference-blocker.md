# Issues — 2026-10-27

Project: Video Creator
Scope: Remaining acoustic-reference blocker discovered while applying
`reconcile-anchored-caption-spans`. This file records a proposed fix, not an
implemented or verified solution.

## Issue 1: Recognized digits block acoustic scene verification despite valid spoken-number correspondence

Status: Unsolved

Description:
The Story of Jesus script says “Luke describes him at **twelve years old**,”
while recognition represents the same number as **12**. Source reconciliation
accepts that reviewed numeric equivalence, and all six source sections now publish
captions successfully. Production pacing subsequently fails while preparing text
references for the independent acoustic boundary checker, before model inference.

Exact reported issue:

```text
unsafe-scene-boundary
Acoustic alignment needs supported English spoken-word references; unsupported reference “12” in segment script-timeline. Review unsupported numeric or lexical units. Review approved narration and word alignment.
```

The error is surfaced against `scene-1`. That does not establish that “12” occurs
at that scene's cut or that the cut is acoustically unsafe. The provider attaches
its first outgoing boundary to context-construction failures. The context builder
also validates groups across all narration segments before selecting bounded
windows around the actual boundaries, so a token outside a selected window can
block the operation.

The immediate cause is the effective-unit path: it derives an acoustic reference
from `unit.text`, which intentionally preserves the measured representation for
reviewed numeric bundles. `englishAcousticReference` only normalizes accents/case;
it leaves `12` unchanged. The subsequent letters/spaces/apostrophes validation
rejects it. By contrast, the legacy path already maps measured units back to
approved source tokens, which can provide “twelve.” A test covering only that
legacy path would miss this regression surface.

Impact:
- Source captions work, but Generate production timeline remains blocked.
- Package preparation propagates the same blocker; render preflight lacks a valid
  production timeline and current approved package.
- Correct number wording and usable narration can be rejected for a text-encoding
  limitation rather than an evaluated acoustic boundary problem.
- Editing the approved script, regenerating audio, dropping the number, or weakening
  acoustic thresholds should not be necessary to resolve this representation mismatch.

Evidence:
- [Current six-WAV acceptance report](../../openspec/changes/archive/2026-10-27-reconcile-anchored-caption-spans/evidence/phase-2-article-six-wav.json): source timing and exports succeed; all six sections reconcile/format into 98 cues; pacing/package preparation reject the unsupported acoustic reference. Original inputs unchanged; TTS calls zero.
- [Executed acceptance and blocker inventory](../../openspec/changes/archive/2026-10-27-reconcile-anchored-caption-spans/evidence/phase-2.md#task-43-article-repair-and-acceptance) and [final-code reprobe](../../openspec/changes/archive/2026-10-27-reconcile-anchored-caption-spans/evidence/phase-2.md#task-45-scope-correction).
- [Portable original recognition](../../tests/31_reconcile-anchored-caption-spans/fixtures/story-of-jesus-timeline.json) contains approved “twelve” and recognized “12”; no workstation audio is required to inspect this correspondence.
- `src/timeline/acoustic-reference.ts:4`: `englishAcousticReference` performs NFKD normalization, removes combining marks, and uppercases; it does not produce spoken-number references.
- `src/timeline/speech-edge-contexts.ts:29`: `createSpeechEdgeContexts` builds groups globally; lines 49–50 encode/validate effective-unit text before boundary cropping.
- `src/timeline/scene-acoustic-boundaries.ts:123`: `sceneSpeechEdgeReference` also uses effective-unit text, so expected-reference validation needs the same fix as request construction.
- `src/timeline/scene-acoustic-boundaries.ts:90,143`: evidence binds input identities and validates current context hashes and outgoing/incoming reference text.
- `src/timeline/scene-speech-edge-provider.ts`: constructs contexts before model/cache work, compares cached context hashes, and returns the first boundary's scene information on construction failure.
- Existing `tests/29_add-natural-scene-pauses/acoustic-reference.test.ts` verifies shared accented-name encoding and intentional rejection of `1935`/unsupported scripts. Preserve those safeguards unless a separately specified numeric policy justifies changing them.
- Existing `src/shared/speech-lexical-equivalence.ts` owns reviewed numeric/compound correspondence; avoid introducing a competing pronunciation grammar.

Solution proposal:
1. Begin with a failing public regression on the **algorithm-3 effective-unit
   path** using approved `twelve` and recognized `12`. Resolve the actual numeric
   correspondence into effective units, then exercise `createSpeechEdgeContexts`
   and `sceneSpeechEdgeReference`. Expected reference: `TWELVE`; raw recognition,
   captions, IDs, confidence and timing remain unchanged.
2. Implement one shared model-reference policy used by both context construction
   and expected-reference validation. For a validated numeric equivalence whose
   effective presentation is digits, obtain the already approved spoken wording
   from the corresponding approved range/source text. Inspect
   `EffectiveCaptionUnit.approvedRange`, `effectiveCaptionSupport`, and existing
   reviewed lexical mappings. Keep grouping indivisible and retain original
   measured word IDs/outer support; no synthetic per-word timestamps.
3. Keep this first fix narrow. Do not globally replace every digit string with a
   guessed pronunciation. Years, dates, decimals, money and other ambiguous forms
   may have multiple readings. Where supported correspondence does not establish
   a model-compatible spoken form, return explicit unsupported-reference recovery.
   Approved text that is itself only digits may still require a separately designed
   rule; do not silently assume all numeric expressions are now supported.
4. Confirm cache consistency. Context hashes already include encoded reference
   text, and validation recomputes both contexts and expected endpoint references.
   Ensure changed references invalidate incompatible cached evidence. Decide whether
   an explicit reference-policy identity/version must also be bound, coordinating
   with the sibling change's versioning design. Preserve historical artifacts;
   do not rewrite caches or evidence on read to manufacture compatibility.
5. Add coverage for identical request/expected references, supported multi-token
   number bundles, stale/tampered cached reference text, unchanged raw/caption/audio
   identities, legacy/current correction policies and replacement-span support.
   Preserve negative coverage for unsupported/ambiguous numeric forms and scripts,
   numeric-value differences, invented internal boundaries and unsafe PCM cuts.
   A fixture that calls only the legacy approved-text path is insufficient.
6. Run focused reference/provider/semantic/acoustic/pacing tests and then the
   required full suite/build. Re-run the six-WAV copy-only probe through source
   captions, pacing and package/render preparation. Record each actual status.
   Clearing the text rejection is not proof that the model will verify every cut:
   genuine acoustic-confidence, PCM or runtime blockers may become reachable next.

Secondary design consideration:
Global validation before crop selection makes one unsupported token block all
boundary contexts. Evaluate boundary-local validation and more accurate failure
attribution separately if useful; neither is required to implement the narrow
`twelve`/`12` reference fix. Never silently remove unsupported speech from a crop
that actually uses it. Keep unrelated refactors and threshold calibration out of
this repair.

Ownership and implementation boundaries:
- Existing owner: `improve-acoustic-boundary-recovery`, project PIL-45 and PIL-49.
  Its tasks 2.1 and 3.1 already cover reference-policy identity and one shared
  model-reference encoder for request/expected-reference/cache validation.
- [Project obligation](../integration-ledger.md#pil-45-acoustic-references-and-contextual-cut-evidence-must-share-versioned-authority).
- [Sibling tasks](../../openspec/changes/archive/2026-11-27-improve-acoustic-boundary-recovery/tasks.md).
- This handoff does not approve or implement that sibling change. If performed as
  a standalone repair, establish its OpenSpec scope/ownership explicitly rather
  than reopening the completed caption change silently.
- Estimated scope is small to moderate: local text-reference integration and
  regression/cache validation, with no new model expected. That is an assessment,
  not a guarantee that all subsequent real-project acoustic checks will pass.

Reproduction and investigation artifacts:
- Existing probe: `scripts/verify-anchored-caption-project.ts` copies its supplied
  source into a new `/tmp/anchored-real-project-*` root, preserves original inputs,
  prohibits TTS, and reports source/pacing/package/preflight outcomes.
- With configured runtime/model assets, use the original project as source for a
  fresh recognition run, or a retained diagnostic copy with reusable raw alignment
  for a cached retry. Follow the [probe instructions](../../tests/31_reconcile-anchored-caption-spans/fixtures/README.md#six-wav-acceptance-and-missing-articles).
- Last retained final diagnostic copy:
  `/tmp/anchored-real-project-iuLYoT/story-of-jesus`. Earlier source-bound raw-cache
  copy: `/tmp/anchored-real-project-LLHPUK/story-of-jesus`. These are temporary and
  may disappear; durable reports/fixtures above are the authoritative handoff.
- The original `/mnt/e/Video_Projects/story-of-jesus` was not modified. All six WAV
  hashes were rechecked unchanged. Temporary copies were intentionally retained;
  the earlier unintended probe listener was stopped and the probe now guards
  startup-factory import with NODE_ENV=test.
- No numeric-reference fix has been implemented or verified. The completed
  missing-a/an caption bundling repair is separate from this issue.
