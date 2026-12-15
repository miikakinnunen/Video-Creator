import { measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";

const alphabet = "abcdefghijklmnopqrstuvwxyz";

export function longSection(repeated = false, tokenCount = 1_500) {
  const words = Array.from({ length: tokenCount }, (_, index) => {
    const spelling = repeated ? "echo" : `marker${alphabet[Math.floor(index / 676)]}${alphabet[Math.floor(index / 26) % 26]}${alphabet[index % 26]}`;
    return index % 20 === 19 ? `${spelling}.` : spelling;
  });
  const approvedText = words.join(" ");
  return { words, approvedText, segment: measuredTiming(approvedText).segments[0] };
}
