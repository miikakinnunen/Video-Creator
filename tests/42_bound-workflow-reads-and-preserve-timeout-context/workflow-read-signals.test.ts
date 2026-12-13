import { afterEach, expect, it, vi } from "vitest";
import { createShellApiClient, type ShellFetch } from "../../src/frontend/api-client.js";
import { loadStoryboardImageResources } from "../../src/frontend/scene-image-state.js";
import { loadStageData } from "../../src/frontend/workflow-stage-read.js";
import { generatedResultConfirmationUrl, generatedResultUrl } from "../../src/shared/generated-result-contracts.js";

afterEach(() => { vi.useRealTimers(); });

const projectId = "project-1";
const root = `/api/projects/${projectId}`;
const generatedRoute = generatedResultUrl(projectId);
const resultId = "b".repeat(64);
const confirmationRoute = generatedResultConfirmationUrl(projectId, resultId);
const editorialRoute = `${root}/artifacts/active`;
const visualsRoute = `${root}/visuals`;
const artifacts = [{ stage: "storyboard" }];
const generatedResult = {
  projectId, resultId, artifactVersion: { version: 1, hash: `sha256:${"a".repeat(64)}` }, candidates: []
};

it("forwards the signal through every default workflow read method", async () => {
  const { signal } = new AbortController();
  const options = { signal };
  const fetch = vi.fn<ShellFetch>(async () => Response.json({ error: "fixture" }, { status: 409 }));
  const api = createShellApiClient({ fetch });
  await Promise.allSettled([
    api.openProject(projectId, options),
    api.readSourceIssues(projectId, options),
    api.readActiveArtifacts(projectId, options),
    api.readSceneVisuals!(projectId, options),
    api.readGeneratedResult!(projectId, options),
    api.readGeneratedConfirmation!(projectId, resultId, options),
    api.readNarrationPreview(projectId, options),
    api.readProductionWorkflow(projectId, "task-1", { includeRender: true, signal }),
    api.readReadiness(projectId, options)
  ]);

  expect(fetch.mock.calls.map(([url]) => url)).toEqual([
    root, `${root}/sources/issues`, editorialRoute, visualsRoute, generatedRoute, confirmationRoute,
    `${root}/narration/preview`, `${root}/production-workflow?packageTaskId=task-1&includeRender=true`, `${root}/readiness`
  ]);
  for (const [, init] of fetch.mock.calls) expect(init?.signal).toBe(signal);
});

const productionRoute = `${root}/production-workflow?packageTaskId=task-1&includeRender=true`;
it.each([
  ["sources", `${root}/sources/issues`],
  ["research_brief", editorialRoute],
  ["script", editorialRoute],
  ["narration_subtitles", `${root}/narration/preview`],
  ["render", productionRoute],
  ["outputs", productionRoute]
] as const)("reads %s from its route with the selected scope", async (stage, route) => {
  const { signal } = new AbortController();
  const fetch = vi.fn<ShellFetch>(async () => Response.json({ projectId }));
  await loadStageData(createShellApiClient({ fetch }), projectId, stage, "task-1", signal);

  expect(fetch).toHaveBeenCalledExactlyOnceWith(route, expect.objectContaining({ method: "GET" }));
  expect(fetch.mock.calls[0]?.[1]?.signal).toBe(signal);
});

it("settles stalled Storyboard visuals and leaves editorial and generated evidence available", async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
  const fetch = storyboardFetch(visualsRoute);
  const scope = new AbortController();
  const settled = vi.fn();
  const read = loadStageData(createShellApiClient({ fetch }), projectId, "storyboard", undefined, scope.signal);
  void read.then(settled);
  await vi.advanceTimersByTimeAsync(30_000);

  expect(settled).toHaveBeenCalledWith(expect.objectContaining({
    artifacts,
    sceneVisuals: { state: "unavailable", message: expect.stringMatching(/browser stopped waiting/i) },
    generatedReview: { state: "available", value: { result: generatedResult, confirmation: undefined } }
  }));
  expect(fetch.mock.calls.find(([url]) => url === visualsRoute)?.[1]?.signal?.aborted).toBe(true);
});

it("retains a generated result when confirmation reaches the original observation deadline", async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
  const fetch = storyboardFetch(confirmationRoute, 20_000);
  const scope = new AbortController();
  const api = createShellApiClient({ fetch });
  const result = loadStoryboardImageResources(api, projectId, scope.signal);
  const settled = vi.fn();
  void result.then(settled);
  await vi.advanceTimersByTimeAsync(30_000);
  expect(settled).toHaveBeenCalledWith(expect.objectContaining({
    artifacts,
    generatedReview: { state: "available", value: { result: generatedResult, confirmationIssue: expect.stringMatching(/browser stopped waiting/i) } }
  }));

  for (const [, init] of fetch.mock.calls) expect(init?.signal).toBeDefined();
  expect(fetch.mock.calls.find(([url]) => url === confirmationRoute)?.[1]?.signal?.aborted).toBe(true);
});

it("cancels every pending Storyboard transport when its lifetime ends", async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
  const scope = new AbortController();
  const pending = vi.fn<ShellFetch>(() => new Promise<never>(() => {}));
  const obsolete = loadStoryboardImageResources(createShellApiClient({ fetch: pending }), projectId, scope.signal);
  const outcome = obsolete.catch((error: unknown) => error);
  await vi.advanceTimersByTimeAsync(0);
  const reason = new Error("Left Storyboard");
  scope.abort(reason);
  expect(await outcome).toBe(reason);
  expect(pending).toHaveBeenCalledTimes(3);
  for (const [, init] of pending.mock.calls) expect(init?.signal?.reason).toBe(reason);
});

function storyboardFetch(stalledRoute: string, generatedDelayMs = 0) {
  return vi.fn<ShellFetch>(async (url) => {
    if (url === stalledRoute) return new Promise<never>(() => {});
    if (url === editorialRoute) return Response.json({ artifacts });
    if (url === generatedRoute) {
      if (generatedDelayMs > 0) await new Promise(resolve => setTimeout(resolve, generatedDelayMs));
      return Response.json({ status: "ready", result: generatedResult });
    }
    if (url === confirmationRoute) return Response.json({ status: "unconfirmed" });
    return Response.json({ message: "Unavailable" }, { status: 503 });
  });
}
