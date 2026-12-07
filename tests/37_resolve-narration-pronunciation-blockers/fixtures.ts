export const reviewedPhrases = {
  verb: { source: "Shadows point in different directions.", phrase: "point" },
  date: { source: "Launch was July twenty fourth.", phrase: "July twenty fourth", spoken: "July twenty-fourth" },
  missionNumbers: { source: "Missions sixteen and seventeen flew.", phrase: "sixteen and seventeen" },
  repeated: { source: "Shadows point east. Shadows point west.", phrase: "point" },
} as const;

export const protectedMeaningChanges = [
  { reason: "value", fixture: reviewedPhrases.missionNumbers, spoken: "sixteen and nineteen" },
  { reason: "order", fixture: reviewedPhrases.missionNumbers, spoken: "seventeen and sixteen" },
  { reason: "qualifier", fixture: reviewedPhrases.missionNumbers, spoken: "about sixteen and seventeen" },
  { reason: "sign", fixture: reviewedPhrases.missionNumbers, spoken: "minus sixteen and seventeen" },
  { reason: "unit", fixture: reviewedPhrases.missionNumbers, spoken: "sixteen and seventeen percent" },
  { reason: "month", fixture: reviewedPhrases.date, spoken: "June twenty-fourth" },
  { reason: "day", fixture: reviewedPhrases.date, spoken: "July twenty-fifth" },
  { reason: "digit sequence", fixture: reviewedPhrases.missionNumbers, spoken: "one six and one seven" },
  { reason: "negation", fixture: reviewedPhrases.missionNumbers, spoken: "not sixteen and seventeen" },
] as const;

export const missionRecognition = {
  words: ["Missions", "sixteen", "and", "seventeen", "flew."],
  digits: ["Missions", "16", "and", "17", "flew."],
  wrongValue: ["Missions", "16", "and", "19", "flew."],
} as const;

export const reviewedMismatchSource = "Light creates the point and dark fringes. Particles reveal the pattern.";
