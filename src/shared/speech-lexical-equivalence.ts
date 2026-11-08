/** Pure correspondence between approved tokens and original measured units.
 * Only reviewed spelling/number equivalents may change token counts. No timing,
 * source text, persistence or fuzzy recognition correction is owned here.
 */
import { NUMERIC_SPEECH_POLICY, parseNumericSpeech, resolveNumericSpeechCounterpart, type NumericMeaning } from "./numeric-speech.js";
import { speechLexicalSpans } from "./speech-lexical-spans.js";
const lexicalPattern = /[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu;
/** Current-policy indices follow original spans, including attached combining
 * marks. Omitted policy retains frozen historical tokenization for replay. */
export const pacingLexicalTokens = (text: string, numericPolicy?: typeof NUMERIC_SPEECH_POLICY): string[] => tokenize(text, numericPolicy).map(t => t.text);
function tokenize(text: string, numericPolicy?: typeof NUMERIC_SPEECH_POLICY) {
  if (numericPolicy) return speechLexicalSpans(text).map(t => ({ text: t.text, numericAllowed: true }));
  const normalized = text.normalize("NFKC").toLowerCase().replaceAll("’", "'");
  return [...normalized.matchAll(lexicalPattern)].map(match => {
    const before = normalized.slice(0, match.index);
    const after = normalized.slice(match.index! + match[0].length);
    return { text: match[0], numericAllowed: !(/[$€£¥+]$|(?:^|[^\p{L}\p{N}])[-−]$|\d[.,/]$/u.test(before) || /^[%]|^[.,/]\d/u.test(after)) };
  });
}

const small = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const tens = "zero ten twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const smallOrdinal = "zeroth first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth".split(" ");
const tensOrdinal = "zeroth tenth twentieth thirtieth fortieth fiftieth sixtieth seventieth eightieth ninetieth".split(" ");
const numberWords = new Set([...small, ...tens, ...smallOrdinal, ...tensOrdinal, "hundred", "hundredth", "thousand", "thousandth", "oh"]);
export const isSpeechNumericToken = (text: string) => numberWords.has(text) || /^\d+(?:st|nd|rd|th)?$/u.test(text);

function cardinal(n: number): string[][] {
  if (n < 20) return [[small[n]]];
  if (n < 100) return [[tens[Math.floor(n / 10)], ...(n % 10 ? [small[n % 10]] : [])]];
  const scale = n < 1000 ? 100 : 1000;
  const head = [...cardinal(Math.floor(n / scale))[0], scale === 100 ? "hundred" : "thousand"];
  const rest = n % scale;
  if (!rest) return [head];
  return cardinal(rest).flatMap(tail => [[...head, ...tail], [...head, "and", ...tail]]);
}
function ordinal(n: number): string[][] {
  if (n < 20) return [[smallOrdinal[n]]];
  if (n < 100) return n % 10 ? [[tens[Math.floor(n / 10)], smallOrdinal[n % 10]]] : [[tensOrdinal[n / 10]]];
  const scale = n < 1000 ? 100 : 1000;
  const head = cardinal(Math.floor(n / scale))[0];
  if (n % scale === 0) return [[...head, scale === 100 ? "hundredth" : "thousandth"]];
  return ordinal(n % scale).flatMap(tail => [[...head, scale === 100 ? "hundred" : "thousand", ...tail], [...head, scale === 100 ? "hundred" : "thousand", "and", ...tail]]);
}
function representations(token: string): string[][] {
  const match = /^(0|[1-9]\d{0,3})(st|nd|rd|th)?$/u.exec(token);
  if (!match) return [];
  const n = Number(match[1]);
  if (match[2]) {
    const suffix = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
    return match[2] === suffix ? ordinal(n) : [];
  }
  const forms = cardinal(n);
  if (n >= 1000) {
    const head = cardinal(Math.floor(n / 100))[0];
    const rest = n % 100;
    forms.push([...head, ...(rest === 0 ? ["hundred"] : rest < 10 ? ["oh", small[rest]] : cardinal(rest)[0])]);
  }
  return forms;
}
// Explicit reviewed spelling only. Arbitrary concatenation would equate
// different expressions such as “now here” and “nowhere”.
const compoundForms = [["photoelectric"], ["photo", "electric"]];
// Reviewed proper-name transliteration emitted by English speech recognition.
// Keep this explicit: stripping accents globally can equate different words.
const nameForms = [["schrödinger"], ["schrodinger"]];
// Tiny English Whisper renders this instrument name phonetically. Require the
// full name so this does not permit arbitrary isolated word substitutions.
const instrumentForms = [["geiger", "counter"], ["jiger", "counter"]];
type Group = { approvedStart: number; approvedEnd: number; observedStart: number; observedEnd: number };
export type PacingLexicalCorrespondence =
  | { status: "matched"; units: readonly { from: number; to: number; endsGroup: boolean }[] }
  | { status: "blocked"; approvedIndex: number; observedUnit: number };

/** Match complete bounded expressions, preserving indivisible measured units.
 * Protected approved edges include scene and sentence boundaries. Every
 * nonidentical span must have one unambiguous correspondence within those edges.
 */
export function matchPacingLexicalUnits(input: {
  approvedText: string;
  measuredTexts: readonly string[];
  protectedEdges: ReadonlySet<number>;
  /** Explicit opt-in: recorded reconciliation continues using frozen legacy semantics. */
  numericPolicy?: typeof NUMERIC_SPEECH_POLICY;
}): PacingLexicalCorrespondence {
  if (input.numericPolicy) return matchCurrentNumericUnits(input);
  const approved = tokenize(input.approvedText);
  const observed = input.measuredTexts.flatMap((text, unit) => tokenize(text).map(t => ({ ...t, unit })));
  const matches = (tokens: readonly { text: string }[], at: number, form: readonly string[]) => form.every((t, i) => tokens[at+i]?.text === t);
  const numberEdge = (tokens: readonly { text: string }[], at: number) => {
    const before = tokens[at-1]?.text, after = tokens[at]?.text;
    return !(before && after && ((isSpeechNumericToken(before) && isSpeechNumericToken(after))
      || (isSpeechNumericToken(before) && after === "and" && isSpeechNumericToken(tokens[at+1]?.text ?? ""))
      || (before === "and" && isSpeechNumericToken(tokens[at-2]?.text ?? "") && isSpeechNumericToken(after))));
  };
  const groups: Group[] = [];
  let a = 0, b = 0;
  while (a < approved.length && b < observed.length) {
    if (approved[a].text === observed[b].text) {
      groups.push({ approvedStart: a++, approvedEnd: a, observedStart: b++, observedEnd: b });
      continue;
    }
    const candidates = new Map<string, [number, number]>();
    const add = (na: number, nb: number, numeric = false) => {
      if ([...input.protectedEdges].some(edge => edge > a && edge < na)) return;
      if (numeric && (!approved.slice(a, na).every(t => t.numericAllowed) || !observed.slice(b, nb).every(t => t.numericAllowed)
        || !numberEdge(approved, a) || !numberEdge(approved, na) || !numberEdge(observed, b) || !numberEdge(observed, nb))) return;
      candidates.set(`${na}:${nb}`, [na, nb]);
    };
    for (const form of representations(approved[a].text)) if (matches(observed, b, form)) add(a + 1, b + form.length, true);
    for (const form of representations(observed[b].text)) if (matches(approved, a, form)) add(a + form.length, b + 1, true);
    for (const forms of [compoundForms, nameForms, instrumentForms]) for (const [left, right] of [forms, [...forms].reverse()]) {
      if (matches(approved, a, left) && matches(observed, b, right)) add(a + left.length, b + right.length);
    }
    if (candidates.size !== 1) return { status: "blocked", approvedIndex: a, observedUnit: observed[b].unit };
    const [na, nb] = [...candidates.values()][0];
    groups.push({ approvedStart: a, approvedEnd: na, observedStart: b, observedEnd: nb });
    a = na; b = nb;
  }
  if (a !== approved.length || b !== observed.length) return { status: "blocked", approvedIndex: a, observedUnit: observed[b]?.unit ?? input.measuredTexts.length - 1 };
  return { status: "matched", units: input.measuredTexts.map((_, unit) => {
    const start = observed.findIndex(t => t.unit === unit);
    const end = observed.findLastIndex(t => t.unit === unit) + 1;
    const first = groups.find(g => g.observedStart <= start && g.observedEnd > start)!;
    const last = groups.find(g => g.observedStart < end && g.observedEnd >= end)!;
    return { from: first.approvedStart, to: last.approvedEnd, endsGroup: last.observedEnd === end };
  }) };
}

function meaningKey(meaning: NumericMeaning): string {
  return JSON.stringify(meaning, Object.keys(meaning).sort());
}

/** One semantic authority for complete expressions on both sides. The legacy
 * branch above remains unchanged until versioned consumers explicitly opt in. */
function matchCurrentNumericUnits(input: {
  approvedText: string; measuredTexts: readonly string[]; protectedEdges: ReadonlySet<number>;
}): PacingLexicalCorrespondence {
  const approved = tokenize(input.approvedText, NUMERIC_SPEECH_POLICY);
  const observed = input.measuredTexts.flatMap((text, unit) => tokenize(text, NUMERIC_SPEECH_POLICY).map(t => ({ ...t, unit })));
  const left = parseNumericSpeech(input.approvedText, { policy: NUMERIC_SPEECH_POLICY, sourceId: "approved" }).expressions;
  const right = parseNumericSpeech(input.measuredTexts.join(" "), { policy: NUMERIC_SPEECH_POLICY, sourceId: "measured" }).expressions;
  const groups: Group[] = [];
  let a = 0, b = 0;
  const blocked = (): PacingLexicalCorrespondence => ({ status: "blocked", approvedIndex: a, observedUnit: observed[b]?.unit ?? Math.max(0, input.measuredTexts.length - 1) });
  while (a < approved.length && b < observed.length) {
    const ae = left.find(e => e.tokenRange.start <= a && e.tokenRange.end > a);
    const be = right.find(e => e.tokenRange.start <= b && e.tokenRange.end > b);
    let na = a + 1, nb = b + 1;
    if (ae || be) {
      if (ae?.status !== "parsed" || be?.status !== "parsed" || ae.tokenRange.start !== a || be.tokenRange.start !== b) return blocked();
      const leftMeaning = resolveNumericSpeechCounterpart(input.approvedText, ae, be, { policy: NUMERIC_SPEECH_POLICY, sourceId: "approved" });
      const rightMeaning = resolveNumericSpeechCounterpart(input.measuredTexts.join(" "), be, ae, { policy: NUMERIC_SPEECH_POLICY, sourceId: "measured" });
      if (leftMeaning.status !== "parsed" || rightMeaning.status !== "parsed"
        || meaningKey(leftMeaning.meaning) !== meaningKey(rightMeaning.meaning)) return blocked();
      na = ae.tokenRange.end; nb = be.tokenRange.end;
    } else if (approved[a].text !== observed[b].text) {
      const candidates = new Map<string, [number, number]>();
      for (const forms of [compoundForms, nameForms, instrumentForms]) for (const [x, y] of [forms, [...forms].reverse()]) {
        if (x.every((t, i) => approved[a + i]?.text === t) && y.every((t, i) => observed[b + i]?.text === t))
          candidates.set(`${a + x.length}:${b + y.length}`, [a + x.length, b + y.length]);
      }
      if (candidates.size !== 1) return blocked();
      [na, nb] = [...candidates.values()][0];
    }
    if ([...input.protectedEdges].some(edge => edge > a && edge < na)) return blocked();
    groups.push({ approvedStart: a, approvedEnd: na, observedStart: b, observedEnd: nb });
    a = na; b = nb;
  }
  if (a !== approved.length || b !== observed.length || input.measuredTexts.some((_, unit) => !observed.some(t => t.unit === unit))) return blocked();
  return { status: "matched", units: input.measuredTexts.map((_, unit) => {
    const start = observed.findIndex(t => t.unit === unit), end = observed.findLastIndex(t => t.unit === unit) + 1;
    const first = groups.find(g => g.observedStart <= start && g.observedEnd > start)!;
    const last = groups.find(g => g.observedStart < end && g.observedEnd >= end)!;
    return { from: first.approvedStart, to: last.approvedEnd, endsGroup: last.observedEnd === end };
  }) };
}
