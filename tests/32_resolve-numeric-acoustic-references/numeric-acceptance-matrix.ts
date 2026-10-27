/** Acceptance data, not parser output. Section 2 must exercise these cases via
 * public behavior tests; passing data-integrity checks proves no runtime feature. */
export type NumericFamily = "cardinal" | "ordinal" | "year" | "decimal" | "percentage" | "money" | "date" | "digits";
export type NumericMeaning =
  | { readonly kind: "cardinal" | "ordinal" | "year"; readonly integer: string; readonly sign: "none" | "minus" | "plus" }
  | { readonly kind: "decimal" | "percentage"; readonly integer: string; readonly fraction: string; readonly sign: "none" | "minus" | "plus" }
  | { readonly kind: "money"; readonly integer: string; readonly fraction: string; readonly currency: "USD" | "EUR" | "GBP" | "JPY"; readonly sign: "none" | "minus" | "plus" }
  | { readonly kind: "date"; readonly year: string; readonly month: string; readonly day: string }
  | { readonly kind: "digits"; readonly digits: string };

export interface ExpressionSource {
  readonly text: string;
  readonly expression: string;
  /** Original UTF-16 character offsets, half-open; independent of tokenization. */
  readonly range: { readonly start: number; readonly end: number };
}
function source(expression: string, prefix = "We recorded ", suffix = " today."): ExpressionSource {
  return { text: prefix + expression + suffix, expression, range: { start: prefix.length, end: prefix.length + expression.length } };
}
const integer = (kind: "cardinal" | "ordinal" | "year", value: string, sign: "none" | "minus" | "plus" = "none"): NumericMeaning => ({ kind, integer: value, sign });
const decimal = (kind: "decimal" | "percentage", value: string, fraction: string, sign: "none" | "minus" | "plus" = "none"): NumericMeaning => ({ kind, integer: value, fraction, sign });
const money = (currency: "USD" | "EUR" | "GBP" | "JPY", value: string, fraction = ""): NumericMeaning => ({ kind: "money", currency, integer: value, fraction, sign: "none" });
const date = (year: string, month: string, day: string): NumericMeaning => ({ kind: "date", year, month, day });

interface EquivalentSeed {
  readonly id: string;
  readonly display: string;
  readonly spoken: string;
  readonly meaning: NumericMeaning;
  readonly prefix?: string;
  readonly suffix?: string;
}
const equivalentSeeds: readonly EquivalentSeed[] = [
  { id: "zero", display: "0", spoken: "zero", meaning: integer("cardinal", "0") },
  { id: "quantity-twelve", display: "12", spoken: "twelve", suffix: " years old.", meaning: integer("cardinal", "12") },
  { id: "quantity-context", display: "1989", spoken: "one thousand nine hundred eighty nine", suffix: " items.", meaning: integer("cardinal", "1989") },
  { id: "ten-thousand", display: "10000", spoken: "ten thousand", meaning: integer("cardinal", "10000") },
  { id: "millions", display: "1250000", spoken: "one million two hundred fifty thousand", meaning: integer("cardinal", "1250000") },
  { id: "grouped-cardinal", display: "1,250,000", spoken: "one million two hundred fifty thousand", meaning: integer("cardinal", "1250000") },
  { id: "maximum-cardinal", display: "999999999999", spoken: "nine hundred ninety nine billion nine hundred ninety nine million nine hundred ninety nine thousand nine hundred ninety nine", meaning: integer("cardinal", "999999999999") },
  { id: "minus-integer", display: "-12", spoken: "minus twelve", meaning: integer("cardinal", "12", "minus") },
  { id: "plus-integer", display: "+12", spoken: "plus twelve", meaning: integer("cardinal", "12", "plus") },
  { id: "ordinal-century", display: "21st", spoken: "twenty first", suffix: " century.", meaning: integer("ordinal", "21") },
  { id: "ordinal-hundred", display: "100th", spoken: "one hundredth", meaning: integer("ordinal", "100") },
  { id: "ordinal-eleven", display: "11th", spoken: "eleventh", meaning: integer("ordinal", "11") },
  { id: "year-cue", display: "1989", spoken: "nineteen eighty nine", prefix: "In ", meaning: integer("year", "1989") },
  { id: "year-oh", display: "1905", spoken: "nineteen oh five", prefix: "In ", meaning: integer("year", "1905") },
  { id: "year-2000", display: "2000", spoken: "two thousand", prefix: "In ", meaning: integer("year", "2000") },
  { id: "year-2010", display: "2010", spoken: "twenty ten", prefix: "In ", meaning: integer("year", "2010") },
  { id: "year-lower-limit", display: "1000", spoken: "ten hundred", prefix: "In ", meaning: integer("year", "1000") },
  { id: "year-upper-limit", display: "2099", spoken: "twenty ninety nine", prefix: "In ", meaning: integer("year", "2099") },
  { id: "negative-precision", display: "-12.50", spoken: "minus twelve point five zero", meaning: decimal("decimal", "12", "50", "minus") },
  { id: "positive-decimal", display: "+1.2", spoken: "plus one point two", meaning: decimal("decimal", "1", "2", "plus") },
  { id: "six-digit-precision", display: "0.000001", spoken: "zero point zero zero zero zero zero one", meaning: decimal("decimal", "0", "000001") },
  { id: "trailing-zero", display: "1.20", spoken: "one point two zero", meaning: decimal("decimal", "1", "20") },
  { id: "percentage", display: "12.5%", spoken: "twelve point five percent", meaning: decimal("percentage", "12", "5") },
  { id: "negative-percentage", display: "-12.50%", spoken: "minus twelve point five zero percent", meaning: decimal("percentage", "12", "50", "minus") },
  { id: "usd-minor", display: "USD 12.50", spoken: "twelve dollars and fifty cents", meaning: money("USD", "12", "50") },
  { id: "usd-singular", display: "USD 1.01", spoken: "one dollar and one cent", meaning: money("USD", "1", "01") },
  { id: "eur-symbol", display: "€12", spoken: "twelve euros", meaning: money("EUR", "12") },
  { id: "gbp-symbol", display: "£12", spoken: "twelve pounds", meaning: money("GBP", "12") },
  { id: "jpy-integer", display: "JPY 12", spoken: "twelve yen", meaning: money("JPY", "12") },
  { id: "iso-date", display: "1989-06-04", spoken: "June fourth nineteen eighty nine", meaning: date("1989", "06", "04") },
  { id: "calendar-date", display: "June 4, 1989", spoken: "June fourth nineteen eighty nine", meaning: date("1989", "06", "04") },
  { id: "leap-date", display: "2000-02-29", spoken: "February twenty ninth two thousand", meaning: date("2000", "02", "29") },
  { id: "leading-zero-sequence", display: "007", spoken: "zero zero seven", meaning: { kind: "digits", digits: "007" } },
];

export interface CorrespondenceAcceptance {
  readonly id: string;
  readonly family: NumericFamily;
  readonly direction: "display-to-speech" | "speech-to-display";
  readonly approved: ExpressionSource;
  readonly observed: ExpressionSource;
  readonly meaning: NumericMeaning;
  readonly referenceText: string;
  readonly expected: "equivalent";
  readonly originalSupport: "indivisible";
  readonly policy: "english-numeric-speech-v1";
}
export const numericCorrespondenceMatrix: readonly CorrespondenceAcceptance[] = equivalentSeeds.flatMap(row =>
  (["display-to-speech", "speech-to-display"] as const).map(direction => ({
    id: `${row.id}:${direction}`, family: row.meaning.kind, direction,
    approved: source(direction === "display-to-speech" ? row.display : row.spoken, row.prefix, row.suffix),
    observed: source(direction === "display-to-speech" ? row.spoken : row.display, row.prefix, row.suffix),
    meaning: row.meaning, referenceText: row.spoken.toUpperCase(), expected: "equivalent", originalSupport: "indivisible", policy: "english-numeric-speech-v1",
  })));

export interface RejectionAcceptance {
  readonly id: string;
  readonly approved: ExpressionSource;
  readonly observed?: ExpressionSource;
  readonly expected: "unsupported" | "semantic-conflict";
  readonly reason: string;
}
const unsupported: readonly [string, string, string][] = [
  ["range-overflow", "1000000000000", "cardinal exceeds maximum"],
  ["negative-overflow", "-1000000000000", "absolute cardinal exceeds maximum"],
  ["fraction-precision", "1.1234567", "more than six fractional digits"],
  ["expression-length", "0".repeat(65), "complete expression exceeds 64 characters"],
  ["ordinal-invalid", "21th", "invalid suffix"],
  ["ordinal-teen", "11st", "invalid teen suffix"],
  ["invalid-month", "1989-13-04", "invalid calendar month"],
  ["invalid-day", "1989-06-31", "invalid calendar day"],
  ["invalid-leap", "1900-02-29", "century is not a leap year"],
  ["fractional-yen", "JPY 12.50", "JPY has no supported fractional amount"],
  ["money-precision", "USD 12.500", "unsupported minor-unit precision"],
  ["scientific", "1e3", "scientific notation unsupported"],
  ["fraction", "1/2", "fraction reading unsupported"],
  ["identifier", "A12", "unsegmented alphanumeric identifier"],
  ["identifier-tail", "12A", "unsegmented alphanumeric identifier"],
  ["bad-grouping", "12,34", "invalid English integer grouping"],
];
const conflicts: readonly [string, string, string, string][] = [
  ["changed-number", "12", "thirteen", "value differs"],
  ["dropped-minus", "-12", "twelve", "sign differs"],
  ["dropped-plus", "+12", "twelve", "explicit sign differs"],
  ["dropped-percent", "12.5%", "twelve point five", "unit differs"],
  ["dropped-currency", "USD 12", "twelve", "currency absent"],
  ["changed-currency", "USD 12", "twelve euros", "currency differs"],
  ["changed-ordinal", "21st", "twenty one", "ordinal differs from cardinal"],
  ["changed-date", "1989-06-04", "June fifth nineteen eighty nine", "calendar day differs"],
  ["leading-zero-loss", "007", "seven", "digit sequence differs from quantity"],
  ["reordered-sequence", "007", "zero seven zero", "sequence order differs"],
  ["dropped-precision", "1.20", "one point two", "spoken decimal precision differs"],
  ["stripped-fraction", "12.5%", "twelve", "partial numeric fragment"],
  ["split-number", "25", "twenty five hundred", "complete numeric expression has different value"],
];
export const numericRejectionMatrix: readonly RejectionAcceptance[] = [
  ...unsupported.map(([id, text, reason]) => ({ id, approved: source(text), expected: "unsupported" as const, reason })),
  ...conflicts.flatMap(([id, approved, observed, reason]) => [
    { id: `${id}:forward`, approved: source(approved), observed: source(observed), expected: "semantic-conflict" as const, reason },
    { id: `${id}:reverse`, approved: source(observed), observed: source(approved), expected: "semantic-conflict" as const, reason },
  ]),
];

/** Separate modes prevent future-synthesis defaults from claiming historical fact. */
export const numericPolicyMatrix = [
  { id: "plain-12", expression: "12", newSynthesis: "default", defaultReading: "twelve", existingAudio: "evaluate-or-review", alternatives: ["twelve", "one two"] },
  { id: "plain-year", expression: "1989", newSynthesis: "default", defaultReading: "one thousand nine hundred eighty nine", existingAudio: "evaluate-or-review", alternatives: ["one thousand nine hundred eighty nine", "nineteen eighty nine", "one nine eight nine"] },
  { id: "cued-year", expression: "1989", prefix: "In ", newSynthesis: "default", defaultReading: "nineteen eighty nine", existingAudio: "evaluate-or-review", alternatives: ["nineteen eighty nine", "one thousand nine hundred eighty nine", "one nine eight nine"] },
  { id: "dollar-symbol", expression: "$12.50", newSynthesis: "choice-required", existingAudio: "interpretation-and-reading-required", alternatives: ["USD interpretation then equivalent wording"] },
  { id: "yen-symbol", expression: "¥12", newSynthesis: "choice-required", existingAudio: "interpretation-and-reading-required", alternatives: ["JPY interpretation then equivalent wording"] },
  { id: "slash-date", expression: "03/04/1989", newSynthesis: "choice-required", existingAudio: "interpretation-and-reading-required", alternatives: ["March fourth nineteen eighty nine", "April third nineteen eighty nine"] },
  { id: "date-mdy", expression: "03/04/1989", interpretation: "month-day", newSynthesis: "selected", defaultReading: "March fourth nineteen eighty nine", existingAudio: "bound-authority-required", alternatives: ["March fourth nineteen eighty nine"] },
  { id: "date-dmy", expression: "03/04/1989", interpretation: "day-month", newSynthesis: "selected", defaultReading: "April third nineteen eighty nine", existingAudio: "bound-authority-required", alternatives: ["April third nineteen eighty nine"] },
  { id: "explicit-digit-mode", expression: "1989", interpretation: "digits", newSynthesis: "selected", defaultReading: "one nine eight nine", existingAudio: "bound-authority-required", alternatives: ["one nine eight nine"] },
] as const;

export const numericOwnershipMatrix = [
  { id: "repeated-values", text: "12 then 12", expressions: [{ start: 0, end: 2 }, { start: 8, end: 10 }], expected: "separate-source-bound-identities" },
  { id: "repeated-years", text: "1989 then 1989", expressions: [{ start: 0, end: 4 }, { start: 10, end: 14 }], expected: "separate-source-bound-identities" },
  { id: "unicode-prefix", text: "🔢 12 then 12", expressions: [{ start: 3, end: 5 }, { start: 11, end: 13 }], expected: "original-utf16-ranges" },
] as const;

export const numericAuthorityMatrix = [
  { id: "counterpart", authority: "unique-compatible-spoken-counterpart", expected: "resolved-without-candidate-search" },
  { id: "saved-plan", authority: "exact-current-audio-bound-plan", expected: "resolved-without-candidate-search" },
  { id: "saved-choice", authority: "current-listening-confirmed-choice", expected: "resolved-without-candidate-search" },
  { id: "conflicting-authorities", authority: "choice-versus-plan-conflict", expected: "blocked" },
  { id: "stale-choice", authority: "choice-with-changed-audio-or-range", expected: "blocked" },
  { id: "new-intent", authority: "pending-new-synthesis-choice", expected: "not-existing-audio-proof" },
  { id: "unproven-family", authority: "highest-forced-alignment-score-only", expected: "review-required" },
  { id: "partial-group", authority: "partial-original-word-ids-or-support", expected: "blocked" },
  { id: "internal-cut", authority: "cut-inside-numeric-or-replacement-bundle", expected: "blocked" },
  { id: "removed-speech", authority: "recognition-only-caption-removal", expected: "retain-original-acoustic-support" },
  { id: "unsafe-pcm", authority: "valid-pronunciation-without-safe-quiet-gap", expected: "cut-blocked" },
  { id: "legacy-v1", authority: "recorded-reconciliation-algorithm-1", expected: "frozen-read-no-rewrite" },
  { id: "legacy-v2", authority: "recorded-reconciliation-algorithm-2", expected: "frozen-read-no-rewrite" },
  { id: "current-v3", authority: "recorded-reconciliation-algorithm-3", expected: "frozen-read-explicit-refresh-upgrades" },
] as const;
