/** Shared versioned English numeric semantics, original ranges and bounded
 * synthesis reading intent. Owns no persistence, model scores or measured timing. */
import { speechLexicalSpans } from "./speech-lexical-spans.js";
import { hashText } from "../schemas/manifest-serialization.js";
export const NUMERIC_SPEECH_POLICY = "english-numeric-speech-v1" as const;
export const NUMERIC_NOTATION_LIMIT = 64;
export const NUMERIC_SPOKEN_LIMIT = 512;
export type NumericSign = "none" | "minus" | "plus";
export type NumericCurrency = "USD" | "EUR" | "GBP" | "JPY";
export type NumericMeaning =
  | { readonly kind: "cardinal" | "ordinal" | "year"; readonly integer: string; readonly sign: NumericSign }
  | { readonly kind: "decimal" | "percentage"; readonly integer: string; readonly fraction: string; readonly sign: NumericSign }
  | { readonly kind: "money"; readonly integer: string; readonly fraction: string; readonly sign: NumericSign; readonly currency: NumericCurrency }
  | { readonly kind: "date"; readonly year: string; readonly month: string; readonly day: string }
  | { readonly kind: "decade"; readonly startYear: string; readonly qualifier?: "early" | "mid" | "late" }
  | { readonly kind: "digits"; readonly digits: string };
export interface NumericRange { readonly start: number; readonly end: number }

export const NUMERIC_PHRASE_GROUPING_POLICY = "english-numeric-phrase-grouping-v1" as const;
export type NumericPhraseGrouping =
  | { readonly kind: "count-with-modifier"; readonly count: string; readonly countedUnit: string;
      readonly modifier: { readonly count: string; readonly unit: string } }
  | { readonly kind: "ordinal-with-count"; readonly ordinal: string; readonly count: string; readonly countedUnit: string }
  | { readonly kind: "cardinal-with-article"; readonly article: "a"; readonly count: string; readonly countedUnit?: string };

export interface ReviewedNumericPhrase {
  readonly policy: typeof NUMERIC_PHRASE_GROUPING_POLICY;
  readonly range: NumericRange;
  readonly grouping: NumericPhraseGrouping;
  readonly spokenText: string;
}

export interface ReviewRejectedNumericPhraseInput {
  readonly text: string;
  readonly options: Pick<NumericParseOptions, "policy" | "sourceId">;
  readonly expressionId: string;
  /** Ranges already owned by other current reviews in this section. */
  readonly occupiedRanges?: readonly NumericRange[];
  readonly selection?: { readonly range: NumericRange; readonly grouping?: NumericPhraseGrouping };
}

export type ReviewRejectedNumericPhraseResult =
  | RejectedNumericPhraseReview
  | { readonly status: "valid"; readonly phrase: ReviewedNumericPhrase }
  | { readonly status: "blocked"; readonly expressionId: string;
      readonly code: "numeric-expression-unsupported" | "numeric-pronunciation-required" | "numeric-semantic-conflict";
      readonly message: string };

export interface RejectedNumericPhraseReview {
  readonly status: "ready";
  readonly range: NumericRange;
  readonly context: { readonly range: NumericRange; readonly text: string };
  readonly suggestion?: ReviewedNumericPhrase;
}

/** Interpretation belongs to an exact occurrence, never to every equal value. */
export interface NumericInterpretation {
  readonly range: NumericRange;
  readonly currency?: NumericCurrency;
  readonly dateOrder?: "month-day" | "day-month";
  readonly numberMode?: "cardinal" | "year" | "digits";
}
export interface NumericParseCompatibility {
  readonly legacyDecades?: true;
  readonly legacyHyphenatedNumbers?: true;
}
export const legacyNumericParseOptions = [
  { legacyHyphenatedNumbers: true },
  { legacyHyphenatedNumbers: true, legacyDecades: true }
] as const;
export interface NumericParseOptions extends NumericParseCompatibility {
  readonly policy: typeof NUMERIC_SPEECH_POLICY;
  readonly sourceId: string;
  readonly interpretations?: readonly NumericInterpretation[];
}
export interface NumericReading {
  readonly readingId: string;
  readonly spokenText: string;
  /** Explicit interpretation of an alternative, never evidence of past speech. */
  readonly interpretation?: Omit<NumericInterpretation, "range">;
  readonly selectionReason: "cardinal-default" | "year-context" | "decade" | "digit-sequence" | "explicit-interpretation" | "ordinal" | "decimal-precision" | "percentage" | "currency" | "calendar-date";
}
interface ExpressionSource {
  readonly expressionId: string;
  readonly text: string;
  /** Half-open UTF-16 and lexical-token offsets in the original segment. */
  readonly range: NumericRange;
  readonly tokenRange: NumericRange;
}
export type NumericExpression = ExpressionSource & (
  | { readonly status: "parsed"; readonly meaning: NumericMeaning; readonly readings: readonly NumericReading[]; readonly defaultReadingId: string }
  | { readonly status: "unsupported"; readonly code: "numeric-expression-unsupported"; readonly reason: string }
  | { readonly status: "choice-required"; readonly code: "numeric-pronunciation-required"; readonly reason: string;
      readonly interpretationChoices: readonly Omit<NumericInterpretation, "range">[] }
);
export type ReviewedWording = { readonly kind: "as-written" } | { readonly kind: "spoken"; readonly text: string };
export function isReviewedWording(value: unknown): value is ReviewedWording {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const choice = value as Record<string, unknown>;
  if (choice.kind === "as-written") return Object.keys(choice).length === 1;
  return choice.kind === "spoken" && Object.keys(choice).length === 2 && typeof choice.text === "string"
    && choice.text.length <= NUMERIC_SPOKEN_LIMIT && choice.text.trim().length > 0;
}
type SemanticResult =
  | { status: "parsed"; meaning: NumericMeaning }
  | { status: "unsupported"; code: "numeric-expression-unsupported"; reason: string }
  | { status: "choice-required"; code: "numeric-pronunciation-required"; reason: string; interpretationChoices: readonly Omit<NumericInterpretation, "range">[] };
const unsupported = (reason: string): SemanticResult => ({ status: "unsupported", code: "numeric-expression-unsupported", reason });
const choice = (reason: string, interpretationChoices: readonly Omit<NumericInterpretation, "range">[]): SemanticResult => ({ status: "choice-required", code: "numeric-pronunciation-required", reason, interpretationChoices });
const parsed = (meaning: NumericMeaning): SemanticResult => ({ status: "parsed", meaning });
const small = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const tens = "zero ten twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const decadeWords = ["", "tens", ...tens.slice(2).map(word => word.slice(0, -1) + "ies")];
const decadeNotation = /^([1-9]\d[1-9]0)['’]?s$/iu;
export const isSpeechDecadeToken = (text: string): boolean =>
  /^\d{4}['’]?s$/iu.test(text) || decadeWords.indexOf(text.toLowerCase()) > 0;
const ordinals = "zeroth first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth".split(" ");
const tensOrdinals = "zeroth tenth twentieth thirtieth fortieth fiftieth sixtieth seventieth eightieth ninetieth".split(" ");
const scales: Record<string, bigint> = { billion: 1000000000n, million: 1000000n, thousand: 1000n };
const months = "january february march april may june july august september october november december".split(" ");
const ordinalToCardinal = new Map([...ordinals.map((word, i) => [word, small[i]] as const),
  ...tensOrdinals.map((word, i) => [word, tens[i]] as const),
  ...["hundred", "thousand", "million", "billion"].map(word => [word + "th", word] as const)]);
const numericWords = new Set([...small, ...tens, ...ordinalToCardinal.keys(), ...Object.keys(scales), "hundred", "oh", "point", "minus", "plus", "percent",
  "dollar", "dollars", "euro", "euros", "pound", "pounds", "yen", "cent", "cents", "penny", "pence", "and"]);
const tokenCount = (s: string) => speechLexicalSpans(s).length;
const valueWithinLimit = (s: string) => BigInt(s) <= 999999999999n;

function belowHundred(words: readonly string[]): bigint | undefined {
  if (words.length === 1 && small.includes(words[0])) return BigInt(small.indexOf(words[0]));
  if (words.length === 1 && tens.indexOf(words[0]) >= 2) return BigInt(tens.indexOf(words[0]) * 10);
  if (words.length === 2 && tens.indexOf(words[0]) >= 2 && small.indexOf(words[1]) >= 1 && small.indexOf(words[1]) <= 9)
    return BigInt(tens.indexOf(words[0]) * 10 + small.indexOf(words[1]));
}
function belowThousand(words: readonly string[]): bigint | undefined {
  if (words[1] !== "hundred") return belowHundred(words);
  const head = small.indexOf(words[0]);
  if (head < 1 || head > 9) return;
  let rest = words.slice(2);
  if (!rest.length) return BigInt(head * 100);
  if (rest[0] === "and") rest = rest.slice(1);
  const tail = belowHundred(rest);
  if (tail === undefined || tail === 0n) return;
  return BigInt(head * 100) + tail;
}
function spokenInteger(words: readonly string[]): string | undefined {
  let total = 0n, previous = 1000000000000n, offset = 0;
  for (let i = 0; i < words.length; i++) {
    const scale = scales[words[i]];
    if (!scale) continue;
    const group = belowThousand(words.slice(offset, i));
    if (scale >= previous || group === undefined || group === 0n) return;
    total += group * scale;
    previous = scale;
    offset = i + 1;
  }
  if (offset < words.length) {
    let tail = words.slice(offset);
    if (offset && tail[0] === "and") tail = tail.slice(1);
    const group = belowThousand(tail);
    if (group === undefined || (offset && group === 0n)) return;
    total += group;
  } else if (!offset) return;
  return total <= 999999999999n ? String(total) : undefined;
}
function spokenYear(words: readonly string[]): string | undefined {
  const direct = spokenInteger(words);
  if (direct && BigInt(direct) >= 1000n && BigInt(direct) <= 2099n) return direct;
  for (let split = 1; split < words.length; split++) {
    const head = belowHundred(words.slice(0, split));
    if (head === undefined || head < 10n || head > 20n) continue;
    const rest = words.slice(split);
    let tail: bigint | undefined;
    if (rest.length === 1 && rest[0] === "hundred") tail = 0n;
    else if (rest.length === 2 && rest[0] === "oh" && small.indexOf(rest[1]) >= 1 && small.indexOf(rest[1]) <= 9)
      tail = BigInt(small.indexOf(rest[1]));
    else {
      tail = belowHundred(rest);
      if (tail !== undefined && tail < 10n) tail = undefined;
    }
    if (tail !== undefined && head * 100n + tail <= 2099n) return String(head * 100n + tail);
  }
}
function calendar(year: string, month: string, day: string): SemanticResult {
  const y = Number(year), m = Number(month), d = Number(day);
  const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (!/^\d{4}$/.test(year) || y === 0 || m < 1 || m > 12 || d < 1 || d > days[m - 1]) return unsupported("Invalid calendar date.");
  return parsed({ kind: "date", year, month: String(m).padStart(2, "0"), day: String(d).padStart(2, "0") });
}
function ordinalSuffix(n: string): string {
  const last = Number(n.slice(-2));
  return last >= 11 && last <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[last % 10] ?? "th";
}
function notation(text: string, interpretation: NumericInterpretation | undefined, yearCue: boolean): SemanticResult {
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (m) return calendar(m[1], m[2], m[3]);
  m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (m) {
    if (!interpretation?.dateOrder) {
      const valid = [calendar(m[3], m[1], m[2]), calendar(m[3], m[2], m[1])].some(r => r.status === "parsed");
      return valid ? choice("Select month-day or day-month date interpretation.", [{ dateOrder: "month-day" }, { dateOrder: "day-month" }]) : unsupported("Invalid calendar date.");
    }
    return calendar(m[3], m[interpretation.dateOrder === "month-day" ? 1 : 2], m[interpretation.dateOrder === "month-day" ? 2 : 1]);
  }
  m = /^(?:(USD|EUR|GBP|JPY)\s+|([$€£¥]))?([+-]?)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(st|nd|rd|th)?(%)?$/i.exec(text);
  if (!m) return unsupported("Unsupported complete numeric notation; check grouping, suffix, date, fraction or identifier.");
  const integer = m[4].replaceAll(",", ""), fraction = m[5] ?? "";
  const sign: NumericSign = m[3] === "-" ? "minus" : m[3] === "+" ? "plus" : "none";
  if (!m[1] && !m[2] && !m[5] && !m[6] && !m[7]
    && (interpretation?.numberMode === "digits" || (integer.length > 1 && integer[0] === "0"))) {
    if (sign !== "none" || m[4].includes(",")) return unsupported("Digit sequences cannot carry a sign or integer grouping.");
    return parsed({ kind: "digits", digits: integer });
  }
  if (!valueWithinLimit(integer)) return unsupported("Absolute integer exceeds 999999999999.");
  const canonical = BigInt(integer).toString();
  const currency = m[1]?.toUpperCase() as NumericCurrency | undefined ?? ({ "€": "EUR", "£": "GBP" } as const)[m[2] as "€" | "£"];
  if (m[1] || m[2]) {
    if (m[6] || m[7]) return unsupported("Currency cannot also be an ordinal or percentage.");
    if ((m[2] === "$" && interpretation?.currency && interpretation.currency !== "USD")
      || (m[2] === "¥" && interpretation?.currency && interpretation.currency !== "JPY")) return unsupported("Currency interpretation is incompatible with its symbol.");
    const selected = currency ?? interpretation?.currency;
    if (!selected) return choice("Select the currency explicitly before choosing spoken wording.", [{ currency: m[2] === "$" ? "USD" : "JPY" }]);
    if ((selected === "JPY" && fraction.length) || fraction.length > 2) return unsupported("Unsupported currency minor-unit precision.");
    return parsed({ kind: "money", integer: canonical, fraction, sign, currency: selected });
  }
  if (fraction.length > 6) return unsupported("Decimal precision exceeds six fractional digits.");
  if (m[6]) {
    if (fraction || m[7] || sign !== "none" || m[6].toLowerCase() !== ordinalSuffix(integer)) return unsupported("Invalid ordinal suffix or combined notation.");
    return parsed({ kind: "ordinal", integer: canonical, sign });
  }
  if (m[7]) return parsed({ kind: "percentage", integer: canonical, fraction, sign });
  if (fraction) return parsed({ kind: "decimal", integer: canonical, fraction, sign });
  const isYear = interpretation?.numberMode === "year" || (interpretation?.numberMode !== "cardinal" && yearCue && /^\d{4}$/.test(integer) && BigInt(integer) >= 1000n && BigInt(integer) <= 2099n);
  if (isYear && (sign !== "none" || !/^\d{4}$/.test(integer) || BigInt(integer) < 1000n || BigInt(integer) > 2099n)) return unsupported("Year readings require an unsigned four-digit year from 1000 through 2099.");
  return parsed({ kind: isYear ? "year" : "cardinal", integer: canonical, sign });
}
function speech(text: string, interpretation: NumericInterpretation | undefined, yearCue: boolean): SemanticResult {
  let words = text.toLowerCase().split(/[\s-]+/);
  const sign: NumericSign = words[0] === "minus" || words[0] === "plus" ? words.shift() as NumericSign : "none";
  const unit = words.findIndex(w => ["dollar", "dollars", "euro", "euros", "pound", "pounds", "yen"].includes(w));
  if (unit >= 0) {
    const amountWords = words.slice(0, unit);
    const integer = spokenInteger(amountWords);
    const currency: NumericCurrency = words[unit].startsWith("dollar") ? "USD" : words[unit].startsWith("euro") ? "EUR" : words[unit].startsWith("pound") ? "GBP" : "JPY";
    let fraction = "";
    const rest = words.slice(unit + 1);
    if (amountWords.includes("point") && !rest.length && currency !== "JPY") {
      const amount = speech(amountWords.join(" "), undefined, false);
      if (amount.status !== "parsed" || amount.meaning.kind !== "decimal" || amount.meaning.fraction.length > 2) return unsupported("Invalid currency decimal precision.");
      return parsed({ kind: "money", integer: amount.meaning.integer, fraction: amount.meaning.fraction, currency, sign });
    }
    if (rest.length) {
      const minor = spokenInteger(rest.slice(1, -1));
      const minorUnits = currency === "GBP" ? ["penny", "pence"] : ["cent", "cents"];
      if (currency === "JPY" || rest[0] !== "and" || !minorUnits.includes(rest.at(-1)!) || minor === undefined || BigInt(minor) > 99n) return unsupported("Invalid complete monetary wording.");
      fraction = minor.padStart(2, "0");
    }
    return integer === undefined ? unsupported("Invalid currency amount.") : parsed({ kind: "money", integer, fraction, currency, sign });
  }
  const percent = words.at(-1) === "percent";
  if (percent) words = words.slice(0, -1);
  const point = words.indexOf("point");
  if (point >= 0) {
    const integer = spokenInteger(words.slice(0, point));
    const digits = words.slice(point + 1).map(w => small.indexOf(w));
    if (integer === undefined || !digits.length || digits.length > 6 || digits.some(d => d < 0 || d > 9)) return unsupported("Decimal wording requires one through six spoken fractional digits.");
    return parsed({ kind: percent ? "percentage" : "decimal", integer, fraction: digits.join(""), sign });
  }
  if (percent) {
    const integer = spokenInteger(words);
    return integer === undefined ? unsupported("Invalid percentage.") : parsed({ kind: "percentage", integer, fraction: "", sign });
  }
  if (ordinalToCardinal.has(words.at(-1)!)) {
    const integer = spokenInteger([...words.slice(0, -1), ordinalToCardinal.get(words.at(-1)!)!]);
    return integer === undefined || sign !== "none" ? unsupported("Invalid ordinal wording.") : parsed({ kind: "ordinal", integer, sign });
  }
  if ((words.length > 1 || interpretation?.numberMode === "digits") && words.every(w => small.indexOf(w) >= 0 && small.indexOf(w) <= 9)) {
    if (sign !== "none" || words.length > 64) return unsupported("Digit sequence is signed or exceeds 64 digits.");
    return parsed({ kind: "digits", digits: words.map(w => small.indexOf(w)).join("") });
  }
  const integer = spokenInteger(words), year = spokenYear(words);
  if (interpretation?.numberMode === "year" || (yearCue && year !== undefined && interpretation?.numberMode !== "cardinal") || (integer === undefined && year !== undefined)) {
    return year === undefined || sign !== "none" ? unsupported("Invalid year wording.") : parsed({ kind: "year", integer: year, sign });
  }
  return integer === undefined ? unsupported("Invalid complete English numeric wording.") : parsed({ kind: "cardinal", integer, sign });
}
function semantics(text: string, interpretation: NumericInterpretation | undefined, yearCue: boolean): SemanticResult {
  if (months.includes(text.split(/\s+/)[0].toLowerCase())) {
    const words = text.replaceAll(",", "").split(/\s+/);
    const month = String(months.indexOf(words[0].toLowerCase()) + 1);
    if (/^\d+(?:st|nd|rd|th)?$/.test(words[1] ?? "") && /^\d{4}$/.test(words[2] ?? "") && words.length === 3) {
      const day = notation(words[1], undefined, false);
      return day.status === "parsed" && "integer" in day.meaning ? calendar(words[2], month, day.meaning.integer) : unsupported("Invalid calendar day.");
    }
    for (let split = 2; split < words.length; split++) {
      const day = speech(words.slice(1, split).join(" "), undefined, false);
      const yearWords = words.slice(split).map(w => w.toLowerCase());
      const year = spokenYear(yearWords) ?? spokenInteger(yearWords);
      if (day.status === "parsed" && day.meaning.kind === "ordinal" && year) return calendar(year.padStart(4, "0"), month, day.meaning.integer);
    }
    return unsupported("Invalid complete calendar date.");
  }
  return /\d/.test(text) ? notation(text, interpretation, yearCue) : speech(text, interpretation, yearCue);
}

type ReviewedPhraseMeaning =
  | { readonly kind: "lexical"; readonly word: string }
  | { readonly kind: "month-day"; readonly month: string; readonly day: string }
  | { readonly kind: "conjunction"; readonly operands: readonly NumericMeaning[] };

function reviewedPhraseMeaning(text: string, measured = false): ReviewedPhraseMeaning | undefined {
  const grammar = measured ? /^[a-z0-9]+(?:[ \t-]+[a-z0-9]+)*$/i : /^[a-z]+(?:[ \t-]+[a-z]+)*$/i;
  if (text.length > NUMERIC_SPOKEN_LIMIT || !grammar.test(text) || measured && /(?:\d-|-[ \t]*\d)/u.test(text)) return;
  const words = text.toLowerCase().split(/[ \t-]+/);
  if (words.length === 1) {
    // A stranded decimal separator has no numeric operands. Its only safe
    // review is lexical identity with the original word.
    const example = speech(`one ${words[0]} one`, undefined, false);
    if (example.status === "parsed" && example.meaning.kind === "decimal") return { kind: "lexical", word: words[0] };
    return;
  }
  const month = months.indexOf(words[0]) + 1;
  if (month) {
    const dayText = words.slice(1).join(" ");
    const day = measured && /^(?:[1-9]\d?)(?:st|nd|rd|th)?$/u.test(dayText)
      ? notation(dayText, undefined, false) : speech(dayText, undefined, false);
    if (day.status === "parsed" && (day.meaning.kind === "ordinal" || measured && /^\d+$/u.test(dayText) && day.meaning.kind === "cardinal")) {
      // Check the month/day pair in a leap year without introducing a year
      // into an approved phrase that specifies none.
      const date = calendar("2000", String(month), day.meaning.integer);
      if (date.status === "parsed" && date.meaning.kind === "date") return { kind: "month-day", month: date.meaning.month, day: date.meaning.day };
    }
    return;
  }
  const parts = words.join(" ").split(" and ");
  if (parts.length < 2) return;
  const operands: NumericMeaning[] = [];
  for (const [index, part] of parts.entries()) {
    const operand = measured && /^(?:0|[1-9]\d*)(?:st|nd|rd|th)?$/u.test(part)
      ? notation(part, undefined, false) : speech(part, undefined, false);
    if (operand.status !== "parsed") return;
    // A parse across an apparent conjunction makes this split ambiguous.
    if (index && speech(`${parts[index - 1]} and ${part}`, undefined, false).status === "parsed") return;
    operands.push(operand.meaning);
  }
  return { kind: "conjunction", operands };
}

/** Match one complete original measured phrase to the verified expected
 * reading. Digit notation is permitted only where the full profile supplies
 * unambiguous date fields or ordered numeric operands. */
export function matchesReviewedMeasuredWording(expected: string, observed: string): boolean {
  const meaning = reviewedPhraseMeaning(expected);
  const measured = observed.trim().replace(/[.,!?;:]$/u, "");
  return meaning !== undefined && JSON.stringify(meaning) === JSON.stringify(reviewedPhraseMeaning(measured, true));
}

/** Validate an explicit review of a complete rejected occurrence. Keep
 * the submitted spelling for synthesis after checking all constituents. */
export function validateReviewedWording(expression: NumericExpression, choice: ReviewedWording):
  | { readonly status: "valid"; readonly spokenText: string }
  | { readonly status: "blocked"; readonly code: "numeric-expression-unsupported" | "numeric-pronunciation-required" | "numeric-semantic-conflict"; readonly message: string } {
  if (expression.status === "choice-required") return { status: "blocked", code: expression.code, message: expression.reason };
  const meaning = expression.status === "unsupported" ? reviewedPhraseMeaning(expression.text) : undefined;
  if (!meaning) return { status: "blocked", code: "numeric-expression-unsupported",
    message: "This range has no safe whole-phrase review. Use a supported reading or correct the approved text." };
  if (choice.kind === "as-written") return { status: "valid", spokenText: expression.text };
  const proposed = reviewedPhraseMeaning(choice.text);
  if (JSON.stringify(proposed) !== JSON.stringify(meaning)) return { status: "blocked", code: "numeric-semantic-conflict",
    message: "Use equivalent English wording that preserves the complete phrase, including the values, their order, qualifiers, signs, units, dates and negation." };
  return { status: "valid", spokenText: choice.text };
}
interface Piece { text: string; start: number; end: number }
const adjectiveSuffix = /^[-‑][\p{L}][\p{L}\p{M}]*(?:[-‑][\p{L}][\p{L}\p{M}]*)*$/u;
const secondsSuffix = /^[-‑]second$/iu;

/** Split only a complete numeric prefix from a lexical hyphen suffix. */
function hyphenatedNumberPieces(piece: Piece): Piece[] {
  for (const hyphen of [...piece.text.matchAll(/[-‑]/gu)].reverse()) {
    const index = hyphen.index!;
    const prefix = piece.text.slice(0, index), suffix = piece.text.slice(index);
    if (!prefix || !adjectiveSuffix.test(suffix) || !numericPiece(prefix)) continue;
    // “Twenty-second” is an ordinal. “One-second” and “25-second” have a unit.
    if (numericPiece(suffix) && (!secondsSuffix.test(suffix) || semantics(piece.text, undefined, false).status === "parsed")) continue;
    const number = semantics(prefix, undefined, false);
    if (number.status !== "parsed" || !["cardinal", "decimal", "ordinal"].includes(number.meaning.kind)) continue;
    return [{ text: prefix, start: piece.start, end: piece.start + index }, { text: suffix, start: piece.start + index, end: piece.end }];
  }
  return [piece];
}

export function hyphenatedNumberSuffixEnd(text: string, range: NumericRange): number | undefined {
  const suffix = /^\s*[-‑][\p{L}][\p{L}\p{M}]*(?:[-‑][\p{L}][\p{L}\p{M}]*)*/u.exec(text.slice(range.end));
  return suffix && (!numericPiece(suffix[0]) || secondsSuffix.test(suffix[0].trim())) ? range.end + suffix[0].length : undefined;
}
function parseDecade(text: string): Extract<NumericMeaning, { kind: "decade" }> | undefined {
  const prefix = /^(early|mid|late)[\s-]+/i.exec(text);
  const qualifier = prefix?.[1].toLowerCase() as "early" | "mid" | "late" | undefined;
  const core = text.slice(prefix?.[0].length ?? 0).toLowerCase();
  const notation = decadeNotation.exec(core);
  if (notation) return { kind: "decade", startYear: notation[1], ...(qualifier ? { qualifier } : {}) };
  const words = core.split(/[\s-]+/u);
  const decade = decadeWords.indexOf(words.at(-1)!);
  if (words.length < 2 || decade < 1) return;
  const head = belowHundred(words.slice(0, -1));
  const year = head !== undefined && head >= 10n ? String(head * 100n + BigInt(decade * 10))
    : spokenInteger([...words.slice(0, -1), tens[decade]]);
  if (year && /^[1-9]\d[1-9]0$/u.test(year)) return { kind: "decade", startYear: year, ...(qualifier ? { qualifier } : {}) };
}

function findDecade(pieces: readonly Piece[], start: number, text: string) {
  const first = pieces[start].text;
  const canStart = numericPiece(first) || /^(?:early|mid|late)$/i.test(first);
  if (!canStart && !first.includes("-")) return;
  const single = parseDecade(first);
  if (single) return { end: start + 1, meaning: single };
  if (!canStart) return;
  for (let end = start + 1; end < Math.min(pieces.length, start + 7); end++) {
    if (end > start && !/^[\s-]+$/u.test(text.slice(pieces[end - 1].end, pieces[end].start))) break;
    const meaning = parseDecade(text.slice(pieces[start].start, pieces[end].end));
    if (meaning) return { end: end + 1, meaning };
    if (end > start && !numericPiece(pieces[end].text)) break;
  }
}

function numericPiece(text: string): boolean {
  const numericParts = text.toLowerCase().split(/[-/+%‰$€£¥−]/u).filter(Boolean);
  return text.length > 0 && (/\p{N}/u.test(text) || /^(USD|EUR|GBP|JPY|[$€£¥+−-])$/i.test(text)
    || (numericParts.length > 0 && numericParts.every(w => numericWords.has(w))));
}
/** Parse complete expressions before lexical punctuation is discarded. Reads are
 * deterministic and keep source UTF-16 offsets; interpretation never edits text.
 * Bounded readings establish synthesis intent, never historical speech evidence. */
export function parseNumericSpeech(text: string, options: NumericParseOptions): { policy: typeof NUMERIC_SPEECH_POLICY; expressions: readonly NumericExpression[] } {
  const pieces: Piece[] = [...text.matchAll(/\S+/gu)].flatMap(m => {
    const leading = m[0].match(/^["“(\[]*/u)![0].length;
    const value = m[0].slice(leading).replace(/["”\])!?;:]+$/u, "").replace(/[.,]$/u, "");
    const piece = { text: value, start: m.index! + leading, end: m.index! + leading + value.length };
    return options.legacyHyphenatedNumbers ? [piece] : hyphenatedNumberPieces(piece);
  });
  const decades = options.legacyDecades ? [] : pieces.map((_, i) => findDecade(pieces, i, text));
  const isSeparatedSecondsSuffix = (index: number) => !options.legacyHyphenatedNumbers && index > 0 &&
    secondsSuffix.test(pieces[index].text) && numericPiece(pieces[index - 1].text) &&
    /^[\s]*$/u.test(text.slice(pieces[index - 1].end, pieces[index].start));
  const expressions: NumericExpression[] = [];
  for (let i = 0; i < pieces.length; i++) {
    const first = pieces[i], isMonth = months.includes(first.text.toLowerCase());
    const decade = decades[i];
    if (!decade && (!numericPiece(first.text) || first.text.toLowerCase() === "and" || isSeparatedSecondsSuffix(i)) && !isMonth) continue;
    if (isMonth && !numericPiece(pieces[i + 1]?.text ?? "")) continue;
    let end = decade?.end ?? i + 1;
    while (!decade && end < pieces.length && !decades[end] && !isSeparatedSecondsSuffix(end) && numericPiece(pieces[end].text)) {
      const separator = text.slice(pieces[end - 1].end, pieces[end].start);
      if (!(isMonth ? /^[\s,-]+$/ : /^[\s-]+$/).test(separator)) break;
      end++;
    }
    while (end > i + 1 && pieces[end - 1].text.toLowerCase() === "and") end--;
    const range = { start: first.start, end: pieces[end - 1].end };
    const original = text.slice(range.start, range.end);
    const interpretations = options.interpretations?.filter(it => it.range.start === range.start && it.range.end === range.end) ?? [];
    const limit = /\d/.test(original) ? NUMERIC_NOTATION_LIMIT : NUMERIC_SPOKEN_LIMIT;
    const before = text.slice(0, range.start), after = text.slice(range.end);
    const quantityContext = /,\d/.test(original) || /^\s+(?:items|people|units|years\s+old|dollars|euros|pounds|yen)\b/i.test(after)
      || (!options.legacyHyphenatedNumbers && hyphenatedNumberSuffixEnd(text, range) !== undefined);
    const yearCue = !quantityContext && /\b(?:in|year|since|during|born\s+in)\s+$/i.test(before);
    const result = original.length > limit ? unsupported(`Complete expression exceeds ${limit} UTF-16 code units.`)
      : options.policy !== NUMERIC_SPEECH_POLICY ? unsupported("Unsupported numeric policy version.")
      : interpretations.length > 1 ? unsupported("Conflicting interpretations target the same original range.")
      : quantityContext && interpretations[0]?.numberMode && interpretations[0].numberMode !== "cardinal"
        ? unsupported("Quantity/unit context cannot be reinterpreted as a year or digit sequence.")
      : decade ? interpretations.length ? unsupported("A decade cannot be reinterpreted as a different number family.") : parsed(decade.meaning)
        : semantics(original, interpretations[0], yearCue);
    const source = { expressionId: `numeric-expression-v1:${hashText(JSON.stringify([options.policy, options.sourceId, text, range.start, range.end])).slice(7)}`, text: original,
      range, tokenRange: { start: tokenCount(before), end: tokenCount(text.slice(0, range.end)) } };
    if (result.status === "parsed") {
      const readings = readingsFor(result.meaning, quantityContext, !!interpretations[0]);
      expressions.push({ ...source, ...result, readings, defaultReadingId: readings[0].readingId });
    } else expressions.push({ ...source, ...result });
    i = end - 1;
  }
  return { policy: NUMERIC_SPEECH_POLICY, expressions };
}

const modifierUnits = new Set([
  "second", "minute", "hour", "day", "week", "month", "year",
  "inch", "foot", "yard", "mile", "meter", "metre", "kilometer", "kilometre",
  "gram", "kilogram", "liter", "litre", "page", "word", "piece",
]);
const singularCountNouns = new Set([
  ...modifierUnits, "animal", "book", "box", "car", "case", "chapter", "child", "class", "event",
  "exercise", "group", "item", "lesson", "line", "man", "note", "person", "question", "record",
  "room", "row", "scene", "section", "session", "stage", "step", "story", "student", "task",
  "tooth", "unit", "verse", "visit", "volume", "woman",
]);
const irregularCountNouns: ReadonlyMap<string, string> = new Map([
  ["child", "children"], ["foot", "feet"], ["man", "men"], ["person", "people"],
  ["tooth", "teeth"], ["woman", "women"],
]);
const pluralCountNouns = new Set([...singularCountNouns].map(noun => irregularCountNouns.get(noun)
  ?? (/[bcdfghjklmnpqrstvwxyz]y$/u.test(noun) ? noun.slice(0, -1) + "ies"
    : /(?:ch|sh|ss|x|z)$/u.test(noun) ? noun + "es" : noun + "s")));

/** Bounded literal sentence context used to identify a reviewed occurrence. */
export function numericSpeechOccurrenceContext(text: string, range: NumericRange) {
  let leftLimit = Math.max(0, range.start - NUMERIC_SPOKEN_LIMIT);
  if (leftLimit && /\S/u.test(text[leftLimit - 1])) {
    leftLimit += /^\S*/u.exec(text.slice(leftLimit, range.start))![0].length;
  }
  const rightLimit = range.end + NUMERIC_SPOKEN_LIMIT;
  const left = text.slice(leftLimit, range.start);
  const rawRight = text.slice(range.end, rightLimit);
  const right = rightLimit < text.length && /\S/u.test(text[rightLimit]) ? rawRight.replace(/\S+$/u, "") : rawRight;
  const previous = [...left.matchAll(/[.!?]["”’)\]]*\s+/gu)].at(-1);
  const next = /[.!?]["”’)\]]*(?=\s|$)/u.exec(right);
  const start = leftLimit + (previous ? previous.index + previous[0].length : 0);
  const end = range.end + (next ? next.index + next[0].length : right.trimEnd().length);
  const leadingSpace = /^\s*/u.exec(text.slice(start, end))![0].length;
  return { range: { start: start + leadingSpace, end }, text: text.slice(start + leadingSpace, end) };
}

function positivePhraseNumber(text: string, kind: "cardinal" | "ordinal"): string | undefined {
  if (!/^[a-z0-9]+(?:[ \t-]+[a-z0-9]+)*$/iu.test(text)) return;
  const result = semantics(text, undefined, false);
  if (result.status === "parsed" && result.meaning.kind === kind && result.meaning.sign === "none"
    && result.meaning.integer !== "0") return result.meaning.integer;
}

function phraseNumberPairs(text: string, leadingKind: "cardinal" | "ordinal") {
  return [...text.matchAll(/[ \t]+/gu)].flatMap(gap => {
    const leading = positivePhraseNumber(text.slice(0, gap.index), leadingKind);
    const trailing = positivePhraseNumber(text.slice(gap.index + gap[0].length), "cardinal");
    return leading && trailing ? [{ leading, trailing }] : [];
  });
}

/** Match complete original recognition using the roles in a validated grouping.
 * Digits can represent a value, but each counted or modifier unit must survive. */
export function matchesGroupedMeasuredWording(phrase: ReviewedNumericPhrase, observedText: string): boolean {
  const { grouping } = phrase;
  const observed = observedText.trim().replace(/[.,!?;:]$/u, "").replace(/[ \t]+/gu, " ").toLowerCase();
  if (observed.length > NUMERIC_SPOKEN_LIMIT) return false;
  const noun = grouping.countedUnit;
  const nounStart = noun ? observed.lastIndexOf(" ") : observed.length;
  if (noun && (nounStart < 0 || observed.slice(nounStart + 1) !== noun)) return false;
  const body = observed.slice(0, nounStart).trimEnd();
  if (grouping.kind === "cardinal-with-article") {
    const counted = body.replace(/^a[ \t]+(?=(?:hundred|thousand|million|billion)(?:$|[ \t-]))/u, "one ");
    return positivePhraseNumber(counted, "cardinal") === grouping.count;
  }
  if (grouping.kind === "ordinal-with-count") {
    const pairs = phraseNumberPairs(body, "ordinal");
    return pairs.length === 1 && pairs[0].leading === grouping.ordinal && pairs[0].trailing === grouping.count;
  }
  const modifier = /^(.+?)(?:[-‑]|[ \t]+)([a-z]+)$/u.exec(body);
  if (modifier?.[2] !== grouping.modifier.unit) return false;
  const pairs = phraseNumberPairs(modifier[1], "cardinal");
  return pairs.length === 1 && pairs[0].leading === grouping.count && pairs[0].trailing === grouping.modifier.count;
}

/** Expand notation in a validated grouping for the lexical acoustic model.
 * The stored source wording remains the exact synthesis request. */
export function groupedPhraseReferenceWording(phrase: ReviewedNumericPhrase): string {
  return phrase.spokenText.replace(/\b(\d+)(st|nd|rd|th)?\b/giu, (_match, digits: string, ordinal?: string) =>
    ordinal ? ordinalWords(BigInt(digits)) : cardinalWords(BigInt(digits)));
}

function countedNoun(tail: string, count: string) {
  const noun = /^[ \t]+([a-z]+)(?=$|[\s.,!?;:"”)\]])/iu.exec(tail);
  if (!noun) return;
  const unit = noun[1].toLowerCase();
  // An arbitrary adjacent word cannot establish that the range has a count noun.
  if (!(count === "1" ? singularCountNouns : pluralCountNouns).has(unit)) return;
  return { unit, length: noun[0].length };
}

function derivePhraseGrouping(text: string, expression: NumericExpression, context: NumericRange): ReviewedNumericPhrase | undefined {
  const before = text.slice(context.start, expression.range.start);
  const after = text.slice(expression.range.end, context.end);
  const article = /(?:^|[ \t])(a[ \t]+)$/iu.exec(before);
  const makePhrase = (start: number, end: number, grouping: NumericPhraseGrouping): ReviewedNumericPhrase => ({
    policy: NUMERIC_PHRASE_GROUPING_POLICY, range: { start, end }, grouping, spokenText: text.slice(start, end),
  });
  if (article && /^(?:hundred|thousand|million|billion)(?=$|[ \t-])/iu.test(expression.text)) {
    const count = positivePhraseNumber("one " + expression.text, "cardinal");
    if (!count) return;
    const noun = countedNoun(after, count);
    if (!noun && !/^[.!?]+["”’)\]]*$/u.test(after) && text.slice(expression.range.end).trim()) return;
    return makePhrase(expression.range.start - article[1].length, expression.range.end + (noun?.length ?? 0),
      { kind: "cardinal-with-article", article: "a", count, ...(noun ? { countedUnit: noun.unit } : {}) });
  }

  const modifier = /^[-‑]([a-z]+)(?=[ \t])/iu.exec(after);
  const modifierUnit = modifier?.[1].toLowerCase();
  const nounStart = expression.range.end + (modifier?.[0].length ?? 0);
  const nounTail = text.slice(nounStart, context.end);
  if (modifierUnit && !modifierUnits.has(modifierUnit)) return;

  let phrase: ReviewedNumericPhrase | undefined;
  for (const { leading: leftValue, trailing: rightValue } of phraseNumberPairs(expression.text, modifier ? "cardinal" : "ordinal")) {
    const count = modifier ? leftValue : rightValue;
    const noun = countedNoun(nounTail, count);
    if (!noun) continue;
    // Both sides must parse as complete constituents with one unique split.
    if (phrase) return;
    phrase = makePhrase(expression.range.start, nounStart + noun.length, modifierUnit
      ? { kind: "count-with-modifier", count, modifier: { count: rightValue, unit: modifierUnit }, countedUnit: noun.unit }
      : { kind: "ordinal-with-count", ordinal: leftValue, count, countedUnit: noun.unit });
  }
  return phrase;
}

function samePhraseGrouping(proposed: NumericPhraseGrouping, verified: NumericPhraseGrouping): boolean {
  if (proposed.count !== verified.count || proposed.countedUnit !== verified.countedUnit) return false;
  switch (verified.kind) {
    case "count-with-modifier": return proposed.kind === verified.kind
      && proposed.modifier?.count === verified.modifier.count && proposed.modifier.unit === verified.modifier.unit;
    case "ordinal-with-count": return proposed.kind === verified.kind && proposed.ordinal === verified.ordinal;
    case "cardinal-with-article": return proposed.kind === verified.kind && proposed.article === verified.article;
  }
}

/** Suggest or confirm one complete rejected phrase against current source.
 * The ordinary parser and existing wording reviews keep their own policies. */
export function reviewRejectedNumericPhrase(input: ReviewRejectedNumericPhraseInput): ReviewRejectedNumericPhraseResult {
  const { text, expressionId, options: { policy, sourceId }, selection, occupiedRanges = [] } = input;
  const { expressions } = parseNumericSpeech(text, { policy, sourceId });
  const expression = expressions.find(item => item.expressionId === expressionId);
  const review = policy === NUMERIC_SPEECH_POLICY && expression
    ? describeRejectedNumericPhrase(text, expression, expressions, occupiedRanges) : undefined;
  if (!review) {
    return { status: "blocked", expressionId, code: expression?.status === "choice-required"
      ? "numeric-pronunciation-required" : "numeric-expression-unsupported",
      message: "Choose a current rejected occurrence. Use the existing reading controls for supported or ambiguous expressions." };
  }
  if (!selection) return review;
  const phrase = review.suggestion;
  if (phrase && selection.range.start === phrase.range.start && selection.range.end === phrase.range.end
    && (selection.grouping === undefined || samePhraseGrouping(selection.grouping, phrase.grouping))) {
    return { status: "valid", phrase };
  }
  return { status: "blocked", expressionId, code: "numeric-semantic-conflict",
    message: "Select one complete grouping within the sentence, preserving all numbers and units without overlapping another review." };
}

/** Describes a rejected occurrence from a complete parse of the same script section. */
export function describeRejectedNumericPhrase(text: string, expression: NumericExpression,
  expressions: readonly NumericExpression[], occupiedRanges: readonly NumericRange[]): RejectedNumericPhraseReview | undefined {
  if (expression.status !== "unsupported" || expression.text.length > NUMERIC_SPOKEN_LIMIT) return;
  const context = numericSpeechOccurrenceContext(text, expression.range);
  const candidate = derivePhraseGrouping(text, expression, context.range);
  if (candidate && candidate.spokenText.length <= NUMERIC_SPOKEN_LIMIT) {
    const overlaps = (range: NumericRange) => range.start < candidate.range.end && candidate.range.start < range.end;
    if (!expressions.some(other => other !== expression && overlaps(other.range)) && !occupiedRanges.some(overlaps))
      return { status: "ready", range: expression.range, context, suggestion: candidate };
  }
  return { status: "ready", range: expression.range, context };
}
/** A review can confirm presentation, never a new value, unit, or negation. */
export const captionNumberReviewText = (text: string): string => text.trim().replace(/[-‑]$/u, "");

/** Match complete possessive cardinals for caption review only. The synthesis
 * parser and its saved source ranges continue to use the original wording. */
export function equivalentCaptionPossessiveSpeech(approved: string, observed: string): string | undefined {
  const possessive = /^([a-z]+|[0-9]+)['’]s[.,!?;:]*$/iu;
  const approvedText = approved.trim();
  const left = possessive.exec(approvedText)?.[1];
  const right = possessive.exec(observed.trim())?.[1];
  if (!left || !right) return;
  const spoken = /^[a-z]+$/iu.test(left) ? left : /^[a-z]+$/iu.test(right) ? right : undefined;
  if (!spoken) return;
  const meaning = (stem: string) => {
    const [expression] = parseNumericSpeech(stem, { policy: NUMERIC_SPEECH_POLICY, sourceId: "caption-review" }).expressions;
    if (expression?.status === "parsed" && expression.meaning.kind === "cardinal") return expression.meaning;
  };
  const leftMeaning = meaning(left), rightMeaning = meaning(right);
  if (leftMeaning && rightMeaning && leftMeaning.integer === rightMeaning.integer && leftMeaning.sign === rightMeaning.sign)
    return spoken + approvedText.slice(left.length);
}

export function equivalentCaptionNumber(approved: string, observed: string): boolean {
  if (equivalentCaptionPossessiveSpeech(approved, observed)) return true;
  const describe = (text: string) => {
    const body = captionNumberReviewText(text);
    const [expression, extra] = parseNumericSpeech(body, { policy: NUMERIC_SPEECH_POLICY, sourceId: "caption-review" }).expressions;
    if (expression?.status !== "parsed" || extra) return;
    return {
      meaning: expression.meaning,
      before: speechLexicalSpans(body.slice(0, expression.range.start)).map(span => span.text),
      after: speechLexicalSpans(body.slice(expression.range.end)).map(span => span.text)
    };
  };
  const left = describe(approved), right = describe(observed);
  return !!left && !!right && JSON.stringify(left) === JSON.stringify(right);
}

/** A spoken year can disambiguate notation for existing-audio correspondence.
 * Reparse the complete original source so quantity context, limits and explicit
 * interpretations still apply. This changes neither synthesis defaults nor
 * source identity and never supplies historical authority for digits alone. */
export function resolveNumericSpeechCounterpart(text: string, expression: NumericExpression,
  counterpart: NumericExpression, options: NumericParseOptions): NumericExpression {
  if (expression.status !== "parsed" || expression.meaning.kind !== "cardinal"
    || !/\p{N}/u.test(expression.text) || /\p{N}/u.test(counterpart.text)
    || counterpart.status !== "parsed" || counterpart.meaning.kind !== "year"
    || expression.meaning.integer !== counterpart.meaning.integer || expression.meaning.sign !== counterpart.meaning.sign
    || options.interpretations?.some(mode => mode.range.start === expression.range.start && mode.range.end === expression.range.end)) return expression;
  const resolved = parseNumericSpeech(text, { ...options,
    interpretations: [...options.interpretations ?? [], { range: expression.range, numberMode: "year" }] }).expressions
    .find(e => e.expressionId === expression.expressionId);
  return resolved?.status === "parsed" ? resolved : expression;
}

function cardinalWords(n: bigint): string {
  if (n < 20n) return small[Number(n)];
  if (n < 100n) return tens[Number(n / 10n)] + (n % 10n ? " " + small[Number(n % 10n)] : "");
  const [word, scale] = n >= 1000000000n ? ["billion", 1000000000n] : n >= 1000000n ? ["million", 1000000n]
    : n >= 1000n ? ["thousand", 1000n] : ["hundred", 100n];
  return cardinalWords(n / scale) + " " + word + (n % scale ? " " + cardinalWords(n % scale) : "");
}
function ordinalWords(n: bigint): string {
  const words = cardinalWords(n).split(" ");
  const final = words.at(-1)!;
  const ordinal = [...ordinalToCardinal].find(([, cardinal]) => cardinal === final)?.[0];
  return [...words.slice(0, -1), ordinal!].join(" ");
}
function yearWords(integer: string): string {
  const n = BigInt(integer);
  if (n < 1000n || n > 2099n) return cardinalWords(n);
  if (n >= 2000n && n < 2010n) return "two thousand" + (n % 100n ? " " + cardinalWords(n % 100n) : "");
  const tail = n % 100n;
  return cardinalWords(n / 100n) + (tail === 0n ? " hundred" : tail < 10n ? " oh " + small[Number(tail)] : " " + cardinalWords(tail));
}
const digitWords = (digits: string) => [...digits].map(d => small[Number(d)]).join(" ");
function readingsFor(meaning: NumericMeaning, quantityContext: boolean, explicit: boolean): readonly NumericReading[] {
  const readings: NumericReading[] = [];
  const add = (spokenText: string, selectionReason: NumericReading["selectionReason"], interpretation?: NumericReading["interpretation"]) => {
    if (readings.some(r => r.spokenText === spokenText)) return;
    readings.push({ readingId: JSON.stringify([NUMERIC_SPEECH_POLICY, meaning, spokenText, interpretation ?? null]), spokenText,
      selectionReason: explicit ? "explicit-interpretation" : selectionReason, ...(interpretation ? { interpretation } : {}) });
  };
  if (meaning.kind === "digits") { add(digitWords(meaning.digits), "digit-sequence", { numberMode: "digits" }); return readings; }
  if (meaning.kind === "decade") {
    const start = BigInt(meaning.startYear);
    add([meaning.qualifier, cardinalWords(start / 100n), decadeWords[Number(start % 100n / 10n)]].filter(Boolean).join(" "), "decade");
    return readings;
  }
  if (meaning.kind === "date") {
    const month = months[Number(meaning.month) - 1];
    const head = month[0].toUpperCase() + month.slice(1) + " " + ordinalWords(BigInt(meaning.day)) + " ";
    add(head + yearWords(meaning.year), "calendar-date");
    add(head + cardinalWords(BigInt(meaning.year)), "calendar-date");
    return readings;
  }
  const sign = meaning.sign === "none" ? "" : meaning.sign + " ";
  const integer = cardinalWords(BigInt(meaning.integer));
  const decimal = "fraction" in meaning && meaning.fraction ? integer + " point " + digitWords(meaning.fraction) : integer;
  if (meaning.kind === "ordinal") add(ordinalWords(BigInt(meaning.integer)), "ordinal");
  else if (meaning.kind === "decimal") add(sign + decimal, "decimal-precision");
  else if (meaning.kind === "percentage") add(sign + decimal + " percent", "percentage");
  else if (meaning.kind === "money") {
    const major = meaning.currency === "JPY" ? "yen" : meaning.currency === "USD" ? (meaning.integer === "1" ? "dollar" : "dollars")
      : meaning.currency === "EUR" ? (meaning.integer === "1" ? "euro" : "euros") : meaning.integer === "1" ? "pound" : "pounds";
    if (meaning.fraction.length === 1) add(sign + decimal + " " + major, "currency");
    else {
      const minor = meaning.fraction ? BigInt(meaning.fraction) : undefined;
      const minorUnit = meaning.currency === "GBP" ? minor === 1n ? "penny" : "pence" : minor === 1n ? "cent" : "cents";
      add(sign + integer + " " + major + (minor === undefined ? "" : " and " + cardinalWords(minor) + " " + minorUnit), "currency");
      if (minor !== undefined) add(sign + decimal + " " + major, "currency");
    }
  } else if (meaning.kind === "year") {
    add(yearWords(meaning.integer), "year-context", { numberMode: "year" });
    add(integer, "year-context", { numberMode: "year" });
    if (meaning.integer.startsWith("20") && meaning.integer < "2010" && meaning.integer !== "2000")
      add("twenty oh " + small[Number(meaning.integer.slice(-1))], "year-context", { numberMode: "year" });
    add(digitWords(meaning.integer), "digit-sequence", { numberMode: "digits" });
  } else {
    add(sign + integer, "cardinal-default");
    if (!quantityContext && meaning.sign === "none") {
      if (/^\d{4}$/.test(meaning.integer) && BigInt(meaning.integer) >= 1000n && BigInt(meaning.integer) <= 2099n)
        add(yearWords(meaning.integer), "year-context", { numberMode: "year" });
      if (meaning.integer.length > 1) add(digitWords(meaning.integer), "digit-sequence", { numberMode: "digits" });
    }
  }
  return readings;
}
