import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { createProductionQualityRuntime } from "../../src/quality/production-quality-runtime.js";
import { registeredCaptionRuntimeFixture } from "./fixtures/caption-runtime-fixture.js";

it("resolves registered timeline/package/output evidence through the production runtime", async () => {
  const root = await mkdtemp(join(tmpdir(), "caption-runtime-"));
  try {
    const { dependencies, fixture, outputHash } = await registeredCaptionRuntimeFixture(root);
    expect(fixture.timeline.spans.filter((span) => span.kind === "spoken" && span.segmentId === "hook")).toHaveLength(2);
    expect(fixture.cues.at(-1)).toMatchObject({ startSeconds: 282.063, endSeconds: 283.763 });
    const runtime = createProductionQualityRuntime(dependencies);
    const started = await runtime.service.startAssessment({ projectId: fixture.timeline.projectId, outputHash });
    expect(started.status).toBe("started");
    if (started.status !== "started") throw new Error("Expected registered assessment");
    await expect.poll(async () => {
      const read = await runtime.service.readAssessment({ projectId: fixture.timeline.projectId, assessmentId: started.assessment.assessmentId });
      return read.status === "found" ? read.value.status : read.status;
    }).toBe("failed");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
