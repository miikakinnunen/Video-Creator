## Context

`composeNumericSpeechPlan` rejects unsupported candidates before it calls a provider. The current pronunciation form offers interpretations only for expressions the parser can interpret. The approved text is parsed again in current lexical correspondence and acoustic reference preparation. A TTS-only escape would therefore leave inconsistent expectations across the pipeline.

## Goals / Non-Goals

**Goals**

- Give operators two general recovery actions for rejected phrases through the existing Narration panel.
- Bind the approved text, submitted speech, recorded audio and original measured recognition so captions can retain approved wording.
- Keep explicit regeneration, genuine mismatch reporting and independent acoustic/timing verification in the normal workflow.

**Non-Goals**

- A phrase-splitting editor, global parser dictionary, editorial rewrite, provider/model replacement or override for unrelated caption, alignment or pacing failures.
- Applying these new synthesis decisions retrospectively. Existing recording review retains its current preview and listening requirements.

## Decisions

### Extend the existing source-bound pronunciation workflow

Add explicit new-synthesis decision variants to the current read/set/revoke contract and stored decision history. Identify the current approved project, script version/hash and approval, segment, exact candidate character range and text, and expected decision-document revision. Keep server-owned identities and current source rechecks. Preserve the existing variants and their wire and storage interpretation. The panel shows the source phrase in context, the three relevant states (unresolved, saved and stale or revoked as applicable), the exact proposed provider text, and the next explicit workflow action. A text preview works before audio exists. Existing recorded excerpts remain available only through the current evidence-backed preview paths. Reuse this flow and its command, HTTP and UI boundaries so an operator can reload, change, or revoke a decision with the same concurrency rules.

### Resolve eligible phrases without inventing their meaning

**Use wording as written** keeps the original characters in the provider request and records an explicit matching policy for that exact approved span. **Set spoken wording** records a bounded nonempty English spoken rendering of the span and leaves approved display wording intact. For a false grouping, recover independently identifiable ordered numeric constituents and lexical connectors where uniquely supported. Where full parsing fails, an equivalent rendering can still be established by bounded lexical identity after surface normalization or by independently validated complete constituent equivalence. For example, the date wording may change punctuation while retaining the same month and day. A proposed change of value, order, qualifier, sign, unit, date identity, digit sequence or negation is rejected. Genuine ambiguity with a supported interpretation stays in the existing interpretation flow. Unsupported semantic content with no safe equivalence or unchanged comparison remains an actionable edit/interpretation blocker. The backend owns eligibility and validation. Keep the current parser limits and avoid global exceptions for individual words or phrases.

### Use one plan from generation through publication

Extend the existing audio-bound plan and display-to-spoken map with the selected range, decision identity and effective spoken text. Use the same authority during lexical reconciliation, current caption refresh, and timeline/reference construction. Match observed speech to the expected spoken span using original measured words and unique context. Recognized digit notation can correspond to separately identifiable equivalent spoken numbers in a reviewed range. Uniqueness, original measured support, and full semantic comparison are required for that equivalence. Map the verified span back to exact approved display wording in rich JSON, SRT and VTT. If a replacement uses inseparable support, retain the original measured IDs and outer interval as a group. Keep raw recognition immutable and apply normal caption formatting limits. Production reference construction and evidence validation read the same approved/expected/observed relationship. Numeric or lexical mismatches, missing or ambiguous support, and acoustic cut failures retain their own diagnostics. A saved decision supplies expected speech, and independent measurements establish what was recorded and whether a cut is safe.

### Keep readiness and activation tied to the effective plan

Before audio exists, report current pronunciation blockers and the next action from the same plan preflight used by generation. Save/revoke updates readiness without invoking either model. A change to the effective plan for an already recorded segment requests explicit regeneration of that segment, preserving unrelated audio and historical artifacts. Activate only after a source/decision recheck with the existing atomic publication boundary. Reuse cached recognition only when its verified audio identity and applicable validation are current. Timing, caption and timeline/package freshness checks reject superseded plans and stale outputs. A failed operation leaves previous valid artifacts readable as history and reports the unmet current prerequisite.

## Risks / Trade-offs

- A literal decision can still lead to an engine misreading. Independently validate the observed phrase and report the expected wording, recognized words and bounded original audio where current support permits playback.
- An aggressive fallback could hide a semantic change. Keep scope bound to one exact occurrence, require complete evidence for full or constituent equivalence, and test changed values and ambiguous recognition as negatives.
- Different consumers could interpret the same decision differently. Build and validate the same plan and measured mapping across synthesis, cached refresh, export and production readiness. Preserve old semantics for historical plans and correction envelopes.

## Migration Plan

Read older choices and plans under their recorded semantics. Add backward-readable version handling with no write-on-read conversion. Persist new variants through explicit save and generation. Older incompatible readers must fail closed on new records and must not overwrite them. Continue to reuse the existing local TTS and alignment setup and error guidance in `docs/narration-runtime.md`.
