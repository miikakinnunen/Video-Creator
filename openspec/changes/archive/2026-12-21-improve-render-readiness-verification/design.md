## Context

The aggregate Render read starts a renderer inspection worker and a package-request worker. Each can independently enter timeline readiness. The mounted Book of Enoch run made one pacing verification call per worker. Each worker resolved the complete pronunciation reference 138 times, spending about 8m 43s to 8m 44s in that operation. Each reconstructed and validated evidence for 31 refined boundaries twice, once in source validation and once in native replay. Each also read 21 distinct journal files more than 5,500 times. The request completed with missing package/approval and stale storyboard materialization blockers. No ready-path or controlled storage or gaming comparison was established.

The code already shares a 300-second render-readiness constant across parent and aggregate reads, with the worker defaulting independently through the same module. The browser has separate coverage for ordinary stage reads, package-action readiness, and terminal observation refresh. Background dashboard code uses a 12-minute deadline. Shipped specs still state 60 seconds for inspection and 20 minutes for the background dashboard.

## Goals / Non-Goals

**Goals**

- Let the default shell receive slow but valid readiness results while retaining finite deadlines, cancellation and scoped recovery.
- Eliminate repeated assembly of a complete pronunciation reference from the same validated inputs while preserving boundary-specific evidence, currentness, and launch authority.

**Non-goals**

- Changes to journal scan policy, completed readiness caching, cross-request or cross-worker reuse, and selected-handoff recovery.

## Decisions

### Coordinate the budgets along existing request paths

Use a 1,800,000 ms default for direct renderer inspection, the inner render worker and the aggregate workflow read. Use the existing shared budget and trusted runtime policy. Carry the effective inspection budget into the worker so short test policies traverse the real startup path. Cancellation from the owning aggregate request still bounds nested work, including any late-starting checks. Document the effective scopes and keep the five-second discovery cap.

Give the Render and Review & Publish evidence reads, package-action readiness refresh and inspection-bearing terminal refresh 30 minutes 15 seconds of browser observation time. Use 32 minutes for a full dashboard read, including the background read and retry, to leave room for the rest of the projection. Name the scope explicitly at shared call sites so an independent light read, ordinary Narration stage read, or output-only read keeps its existing policy. Keep the existing delayed checking and scope cancellation behavior, preserve already readable evidence, and retain read-only retry. A longer observation window grants time to return evidence, while Start Render continues to require current authority. The historical five-minute cutoff becomes a regression waypoint.

### Keep preparation inside one verification pass

Create or adapt a private, source-bound preparation path in the pacing/acoustic code. Build the complete numeric reference from the current validated inputs once per pacing verification pass where acoustic evidence is evaluated. Use it through source binding, measurement envelope reconstruction and validation, and native replay. Retain the existing public standalone helpers' independent validation behavior. Derive boundary-specific context and bindings from the same preparation, preserving current canonical identities, full expression ownership, and typed unsupported or stale results. A caller-supplied revision, claimed hash, or previously ready result is insufficient to identify the inputs.

Source validation still proves each saved boundary matches current semantic, review, and source evidence. Native replay still checks actual audio, speech ownership, and the combined cut order. Keep the final independent review/source reread and activation barriers. Each fresh renderer pass prepares from newly read evidence. The package-request worker prepares within its own pass. Before enqueue and before command invocation, validate fresh authority independently. Keep the existing saved formats and use exact identity/outcome regressions with current and historical fixtures.

### Verify two different outcomes

Use deterministic counts to prove the complete reference resolver runs once per evaluated input snapshot within pacing verification as boundary count grows. Count calls inside that pass separately from initial source reads, final rereads, and other legitimate validation. Compare before and after timing on a single captured snapshot with conditions recorded. Repeat the Book of Enoch blocked case on disposable storage when available and measure a current approved representative package that reaches ready through both passes. A shorter injected clock proves the expiry and cleanup cases. Use a diagnostic HTTP client with an explicit observation limit greater than the backend scope.

## Risks / Trade-offs

- A longer timeout can hold a genuinely stalled inspection longer. Keep delayed feedback, cancellation on obsolete scope, typed retry, and ownership through actual cleanup.
- Reuse can hide changes if its lifetime extends past the validated snapshot. Keep the preparation private and pass-local, retain fresh rereads and barriers, and test changes to reviews, source evidence, package bytes and approval.
- The mounted diagnostic captured a blocked case only. Report approved-package readiness independently and record storage, concurrent activity, trace overhead and tool conditions with timing.

## Migration Plan

Ship the aligned policy and the reuse change in separate phases. Update runtime documentation and tests with the policy before using it as the performance baseline. Existing projects and saved artifacts require no migration. The pass-local optimization can be rolled back separately from the timeout adjustment.
