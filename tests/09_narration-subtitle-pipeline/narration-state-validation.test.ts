/**
 * Verifies deterministic serialization, hashing, and runtime validation for
 * persisted narration state without owning service persistence or providers.
 */
import { describe, expect, it } from "vitest";

import { hashNarrationState, serializeNarrationState, validateNarrationState } from "../../src/narration/narration-state.js";
import {
  createMalformedNarrationStateFixture,
  createNarrationStateFixture,
  narrationFixtureVersion
} from "./fixtures/narration-fixtures.js";

describe("narration state validation", () => {
  it("accepts complete state and rejects unsupported or malformed fields", () => {
    const state = createNarrationStateFixture();

    expect(validateNarrationState(state)).toEqual({
      valid: true,
      state,
      issues: []
    });
    expect(
      validateNarrationState(
        {
          ...state,
          schemaVersion: 999
        },
        { previousValidVersion: narrationFixtureVersion }
      )
    ).toEqual(
      expect.objectContaining({
        valid: false,
        previousValidVersion: narrationFixtureVersion,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "unsupported-schema-version",
            field: "schemaVersion"
          })
        ])
      })
    );
    expect(validateNarrationState(createMalformedNarrationStateFixture())).toEqual(
      expect.objectContaining({
        valid: false,
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "malformed-field",
            field: "projectId"
          }),
          expect.objectContaining({
            code: "missing-audio",
            segmentId: "script-hook"
          }),
          expect.objectContaining({
            code: "missing-timing",
            segmentId: "script-hook"
          }),
          expect.objectContaining({
            code: "malformed-field",
            field: "updatedAt"
          })
        ])
      })
    );
  });

  it("hashes meaningful narration content while ignoring transient timestamps", () => {
    const state = createNarrationStateFixture();
    const sameMeaningfulContent = createNarrationStateFixture({
      createdAt: "2026-07-01T10:00:00.000Z",
      updatedAt: "2026-07-01T10:05:00.000Z",
      version: {
        ...narrationFixtureVersion,
        hash: "sha256:different-persisted-hash",
        createdAt: "2026-07-01T10:00:00.000Z",
        updatedAt: "2026-07-01T10:05:00.000Z"
      }
    });
    const changedMeaningfulContent = createNarrationStateFixture({
      segments: [
        {
          ...state.segments[0],
          text: "A meaningfully different narration line."
        }
      ]
    });

    expect(serializeNarrationState(state)).toContain('"schemaVersion": 2');
    expect(hashNarrationState(sameMeaningfulContent)).toBe(hashNarrationState(state));
    expect(hashNarrationState(changedMeaningfulContent)).not.toBe(hashNarrationState(state));
  });
});
