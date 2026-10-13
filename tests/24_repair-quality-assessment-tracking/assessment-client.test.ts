import { expect, it } from "vitest";
import { createShellApiClient } from "../../src/frontend/api-client.js";

it("forwards observation cancellation to the exact assessment HTTP read", async () => {
  let request: { url: string; init?: RequestInit } | undefined;
  const controller = new AbortController();
  const client = createShellApiClient({ fetch: async (url, init) => {
    request = { url, init };
    return new Response(JSON.stringify({ status: "found", value: { assessmentId: "assessment/id", status: "running" } }), { headers: { "content-type": "application/json" } });
  } });
  await client.readProductionAssessment("project/id", "assessment/id", { signal: controller.signal });
  expect(request?.url).toBe("/api/projects/project%2Fid/production-workflow/quality/assessments/assessment%2Fid");
  expect(request?.init?.signal).toBe(controller.signal);
});
