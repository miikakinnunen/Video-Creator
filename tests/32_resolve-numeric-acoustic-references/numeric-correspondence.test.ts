import { describe, expect, it } from "vitest";
import { reconcileScriptSpeechTiming, resolveReconciledSpeechTiming } from "../../src/narration/script-word-reconciliation.js";
import { measuredTiming, approvedSegments } from "../31_reconcile-anchored-caption-spans/fixtures.js";
import { numericCorrespondenceMatrix, numericRejectionMatrix } from "./numeric-acceptance-matrix.js";
import { rawCacheFixture } from "../31_reconcile-anchored-caption-spans/raw-cache-fixtures.js";
import { createProductionSpeechTimingService } from "../../src/narration/production-speech-timing-service.js";
import { composeNumericSpeechPlan } from "../../src/narration/numeric-speech-plan.js";
import { parseNumericSpeech, NUMERIC_SPEECH_POLICY } from "../../src/shared/numeric-speech.js";
import { resolveTimelineAcousticReferenceGroups } from "../../src/timeline/timeline-acoustic-reference-groups.js";
import { captionWordingReviewKind } from "../../src/narration/caption-wording-acceptance.js";

describe("current complete-expression caption correspondence", () => {
  it.each([
    ["It was an eleven-dimensional model.", "It was an 11-dimensional model.", "eleven-dimensional"],
    ["It was a twenty-minute session.", "It was a 20-minute session.", "twenty-minute"],
    ["It was a twenty five-minute session.", "It was a 25-minute session.", "twenty five-minute"],
    ["It was a one-second signal.", "It was a 1 -second signal.", "one-second"],
    ["It was a three-year-old project.", "It was a 3-year-old project.", "three-year-old"]
  ])("matches the number and preserves the whole adjective in %s", (text, observed, compound) => {
    const raw = measuredTiming(observed);
    const request = { timing: raw, approvedSegments: approvedSegments(text), numericSpeech: {} };
    const result = reconcileScriptSpeechTiming(request);
    expect(result.status, JSON.stringify(result)).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.effectiveSegments?.[0].units).toContainEqual(expect.objectContaining({ text: compound }));
    expect(result.timing.segments).toEqual(raw.segments);
    expect(resolveReconciledSpeechTiming({ ...request, timing: result.timing })).toEqual(result);
  });

  it("applies a confirmed equivalent number to the measured span and retains the original recognition", () => {
    const text = "A framework with eleven dimensions was proposed.";
    const timing = measuredTiming("A framework with 11- dimensions was proposed.");
    const request = { timing, approvedSegments: approvedSegments(text), numericSpeech: {} };
    const failure = reconcileScriptSpeechTiming(request);
    expect(failure.status).toBe("blocked");
    if (failure.status !== "blocked") return;
    const issue = failure.issues[0];
    expect(captionWordingReviewKind(issue.conflict!)).toBe("equivalent-number");
    const wordingAcceptances = [{
      acceptanceId: "sha256:" + "a".repeat(64), projectId: timing.projectId, rawTimingHash: "fixture",
      scriptApprovalId: "script-approval", segmentId: issue.segmentId!, acceptedAt: "2026-12-04T08:00:00Z",
      conflict: issue.conflict!
    }];
    const confirmed = reconcileScriptSpeechTiming({ ...request, wordingAcceptances });
    expect(confirmed.status, JSON.stringify(confirmed)).toBe("resolved");
    if (confirmed.status !== "resolved") return;
    expect(confirmed.timing.reconciliation).toMatchObject({ replacements: [{
      approvedText: "eleven", observedText: "11-", equivalentNumberConfirmed: true, wordingAcceptanceId: wordingAcceptances[0].acceptanceId,
    }] });
    expect(confirmed.timing.segments).toEqual(timing.segments);
    expect(resolveReconciledSpeechTiming({ ...request, timing: confirmed.timing }).status).toBe("blocked");
    expect(resolveReconciledSpeechTiming({ ...request, timing: confirmed.timing, wordingAcceptances })).toEqual(confirmed);
  });

  it("reviews a possessive number using the original measurement and preserves it on replay", () => {
    const text = "Apollo eleven’s Eagle landed on July twentieth, nineteen sixty nine.";
    const timing = measuredTiming("Apollo 11's Eagle landed on July 20, 1969.");
    const request = { timing, approvedSegments: approvedSegments(text), numericSpeech: {} };
    const failure = reconcileScriptSpeechTiming(request);
    expect(failure).toMatchObject({ status: "blocked", issues: [{ conflict: {
      approvedText: "eleven’s", observedText: "11's", sourceWordIds: [expect.any(String)]
    } }] });
    if (failure.status !== "blocked") return;
    const conflict = failure.issues[0].conflict!;
    expect(captionWordingReviewKind(conflict)).toBe("equivalent-number");
    const wordingAcceptances = [{
      acceptanceId: "sha256:" + "a".repeat(64), projectId: timing.projectId, rawTimingHash: "fixture",
      scriptApprovalId: "script-approval", segmentId: failure.issues[0].segmentId!, acceptedAt: "2026-12-04T08:00:00Z",
      conflict
    }];
    const confirmed = reconcileScriptSpeechTiming({ ...request, wordingAcceptances });
    expect(confirmed.status, JSON.stringify(confirmed)).toBe("resolved");
    if (confirmed.status !== "resolved") return;
    expect(confirmed.timing.reconciliation).toMatchObject({ replacements: [{
      approvedText: "eleven’s", observedText: "11's", equivalentNumberConfirmed: true
    }] });
    expect(confirmed.timing.segments).toEqual(timing.segments);
    expect(resolveReconciledSpeechTiming({ ...request, timing: confirmed.timing, wordingAcceptances })).toEqual(confirmed);
  });

  it.each(["12's", "11", "twelve's", "11th's"])("protects the value and possessive ending against %s", observed => {
    const result = reconcileScriptSpeechTiming({
      timing: measuredTiming(`Apollo ${observed} Eagle landed on July 20, 1969.`),
      approvedSegments: approvedSegments("Apollo eleven’s Eagle landed on July twentieth, nineteen sixty nine."),
      numericSpeech: {}
    });
    expect(result.status).toBe("blocked");
    if (result.status !== "blocked") return;
    expect(result.issues[0].conflict).toBeDefined();
    expect(captionWordingReviewKind(result.issues[0].conflict!)).toBeUndefined();
  });

  it.each(["12-dimensional", "11-directional", "11%", "not 11-dimensional"])(
    "keeps a changed value, suffix, unit, or negation blocked and unavailable for numeric confirmation: %s", observed => {
      const result = reconcileScriptSpeechTiming({ timing: measuredTiming(`It was a model that was ${observed}.`),
        approvedSegments: approvedSegments("It was a model that was eleven-dimensional."), numericSpeech: {} });
      expect(result.status).toBe("blocked");
      if (result.status === "blocked" && result.issues[0].conflict)
        expect(captionWordingReviewKind(result.issues[0].conflict)).not.toBe("equivalent-number");
    });

  it("does not correct a changed hyphenated unit even with exact anchors on both sides", () => {
    const approved = "The research team carefully planned a twenty five-minute session before they resumed the tests.";
    const observed = "The research team carefully planned a 25-second session before they resumed the tests.";
    for (const representation of [observed, observed.replace("25-second", "25 -second")]) {
      const result = reconcileScriptSpeechTiming({ timing: measuredTiming(representation), approvedSegments: approvedSegments(approved), numericSpeech: {} });
      expect(result).toMatchObject({ status: "blocked", issues: [{ conflict: { approvedText: expect.stringContaining("minute") } }] });
    }
  });

  it.each([
    ["In the late nineteen sixties, physicists studied collisions.", "In the late 1960s, physicists studied collisions.", "1960", "late"],
    ["By the mid nineteen eighties, the theory had changed.", "By the mid-1980s, the theory had changed.", "1980", "mid"],
    ["In the 1990s, researchers found dualities.", "In the nineteen nineties, researchers found dualities.", "1990", undefined],
    ["In the twenty twenties, researchers studied gravity.", "In the 2020s, researchers studied gravity.", "2020", undefined]
  ])("matches a complete decade in %s", (text, observed, startYear, qualifier) => {
    const parsed = parseNumericSpeech(text, { policy: NUMERIC_SPEECH_POLICY, sourceId: "s" });
    expect(parsed.expressions).toEqual([expect.objectContaining({ status: "parsed", meaning: {
      kind: "decade", startYear, ...(qualifier ? { qualifier } : {})
    } })]);
    const timing = measuredTiming(observed);
    const result = reconcileScriptSpeechTiming({ timing, approvedSegments: approvedSegments(text), numericSpeech: {} });
    expect(result.status, JSON.stringify(result)).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.effectiveSegments![0].units.map(unit => unit.text).join(" ")).toBe(text);
    expect(result.timing.segments).toEqual(timing.segments);
  });

  it.each(["late 1970s", "early 1960s", "late 1960", "late sixties"])("rejects a conflicting or incomplete decade: %s", observed => {
    expect(reconcileScriptSpeechTiming({
      timing: measuredTiming(`In the ${observed}, physicists studied collisions.`),
      approvedSegments: approvedSegments("In the late nineteen sixties, physicists studied collisions."),
      numericSpeech: {}
    })).toMatchObject({ status: "blocked" });
  });

  it.each([["1960s", "1970s"], ["sixties", "seventies"], ["late 1960s", "early 1960s"]])("does not correct a different decade as a spelling variant: %s", (left, right) => {
    expect(reconcileScriptSpeechTiming({
      timing: measuredTiming(`The researchers worked through the ${right} and followed the evidence.`),
      approvedSegments: approvedSegments(`The researchers worked through the ${left} and followed the evidence.`),
      numericSpeech: {}
    })).toMatchObject({ status: "blocked" });
  });

  it("reuses alignment for audio generated before decades were parsed as a whole", async () => {
    const text = "In the late nineteen sixties, physicists studied collisions.";
    const f = rawCacheFixture(text, "In the late 1960s, physicists studied collisions.");
    const hash = `sha256:${"a".repeat(64)}`;
    Object.assign(f.raw.segments[0], { inputAudioHash: hash });
    const legacy = composeNumericSpeechPlan({ segmentId: "s", displayText: text,
      scriptApproval: f.state.scriptApproval, documentRevision: 0 }, { legacyDecades: true });
    expect(legacy.status).toBe("resolved");
    if (legacy.status !== "resolved") return;
    expect(legacy.plan.sourceMap.map(mapping => mapping.spokenText)).toEqual(["nineteen"]);
    const providerMetadata = { schemaVersion: 1 as const, id: "kokoro-local", model: "pinned", voice: "af_heart" };
    Object.assign(f.state.segments[0], { providerId: "kokoro-local", providerMetadata,
      speechPlan: { schemaVersion: 1, plan: legacy.plan, providerRequestText: legacy.plan.spokenText, inputAudioHash: hash, providerMetadata } });
    const service = createProductionSpeechTimingService({ ...f.dependencies, audioHasher: { hash: async () => hash } });
    const first = await service.generate({ projectId: f.state.projectId });
    expect(first.status, JSON.stringify(first)).toBe("generated");
    const refreshed = await service.generate({ projectId: f.state.projectId, alignmentMode: "reuse-current" });
    expect(refreshed.status, JSON.stringify(refreshed)).toBe("generated");
  });

  it("finds exact context beyond an equivalent year for a bounded name correction", () => {
    const text = "In nineteen sixty-eight, Gabriele Veneziano found a formula that captured the pattern.",
      timing = measuredTiming("In 1968, Gabriel Veniziano found a formula that captured the pattern.");
    const request = { timing, approvedSegments: approvedSegments(text), numericSpeech: {} };
    const result = reconcileScriptSpeechTiming(request);
    expect(result.status, JSON.stringify(result)).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.timing.segments).toEqual(timing.segments);
    expect(result.timing.reconciliation).toMatchObject({
      policy: { numericAnchorContext: "verified-expression-v1" },
      replacements: [{ approvedText: "Gabriele Veneziano", observedText: "Gabriel Veniziano",
        startSeconds: 1, endSeconds: 1.8, sourceWordIds: ["w2", "w3"],
        beforeAnchors: [{ wordId: "w0" }], afterAnchors: [{ wordId: "w4" }, { wordId: "w5" }, { wordId: "w6" }] }]
    });
    const persisted = JSON.parse(JSON.stringify(result.timing));
    expect(resolveReconciledSpeechTiming({ ...request, timing: persisted })).toEqual(result);
    delete persisted.reconciliation.policy.numericAnchorContext;
    expect(resolveReconciledSpeechTiming({ ...request, timing: persisted })).toMatchObject({ status: "blocked" });
  });

  it.each([
    ["a different year", "In nineteen sixty-eight, Gabriele Veneziano found a formula that captured the pattern.",
      "In 1969, Gabriel Veniziano found a formula that captured the pattern."],
    ["a repeated placement", "In nineteen sixty-eight, Gabriele Veneziano found a formula that captured the pattern. In nineteen sixty-eight, Albert Einstein found a formula that captured the pattern.",
      "In 1968, Gabriel Veniziano found a formula that captured the pattern. In 1968, Albert Einstein found a formula that captured the pattern."],
    ["no exact word before the name", "Nineteen sixty-eight, Gabriele Veneziano found a formula that captured the pattern.",
      "1968, Gabriel Veniziano found a formula that captured the pattern."],
  ])("blocks %s even with numeric context enabled", (_case, approved, observed) => {
    expect(reconcileScriptSpeechTiming({ timing: measuredTiming(observed), approvedSegments: approvedSegments(approved), numericSpeech: {} }))
      .toMatchObject({ status: "blocked" });
  });

  it("still validates a numeric caption saved before the context rule", () => {
    const text = "We recorded twelve stars today.",
      request = { timing: measuredTiming("We recorded 12 stars today."), approvedSegments: approvedSegments(text), numericSpeech: {} };
    const generated = reconcileScriptSpeechTiming(request);
    expect(generated.status, JSON.stringify(generated)).toBe("resolved");
    if (generated.status !== "resolved") return;
    const persisted = JSON.parse(JSON.stringify(generated.timing));
    delete persisted.reconciliation.policy.numericAnchorContext;
    delete persisted.reconciliation.policy.nearbyConflictSupport;
    expect(resolveReconciledSpeechTiming({ ...request, timing: persisted })).toMatchObject({ status: "resolved", timing: persisted });
  });

  const nearbyApproved = "In nineteen ninety-six, Andrew Strominger and Cumrun Vafa calculated the entropy of black holes.";
  const nearbyObserved = "In 1996, Andrew Strowminger and Cameron Waffa calculated the entropy of black holes.";

  it("repairs two nearby names using four exact words outside the span", () => {
    const raw = measuredTiming(nearbyObserved);
    const [segment] = raw.segments, [phrase] = segment.phrases;
    const words = [...phrase.words!];
    words.splice(8, 2, { ...words[8], text: "the entropy", endSeconds: words[9].endSeconds });
    const timing = { ...raw, segments: [{ ...segment, phrases: [{ ...phrase, words }] }] };
    const request = { timing, approvedSegments: approvedSegments(nearbyApproved), numericSpeech: {} };
    const result = reconcileScriptSpeechTiming(request);
    expect(result.status, JSON.stringify(result)).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.timing.segments).toEqual(timing.segments);
    expect(result.timing.reconciliation).toMatchObject({
      policy: { nearbyConflictSupport: "exact-connector-v1" },
      replacements: [{ approvedText: "Strominger and Cumrun Vafa", observedText: "Strowminger and Cameron Waffa",
        sourceWordIds: ["w3", "w4", "w5", "w6"], startSeconds: 1.5, endSeconds: 3.3,
        beforeAnchors: [{ wordId: "w0" }, { wordId: "w2" }], afterAnchors: [{ wordId: "w7" }, { wordId: "w10" }] }]
    });
    const persisted = JSON.parse(JSON.stringify(result.timing));
    expect(resolveReconciledSpeechTiming({ ...request, timing: persisted })).toEqual(result);
    delete persisted.reconciliation.policy.nearbyConflictSupport;
    expect(resolveReconciledSpeechTiming({ ...request, timing: persisted }).status).toBe("blocked");
  });

  it.each([
    { reason: "a changed year", observed: nearbyObserved.replace("1996", "1997") },
    { reason: "a negation", observed: nearbyObserved.replace("Cameron", "never") },
    { reason: "an unsupported connector", observed: nearbyObserved.replace(" and ", " via "), approved: nearbyApproved.replace(" and ", " via ") },
    { reason: "a misheard connector outside the token limit", observed: nearbyObserved.replace(" and ", " instead of ") },
    { reason: "a measured sentence break", observed: nearbyObserved.replace("Strowminger", "Strowminger.") },
    { reason: "support over three seconds", observed: nearbyObserved, step: 1 },
    { reason: "repeated placement", observed: `${nearbyObserved} ${nearbyObserved}`, approved: `${nearbyApproved} ${nearbyApproved}` }
  ])("rejects nearby conflict repair with $reason", ({ observed, approved = nearbyApproved, step }) => {
    expect(reconcileScriptSpeechTiming({ timing: measuredTiming(observed, .3, step),
      approvedSegments: approvedSegments(approved), numericSpeech: {} }).status).toBe("blocked");
  });

  it.each(numericCorrespondenceMatrix)("preserves approved display and complete original support: $id", row => {
    const timing = measuredTiming(row.observed.text), before = structuredClone(timing);
    const request = { timing, approvedSegments: approvedSegments(row.approved.text), numericSpeech: {} };
    const result = reconcileScriptSpeechTiming(request);
    expect(result.status, JSON.stringify(result)).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.effectiveSegments![0].units.map(u => u.text).join(" ")).toBe(row.approved.text);
    const unit = result.effectiveSegments![0].units.find(u => u.approvedRange.characterStart <= row.approved.range.start
      && u.approvedRange.characterEnd >= row.approved.range.end)!;
    expect(unit).toBeDefined();
    const original = timing.segments[0].phrases[0].words!.filter(w => w.startSeconds >= unit.startSeconds && w.endSeconds <= unit.endSeconds);
    expect(unit.sourceWordIds).toEqual(original.map(w => w.wordId));
    expect(unit.startSeconds).toBe(original[0].startSeconds);
    expect(unit.endSeconds).toBe(original.at(-1)!.endSeconds);
    expect(result.timing.segments).toEqual(before.segments);
    expect(timing).toEqual(before);
    expect(resolveReconciledSpeechTiming({ ...request, timing: JSON.parse(JSON.stringify(result.timing)) })).toEqual(result);
  });

  it.each(numericRejectionMatrix)("blocks unsupported or changed complete meaning: $id", row => {
    expect(reconcileScriptSpeechTiming({ timing: measuredTiming(row.observed?.text ?? row.approved.text),
      approvedSegments: approvedSegments(row.approved.text), numericSpeech: {} }).status).toBe("blocked");
  });

  it.each(["Schrödinger", "Schro\u0308dinger"])("keeps original Unicode ranges around numeric speech for %s", name => {
    const text = `${name} counted 12 stars.`, timing = measuredTiming("Schrodinger counted twelve stars.");
    const result = reconcileScriptSpeechTiming({ timing, approvedSegments: approvedSegments(text), numericSpeech: {} });
    expect(result.status, JSON.stringify(result)).toBe("resolved");
    if (result.status !== "resolved") return;
    expect(result.effectiveSegments![0].units.map(u => u.text).join(" ")).toBe(text);
    expect(result.timing.segments).toEqual(timing.segments);
  });

  it("keeps repeated compound expressions indivisible beside a bounded spelling repair", () => {
    const approved = "We carefully measured 12.5% then 12.5% through the bright instruments today.",
      observed = "We carefully measured twelve point five percent then twelve point five percent through the luminous instruments today.";
    const result = reconcileScriptSpeechTiming({ timing: measuredTiming(observed), approvedSegments: approvedSegments(approved), numericSpeech: {} });
    expect(result.status, JSON.stringify(result)).toBe("resolved");
    if (result.status !== "resolved") return;
    const units = result.effectiveSegments![0].units.filter(u => u.text === "12.5%");
    expect(units).toHaveLength(2);
    expect(units.every(u => u.sourceWordIds.length === 4)).toBe(true);
    expect(units[0].sourceWordIds).not.toEqual(units[1].sourceWordIds);
  });

  it.each(["We counted 12 then 12.", "We counted twelve then twelve."])("normal generation and restarted cached refresh consume verified plans against %s", async observed => {
    const f = rawCacheFixture("We counted 12 then 12.", observed);
    const hash = `sha256:${"a".repeat(64)}`;
    (f.raw.segments[0] as any).inputAudioHash = hash;
    const plan = composeNumericSpeechPlan({ segmentId: "s", displayText: f.state.segments[0].text,
      scriptApproval: f.state.scriptApproval, documentRevision: 0 });
    if (plan.status !== "resolved") throw new Error(JSON.stringify(plan));
    const providerMetadata = { schemaVersion: 1 as const, id: "kokoro-local", model: "pinned", voice: "af_heart" };
    Object.assign(f.state.segments[0], { providerId: "kokoro-local", providerMetadata,
      speechPlan: { schemaVersion: 1, plan: plan.plan, providerRequestText: plan.plan.spokenText, inputAudioHash: hash, providerMetadata } });
    const service = () => createProductionSpeechTimingService({ ...f.dependencies, audioHasher: { hash: async () => hash } });
    const legacy = reconcileScriptSpeechTiming({ timing: f.raw, approvedSegments: approvedSegments(f.state.segments[0].text) });
    if (legacy.status !== "resolved") throw new Error(JSON.stringify(legacy));
    await f.store.writeCurrent(legacy.timing);
    expect(await service().readiness({ projectId: "p" })).toMatchObject({ status: "stale" });
    const generated = await service().generate({ projectId: "p" });
    expect(generated).toMatchObject({ status: "generated", timing: { reconciliation: { schemaVersion: 3, algorithmVersion: 4 } } });
    expect(await service().readiness({ projectId: "p" })).toMatchObject({ status: "ready" });
    expect(await service().generate({ projectId: "p", alignmentMode: "reuse-current" })).toEqual(generated);
    expect(f.calls()).toBe(1);
    expect(f.rawCache()).toEqual(f.raw);
  });

  it.each(["$12.50", "03/04/1989", "1989"])("maps explicitly selected plan interpretation for %s", async expression => {
    const text = `We recorded ${expression} today.`;
    const f = rawCacheFixture(text, text), hash = `sha256:${"a".repeat(64)}`;
    (f.raw.segments[0] as any).inputAudioHash = hash;
    const parsed = parseNumericSpeech(text, { policy: NUMERIC_SPEECH_POLICY, sourceId: "s" }).expressions[0];
    const interpretation = expression.startsWith("$") ? { currency: "USD" as const }
      : expression.includes("/") ? { dateOrder: "day-month" as const } : { numberMode: "digits" as const };
    const plan = composeNumericSpeechPlan({ segmentId: "s", displayText: text, scriptApproval: f.state.scriptApproval,
      documentRevision: 1, choices: [{ expressionId: parsed.expressionId, choiceId: "selected", revision: 1,
        interpretation, customText: expression.startsWith("$") ? "twelve dollars and fifty cents"
          : expression.includes("/") ? "April third nineteen eighty nine" : "one nine eight nine" }] });
    if (plan.status !== "resolved") throw new Error(JSON.stringify(plan));
    const providerMetadata = { schemaVersion: 1 as const, id: "kokoro-local", model: "pinned", voice: "af_heart" };
    Object.assign(f.state.segments[0], { providerId: "kokoro-local", providerMetadata,
      speechPlan: { schemaVersion: 1, plan: plan.plan, providerRequestText: plan.plan.spokenText, inputAudioHash: hash, providerMetadata } });
    await f.store.writeRaw(f.raw);
    const service = () => createProductionSpeechTimingService({ ...f.dependencies, audioHasher: { hash: async () => hash } });
    const result = await service().generate({ projectId: "p", alignmentMode: "reuse-current" });
    expect(result.status, JSON.stringify(result)).toBe("generated");
    expect(await service().readiness({ projectId: "p" })).toMatchObject({ status: "ready" });
    expect(f.calls()).toBe(0);
  });

  it("refreshes a changed listening choice from immutable cached alignment and rejects stale or racing choices", async () => {
    const text = "We recorded 1989 today.", f = rawCacheFixture(text, text);
    const legacy = reconcileScriptSpeechTiming({ timing: f.raw, approvedSegments: approvedSegments(text) });
    if (legacy.status !== "resolved") throw new Error(JSON.stringify(legacy));
    const missing = resolveTimelineAcousticReferenceGroups({ narration: { segments: [{ segmentId: "s", text,
      inputAudioHash: f.raw.segments[0].inputAudioHash, durationSeconds: f.raw.segments[0].durationSeconds }] },
      speechTiming: { segments: f.raw.segments, reconciliation: legacy.timing.reconciliation, effectiveCaptionSegments: legacy.effectiveSegments } });
    if (missing.status !== "blocked") throw new Error("Expected review");
    const issue = missing.issues[0];
    const choice = { schemaVersion: 1 as const, kind: "existing-audio-choice" as const, policy: NUMERIC_SPEECH_POLICY,
      expressionId: issue.expressionId!, bindingHash: issue.bindingHash, authorityId: "choice", revision: 1,
      listeningConfirmed: true as const, spokenText: "nineteen eighty nine", interpretation: { numberMode: "year" as const } };
    let snapshot = { policy: NUMERIC_SPEECH_POLICY, documentRevision: 1, authorities: { s: [choice] } };
    let reads = 0, race = false;
    const service = () => createProductionSpeechTimingService({ ...f.dependencies, numericSpeechReader: { readCurrent: async () => {
      reads++;
      if (race && reads > 1) { snapshot.documentRevision = 9; snapshot.authorities.s[0].revision = 9; }
      return { status: "ready", snapshot };
    } } });
    await f.store.writeRaw(f.raw);
    const before = structuredClone(f.raw);
    expect(await service().generate({ projectId: "p", alignmentMode: "reuse-current" })).toMatchObject({ status: "generated" });
    expect(await service().readiness({ projectId: "p" })).toMatchObject({ status: "ready" });
    snapshot = { ...snapshot, documentRevision: 2, authorities: { s: [{ ...choice, revision: 2 }] } };
    expect(await service().readiness({ projectId: "p" })).toMatchObject({ status: "stale" });
    expect(await service().generate({ projectId: "p", alignmentMode: "reuse-current" })).toMatchObject({ status: "generated" });
    expect(await service().readiness({ projectId: "p" })).toMatchObject({ status: "ready" });
    const current = structuredClone(f.current());
    reads = 0; race = true;
    expect(await service().generate({ projectId: "p", alignmentMode: "reuse-current" })).toMatchObject({ status: "blocked" });
    expect(f.current()).toEqual(current);
    expect(f.raw).toEqual(before); expect(f.rawCache()).toEqual(before); expect(f.calls()).toBe(0);
    race = false;
    snapshot.authorities.s[0] = { ...choice, bindingHash: "stale" };
    expect(await service().generate({ projectId: "p", alignmentMode: "reuse-current" })).toMatchObject({ status: "blocked" });
  });
});
