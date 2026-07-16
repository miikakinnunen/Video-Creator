/** Verifies that durable runtime behavior tests receive complete isolated data. */
import { describe, expect, it } from "vitest";

import {
  createChronologicalRenderLogFixtures,
  createInterruptedRenderAttemptFixture,
  createMalformedRenderAttemptFixtures,
  createPreviousSuccessfulRenderOutputFixture,
  createRenderAttemptLifecycleFixtures,
  createRenderAttemptPackageEvidenceFixture,
  renderAttemptLifecycleStatuses
} from "./fixtures/render-runtime-fixtures.js";

describe("durable render-runtime test fixtures", () => {
  it("covers queued-through-terminal lifecycle states with package evidence", () => {
    const attempts = createRenderAttemptLifecycleFixtures();

    expect(attempts.map((attempt) => attempt.status)).toEqual(renderAttemptLifecycleStatuses);
    expect(attempts).toEqual(expect.arrayContaining([
      expect.objectContaining({ status: "queued", renderPackage: expect.objectContaining({ packageId: "render-package-main" }) }),
      expect.objectContaining({ status: "succeeded", completedAt: expect.any(String) }),
      expect.objectContaining({ status: "failed", recovery: expect.objectContaining({ action: "retry-exact-package" }) })
    ]));
  });

  it("returns fresh package, attempt, and log fixtures", () => {
    const firstPackage = createRenderAttemptPackageEvidenceFixture();
    const secondPackage = createRenderAttemptPackageEvidenceFixture();
    const firstAttempts = createRenderAttemptLifecycleFixtures();
    const secondAttempts = createRenderAttemptLifecycleFixtures();
    const firstLogs = createChronologicalRenderLogFixtures();
    const secondLogs = createChronologicalRenderLogFixtures();

    firstPackage.packageId = "changed";
    firstAttempts[0]!.status = "changed";
    firstLogs[0]!.message = "changed";

    expect(secondPackage.packageId).toBe("render-package-main");
    expect(secondAttempts[0]!.status).toBe("queued");
    expect(secondLogs[0]!.message).toBe("Claimed attempt.");
  });

  it("provides chronological logs, malformed records, previous output, and restart state", () => {
    const logs = createChronologicalRenderLogFixtures();

    expect(logs.map((entry) => entry.timestamp)).toEqual([...logs.map((entry) => entry.timestamp)].sort());
    expect(createMalformedRenderAttemptFixtures()).toHaveLength(3);
    const previousOutput = createPreviousSuccessfulRenderOutputFixture();
    expect(previousOutput).toMatchObject({ artifactId: "render-video-current" });
    expect(previousOutput.subtitleArtifactRefs).toEqual([
      "artifacts/captions/current.srt",
      "artifacts/captions/current.vtt"
    ]);
    expect(createInterruptedRenderAttemptFixture()).toMatchObject({
      status: "rendering",
      lastStage: "rendering",
      runtimeOwner: { ownerId: "backend-runtime-dead" },
      temporaryOutput: { inspectionStatus: "not-inspected" }
    });
  });
});
