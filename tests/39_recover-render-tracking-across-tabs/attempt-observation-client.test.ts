import { describe, expect, it, vi } from "vitest";

import { createLocalShellServer, type LocalShellServerDependencies } from "../../src/backend/server.js";
import { createShellApiClient, type ShellFetch } from "../../src/frontend/api-client.js";
import { createStoryboardRendererService } from "../../src/index.js";
import { createStoryboardRendererDependenciesFixture } from "../10_storyboard-renderer-output/fixtures/render-fixtures.js";

const projectId = "project with spaces";
const route = "/api/projects/project%20with%20spaces/render/attempt-observation";

const shellDependencies: LocalShellServerDependencies = {
  workspace: { capability: "project-workspace-manifest", discoverProjects: async () => ({ projects: [], invalidProjects: [] }) },
  providerConfiguration: {
    loadSelections: async () => ({}) as never,
    selectProvider: async () => ({}) as never,
    validateConfiguration: async () => ({}) as never
  }
};

describe("shell client render attempt observation", () => {
  it("uses only the attempt GET and leaves package, log, output, quality and write boundaries untouched", async () => {
    const fixture = createStoryboardRendererDependenciesFixture();
    const unexpected = vi.fn((): never => { throw new Error("Observation triggered unrelated renderer work."); });
    const attempt = { attemptId: "attempt-exact", status: "rendering", stage: "rendering" } as const;
    await fixture.attemptRepository.createAttempt({
      projectId, attempt: { ...attempt, runtimeOwner: fixture.runtimeOwner }
    });
    const renderer = createStoryboardRendererService({
      ...fixture,
      packageReadinessReader: { checkReadiness: unexpected },
      attemptScheduler: { schedule: unexpected },
      outputDiscovery: { discoverOutputs: unexpected },
      attemptRepository: {
        ...fixture.attemptRepository,
        createAttempt: unexpected,
        claimAttempt: unexpected,
        transitionAttempt: unexpected,
        appendLog: unexpected,
        listAttempts: unexpected,
        readLogs: unexpected
      }
    });
    const server = createLocalShellServer({
      ...shellDependencies,
      renderer: { ...renderer, readPreflight: unexpected, readPackageInspection: unexpected, startRender: unexpected },
      quality: { readCurrentReport: unexpected, readCandidateClassification: unexpected, listReviewDecisions: unexpected }
    });
    try {
      const fetch = vi.fn<ShellFetch>(async (url) => {
        const response = await server.inject({ method: "GET", url });
        return new Response(response.body, { status: response.statusCode });
      });
      const signal = new AbortController().signal;
      const client = createShellApiClient({ fetch });
      await expect(client.readRenderAttemptObservation(projectId, { signal })).resolves.toEqual({
        status: "available", projectId, attempt
      });
      expect(fetch).toHaveBeenCalledExactlyOnceWith(route, expect.objectContaining({ method: "GET", body: undefined, signal }));
      expect(unexpected).not.toHaveBeenCalled();
    } finally {
      await server.close();
    }
  });

  it("preserves typed renderer unavailability through the client", async () => {
    const server = createLocalShellServer(shellDependencies);
    try {
      const client = createShellApiClient({
        fetch: async (url) => {
          const response = await server.inject({ method: "GET", url });
          return new Response(response.body, { status: response.statusCode });
        }
      });
      await expect(client.readRenderAttemptObservation(projectId)).resolves.toMatchObject({
        status: "unavailable", code: "renderer-unavailable", projectId
      });
    } finally {
      await server.close();
    }
  });

  it("forwards cancellation of an in-flight read to the transport", async () => {
    const controller = new AbortController();
    const fetch = vi.fn<ShellFetch>((_url, init) => {
      const signal = init?.signal;
      if (signal === undefined || signal === null) throw new Error("Missing observation signal.");
      return new Promise((_resolve, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      });
    });
    const client = createShellApiClient({ fetch });
    const observation = client.readRenderAttemptObservation(projectId, { signal: controller.signal });
    const outcome = expect(observation).rejects.toMatchObject({ name: "AbortError" });
    controller.abort();
    await outcome;
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
