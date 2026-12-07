import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { representativeSampleProfileSchemaId, validateRepresentativeSampleInputs } from "../../src/index.js";
import { createRepresentativeSampleInputs, type SampleInputs } from "./fixtures/representative-sample-fixtures.js";

const hash = (value: string): string => `sha256:${createHash("sha256").update(value).digest("hex")}`;

describe("pinned representative sample profile", () => {
  it("accepts exact production-package inputs for the three required visual roles", () => {
    const { profile, manifest, assetRegistry } = createRepresentativeSampleInputs();

    expect(representativeSampleProfileSchemaId).toBe("representative-sample-profile.v1");
    expect(validateRepresentativeSampleInputs({ profile, manifest, assetRegistry })).toMatchObject({
      status: "ready",
      profile: {
        profileId: "path-of-exile-production-proof",
        durationMs: 24_800,
        scenes: [
          { role: "kinetic-typography" },
          { role: "generated-diagram-or-timeline" },
          { role: "approved-frozen-media" }
        ]
      },
      package: {
        projectId: profile.projectId,
        renderSettings: { durationMs: 24_800 }
      }
    });
  });

  it.each([
    ["sample-duration-out-of-range", ({ profile }: SampleInputs) => { profile.durationMs = 19_999; }],
    ["sample-scene-role-missing", ({ profile }: SampleInputs) => { profile.scenes.pop(); }],
    ["sample-input-drift", ({ manifest }: SampleInputs) => {
      manifest.upstream.productionTimeline.artifactHash = hash("replacement-timeline");
    }],
    ["sample-frozen-asset-drift", ({ assetRegistry }: SampleInputs) => {
      assetRegistry.assets["asset-sample-map"].contentHash = hash("replacement-media");
    }],
    ["sample-frozen-asset-unapproved", ({ assetRegistry }: SampleInputs) => {
      assetRegistry.assets["asset-sample-map"].approvalStatus = "needs-review";
    }],
    ["sample-attribution-missing", ({ assetRegistry }: SampleInputs) => {
      delete assetRegistry.assets["asset-sample-map"].attribution;
    }]
  ])("reports %s without silently accepting sample drift", (code, mutate) => {
    const inputs = createRepresentativeSampleInputs();
    mutate(inputs);

    expect(validateRepresentativeSampleInputs(inputs)).toMatchObject({
      status: "blocked",
      issues: expect.arrayContaining([expect.objectContaining({ code })])
    });
  });
});
