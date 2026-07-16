import { describe, expect, it } from "vitest";
import {
  createDurableRenderOutputDiscovery,
  renderVideoArtifactId,
  type ProjectManifest,
  type RenderAttemptRepository,
  type RenderAttemptSummary,
  type RenderOutputSummary
} from "../../src/index.js";
import {
  createDurableRenderAttemptFixture,
  createPreviousSuccessfulRenderOutputFixture,
  renderRuntimeFixtureProjectId
} from "../17_complete-local-render-runtime/fixtures/render-runtime-fixtures.js";

const outputHash = `sha256:${"e".repeat(64)}`;

function currentOutput(): RenderOutputSummary {
  return {
    ...(createPreviousSuccessfulRenderOutputFixture() as unknown as RenderOutputSummary),
    outputHash,
    sizeBytes: 12_345_678
  };
}

function successfulAttempt(output: RenderOutputSummary): RenderAttemptSummary {
  return createDurableRenderAttemptFixture("succeeded", {
    attemptId: "attempt-quality-input",
    inspection: {
      sizeBytes: 12_345_678,
      measuredDurationSeconds: 24.8,
      expectedDurationSeconds: 25,
      toleranceSeconds: 0.25,
      streams: [
        { index: 0, type: "video", codecName: "h264" },
        { index: 1, type: "audio", codecName: "aac" }
      ]
    },
    successfulOutputs: [output]
  }) as unknown as RenderAttemptSummary;
}

describe("durable render output quality input evidence", () => {
  it("returns exact attempt, output, package, upstream, inspection, and not-assessed evidence", async () => {
    const output = currentOutput();
    const attempt = successfulAttempt(output);
    const discovery = createDurableRenderOutputDiscovery({
      attemptRepository: repository([attempt]),
      workspace: workspace(output)
    });

    await expect(discovery.discoverOutputs({ projectId: renderRuntimeFixtureProjectId })).resolves.toMatchObject({
      status: "available",
      outputs: [{
        outputHash,
        sizeBytes: 12_345_678,
        attemptId: "attempt-quality-input",
        renderPackage: { packageId: "render-package-main", packageVersion: 3 },
        upstream: { storyboard: { artifactVersion: 4 }, productionTimeline: { durationMs: 6_400 } },
        inspection: { measuredDurationSeconds: 24.8 },
        candidateClassification: "technical-render",
        qualityAssessment: { currency: "not-assessed", candidateClassification: "technical-render" }
      }]
    });
  });

  it("preserves stale downstream evidence without hiding the technical render", async () => {
    const output = currentOutput();
    const attempt = successfulAttempt(output);
    const discovery = createDurableRenderOutputDiscovery({
      attemptRepository: repository([attempt]),
      workspace: workspace(output),
      qualityEvidenceReader: {
        readForOutput: async () => ({
          currency: "stale",
          candidateClassification: "technical-render",
          reportId: "quality-report-old",
          reportHash: `sha256:${"f".repeat(64)}`,
          staleReasons: ["policy-identity-changed"]
        })
      }
    });

    await expect(discovery.discoverOutputs({ projectId: renderRuntimeFixtureProjectId })).resolves.toMatchObject({
      status: "available",
      outputs: [{
        artifactRef: output.artifactRef,
        candidateClassification: "technical-render",
        qualityAssessment: { currency: "stale", reportId: "quality-report-old" }
      }]
    });
  });

  it("keeps historical output records readable and free of repository paths", async () => {
    const output = createPreviousSuccessfulRenderOutputFixture() as unknown as RenderOutputSummary;
    const discovery = createDurableRenderOutputDiscovery({
      attemptRepository: repository([successfulAttempt(output)]),
      workspace: workspace(output)
    });
    const result = await discovery.discoverOutputs({ projectId: renderRuntimeFixtureProjectId });

    expect(result).toMatchObject({
      status: "available",
      outputs: [{
        artifactRef: output.artifactRef,
        candidateClassification: "technical-render",
        qualityAssessment: { currency: "not-assessed" }
      }]
    });
    expect(JSON.stringify(result)).not.toContain("/private/");
  });
});

function repository(attempts: readonly RenderAttemptSummary[]): RenderAttemptRepository {
  return {
    listAttempts: async () => attempts,
    createAttempt: async () => { throw new Error("not used"); },
    readCurrent: async () => ({ status: "none" }),
    readAttempt: async () => ({ status: "none" }),
    claimAttempt: async () => ({ status: "not-claimable" }),
    transitionAttempt: async () => ({ status: "none" }),
    appendLog: async () => undefined,
    readLogs: async () => []
  };
}

function workspace(output: RenderOutputSummary) {
  return {
    loadProject: async () => ({
      status: "loaded" as const,
      snapshot: {
        projectPath: "/private/project",
        manifest: manifest(output),
        loadedVersion: { schemaVersion: 1 as const, manifestVersion: 1, manifestHash: "sha256:manifest" },
        lastValidManifest: manifest(output)
      }
    })
  };
}

function manifest(output: RenderOutputSummary): ProjectManifest {
  return {
    schemaVersion: 1,
    projectId: renderRuntimeFixtureProjectId,
    title: "Quality discovery fixture",
    source: { kind: "topic", value: "fixture" },
    manifestVersion: 1,
    createdAt: "2026-07-16T08:00:00.000Z",
    updatedAt: "2026-07-16T09:00:00.000Z",
    stages: {},
    artifacts: {
      [renderVideoArtifactId]: {
        artifactId: renderVideoArtifactId,
        stageId: "outputs",
        path: output.artifactRef,
        type: "render-video",
        version: 1,
        hash: output.outputHash ?? "sha256:legacy-artifact",
        createdAt: output.renderedAt,
        updatedAt: output.renderedAt
      }
    },
    approvals: {}
  };
}
