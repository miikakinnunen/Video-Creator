/** Adapts the fixed-location generated result operations to the local HTTP shell. */
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { GeneratedResultService, GeneratedResultSnapshot } from "../artifacts/generated-result-service.js";
import type { GeneratedImageConfirmationService } from "../artifacts/generated-image-confirmation-service.js";
import type { GeneratedImageAttachmentService } from "../visual-materialization/generated-image-attachment-service.js";
import { generatedResultPreviewUrl, type GeneratedResultDto, type GeneratedResultHttpFailure, type ImportGeneratedResultResponseDto,
  isGeneratedIdentity, type GeneratedConfirmationFailure, type ReadGeneratedConfirmationResponseDto,
  type ReadGeneratedResultResponseDto } from "../shared/generated-result-contracts.js";

type Params = { projectId: string };
const route = "/api/projects/:projectId/artifacts/generated-results";
const absent: GeneratedResultHttpFailure = { status: "unavailable", issues: [{
  code: "generated-results-unavailable", message: "Start the complete local backend to import and preview generated results."
}] };
const badRequest: GeneratedResultHttpFailure = { status: "invalid", issues: [{
  code: "invalid-request", message: "Generated results use the fixed project-local handoff. Send the project and preview identities without any file paths."
}] };

export const generatedConfirmationUnavailable: GeneratedConfirmationFailure = { status: "unavailable", issues: [{
  code: "generated-confirmation-unavailable", message: "Start the complete local backend to confirm storyboard images."
}] };

export function registerGeneratedResultRoutes(server: FastifyInstance, service?: GeneratedResultService,
  confirmations?: GeneratedImageConfirmationService, attachments?: GeneratedImageAttachmentService): void {
  server.post<{ Params: Params }>(route, async (request, reply): Promise<ImportGeneratedResultResponseDto> => {
    if (service === undefined) { reply.code(501); return absent; }
    if (!acceptsOnlyIdentity(request)) { reply.code(400); return badRequest; }
    reply.header("cache-control", "private, no-store");
    const result = await service.importResult(request.params);
    if (result.status === "imported") return { status: result.status, result: toDto(result.result) };
    reply.code(statusCode(result));
    return result;
  });
  server.get<{ Params: Params }>(route, async (request, reply): Promise<ReadGeneratedResultResponseDto> => {
    if (service === undefined) { reply.code(501); return absent; }
    if (!acceptsOnlyIdentity(request)) { reply.code(400); return badRequest; }
    reply.header("cache-control", "private, no-store");
    const result = await service.readResult(request.params);
    if (result.status === "ready") return { status: result.status, result: toDto(result.result) };
    if (result.status !== "empty") reply.code(statusCode(result));
    return result;
  });
  server.get<{ Params: Params & { resultId: string; candidateId: string } }>(
    `${route}/:resultId/images/:candidateId`, async (request, reply) => {
      if (service === undefined) return reply.code(501).send(absent);
      if (!acceptsOnlyIdentity(request)) return reply.code(400).send(badRequest);
      reply.header("cache-control", "private, no-store");
      const result = await service.readPreview(request.params);
      if (result.status !== "ready") return reply.code(statusCode(result)).send(result);
      return sendPreview(reply, result.mediaType, result.bytes);
    });
  server.get<{ Params: Params & { resultId: string } }>(`${route}/:resultId/confirmation`,
    async (request, reply): Promise<ReadGeneratedConfirmationResponseDto> => {
      if (confirmations === undefined) { reply.code(501); return generatedConfirmationUnavailable; }
      if (!acceptsOnlyIdentity(request) || !isGeneratedIdentity(request.params.resultId)) {
        reply.code(400);
        return { status: "invalid", issues: [{ code: "invalid-generated-selection", message: "Refresh the storyboard and use a current generated result identity." }] };
      }
      reply.header("cache-control", "private, no-store");
      const state = await confirmations.read(request.params);
      if (state.status === "conflict") reply.code(409);
      else if (state.status === "unavailable") reply.code(503);
      return state;
    });
  server.post<{ Params: Params & { resultId: string } }>(`${route}/:resultId/retry`, async (request, reply) => {
    if (attachments === undefined) return reply.code(501).send(generatedConfirmationUnavailable);
    if (!acceptsOnlyIdentity(request) || !isGeneratedIdentity(request.params.resultId)) return reply.code(400).send(badRequest);
    reply.header("cache-control", "private, no-store");
    const result = await attachments.apply(request.params);
    if (result.status === "conflict") reply.code(409);
    else if (result.status === "unavailable") reply.code(503);
    return result;
  });
}

function acceptsOnlyIdentity(request: FastifyRequest): boolean {
  const { body, query } = request;
  return Object.keys(query as Record<string, unknown>).length === 0 &&
    (body === undefined || (typeof body === "object" && body !== null && !Array.isArray(body) && Object.keys(body).length === 0));
}

function toDto(result: GeneratedResultSnapshot): GeneratedResultDto {
  return {
    ...result,
    candidates: result.candidates.map(candidate => ({ ...candidate,
      previewUrl: generatedResultPreviewUrl(result.projectId, result.resultId, candidate.candidateId) }))
  };
}

function statusCode(result: GeneratedResultHttpFailure): number {
  switch (result.status) {
    case "not-found": return 404;
    case "conflict": return 409;
    case "unavailable": return 503;
    case "invalid": return result.issues.some(issue => issue.code === "size-limit") ? 413 : 400;
  }
}

function sendPreview(reply: FastifyReply, mediaType: string, bytes: Buffer) {
  return reply.header("content-type", mediaType).header("x-content-type-options", "nosniff").send(bytes);
}
