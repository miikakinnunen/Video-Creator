• Yes, I would redesign it—but carefully. The problem is not that openspec-apply-change lacks architectural intent. It already asks for “deep-
  module boundaries to extract” and includes a RED–GREEN–REFACTOR cycle. The problem is that these requirements are not checkable completion
  criteria.

  An agent can say it considered module boundaries, extract one convenient helper, and then add another 500 lines to App.tsx while still
  complying with the skill.

  The best redesign is an architectural ratchet, not a “clean code” mandate.

  ### What I would add

  Before modifying an established module, require a short responsibility assessment:

  > Does this behavior share the module’s existing state, invariants, dependencies, and reason to change? If not, identify a seam and
  > implement it as a separate deep module.

  For hotspot files, introduce review triggers—not hard limits:

  - File already exceeds roughly 1,000 lines.
  - Change would grow it by more than 10–15%.
  - Change adds another asynchronous state machine, route family, persistence concern, or lifecycle.
  - Three or more tests require unrelated setup through the same module.
  - New behavior could be tested naturally through a smaller interface.

  When a trigger fires, the apply run must choose one of three explicit outcomes:

  1. Extract now — create a deep module and test through its interface.
  2. Keep together intentionally — explain the shared invariants that make locality better in the existing module.
  3. Defer deliberately — record a concrete refactoring issue with scope and trigger.

  That makes the decision visible without automatically blocking every feature.

  Yes, I would redesign it—but with an architectural checkpoint, not a blanket “make files smaller” rule.

  The current skill already gestures in the right direction:

  - Phase preparation asks for “deep-module boundaries to extract.”
  - The task loop includes a refactor-while-green step.
  - Public interfaces and injected dependencies are reviewed.

  The weakness is that none of those has a checkable architectural completion criterion. An agent can say “the boundary is App.tsx,” add
  another workflow there, keep tests green, and still comply fully with the skill.

  ## Recommended redesign

  Add an architecture-locality protocol that triggers when a task:

  - Adds a new state machine, route family, persistence concern, polling loop, cache, or external dependency.
  - Adds a distinct responsibility to an existing module.
  - Materially grows an existing hotspot—for example, more than 15%, or a file already over roughly 1,000 lines.
  - Requires several unrelated areas of one file to change.

  These should be review triggers, not automatic failures.

  At phase preparation, require a responsibility-delta table:

   Planned behavior             Current owner       Same responsibility?              Placement
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━  ━━━━━━━━━━━━━━━━━━  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ━━━━━━━━━━━━━━━━━━━━━━━━━━
   Assessment reconciliation    App.tsx             No—async workflow coordination    Extract hook/module
  ───────────────────────────  ──────────────────  ────────────────────────────────  ──────────────────────────
   Outputs playback UI          App.tsx             Partly—stage presentation         Dedicated Outputs module
  ───────────────────────────  ──────────────────  ────────────────────────────────  ──────────────────────────
   Output containment           Backend renderer    No—delivery security              New deep module

  The important question is not “how many lines?” It is:

  > Does the new behavior share the same state, invariants, dependencies, and reasons to change as the existing module?

  If not, it needs a seam or an explicit, recorded decision to defer extraction.

  ## Add a refactor gate after GREEN

  After behavior passes, the skill should require these questions:

  1. Did this task add a new responsibility to an existing module?
  2. Did orchestration knowledge spread across multiple callers?
  3. Could the behavior sit behind a smaller interface?
  4. Can tests exercise it through the same interface callers use?
  5. Would deleting the proposed module redistribute meaningful complexity across callers?

  If the first two are yes and a deep module is available, extract while the public tests remain green. If extraction is risky or out of
  scope, create a named debt item with an owner—don’t silently leave it behind.

  That makes the existing “refactor while green” instruction observable rather than ceremonial.

  ## Use a ratchet, not a line limit

  A hard maximum file size would produce bad incentives:

  - Agents split files mechanically without improving responsibility ownership.
  - Logic moves into shallow pass-through wrappers.
  - Closely related state becomes distributed across many hooks.
  - Navigation and interfaces become more complicated than the original file.
  - Feature work expands into risky architectural rewrites.

  A better rule is:

  > Existing hotspots may remain temporarily, but a change must not add a new independent responsibility to one without an explicit placement
  > decision.

  That would have caught the App.tsx problem while allowing shell-contracts.ts or an export barrel to remain large when their content is
  cohesive and mostly declarative.

  ## Change proposal/design too

  Improving only openspec-apply-change is too late. Apply is deliberately scoped to the approved tasks and design. If those artifacts say
  “update App.tsx” without identifying ownership, the apply agent is pushed toward local modification.

  The architecture discipline should appear in three places:

  1. Proposal/design: identify new responsibilities and intended owning modules.
  2. Tasks: include extraction as part of the behavior task, not optional cleanup.
  3. Apply: verify the placement and reassess it after implementation reveals actual complexity.

  Otherwise apply must either violate scope to refactor or knowingly add debt.

  ## Downsides to avoid

  An overly aggressive redesign would cause:

  - Speculative abstractions before behavior is understood.
  - More interfaces and shallow modules.
  - Larger review and context costs.
  - Increased merge and regression risk.
  - User approval fatigue at every minor implementation choice.
  - Slower delivery for small, cohesive changes.

  Therefore architecture review should be risk-triggered and usually autonomous. User approval is needed only for difficult-to-reverse public
  interfaces or meaningful scope expansion.

  ## My recommended skill invariant

  I would add language close to this:

  > Architectural locality: Before adding a behavior family to an existing module, name the module’s current responsibility and compare the
  > new behavior’s state, invariants, dependencies, and reasons to change. Place cohesive behavior behind the existing interface. When those
  > differ, define a deep module at a clean seam or record an explicit deferred extraction with an owner. File size and growth trigger this
  > assessment but never decide placement by themselves.

  And a task completion criterion:

  > Complete only when the behavior is verified through its public interface and every newly introduced responsibility has an intentional
  > owner. Passing tests alone do not establish architectural completion.

  So yes: the skill should be improved. But the goal should be stronger locality and deeper modules—not universally smaller files. That
  distinction avoids turning a useful implementation workflow into an abstraction factory.