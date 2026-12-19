/** Pure semantic matching. Acoustic verification belongs to the injected PCM planner. */
import type { ProductionTimelineCurrentInputs } from "./timeline-input-reader.js";
import type { ProductionTimelineIssue } from "./index.js";
import type { PacingBoundaryDecision } from "./scene-pacing-plan.js";
import { matchPacingLexicalUnits, pacingLexicalTokens as tokens } from "./pacing-lexical-equivalence.js";
import { effectiveCaptionSupport } from "./effective-caption-support.js";
import { projectMeasuredNumericText, parseMeasuredNumericText } from "../shared/measured-numeric-text.js";
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech } from "../shared/numeric-speech.js";
import { speechLexicalSpans } from "../shared/speech-lexical-spans.js";
import { resolveNumericReferenceAuthority, type PreparedNumericReference } from "./numeric-reference-authority.js";

export type SceneSpeechBoundary = Pick<PacingBoundaryDecision,
  "outgoingSceneId" | "incomingSceneId" | "outgoingSegmentId" | "incomingSegmentId" |
  "outgoingPhraseId" | "incomingPhraseId" | "outgoingWordId" | "incomingWordId" |
  "sourceSpeechEndSeconds" | "sourceNextSpeechSeconds">;
export type MatchSceneSpeechBoundariesResult =
  | { readonly status: "matched"; readonly boundaries: readonly SceneSpeechBoundary[] }
  | { readonly status: "blocked"; readonly issues: readonly ProductionTimelineIssue[] };

type Unit = { segmentId: string; section: string; phraseId: string; wordId?: string; spanId?: string; incomingWordId?: string; start: number; end: number; offset: number; from: number; to: number; complete: boolean };
const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((word, i) => word === b[i]);

/** Current numeric groups may own measured symbol pieces. Equality between
 * recorded/explicit groups alone cannot prove their original source coverage. */
function numericSymbolSupport(inputs: ProductionTimelineCurrentInputs, segmentId: string): ReadonlySet<string> {
  const proof = inputs.speechTiming.reconciliation;
  if (proof?.schemaVersion !== 3 || proof.algorithmVersion !== 4) return new Set();
  const timing = inputs.speechTiming.segments.find(s => s.segmentId === segmentId)!;
  const selected = effectiveCaptionSupport(inputs, segmentId)!;
  const projection = projectMeasuredNumericText(timing.phrases ?? []);
  const originals = (timing.phrases ?? []).flatMap(p => (p.words ?? []).map(w => ({ ...w, phraseId: p.phraseId })));
  const byId = new Map(originals.map((w, i) => [w.wordId, { word: w, index: i }]));
  const invalid = new Set(projection.invalidPhraseIds);
  for (const unit of selected.units) {
    if (!unit.sourceWordIds.length) continue;
    const source = unit.sourceWordIds.map(id => byId.get(id));
    if (source.some(w => !w) || !Number.isFinite(unit.startSeconds) || !Number.isFinite(unit.endSeconds)
      || source.some((w, i) => i > 0 && w!.index !== source[i - 1]!.index + 1)
      || Math.abs(unit.startSeconds - source[0]!.word.startSeconds) > 1e-7
      || Math.abs(unit.endSeconds - source.at(-1)!.word.endSeconds) > 1e-7
      || !same(unit.sourcePhraseIds, [...new Set(source.map(w => w!.word.phraseId))]))
      throw new Error("Effective numeric source identities or original support disagree.");
    if (source.length > 1 && source.some(w => invalid.has(w!.word.phraseId))
      && parseNumericSpeech(unit.text, { policy: NUMERIC_SPEECH_POLICY, sourceId: segmentId }).expressions.length)
      throw new Error("Original numeric phrase/piece coverage is incomplete.");
  }
  const symbols = new Set<string>();
  for (const expression of parseMeasuredNumericText(projection, { sourceId: segmentId })) {
    if (expression.status === "unsupported") continue;
    const pieces = projection.pieces.filter(p => p.start < expression.range.end && p.end > expression.range.start);
    const nonlexical = pieces.filter(p => !tokens(byId.get(p.wordId)!.word.text).length);
    if (!nonlexical.length) continue;
    const owners = selected.units.filter(u => pieces.every(p => u.sourceWordIds.includes(p.wordId)));
    if (pieces.some(p => invalid.has(p.phraseId)) || owners.length !== 1
      || pieces.some(p => selected.units.some(u => u !== owners[0] && u.sourceWordIds.includes(p.wordId))))
      throw new Error("Original numeric symbols require one complete indivisible support group.");
    for (const p of nonlexical) symbols.add(p.wordId);
  }
  return symbols;
}
/** Approved punctuation is authoritative after exact lexical matching. A
 * sentence endpoint needs terminal punctuation followed by space/end, so a
 * decimal point inside a number cannot become a speech boundary. */
function thoughtEnds(text: string, numericPolicy?: typeof NUMERIC_SPEECH_POLICY): ReadonlySet<number> {
  const normalized = text.normalize("NFKC").toLowerCase().replaceAll("’", "'");
  const words = numericPolicy ? speechLexicalSpans(normalized).map(t => ({ 0: normalized.slice(t.start, t.end), index: t.start }))
    : [...normalized.matchAll(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu)];
  return new Set(words.flatMap((word, index) => {
    const end = word.index! + word[0].length;
    const tail = normalized.slice(end, words[index + 1]?.index ?? normalized.length);
    // A percentage suffix belongs to the preceding numeric token. Sentence
    // punctuation must still follow it; the decimal point is never a completion.
    const terminalTail = /\p{N}$/u.test(word[0]) && tail.startsWith("%") ? tail.slice(1) : tail;
    // Known nonterminal abbreviations stay inside the thought; never expand
    // them into words or treat the aligner's punctuation as extra evidence.
    const abbreviation = /\b(?:mr|mrs|ms|dr|prof|sr|jr|st|vs|etc|e\.g|i\.e)$/u.test(normalized.slice(0, end));
    return !abbreviation && /^[.!?]+[”"'\])]*(?:\s+|$)/u.test(terminalTail) ? [index + 1] : [];
  }));
}

/** Matches the entire approved lexical stream once, so repeated text cannot jump
 * backwards. Rank compatible completions by lexical displacement first, then
 * editorial time proximity; equal-ranked alternatives block. A displaced cut
 * must leave an approved lexical anchor in each adjacent scene and honor links.
 */
export function matchSceneSpeechBoundaries(inputs: ProductionTimelineCurrentInputs): MatchSceneSpeechBoundariesResult {
  return matchSourceSpeechBoundaries(inputs);
}

export function matchSourceSpeechBoundaries(inputs: ProductionTimelineCurrentInputs, prepared?: PreparedNumericReference): MatchSceneSpeechBoundariesResult {
  // Effective token ranges use the producer's recorded policy; historical
  // reconciliation keeps its original counts instead of being reinterpreted.
  const proof = inputs.speechTiming.reconciliation;
  const numericPolicy = proof?.schemaVersion === 3 && proof.algorithmVersion === 4 ? NUMERIC_SPEECH_POLICY : undefined;
  const lexicalTokens = (text: string) => tokens(text, numericPolicy);
  const scenes = [...inputs.editorial.storyboardScenes].sort((a, b) => a.order - b.order);
  const first = scenes[0];
  if (inputs.narration.segments.some(segment => segment.speechPlan && segment.speechPlan.schemaVersion >= 2)) {
    const reference = prepared?.resolve(inputs) ?? resolveNumericReferenceAuthority(inputs);
    if (reference.status === "blocked") return reference;
    if (proof?.schemaVersion !== 3 || proof.numericAuthority.authorityHash !== reference.authority.authorityHash) {
      return { status: "blocked", issues: [{ code: "numeric-choice-stale",
        message: "Production timing no longer matches the original measured reviewed wording. Refresh source captions and export subtitles before regenerating the timeline." }] };
    }
  }
  const fail = (message: string, scene = first, segment = inputs.narration.segments[0]): MatchSceneSpeechBoundariesResult => ({ status: "blocked", issues: [{
    code: "unsafe-scene-boundary", sceneId: scene?.sceneId, scriptSectionId: segment?.scriptSectionId,
    segmentId: segment?.segmentId, message: `${message} Review approved storyboard narration/section links or regenerate source alignment.`
  }] });
  if (!first || new Set(scenes.map(s => s.sceneId)).size !== scenes.length || new Set(scenes.map(s => s.order)).size !== scenes.length) return fail("Unique ordered scenes are required.");
  if (scenes.some(s => !Number.isFinite(s.endSeconds - s.startSeconds) || s.endSeconds <= s.startSeconds || !lexicalTokens(s.narration).length)) return fail("Each scene needs narration and a positive editorial weight.");
  const completions = thoughtEnds(inputs.editorial.scriptSections.map(s => s.text).join(" "), numericPolicy);
  const ends: number[] = [];
  let count = 0;
  for (const scene of scenes) { count += lexicalTokens(scene.narration).length; ends.push(count); }
  const units: Unit[] = [];
  const stream: string[] = [];
  let offset = 0;
  const segmentIds = new Set<string>();
  for (const segment of inputs.narration.segments) {
    if (segmentIds.has(segment.segmentId)) return fail("Duplicate source segment.", first, segment);
    segmentIds.add(segment.segmentId);
    const section = inputs.editorial.scriptSections.filter(s => s.kind === segment.scriptSectionId);
    const timing = inputs.speechTiming.segments.filter(s => s.segmentId === segment.segmentId);
    if (section.length !== 1 || !same(lexicalTokens(section[0].text), lexicalTokens(segment.text)) || timing.length !== 1
      || timing[0].inputAudioHash !== segment.inputAudioHash || !timing[0].phrases?.length
      || !Number.isFinite(segment.durationSeconds) || segment.durationSeconds <= 0
      || Math.abs(timing[0].durationSeconds - segment.durationSeconds) > 1e-7) return fail("Missing, conflicting or stale source alignment.", first, segment);
    const segmentTokens: string[] = [];
    const segmentUnits: Unit[] = [];
    const measuredTexts: string[] = [];
    const ids = new Set<string>();
    let previous = 0;
    // Word endpoints are measured independently of phrase containers. Track
    // speech order across the whole segment, including mixed phrase-only joins.
    let wordEnd = 0;
    let numericSymbols: ReadonlySet<string>;
    try { numericSymbols = numericSymbolSupport(inputs, segment.segmentId); }
    catch (error) { return fail((error as Error).message, first, segment); }
    for (const phrase of timing[0].phrases) {
      if (phrase.provenance === "estimated" || !phrase.phraseId || ids.has(`p:${phrase.phraseId}`) || !Number.isFinite(phrase.startSeconds) || !Number.isFinite(phrase.endSeconds)
        || phrase.startSeconds < previous - 1e-7 || phrase.endSeconds <= phrase.startSeconds || phrase.endSeconds > segment.durationSeconds + 1e-7) return fail("Overlapping or invalid phrase timing.", first, segment);
      ids.add(`p:${phrase.phraseId}`);
      const aligned = phrase.words?.length ? phrase.words : [phrase];
      const numericProof = inputs.speechTiming.reconciliation?.schemaVersion === 3 && inputs.speechTiming.reconciliation.algorithmVersion === 4;
      const measuredText = numericProof ? projectMeasuredNumericText([phrase]).text : phrase.words?.map(w => w.text).join(" ") ?? phrase.text;
      if (phrase.words?.length && !same(lexicalTokens(phrase.text), lexicalTokens(measuredText))) return fail("Phrase/word text conflicts.", first, segment);
      for (const unit of aligned) {
        const wordId = "wordId" in unit ? unit.wordId : undefined;
        if (wordId !== undefined && (!wordId || ids.has(`w:${wordId}`))) return fail("Duplicate word identity.", first, segment);
        if (wordId !== undefined) ids.add(`w:${wordId}`);
        const lexical = lexicalTokens(unit.text);
        if (unit.provenance === "estimated" || (!lexical.length && !(wordId && numericSymbols.has(wordId))) || !Number.isFinite(unit.startSeconds) || !Number.isFinite(unit.endSeconds)
          || unit.startSeconds < 0 || unit.startSeconds < wordEnd - 1e-7 || unit.endSeconds <= unit.startSeconds || unit.endSeconds > segment.durationSeconds + 1e-7) return fail("Ambiguous or missing word timing.", first, segment);
        const from = segmentTokens.length;
        segmentTokens.push(...lexical);
        measuredTexts.push(unit.text);
        segmentUnits.push({ segmentId: segment.segmentId, section: segment.scriptSectionId, phraseId: phrase.phraseId, wordId,
          start: unit.startSeconds, end: unit.endSeconds, offset, from, to: segmentTokens.length, complete: false });
        wordEnd = unit.endSeconds;
      }
      previous = phrase.endSeconds;
    }
    const approvedOffset = stream.length;
    const proof = inputs.speechTiming.reconciliation;
    if (proof?.schemaVersion === 2 && proof.algorithmVersion === 3 || proof?.schemaVersion === 3 && proof.algorithmVersion === 4) {
      let selected;
      try { selected = effectiveCaptionSupport(inputs, segment.segmentId)!; }
      catch (error) { return fail((error as Error).message, first, segment); }
      if (Math.abs(selected.durationSeconds - segment.durationSeconds) > 1e-6)
        return fail("Effective and measured segment durations disagree.", first, segment);
      let covered = 0;
      for (const unit of selected.units) {
        const range = unit.approvedRange;
        if (range.tokenStart !== covered || range.tokenEnd < covered || range.tokenEnd > lexicalTokens(segment.text).length)
          return fail("Effective caption ranges do not cover the approved section.", first, segment);
        covered = range.tokenEnd;
        // These are original support IDs, never replacement-word IDs. The
        // acoustic reference resolves the entire indivisible support group.
        const outgoingWordId = unit.sourceWordIds.at(-1), incomingWordId = unit.sourceWordIds[0];
        units.push({ segmentId: segment.segmentId, section: segment.scriptSectionId,
          phraseId: unit.sourcePhraseIds.at(-1)!, wordId: outgoingWordId, incomingWordId,
          ...(unit.kind === "replacement-span" ? { spanId: unit.spanId } : {}),
          start: unit.startSeconds, end: unit.endSeconds, offset,
          from: approvedOffset + range.tokenStart, to: approvedOffset + range.tokenEnd,
          complete: completions.has(approvedOffset + range.tokenEnd) });
      }
      if (covered !== lexicalTokens(segment.text).length) return fail("Effective caption coverage is incomplete.", first, segment);
      stream.push(...lexicalTokens(segment.text));
      offset += segment.durationSeconds;
      continue;
    }
    const correspondence = matchPacingLexicalUnits({ approvedText: segment.text, measuredTexts,
      protectedEdges: new Set([...completions, ...ends].map(edge => edge - approvedOffset)) });
    if (correspondence.status === "blocked") {
      const at = correspondence.approvedIndex;
      const unit = segmentUnits[correspondence.observedUnit];
      const scene = scenes[ends.findIndex(end => end > approvedOffset + at)] ?? first;
      return fail(`Alignment text differs: approved "${lexicalTokens(segment.text).slice(at, at + 4).join(" ")}", observed "${measuredTexts.slice(correspondence.observedUnit, correspondence.observedUnit + 4).join(" ")}" at ${unit?.wordId ?? unit?.phraseId ?? "end of alignment"} (${unit?.start ?? segment.durationSeconds}s). Review the measured word before correcting source alignment.`, scene, segment);
    }
    for (const [i, mapped] of correspondence.units.entries()) {
      units.push({ ...segmentUnits[i], from: approvedOffset + mapped.from, to: approvedOffset + mapped.to,
        complete: mapped.endsGroup && completions.has(approvedOffset + mapped.to) });
    }
    stream.push(...lexicalTokens(segment.text));
    offset += segment.durationSeconds;
  }
  if (!same(stream, lexicalTokens(inputs.editorial.scriptSections.map(s => s.text).join(" ")))
    || !same(stream, lexicalTokens(scenes.map(s => s.narration).join(" ")))) return fail("Scene, script and alignment lexical coverage disagree.");
  // Validate original semantic assignment before considering displacement.
  for (const [i, scene] of scenes.entries()) {
    if (units.some(u => u.to > (ends[i - 1] ?? 0) && u.from < ends[i] && !scene.scriptSectionIds.includes(u.section as typeof scene.scriptSectionIds[number]))) return fail("Scene narration conflicts with section linkage.", scene);
  }
  const weights = scenes.map(s => s.endSeconds - s.startSeconds);
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  type Path = { cuts: number[]; lexical: number; time: number; ambiguous: boolean };
  let paths: Path[] = [{ cuts: [], lexical: 0, time: 0, ambiguous: false }];
  let weight = 0;
  const linked = (sceneIndex: number, start: number, end: number) => !units.some(u => u.from >= start && u.to <= end
    && !scenes[sceneIndex].scriptSectionIds.includes(u.section as typeof scenes[number]["scriptSectionIds"][number]));
  const rank = (a: Path, b: Path) => a.lexical - b.lexical || a.time - b.time;
  const tied = (a: Path, b: Path) => a.lexical === b.lexical && Math.abs(a.time - b.time) < 1e-7;
  for (let i = 0; i < scenes.length - 1; i++) {
    weight += weights[i];
    const target = offset * weight / totalWeight;
    const next: Path[] = [];
    for (let index = 0; index < units.length - 1; index++) {
      const out = units[index];
      const incoming = units[index + 1];
      if (!out.complete || out.to <= (ends[i - 1] ?? 0) || out.to >= ends[i + 1]
        || !scenes[i + 1].scriptSectionIds.includes(incoming.section as typeof scenes[number]["scriptSectionIds"][number])) continue;
      const candidates = paths.filter(path => {
        const previous = path.cuts.length ? units[path.cuts.at(-1)!].to : 0;
        return previous < out.to && linked(i, previous, out.to);
      }).map(path => ({ cuts: [...path.cuts, index],
        lexical: path.lexical + Math.abs(out.to - ends[i]),
        time: path.time + Math.abs(out.offset + out.end - target), ambiguous: path.ambiguous })).sort(rank);
      if (candidates[0]) next.push({ ...candidates[0], ambiguous: candidates[0].ambiguous || (candidates[1] !== undefined && tied(candidates[0], candidates[1])) });
    }
    paths = next;
    if (!paths.length) {
      const conflict = units.find(u => u.spanId && u.from < ends[i] && u.to > ends[i]);
      return fail(conflict ? `Scene boundary lies inside indivisible replacement ${conflict.spanId} (${conflict.start}–${conflict.end}s); no compatible complete-thought boundary preserves the scene linkage. Listen to the affected source section and review scene linkage.`
        : "No ordered complete-thought boundary preserves every scene's narration.", scenes[i]);
    }
  }
  paths = paths.filter(path => linked(scenes.length - 1, path.cuts.length ? units[path.cuts.at(-1)!].to : 0, stream.length)).sort(rank);
  const chosen = paths[0];
  if (!chosen || chosen.ambiguous || (paths[1] && tied(chosen, paths[1]))) return fail("No unambiguous ordered complete-thought boundary.");
  const boundaries = chosen.cuts.map((cut, i): SceneSpeechBoundary => {
    const out = units[cut]; const incoming = units[cut + 1];
    return { outgoingSceneId: scenes[i].sceneId, incomingSceneId: scenes[i + 1].sceneId,
      outgoingSegmentId: out.segmentId, incomingSegmentId: incoming.segmentId,
      outgoingPhraseId: out.phraseId, incomingPhraseId: incoming.phraseId,
      ...(out.wordId ? { outgoingWordId: out.wordId } : {}), ...((incoming.incomingWordId ?? incoming.wordId) ? { incomingWordId: incoming.incomingWordId ?? incoming.wordId } : {}),
      sourceSpeechEndSeconds: out.end, sourceNextSpeechSeconds: incoming.start };
  });
  return { status: "matched", boundaries };
}
