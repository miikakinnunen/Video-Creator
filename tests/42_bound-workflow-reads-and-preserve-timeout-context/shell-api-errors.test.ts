import { expect, it } from "vitest";
import { createShellApiClient, ShellApiError } from "../../src/frontend/api-client.js";

const route = "/api/projects/project-1";

it("preserves HTTP 504 when a gateway returns HTML", async () => {
  const client = createShellApiClient({
    fetch: async () => new Response("<html>Gateway Time-out</html>", { status: 504 })
  });

  const failure = await client.openProject("project-1").catch((error: unknown) => error);
  expect(failure).toBeInstanceOf(ShellApiError);
  expect(failure).toMatchObject({ route, statusCode: 504, payload: undefined });
  expect((failure as Error).message).not.toContain("<html>");
});

it("retains structured JSON details on an HTTP error", async () => {
  const payload = { kind: "not-found", message: "Project was not found.", choices: ["reload-project"] };
  const client = createShellApiClient({ fetch: async () => Response.json(payload, { status: 404 }) });

  await expect(client.openProject("project-1")).rejects.toMatchObject({ route, statusCode: 404, payload });
});

it("distinguishes malformed successful responses from HTTP errors", async () => {
  const client = createShellApiClient({ fetch: async () => new Response("not JSON") });

  await expect(client.openProject("project-1")).rejects.toMatchObject({ name: "ShellInvalidResponseError", route });
});

it("distinguishes a network failure before receiving an HTTP response", async () => {
  const cause = new TypeError("fetch failed");
  const client = createShellApiClient({ fetch: async () => { throw cause; } });

  await expect(client.openProject("project-1")).rejects.toMatchObject({ name: "ShellNetworkError", route, cause });
});

it.each([200, 504])("preserves cancellation during HTTP %s body decoding", async (status) => {
  const scope = new AbortController();
  const reason = new Error("Project changed");
  let beginDecoding!: () => void;
  let finishDecoding!: (data: Uint8Array) => void;
  const decoding = new Promise<void>((resolve) => { beginDecoding = resolve; });
  const response = new Response(new ReadableStream<Uint8Array>({
    start(controller) {
      finishDecoding = (data) => { controller.enqueue(data); controller.close(); };
    }
  }), { status });
  const decode = response.json.bind(response);
  response.json = () => { beginDecoding(); return decode(); };
  const client = createShellApiClient({ fetch: async () => response });
  const outcome = client.openProject("project-1", { signal: scope.signal }).catch((error: unknown) => error);

  await decoding;
  scope.abort(reason);
  finishDecoding(new TextEncoder().encode(status === 200 ? "{}" : "not JSON"));

  expect(await outcome).toBe(reason);
});
