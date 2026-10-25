# Script-word reconciliation — interface checkpoint proposal

Status: approved by the user with “it does” on 2026-10-24. This supersedes
the blanket substitution rejection only for the bounded family below.
Task 6.1 remains incomplete until implementation and actual acceptance pass.

## Scope and acceptance

Approved script wording supplies intended captions; measured recognition supplies
timing. Correct only an isolated one-to-one lexical substitution with a unique
complete monotonic correspondence and matching surrounding context. Require at
least two matching lexical tokens on each side within the same approved sentence;
the surrounding four-token context must identify one location in the segment.
Adjacent substitutions, missing/extra words, repeated ambiguous context,
phrase-only measurements and substitutions inside bundled multi-token measured
entries remain blocked. Do not correct numeric-value differences or negations
(`no`, `not`, `never`, `without`) through this rule. Existing numeric/compound
equivalence retains observed wording and indivisible timestamps.

This supplies intended caption text, not proof that the audio speaks that text.
Retain a visible correction warning for listening review. Never change audio,
approved editorial content, confidence, word/phrase IDs or measured endpoints.
PCM safety and all caption readability/scene-visibility checks remain mandatory.

## Pure boundary and persistence

Add a shared narration-owned pure resolver, conceptually:

```ts
reconcileScriptSpeechTiming({ timing, approvedSegments })
  // resolved: effective segments plus deterministic correction provenance
  // blocked: segment/word IDs, approved/observed text, measured times, recovery
```

It owns lexical correspondence and correction validation, without file, model
or provider dependencies. Share the existing bounded lexical-equivalence rules
through a common module rather than duplicate number parsing or make narration
depend on timeline orchestration. The strict scene matcher consumes the resolved
view; it does not acquire a permissive substitution fallback.

Preserve raw `SpeechTimingFile.segments`. Add an optional validated
`reconciliation` envelope to the existing timing document:

- `schemaVersion: 1`, `algorithmVersion: 1`;
- `rawTimingHash` excluding this envelope;
- `approvedTextHash` binding ordered segment IDs and current approved wording;
- ordered corrections with `segmentId`, `phraseId`, `wordId`, observed and
  approved text, original start/end and supporting context identities.

Resolve effective text by applying this envelope to a copy of raw segments.
Reconstruct affected effective phrase text consistently from effective words.
Include the envelope in meaningful timing identity and caption provenance.
Validate its raw/script binding, unique correspondence, IDs, text and endpoints
before consumption; stale or malformed corrections block. No timestamp or
confidence is synthesized. Legacy documents without an envelope remain readable;
reads never rewrite them or activate corrected exports.

## Explicit refresh and runtime ownership

Extend the existing source-caption generation service/typed command with an
optional `alignmentMode: "generate" | "reuse-current"`, retaining `generate`
as the existing default. `reuse-current` reads current verified raw alignment,
reconciles and formats source captions without invoking alignment or TTS. Missing
or stale raw alignment blocks; it does not silently fall back to a model call.
Normal fresh alignment also uses the same resolver before caption formatting.

The narration service owns explicit refresh: preserve raw timing/history before
writing the validated envelope and caption successors, recheck approval/audio
bindings and retain existing registration/failure handling. No writes occur in
readiness. Existing source-export changes stale paced outputs; a failed refresh
must not leave old pacing ready against changed source inputs. Default backend
and standalone readers consume the same validated effective view. Existing
Generate timeline requires current consistent source captions, then reuses the
view for scene matching and production captions. Legacy mismatched source
captions require the explicit cached refresh first, with actionable guidance.

Do not remap old production captions or overwrite approved package members.
No new screen, model, credential, environment variable or pause configuration.

## Proof and obligations

Public RED at narration timing/caption service boundaries must cover isolated
substitution, exact unchanged timing/raw data, provenance, source and paced
caption agreement, and all rejected families above. Include raw/script/envelope
tampering, approval/audio changes, reload, cached refresh with throwing model
dependencies, and publication failure/staleness. Keep tests under
`tests/29_add-natural-scene-pauses/` and build with `npm run build`.

ICL-1/PIL-39 owns unchanged timing/samples and safe boundaries; ICL-2/PIL-40
owns raw/effective/export identities, refresh failure and freshness;
ICL-3/PIL-41 owns default/typed-command recovery and warning reachability;
ICL-4/PIL-42 owns reported-project 0.9/1.0/1.2 previews and package preservation.
All remain In progress. Task 6.1 owns implementation and actual acceptance;
6.2 owns documentation; 6.3 owns final regression/audit/closure.

Upon approval, amend design Decision 2 and caption ownership, timeline and
narration delta scenarios, and the lexical proposal's substitution rejection
rule together before behavior edits. Preserve rejection outside this narrow
family and record approval in Phase 3 evidence.
