import { describe, expect, it } from "vitest";
import { spanTimelineFixture } from "../31_reconcile-anchored-caption-spans/span-timeline-fixtures.js";
import { prepareTimelineAcousticReferenceInputs, resolveTimelineAcousticReferenceGroups } from "../../src/timeline/timeline-acoustic-reference-groups.js";

describe("original support at injected adapter boundaries", () => {
  it("preserves existing injected raw adapters without requiring a historical file fallback", () => {
    const f = spanTimelineFixture();
    const result = prepareTimelineAcousticReferenceInputs(f.inputs);
    expect(result.issues).toEqual([]);
    expect(result.sources[0].sourceWords.map(w => w.text)).toEqual(f.raw.segments[0].phrases.flatMap(p => p.words!.map(w => w.text)));
    expect(resolveTimelineAcousticReferenceGroups(f.inputs).status).toBe("resolved");
  });
  it("blocks corrected-only measured words when original spelling proof disagrees", () => {
    const f = spanTimelineFixture("Light creates the bright and dark fringes.", "Light creates a bright and dark fringes.");
    const corrected = { ...f.inputs, speechTiming: { ...f.inputs.speechTiming, segments: f.resolved.segments } };
    expect(resolveTimelineAcousticReferenceGroups(corrected)).toMatchObject({ status: "blocked", issues: expect.arrayContaining([
      expect.objectContaining({ code: "numeric-choice-stale", message: expect.stringMatching(/original measured/i) }),
    ]) });
  });
});
