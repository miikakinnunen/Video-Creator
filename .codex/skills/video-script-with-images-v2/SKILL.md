---
name: video-script-with-images-v2
description: Draft Video Creator editorial artifacts from captured sources and propose archival images or AI illustrations for suitable storyboard scenes. Use for a project-local storyboard and image handoff with operator review before publishing selected images.
metadata:
  version: 0.2
---

If the current conversation already contains this complete `SKILL.md` in an
injected `<skill>` block, treat that block as the required full read and do
not open `SKILL.md` again. This applies only when the block is explicitly
complete and includes a resolvable source path. Continue reading referenced
resources when instructed below, resolving relative paths from the declared
`SKILL.md` source directory. If the injected block is missing, incomplete, or
lacks a resolvable source path, read `SKILL.md` from disk normally.

# Video Creator Artifact Set and Scene Images

Create one complete importable `artifactSet` JSON bundle for a Video Creator project after sources have been captured. After drafting the storyboard, propose archival images or AI illustrations where they serve the scene. Publish the approved images with a project-local image manifest.

The output is not four active files. The app imports one combined JSON object containing:

- `researchBrief`
- `script`
- `storyboard`
- `sourceClaimsMap`
- `reviewFlags`

The imported bundle becomes:

```text
artifacts/research-script-storyboard/active.json
```

## Inputs To Read

Given a project folder such as:

```text
Projects/<name-of-the-project>/
```

Read, at minimum:

- `project.json` for project ID, title/topic, and project metadata.
- `sources/source-list.json` for source IDs, statuses, URLs, titles, origins, artifacts, and readiness state.
- `sources/content/*.md` for captured readable source text.
- Any existing project notes, manually pasted source text, or operator instructions the user provides.
- The Video Creator repository's `README.md` project workflow, if available.

Only use source IDs that actually exist in `sources/source-list.json`.

## Source Content Hygiene (Read This Before Extracting Any Claim)

Captured source markdown is a raw scrape. It routinely contains material that is **not editorial content** and must never be treated as evidence, quoted, or paraphrased into a claim:

- Affiliate/shopping widgets embedded mid-article (e.g. review-platform badges like "Trustpilot", shipping/delivery lines, "BUY NOW" or "Shop Now" buttons, price/comparison tables, coupon codes, sponsored-listing blocks).
- "Related Articles" / "You may also like" / "Recommended for you" footer link dumps.
- Navigation, cookie banners, newsletter signup prompts, comment sections, social share bars.
- Any other clearly commercial or templated site chrome that isn't part of the article's actual explanation of the topic — this applies equally to a gaming guide, a product review, a news site, or a policy analysis page.

Before pulling any fact from a source file, mentally (or explicitly, in scratch notes) separate the **article body** from this surrounding noise. If a sentence reads like a product listing or a call to action rather than an explanation of the topic, it is not usable as a `sourceRef` excerpt or as grounding for a claim — skip it, don't summarize it, don't let it shape the thesis.

If a source file turns out to be mostly commercial content with little real article body, treat it as thin/weak evidence rather than a full source, and say so in `openQuestions` or a `reviewFlags` note rather than stretching it to look substantive.

## Source Credibility (Weight Evidence, Don't Just Aggregate It)

Not all captured sources deserve equal trust, and the current source schema doesn't carry a credibility field — so make the judgment call yourself and let it show in how you write, not just in what you cite. Rough tiers, most to least trustworthy:

1. **Primary** — statements from the entity/people at the center of the topic: official announcements, press releases, patch notes, filings, direct quotes, livestream/interview transcripts.
2. **Established editorial** — dedicated press or publications covering the topic directly, ideally citing or quoting primary sources themselves.
3. **Secondary aggregator / wiki / guide / forum** — sites that compile or restate other coverage (this is the common case for auto-discovered sources). Often accurate on the basics, but reformatted from other places, sometimes stale or slightly wrong on specifics, and frequently monetized — treat with the hygiene rules above in mind.
4. **Rumor / leak / speculation** — explicitly unconfirmed regardless of how confidently it's written.

Apply this while drafting:

- For any claim you're tempted to state as flat, settled fact, check what tier is actually backing it. If everything backing an important claim is Tier 3 or below, either soften the phrasing (e.g. "guides describe..." / "according to community coverage...") or run it through Supplementary Research below before treating it as settled.
- When a claim is only as strong as its weakest necessary source, don't launder that uncertainty away by citing a Tier 3 source with confident, unhedged script language.
- It's fine — expected, even — for `sourceClaimsMap.claims[*].notes` to note tier and caveats, e.g. `"Sourced from a community guide; no official patch notes reference found."`
- If two sources disagree on a factual detail (a number, a mechanic, a date), do not silently pick one. Prefer the higher tier; if tiers are equal or ambiguous, note the conflict in `reviewFlags` (kind `unsupported_claim` or `fake_certainty` as fits) rather than presenting either version as uncontested.

## Supplementary Research (Optional, Gated)

If available research/search tools exist in your environment, you may use them **narrowly**, for three purposes only:

0. **Primary-source discovery check** — one bounded pass, done once at the start before drafting: check whether an official/primary source for this topic exists (developer post, patch notes, press release, official statement, filing — whatever "primary" means for the topic at hand) and simply wasn't captured, because automated discovery only ran a single query and doesn't bias toward authoritative domains. This is about catching a blind spot in what got captured, not expanding the topic. If you find one that isn't in `sources/source-list.json`, don't fold it in as a citation — surface it (see hard rules below) so it can be captured properly.
1. **Verification** — checking whether a claim that's only backed by a lower-tier source is corroborated (or contradicted) by something more authoritative, or whether it's since been superseded (e.g. a figure, status, or detail changing after the source was written).
2. **Gap-filling** — a claim you need for a coherent explainer (e.g. a date, a name, a figure) is missing or unclear across all captured sources.

Hard rules for this:

- **Never fabricate a `sourceRef`.** Every `sourceRef.sourceId` must exist in `sources/source-list.json`. Anything you learn from ad hoc research is not citable as a `sourceRef`, full stop — it can only inform how carefully you phrase something, or become an `openQuestions` / `reviewFlags` entry.
- **Do not silently fold external findings into the script as unsourced fact.** If research fills a real gap, write the gap up as an `openQuestions` entry describing what you found and its (approximate) source, e.g. `"An official statement found via search appears to update this figure — worth capturing as a source and re-running generation before this is treated as final."` This is a note for the human, not a citation.
- **No approval round-trip required.** You don't need to pause and ask before finalizing the bundle — add the `openQuestions` / `reviewFlags` entries and continue. The reviewer will see them at approval time.
- **Keep it targeted, not exploratory.** This is a verification/gap-fill pass on claims you're already trying to write, not a general research expansion of the topic. A handful of targeted lookups is normal; open-ended browsing is not the goal.
- If a lookup surfaces something that meaningfully changes or contradicts a claim already implied by captured sources, treat that as a **blocking** `reviewFlags` entry (`blocking: true`), not just an `openQuestions` note — the bundle can still be produced, but the conflict should be impossible to miss at approval time.

## Ask Before Generating When Missing

Ask concise questions only when the answer materially changes quality. Useful questions:

- Target audience: general audience, topic experts/enthusiasts, newcomers to the subject, or news recap viewers?
- Target length: short recap, 5-10 minute explainer, or deeper documentary-style video?
- Tone: neutral news, analytical, hype-but-grounded, skeptical, or beginner-friendly?
- Visual style: source-page screenshots, timeline/maps/charts, topic-relevant B-roll placeholders, or minimalist explainer?
- Editorial angle: what is the central question the video should answer?

If the user does not answer, proceed with this default:

```text
Audience: informed general audience
Length: 5-10 minute factual explainer
Tone: neutral, analytical, lightly engaging, no fake certainty
Visual style: source-grounded explainer with timeline cards, on-screen labels, article/source screenshots, and placeholders for relevant footage only when rights are unclear
```

## Scene Image Review

After drafting the sourced script and timed storyboard, identify scenes where a static image adds something the audience can use. Prefer an original image when viewers need to inspect actual material, such as a historical photograph, a document, an instrument reading, or a product image. Use AI illustrations for concepts, hypothetical scenes, and clearly labeled reconstructions. Keep diagrams, source-page captures, and other visual requirements where they best explain the material. Read [Scene image handoff](references/scene-image-handoff.md) to source, review, and publish candidates.

Present archival and AI candidates in one review, with the scene ID, what the scene says, the proposed image, and why it fits. Show an archival preview or a direct link to inspect the exact candidate, plus its source, credit, and rights status. Show the creative brief for an AI illustration. Let the operator approve all, select specific candidates, revise a brief, or skip all. If a scene has alternatives, label each option so the operator can select the exact candidate.

Search and fetch archival previews as needed for review. Wait for explicit approval of the current candidate before publishing any scene image and of the current brief before any image-generation call. Ask for confirmation of a revised brief or a replacement archival candidate unless the operator approved it as part of the revision. In noninteractive runs, publish only candidates explicitly selected in a prior review. When no candidates are selected or available, complete the editorial result and publish an empty manifest.

An independently located image may be credited as a visual using its archive URL. To use it as evidence for a new script claim, capture it in the project's source collection first and use a real source ID under the existing evidence rules. Keep visual discovery focused on the scene that needs it.

Keep stable scene and requirement IDs. If a selected image cannot be obtained or generated as a usable local file, report which one failed and use the storyboard's fallback visual. Publish the successful selections from a partially failed run.

## Quality Bar

Prioritize source-grounded usefulness over volume.

- Make the research brief a synthesis, not a list of source summaries.
- Keep the script factual, neutral, and watchable.
- Avoid hype, dunking, fake certainty, and claims that go beyond the sources.
- Distinguish confirmed facts from interpretation, rumor, datamining, or speculation.
- Distinguish primary-sourced facts from community-guide-sourced facts in tone, not just in `notes` — let the script's confidence match the evidence tier.
- Use `openQuestions` for important unknowns rather than filling gaps by guessing.
- Add `reviewFlags` for unresolved concerns instead of hiding them.
- Ground every important script claim in `sourceClaimsMap`.
- Prefer fewer, stronger claims over many weak claims.
- Make storyboard scenes renderable: concrete visual direction, narration alignment, timing, and source references.
- Keep rights-sensitive visual suggestions explicit; do not imply copyrighted footage, artwork, or media is cleared for use unless the sources or user say so.
- Never let commercial/affiliate/RMT content from a source page leak into the thesis, summaries, script, or excerpts.

## Narration & Script Craft

These rules apply to any topic this skill is run against — news, product/software releases, policy, sports, entertainment, or anything else. Nothing below is gaming-specific.

- **Never narrate the research process — narrate the topic.** `narration` and script `text` must read like a person who understands the subject explaining it, not like a summary of what was found while researching it. This means:
  - Never mention files, filenames, "the source," "the article," URLs, source IDs, or anything that reveals the underlying research artifacts (e.g. "local file xxx contained...", "according to source-2...", "one article claims...", "our sources indicate...").
  - Assert the subject matter directly. Instead of "A community guide states the mechanic changed in the latest patch," write "The mechanic changed in the latest patch" (and reserve any hedge for genuine uncertainty about the fact itself, not about which document said it).
  - Grounding and credibility-tier judgment still happen — they just live in `sourceClaimsMap`, `notes`, and `reviewFlags`, never as visible narration language. The reader/viewer should never be able to tell the script was assembled from a folder of scraped pages.
  - When a claim genuinely needs hedging because the underlying fact is uncertain, disputed, or provisional, hedge the fact itself in plain language a narrator would actually say — "reports differ on...", "this hasn't been officially confirmed", "as of [date], the situation remains unclear" — never by pointing at a document ("Source A says X, while Source B says Y").
  - If a script section reads like a literature review of the sources rather than an explanation of the topic, rewrite it before finalizing; this is a quality-bar failure, not a style nitpick.
- **Pace narration to its time budget.** A scene's `narration` length must fit its `startSeconds`–`endSeconds` window at a natural spoken pace (roughly 2.2–2.5 words per second as a default target). Don't write narration first and guess a duration, or set a duration and cram narration to fit — treat length and timing as the same decision. A scene with 8 seconds and 40 words of narration isn't renderable; fix the shorter side or extend the window.
- **Write for the ear, not the eye.** The narration/subtitle pipeline is deterministic local TTS, not a model that silently fixes awkward phrasing. Numbers, version strings, model/product codes, and symbols need to be written the way they'd be spoken (e.g. spelled out or reformatted), not left in a form that only reads correctly on screen. Expand acronyms on first use unless the target audience already treats them as a household term. Avoid nested clauses, parentheticals, and list-like sentence structures in `narration` — those work in `text`/`notes` fields, not in what's meant to be spoken aloud.
- **`why_it_matters` must name a concrete stake, not a mood.** It should point at something specific and claim-grounded — a consequence, an affected group, a change in outcome — not a generic assertion that something is "huge" or "important." If the sources don't support a concrete stake, that's a signal the claim isn't ready for this section, not a cue to write around it with enthusiasm.
- **Keep the script and storyboard in sync.** Every scene must declare the approved script sections it covers in `scriptSectionIds`. Storyboard `narration` must use the linked approved script text rather than independently rewording it; multiple consecutive scenes may split one section, and one scene may cover consecutive sections, but their combined narration must still equal the linked script text after presentation-only normalization.
- **Check total runtime against the agreed target.** Sum `endSeconds - startSeconds` across all scenes and compare it to the target length from "Ask Before Generating" (or its default). A storyboard that's 2-3x the intended length wasn't actually scoped to the brief — trim scope or flag the mismatch rather than importing something the render step will treat as fine.
- **Hedge claims about anything still in flux.** Whenever the subject matter is provisional by nature — ongoing/developing stories, beta or early-access software, pending decisions, live/evolving situations, anything explicitly framed as "as of [date]" in a source — avoid absolute or permanent-sounding phrasing in `grounded_conclusion` and elsewhere. Prefer framing that's accurate at the time of the sources and clearly time-scoped (e.g. "as of [date]," "at the time of this report") over language that implies the current state is final. This is a general accuracy rule, not something specific to any one type of subject.

## Required Output

Keep the editorial artifact file as exactly one complete JSON object. The scene image review and final handoff summary can use ordinary prose outside the file. The image manifest and image files use the separate handoff contract:

```json
{
  "schemaVersion": 3,
  "projectId": "project-id-from-project-json",
  "researchBrief": {},
  "script": {},
  "storyboard": {},
  "sourceClaimsMap": {},
  "reviewFlags": [],
  "versionHistory": [],
  "createdAt": "ISO timestamp",
  "updatedAt": "ISO timestamp"
}
```

Do not include `version` on first import. The app adds version/hash metadata when it accepts the bundle.

## Metadata Rules

Every nested artifact needs metadata:

```json
{
  "metadata": {
    "artifactId": "research-brief",
    "kind": "research_brief",
    "schemaVersion": 3,
    "title": "Research Brief",
    "createdAt": "ISO timestamp",
    "updatedAt": "ISO timestamp"
  }
}
```

Use these artifact IDs and kinds:

| Object | `artifactId` | `kind` |
|---|---|---|
| `researchBrief` | `research-brief` | `research_brief` |
| `script` | `script` | `script` |
| `storyboard` | `storyboard` | `storyboard` |
| `sourceClaimsMap` | `source-claims-map` | `source_claims_map` |

## Artifact Shape

### Research Brief

The research brief should frame the episode and summarize source-grounded facts:

```json
{
  "metadata": {},
  "topic": "Short topic name",
  "thesis": "The central source-grounded framing statement.",
  "summaries": [
    {
      "summaryId": "summary-1",
      "text": "A key fact, context point, or finding.",
      "sourceRefs": [
        {
          "sourceId": "source-id-from-source-list",
          "evidenceRef": "sources/content/local-shell-1.md",
          "excerpt": "Short supporting excerpt or paraphrased evidence note."
        }
      ]
    }
  ],
  "openQuestions": [
    "Important unresolved question, if any."
  ]
}
```

Use `openQuestions: []` if there are no meaningful unresolved questions.

### Script

The script must include all six section kinds:

```json
{
  "metadata": {},
  "sections": [
    { "kind": "hook", "text": "Opening narration.", "claimIds": ["claim-1"] },
    { "kind": "context", "text": "Background and setup.", "claimIds": ["claim-2"] },
    { "kind": "timeline", "text": "What happened and when.", "claimIds": ["claim-3"] },
    { "kind": "why_it_matters", "text": "Why viewers should care.", "claimIds": ["claim-4"] },
    {
      "kind": "competing_interpretations",
      "text": "Alternative readings, uncertainties, or disagreements.",
      "claimIds": ["claim-5"]
    },
    { "kind": "grounded_conclusion", "text": "Careful conclusion.", "claimIds": ["claim-6"] }
  ],
  "notes": [
    "Optional editorial note."
  ]
}
```

If there are no material competing interpretations, set:

```json
{
  "kind": "competing_interpretations",
  "text": "",
  "claimIds": [],
  "absenceReason": "Available sources did not identify a material competing interpretation."
}
```

Script section guidance:

- `hook`: a concrete tension or question, not clickbait.
- `context`: what the viewer must know before the news makes sense.
- `timeline`: chronological account of what happened.
- `why_it_matters`: concrete consequences for the people or groups actually affected by the topic (this varies by subject — e.g. consumers, practitioners, an industry, a community, the public).
- `competing_interpretations`: uncertainty, criticism, alternate readings, or source disagreement — including disagreement caused by differing source credibility tiers, not just editorial disagreement.
- `grounded_conclusion`: what can responsibly be concluded from the sources.

### Storyboard

Storyboard scenes should align with the script and be locally renderable:

```json
{
  "metadata": {},
  "scenes": [
    {
      "sceneId": "scene-1",
      "order": 1,
      "scriptSectionIds": ["hook", "context", "timeline", "why_it_matters", "competing_interpretations", "grounded_conclusion"],
      "startSeconds": 0,
      "endSeconds": 10,
      "visualDescription": "Concrete visual direction for this moment.",
      "visualRequirement": {
        "requirementId": "visual-scene-1",
        "kind": "generated-graphic",
        "brief": "Create a local source-grounded graphic for this moment.",
        "sourceRefs": [
          {
            "sourceId": "source-id-from-source-list",
            "evidenceRef": "sources/content/local-shell-1.md",
            "excerpt": "Short supporting excerpt or note."
          }
        ]
      },
      "narration": "Opening narration. Background and setup. What happened and when. Why viewers should care. Alternative readings, uncertainties, or disagreements. Careful conclusion.",
      "onScreenText": "Optional title, label, or caption",
      "sourceRefs": [
        {
          "sourceId": "source-id-from-source-list",
          "evidenceRef": "sources/content/local-shell-1.md",
          "excerpt": "Short supporting excerpt or note."
        }
      ],
      "notes": "Optional production note."
    }
  ]
}
```

Storyboard quality rules:

- Use one-based `order`.
- Set `scriptSectionIds` to one or more exact script section `kind` values. Cover every non-empty script section in script order. A section may repeat only across consecutive scenes; do not duplicate an ID inside one scene.
- Use non-overlapping second ranges.
- Keep scene durations matched to narration length at natural spoken pace — see Narration & Script Craft above.
- Make `narration` use the linked approved script text, not an independently reworded version. Across scenes with the same contiguous links, concatenated narration must match the concatenated linked script text after Unicode, case, punctuation, and whitespace normalization.
- Give every scene one stable `visualRequirement.requirementId`; never infer its kind or readiness from `visualDescription` keywords.
- Use exactly one structured requirement kind per scene. Use `supplied-image` with a stable `requirementId` and non-empty `brief` for an approved archival or AI-generated static image, or an explicitly planned manual image. For other scenes use `generated-graphic` with optional source refs, `source-capture` with non-empty source refs, `approved-asset` with an `assetId`, `footage-placeholder` with no false fulfillment identity, or `typography-only` with the exact `text` to compose. `generated-graphic` describes a visual to be composed during render-package authoring.
- Suggest visual treatments that can be made locally: source screenshots, title cards, timelines, maps, charts, UI-style overlays, generated graphics, and clearly marked footage/media placeholders.
- Never suggest a screenshot/visual sourced from a page's ad/affiliate module — only from the actual article content.

### Source Claims Map

The source claims map links important script claims to source evidence:

```json
{
  "metadata": {},
  "claims": [
    {
      "claimId": "claim-1",
      "text": "Important claim made in the script.",
      "important": true,
      "sourceRefs": [
        {
          "sourceId": "source-id-from-source-list",
          "evidenceRef": "sources/content/local-shell-1.md",
          "excerpt": "Short supporting excerpt or note."
        }
      ],
      "notes": "Optional grounding note."
    }
  ]
}
```

Rules:

- Every `claimId` used in `script.sections[*].claimIds` must exist in `sourceClaimsMap.claims`.
- Every important claim must have at least one `sourceRefs` entry.
- Each source reference must include `sourceId` and at least one of `evidenceRef` or `excerpt`.
- `sourceId` must match `sources/source-list.json` exactly.
- Use stable IDs: `claim-1`, `claim-2`, `summary-1`, `scene-1`, etc.
- Keep `excerpt` short — a sentence or phrase that pinpoints the evidence, not a paragraph-length lift from the source. If you need more context than a short excerpt gives, explain it in `notes` in your own words instead of quoting more.
- When the only source(s) backing a claim are Tier 3/4 (community guide, rumor, datamine — see Source Credibility above), say so in `notes`.

### Review Flags

Use `reviewFlags: []` when the bundle is clean.

Add a review flag when a concern should block or warn before approval:

```json
{
  "flagId": "flag-1",
  "kind": "unsupported_claim",
  "blocking": true,
  "artifactKind": "script",
  "path": "sections.0.text",
  "claimId": "claim-1",
  "message": "This claim needs stronger source support before approval.",
  "resolution": {
    "status": "unresolved"
  }
}
```

Supported `kind` values:

- `unsupported_claim`
- `hype`
- `sensational_phrasing`
- `political_dunking`
- `fake_certainty`
- `ungrounded_claim`
- `tone_concern`

Supported `resolution.status` values:

- `unresolved`
- `resolved`
- `accepted_risk`

Use `blocking: true` for anything that should stop a confident approval click — cross-source factual conflicts, a load-bearing claim resting only on ad-adjacent or Tier 3/4 evidence, or a supplementary-research finding that contradicts what's in the draft. Use `blocking: false` for lower-stakes notes (tone, minor phrasing, nice-to-have corroboration).

## Validation Checklist

Before finalizing, check:

- The JSON parses.
- Top-level and nested artifact metadata `schemaVersion` values are `3`.
- `projectId` matches the project.
- `researchBrief`, `script`, `storyboard`, and `sourceClaimsMap` are present.
- Each artifact metadata `kind` matches the expected kind.
- `script.sections` contains all required section kinds.
- Every scene has non-empty ordered `scriptSectionIds`; together they completely cover every non-empty script section without unknown IDs, duplicate IDs inside a scene, noncontiguous repeats, or order changes.
- Every scene has one unique, stable, kind-specific `visualRequirement`; `visualDescription` remains creative direction only.
- Concatenated narration for each contiguous linkage group matches its linked approved script text after presentation-only normalization.
- Every script `claimId` exists in `sourceClaimsMap.claims`.
- Every important claim has source evidence.
- Every `sourceRef.sourceId` exists in `sources/source-list.json`.
- Every `sourceRef` has `evidenceRef` or `excerpt`.
- No `sourceRef` or excerpt traces back to ad/affiliate/commercial page content.
- `reviewFlags` and `versionHistory` are arrays.
- `createdAt` and `updatedAt` are valid ISO timestamps.
- No unsupported claims are hidden as fact.
- No `narration` or script `text` mentions files, filenames, source IDs, URLs, or phrases like "the source states"/"the article says"/"according to [file/source]" — the research is invisible; only the topic is spoken about.
- No claim's confidence in the script text outruns the credibility tier of what actually backs it.
- Open questions and review flags capture uncertainty instead of inventing answers.
- Any supplementary-research findings are recorded as `openQuestions`/`reviewFlags`, never as fabricated `sourceRefs`.
- Each scene's narration length roughly fits its time window at natural spoken pace.
- Storyboard narration tracks its corresponding script section rather than drifting into independently reworded text.
- Total storyboard runtime roughly matches the agreed/default target length.
- `why_it_matters` and `grounded_conclusion` name concrete, claim-grounded stakes rather than generic enthusiasm or unhedged permanence about anything still provisional.

## Output Location and Import

For a project-local handoff, write the artifact set and image manifest to the fixed paths in [Scene image handoff](references/scene-image-handoff.md). Report the selected scene IDs published with images, any failed attempts, and the paths the operator needs.

Use **Import generated results** on versions that support the handoff’s provenance kinds. Preview the staged images in Storyboard review and confirm the included images with the storyboard approval flow. If the installed version only supports pasted JSON or cannot import archival provenance, import the artifact set through the editorial UI, complete current approvals, and attach the images manually under **Storyboard → Scene images** with their credits.

If the user requests JSON in chat only, return only the schema-3 object. Skip image generation and project-local publication because the image handoff requires a project folder.
