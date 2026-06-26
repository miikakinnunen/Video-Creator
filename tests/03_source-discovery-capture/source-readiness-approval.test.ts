/**
 * Verifies source readiness approval through the public source service. These
 * tests protect the hash-tied approval contract used to detect stale source
 * sets before downstream AI handoff.
 */
import { describe, expect, it } from "vitest";

import { createProviderConfigurationService } from "../../src/providers/provider-configuration-service.js";
import { createSourceDiscoveryCaptureService } from "../../src/sources/source-discovery-capture-service.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createTempWorkspace } from "../01_project-workspace-manifest/helpers/temp-workspace.js";

describe("source readiness approval", () => {
  it("ties approval to the current source collection hash and reports stale approval after source changes", async () => {
    const workspace = await createTempWorkspace();
    try {
      const workspaceService = createWorkspaceService({
        workspaceRoot: workspace.rootPath,
        idGenerator: () => "project-approval",
        now: () => "2026-06-26T12:00:00.000Z"
      });
      const project = await workspaceService.createProject({
        source: {
          kind: "topic",
          value: "approval"
        }
      });
      const ids = ["source-approved", "source-new"];
      const service = createSourceDiscoveryCaptureService({
        createId: () => ids.shift() ?? "source-extra",
        now: () => "2026-06-26T12:30:00.000Z",
        workspace: workspaceService,
        providerConfiguration: createProviderConfigurationService(),
        discovery: {
          discover: async () => []
        },
        fetcher: {
          fetch: async () => {
            throw new Error("not used by this test");
          }
        },
        extractor: {
          extract: async () => {
            throw new Error("not used by this test");
          }
        }
      });
      await service.addManualUrl({
        projectId: project.projectId,
        url: "https://example.com/approved"
      });

      const approval = await service.approveReadiness({
        projectId: project.projectId,
        approver: "operator"
      });

      expect(approval.status).toBe("approved");
      if (approval.status !== "approved") {
        throw new Error("expected approval result");
      }
      expect(approval.approval).toEqual(
        expect.objectContaining({
          status: "approved",
          collectionHash: expect.stringMatching(/^sha256:/),
          approver: "operator",
          approvedAt: "2026-06-26T12:30:00.000Z"
        })
      );
      await expect(service.readReadiness({ projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({
          readiness: expect.objectContaining({
            approval: approval.approval
          })
        })
      );

      await service.addManualUrl({
        projectId: project.projectId,
        url: "https://example.com/new"
      });

      await expect(service.readReadiness({ projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({
          readiness: expect.objectContaining({
            approval: expect.objectContaining({
              status: "stale",
              approvedHash: approval.approval.collectionHash,
              currentHash: expect.stringMatching(/^sha256:/)
            })
          })
        })
      );
    } finally {
      await workspace.cleanup();
    }
  });
});
