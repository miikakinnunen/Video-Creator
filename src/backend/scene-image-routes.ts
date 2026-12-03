/** HTTP image adapter: owns bounded multipart staging and response shaping.
 * Domain services retain approval/identity guards, leases and durable mutations.
 */
import multipart from "@fastify/multipart";
import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { rm } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import type { FastifyInstance, FastifyReply } from "fastify";
import { containedProjectFile } from "../filesystem/contained-project-files.js";
import { isAttachSceneImageMetadata, isChangeSceneImagePresentationBody, isReconcileSceneImagesBody } from "../shared/scene-image-contracts.js";
import type { ProductionSceneImageService } from "../visual-materialization/production-scene-images.js";
import type { ResolveVisualMediaCandidateResult } from "../visual-materialization/visual-media-candidate-intake-service.js";
import type { GeneratedImageAttachmentService } from "../visual-materialization/generated-image-attachment-service.js";
import type { VisualMaterializationMutationResult } from "../visual-materialization/visual-materialization-service.js";

type Params = { projectId: string };
const metadataLimit = 16 * 1024;
const invalid = (message = "Send one static PNG, JPEG or WebP file and valid scene metadata with current saved-state identities.") => ({ status: "invalid", issues: [{ code: "image-upload-invalid", message, recovery: "Refresh, review the scene and retry." }] });
const unavailable = () => ({ status: "unavailable", issues: [{ code: "image-intake-unavailable", message: "Configure the production scene image services and restart the backend; other project resources remain available." }] });

export function registerSceneImageRoutes(server: FastifyInstance, service?: ProductionSceneImageService, attachments?: GeneratedImageAttachmentService): void {
  void server.register(async routes => {
    await routes.register(multipart, { limits: { files: 1, fields: 1, parts: 2, fieldNameSize: 64, fieldSize: metadataLimit, headerPairs: 32 } });
    routes.setErrorHandler((error, _request, reply) => {
      const code = (error as { code?: string }).code ?? "";
      return reply.code(/TOO_LARGE|LIMIT/.test(code) ? 413 : 400).send(invalid("Upload was interrupted, malformed or exceeded its limits. Choose one supported image and retry; the previous assignment was preserved."));
    });
    routes.get<{ Params: Params }>("/api/projects/:projectId/visuals", async (request, reply) => {
      if (service === undefined) return reply.code(501).send(unavailable());
      return service.readState(request.params);
    });
    routes.get<{ Params: Params & { assetId: string }; Querystring: Record<string, unknown> }>("/api/projects/:projectId/visuals/images/:assetId", async (request, reply) => {
      if (service === undefined) return reply.code(501).send(unavailable());
      if (Object.keys(request.query).length > 0) return reply.code(400).send(invalid("Preview accepts only this project's registered asset ID; raw file paths are unsupported."));
      const result = await service.readRegisteredImage(request.params);
      if (result.status !== "verified") return reply.code(result.status === "not-found" ? 404 : result.status === "unavailable" ? 503 : 409).send(result);
      return reply.header("content-type", result.mediaType).header("x-content-type-options", "nosniff").header("cache-control", "private, no-store").send(result.bytes);
    });
    routes.post<{ Params: Params }>("/api/projects/:projectId/visuals/images", async (request, reply) => {
      if (service === undefined) return reply.code(501).send(unavailable());
      if (service.configurationIssue !== undefined) return reply.code(503).send({ status: "unavailable", issues: [service.configurationIssue] });
      if (!request.isMultipart()) return reply.code(400).send(invalid());
      const authority = await service.readAuthority(request.params);
      if (authority.status !== "ready") return mutationResponse(reply, authority);
      const path = `tmp/image-intake/upload-${randomUUID()}.partial`;
      let fileCount = 0, metadata: unknown, absolute: string | undefined;
      try {
        absolute = await containedProjectFile(authority.projectPath, path, true);
        for await (const part of request.parts({ limits: { fileSize: service.limits.maxEncodedBytes } })) {
          if (part.type === "file") {
            if (part.fieldname !== "image" || ++fileCount !== 1) { part.file.resume(); return reply.code(400).send(invalid()); }
            // Neither filename nor browser MIME is used as a path or format claim.
            await pipeline(part.file, createWriteStream(absolute, { flags: "wx", mode: 0o600 }));
            if (part.file.truncated) return reply.code(413).send(invalid("Image exceeds the configured encoded-byte limit. Choose a smaller static image."));
          } else {
            if (part.fieldname !== "metadata" || metadata !== undefined || part.valueTruncated || part.fieldnameTruncated || typeof part.value !== "string") return reply.code(400).send(invalid());
            try { metadata = JSON.parse(part.value); } catch { return reply.code(400).send(invalid()); }
          }
        }
        if (request.raw.aborted || fileCount !== 1 || !isAttachSceneImageMetadata(metadata)) return reply.code(400).send(invalid());
        const result = await service.resolveImageCandidate({ projectId: request.params.projectId, ...metadata, candidate: { kind: "project-file", path } });
        return mutationResponse(reply, result);
      } catch (error) {
        const code = (error as { code?: string }).code ?? "";
        if (code.startsWith("FST_") || request.raw.aborted) return reply.code(/TOO_LARGE|LIMIT/.test(code) ? 413 : 400).send(invalid());
        return reply.code(503).send({ status: "unavailable", issues: [{ code: "image-storage-unavailable", message: "Image staging failed. Restore writable contained intake storage, then refresh and retry; the previous assignment was preserved." }] });
      } finally {
        // Never follow a directory replaced by a symbolic link during an upload.
        if (absolute !== undefined) {
          try { await containedProjectFile(authority.projectPath, path); await rm(absolute, { force: true }); } catch { /* Contained startup recovery owns orphan bytes. */ }
        }
      }
    });
    routes.post<{ Params: Params; Body: unknown }>("/api/projects/:projectId/visuals/presentation", async (request, reply) => {
      if (service === undefined) return reply.code(501).send(unavailable());
      if (!isChangeSceneImagePresentationBody(request.body)) return reply.code(400).send(invalid());
      return mutationResponse(reply, await service.changePresentation({ projectId: request.params.projectId, ...request.body }));
    });
    routes.get<{ Params: Params }>("/api/projects/:projectId/visuals/reconciliation", async (request, reply) => {
      if (service === undefined) return reply.code(501).send(unavailable());
      const result = await service.review(request.params);
      return result.status === "review" ? result : mutationResponse(reply, result);
    });
    routes.post<{ Params: Params; Body: unknown }>("/api/projects/:projectId/visuals/reconciliation", async (request, reply) => {
      if (service === undefined) return reply.code(501).send(unavailable());
      if (!isReconcileSceneImagesBody(request.body)) return reply.code(400).send(invalid());
      const result = await service.reconcile({ projectId: request.params.projectId, ...request.body });
      if (attachments === undefined || result.status !== "saved") return mutationResponse(reply, result);
      const generatedAttachment = await attachments.resumeAfterReconciliation({
        projectId: request.params.projectId, approvalId: request.body.expected.storyboard.approvalId
      });
      const response = mutationResponse(reply, result);
      return generatedAttachment === undefined ? response : { ...response, generatedAttachment };
    });
  });
}

function mutationResponse(reply: FastifyReply, result: ResolveVisualMediaCandidateResult | VisualMaterializationMutationResult) {
  if (result.status === "not-found") return reply.code(404).send(invalid("Project visual state is unavailable. Restore the project and refresh."));
  if ("materialization" in result) {
    const version = result.materialization.version;
    return { status: result.status, ...("asset" in result ? { asset: result.asset } : {}),
      ...(version === undefined ? {} : { materialization: { version: version.version, hash: version.hash } }), refreshRequired: true };
  }
  const issues = "issue" in result ? [result.issue] : result.issues;
  const reason = "issue" in result ? result.issue.reason : undefined;
  const unavailable = reason === "decoder-unavailable" || reason === "invalid-configuration";
  const statusCode = unavailable ? 503 : result.status === "blocked" ? 409 : result.status === "failed" ? 500 : reason?.endsWith("limit") ? 413 : result.status === "rejected" ? 415 : 400;
  return reply.code(statusCode).send({ status: unavailable ? "unavailable" : result.status, issues: issues.map(issue => ({ code: issue.code, message: issue.message,
    ...("reason" in issue ? { reason: issue.reason } : {}), ...("recovery" in issue ? { recovery: issue.recovery } : {}),
    ...("sceneId" in issue ? { sceneId: issue.sceneId } : {}), ...("requirementId" in issue ? { requirementId: issue.requirementId } : {}) })) });
}
