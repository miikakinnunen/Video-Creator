/** Typed review transport. All cut/source authority belongs to the service;
 * cancellation remains owned until the service and its media work settle. */
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { BoundaryReviewOperations, BoundaryReviewBlocked, BoundaryReviewTarget, ConfirmBoundaryReviewBody,
  RevokeBoundaryReviewBody, BoundaryAudioQuery } from "../shared/boundary-review-contracts.js";
import { boundaryDiagnostic } from "../timeline/boundary-acoustic-policy.js";
import { hashText } from "../schemas/manifest-serialization.js";
const blocked = (reason: BoundaryReviewBlocked["reason"], message: string): BoundaryReviewBlocked => ({ status: "blocked", reason,
  issues: [boundaryDiagnostic({ bindingHash: hashText(message), code: reason === "invalid-request" ? "invalid-measurements" : "runtime-unavailable", affected: [], message,
    remediation: "Restore default timeline review startup and readable current approved sources. Reload exact boundary, preview and revision identities before saving." })] });
const unavailable = () => blocked("unavailable", "Boundary review operations are unavailable. Restore the configured timeline review runtime.");
const code = (result: { status: string; reason?: string }) => result.status !== "blocked" || result.reason === "domain" ? 200
  : result.reason === "invalid-request" ? 400 : result.reason === "not-found" ? 404 : result.reason === "conflict" ? 409 : 503;
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const only = (v: unknown, fields: readonly string[]) => object(v) && Object.keys(v).every(k => fields.includes(k));
function cancellation(request: FastifyRequest, reply: FastifyReply) {
  const controller = new AbortController(), abort = () => controller.abort();
  const close = () => { if (!reply.raw.writableEnded) abort(); };
  request.raw.once("aborted", abort); reply.raw.once("close", close);
  return { signal: controller.signal, dispose() { request.raw.removeListener("aborted", abort); reply.raw.removeListener("close", close); } };
}
export function registerBoundaryReviewRoutes(server: FastifyInstance, service?: BoundaryReviewOperations) {
  void server.register(async routes => {
    routes.setErrorHandler((error, _request, reply) => {
      const invalid = [400, 413].includes((error as { statusCode?: number }).statusCode ?? 0);
      return reply.code(invalid ? 400 : 503).send(invalid ? blocked("invalid-request", "Supply bounded valid boundary review JSON and current server identities.") : unavailable());
    });
    const path = "/api/projects/:projectId/narration/boundaries/:boundaryId";
    routes.get<{ Params: BoundaryReviewTarget }>(`${path}/review`, async (request, reply) => {
      const cancel = cancellation(request, reply);
      try {
        const result = !only(request.query, []) ? blocked("invalid-request", "Review reads accept only the route-owned project and boundary.")
          : service ? await service.readBoundaryReview({ ...request.params, signal: cancel.signal }) : unavailable();
        return reply.code(code(result)).send(result);
      } finally { cancel.dispose(); }
    });
    routes.post<{ Params: BoundaryReviewTarget; Body: ConfirmBoundaryReviewBody }>(`${path}/review`, async (request, reply) => {
      const cancel = cancellation(request, reply);
      try {
        const result = !only(request.body, ["expectedBindingHash", "expectedRevision", "candidateId", "previewPairId", "listeningConfirmed", "note", "actor"])
          ? blocked("invalid-request", "Supply only the exact current confirmation fields; project and boundary belong to the route.")
          : service ? await service.confirmBoundaryReview({ ...request.body, ...request.params, signal: cancel.signal }) : unavailable();
        return reply.code(code(result)).send(result);
      } finally { cancel.dispose(); }
    });
    routes.delete<{ Params: BoundaryReviewTarget; Body: RevokeBoundaryReviewBody }>(`${path}/review`, async (request, reply) => {
      const cancel = cancellation(request, reply);
      try {
        const result = !only(request.body, ["expectedBindingHash", "expectedRevision", "decisionId", "reason", "actor"])
          ? blocked("invalid-request", "Supply only current binding/revision, decision, actor and revocation reason.")
          : service ? await service.revokeBoundaryReview({ ...request.body, ...request.params, signal: cancel.signal }) : unavailable();
        return reply.code(code(result)).send(result);
      } finally { cancel.dispose(); }
    });
    routes.get<{ Params: BoundaryReviewTarget; Querystring: BoundaryAudioQuery }>(`${path}/audio`, async (request, reply) => {
      const cancel = cancellation(request, reply);
      try {
        const result = !only(request.query, ["expectedBindingHash", "previewId"])
          ? blocked("invalid-request", "Audio accepts only the server previewId and expectedBindingHash; paths and ranges are server-owned.")
          : service ? await service.readBoundaryAudio({ ...request.query, ...request.params, signal: cancel.signal }) : unavailable();
        if (result.status === "blocked") return reply.code(code(result)).send(result);
        const { bytes, ...metadata } = result;
        return reply.type("audio/wav").header("cache-control", "no-store").header("x-content-type-options", "nosniff")
          .header("x-boundary-preview", JSON.stringify(metadata)).send(Buffer.from(bytes));
      } finally { cancel.dispose(); }
    });
  });
}
