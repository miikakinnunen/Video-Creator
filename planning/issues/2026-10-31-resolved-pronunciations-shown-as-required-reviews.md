# Pronunciation review: separate required action from resolved expressions

Date: 2026-10-31
Project: Video Creator
Scope: Narration pronunciation presentation and its authoritative read contract.
This handoff documents the requested follow-up; it does not implement it.

## Issue 1: Already-resolved numeric expressions look like mandatory pronunciation reviews

Status: Unsolved

Description:
The Narration **Numeric pronunciation** panel renders listening, confirmation
and save controls for every parsed numeric expression. It does not distinguish
an occurrence whose existing recording already has an established reading from
one that actually requires human pronunciation review. Ordinary spelled-out
words such as **one** therefore look like workflow blockers even when the
backend already resolves them automatically.

The user encountered several such cards in the Story of Jesus project and
could not tell whether every occurrence had to be played and saved to proceed.
The current **Default preview**, **Draft**, **saved**, **stale** and **revoked**
labels describe editing/decision history; they do not communicate whether a
current pronunciation-review obligation exists. A saved override and a resolved
pronunciation are different concepts: an expression may resolve without any
saved decision.

Impact:
Users perform unnecessary listening and saves, accumulate redundant decisions,
and struggle to identify the actual blocker. Each unnecessary save also incurs
the existing integrity checks and readiness refresh. The panel undermines trust
by presenting already-understood wording as uncertainty. Conversely, simply
hiding all unsaved or single-candidate expressions could conceal real unresolved
historical audio or unavailable source prerequisites.

Evidence:
- A read-only inspection of `/mnt/e/Video_Projects/story-of-jesus` found saved
  existing-audio decisions for **One** in `script-timeline` (“One of his
  parables…”) and **one** in `script-grounded-conclusion` (“one person”,
  “one wrong”, “one burden”). No project data was changed by this inspection.
- Replaying the source audio snapshots recorded with those decisions through
  `resolveAcousticReferenceGroups`, with manual `authorities` removed, returned
  `status: resolved`, no issues, and `ONE` references in both affected segments.
  These cards were therefore not evidence that a manual choice was needed.
- [numeric-speech-service.ts](../../src/narration/numeric-speech-service.ts):
  `readState` maps every parsed expression into `NumericSpeechReadState.expressions`.
  The expression entries expose candidates, display context and mode bindings,
  but no explicit authoritative per-occurrence review-needed/resolved state.
  Top-level `readNumericSpeech.status: ready` means the read succeeded; it must
  not be interpreted as every expression being resolved.
- [numeric-speech-panel.tsx](../../src/frontend/numeric-speech-panel.tsx):
  `NumericSpeechPanel` maps all `ready.expressions` directly to
  `PronunciationForm`. The form displays `Default preview` when no applicable
  decision exists and offers existing-recording playback/confirmation/save.
- [numeric-acoustic-references.ts](../../src/timeline/numeric-acoustic-references.ts)
  already distinguishes compatible spoken counterparts/plans/current listening
  choices from `numeric-pronunciation-required`, semantic conflicts and stale
  authority. This is the resolution authority to reuse, not duplicate in React.
- Current tests cover mounted forms and operation guards, but do not establish
  that a mixed list presents only unresolved occurrences as mandatory reviews:
  [numeric-controls.test.tsx](../../tests/32_resolve-numeric-acoustic-references/numeric-controls.test.tsx),
  [numeric-operations.test.ts](../../tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts),
  [reference-groups.test.ts](../../tests/32_resolve-numeric-acoustic-references/reference-groups.test.ts).

Solution proposal:
1. Add an explicit, typed, source-bound **per-expression resolution/review
   projection** to the numeric read contract. Derive it on the server from the
   same current groups, policy, compatible speech-plan/counterpart/listening
   authority and typed failures used by production. Include a reason and the
   actual next action where needed. Choose the concrete discriminants before
   implementation; distinguish resolved, pronunciation review required, and
   source/semantic/stale/unsupported recovery without hiding any blocker.
2. Keep the projection purpose-aware. **New synthesis intent** describes how
   future generation should speak; its default or saved plan must not prove
   what an existing recording says. For existing audio, reuse validated
   authority. Do not infer resolution from a saved flag, a single candidate,
   the spelling of a particular word, or the absence of a decision document.
   In particular, digit-only `1`/`1` can still need review even though its
   candidate list is short; spelled-out **one** with compatible source evidence
   should resolve through the shared authority without an override.
3. Make **Needs your review** the primary section, with a count of genuinely
   unresolved occurrences and clear pending actions. Move resolved readings to
   a collapsed **Already resolved** section with selected wording/reason and
   optional editing controls. Users must not have to play or save those entries
   to continue. Keep decision history and revoke controls discoverable without
   turning them into new mandatory reviews.
4. Show unavailable source/preview prerequisites, stale decisions, unsupported
   expressions and semantic conflicts with their specific recovery. Do not
   label them resolved, silently omit them, or imply a listening checkbox can
   repair missing support or different numeric meaning. If resolution is
   loading or fails, show that state rather than “all reviews complete.”
5. After a successful save, refresh the authoritative projection and move the
   occurrence out of the pending queue when its pronunciation is resolved.
   Update counts and next-action guidance; retain any required explicit cached
   caption refresh/export/timeline operations. Revoke or source changes must
   reclassify the occurrence using remaining compatible authority. Revoking an
   unnecessary override must not manufacture a review when a counterpart still
   resolves the reading. Preserve current project/revision/obsolete-response
   guards and avoid adding further expensive repeated source-resolution work.
6. Carry the projection through the existing service/export/command/HTTP/client
   path and mounted Narration branches. Likely files:
   [numeric-speech-service.ts](../../src/narration/numeric-speech-service.ts),
   [numeric-speech-runtime.ts](../../src/narration/numeric-speech-runtime.ts),
   [numeric-acoustic-references.ts](../../src/timeline/numeric-acoustic-references.ts),
   [numeric-speech-contracts.ts](../../src/shared/numeric-speech-contracts.ts),
   [api-client.ts](../../src/frontend/api-client.ts), and
   [numeric-speech-panel.tsx](../../src/frontend/numeric-speech-panel.tsx).
   Keep numeric grammar and resolution policy on the server/shared authority;
   no frontend word allowlist or “hide one” exception.
7. Start behavioral changes with public failing tests. Verify a mixed read with
   automatically resolved **one** and unresolved digit-only **1989**: only the
   latter requires listening/save; the former remains optionally inspectable.
   Cover saved versus unsaved resolved states, current audio-bound plans,
   synthesis intent versus existing audio, repeated occurrences with distinct
   IDs, source/semantic failures, save/revoke/reload/restart and stale project
   responses. Verify the pending count and workflow blocker agree through real
   startup/HTTP/client and mounted desktop/narrow UI. Prove the change invokes
   no TTS/recognition and preserves source WAV/raw/script and history.

Acceptance criteria:
- Resolved **one** cards do not appear as mandatory reviews and require no
  manual save to advance.
- An unresolved historical occurrence remains an obvious pending action with
  its actual expression, source context and listening controls.
- Pending counts reflect current authority, not the number of parsed expressions
  or saved decisions. Required cached refreshes and independent unsafe-cut
  blockers remain distinct and visible.
- Resolved readings can still be inspected, changed for future synthesis, or
  reviewed/revoked where applicable; these optional actions are clearly labelled.
- No source data is rewritten and no confidence, timing or cut-safety checks
  are weakened to simplify the review queue.

Investigation side effects:
Only this issue file is created by the issue-handoff request. The Jesus project
was inspected read-only; the existing decisions were saved by the user earlier.
Earlier session implementation/probe changes remain separate existing workspace
work. Longer preview clips and slow save/readiness feedback were discussed
separately; changing their behavior is outside this issue's scope.
