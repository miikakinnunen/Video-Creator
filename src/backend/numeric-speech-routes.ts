import type { FastifyInstance } from "fastify";
import type { NumericSpeechService, NumericSpeechBlocked } from "../narration/numeric-speech-service.js";
import type { SetNumericPronunciationRequestBody, RevokeNumericPronunciationRequestBody,
  SaveNumericSpeechReviewBatchRequestBody, RevokeNumericSpeechReviewRequestBody } from "../shared/numeric-speech-contracts.js";
const blocked = (reason: NumericSpeechBlocked["reason"], message: string): NumericSpeechBlocked => ({ status: "blocked", reason,
  issues: [{ code: "numeric-runtime-unavailable", message, remediation: "Restore numeric speech services and current readable approved sources, then reload pronunciation state." }] });
const code = (result: { status: string; reason?: string }) => result.status !== "blocked" || result.reason === "domain" ? 200
  : result.reason === "invalid-request" ? 400 : result.reason === "not-found" ? 404 : result.reason === "conflict" ? 409 : 503;
const unavailable = () => blocked("unavailable", "Numeric speech operations are unavailable. Restore default numeric speech startup and readable narration storage.");
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
export function registerNumericSpeechRoutes(server: FastifyInstance, service?: NumericSpeechService) {
  // Encapsulation keeps malformed JSON recovery typed for this route family.
  void server.register(async routes => {
    routes.setErrorHandler((error, _request, reply) => reply.code((error as { statusCode?: number }).statusCode === 400 ? 400 : 503)
      .send((error as { statusCode?: number }).statusCode === 400 ? blocked("invalid-request", "Supply valid numeric speech JSON and current expression/revision bindings.") : unavailable()));
    const path = "/api/projects/:projectId/narration/numeric-speech";
    routes.get<{ Params: { projectId: string } }>(path, async (request, reply) => {
      const result = service ? await service.readNumericSpeech(request.params) : unavailable();
      return reply.code(code(result)).send(result);
    });
    routes.post<{ Params: { projectId: string }; Body: SetNumericPronunciationRequestBody }>(path, async (request, reply) => {
      const body = request.body;
      const result = !object(body) || Object.keys(body).some(k => !["expectedRevision", "expressionId", "binding", "mode", "readingId", "customText", "interpretation", "reviewedWording", "listeningConfirmed", "actor"].includes(k))
        ? blocked("invalid-request", "Supply only the numeric pronunciation choice fields; project ownership comes from the route.")
        : service ? await service.setNumericPronunciation({ ...body, projectId: request.params.projectId }) : unavailable();
      return reply.code(code(result)).send(result);
    });
    routes.delete<{ Params: { projectId: string }; Body: RevokeNumericPronunciationRequestBody }>(path, async (request, reply) => {
      const body = request.body;
      const result = !object(body) || Object.keys(body).some(k => !["expectedRevision", "expressionId", "binding", "actor", "reason"].includes(k))
        ? blocked("invalid-request", "Supply the current expected revision, expression, revoke binding, actor and reason.")
        : service ? await service.revokeNumericPronunciation({ ...body, projectId: request.params.projectId }) : unavailable();
      return reply.code(code(result)).send(result);
    });
    const preparation = `${path}/preparation`;
    routes.get<{ Params: { projectId: string } }>(preparation, async (request, reply) => {
      const result = service ? await service.readNumericSpeechPreparation(request.params) : unavailable();
      return reply.header("cache-control", "no-store").code(code(result)).send(result);
    });
    routes.post<{ Params: { projectId: string }; Body: SaveNumericSpeechReviewBatchRequestBody }>(preparation, async (request, reply) => {
      const body = request.body;
      const result = !object(body) || Object.keys(body).some(key => !["actor", "expectedRevision", "snapshotToken", "mutationId", "items"].includes(key))
        ? blocked("invalid-request", "Supply the script snapshot, decision revision, mutation ID, actor and selected reviews. Project ownership comes from the route.")
        : service ? await service.saveNumericSpeechReviewBatch({ ...body, projectId: request.params.projectId }) : unavailable();
      return reply.code(code(result)).send(result);
    });
    routes.delete<{ Params: { projectId: string }; Body: RevokeNumericSpeechReviewRequestBody }>(preparation, async (request, reply) => {
      const body = request.body;
      const result = !object(body) || Object.keys(body).some(key => !["actor", "reason", "expectedRevision", "snapshotToken", "expressionId", "decisionId"].includes(key))
        ? blocked("invalid-request", "Supply the script snapshot, decision revision, expression, decision, actor and reason.")
        : service ? await service.revokeNumericSpeechReview({ ...body, projectId: request.params.projectId }) : unavailable();
      return reply.code(code(result)).send(result);
    });
    routes.get<{ Params: { projectId: string }; Querystring: { expressionId: string; binding: string } }>(`${path}/preview`, async (request, reply) => {
      const controller = new AbortController();
      const abort = () => controller.abort();
      const close = () => { if (!reply.raw.writableEnded) abort(); };
      request.raw.once("aborted", abort); reply.raw.once("close", close);
      try {
        const result = Object.keys(request.query).some(k => !["expressionId", "binding"].includes(k))
          ? blocked("invalid-request", "Preview accepts only expressionId and binding; source paths and times are server-owned.")
          : service ? await service.readNumericPronunciationPreview({ ...request.params, ...request.query, signal: controller.signal }) : unavailable();
        if (result.status === "blocked") return reply.code(code(result)).send(result);
        const { bytes, ...metadata } = result;
        return reply.type("audio/wav").header("cache-control", "no-store")
          .header("x-numeric-preview", JSON.stringify(metadata)).send(Buffer.from(bytes));
      } finally { request.raw.removeListener("aborted", abort); reply.raw.removeListener("close", close); }
    });
  });
}
