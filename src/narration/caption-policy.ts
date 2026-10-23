import type { CaptionFormatterOptions } from "./caption-formatter.js";
import { productionCaptionReadability } from "../shared/caption-readability.js";

/** Shared source and production-caption publication defaults. */
export const defaultCaptionFormatterOptions: CaptionFormatterOptions = {
  maxCharactersPerLine: 42,
  maxLines: 2,
  maxCharactersPerSecond: productionCaptionReadability.maxCharactersPerSecond,
  minimumCueDurationSeconds: 0.4,
  maximumCueDurationSeconds: 7,
  safeGapSeconds: 0.04,
  preferredMinimumWords: 5,
  preferredMinimumCueDurationSeconds: 1,
};
