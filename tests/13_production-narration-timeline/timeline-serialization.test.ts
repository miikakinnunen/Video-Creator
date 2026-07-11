/** Verifies canonical timeline serialization, meaningful hashing, and shape validation. */
import { describe, expect, it } from "vitest";

import {
  hashProductionTimeline,
  serializeProductionTimeline,
  validateProductionTimeline
} from "../../src/index.js";
import { createMalformedProductionTimelineFixture, createProductionTimelineFixture } from "./fixtures/timeline-fixtures.js";

describe("production timeline serialization", () => {
  it("round-trips deterministically and hashes only meaningful timeline content", () => {
    const timeline = createProductionTimelineFixture();

    expect(JSON.parse(serializeProductionTimeline(timeline))).toEqual(timeline);
    expect(validateProductionTimeline(timeline)).toEqual({ valid: true, timeline, issues: [] });
    expect(
      hashProductionTimeline({
        ...timeline,
        createdAt: "2026-07-11T20:00:00.000Z",
        updatedAt: "2026-07-11T20:00:00.000Z",
        version: { ...timeline.version!, version: 9, hash: "sha256:metadata-only" },
        versionHistory: [timeline.version!]
      })
    ).toBe(hashProductionTimeline(timeline));
    expect(
      hashProductionTimeline({
        ...timeline,
        inputs: { ...timeline.inputs, narration: { ...timeline.inputs.narration, hash: "sha256:changed" } }
      })
    ).not.toBe(hashProductionTimeline(timeline));
  });

  it("returns typed malformed issues and carries previous-valid preservation metadata", () => {
    const previousValidVersion = createProductionTimelineFixture().version!;

    expect(validateProductionTimeline(createMalformedProductionTimelineFixture(), { previousValidVersion })).toEqual(
      expect.objectContaining({
        valid: false,
        previousValidVersion,
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "unsupported-schema-version", field: "schemaVersion" }),
          expect.objectContaining({ code: "malformed-field", field: "inputs.narration.hash" }),
          expect.objectContaining({ code: "invalid-span-order", spanId: "spoken-1" }),
          expect.objectContaining({ code: "malformed-field", field: "coverage.totalDurationSeconds" }),
          expect.objectContaining({ code: "malformed-field", field: "updatedAt" })
        ])
      })
    );
  });
});
