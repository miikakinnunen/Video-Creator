import { describe, expect, it } from "vitest";
import * as api from "../../src/index.js";

// Namespace lookup makes missing public exports an assertion RED, not an import failure.
const policyApi = api as unknown as {
  resolveScenePacingPolicy: (override?: Record<string, unknown>) =>
    | { status: "resolved"; policy: { scenePauseSeconds: number; sceneVisualLeadInSeconds: number; algorithmVersion: number }; hash: string }
    | { status: "blocked"; issues: { code: string; field?: string; message: string }[] };
};

describe("shared production pacing policy", () => {
  it("resolves the one-second default with a stable versioned identity", () => {
    expect(policyApi.resolveScenePacingPolicy).toBeTypeOf("function");
    const result = policyApi.resolveScenePacingPolicy();
    expect(result).toMatchObject({ status: "resolved", policy: { scenePauseSeconds: 1, sceneVisualLeadInSeconds: 0.4, algorithmVersion: 1 } });
    if (result.status !== "resolved") throw new Error("Expected policy");
    expect(result.hash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(policyApi.resolveScenePacingPolicy({ sceneVisualLeadInSeconds: 0.4, scenePauseSeconds: 1 })).toEqual(result);
    expect(policyApi.resolveScenePacingPolicy({ scenePauseSeconds: 1.2 })).not.toEqual(result);
    expect(policyApi.resolveScenePacingPolicy({ sceneVisualLeadInSeconds: 0 })).not.toEqual(result);
  });

  it.each([0, -1, NaN, Infinity, "1", null])("rejects an invalid pause: %s", (value) => {
    expect(policyApi.resolveScenePacingPolicy).toBeTypeOf("function");
    expect(policyApi.resolveScenePacingPolicy({ scenePauseSeconds: value })).toMatchObject({
      status: "blocked", issues: [{ code: "invalid-pacing-policy", field: "scenePauseSeconds", message: expect.stringContaining("positive") }]
    });
  });

  it.each([-1, NaN, Infinity, "0.4", null])("rejects an invalid lead-in: %s", (value) => {
    expect(policyApi.resolveScenePacingPolicy).toBeTypeOf("function");
    expect(policyApi.resolveScenePacingPolicy({ sceneVisualLeadInSeconds: value })).toMatchObject({
      status: "blocked", issues: [{ code: "invalid-pacing-policy", field: "sceneVisualLeadInSeconds", message: expect.stringContaining("nonnegative") }]
    });
  });
});
